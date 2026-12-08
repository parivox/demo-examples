/**
 * The two LiveKit calls this backend needs, with no SDK: an access token for
 * the listener (an HS256 JWT) and the RoomService Twirp API to create a room
 * with a time limit and to remove rooms that ran over it.
 */
import { createHmac, randomBytes } from "node:crypto";

const b64url = (value) => Buffer.from(value).toString("base64url");

export function accessToken({ apiKey, apiSecret, identity, name, grants, ttlSeconds = 600, now = Date.now() }) {
  const iat = Math.floor(now / 1000);
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({
    iss: apiKey,
    sub: identity,
    ...(name ? { name } : {}),
    nbf: iat,
    exp: iat + ttlSeconds,
    jti: randomBytes(8).toString("hex"),
    video: grants,
  }));
  const signature = createHmac("sha256", apiSecret).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
}

export function httpUrl(livekitUrl) {
  const url = new URL(livekitUrl);
  if (url.protocol === "wss:") url.protocol = "https:";
  else if (url.protocol === "ws:") url.protocol = "http:";
  return url.origin;
}

export function roomService({ livekitUrl, apiKey, apiSecret }, fetchImpl = fetch) {
  async function call(method, body, grants) {
    const token = accessToken({ apiKey, apiSecret, identity: "narrator-backend", grants, ttlSeconds: 60 });
    const response = await fetchImpl(`${httpUrl(livekitUrl)}/twirp/livekit.RoomService/${method}`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`LiveKit ${method} failed with ${response.status}`);
    return response.json();
  }
  return {
    createRoom: (room) => call("CreateRoom", room, { roomCreate: true }),
    listRooms: () => call("ListRooms", {}, { roomList: true }),
    deleteRoom: (name) => call("DeleteRoom", { room: name }, { roomCreate: true }),
  };
}
