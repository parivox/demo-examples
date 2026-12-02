import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import ToolCallFeed from "../book-a-test-ride/ToolCallFeed";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";
import BikeDemo from "./BikeDemo";
import { SAMPLES } from "./samples";

const demo = demoBySlug("show-juniper-your-bike");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** Lantern Bay Bikes Repair Desk: chat widget with camera calls and agent vision. */
const ROOM_SLUG =
  process.env.NEXT_PUBLIC_BIKE_TRIAGE_ROOM_SLUG?.trim().toLowerCase() || "";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3003").replace(/\/$/, "");
const PHONE_URL = `${SITE_URL}/show-juniper-your-bike/photos/`;
/** The repair desk MCP server's base path; same origin on demo.parivox.net. */
const API_URL = (process.env.NEXT_PUBLIC_REPAIRS_API_URL?.trim() || "http://localhost:8787/api/repairs").replace(/\/$/, "");
const MCP_URL = new URL(`${API_URL}/mcp`, SITE_URL).href;

export const metadata: Metadata = {
  title: "Show Juniper your bike",
  description: demo.problem + " " + demo.solution,
};

const SNIPPET = `<script src="https://rooms.parivox.net/embed/permanent-room.js" defer></script>
<nexus-permanent-room id="repairs" mode="chat" room-slug="your-room"></nexus-permanent-room>

<script>
  // Optional: let a customer show a photo they already have, in place of their camera.
  // Without a call yet, the chat offers one and shows the photo once it starts.
  document.querySelector("#repairs").showPicture(fileOrBlobOrUrl);
</script>`;

const PROMPT = `You can see the customer's camera during a call. When they show a bike part,
look at it and name what you see before you guess: the part, its wear, and how sure you are.
A part may be shown as a photo on a phone screen held up to the camera. Treat the photo
as the customer's own part, and never comment on the phone or the screen.
Quote only from list_repair_services. Offer drop-off times from check_repair_drop_off_times,
read the booking back, and only then call book_repair.`;

