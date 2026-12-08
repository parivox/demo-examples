import type { Metadata } from "next";
import Link from "next/link";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import ConsultingLink from "../components/ConsultingLink";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";
import NarratorDemo from "./NarratorDemo";

const demo = demoBySlug("talk-to-the-narrator");
/** This demo's own backend (server/narrator/). Same origin on demo.parivox.net. */
const API_URL = process.env.NEXT_PUBLIC_NARRATOR_API_URL?.trim() || "/api/narrator/session";
const FULL_VERSION_URL = "https://keeper-of-kenwood.parivox.net";

export const metadata: Metadata = {
  title: "Talk to the narrator of an audio story",
  description: demo.problem + " " + demo.solution,
};

const PATH = `listener's browser ──position, edition──▶ your backend (one function)
        ▲                                     │  rebuilds what was heard
        │                                     │  creates a LiveKit room
        │◀────────── room URL + token ────────┤  POST /api/v1/agent-dispatches
        │                                     ▼
        └──── voice, captions, page actions ── your LiveKit room ◀── Parivox narrator agent`;

const DISPATCH = `POST https://rooms.parivox.net/api/v1/agent-dispatches
Authorization: Bearer nxk_…            (your developer key, server only)
Content-Type: application/json

{
  "roomName": "narrator-3f9c…",
  "agentId": "your-narrator-agent-id",
  "hostIdentity": "listener-a1b2…",
  "intro": "default",
  "context": {
    "storyTitle": "The Keeper of Kenwood: Birth of a Town",
    "listenerPosition": "95.0 of 211 seconds",
    "heard1": "Now I stand tall and strong, a quiet guardian …",
    "heard2": "… the stone station they construct near me …"
  }
}`;

const PAGE_ACTION = `"pageActions": [{
  "name": "return_to_story",
  "description": "Resume the recording when the listener asks to go back to the story or continue.",
  "say": "Let's pick up the story where we left off.",
  "endsTurn": true
}]`;

const LISTENER = `room.on(RoomEvent.DataReceived, (payload, participant, _kind, topic) => {
  if (topic !== "nexus.page-action" || participant?.kind !== ParticipantKind.AGENT) return;
  const { action } = JSON.parse(new TextDecoder().decode(payload));
  if (action === "return_to_story") backToStory();
});`;

