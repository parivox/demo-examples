import type { Metadata } from "next";
import Link from "next/link";
import { GitHub } from "../components/Icons";
import PermanentRoomEmbed from "../components/PermanentRoomEmbed";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";
import { HARBOR_AGENT_CARD, HARBOR_TASK_EVENTS } from "./harbor";

const demo = demoBySlug("a2a-supplier");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** Lantern Bay Bikes Repairs: public, a room per visitor, agent with a task specialist. */
const ROOM_SLUG =
  process.env.NEXT_PUBLIC_A2A_SUPPLIER_ROOM_SLUG?.trim().toLowerCase() || "";
const DEV_A2A_URL = "https://dev.parivox.net/a2a-agents/";
const EXAMPLES_URL = "https://github.com/parivox/parivox-a2a-examples";
const HARBOR_SOURCE_URL = `${EXAMPLES_URL}/tree/main/agents/harbor-parts-supply`;

export const metadata: Metadata = {
  title: "An AI agent that hands work to another company's agent",
  description: demo.problem + " " + demo.solution,
};

const ASK = "The motor controller on my 2021 cargo bike died. Can you get me a new one, and how long will it take?";

export default function A2aSupplierDemoPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">All demos</Link> <span aria-hidden="true">/</span> <span>A2A supplier hand-off</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Agent-to-agent (A2A)</p>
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
            A customer asks a shop&rsquo;s AI agent something only a supplier can answer: is the part in stock, what
            does it cost, when can it be here. The answer lives in another company&rsquo;s systems, and that company
            won&rsquo;t hand out database access or build a custom integration for every shop it sells to.
          </p>
          <ul className="check-list">
            <li>The supplier should run its own agent, on its own servers, and answer in its own words.</li>
            <li>The shop&rsquo;s agent should send only what the supplier needs, never the whole conversation.</li>
            <li>The customer shouldn&rsquo;t sit in silence while the supplier works.</li>
            <li>The shop should be able to see afterwards exactly what was sent and what came back.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="The demo story">
            <p className="kicker">The story</p>
            <p>
              <strong>Juniper</strong> runs the front desk at Lantern Bay Bikes, the same fictional shop as the other
              demos, which also repairs customers&rsquo; bikes. Its parts come from{" "}
              <strong>Harbor Parts Supply</strong>, a fictional distributor with its own A2A agent. That agent is not
              a Parivox agent: it is a small Python service that publishes an Agent Card and answers A2A tasks from a
              parts catalog.
            </p>
          </aside>
          <ol className="steps compact">
            <li>Start the call below and allow your microphone, or type in the chat.</li>
            <li>
              Ask Juniper: <q>{ASK}</q>
            </li>
            <li>
              Juniper says it&rsquo;s checking with Harbor Parts Supply and keeps talking with you. Watch the chat:
              Harbor&rsquo;s own progress lines appear under its name.
            </li>
            <li>
              About 20 seconds later Juniper comes back by itself with the quote: the part, its price, when it
              arrives and a compatibility note. Ask a follow-up, such as <q>What about the other one?</q>
            </li>
          </ol>
          <div className="a2a-layout">
            <div className="room-embed">
              {ROOM_SLUG ? (
                <PermanentRoomEmbed roomSlug={ROOM_SLUG} baseUrl={NEXUS_BASE_URL} title="Lantern Bay Bikes repairs" height="560px" />
              ) : (
                <p className="note">Set <code>NEXT_PUBLIC_A2A_SUPPLIER_ROOM_SLUG</code> in <code>.env.local</code> to try this demo.</p>
              )}
            </div>
            <aside className="a2a-panel" aria-labelledby="a2a-panel-heading">
              <h3 id="a2a-panel-heading">What goes over the wire</h3>
              <p className="a2a-panel-intro">
                One A2A task, as Harbor&rsquo;s agent sends it back for the question above. Each{" "}
                <code>WORKING</code> message becomes a chat line.
              </p>
              <ol className="a2a-events">
                {HARBOR_TASK_EVENTS.map((event) => (
                  <li key={`${event.at}-${event.kind}`} data-kind={event.kind}>
                    <span className="a2a-event-at">{event.at}</span>
                    <code className="a2a-event-kind">{event.kind}</code>
                    <span className="a2a-event-text">{event.text}</span>
                  </li>
                ))}
              </ol>
              <details className="a2a-card">
                <summary>Harbor Parts Supply&rsquo;s Agent Card</summary>
                <figure className="code-block">
                  <figcaption>/.well-known/agent-card.json</figcaption>
                  <pre>
                    <code>{JSON.stringify(HARBOR_AGENT_CARD, null, 2)}</code>
                  </pre>
                </figure>
              </details>
            </aside>
          </div>
          <p className="note">
            Harbor Parts Supply, its parts and prices are made up, and its answers come from fixed data, so the same
            question always gets the same quote. Calls are capped in length and number. See{" "}
            <Link href="/privacy/">demo privacy</Link>.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox does it</h2>
          <ol className="steps">
            <li>
              <strong>A task specialist on the agent.</strong> Juniper&rsquo;s agent record lists Harbor Parts Supply
              under <strong>A2A Agents</strong> with the type <strong>Task</strong>, its endpoint and a description of
              what it quotes. That gives Juniper a <code>delegate_task</code> tool and tells it, by name, who it can
              hand work to.
            </li>
            <li>
              <strong>Only the task leaves.</strong> Juniper writes the request to stand alone (&ldquo;motor
              controller for a 2021 cargo bike, price and delivery time&rdquo;) and may attach short excerpts from the
              conversation. Harbor sees nothing else: not the room, not your name, not the rest of the chat.
            </li>
            <li>
              <strong>The conversation keeps going.</strong> Parivox reads Harbor&rsquo;s Agent Card, sends the task
              over A2A 1.0 and streams the replies. Juniper says how long it usually takes, from the duration the card
              declares, and carries on talking while Harbor&rsquo;s progress appears in the chat.
            </li>
            <li>
              <strong>The answer comes back unprompted.</strong> When the task completes, the quote is posted to the
              chat under Harbor&rsquo;s name and added to Juniper&rsquo;s context, and Juniper tells you what it found
              in its own words. Follow-up questions are answered from the quote.
            </li>
            <li>
              <strong>Everything is on the record.</strong> The room&rsquo;s meeting log shows each step as an{" "}
              <code>a2a_call</code> event: what was sent, word for word, each progress line, and what came back and
              how long it took.
            </li>
            <li>
              <strong>Closed network.</strong> Harbor&rsquo;s agent here runs on a private network that only Parivox
              agents can reach, with an API key Parivox stores. Your own A2A agent can run anywhere Parivox can reach.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Connect your own agent</h2>
          <ol className="steps compact">
            <li>
              Build an A2A agent that publishes an Agent Card and streams task updates, in any language. The{" "}
              <a href={HARBOR_SOURCE_URL} target="_blank" rel="noopener noreferrer">
                Harbor Parts Supply example<span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              is a few hundred lines of Python with no model or key.
            </li>
            <li>
              In Parivox Workspace, open your agent in the Agent Editor, go to <strong>Skills</strong> and add it
              under <strong>A2A Agents</strong>. Set <strong>Agent Type</strong> to <strong>Task</strong> and
              describe what it does.
            </li>
            <li>
              In <strong>LLM Instructions</strong>, say when to hand work to it and what to ask the person first.
            </li>
          </ol>
          <p>
            <a className="btn btn-outline btn-sm" href={DEV_A2A_URL} target="_blank" rel="noopener noreferrer">
              Read the A2A developer guide<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <p>The supplier is its own service in its own repository; this page only embeds the shop&rsquo;s room.</p>
            <ul className="file-list">
              <li>
                <a href={HARBOR_SOURCE_URL} target="_blank" rel="noopener noreferrer">
                  parivox-a2a-examples/agents/harbor-parts-supply
                </a>{" "}
                is Harbor Parts Supply&rsquo;s A2A agent: card, catalog and task executor.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/a2a-supplier/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/a2a-supplier/page.tsx
                </a>{" "}
                is this page, and{" "}
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/a2a-supplier/harbor.ts`} target="_blank" rel="noopener noreferrer">
                  harbor.ts
                </a>{" "}
                holds the Agent Card and sample task shown beside the room.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/a2a-supplier/README.md`} target="_blank" rel="noopener noreferrer">
                  app/a2a-supplier/README.md
                </a>{" "}
                explains how to run it against your own room and agent.
              </li>
            </ul>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
