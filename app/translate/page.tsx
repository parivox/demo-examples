import type { Metadata } from "next";
import Link from "next/link";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";
import TranslatedCallDemo from "./TranslatedCallDemo";

const demo = demoBySlug("translate");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** The demo room. Override to try your own room. */
const ROOM_SLUG = process.env.NEXT_PUBLIC_TRANSLATE_ROOM_SLUG?.trim().toLowerCase() || "";
const SESSION_MINUTES = 15;

export const metadata: Metadata = {
  title: "A video call where each person speaks their own language",
  description: demo.problem + " " + demo.solution,
};

const EMBED_SNIPPET = `<script src="${NEXUS_BASE_URL}/embed/permanent-room.js" async></script>
<nexus-permanent-room
  room-slug="your-room-slug"
  invite-url="https://your-site.example/call/?meeting={meetingId}">
</nexus-permanent-room>

<script>
  // On the page the invite link opens: join that call, not a new one.
  const meeting = new URLSearchParams(location.search).get("meeting");
  if (meeting) document.querySelector("nexus-permanent-room").setAttribute("meeting-id", meeting);
</script>`;

export default function TranslateDemoPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link prefetch={false} href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Translated video call</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Live translation</p>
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
            A customer in Lisbon and a support agent in Ohio, a grandparent and a grandchild, two colleagues who
            share no language: a video call doesn&rsquo;t help when you can&rsquo;t understand each other.
          </p>
          <p>
            The big meeting apps have started adding speech translation, but it usually means a paid plan plus a
            translation add-on or AI licence, everyone signed in, and a short list of languages. None of that works
            when you just want to send someone a link from your own website.
          </p>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <ol className="steps compact">
            <li>Press <strong>Start</strong>, then turn on your camera and microphone in the toolbar.</li>
            <li>
              Press <strong>Translation</strong> in the toolbar and choose the language you speak under{" "}
              <strong>My language</strong>.
            </li>
            <li>
              Copy the invite link that appears below the status line and send it to someone who speaks another
              language. You can also open it yourself on your phone.
            </li>
            <li>
              They join from the link and choose their language the same way. Each of you hears the other in your own
              language, in near real time, with captions.
            </li>
          </ol>
          <TranslatedCallDemo roomSlug={ROOM_SLUG} baseUrl={NEXUS_BASE_URL} roomEnvVar="NEXT_PUBLIC_TRANSLATE_ROOM_SLUG" />
          <p className="note">
            Calls hold two people and last up to {SESSION_MINUTES} minutes. Nothing is kept after a call ends. Speech
            is sent to Google for translation, and each listener hears a synthetic version of the speaker&rsquo;s
            voice. See <Link prefetch={false} href="/privacy/">privacy</Link>.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox solves it</h2>
          <ol className="steps">
            <li>
              <strong>A room per visitor.</strong> The room is public and hands each visitor their own call, so
              nobody needs an account and strangers never share a call by accident.
            </li>
            <li>
              <strong>Each person picks a language.</strong> Once two different languages are in the call, Parivox adds
              a translator that each listener hears in their own language, and captions show both sides.
            </li>
            <li>
              <strong>Visitors can invite others.</strong> A room setting gives every visitor{" "}
              <strong>Copy Guest Link</strong>, not just hosts. Inside an embedded room the link points at your own
              page, so the guest lands on your site, not on Parivox.
            </li>
            <li>
              <strong>Maximum people per meeting.</strong> This room is set to 2, so a shared link can&rsquo;t turn
              into a free group call. A third person sees &ldquo;This call is full.&rdquo; Agents don&rsquo;t count
              toward the limit.
            </li>
            <li>
              <strong>Bounded cost.</strong> Short sessions, a few calls at once and zero retention keep a public demo
              cheap and private. Translation costs about $2.60 an hour for a two-person call.
            </li>
          </ol>
          <p className="note">
            Because it&rsquo;s an ordinary Parivox room, your own agents can join the same call, for example to take
            notes in both languages.
          </p>
        </section>

        <section className="demo-section">
          <h2>Add it to your product</h2>
          <p>Embed the room and tell it where your invite links should point:</p>
          <CopyableCode code={EMBED_SNIPPET} label="Embed code" />
          <p>Then, in the room editor:</p>
          <ol className="steps compact">
            <li>
              Make the room <strong>Public</strong> with <strong>A room per visitor</strong>, and add your site&rsquo;s
              origin to its allowed embedding origins.
            </li>
            <li>
              Turn on <strong>Live translation</strong>, and <strong>Visitors can invite others</strong> under Meeting
              display.
            </li>
            <li>
              Set <strong>Maximum people per meeting</strong> to 2, a short session length, and a limit on concurrent
              rooms.
            </li>
          </ol>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/translate/TranslatedCallDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  app/translate/TranslatedCallDemo.tsx
                </a>{" "}
                opens a new call or the invited one, and shows the invite link.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/components/PermanentRoomEmbed.tsx`} target="_blank" rel="noopener noreferrer">
                  app/components/PermanentRoomEmbed.tsx
                </a>{" "}
                mounts the room with <code>meeting-id</code> and <code>invite-url</code>.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/translate/README.md`} target="_blank" rel="noopener noreferrer">
                  app/translate/README.md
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
