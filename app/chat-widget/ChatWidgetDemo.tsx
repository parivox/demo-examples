"use client";

import Script from "next/script";
import { createElement, useEffect, useRef, useState } from "react";

/**
 * The live chat widget. All of the widget is Parivox's embed script; this
 * component only adds the <nexus-permanent-room mode="chat"> element and shows
 * what the element reports through its events. The voice demo also passes
 * `call`, which reports the call events (the Talk button itself is inside the
 * open chat), `zoom`, which sets zoom="on", and `transcriptInChat`, which sets
 * transcript-in-chat="on" so the call's spoken turns appear in the chat.
 */

type Placement = "inline" | "bottom-right";
type Status =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "open" }
  | { kind: "call"; mode: string }
  | { kind: "ended" }
  | { kind: "error"; message: string };

type Props = {
  roomSlug: string;
  baseUrl: string;
  /** Env var that sets the room, named in the empty state. */
  roomEnvVar?: string;
  /** Report live call events (the room needs a live call). */
  call?: boolean;
  zoom?: boolean;
  /** Show the call's spoken turns in the chat (transcript-in-chat="on"). */
  transcriptInChat?: boolean;
  /** Called with the widget element (and null when it goes), for pages that call its methods. */
  onElement?: (element: HTMLElement | null) => void;
};



const PLACEMENTS: { value: Placement; label: string }[] = [
  { value: "inline", label: "In the page" },
  { value: "bottom-right", label: "Corner launcher" },
];

function statusText(status: Status, call?: boolean): string {
  switch (status.kind) {
    case "loading":
      return "Loading the widget…";
    case "ready":
      return call
        ? "Ready. Start a typed chat, then switch to a call from inside it."
        : "Ready. Press the chat button to start.";
    case "open":
      return "Chat open. Each new chat is private to you.";
    case "call":
      return status.mode === "video" ? "On a call with camera. End the call to go back to typing." : "On a voice call. End the call to go back to typing.";
    case "ended":
      return "That chat ended. Press the chat button for a new one.";
    case "error":
      return status.message;
  }
}

export default function ChatWidgetDemo({ roomSlug, baseUrl, roomEnvVar = "NEXT_PUBLIC_CHAT_WIDGET_ROOM_SLUG", call, zoom, transcriptInChat, onElement }: Props) {
  const elementRef = useRef<HTMLElement | null>(null);
  const [placement, setPlacement] = useState<Placement>("inline");
  const [status, setStatus] = useState<Status>({ kind: "loading" });

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    onElement?.(element);
    setStatus({ kind: "loading" });
    const handlers: Record<string, (event: Event) => void> = {
      "nexus-room-chat-ready": () => setStatus({ kind: "ready" }),
      "nexus-room-chat-open": () => setStatus({ kind: "open" }),
      "nexus-room-chat-close": () => setStatus({ kind: "ready" }),
      "nexus-room-chat-ended": () => setStatus({ kind: "ended" }),
      "nexus-room-chat-upgrade": (event) => {
        const detail = (event as CustomEvent<{ mode?: string }>).detail;
        setStatus({ kind: "call", mode: detail?.mode || "voice" });
      },
      "nexus-room-chat-downgrade": () => setStatus({ kind: "open" }),
      "nexus-room-chat-error": (event) => {
        const detail = (event as CustomEvent<{ message?: string; code?: string }>).detail;
        const message =
          detail?.code === "media-blocked"
            ? `${detail.message?.trim() || "Your browser blocked the microphone."} Allow it for this site, then try again.`
            : detail?.message?.trim() || "The chat widget could not be loaded.";
        setStatus({ kind: "error", message });
      },
    };
    for (const [name, handler] of Object.entries(handlers)) element.addEventListener(name, handler);
    return () => {
      for (const [name, handler] of Object.entries(handlers)) element.removeEventListener(name, handler);
      onElement?.(null);
    };
  }, [onElement, placement, roomSlug]);

  if (!roomSlug) {
    return (
      <div className="widget-stage widget-stage-empty" role="status">
        This deployment has no demo room set. Set <code>{roomEnvVar}</code> to a room with its chat widget turned
        on.
      </div>
    );
  }

  return (
    <div className="widget-demo">
      <Script
        src={`${baseUrl}/embed/permanent-room.js`}
        strategy="afterInteractive"
        onError={() => setStatus({ kind: "error", message: "The Parivox embed script could not be loaded." })}
      />
      <div className="widget-toolbar">
        <fieldset className="segmented">
          <legend className="sr-only">Where the widget sits</legend>
          {PLACEMENTS.map((option) => (
            <label key={option.value} data-checked={placement === option.value}>
              <input
                type="radio"
                name="placement"
                value={option.value}
                checked={placement === option.value}
                onChange={() => setPlacement(option.value)}
              />
              {option.label}
            </label>
          ))}
        </fieldset>
        <p className="widget-status" role="status" data-kind={status.kind}>
          {statusText(status, call)}
        </p>
      </div>
      <div className="widget-stage" data-placement={placement}>
        {placement === "bottom-right" ? (
          <p className="widget-stage-hint">The launcher is in the bottom-right corner of this page.</p>
        ) : null}
        {/* Keyed by placement so a switch mounts a fresh widget. */}
        {createElement("nexus-permanent-room", {
          key: placement,
          ref: elementRef,
          "room-slug": roomSlug,
          "base-url": baseUrl,
          mode: "chat",
          placement,
          height: "560px",
          ...(zoom ? { zoom: "on" } : {}),
          ...(transcriptInChat ? { "transcript-in-chat": "on" } : {}),
        })}
      </div>
    </div>
  );
}
