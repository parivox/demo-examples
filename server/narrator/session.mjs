/**
 * POST /api/narrator/session: start one live conversation with the narrator.
 *
 * 1. Check the visitor's limits (per address per hour, and per day overall).
 * 2. Build the narrator's context from our own copy of the episode.
 * 3. Create a LiveKit room on our own project, with a time limit the agent is told.
 * 4. Ask Parivox to send the narrator agent into it (POST /api/v1/agent-dispatches).
 * 5. Return the room's URL and a listener token, so the browser can join.
 *
 * The developer key and LiveKit secret never leave this function.
 */
import { createHash, randomBytes } from "node:crypto";
import { buildContext } from "./context.mjs";
import { accessToken, roomService } from "./livekit.mjs";

export const ROOM_PREFIX = "narrator-";
export const SESSION_MINUTES = 5;
export const PER_ADDRESS_PER_HOUR = 6;
export const PER_DAY = 200;

const json = (status, body) => ({
  status,
  headers: { "content-type": "application/json", "cache-control": "no-store" },
  body: JSON.stringify(body),
});

export function addressKey(ip, salt) {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export async function startSession({ body, ip }, deps) {
  const { config, episode, limits, now = Date.now(), fetchImpl = fetch } = deps;
  let parsed;
  try {
    parsed = JSON.parse(body || "{}");
  } catch {
    return json(400, { error: "Invalid request." });
  }
  const built = buildContext(episode, parsed);
  if (!built.ok) return json(built.status, { error: built.error });

  const hour = new Date(now).toISOString().slice(0, 13);
  const day = hour.slice(0, 10);
  if (!(await limits.take(`address#${addressKey(ip, config.addressSalt)}#${hour}`, PER_ADDRESS_PER_HOUR, 3600))) {
    return json(429, { error: "You've started several conversations this hour. Try again later." });
  }
  if (!(await limits.take(`day#${day}`, PER_DAY, 86400))) {
    return json(429, { error: "The narrator has had a busy day. Try again tomorrow." });
  }

  const roomName = `${ROOM_PREFIX}${randomBytes(8).toString("hex")}`;
  const identity = `listener-${randomBytes(6).toString("hex")}`;
  const endsAt = new Date(now + SESSION_MINUTES * 60_000).toISOString();
  await roomService(config.livekit, fetchImpl).createRoom({
    name: roomName,
    emptyTimeout: 60,
    departureTimeout: 10,
    maxParticipants: 3,
    // The narrator reads this and paces the conversation; the sweep enforces it.
    metadata: JSON.stringify({ "nexus.maxMeetingEndsAt": endsAt }),
  });

  const dispatch = await fetchImpl(`${config.parivoxBaseUrl}/api/v1/agent-dispatches`, {
    method: "POST",
    headers: { authorization: `Bearer ${config.parivoxApiKey}`, "content-type": "application/json" },
    body: JSON.stringify({
      roomName,
      agentId: config.agentId,
      hostIdentity: identity,
      displayName: "Listener",
      context: built.context,
      // After a recorded answer the listener already asked; the narrator waits for them.
      intro: parsed.followUpId ? "skip" : "default",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!dispatch.ok) {
    const detail = await dispatch.text().catch(() => "");
    console.error("narrator_dispatch_failed", dispatch.status, detail.slice(0, 300));
    return json(dispatch.status === 402 ? 503 : 502, { error: "The narrator is unavailable right now." });
  }
  const result = await dispatch.json().catch(() => ({}));
  if (result.contextTruncated) console.warn("narrator_context_truncated", roomName);

  const token = accessToken({
    apiKey: config.livekit.apiKey,
    apiSecret: config.livekit.apiSecret,
    identity,
    name: "Listener",
    ttlSeconds: 120,
    now,
    grants: { room: roomName, roomJoin: true, canPublish: true, canSubscribe: true, canPublishData: false },
  });
  return json(201, { wsUrl: config.livekit.livekitUrl, token, endsAt });
}

/** Remove narrator rooms that outlived the session limit (runs every minute). */
export async function sweepRooms({ config, now = Date.now(), fetchImpl = fetch }) {
  const service = roomService(config.livekit, fetchImpl);
  const { rooms = [] } = await service.listRooms();
  const cutoff = now / 1000 - SESSION_MINUTES * 60 - 30;
  const expired = rooms.filter((room) => room.name?.startsWith(ROOM_PREFIX) && Number(room.creationTime) < cutoff);
  await Promise.all(expired.map((room) => service.deleteRoom(room.name)));
  return expired.length;
}

/** Counters with an expiry. Memory for tests and local runs. */
export function memoryLimits() {
  const counts = new Map();
  return {
    async take(key, max) {
      const n = counts.get(key) ?? 0;
      if (n >= max) return false;
      counts.set(key, n + 1);
      return true;
    },
  };
}