export default function TalkToTheNarratorPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link prefetch={false} href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Talk to the narrator</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Build and deploy your own agent</p>
          <h1>{demo.title}</h1>
          <p className="lede">{demo.solution}</p>
          <div className="demo-hero-actions">
            {REPO_URL && (
              <a className="btn btn-outline btn-sm" href={sourceUrl(demo)} target="_blank" rel="noopener noreferrer">
                <GitHub /> View this demo&rsquo;s code<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <ConsultingLink from="narrator" />
          </div>
        </header>

        <section className="demo-section problem">
          <h2>The problem</h2>
          <p>
            An audio story, a podcast or a recorded lesson is one-way. A listener with a question has to stop, search,
            and find their place again. Adding a voice agent sounds easy, but the agent has to:
          </p>
          <ul className="check-list">
            <li>know exactly what the listener has heard, and never give away what comes next;</li>
            <li>tell the page when to resume, so the listener doesn&rsquo;t hunt for the play button;</li>
            <li>live on your own site, with your own media, while you never run a speech or LLM stack yourself.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="About the story">
            <p className="kicker">The Keeper of Kenwood</p>
            <p>
              An old oak in Kenwood, California tells its own story. This is one chapter, <strong>Birth of a
              Town</strong>, about the railroad and the stone depot. Press <strong>Ask the narrator</strong> at any
              point and ask about what you just heard; say &ldquo;let&rsquo;s keep going&rdquo; to go back to the
              recording.
            </p>
            <p>
              The full seven-chapter story, with its own designed voice and a Kenwood history library, is at{" "}
              <a href={FULL_VERSION_URL} target="_blank" rel="noopener noreferrer">keeper-of-kenwood.parivox.net</a>.
              It&rsquo;s built exactly the way this page shows.
            </p>
          </aside>
          <NarratorDemo apiUrl={API_URL} />
          <p className="note">
            You&rsquo;re talking to an AI agent. Live conversations last up to 5 minutes. Please don&rsquo;t share
            personal details. See <Link prefetch={false} href="/privacy/">privacy</Link>.
          </p>
        </section>

        <section className="demo-section">
          <h2>How it works</h2>
          <p>
            Everything except the agent is the developer&rsquo;s own: the page, the audio, a backend function and a
            LiveKit project. Parivox runs the narrator itself, with its speech, turn-taking and knowledge base.
          </p>
          <figure className="code-block">
            <figcaption>How a question reaches the narrator</figcaption>
            <pre>
              <code>{PATH}</code>
            </pre>
          </figure>
          <ol className="steps">
            <li>
              <strong>The page sends only a position.</strong> When the listener presses Ask, the page sends the
              chapter&rsquo;s edition and the playback time to the developer&rsquo;s backend. It never sends story
              text, so nobody can put words in the narrator&rsquo;s mouth.
            </li>
            <li>
              <strong>The backend builds the context and starts the agent.</strong> From its own copy of the chapter
              it collects the passages already heard, creates a LiveKit room with a 5-minute limit, and calls the
              Parivox dispatch API with its developer key. The key never reaches the browser.
            </li>
            <li>
              <strong>The page joins the room.</strong> It plays the narrator&rsquo;s voice, shows captions, and uses
              the agent&rsquo;s standard state to show when it&rsquo;s thinking.
            </li>
            <li>
              <strong>The agent sends the listener back.</strong> When the listener says they want to continue, the
              narrator says one line and sends the page a <code>return_to_story</code> action. The page leaves the
              room and resumes a few seconds before where it stopped.
            </li>
          </ol>
          <p>The backend&rsquo;s dispatch call:</p>
          <CopyableCode code={DISPATCH} label="Dispatch request" />
          <p>The page action, declared in the agent&rsquo;s runtime configuration, and the page&rsquo;s listener:</p>
          <CopyableCode code={PAGE_ACTION} label="Page action" />
          <CopyableCode code={LISTENER} label="Page listener" />
        </section>

        <section className="demo-section">
          <h2>Build your own</h2>
          <ol className="steps">
            <li>Add a LiveKit Cloud project to your Parivox account settings, and create a developer key that can dispatch agents.</li>
            <li>
              Import this demo&rsquo;s <code>bundle.yaml</code> to create the narrator agent, then change its prompt,
              knowledge and voice to fit your story.
            </li>
            <li>Replace the chapter audio and <code>episode.json</code> with your own recording and its timed passages.</li>
            <li>Run the backend function and the page locally, then deploy the function anywhere that keeps secrets.</li>
          </ol>
          <p>The README walks through each step, including the secret the backend reads and the limits it enforces.</p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/talk-to-the-narrator/NarratorDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  app/talk-to-the-narrator/NarratorDemo.tsx
                </a>{" "}
                is the player: the recording, the live room, captions and the page action.
              </li>
              <li>
                <a href={`${REPO_URL}/tree/${SOURCE_REF}/server/narrator`} target="_blank" rel="noopener noreferrer">
                  server/narrator/
                </a>{" "}
                is the backend function: context, LiveKit room and token, dispatch, limits and the room sweep.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/talk-to-the-narrator/bundle.yaml`} target="_blank" rel="noopener noreferrer">
                  app/talk-to-the-narrator/bundle.yaml
                </a>{" "}
                creates the narrator agent in your Parivox account.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/talk-to-the-narrator/README.md`} target="_blank" rel="noopener noreferrer">
                  app/talk-to-the-narrator/README.md
                </a>{" "}
                explains how to run it with your own story.
              </li>
            </ul>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
