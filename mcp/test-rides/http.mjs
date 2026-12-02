/**
 * HTTP routing shared by the Lambda handler and the local dev server.
 *
 *   POST /api/test-rides/mcp       the test-ride MCP endpoint (JSON-RPC)
 *   GET  /api/test-rides/activity  its last tool calls, for the demo page
 *   POST /api/repairs/mcp          the repair desk MCP endpoint
 *   GET  /api/repairs/activity     its last tool calls
 */
import { handleRpc, SERVERS } from "./server.mjs";

const MAX_BODY_BYTES = 64 * 1024;
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-session-id",
};

const json = (status, body, extra = {}) => ({
  status,
  headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS, ...extra },
  body: body === null ? "" : JSON.stringify(body),
});

/** request: { method, path, body (string) } -> { status, headers, body } */
export async function route({ method, path, body }, store) {
  const p = path.replace(/\/+$/, "");
  if (method === "OPTIONS") return json(204, null);

  const server = /\/repairs\/(mcp|activity)$/.test(p) ? "repairs" : "test-rides";
  const feed = server === "repairs" ? "repairs" : "";

  if (p.endsWith("/test-rides/activity") || p.endsWith("/repairs/activity")) {
    if (method !== "GET") return json(405, { error: "Use GET." });
    const toolNames = new Set(SERVERS[server].tools.map(({ name }) => name));
    const calls = (await store.listActivity(feed))
      .filter(({ tool }) => toolNames.has(tool))
      .map(({ at, tool, ok, ms }) => ({ at, tool, ok, ms }));
    return json(200, { calls });
  }

  if (p.endsWith("/test-rides/mcp") || p.endsWith("/repairs/mcp")) {
    // No server-to-client stream: this server answers each POST directly.
    if (method !== "POST") return json(405, { error: "This MCP server takes POST only." }, { allow: "POST" });
    if (Buffer.byteLength(body ?? "", "utf8") > MAX_BODY_BYTES) return json(413, { error: "Request too large." });
    let message;
    try {
      message = JSON.parse(body ?? "");
    } catch {
      return json(400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error." } });
    }
    const response = await handleRpc(message, store, {
      server,
      onToolCall: (entry) => store.logActivity(entry, feed).catch(() => {}),
    });
    return response === null ? json(202, null) : json(200, response);
  }

  return json(404, { error: "Not found." });
}
