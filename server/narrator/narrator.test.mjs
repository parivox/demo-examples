import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildContext, splitPassages } from "./context.mjs";
import { accessToken, httpUrl } from "./livekit.mjs";
import { memoryLimits, PER_ADDRESS_PER_HOUR, startSession, sweepRooms } from "./session.mjs";

const episode = JSON.parse(readFileSync(new URL("./episode.json", import.meta.url), "utf8"));
const publicCopy = JSON.parse(readFileSync(new URL("../../public/talk-to-the-narrator/episode.json", import.meta.url), "utf8"));

test("the backend's episode matches the one the page plays", () => {
  assert.deepEqual(episode, publicCopy);
});

test("context holds only passages already heard, within Parivox's bounds", () => {
  const second = episode.cues[1];
  const result = buildContext(episode, { version: episode.version, position: second.end });
  assert.equal(result.ok, true);
  const heard = Object.entries(result.context).filter(([key]) => key.startsWith("heard")).map(([, v]) => v).join(" ");
  assert.ok(heard.includes(episode.cues[0].text.slice(0, 40)));
  assert.ok(heard.endsWith(second.text.split(/\s+/).at(-1)));
  assert.ok(!heard.includes(episode.cues[2].text.slice(0, 40)));
  const full = buildContext(episode, { version: episode.version, position: episode.duration });
  const values = Object.values(full.context);
  assert.ok(values.length <= 20);
  assert.ok(values.every((value) => typeof value === "string" && value.length <= 500));
  assert.ok(Buffer.byteLength(Object.entries(full.context).flat().join(""), "utf8") <= 5 * 1024);
});

test("context refuses stale editions, bad positions, unknown answers and extra fields", () => {
  const base = { version: episode.version, position: 10 };
  assert.equal(buildContext(episode, { ...base, version: "0".repeat(16) }).status, 409);
  assert.equal(buildContext(episode, { ...base, position: -1 }).status, 400);
  assert.equal(buildContext(episode, { ...base, position: episode.duration + 5 }).status, 400);
  assert.equal(buildContext(episode, { ...base, followUpId: "constructor" }).status, 400);
  assert.equal(buildContext(episode, { ...base, heard: "Injected" }).status, 400);
  const answered = buildContext(episode, { ...base, followUpId: "railroad" });
  assert.equal(answered.context.priorSuggestedQuestion, episode.followUps.railroad.question);
});

test("passages split on word boundaries and never exceed the size", () => {
  const passages = splitPassages("word ".repeat(300), 50);
  assert.ok(passages.every((passage) => passage.length <= 50 && !passage.startsWith(" ")));
  assert.equal(passages.join(" ").split(" ").length, 300);
});

test("access tokens are signed HS256 JWTs carrying the room grant", () => {
  const token = accessToken({ apiKey: "APIkey", apiSecret: "secret", identity: "listener-1", grants: { room: "r", roomJoin: true }, now: 0 });
  const [header, payload, signature] = token.split(".");
  assert.equal(createHmac("sha256", "secret").update(`${header}.${payload}`).digest("base64url"), signature);
  const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
  assert.deepEqual([claims.iss, claims.sub, claims.video.room, claims.exp], ["APIkey", "listener-1", "r", 600]);
  assert.equal(httpUrl("wss://demo.livekit.cloud"), "https://demo.livekit.cloud");
});

function fakeFetch(dispatchStatus = 201) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body), headers: init.headers });
    if (url.endsWith("/agent-dispatches")) {
      return new Response(JSON.stringify({ dispatchId: "d1", contextTruncated: false }), { status: dispatchStatus });
    }
    if (url.endsWith("/ListRooms")) {
      return Response.json({ rooms: [
        { name: "narrator-old", creationTime: "100" },
        { name: "narrator-new", creationTime: String(Math.floor(Date.now() / 1000)) },
        { name: "someone-else", creationTime: "100" },
      ] });
    }
    return Response.json({});
  };
  return { calls, fetchImpl };
}

const config = {
  agentId: "narrator-agent",
  parivoxBaseUrl: "https://rooms.example",
  parivoxApiKey: "nxk_test",
  addressSalt: "salt",
  livekit: { livekitUrl: "wss://lk.example", apiKey: "APIkey", apiSecret: "secret" },
};

test("a session creates a limited room, dispatches the narrator with context, and returns a token", async () => {
  const { calls, fetchImpl } = fakeFetch();
  const out = await startSession(
    { body: JSON.stringify({ version: episode.version, position: 30, followUpId: "railroad" }), ip: "1.2.3.4" },
    { config, episode, limits: memoryLimits(), fetchImpl, now: Date.parse("2026-12-08T17:00:00Z") },
  );
  assert.equal(out.status, 201);
  const { wsUrl, token, endsAt } = JSON.parse(out.body);
  assert.equal(wsUrl, "wss://lk.example");
  assert.equal(endsAt, "2026-12-08T17:05:00.000Z");
  const [create, dispatch] = calls;
  assert.ok(create.url.endsWith("/twirp/livekit.RoomService/CreateRoom"));
  assert.equal(JSON.parse(create.body.metadata)["nexus.maxMeetingEndsAt"], endsAt);
  assert.equal(dispatch.url, "https://rooms.example/api/v1/agent-dispatches");
  assert.equal(dispatch.headers.authorization, "Bearer nxk_test");
  assert.equal(dispatch.body.roomName, create.body.name);
  assert.equal(dispatch.body.intro, "skip");
  assert.equal(dispatch.body.context.priorSuggestedQuestion, episode.followUps.railroad.question);
  const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
  assert.equal(claims.video.room, create.body.name);
  assert.equal(claims.sub, dispatch.body.hostIdentity);
  assert.ok(!out.body.includes("nxk_test") && !out.body.includes("secret"));
});

test("limits stop a visitor after the hourly allowance, and bad input never reaches Parivox", async () => {
  const { calls, fetchImpl } = fakeFetch();
  const limits = memoryLimits();
  const body = JSON.stringify({ version: episode.version, position: 1 });
  for (let i = 0; i < PER_ADDRESS_PER_HOUR; i += 1) {
    assert.equal((await startSession({ body, ip: "5.6.7.8" }, { config, episode, limits, fetchImpl })).status, 201);
  }
  assert.equal((await startSession({ body, ip: "5.6.7.8" }, { config, episode, limits, fetchImpl })).status, 429);
  const before = calls.length;
  assert.equal((await startSession({ body: "{", ip: "9.9.9.9" }, { config, episode, limits, fetchImpl })).status, 400);
  assert.equal(calls.length, before);
});

test("a refused dispatch is reported without detail", async () => {
  const { fetchImpl } = fakeFetch(402);
  const out = await startSession(
    { body: JSON.stringify({ version: episode.version, position: 1 }), ip: "1.1.1.1" },
    { config, episode, limits: memoryLimits(), fetchImpl },
  );
  assert.equal(out.status, 503);
});

test("the sweep removes only narrator rooms past the limit", async () => {
  const { calls, fetchImpl } = fakeFetch();
  assert.equal(await sweepRooms({ config, fetchImpl }), 1);
  const deletes = calls.filter((call) => call.url.endsWith("/DeleteRoom")).map((call) => call.body.room);
  assert.deepEqual(deletes, ["narrator-old"]);
});