export default async function ShowJuniperYourBikePage() {
  const qrSvg = await QRCode.toString(PHONE_URL, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Show Juniper your bike</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Agent vision</p>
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
            &ldquo;My brakes squeal and the chain skips&rdquo; could mean a $15 adjustment or a $200 repair. Over
            chat or the phone, the shop can&rsquo;t tell which, so it says &ldquo;bring it in&rdquo;, and the customer
            makes a trip just to get a quote.
          </p>
          <ul className="check-list">
            <li>The agent should look at the part, the way a mechanic would at the counter.</li>
            <li>Its quote should come from the shop&rsquo;s own price list, and the booking from its own calendar.</li>
            <li>A camera agent on a public website still needs a CAPTCHA and a spending limit.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="The demo story">
            <p className="kicker">The story</p>
            <p>
              <strong>Lantern Bay Bikes</strong> (made up for this demo) also repairs customers&rsquo; bikes. Juniper,
              its front-desk agent, can now take a video call, look at a worn part, quote the repair from the
              shop&rsquo;s menu and book a drop-off in the workshop calendar.
            </p>
            <p>
              Most people reading this don&rsquo;t have a worn chain on their desk, so the shop keeps sample photos
              you can hold up to the camera on your phone.
            </p>
          </aside>
          <ol className="steps compact">
            <li>
              Press <strong>Ask Juniper</strong> and pass the CAPTCHA. Then press <strong>Talk to Juniper</strong> and
              turn your camera on with the camera button.
            </li>
            <li>
              Scan the QR code with your phone (or copy the link), turn its brightness up, and hold a photo up to your
              webcam. Ask: <q>What&rsquo;s wrong with this?</q>
            </li>
            <li>
              Juniper names the problem and quotes the repair. Ask it to book a fictional drop-off without sharing personal details.
              Watch the shop&rsquo;s tool calls appear under the chat.
            </li>
            <li>
              No phone? Pick a sample photo under <strong>No phone either?</strong> and Juniper sees it in place of
              your camera.
            </li>
          </ol>
          <BikeDemo roomSlug={ROOM_SLUG} baseUrl={NEXUS_BASE_URL} phoneUrl={PHONE_URL} qrSvg={qrSvg} />
          <ToolCallFeed apiUrl={API_URL} title="Tool calls to the shop&rsquo;s repair desk" />
          <details className="a2a-card">
            <summary>What a mechanic sees in each photo</summary>
            <ul className="answer-list">
              {SAMPLES.map((sample) => (
                <li key={sample.id}>
                  <strong>{sample.label}:</strong> {sample.answer}
                </li>
              ))}
            </ul>
          </details>
          <p className="note">
            Sample photos from Wikimedia Commons:{" "}
            {SAMPLES.map((sample, i) => (
              <span key={sample.id}>
                {i > 0 ? "; " : ""}
                <a href={sample.credit.url} target="_blank" rel="noopener noreferrer">
                  {sample.credit.text.replace(/, CC BY.*$/, "")}
                </a>{" "}
                (<a href={sample.credit.license} target="_blank" rel="noopener noreferrer">{/CC BY[-A-Z]* \d\.\d/.exec(sample.credit.text)?.[0]}</a>, cropped)
              </span>
            ))}
            .
          </p>
          <p className="note">
            The camera is on only while you choose, and Juniper sees it only during the call. Nothing from the call
            is kept. Repairs and bookings are made up and disappear a day after the drop-off. Calls are capped in
            length and number, and the room has a daily spend cap. See <Link href="/privacy/">demo privacy</Link>.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox does it</h2>
          <ol className="steps">
            <li>
              <strong>Agent vision on a widget call.</strong> The room&rsquo;s chat widget lets visitors switch to a
              camera call, and <strong>Agent vision</strong> is on for the room. While the camera is on, Parivox sends
              frames of it to the agent&rsquo;s realtime model about once a second, so Juniper answers from what it
              sees now.
            </li>
            <li>
              <strong>A photo is a camera too.</strong> The widget can show a still picture in place of the camera:
              from the visitor&rsquo;s own files, or from the host page with <code>showPicture()</code>, which is how
              the sample photos here reach the call. The agent sees it through the same path as a held-up part.
            </li>
            <li>
              <strong>The prompt sets the rules for looking.</strong> Juniper says what it sees before it guesses,
              says how sure it is, and treats a photo on a phone as the customer&rsquo;s own part.
            </li>
            <li>
              <strong>The shop&rsquo;s systems give the answer.</strong> The price and the free times come from the
              shop&rsquo;s own MCP server, the same pattern as <Link href="/book-a-test-ride/">Book a test ride</Link>.
              Juniper names the repair; the shop&rsquo;s code prices and books it.
            </li>
            <li>
              <strong>Public-page limits.</strong> CAPTCHA before each chat, a cap on call length and calls at once,
              and a daily spend cap on the room. Camera calls cost more than voice, so the cap counts them all.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Add it to your product</h2>
          <ol className="steps compact">
            <li>
              In Parivox Workspace, turn on the room&rsquo;s chat widget with a CAPTCHA and a daily spend cap. Under{" "}
              <strong>Live call</strong>, set <strong>Let visitors switch to a call</strong> to{" "}
              <strong>Voice and camera</strong> and let the agent see the camera. Turn on{" "}
              <strong>Agent vision</strong> for the room.
            </li>
            <li>
              Give the agent your own MCP server for prices and bookings (this one is{" "}
              <code>{MCP_URL}</code>), and turn on <strong>MCP servers</strong> under the widget&rsquo;s agent tools.
            </li>
            <li>Tell the agent how to look. Juniper&rsquo;s instructions include:</li>
          </ol>
          <CopyableCode code={PROMPT} label="Vision instructions" />
          <p>The widget on your page, with the optional host-page picture:</p>
          <CopyableCode code={SNIPPET} label="Embed" />
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/show-juniper-your-bike/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/show-juniper-your-bike/page.tsx
                </a>{" "}
                is this page, and{" "}
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/show-juniper-your-bike/BikeDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  BikeDemo.tsx
                </a>{" "}
                the widget, QR code and sample-photo buttons.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/show-juniper-your-bike/photos/PhotoViewer.tsx`} target="_blank" rel="noopener noreferrer">
                  photos/PhotoViewer.tsx
                </a>{" "}
                is the phone page: full-screen photos, swipe to change, and a screen wake lock.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/mcp/test-rides/repairs.mjs`} target="_blank" rel="noopener noreferrer">
                  mcp/test-rides/repairs.mjs
                </a>{" "}
                is the repair desk MCP server: the menu, drop-off times and bookings.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/show-juniper-your-bike/README.md`} target="_blank" rel="noopener noreferrer">
                  app/show-juniper-your-bike/README.md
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
