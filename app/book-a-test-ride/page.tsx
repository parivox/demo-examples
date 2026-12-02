import type { Metadata } from "next";
import Link from "next/link";
import ChatWidgetDemo from "../chat-widget/ChatWidgetDemo";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";
import ToolCallFeed from "./ToolCallFeed";

const demo = demoBySlug("book-a-test-ride");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** Lantern Bay Bikes Test Rides, the demo room. Override to try your own room. */
const ROOM_SLUG =
  process.env.NEXT_PUBLIC_TEST_RIDE_ROOM_SLUG?.trim().toLowerCase() || "";
/** The MCP server's base path; same origin on demo.parivox.net. */
const API_URL = (process.env.NEXT_PUBLIC_TEST_RIDES_API_URL?.trim() || "http://localhost:8787/api/test-rides").replace(/\/$/, "");
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3003";
const MCP_URL = new URL(`${API_URL}/mcp`, SITE_URL).href;

export const metadata: Metadata = {
  title: "Book a test ride",
  description: demo.problem + " " + demo.solution,
};

const TOOLS_CALL = `POST ${MCP_URL}
Content-Type: application/json

{"jsonrpc": "2.0", "id": 1, "method": "tools/call",
 "params": {"name": "check_test_ride_availability",
            "arguments": {"date": "2026-12-04", "bike": "e-bike"}}}`;

const AGENT_MCP = `{
  "name": "Lantern Bay test rides",
  "url": "${MCP_URL}",
  "auth": { "type": "none" },
  "llmInstructions": "Use these tools to check and book free 30-minute test rides. Always check availability before offering times, and read the booking back before you book it."
}`;

