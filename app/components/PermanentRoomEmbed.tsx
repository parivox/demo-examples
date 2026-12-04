"use client";

import Script from "next/script";
import {
  createElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DetailedHTMLProps,
  type HTMLAttributes,
} from "react";

type Props = {
  roomSlug: string;
  baseUrl: string;
  title: string;
  height?: string;
  className?: string;
  /** Open this meeting of the room instead of its landing page (meeting-id). */
  meetingId?: string;
  /**
   * Where Copy Guest Link inside the room points (invite-url): an absolute URL
   * on this page's origin containing {meetingId}.
   */
  inviteUrl?: string;
  onMeetingStarted?: (meetingId: string) => void;
  onMeetingEnded?: () => void;
  /**
   * Expand the room over the page once a call starts, as if the visitor had
   * pressed the expand button in its top-right corner. Desktop only: on a
   * phone or tablet the embedded room already fills the width.
   */
  expandOnMeetingStart?: boolean;
};

type ExpandableElement = HTMLElement & {
  expand?: () => void;
  /** The mount handle, for Parivox embed scripts older than `expand()` on the element. */
  handle?: { expand?: () => void } | null;
};

/** Wide viewport with a mouse or trackpad: the controller's own mobile breakpoint is 760px. */
const DESKTOP_QUERY = "(min-width: 761px) and (hover: hover) and (pointer: fine)";

function isDesktop(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(DESKTOP_QUERY).matches;
}

function expandRoom(element: ExpandableElement) {
  if (typeof element.expand === "function") element.expand();
  else element.handle?.expand?.();
}

type PermanentRoomElementProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  "room-slug": string;
  "base-url": string;
  title: string;
  height: string;
  "meeting-id"?: string;
  "invite-url"?: string;
};

type PermanentRoomErrorDetail = { code?: string; message?: string };

function normalizeNexusOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    const loopback = ["localhost", "127.0.0.1", "[::1]", "::1"].includes(url.hostname.toLowerCase());
    if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export default function PermanentRoomEmbed({
  roomSlug,
  baseUrl,
  title,
  height = "480px",
  className,
  meetingId,
  inviteUrl,
  onMeetingStarted,
  onMeetingEnded,
  expandOnMeetingStart = false,
}: Props) {
  const elementRef = useRef<HTMLElement | null>(null);
  // Held in refs so a parent re-render never re-binds the listeners.
  const startedRef = useRef(onMeetingStarted);
  const endedRef = useRef(onMeetingEnded);
  const expandRef = useRef(expandOnMeetingStart);
  useEffect(() => {
    startedRef.current = onMeetingStarted;
    endedRef.current = onMeetingEnded;
    expandRef.current = expandOnMeetingStart;
  }, [onMeetingStarted, onMeetingEnded, expandOnMeetingStart]);
  const [error, setError] = useState<string | null>(null);
  const nexusOrigin = useMemo(() => normalizeNexusOrigin(baseUrl), [baseUrl]);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleError = (event: Event) => {
      const detail = (event as CustomEvent<PermanentRoomErrorDetail>).detail;
      setError(detail?.message?.trim() || "The permanent room could not be loaded.");
    };
    const handleReady = () => setError(null);
    const handleStarted = (event: Event) => {
      const id = (event as CustomEvent<{ meetingId?: string }>).detail?.meetingId;
      if (!id) return;
      startedRef.current?.(id);
      if (expandRef.current && isDesktop()) expandRoom(element as ExpandableElement);
    };
    const handleEnded = () => endedRef.current?.();

    element.addEventListener("nexus-permanent-room-error", handleError);
    element.addEventListener("nexus-permanent-room-ready", handleReady);
    element.addEventListener("nexus-permanent-room-meeting-started", handleStarted);
    element.addEventListener("nexus-permanent-room-meeting-ended", handleEnded);
    return () => {
      element.removeEventListener("nexus-permanent-room-error", handleError);
      element.removeEventListener("nexus-permanent-room-ready", handleReady);
      element.removeEventListener("nexus-permanent-room-meeting-started", handleStarted);
      element.removeEventListener("nexus-permanent-room-meeting-ended", handleEnded);
    };
  }, [nexusOrigin, roomSlug]);

  if (!nexusOrigin) {
    return <p role="alert">The configured Rooms URL is not a valid secure origin.</p>;
  }

  const elementProps: PermanentRoomElementProps = {
    ref: elementRef,
    className,
    "room-slug": roomSlug,
    "base-url": nexusOrigin,
    title,
    height,
    ...(meetingId ? { "meeting-id": meetingId } : {}),
    ...(inviteUrl ? { "invite-url": inviteUrl } : {}),
  };

  return (
    <>
      <Script
        src={`${nexusOrigin}/embed/permanent-room.js`}
        strategy="afterInteractive"
        onError={() => setError("The permanent-room embed script could not be loaded.")}
      />
      {error ? <p role="alert">{error}</p> : null}
      {createElement("nexus-permanent-room", elementProps)}
    </>
  );
}
