/**
 * Local server for the narrator backend on port 8788, with in-memory limits.
 * Reads its settings from the environment (see server/narrator/README.md):
 *   NARRATOR_AGENT_ID, PARIVOX_API_KEY, LIVEKIT_URL, LIVEKIT_API_KEY,
 *   LIVEKIT_API_SECRET, and optionally PARIVOX_BASE_URL.
 */
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { memoryLimits, startSession } from "./session.mjs";

const episode = JSON.parse(readFileSync(new URL("./episode.json", import.meta.url), "utf8"));
const missing = ["NARRATOR_AGENT_ID", "PARIVOX_API_KEY", "LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"]
  .filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Set ${missing.join(", ")} first. See server/narrator/README.md.`);
  process.exit(1);
}
const config = {
  agentId: process.env.NARRATOR_AGENT_ID,
  parivoxBaseUrl: (process.env.PARIVOX_BASE_URL || "https://rooms.parivox.net").replace(/\/+$/, ""),
  parivoxApiKey: process.env.PARIVOX_API_KEY,
  addressSalt: "local",
  livekit: {
    livekitUrl: process.env.LIVEKIT_URL,
    apiKey: process.env.LIVEKIT_API_KEY,
    apiSecret: process.env.LIVEKIT_API_SECRET,
  },
};
const limits = memoryLimits();

createServer(async (req, res) => {
  const cors = { "access-control-allow-origin": "http://localhost:3003", "access-control-allow-headers": "content-type" };
  if (req.method === "OPTIONS") {
    res.writeHead(204, { ...cors, "access-control-allow-methods": "POST" }).end();
    return;
  }
  if (req.url !== "/api/narrator/session" || req.method !== "POST") {
    res.writeHead(404, cors).end();
    return;
  }
  let body = "";
  for await (const chunk of req) body += chunk;
  try {
    const out = await startSession({ body, ip: req.socket.remoteAddress ?? "local" }, { config, episode, limits });
    res.writeHead(out.status, { ...out.headers, ...cors }).end(out.body);
  } catch (error) {
    console.error(error);
    res.writeHead(502, { "content-type": "application/json", ...cors }).end('{"error":"The narrator is unavailable right now."}');
  }
}).listen(8788, "127.0.0.1", () => console.log("Narrator backend on http://localhost:8788/api/narrator/session"));
