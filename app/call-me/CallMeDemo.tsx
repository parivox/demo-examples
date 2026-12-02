"use client";

import { useEffect, useState } from "react";

/**
 * The live Call Me page, framed. Parivox serves it at
 * `/framed/call-me/<slug>`, which checks this site's origin against the room's
 * allowed parent origins. The frame needs the microphone for the call itself;
 * everything else (the Call button, the CAPTCHA, the ringback, the call) is
 * Parivox's page.
 */

type Props = {
  roomSlug: string;
  baseUrl: string;
};

function frameId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function callMeFrameUrl(baseUrl: string, roomSlug: string, parentOrigin: string, id: string): string {
  const url = new URL(`/framed/call-me/${encodeURIComponent(roomSlug)}`, baseUrl);
  url.searchParams.set("nexusFrameOrigin", parentOrigin);
  url.searchParams.set("nexusFrameId", id);
  url.searchParams.set("nexusFrameVersion", "1");
  return url.toString();
}

export default function CallMeDemo({ roomSlug, baseUrl }: Props) {
  // Built after mount: the frame URL names this page's own origin.
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    setSrc(callMeFrameUrl(baseUrl, roomSlug, window.location.origin, frameId()));
  }, [baseUrl, roomSlug]);

  return (
    <div className="call-me-frame">
      {src ? (
        <iframe
          src={src}
          title="Call me"
          allow="microphone; autoplay"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <p className="note">Loading the Call me page…</p>
      )}
    </div>
  );
}
