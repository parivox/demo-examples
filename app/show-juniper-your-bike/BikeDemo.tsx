"use client";

import { useCallback, useEffect, useState } from "react";
import ChatWidgetDemo from "../chat-widget/ChatWidgetDemo";
import { SAMPLES } from "./samples";

type PictureElement = HTMLElement & {
  showPicture?: (image: Blob | string) => Promise<boolean>;
  stopPicture?: () => void;
};

type Props = {
  roomSlug: string;
  baseUrl: string;
  /** Where the phone page lives, for the copy-link box. */
  phoneUrl: string;
  /** The QR code for phoneUrl, as SVG markup made at build time. */
  qrSvg: string;
};

/**
 * The live part of the page: Juniper's chat widget (camera calls on), the
 * phone link and QR code, and the no-phone fallback, which hands a sample
 * photo to the call with the widget's showPicture().
 */
export default function BikeDemo({ roomSlug, baseUrl, phoneUrl, qrSvg }: Props) {
  const [element, setElement] = useState<PictureElement | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const onElement = useCallback((value: HTMLElement | null) => setElement(value as PictureElement | null), []);

  useEffect(() => {
    if (!element) return;
    const onPicture = (event: Event) => {
      const state = (event as CustomEvent<{ state?: string }>).detail?.state;
      if (state === "stopped") {
        setShown(null);
        setStatus(null);
      } else if (state === "shown") {
        setStatus("Juniper can see the photo now. Ask what's wrong with the part.");
      }
    };
    const onEnded = () => {
      setShown(null);
      setStatus(null);
    };
    element.addEventListener("nexus-room-chat-picture", onPicture);
    element.addEventListener("nexus-room-chat-downgrade", onEnded);
    element.addEventListener("nexus-room-chat-ended", onEnded);
    return () => {
      element.removeEventListener("nexus-room-chat-picture", onPicture);
      element.removeEventListener("nexus-room-chat-downgrade", onEnded);
      element.removeEventListener("nexus-room-chat-ended", onEnded);
    };
  }, [element]);

  async function show(id: string, src: string) {
    if (!element?.showPicture) {
      setStatus("The chat is still loading. Try again in a moment.");
      return;
    }
    if (shown === id) {
      element.stopPicture?.();
      return;
    }
    setShown(id);
    setStatus("If the chat asks, press Start call. The photo shows as soon as the call starts.");
    const ok = await element.showPicture(new URL(src, window.location.href).href);
    if (!ok) {
      setShown(null);
      setStatus("This room can't show pictures on a call right now.");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(phoneUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="bike-layout">
      <ChatWidgetDemo
        roomSlug={roomSlug}
        baseUrl={baseUrl}
        roomEnvVar="NEXT_PUBLIC_BIKE_TRIAGE_ROOM_SLUG"
        call
        zoom
        transcriptInChat
        onElement={onElement}
      />
      <div>
        <section className="bike-panel" aria-labelledby="phone-heading">
          <h3 id="phone-heading">No bike parts nearby?</h3>
          <p>Open the sample photos on your phone and hold them up to your webcam.</p>
          <div className="bike-qr" role="img" aria-label="QR code for the sample photos page" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          <div className="bike-link-row">
            <label htmlFor="phone-link" className="sr-only">
              Link to the sample photos
            </label>
            <input id="phone-link" readOnly value={phoneUrl} onFocus={(event) => event.currentTarget.select()} />
            <button type="button" onClick={() => void copy()}>
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </section>
        <section className="bike-panel" aria-labelledby="no-phone-heading">
          <h3 id="no-phone-heading">No phone either?</h3>
          <p>Show Juniper a photo straight from this page, in place of your camera.</p>
          <ul className="sample-grid">
            {SAMPLES.map((sample) => (
              <li key={sample.id}>
                <button type="button" aria-pressed={shown === sample.id} onClick={() => void show(sample.id, sample.src)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sample.src} alt={sample.alt} loading="lazy" />
                  <span>{shown === sample.id ? "Showing · tap to stop" : sample.label}</span>
                </button>
              </li>
            ))}
          </ul>
          {status ? (
            <p className="sample-status" role="status">
              {status}
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
}
