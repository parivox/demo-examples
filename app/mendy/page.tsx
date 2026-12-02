import type { Metadata } from "next";
import Link from "next/link";
import ChatWidgetDemo from "../chat-widget/ChatWidgetDemo";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";

const demo = demoBySlug("mendy");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** Mendy Demo, the demo room. Override to try your own room. */
const ROOM_SLUG = process.env.NEXT_PUBLIC_MENDY_ROOM_SLUG?.trim().toLowerCase() || "";
const SESSION_MINUTES = 15;
const MENDFUL_SESSIONS_URL = "https://www.mendful.world/get-session";

export const metadata: Metadata = {
  title: "Mendy, a private AI conflict coach",
  description: demo.problem + " " + demo.solution,
};

const EMBED_SNIPPET = `<script src="${NEXUS_BASE_URL}/embed/permanent-room.js" async></script>
<nexus-permanent-room
  room-slug="your-room-slug"
  mode="chat"
  placement="bottom-right"
  transcript-in-chat="on">
</nexus-permanent-room>`;

export default function MendyDemoPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Mendy, an AI conflict coach</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · AI coaching by text and voice</p>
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
            Most people facing a hard conversation have no one skilled to help them get ready. Trained coaches work,
            but there are only so many of them, sessions have to be booked, and many people don&rsquo;t reach out
            until a conflict has already escalated.
          </p>
          <p>An AI coach can be there at any hour, but only if it behaves like a good coach:</p>
          <ul className="check-list">
            <li>It hears how something is said, not just the words, and waits through pauses and tears.</li>
            <li>It keeps track of the time, so it checks in halfway and winds down instead of stopping mid-sentence.</li>
            <li>It puts links and notes where they can be read, not read aloud.</li>
            <li>Nothing personal is kept once the session ends.</li>
            <li>It stops coaching and gives real help when someone may be in danger.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="About Mendy">
            <p className="kicker">Meet Mendy</p>
            <p>
              <strong>Mendy</strong> is an AI conflict coach trained in{" "}
              <a href="https://www.mendful.world/" target="_blank" rel="noopener noreferrer">
                Mendful
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              &rsquo;s approach. It gives one adult a private session: first it listens and reflects what you feel
              and need, then, if you want, it helps you prepare for the real conversation and rehearse it, or work
              through a decision you&rsquo;re torn about.
            </p>
            <p>
              Sessions follow the shape of a human Mendful session, scaled to {SESSION_MINUTES} minutes for this demo. Start by
              typing, and switch to a voice call whenever you like.
            </p>
          </aside>
          <ol className="steps compact">
            <li>
              Press <strong>Talk with Mendy</strong>, pass the CAPTCHA, and pick a starter or type what&rsquo;s on
              your mind. A small, real situation works best, such as a chore argument with a housemate.
            </li>
            <li>
              Press <strong>Talk to Mendy</strong> in the chat to continue by voice, and allow your microphone. Mendy
              picks up where the typing left off.
            </li>
            <li>
              Ask Mendy to help you practise. Survey links, the conversation cheat sheet and any resources appear in
              the chat while Mendy talks.
            </li>
          </ol>
          <ChatWidgetDemo roomSlug={ROOM_SLUG} baseUrl={NEXUS_BASE_URL} roomEnvVar="NEXT_PUBLIC_MENDY_ROOM_SLUG" call transcriptInChat />
          <p className="note">
            Mendy is an AI, for adults 18 and over. It is not a therapist or a crisis service. If you are in danger,
            call your local emergency number. Nothing from a Mendy session is kept after it ends, so copy anything
            you want to keep before you close the chat. See <Link href="/privacy/">privacy</Link>.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox solves it</h2>
          <ol className="steps">
            <li>
              <strong>Emotion-aware voice.</strong> Mendy talks on Gemini Live, and answers typed messages with
              Gemini Flash. On calls it uses Parivox&rsquo;s opt-in voice
              tuning: it responds to tone of voice, may stay quiet instead of filling every pause, keeps long sessions
              going, and waits longer before deciding you&rsquo;ve finished speaking.
            </li>
            <li>
              <strong>Time left in the session.</strong> Parivox tells the agent how much time remains on every turn,
              from the widget&rsquo;s longest call or the meeting&rsquo;s end time. Mendy uses it for the halfway
              check-in and to start winding down about five minutes before the end.
            </li>
            <li>
              <strong>Chat posts during a call.</strong> While it talks, Mendy can post to the chat. Links, the cheat
              sheet and crisis resources arrive as text you can read and copy, instead of being read aloud.
            </li>
            <li>
              <strong>Long calls.</strong> Widget calls can now run up to 180 minutes, long enough for a full
              coaching session. This demo keeps them to {SESSION_MINUTES} minutes, three at once, under a $5 daily
              spend cap.
            </li>
            <li>
              <strong>Zero retention.</strong> The room deletes the chat, transcript and meeting record when the
              session ends, and recording can&rsquo;t be started.
            </li>
            <li>
              <strong>A knowledge base for the hard parts.</strong> Mendy searches an adapted coaching manual for the
              steps and scripts, and a worldwide list of crisis resources so it never makes up a phone number. When
              two people need a facilitated session, it points to{" "}
              <a href={MENDFUL_SESSIONS_URL} target="_blank" rel="noopener noreferrer">
                Mendful&rsquo;s human-led sessions<span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Build your own coach</h2>
          <p>The embed code is the same as the other chat widget demos:</p>
          <CopyableCode code={EMBED_SNIPPET} label="Embed code" />
          <p>Then, in Parivox:</p>
          <ol className="steps compact">
            <li>
              In the agent editor, choose a Gemini realtime voice and turn on the settings you want under{" "}
              <strong>Voice tuning</strong>, such as <strong>Respond to tone of voice</strong> and{" "}
              <strong>Let the agent stay quiet</strong>. Add the <strong>post-chat-message</strong> skill so the agent
              can post to the chat during a call, and a knowledge base for anything it must get exactly right.
            </li>
            <li>
              In the room&rsquo;s chat widget settings, turn on CAPTCHA and a daily spend cap, and under{" "}
              <strong>Live call</strong> set <strong>Let visitors switch to a call</strong> to <strong>Voice</strong>{" "}
              and <strong>Longest call</strong> to the session length. The agent is told the time left automatically.
            </li>
            <li>For sensitive conversations, turn on zero retention for the room.</li>
          </ol>
          <p className="note">
            Write the agent&rsquo;s instructions so it uses the time left (&ldquo;at about the halfway point,
            check in&rdquo;) and says what to post rather than read aloud. Mendy&rsquo;s own instructions also say
            how to handle safety, age and scope before anything else.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <p>This demo reuses the chat widget demo&rsquo;s component; everything else is the agent and room settings:</p>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/chat-widget/ChatWidgetDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  app/chat-widget/ChatWidgetDemo.tsx
                </a>{" "}
                mounts the widget, with <code>call</code> and <code>transcriptInChat</code> on.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/mendy/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/mendy/page.tsx
                </a>{" "}
                is this page.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/mendy/README.md`} target="_blank" rel="noopener noreferrer">
                  app/mendy/README.md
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
