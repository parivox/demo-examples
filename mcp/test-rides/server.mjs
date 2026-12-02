/**
 * A minimal, stateless MCP server over HTTP: one JSON-RPC request per POST,
 * one JSON response. That covers Parivox's default `http` transport and the
 * Streamable HTTP transport (initialize, tools/list, tools/call) used by other
 * MCP clients, with no sessions to keep.
 */
import { REPAIR_TOOLS, callRepairTool } from "./repairs.mjs";
import { TOOLS, callTool } from "./tools.mjs";

export const PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
/** The two MCP servers this code serves: test rides, and the repair desk. */
export const SERVERS = {
  "test-rides": {
    info: { name: "lantern-bay-test-rides", title: "Lantern Bay Bikes test rides (Parivox demo)", version: "1.0.0" },
    instructions:
      "Books free test rides at Lantern Bay Bikes, a fictional shop in a Parivox demo. Check availability before offering times.",
    tools: TOOLS,
    call: callTool,
  },
  repairs: {
    info: { name: "lantern-bay-repairs", title: "Lantern Bay Bikes repair desk (Parivox demo)", version: "1.0.0" },
    instructions:
      "The repair menu and workshop drop-off calendar of Lantern Bay Bikes, a fictional shop in a Parivox demo. Quote from list_repair_services and check drop-off times before offering them.",
    tools: REPAIR_TOOLS,
    call: callRepairTool,
  },
};

const ok = (id, result) => ({ jsonrpc: "2.0", id, result });
const fail = (id, code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

/**
 * Handle one parsed JSON-RPC message. Returns the response object, or null for
 * a notification (which gets 202 and no body).
 */
export async function handleRpc(message, store, { now = new Date(), onToolCall, server = "test-rides", allowCancellation = false } = {}) {
  const { info, instructions, tools, call } = SERVERS[server] ?? SERVERS["test-rides"];
  if (!message || typeof message !== "object" || Array.isArray(message) || message.jsonrpc !== "2.0") {
    return fail(null, -32600, "Expected one JSON-RPC 2.0 request.");
  }
  const { id, method, params } = message;
  if (id === undefined) return null; // notifications/initialized and friends

  const availableTools = allowCancellation ? tools : tools.filter(({ name }) => !name.startsWith("cancel_"));

  switch (method) {
    case "initialize": {
      const requested = params?.protocolVersion;
      return ok(id, {
        protocolVersion: PROTOCOL_VERSIONS.includes(requested) ? requested : PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: info,
        instructions,
      });
    }
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: availableTools });
    case "tools/call": {
      const name = params?.name;
      if (!availableTools.some((tool) => tool.name === name)) return fail(id, -32602, "Tool unavailable.");
      const started = Date.now();
      const outcome = await call(name, params?.arguments, store, now);
      await onToolCall?.({ tool: name, ok: outcome.ok, ms: Date.now() - started });
      return ok(id, outcome.result);
    }
    default:
      return fail(id, -32601, `Method not found: ${method}`);
  }
}
