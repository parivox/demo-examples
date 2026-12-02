import type { Metadata } from "next";
import Link from "next/link";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";
import CallMeDemo from "./CallMeDemo";

const demo = demoBySlug("call-me");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** The Call me demo room. Override to try your own room. */
const ROOM_SLUG = process.env.NEXT_PUBLIC_CALL_ME_ROOM_SLUG?.trim().toLowerCase() || "";
const RING_SECONDS = 10;

export const metadata: Metadata = {
  title: "Call me, with an AI answering machine",
  description: demo.problem + " " + demo.solution,
};

const LINK_SNIPPET = `<a href="${NEXUS_BASE_URL}/r/your-room-slug/call-me">Call me</a>`;

const FRAME_SNIPPET = `<iframe
  src="${NEXUS_BASE_URL}/framed/call-me/your-room-slug?nexusFrameOrigin=https%3A%2F%2Fyour-site.example&nexusFrameId=<random-16-to-128-chars>&nexusFrameVersion=1"
  allow="microphone; autoplay"
  style="width: 100%; height: 560px; border: 0">
</iframe>`;

const SAMPLE_EMAIL = `Someone called Call Dana and you did not pick up.

Your answering machine took the call.

Called: Mon, 30 Nov 2026 17:42:10 GMT
Length: 2 minutes

Open the room: https://rooms.parivox.net/r/call-dana`;

export default function CallMeDemoPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Call me</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Browser calls with an AI answering machine</p>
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
            People who work with their hands, or with a client in front of them, miss calls. A &ldquo;call me&rdquo;
            link on a website or in an email signature is easy to share, but when nobody picks up the caller hears
            nothing useful and the owner never learns who tried.
          </p>
          <ul className="check-list">
            <li>Voicemail needs a phone number and a phone plan, and nobody likes leaving one.</li>
            <li>A public &ldquo;call me&rdquo; button is open to bots, and every call that rings costs someone&rsquo;s attention.</li>
            <li>The owner may not have the app on any device at all, and the call should still be answered.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="About Dana">
            <p className="kicker">Meet Dana</p>
            <p>
              <strong>Dana Ortiz</strong> is an independent bike fitter who works out of{" "}
              <Link href="/chat-widget/">Lantern Bay Bikes</Link> (a made-up shop). Dana is with a client most of the
              day, so the Call Dana button on Dana&rsquo;s site rings Dana&rsquo;s devices, and when nobody picks up,
              an AI assistant answers and takes a message.
            </p>
            <p>
              In this demo nobody&rsquo;s phone rings: Dana has no device signed in, so the assistant always
              answers after {RING_SECONDS} seconds.
            </p>
          </aside>
          <ol className="steps compact">
            <li>
              Press <strong>Call Dana</strong>. A quick check that you&rsquo;re a person runs first; usually you
              won&rsquo;t see it.
            </li>
            <li>Listen to it ring for {RING_SECONDS} seconds, then allow your microphone when the call connects.</li>
            <li>
              Leave a message: a made-up name, a fictional callback number and what it&rsquo;s about. The
              assistant reads the number back and tells you when you can hang up.
            </li>
          </ol>
          {ROOM_SLUG ? (
            <CallMeDemo roomSlug={ROOM_SLUG} baseUrl={NEXUS_BASE_URL} />
          ) : (
            <p className="note">Set <code>NEXT_PUBLIC_CALL_ME_ROOM_SLUG</code> in <code>.env.local</code> to try this demo.</p>
          )}
          <p className="note">
            You&rsquo;re talking to an AI assistant, not a person. Calls in this demo may be transcribed and are kept
            in the demo account, so please don&rsquo;t give a real phone number or personal details. See{" "}
            <Link href="/privacy/">privacy</Link>.
          </p>
        </section>

        <section className="demo-section">
          <h2>What Dana receives</h2>
          <p>
            When the call ends, the room&rsquo;s owner gets an email, and the call appears in the room&rsquo;s
            history in Parivox. This is the email for a call like yours (a sample, not your call):
          </p>
          <div className="sample-email">
            <dl>
              <dt>Subject</dt>
              <dd>Missed call from Someone — Call Dana</dd>
            </dl>
            <pre>{SAMPLE_EMAIL}</pre>
          </div>
          <p className="note">
            Callers on a Call me page are anonymous by default, which is why the email says &ldquo;Someone&rdquo;.
            The assistant asks for a name, so the owner learns it from the call itself.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox solves it</h2>
          <ol className="steps">
            <li>
              <strong>A call link, no phone number.</strong> Every Parivox room can turn on{" "}
              <strong>Call Me</strong>: a public page with one button that calls the room&rsquo;s owner from the
              browser. Each caller gets their own private room.
            </li>
            <li>
              <strong>An answering machine that is an agent.</strong> The room names an agent under{" "}
              <strong>Answering machine</strong>. If the owner doesn&rsquo;t answer within the ring duration, or none
              of their devices can ring, that agent joins the caller&rsquo;s room instead. Its instructions decide what
              it does: take a message, answer questions from a knowledge base, or both.
            </li>
            <li>
              <strong>The caller hears the same thing either way.</strong> The ring lasts the room&rsquo;s ring
              duration whether or not a device is ringing, so a caller can&rsquo;t tell &ldquo;didn&rsquo;t pick
              up&rdquo; from &ldquo;has no phone&rdquo;.
            </li>
            <li>
              <strong>Bot protection.</strong> With <strong>Ask callers to pass a CAPTCHA before each call</strong>{" "}
              on, Cloudflare Turnstile checks the caller before anything starts, so scripts can&rsquo;t run up calls.
              Calls are also rate-limited per visitor, and the room caps how many run at once.
            </li>
            <li>
              <strong>On your own site.</strong> The Call me page can be framed on any site in the room&rsquo;s
              allowed parent origins, as it is on this page.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Add it to your own product</h2>
          <p>The simplest version is a link to the room&rsquo;s Call me page:</p>
          <CopyableCode code={LINK_SNIPPET} label="Call me link" />
          <p>To show it inside your own page, frame it. The origin must be in the room&rsquo;s allowed parent origins:</p>
          <CopyableCode code={FRAME_SNIPPET} label="Framed Call me page" />
          <p>Then, in Parivox:</p>
          <ol className="steps compact">
            <li>
              Set the room&rsquo;s access to <strong>Public</strong>, with a room per visitor and the microphone on,
              then turn on <strong>Call Me</strong>.
            </li>
            <li>
              Pick the agent under <strong>Answering machine</strong> and set the ring duration. The room must keep
              its meetings (not zero retention), since a message that&rsquo;s deleted when the call ends isn&rsquo;t a
              message.
            </li>
            <li>
              Turn on <strong>Ask callers to pass a CAPTCHA before each call</strong>, and to frame the page, add your
              site under the room&rsquo;s allowed parent origins.
            </li>
          </ol>
          <p className="note">
            Write the agent&rsquo;s instructions for a phone call: introduce itself as an assistant, ask for a name,
            a callback number and a reason, read the number back, and tell the caller they can hang up. The agent
            can&rsquo;t end the call itself.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/call-me/CallMeDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  app/call-me/CallMeDemo.tsx
                </a>{" "}
                frames the room&rsquo;s Call me page.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/call-me/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/call-me/page.tsx
                </a>{" "}
                is this page.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/call-me/README.md`} target="_blank" rel="noopener noreferrer">
                  app/call-me/README.md
                </a>{" "}
                explains how to run it against your own room, including the assistant&rsquo;s instructions.
              </li>
            </ul>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
