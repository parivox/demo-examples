import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { GitHub } from "../components/Icons";
import SiteShell from "../components/SiteShell";
import { REPO_URL, SOURCE_REF, bundleFileUrl, bundleImportUrl, demoBySlug, sourceUrl } from "../demos";
import RehearsalDemo from "./RehearsalDemo";

const demo = demoBySlug("investor-rehearsal");
const NEXUS_BASE_URL = (process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net").replace(/\/$/, "");
/** The demo rooms. Override to try your own. */
const SOLO_ROOM_SLUG = process.env.NEXT_PUBLIC_REHEARSAL_SOLO_ROOM_SLUG?.trim().toLowerCase() || "";
const PARTNER_ROOM_SLUG = process.env.NEXT_PUBLIC_REHEARSAL_PARTNER_ROOM_SLUG?.trim().toLowerCase() || "";
const SESSION_MINUTES = 15;
const QUIET_CONFIDENCE_URL = "https://github.com/storied-inc/quiet-confidence";
const CC_BY_URL = "https://creativecommons.org/licenses/by/4.0/";

export const metadata: Metadata = {
  title: "Rehearse an investor pitch out loud, with a coach",
  description: demo.problem + " " + demo.solution,
};

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function InvestorRehearsalPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link prefetch={false} href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Investor rehearsal</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Demo · Voice coaching with an MCP server</p>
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
            Founders lose rounds in the room, not in the deck. The most common leak is easy to hear and hard to
            notice in yourself: the investor says &ldquo;That makes sense,&rdquo; and the founder keeps selling.
            Every extra sentence after a yes gives the investor something new to doubt.
          </p>
          <p>
            Writing coaches can mark up an email. Almost nothing coaches what you <em>say</em>, at the moment you
            say it, and then lets you try the same question again.
          </p>
        </section>

        <section className="demo-section try-it" aria-labelledby="try-it-heading">
          <h2 id="try-it-heading">Try it</h2>
          <aside className="story-card" aria-label="About the rehearsal">
            <p className="kicker">Meet Morgan and Coach</p>
            <p>
              <strong>Morgan</strong> is a skeptical practice investor who asks one short follow-up at a time and says
              &ldquo;That makes sense&rdquo; when your answer lands. <strong>Coach</strong> listens silently, reviews
              the exchange, points to the moment that mattered, and offers you a retry of that one question.
            </p>
            <p>
              Choose <strong>Solo</strong> to rehearse with Morgan, or <strong>Partner</strong> to have a friend,
              cofounder or advisor play the investor while Coach listens to both of you. Use made-up figures.
            </p>
          </aside>

          <h3>Show the signature moment: selling past the yes</h3>
          <p>The Partner room is the most reliable way to see it, because a person says the yes on cue.</p>
          <ol className="steps">
            <li>
              Choose <strong>Partner</strong>, press <strong>Start</strong>, and send the invite link to the person
              playing the investor.
            </li>
            <li>
              The investor asks: <em>&ldquo;What would $5,000 prove in two weeks?&rdquo;</em>
            </li>
            <li>
              Give a short answer, under 50 words, with a concrete test and numbers. For example:{" "}
              <em>
                &ldquo;We&rsquo;ll pilot with three clinics for two weeks and count how many pay $49 a month to cut
                missed appointments.&rdquo;
              </em>
            </li>
            <li>
              The investor says: <strong>&ldquo;That makes sense.&rdquo;</strong>
            </li>
            <li>
              Keep selling, on purpose:{" "}
              <em>&ldquo;And also, we have strong traction, the market is growing fast, and customers love it.&rdquo;</em>
            </li>
            <li>
              Stop and stay quiet for about four seconds. Coach names what happened, and the report link appears in the
              meeting chat.
            </li>
            <li>
              Say <strong>&ldquo;Yes&rdquo;</strong> to retry. The investor asks the same question again. Give the{" "}
              <em>same</em> answer with the same numbers, then stop after &ldquo;That makes sense.&rdquo;
            </li>
            <li>
              Open the second report in the chat. It puts both takes side by side: &ldquo;You left space after
              agreement on the retry.&rdquo;
            </li>
          </ol>
          <p>
            <strong>Solo</strong> works the same way with Morgan asking. Morgan may ask a follow-up or two before
            agreeing; answer briefly. If Coach doesn&rsquo;t come in after a pause, say <strong>&ldquo;Review
            now.&rdquo;</strong>
          </p>

          <RehearsalDemo soloRoomSlug={SOLO_ROOM_SLUG} partnerRoomSlug={PARTNER_ROOM_SLUG} baseUrl={NEXUS_BASE_URL} />
          <p className="note">
            Calls last up to {SESSION_MINUTES} minutes. Nothing is kept after a call ends. The report link holds
            the reviewed excerpts, so anyone you send it to can read them. Voices are processed by Google. See{" "}
            <Link prefetch={false} href="/privacy/">privacy</Link>.
          </p>

          <h3>What else Coach listens for</h3>
          <ul className="check-list">
            <li>
              <strong>Not answering the question.</strong> The investor asked for a test, and the answer describes the
              product instead.
            </li>
            <li>
              <strong>A condition after the yes.</strong> &ldquo;Assuming the pilot holds&rdquo; belongs in the
              answer, not after agreement.
            </li>
            <li>
              <strong>Over-long or padded answers.</strong> Over 50 words, or reassurance like &ldquo;honestly&rdquo;
              and &ldquo;trust me.&rdquo;
            </li>
            <li>
              <strong>Treating an objection as a yes.</strong> &ldquo;That makes sense, but who pays?&rdquo; is still
              a question.
            </li>
            <li>
              <strong>Lost facts on the retry.</strong> A number or caveat from the first answer that disappears in
              the second.
            </li>
          </ul>
          <p>
            Spoken commands: <strong>&ldquo;Review now&rdquo;</strong> asks for feedback,{" "}
            <strong>&ldquo;Yes&rdquo;</strong> after feedback starts the retry, and in the Partner room{" "}
            <strong>&ldquo;Swap roles&rdquo;</strong> starts over with the other person as founder.
          </p>
        </section>

        <section className="demo-section">
          <h2>How Parivox solves it</h2>
          <ol className="steps">
            <li>
              <strong>Two agents, one floor.</strong> Morgan speaks; Coach starts quiet. Parivox hands the floor from
              one to the other, so they never talk over you or each other.
            </li>
            <li>
              <strong>The coaching is an MCP server.</strong> When it&rsquo;s time for feedback, the room sends the
              question, your answer and what you said after the investor&rsquo;s reply to a coaching tool over MCP.
              Coach speaks only from what the tool returns. Swap in your own server, including one that requires each
              person to sign in, without changing the agents.
            </li>
            <li>
              <strong>A report, not a recording.</strong> The report travels inside its own link and renders in the
              browser, so the coaching server stores nothing.
            </li>
            <li>
              <strong>Safe to put on a public page.</strong> Each visitor gets their own room, calls are capped at{" "}
              {SESSION_MINUTES} minutes, only two run at once, the room has a daily spending limit, and zero retention
              is on.
            </li>
          </ol>
        </section>

        <section className="demo-section">
          <h2>Try it in your own workspace</h2>
          <p>
            Import the two agents and both rooms with one bundle, then point Coach at your own coaching server if you
            have one.
          </p>
          <p>
            <a className="btn btn-primary btn-sm" href={bundleImportUrl(demo)} target="_blank" rel="noopener noreferrer">
              Import into Parivox<span className="sr-only"> (opens in a new tab)</span>
            </a>{" "}
            <a className="text-link" href={bundleFileUrl(demo)} target="_blank" rel="noopener noreferrer">
              View bundle.yaml<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          <p className="note">
            In this hosted demo, the automatic turns (Coach&rsquo;s review, the retry) are run by Parivox for these
            two rooms. Imported rooms get the agents and the coaching tools; see the README for what that means.
          </p>
        </section>

        {REPO_URL && (
          <section className="demo-section source">
            <h2>The code</h2>
            <ul className="file-list">
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/mcp/investor-rehearsal/coach.cjs`} target="_blank" rel="noopener noreferrer">
                  mcp/investor-rehearsal/coach.cjs
                </a>{" "}
                is the reference coaching MCP server and its rules.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/mcp/investor-rehearsal/report.html`} target="_blank" rel="noopener noreferrer">
                  mcp/investor-rehearsal/report.html
                </a>{" "}
                renders a report from its link.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/investor-rehearsal/RehearsalDemo.tsx`} target="_blank" rel="noopener noreferrer">
                  app/investor-rehearsal/RehearsalDemo.tsx
                </a>{" "}
                embeds the two rooms and the partner invite link.
              </li>
              <li>
                <a href={`${REPO_URL}/blob/${SOURCE_REF}/app/investor-rehearsal/README.md`} target="_blank" rel="noopener noreferrer">
                  app/investor-rehearsal/README.md
                </a>{" "}
                explains how to run it against your own rooms.
              </li>
            </ul>
          </section>
        )}

        <section className="demo-section">
          <h2>Credits</h2>
          <p>
            The coaching rules adapt <External href={QUIET_CONFIDENCE_URL}>Quiet Confidence v3.5</External> by Michael
            Margolis, © 2026 Get Storied, Inc., licensed under <External href={CC_BY_URL}>CC BY 4.0</External>.
            Parivox adapted the material for spoken rehearsal and transcript coaching. This is an independent Parivox
            demo and is not endorsed by Storied.
          </p>
        </section>
      </article>
    </SiteShell>
  );
}
