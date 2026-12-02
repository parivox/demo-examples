import type { Metadata } from "next";
import Link from "next/link";
import { GitHub } from "../components/Icons";
import PermanentRoomEmbed from "../components/PermanentRoomEmbed";
import SiteShell from "../components/SiteShell";
import CopyableCode from "../chat-widget/CopyableCode";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";

const demo = demoBySlug("call-my-phone");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** The demo room: public, a room per visitor, audio only, no agent. Override to try your own room. */
const ROOM_SLUG =
  process.env.NEXT_PUBLIC_CALL_MY_PHONE_ROOM_SLUG?.trim().toLowerCase() || "";

export const metadata: Metadata = {
  title: "Join a web call from your phone",
  description: demo.problem + " " + demo.solution,
};

const EMBED_SNIPPET = `<script src="https://rooms.parivox.net/embed/permanent-room.js" async></script>
<nexus-permanent-room room-slug="your-room" base-url="https://rooms.parivox.net"
  title="Talk to us" height="520px"></nexus-permanent-room>`;

export default function CallMyPhoneDemoPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Call my phone</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Web call to phone</p>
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
            A call that starts on a web page can&rsquo;t always stay there. The visitor&rsquo;s Wi-Fi drops, their
            laptop has no working microphone, or they need to walk away from the desk. Asking them to dial a number
            and type a meeting code loses most of them. But a public page that can phone any number is an invitation
            to prank calls and toll fraud.
          </p>
          <ul className="check-list">
            <li>One button should move the visitor onto their phone, without codes to dial.</li>
            <li>It should only ever call the visitor&rsquo;s own phone, never someone else&rsquo;s.</li>
            <li>The site shouldn&rsquo;t need its own phone number or telephony code.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <p>
            This is a real web call with nobody else in it: just you. Calls are free here and go to US and Canadian
            numbers only.
          </p>
          <ol className="steps compact">
            <li>Start the call below and allow your microphone.</li>
            <li>
              Press <strong>Call my phone</strong>, type your mobile number, and press <strong>Text me a code</strong>.
            </li>
            <li>
              Type the code from the text message and press <strong>Verify and call me</strong>.
            </li>
            <li>
              Answer your phone. You&rsquo;re now in the same call twice, so mute your computer or leave the page to
              stop hearing yourself. <strong>Hang up</strong> ends the phone call.
            </li>
          </ol>
          <div className="room-embed">
            {ROOM_SLUG ? (
              <PermanentRoomEmbed roomSlug={ROOM_SLUG} baseUrl={NEXUS_BASE_URL} title="Call my phone demo" height="520px" />
            ) : (
              <p className="note">Set <code>NEXT_PUBLIC_CALL_MY_PHONE_ROOM_SLUG</code> in <code>.env.local</code> to try this demo.</p>
            )}
          </div>
          <p className="note">
            Your number is used only to text the code and place this one call. The room keeps no recording or
            transcript. See <Link href="/privacy/">demo privacy</Link>.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox does it</h2>
          <ol className="steps">
            <li>
              <strong>The number is checked first.</strong> Parivox texts a one-time code through Twilio Verify and
              the visitor types it back. Only then does the meeting have a number it may call, and only that number,
              for this visitor in this call, for an hour.
            </li>
            <li>
              <strong>The call joins on answer.</strong> The visitor is expecting it, so there&rsquo;s no
              &ldquo;press 1 to join&rdquo; prompt. Twilio bridges the call into the meeting over SIP, and other
              people in the call see &ldquo;Phone &middot;&middot;0100&rdquo;, never the full number.
            </li>
            <li>
              <strong>Your number, or Parivox&rsquo;s.</strong> If the room has its own phone line, the call comes
              from it. Otherwise it comes from Parivox&rsquo;s shared number, paid from the room owner&rsquo;s
              calling minutes, so the site needs no Twilio account at all.
            </li>
            <li>
              <strong>Limits stay on.</strong> Codes are rate-limited per visitor, per number and per room. Calls
              count against the room&rsquo;s calls at once, calls per day and the owner&rsquo;s minutes, like any
              other outgoing call.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Add it to your site</h2>
          <ol className="steps compact">
            <li>
              In Parivox Workspace, make a room <strong>Public</strong> with <strong>A room per visitor</strong>, and
              turn on <strong>Visitors can call their phone</strong>.
            </li>
            <li>
              Under the room&rsquo;s framing settings, add your site&rsquo;s origin to the allowed parent origins.
            </li>
            <li>Put the room on your page:</li>
          </ol>
          <CopyableCode code={EMBED_SNIPPET} label="Embed code" />
          <p className="note">
            Add an agent to the room and the visitor can keep talking to it from their phone, as in the{" "}
            <Link href="/chat-widget-voice/">voice call demo</Link>.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <p>There is no telephony code on this page: verification, calling and limits all run in Parivox.</p>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/call-my-phone/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/call-my-phone/page.tsx
                </a>{" "}
                is this page.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/components/PermanentRoomEmbed.tsx`} target="_blank" rel="noopener noreferrer">
                  app/components/PermanentRoomEmbed.tsx
                </a>{" "}
                loads the room with Parivox&rsquo;s embed script.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/call-my-phone/README.md`} target="_blank" rel="noopener noreferrer">
                  app/call-my-phone/README.md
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