export default function BookATestRidePage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Book a test ride</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Bring your own MCP server</p>
          <h1>{demo.title}</h1>
          <p className="lede">{demo.solution}</p>
          {REPO_URL && (
            <a className="btn btn-outline btn-sm" href={sourceUrl(demo)} target="_blank" rel="noopener noreferrer">
              <GitHub /> View this demo&rsquo;s code<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </header>

        <section className="demo-section problem">
          <h2>The problem</h2>
          <p>
            An agent that can only answer questions sends people off to a form to do the thing they came for. To book,
            check an order or change a reservation, the agent has to reach your own systems, and those systems are
            yours: your calendar, your rules, your database.
          </p>
          <ul className="check-list">
            <li>The agent should act through your API, not a copy of your data pasted into a prompt.</li>
            <li>You should keep your business logic where it is, in your code, on your infrastructure.</li>
            <li>The same tools should work whether the customer types or talks.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="The demo story">
            <p className="kicker">The story</p>
            <p>
              <strong>Lantern Bay Bikes</strong> (made up for this demo) lets people take an e-bike, the cargo bike or
              the tandem for a free 30-minute test ride before a multi-day rental. Until now, Juniper could only say
              &ldquo;book on our website&rdquo;.
            </p>
            <p>
              The shop&rsquo;s developer wrote a small MCP server in front of its booking calendar and gave it to
              Juniper. Now Juniper checks the real calendar and books the ride in the chat or on a call. The
              shop&rsquo;s code decides what is free; Juniper never guesses.
            </p>
          </aside>
          <ol className="steps compact">
            <li>
              Press <strong>Ask Juniper</strong>, pass the CAPTCHA, and ask something like &ldquo;Can I try the cargo
              bike this Thursday afternoon?&rdquo;
            </li>
            <li>
              Pick a time. Juniper reads the booking back, books it, and gives
              you a confirmation code.
            </li>
            <li>
              Watch the list under the chat: each tool call Juniper makes to the shop&rsquo;s server appears there.
              Or press <strong>Talk to Juniper</strong> and book one by voice.
            </li>
          </ol>
          <ChatWidgetDemo
            roomSlug={ROOM_SLUG}
            baseUrl={NEXUS_BASE_URL}
            roomEnvVar="NEXT_PUBLIC_TEST_RIDE_ROOM_SLUG"
            call
            transcriptInChat
          />
          <ToolCallFeed apiUrl={API_URL} />
          <p className="note">
            Bookings are fictional. The shared feed shows tool names, outcomes, and timing. Online cancellation is unavailable in this demo.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox solves it</h2>
          <ol className="steps">
            <li>
              <strong>You host the tools.</strong> The shop&rsquo;s MCP server is a few hundred lines of JavaScript on AWS
              Lambda with one DynamoDB table. It exposes tools to list bikes, check availability, and book a ride. Parivox never sees the calendar, only what the tools return.
            </li>
            <li>
              <strong>You attach it to the agent.</strong> In the agent&rsquo;s settings, under{" "}
              <strong>MCP Servers</strong>, add the server&rsquo;s URL and a sentence on when to use it. When a chat
              starts, Parivox asks the server for its tools and gives them to the agent.
            </li>
            <li>
              <strong>You decide where it&rsquo;s allowed.</strong> Website visitors are anonymous, so the chat widget
              gives them no tools beyond the knowledge base unless the room owner turns on{" "}
              <strong>MCP servers</strong> under the widget&rsquo;s agent tools.
            </li>
            <li>
              <strong>The agent calls them mid-conversation.</strong> Typed or spoken, Juniper calls{" "}
              <code>check_test_ride_availability</code> before offering times and <code>book_test_ride</code> only
              after reading the booking back. When a slot is gone, the tool says why, and Juniper says so.
            </li>
            <li>
              <strong>The same limits apply.</strong> CAPTCHA before each chat, a daily spend cap on the room, and on
              the server&rsquo;s side a cap of 300 bookings a day.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Add it to your agent</h2>
          <p>
            Any MCP server reachable over HTTPS works. This one answers plain JSON-RPC over HTTP POST, which covers
            Parivox&rsquo;s default transport and the Streamable HTTP transport other MCP clients use. You can call it
            yourself:
          </p>
          <CopyableCode code={TOOLS_CALL} label="A tool call" />
          <p>
            In Parivox, open the agent, go to <strong>MCP Servers</strong>, and add the server. Through the API or the
            Parivox MCP connector, the agent&rsquo;s entry looks like this:
          </p>
          <CopyableCode code={AGENT_MCP} label="Agent MCP server" />
          <ol className="steps compact">
            <li>
              Embed the room&rsquo;s chat widget as in the <Link href="/chat-widget/">chat widget demo</Link>, with a
              call as in the <Link href="/chat-widget-voice/">voice demo</Link> if you like.
            </li>
            <li>
              In the room&rsquo;s chat widget settings, under the agent&rsquo;s tools, turn on{" "}
              <strong>MCP servers</strong>.
            </li>
            <li>
              Tell the agent in its prompt what it may book and what it must confirm first. Tool descriptions on your
              server do the rest.
            </li>
          </ol>
          <p className="note">
            For a server that needs credentials, Parivox stores an API key header for the agent, and a backend that
            starts agents through <code>/api/v1/agent-dispatches</code> can pass per-session MCP servers with
            short-lived headers.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/tree/${SOURCE_REF}/mcp/test-rides`} target="_blank" rel="noopener noreferrer">
                  mcp/test-rides/
                </a>{" "}
                is the MCP server: <code>tools.mjs</code> (the booking tools), <code>shop.mjs</code> (hours, bikes and
                slots), <code>server.mjs</code> (JSON-RPC), <code>store.mjs</code> (DynamoDB) and{" "}
                <code>index.mjs</code> (the Lambda handler). <code>npm run mcp:dev</code> runs it locally.
              </li>
              <li>
                <a href={`${REPO_URL}/tree/${SOURCE_REF}/app/book-a-test-ride`} target="_blank" rel="noopener noreferrer">
                  app/book-a-test-ride/
                </a>{" "}
                is this page and the tool-call list, with a README on running it against your own room.
              </li>
            </ul>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
