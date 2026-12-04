import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "../components/SiteShell";

export const metadata: Metadata = {
  title: "Privacy for the demos",
  description:
    "What happens to what you type and say in the demo chats on demo.parivox.net: AI agents, transcription, how long chats are kept, CAPTCHA, the services involved and how to ask for deletion.",
};

const SUPPORT_EMAIL = "support@parivox.net";

export default function DemoPrivacyPage() {
  return (
    <SiteShell>
      <article className="demo-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link prefetch={false} href="/">All demos</Link> <span aria-hidden="true">/</span> <span>Privacy</span>
        </nav>

        <header className="demo-hero">
          <p className="kicker">Privacy</p>
          <h1>Privacy in the demo chats</h1>
          <p className="lede">
            The demos on this site are real Parivox chats. This page explains what happens to what you type and say
            in them. The <a href="https://parivox.net/privacy/">Parivox privacy policy</a> covers the platform as a
            whole.
          </p>
        </header>

        <section className="demo-section">
          <h2>You&rsquo;re talking to an AI agent</h2>
          <p>
            Juniper, Mendy, Dana&rsquo;s assistant and any other agent in these demos are AI agents, not people. Lantern Bay Bikes is a
            made-up shop. Please don&rsquo;t share personal, health or payment details in a demo chat. Mendy is an
            AI coach, not a therapist or a crisis service; if you are in danger, call your local emergency number.
          </p>
        </section>

        <section className="demo-section">
          <h2>What is kept, and for how long</h2>
          <ul className="check-list">
            <li>
              In the Juniper demos, typed messages are kept for 30 days, then deleted. When you press{" "}
              <strong>Talk to Juniper</strong>, what you and the agent say is transcribed into text, and the
              transcript is kept with the chat for the same 30 days.
            </li>
            <li>
              In the <Link prefetch={false} href="/mendy/">Mendy demo</Link>, nothing is kept: the chat, the call transcript and the
              meeting record are deleted when the session ends, and the session can&rsquo;t be recorded.
            </li>
            <li>
              In the <Link prefetch={false} href="/call-me/">Call me demo</Link>, the call is kept as a meeting in the demo
              account, and what you say may be transcribed. It is not recorded. Calls stay in the demo account until we delete them,
              and you can ask us to delete yours at any time (see below).
            </li>
            <li>
              In the <Link prefetch={false} href="/translate/">translated call demo</Link>, nothing is kept: the call, its
              captions and the meeting record are deleted when it ends, and it can&rsquo;t be recorded. The only
              other person in your call is the one you send the link to.
            </li>
            <li>Each chat is private to you. Other visitors can&rsquo;t see it.</li>
            <li>
              When you <Link prefetch={false} href="/call-juniper/">call Juniper</Link>, the call isn&rsquo;t recorded or transcribed,
              and its meeting record is deleted when the call ends. The room&rsquo;s call log keeps the time, length
              and the last four digits of your number for 14 days. Twilio, the phone company that carries the call,
              keeps its own call records, including your full number, under{" "}
              <a href="https://www.twilio.com/legal/privacy" target="_blank" rel="noopener noreferrer">
                Twilio&rsquo;s privacy notice
              </a>
              .
            </li>
            <li>
              In the <Link prefetch={false} href="/call-my-phone/">join from your phone demo</Link>, your phone number is used only to text you a
              code and place the call you ask for. Parivox deletes it within two days of the call; Twilio, which sends
              the text and places the call, keeps it in its own records. Other people in a call see only its last four digits.
              Nothing said in the call is recorded or kept.
            </li>
            <li>
              The <Link prefetch={false} href="/escalate-to-human/">escalation demo</Link> never brings a person into your chat: its
              agent is in practice mode, so nobody is rung or emailed when it escalates.
            </li>
          </ul>
        </section>

        <section className="demo-section">
          <h2>Bookings and bike photos</h2>
          <p>
            The test-ride and repair demos save fictional bookings with a reference code, a time, and the bike or
            repair details. Bookings are scheduled to expire about a day after the appointment. The shared feeds
            show the tool name, outcome, and timing of recent calls across visitors.
          </p>
          <p>
            The bike demo lets you share a camera view or a sample photo with Juniper for analysis.
            Use a bike part or the sample photos and keep people and personal details out of view.
          </p>
          <p>
            The Call Me assistant can take the message and callback details you choose to give it.
            A missed-call email is sent to the demo room owner.
          </p>
        </section>

        <section className="demo-section">
          <h2>Your microphone</h2>
          <p>
            The chat never uses your microphone while you type. Your browser asks for it only when you press the
            call button, such as <strong>Talk to Juniper</strong>, and it is used only during that call. Ending the
            call, closing the chat or leaving the page stops it. Juniper calls last at most 5 minutes, and Mendy
            sessions at most 15. The translated call demo asks for your camera and microphone when you start or join
            a call, and its calls last at most 15 minutes.
          </p>
        </section>

        <section className="demo-section">
          <h2>The CAPTCHA</h2>
          <p>
            Before a chat starts, Cloudflare Turnstile checks that you are a person, not a bot. Turnstile looks at
            signals from your browser to decide; most of the time you won&rsquo;t see anything. See{" "}
            <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">
              Cloudflare&rsquo;s privacy policy
            </a>
            .
          </p>
        </section>

        <section className="demo-section">
          <h2>Counting visits to this site</h2>
          <p>
            We count visits to this site from the access logs of our content delivery network (Amazon CloudFront),
            using a copy of the open-source Umami analytics software that we host ourselves. We do not use cookies or
            tracking scripts for this. For each page view we record the page, the referring website, the time, your
            browser, operating system and device type, and the country your network address belongs to.
          </p>
          <p>
            We use your IP address only briefly, to find that country and to tell visits apart through a hash keyed
            with a secret that changes every month. We delete each month&rsquo;s secret shortly after the month ends,
            after which the hash cannot be linked back to you. We do not keep IP addresses: raw access logs are
            deleted once processed, normally within minutes, and copies without IP addresses are kept for 14 days.
            The page-view counts are kept for 24 months.
          </p>
        </section>

        <section className="demo-section">
          <h2>Services that handle your chat</h2>
          <p>To run a demo chat, Parivox uses these service providers:</p>
          <ul className="file-list">
            <li>Amazon Web Services: hosting, and storing chats and transcripts.</li>
            <li>LiveKit: the real-time connection between you and the agent, including phone calls.</li>
            <li>OpenAI: the language model that writes Juniper&rsquo;s answers, and Juniper&rsquo;s voice.</li>
            <li>Google: Gemini, the language model that writes Mendy&rsquo;s answers, and Mendy&rsquo;s voice; and the live translation in the translated call demo, including the synthetic voice you hear.</li>
            <li>Deepgram: speech-to-text during a call.</li>
            <li>Cloudflare: the Turnstile CAPTCHA.</li>
            <li>Twilio: the number you call to reach Juniper, and the verification text and phone call in the Join from your phone demo.</li>
          </ul>
        </section>

        <section className="demo-section">
          <h2>Asking for deletion</h2>
          <p>
            Mendy sessions are deleted when they end. To have a Juniper demo chat or a Call me demo call deleted, email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the date and rough time of the chat and, if
            you can, something you typed in it. We&rsquo;ll delete it and confirm by email.
          </p>
        </section>
      </article>
    </SiteShell>
  );
}
