import type { Metadata } from "next";
import Link from "next/link";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";

const demo = demoBySlug("call-juniper");
/** Juniper's demo number, E.164. Override to show your own line's number. */
const configuredNumber = process.env.NEXT_PUBLIC_JUNIPER_PHONE_NUMBER?.trim() ?? "";
const PHONE_NUMBER = /^\+[1-9]\d{6,14}$/.test(configuredNumber) ? configuredNumber : "";
const CALL_MINUTES = 5;

/** "+1 (202) 555-0100" for a North American number; other numbers as given. */
function displayNumber(e164: string): string {
  const match = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return match ? `+1 (${match[1]}) ${match[2]}-${match[3]}` : e164;
}

export const metadata: Metadata = {
  title: "Call Juniper on a real phone number",
  description: demo.problem + " " + demo.solution,
};

const PATH = `caller ──phone──▶ Twilio number ──Voice URL──▶ Parivox voice webhook
                                                    │  limits: calls at once,
                                                    │  daily spend, per-caller
                                                    ▼
                         new meeting for this caller + room's agent dispatched
                                                    │
                    Twilio <Dial><Sip> ──▶ LiveKit SIP ──▶ the same meeting`;

const PHONE_LINE_SETTINGS = `PATCH /api/permanent-rooms/your-room-slug/phone-line
Content-Type: application/json

{
  "incomingEnabled": true,
  "passcodeEnabled": false,
  "agentAnswers": true,
  "maxCallMinutes": 5,
  "maxAgentCalls": 3,
  "agentDailySpendCapUsd": 5
}`;

export default function CallJuniperPage() {
  const shown = displayNumber(PHONE_NUMBER);
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Call Juniper</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · An agent on a phone number</p>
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
            Plenty of customers still pick up the phone. A small business misses those calls whenever everyone is busy,
            and an agent that only lives in a chat box on the website can&rsquo;t help them. A voice agent on a phone
            number has its own problems:
          </p>
          <ul className="check-list">
            <li>A public number attracts robocalls and people who stay on the line, and every minute costs money.</li>
            <li>Each caller needs their own private conversation, not a shared conference line.</li>
            <li>The agent can&rsquo;t show links or buttons, so it has to say everything aloud.</li>
            <li>You want the same agent, with the same knowledge, on the phone and on the website.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="About Lantern Bay Bikes">
            <p className="kicker">Call Juniper at Lantern Bay Bikes</p>
            <p className="phone-number">
              {PHONE_NUMBER ? <a href={`tel:${PHONE_NUMBER}`}>{shown}</a> : <span>Set <code>NEXT_PUBLIC_JUNIPER_PHONE_NUMBER</code> to show your demo line.</span>}
            </p>
            <p>
              Juniper is the front desk of Lantern Bay Bikes, a made-up bike rental shop. It&rsquo;s the same agent
              as the <Link href="/chat-widget/">chat widget</Link> and <Link href="/chat-widget-voice/">voice call</Link>{" "}
              demos, answering on a real phone number. Call from any phone. Calls in the US are charged by your phone
              company as an ordinary call.
            </p>
          </aside>
          <ol className="steps compact">
            <li>Dial {shown || "your configured demo number"}. Juniper answers within a few seconds. There is no passcode and nothing to press.</li>
            <li>
              Ask something a customer would: &ldquo;What does an e-bike cost for a day?&rdquo;, &ldquo;Which route is
              good for kids?&rdquo; or &ldquo;Are you open on Thanksgiving?&rdquo;
            </li>
            <li>
              Ask for the booking page or the shop&rsquo;s email. Juniper knows it&rsquo;s on the phone, so it reads
              them out slowly instead of sending a link.
            </li>
          </ol>
          <p className="note">
            Juniper is an AI, not a person. Calls end after {CALL_MINUTES} minutes. If three people are already
            talking to Juniper, or today&rsquo;s budget for the demo is used up, you&rsquo;ll hear a short message
            instead. See <Link href="/privacy/">privacy</Link> for what happens to your call.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox solves it</h2>
          <ol className="steps">
            <li>
              <strong>Your own Twilio number.</strong> The developer connects their Twilio account and picks a number
              in the room&rsquo;s <strong>Phone Line</strong> settings. Parivox points the number&rsquo;s calls at
              itself and gives the old setting back if the number is detached. Calls are billed by Twilio to the
              developer, not marked up.
            </li>
            <li>
              <strong>A meeting per caller.</strong> With <strong>Agent answers calls</strong> on, a room set to{" "}
              <strong>A room per visitor</strong> starts a fresh meeting for each caller, brings in the room&rsquo;s
              agent, and connects the call to it over SIP. Two callers never hear each other.
            </li>
            <li>
              <strong>An agent that knows it&rsquo;s on the phone.</strong> Parivox tells the agent the caller hears
              audio only, so it says things aloud, reads numbers back and closes by telling the caller they can hang
              up. It also knows how much of the call is left.
            </li>
            <li>
              <strong>Limits a public number needs.</strong> The longest call ({CALL_MINUTES} minutes here), calls at
              once (3), a daily spending limit ($5), and at most 5 calls an hour from one number. Callers turned away
              hear why, in plain words.
            </li>
            <li>
              <strong>A call log for the owner.</strong> The room&rsquo;s <strong>Call activity</strong> window shows
              each call: when the agent answered, how long the caller talked, and why a call was turned away. Callers
              show as the last four digits only.
            </li>
          </ol>
          <figure className="code-block">
            <figcaption>How a call reaches the agent</figcaption>
            <pre>
              <code>{PATH}</code>
            </pre>
          </figure>
        </section>

        <section className="demo-section">
          <h2>Put your own agent on a phone number</h2>
          <ol className="steps compact">
            <li>Buy a voice-capable number in Twilio, and connect your Twilio account in Parivox under Settings.</li>
            <li>
              Create a room with your agent, set <strong>Meeting Mode</strong> to <strong>A room per visitor</strong>,
              and make it public.
            </li>
            <li>
              In the room&rsquo;s <strong>Phone Line</strong> section, pick the number, turn off the passcode if the
              number is public, and turn on <strong>Agent answers calls</strong>.
            </li>
            <li>Under <strong>Limits</strong>, set the longest call, the calls at once and the daily spending limit.</li>
          </ol>
          <p>The same settings through the API:</p>
          <CopyableCode code={PHONE_LINE_SETTINGS} label="Phone line settings" />
          <p className="note">
            Write the agent&rsquo;s instructions for both the web and the phone: Parivox adds the phone-call rules
            itself, but anything your agent would normally post as a link needs a spoken version, such as a short web
            address or an offer to email.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <p>There is no embed on this page: everything is the room, the agent and the phone line settings.</p>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/call-juniper/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/call-juniper/page.tsx
                </a>{" "}
                is this page.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/call-juniper/README.md`} target="_blank" rel="noopener noreferrer">
                  app/call-juniper/README.md
                </a>{" "}
                explains how to set up the room and number for your own agent.
              </li>
            </ul>
          </section>
        )}
      </article>
    </SiteShell>
  );
}
