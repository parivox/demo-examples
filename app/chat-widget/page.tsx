import type { Metadata } from "next";
import Link from "next/link";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, bundleFileUrl, bundleImportUrl, demoBySlug, sourceUrl } from "../demos";
import ChatWidgetDemo from "./ChatWidgetDemo";
import CopyableCode from "./CopyableCode";

const demo = demoBySlug("chat-widget");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** Lantern Bay Bikes Chat, the demo room. Override to try your own room. */
const ROOM_SLUG = process.env.NEXT_PUBLIC_CHAT_WIDGET_ROOM_SLUG?.trim().toLowerCase() || "";

export const metadata: Metadata = {
  title: "Chat widget with CAPTCHA",
  description: demo.problem + " " + demo.solution,
};

const EMBED_SNIPPET = `<script src="${NEXUS_BASE_URL}/embed/permanent-room.js" async></script>
<nexus-permanent-room
  room-slug="your-room-slug"
  mode="chat"
  placement="bottom-right">
</nexus-permanent-room>`;

export default function ChatWidgetDemoPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link prefetch={false} href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Chat widget</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Chat widget with CAPTCHA</p>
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
            You want an AI agent answering questions on your website. The moment a chat box is public, it is open to
            everyone, including scripts. Every conversation starts a model session, so a bot hammering the page costs
            you real money and can drown out the people you built it for.
          </p>
          <ul className="check-list">
            <li>Visitors should not need an account to ask a question.</li>
            <li>Bots should be stopped before anything that costs money starts.</li>
            <li>Spend should have a hard ceiling, even when something gets through.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="The demo story">
            <p className="kicker">The story</p>
            <p>
              <strong>Lantern Bay Bikes</strong> is a small bike rental shop in a seaside town. (It&rsquo;s made up for
              this demo.) They put an AI chat on their website so visitors could ask about bikes, prices, routes and
              opening hours. Within a week, bots were opening hundreds of chats a day, and the model bill was growing
              faster than bookings.
            </p>
            <p>
              Now the chat runs on Parivox. <strong>Juniper</strong>, their front-desk agent, answers from the
              shop&rsquo;s facts, every visitor passes a CAPTCHA before a chat starts, and the room has a $5 daily cap.
            </p>
          </aside>
          <p>
            Press <strong>Ask Juniper</strong> to start a chat. Try a starter question, or ask what an e-bike costs for
            three days. Before anything starts, Cloudflare Turnstile checks that you
            are a person. Most of the time that is invisible; sometimes it asks you to tick a box. Then the agent
            answers in text.
          </p>
          <ChatWidgetDemo roomSlug={ROOM_SLUG} baseUrl={NEXUS_BASE_URL} roomEnvVar="NEXT_PUBLIC_CHAT_WIDGET_ROOM_SLUG" />
        </section>

        <section className="demo-section">
          <h2>How Parivox solves it</h2>
          <ol className="steps">
            <li>
              <strong>Nothing runs until a visitor asks.</strong> The closed launcher is drawn from a small public
              settings request. No meeting, token or agent exists yet.
            </li>
            <li>
              <strong>CAPTCHA first.</strong> On Open, the chat panel runs Turnstile. Parivox checks the token with
              Cloudflare on the server and refuses to start the chat if it fails.
            </li>
            <li>
              <strong>A private, text-only chat.</strong> Each visitor gets their own chat with the room&rsquo;s agent.
              The visitor can send messages but cannot publish audio or video, and the agent only gets tools that are
              safe for anonymous visitors.
            </li>
            <li>
              <strong>Spend stays bounded.</strong> A daily spend cap on the room stops new chats once it is reached.
              Quiet chats close after 10 minutes, and visitor chats are kept for 30 days, or not at all with Zero
              Retention.
            </li>
            <li>
              <strong>Only your sites can embed it.</strong> The widget loads only on origins you list in the
              room&rsquo;s framing settings.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Add it to your site</h2>
          <p>Copy this demo into your Parivox account, then add two lines of HTML to your site.</p>
          <ol className="steps compact">
            <li>
              <a href={bundleImportUrl(demo)} target="_blank" rel="noopener noreferrer">
                Import this demo into Parivox<span className="sr-only"> (opens in a new tab)</span>
              </a>
              . Sign in, and when asked for <strong>The site that will show the chat widget</strong>, enter your
              site&rsquo;s exact origin, such as <code>https://www.example.com</code>. It creates Juniper and a room set
              up like this one. Chats use your account&rsquo;s balance, and the room caps widget spend at $5 a day.
            </li>
            <li>Put the room slug the import shows in place of <code>your-room-slug</code>.</li>
          </ol>
          <CopyableCode code={EMBED_SNIPPET} label="Embed code" />
          <p className="note">
            The import reads{" "}
            <a href={bundleFileUrl(demo)} target="_blank" rel="noopener noreferrer">
              bundle.yaml<span className="sr-only"> (opens in a new tab)</span>
            </a>
            , a Parivox bundle file you can read first or import with an MCP client. Importing it again updates the same
            agent and room.
          </p>
          <p>To set up a room of your own instead, in your Parivox room&rsquo;s settings:</p>
          <ol className="steps compact">
            <li>
              Make the room public, with a private meeting for each visitor.
            </li>
            <li>
              Under <strong>Framing</strong>, turn on <strong>Enable secure framing</strong> and add your
              site&rsquo;s exact origin, such as <code>https://www.example.com</code>, to{" "}
              <strong>Allowed parent origins</strong>.
            </li>
            <li>
              Turn on <strong>Turn on the chat widget</strong> and{" "}
              <strong>Ask visitors to pass a CAPTCHA before each chat</strong>. Set the colours, welcome message,
              starter questions and daily spend cap there too.
            </li>
          </ol>
          <p className="note">
            <code>placement</code> can be <code>bottom-right</code>, <code>bottom-left</code>, <code>top-right</code>,{" "}
            <code>top-left</code>, <code>left</code>, <code>right</code> or <code>inline</code>. The element also has{" "}
            <code>open()</code> and <code>close()</code> methods and fires <code>nexus-room-chat-ready</code>,{" "}
            <code>-open</code>, <code>-close</code>, <code>-ended</code> and <code>-error</code> events.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <p>This page is a small Next.js app. The parts worth copying:</p>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/chat-widget/ChatWidgetDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  app/chat-widget/ChatWidgetDemo.tsx
                </a>{" "}
                loads the embed script, mounts the widget and listens for its events.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/chat-widget/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/chat-widget/page.tsx
                </a>{" "}
                is this page, including the embed snippet above.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/chat-widget/README.md`} target="_blank" rel="noopener noreferrer">
                  app/chat-widget/README.md
                </a>{" "}
                explains how to run the demo locally against your own room.
              </li>
            </ul>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
