import type { Metadata } from "next";
import Link from "next/link";
import ChatWidgetDemo from "../chat-widget/ChatWidgetDemo";
import CopyableCode from "../chat-widget/CopyableCode";
import { GitHub } from "../components/Icons";
import ConsultingLink from "../components/ConsultingLink";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, demoBySlug, sourceUrl } from "../demos";

const demo = demoBySlug("escalate-to-human");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** Lantern Bay Bikes On Call, the demo room. Override to try your own room. */
const ROOM_SLUG =
  process.env.NEXT_PUBLIC_ESCALATION_ROOM_SLUG?.trim().toLowerCase() || "";
const CALL_MINUTES = 5;
const WAIT_SECONDS = 30;

export const metadata: Metadata = {
  title: "Hand a conversation to whoever is on call",
  description: demo.problem + " " + demo.solution,
};

const SKILL_CONFIG_SNIPPET = `"skills": ["knowledge_base", "escalate-to-human"],
"skillConfig": {
  "escalate-to-human": {
    "escalationPolicy": "Escalate at once if a rider reports a swelling, hot, smoking or leaking battery, a brake failure, or an injury, or asks for a person.",
    "ringTeam": ["sam@your-shop.example", "ria@your-shop.example", "lee@your-shop.example"],
    "timeToWaitForHuman": ${WAIT_SECONDS},
    "practiceMode": true
  }
}`;

export default function EscalateToHumanDemoPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link prefetch={false} href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Escalate to the on-call team</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Escalate to a human</p>
          <h1>{demo.title}</h1>
          <p className="lede">{demo.solution}</p>
          <div className="demo-hero-actions">
            {REPO_URL && (
              <a className="btn btn-outline btn-sm" href={sourceUrl(demo)} target="_blank" rel="noopener noreferrer">
                <GitHub /> View this demo&rsquo;s code<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <ConsultingLink from="handoff" />
          </div>
        </header>

        <section className="demo-section problem">
          <h2>The problem</h2>
          <p>
            An AI agent can answer most questions, but some conversations need a person, and fast: a safety issue,
            an angry customer, or someone who simply asks for a human. A chatbot that says &ldquo;please email
            support&rdquo; at that moment loses the customer, and one that pages a single named person fails whenever
            that person is busy.
          </p>
          <ul className="check-list">
            <li>The agent should know which conversations to hand over, from a policy you write in plain words.</li>
            <li>Several people should be rung at once, and the first one free should take it.</li>
            <li>Whoever answers should join the same conversation already knowing what it is about.</li>
            <li>You should be able to test all of this without waking anyone up.</li>
          </ul>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="The demo story">
            <p className="kicker">The story</p>
            <p>
              <strong>Lantern Bay Bikes</strong> (made up for this demo) rents and repairs e-bikes. Juniper, the
              shop&rsquo;s agent, handles bookings and questions all day. But a swelling e-bike battery is a fire
              risk, and the shop wants a mechanic on the line for that, not a chatbot.
            </p>
            <p>
              So Juniper has an escalation policy and a ring team of three mechanics. Because this is a public demo,
              the agent is in <strong>practice mode</strong>: nobody is actually rung. Juniper tells you what would
              happen instead.
            </p>
          </aside>
          <ol className="steps compact">
            <li>
              Press <strong>Ask Juniper</strong>, pass the CAPTCHA, and ask something ordinary, such as what a
              three-day e-bike rental costs.
            </li>
            <li>
              Then say or type: &ldquo;My e-bike battery is swelling and feels hot.&rdquo; Or just ask to talk to a
              person. You can press <strong>Talk to Juniper</strong> first to do this by voice.
            </li>
            <li>
              Juniper escalates. In practice mode it explains that the mechanics&rsquo; phones and computers would be
              ringing now, and keeps helping you itself.
            </li>
          </ol>
          <ChatWidgetDemo
            roomSlug={ROOM_SLUG}
            baseUrl={NEXUS_BASE_URL}
            roomEnvVar="NEXT_PUBLIC_ESCALATION_ROOM_SLUG"
            call
            transcriptInChat
          />
          <p className="note">
            Nobody is paged from this page, so don&rsquo;t use it for a real emergency. If a battery is smoking or
            on fire, move away from it and call your local emergency number.
          </p>
        </section>

        <section className="demo-section">
          <h2>What happens with practice mode off</h2>
          <ol className="steps">
            <li>
              <strong>The policy decides.</strong> The escalation policy is part of the agent&rsquo;s instructions. A
              conversation that matches it, or any explicit request for a person, makes the agent call its{" "}
              <code>trigger_handoff</code> tool with a short reason and a summary.
            </li>
            <li>
              <strong>The team rings at once.</strong> Every person on the ring team (up to 10 Parivox users) is rung
              at the same moment: in the Parivox app on their phone, and in Workspace on their computer if desktop
              ringing is on and they aren&rsquo;t in a meeting.
            </li>
            <li>
              <strong>First to answer joins.</strong> The first person to answer joins the conversation under their own
              name, with the agent&rsquo;s summary in front of them. Everyone else&rsquo;s ring stops. Only one person
              can take the seat.
            </li>
            <li>
              <strong>Nobody free?</strong> The team rings for as long as the agent waits ({WAIT_SECONDS} seconds here).
              If nobody answers, or everyone declines, the agent tells the customer and moves on, and the whole team
              gets an email with the summary and a link to join.
            </li>
            <li>
              <strong>People can opt out.</strong> Everyone added to a ring team gets an email, with a link to stop
              that agent ringing them.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Add it to your agent</h2>
          <p>
            In Parivox Workspace, open your agent, add the <strong>Escalate to Human</strong> skill, and fill in:
          </p>
          <ol className="steps compact">
            <li>
              <strong>Escalation policy</strong>: when to hand over, in plain words.
            </li>
            <li>
              <strong>Ring team</strong>: the Parivox users to ring. Optionally a <strong>Notification email</strong>{" "}
              too.
            </li>
            <li>
              <strong>Seconds to wait for a human</strong>: how long the team rings.
            </li>
            <li>
              <strong>Practice mode</strong>: on while you test the policy. Turn it off to ring people for real.
            </li>
          </ol>
          <p>The same settings in the agent&rsquo;s record:</p>
          <CopyableCode code={SKILL_CONFIG_SNIPPET} label="Skill configuration" />
          <p className="note">
            The agent can be in a meeting, a phone call or, as here, the chat widget: the embed code is the same as
            the <Link prefetch={false} href="/chat-widget-voice/">voice call demo</Link>. Practice mode needs no ring team, so you can
            try a policy before you have one.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <p>There is no escalation code on this page: it all lives in the agent&rsquo;s skill settings.</p>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/escalate-to-human/page.tsx`} target="_blank" rel="noopener noreferrer">
                  app/escalate-to-human/page.tsx
                </a>{" "}
                is this page, including the skill configuration above.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/chat-widget/ChatWidgetDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  app/chat-widget/ChatWidgetDemo.tsx
                </a>{" "}
                mounts the chat widget, as in the other Juniper demos.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/escalate-to-human/README.md`} target="_blank" rel="noopener noreferrer">
                  app/escalate-to-human/README.md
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
