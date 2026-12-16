"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PermanentRoomEmbed from "../components/PermanentRoomEmbed";

/**
 * The two rehearsal rooms. Both are public, per-visitor Parivox rooms; this
 * component only picks which one to show and, for the partner room, which
 * meeting to open and the invite link.
 *
 * - Solo: one person. Morgan, an AI investor, asks; Coach reviews.
 * - Partner: a person plays the investor. The founder starts a call and sends
 *   the invite link; whoever opens it (this page with `?meeting=<id>`) joins
 *   that call. `invite-url` makes Copy Guest Link inside the call hand out the
 *   same link, which matters because the room expands over the page on
 *   desktop once a call starts (so the chat panel with the report fits).
 */

type Mode = "solo" | "partner";

type Props = {
  soloRoomSlug: string;
  partnerRoomSlug: string;
  baseUrl: string;
};

const MEETING_ID_PATTERN = /^[A-Za-z0-9_-]{1,200}$/;

function pagePath(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

export default function RehearsalDemo({ soloRoomSlug, partnerRoomSlug, baseUrl }: Props) {
  // Read from the URL after mount: the site is a static export.
  const [entry, setEntry] = useState<{ meetingId?: string; inviteUrl: string } | null>(null);
  const [mode, setMode] = useState<Mode>("solo");
  const [liveMeetingId, setLiveMeetingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const demoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("meeting")?.trim() ?? "";
    const meetingId = MEETING_ID_PATTERN.test(requested) ? requested : undefined;
    // Only the partner room has invite links.
    if (meetingId) setMode("partner");
    setEntry({ meetingId, inviteUrl: `${pagePath()}?meeting={meetingId}` });
  }, []);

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

  const roomSlug = mode === "solo" ? soloRoomSlug : partnerRoomSlug;

  if (!soloRoomSlug || !partnerRoomSlug) {
    return (
      <div className="widget-stage widget-stage-empty" role="status">
        This deployment has no rehearsal rooms set. Set <code>NEXT_PUBLIC_REHEARSAL_SOLO_ROOM_SLUG</code> and{" "}
        <code>NEXT_PUBLIC_REHEARSAL_PARTNER_ROOM_SLUG</code> to the two rooms from <code>bundle.yaml</code>.
      </div>
    );
  }
  if (!entry) {
    return <div className="widget-stage widget-stage-empty" role="status">Loading the room…</div>;
  }

  const joiningAsGuest = mode === "partner" && Boolean(entry.meetingId);
  const inviteLink =
    mode === "partner" && liveMeetingId && !joiningAsGuest
      ? `${pagePath()}?meeting=${encodeURIComponent(liveMeetingId)}`
      : null;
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
  const choose = (next: Mode) => {
    if (next === mode || liveMeetingId) return;
    setMode(next);
  };

  const status = joiningAsGuest
    ? liveMeetingId
      ? "You're the investor. Ask the founder your question, and say “That makes sense” when you're satisfied."
      : "You were invited to play the investor. Join the call."
    : liveMeetingId
      ? mode === "solo"
        ? "Morgan is asking the first question. Answer out loud."
        : "Send your investor the invite link below, or use Copy Guest Link inside the call."
      : mode === "solo"
        ? "Press Start, allow your microphone, and Morgan will ask the first question."
        : "Press Start, then send the invite link that appears to your investor.";

  return (
    <div className="widget-demo" ref={demoRef}>
      {!joiningAsGuest ? (
        <div className="widget-toolbar" role="group" aria-label="Choose a room">
          <button
            type="button"
            className={mode === "solo" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"}
            aria-pressed={mode === "solo"}
            disabled={Boolean(liveMeetingId)}
            onClick={() => choose("solo")}
          >
            Solo: Morgan asks
          </button>
          <button
            type="button"
            className={mode === "partner" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"}
            aria-pressed={mode === "partner"}
            disabled={Boolean(liveMeetingId)}
            onClick={() => choose("partner")}
          >
            Partner: a person asks
          </button>
        </div>
      ) : null}
      <div className="widget-toolbar">
        <p className="widget-status" role="status" data-kind={liveMeetingId ? "open" : "ready"}>
          {status}
        </p>
        {joiningAsGuest ? (
          <a className="text-link" href={pagePath()}>
            Rehearse your own pitch instead
          </a>
        ) : null}
      </div>
      {inviteLink ? (
        <div className="invite-box">
          <label htmlFor="rehearsal-invite-link">Invite link for your investor</label>
          <div className="invite-row">
            <input id="rehearsal-invite-link" readOnly value={inviteLink} onFocus={(event) => event.target.select()} />
            <button type="button" className="btn btn-primary btn-sm" onClick={copy}>
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          <p className="note">It works while you&rsquo;re in the call. The call holds two people plus Coach.</p>
        </div>
      ) : null}
      <PermanentRoomEmbed
        // Keyed so switching rooms or following a link mounts a fresh embed.
        key={`${mode}:${entry.meetingId ?? "start"}`}
        roomSlug={roomSlug}
        baseUrl={baseUrl}
        title={mode === "solo" ? "Investor rehearsal, solo" : "Investor rehearsal with a partner"}
        height="min(640px, calc(100vh - 160px))"
        meetingId={mode === "partner" ? entry.meetingId : undefined}
        inviteUrl={mode === "partner" ? entry.inviteUrl : undefined}
        onMeetingStarted={onMeetingStarted}
        onMeetingEnded={onMeetingEnded}
        // Expand for everyone on desktop: the chat panel, where the report
        // link appears, needs the width.
        expandOnMeetingStart
      />
    </div>
  );
}
