"use client";

import { useEffect, useState } from "react";

/**
 * The live list of tool calls the test-ride MCP server has answered, from
 * every visitor, newest first. The server keeps two hours of calls and never
 * records names; see mcp/test-rides/store.mjs.
 */

type ToolCall = { at: string; tool: string; ok: boolean; ms: number };

const POLL_MS = 4000;

function ago(iso: string, now: number): string {
  const seconds = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min ago` : `${Math.round(minutes / 60)} h ago`;
}

export default function ToolCallFeed({
  apiUrl,
  title = "Tool calls to the shop\u2019s MCP server",
}: {
  apiUrl: string;
  title?: string;
}) {
  const [calls, setCalls] = useState<ToolCall[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load() {
      if (document.visibilityState === "visible") {
        try {
          const res = await fetch(`${apiUrl}/activity`, { cache: "no-store" });
          if (!res.ok) throw new Error(String(res.status));
          const body = (await res.json()) as { calls?: ToolCall[] };
          if (!stopped) {
            setCalls(Array.isArray(body.calls) ? body.calls : []);
            setFailed(false);
          }
        } catch {
          if (!stopped) setFailed(true);
        }
        if (!stopped) setNow(Date.now());
      }
      if (!stopped) timer = setTimeout(load, POLL_MS);
    }
    void load();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [apiUrl]);

  return (
    <section className="tool-feed" aria-labelledby="tool-feed-heading">
      <div className="tool-feed-head">
        <h3 id="tool-feed-heading">{title}</h3>
        <span className="tool-feed-live" aria-hidden="true">
          Live
        </span>
      </div>
      {failed && calls === null ? (
        <p className="tool-feed-empty">The activity feed isn&rsquo;t reachable right now. The chat still works.</p>
      ) : calls === null ? (
        <p className="tool-feed-empty">Loading…</p>
      ) : calls.length === 0 ? (
        <p className="tool-feed-empty">No calls in the last two hours. Ask Juniper about a test ride and watch this list.</p>
      ) : (
        <ol className="tool-feed-list" aria-live="polite">
          {calls.map((call) => (
            <li key={`${call.at}-${call.tool}`} data-ok={call.ok}>
              <code>{call.tool}</code>
              <span className="tool-feed-summary">{call.ok ? "Completed" : "Declined"}</span>
              <span className="tool-feed-meta">
                {call.ms} ms · {ago(call.at, now)}
              </span>
            </li>
          ))}
        </ol>
      )}
      <p className="tool-feed-foot">All visitors, last two hours. Shows the tool name, result status, and timing.</p>
    </section>
  );
}
