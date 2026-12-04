"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PermanentRoomEmbed from "../components/PermanentRoomEmbed";

/**
 * The translated call. The room itself is Parivox's framed permanent room; this
 * component only decides which meeting to open and shows the invite link.
 *
 * - A visitor who arrives with no `?meeting=` sees the room's start page and
 *   starts their own call (the room is per-visitor, so every call is private).
 * - Once a call starts, the embed reports its meeting id, and the page shows
 *   the link to send: this same page with `?meeting=<id>`.
 * - A guest who opens that link gets `meeting-id`, so the embed opens that
 *   call instead of starting a new one.
 *
 * `invite-url` makes Copy Guest Link inside the call hand out the same link,
 * so the guest lands here, not on rooms.parivox.net.
 *
 * On desktop, an invited guest's room expands over the page as soon as they
 * join (`expandOnMeetingStart`), to give a two-way video call room. The person
 * who starts the call stays embedded so they can copy the invite link below.
 * The page also scrolls an invited guest straight to the room, which sits
 * halfway down the page.
 */

type Props = {
  roomSlug: string;
  baseUrl: string;
  roomEnvVar: string;
};

const MEETING_ID_PATTERN = /^[A-Za-z0-9_-]{1,200}$/;

function pagePath(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

export default function TranslatedCallDemo({ roomSlug, baseUrl, roomEnvVar }: Props) {
  // Read from the URL after mount: the site is a static export.
  const [entry, setEntry] = useState<{ meetingId?: string; inviteUrl: string } | null>(null);
  const [liveMeetingId, setLiveMeetingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const demoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("meeting")?.trim() ?? "";
    setEntry({
      meetingId: MEETING_ID_PATTERN.test(requested) ? requested : undefined,
      inviteUrl: `${pagePath()}?meeting={meetingId}`,
    });
  }, []);

  // An invited guest came for the call, not the explanation above it: bring
  // the room into view as soon as it renders.
  useEffect(() => {
    if (!entry?.meetingId) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    demoRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [entry]);

  const onMeetingStarted = useCallback((meetingId: string) => {
    setLiveMeetingId(meetingId);
    setCopied(false);
  }, []);
  const onMeetingEnded = useCallback(() => setLiveMeetingId(null), []);

  if (!roomSlug) {
    return (
      <div className="widget-stage widget-stage-empty" role="status">
        This deployment has no demo room set. Set <code>{roomEnvVar}</code> to a public per-visitor room with live
        translation on.
      </div>
    );
  }
  if (!entry) {
    return <div className="widget-stage widget-stage-empty" role="status">Loading the room…</div>;
  }

  const joiningAsGuest = Boolean(entry.meetingId);
  const inviteLink = liveMeetingId ? `${pagePath()}?meeting=${encodeURIComponent(liveMeetingId)}` : null;
  const copy = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="widget-demo" ref={demoRef}>
      <div className="widget-toolbar">
        <p className="widget-status" role="status" data-kind={liveMeetingId ? "open" : "ready"}>
          {liveMeetingId
            ? joiningAsGuest
              ? "You're in the call. Press Translation in the toolbar to choose your language."
              : "Your call is open. Choose your language under Translation, then send the link below."
            : joiningAsGuest
              ? "You were invited to a translated call. Join, then choose your language under Translation."
              : "Start a call, then choose your language under Translation."}
        </p>
        {joiningAsGuest ? (
          <a className="text-link" href={pagePath()}>
            Start your own call instead
          </a>
        ) : null}
      </div>
      {inviteLink && !joiningAsGuest ? (
        <div className="invite-box">
          <label htmlFor="translate-invite-link">Invite link</label>
          <div className="invite-row">
            <input id="translate-invite-link" readOnly value={inviteLink} onFocus={(event) => event.target.select()} />
            <button type="button" className="btn btn-primary btn-sm" onClick={copy}>
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          <p className="note">It works while you&rsquo;re in the call. The call holds two people.</p>
        </div>
      ) : null}
      <PermanentRoomEmbed
        // Keyed so following a different link mounts a fresh embed.
        key={entry.meetingId ?? "start"}
        roomSlug={roomSlug}
        baseUrl={baseUrl}
        title="Translated call"
        height="min(640px, calc(100vh - 160px))"
        meetingId={entry.meetingId}
        inviteUrl={entry.inviteUrl}
        onMeetingStarted={onMeetingStarted}
        onMeetingEnded={onMeetingEnded}
        expandOnMeetingStart={joiningAsGuest}
      />
    </div>
  );
}
