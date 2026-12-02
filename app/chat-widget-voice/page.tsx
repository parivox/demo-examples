import type { Metadata } from "next";
import Link from "next/link";
import ChatWidgetDemo from "../chat-widget/ChatWidgetDemo";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";

const demo = demoBySlug("chat-widget-voice");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** Lantern Bay Bikes Voice, the demo room. Override to try your own room. */
const ROOM_SLUG =
  process.env.NEXT_PUBLIC_CHAT_WIDGET_VOICE_ROOM_SLUG?.trim().toLowerCase() || "";
const CALL_MINUTES = 5;

export const metadata: Metadata = {
  title: "Chat widget with a voice call",
  description: demo.problem + " " + demo.solution,
};

const EMBED_SNIPPET = `<script src="${NEXUS_BASE_URL}/embed/permanent-room.js" async></script>
<nexus-permanent-room
  room-slug="your-room-slug"
  mode="chat"
  placement="bottom-right"
  zoom="on"
  transcript-in-chat="on">
</nexus-permanent-room>`;

const UPGRADE_SNIPPET = `<button onclick="document.querySelector('nexus-permanent-room').upgrade()">
  Talk to us
</button>`;

export default function ChatWidgetVoiceDemoPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Chat widget with voice</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Chat widget with a voice call</p>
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
            A text chat is cheap and easy to protect, and it is the right place to start. But some visitors are on a
            phone, in a hurry, or have a question that takes a paragraph to type and ten seconds to say. Sending them
            to a phone line or a separate voice app loses the conversation they already had.
          </p>
          <ul className="check-list">
            <li>Visitors should be able to switch from typing to talking without starting over.</li>
            <li>Only people, not bots, should get a voice call, because voice costs far more than text.</li>
            <li>Call length, calls at once and daily spend should all have hard limits.</li>
          </ul>
          <p className="note">
            This builds on the <Link href="/chat-widget/">chat widget with CAPTCHA</Link> demo. Everything there still
            applies; this page adds the call.
          </p>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="The demo story">
            <p className="kicker">The story</p>
            <p>
              The bots are gone from <strong>Lantern Bay Bikes</strong>&rsquo; chat. (The shop is made up for this
              demo.) Now the questions come from riders standing at the harbour wall with a phone in one hand and a
              bike in the other, trying to type &ldquo;which trail is flat enough for a kid&rsquo;s bike?&rdquo;
            </p>
            <p>
              So the shop turned on <strong>Talk to Juniper</strong>. A rider can start typing, then switch to a
              voice call with Juniper on the same chat. Juniper picks up where the typing left off, and calls last at
              most {CALL_MINUTES} minutes.
            </p>
          </aside>
          <ol className="steps compact">
            <li>
              Press <strong>Ask Juniper</strong>, pass the CAPTCHA, and type a question, such as what an e-bike costs
              for three days.
            </li>
            <li>
              Once the chat is open, press <strong>Talk to Juniper</strong> in it. Confirm the notice, and allow
              your microphone when the browser asks.
            </li>
            <li>
              Ask a follow-up out loud. Juniper already knows what you typed, and what you both say appears in the
              same chat, marked with a mic. Press <strong>End call</strong> to go back to typing; it is one
              conversation the whole time.
            </li>
          </ol>
          <ChatWidgetDemo
            roomSlug={ROOM_SLUG}
            baseUrl={NEXUS_BASE_URL}
            roomEnvVar="NEXT_PUBLIC_CHAT_WIDGET_VOICE_ROOM_SLUG"
            call
            zoom
            transcriptInChat
          />
          <p className="note">
            You need a microphone and headphones help. If the call button is missing, the room has no calls left for
            today and the chat still works by text.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox solves it</h2>
          <ol className="steps">
            <li>
              <strong>Every call starts as a chat.</strong> The visitor has already passed the CAPTCHA and is in a
              private, text-only chat. There is no separate voice entry point for a bot to find.
            </li>
            <li>
              <strong>Microphone first, then the call.</strong> The chat asks the browser for the microphone before it
              asks Parivox for a call, so a blocked microphone never starts one.
            </li>
            <li>
              <strong>The server decides.</strong> Parivox checks that the caller is the chat&rsquo;s own visitor, that
              the room allows calls, and that the call time, calls already running and money left under the daily
              cap all allow another one. Only then does the visitor get permission to send audio.
            </li>
            <li>
              <strong>Same connection, same agent.</strong> Nothing reconnects. The agent stops answering in text and
              starts talking, with the typed chat as its history, so the visitor doesn&rsquo;t repeat themselves.
            </li>
            <li>
              <strong>Hard limits.</strong> This room allows {CALL_MINUTES}-minute calls and three calls at once. A
              call with nobody speaking for two minutes returns to chat, and no new call starts when less than $0.50
              is left under the room&rsquo;s $5 daily cap.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Add it to your site</h2>
          <p>
            The embed code is the same as the text chat. <code>zoom=&quot;on&quot;</code> is optional: it adds an
            Expand button, and grows the chat over the page when a visitor turns on their camera.{" "}
            <code>transcript-in-chat=&quot;on&quot;</code> is optional too: it shows what is said on the call as chat
            bubbles, so typing and talking read as one conversation. Without it, the call bar shows a one-line caption
            instead.
          </p>
          <CopyableCode code={EMBED_SNIPPET} label="Embed code" />
          <p>
            The <strong>Talk</strong> button appears inside the open chat. To also offer a call from your own page,
            call <code>upgrade()</code> on the element. It opens the chat and offers the call:
          </p>
          <CopyableCode code={UPGRADE_SNIPPET} label="Call button" />
          <p>Then, in your Parivox room&rsquo;s chat widget settings, under <strong>Live call</strong>:</p>
          <ol className="steps compact">
            <li>
              Set <strong>Let visitors switch to a call</strong> to <strong>Voice</strong>, or to{" "}
              <strong>Voice and camera</strong>.
            </li>
            <li>
              Set the <strong>Call button label</strong>, <strong>Longest call (minutes)</strong> and{" "}
              <strong>Calls at once</strong>.
            </li>
            <li>
              Keep CAPTCHA on and set a daily spend cap. Calls count toward it and cost more than typed chats.
            </li>
          </ol>
          <p className="note">
            Besides the text chat&rsquo;s events, the element fires <code>nexus-room-chat-upgrade</code> (with the
            call&rsquo;s <code>mode</code>) when a call starts and <code>nexus-room-chat-downgrade</code> when it
            ends. A blocked microphone is a <code>nexus-room-chat-error</code> with <code>code: &quot;media-blocked&quot;</code>.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <p>This demo reuses the chat widget demo&rsquo;s component with two more options:</p>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/chat-widget/ChatWidgetDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  app/chat-widget/ChatWidgetDemo.tsx
                </a>{" "}
                mounts the widget; its <code>call</code> option reports the call events, <code>zoom</code> sets{" "}
                <code>zoom=&quot;on&quot;</code> and <code>transcriptInChat</code> sets{" "}
                <code>transcript-in-chat=&quot;on&quot;</code>.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/chat-widget-voice/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/chat-widget-voice/page.tsx
                </a>{" "}
                is this page, including the snippets above.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/chat-widget-voice/README.md`} target="_blank" rel="noopener noreferrer">
                  app/chat-widget-voice/README.md
                </a>{" "}
                explains how to run it against your own room.
              </li>
            </ul>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
