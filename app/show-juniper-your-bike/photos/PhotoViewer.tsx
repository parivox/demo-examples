"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLES } from "../samples";

type WakeLockSentinelLike = { release: () => Promise<void>; addEventListener?: (type: "release", cb: () => void) => void };

/**
 * Full-screen sample photos for a phone held up to a webcam. Swipe, tap the
 * sides or use the arrow keys to change photo. The screen is kept awake while
 * the page is visible (Screen Wake Lock), and the tips ask for full
 * brightness, because a page can't set it.
 */
export default function PhotoViewer() {
  const [index, setIndex] = useState(0);
  const [tips, setTips] = useState(true);
  const [awake, setAwake] = useState<"on" | "unsupported" | "off">("off");
  const touchStart = useRef<number | null>(null);
  const sample = SAMPLES[index]!;

  const go = useCallback((step: number) => setIndex((current) => (current + step + SAMPLES.length) % SAMPLES.length), []);

  // Keep the screen on while this page is showing; the lock drops when the tab hides, so take it again.
  useEffect(() => {
    let lock: WakeLockSentinelLike | null = null;
    let stopped = false;
    const nav = navigator as Navigator & { wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> } };
    async function acquire() {
      if (!nav.wakeLock) {
        setAwake("unsupported");
        return;
      }
      if (document.visibilityState !== "visible" || stopped) return;
      try {
        lock = await nav.wakeLock.request("screen");
        setAwake("on");
        lock.addEventListener?.("release", () => setAwake("off"));
      } catch {
        setAwake("off");
      }
    }
    void acquire();
    const onVisible = () => void acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release().catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "Escape") setTips(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // Load every photo up front so a swipe never shows a blank screen to the webcam.
  useEffect(() => {
    for (const s of SAMPLES) {
      const image = new Image();
      image.src = s.src;
    }
  }, []);

  return (
    <main
      className="photo-viewer"
      onTouchStart={(event) => {
        touchStart.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        touchStart.current = null;
        const end = event.changedTouches[0]?.clientX;
        if (start === null || end === undefined || Math.abs(end - start) < 40) return;
        go(end < start ? 1 : -1);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={sample.id} className="photo-viewer-image" src={sample.src} alt={sample.alt} draggable={false} />
      <button type="button" className="photo-viewer-zone photo-viewer-prev" onClick={() => go(-1)} aria-label="Previous photo" />
      <button type="button" className="photo-viewer-zone photo-viewer-next" onClick={() => go(1)} aria-label="Next photo" />

      <div className="photo-viewer-bar">
        <span aria-live="polite">
          {index + 1} / {SAMPLES.length}
        </span>
        <button type="button" onClick={() => setTips(true)} className="photo-viewer-help">
          Tips
        </button>
      </div>

      {tips ? (
        <div className="photo-viewer-tips" role="dialog" aria-modal="true" aria-labelledby="photo-tips-heading">
          <div className="photo-viewer-tips-card">
            <p className="photo-viewer-kicker">Show Juniper your bike</p>
            <h1 id="photo-tips-heading">Hold these up to your laptop&rsquo;s webcam</h1>
            <ol>
              <li>
                Turn your phone&rsquo;s <strong>brightness all the way up</strong>.
              </li>
              <li>
                On the laptop, start a call with Juniper and turn on the camera.
              </li>
              <li>
                Hold the phone <strong>a hand&rsquo;s width or two</strong> from the webcam, screen facing it, and tilt it
                a little if you see glare.
              </li>
              <li>Ask Juniper what&rsquo;s wrong with the part. Swipe for the next one.</li>
            </ol>
            <p className="photo-viewer-awake">
              {awake === "on"
                ? "This screen will stay on while the page is open."
                : awake === "unsupported"
                  ? "Your phone may dim this screen; tap it now and then to keep it bright."
                  : "Tap the screen now and then so it doesn't dim."}
            </p>
            <button type="button" className="photo-viewer-start" onClick={() => setTips(false)}>
              Show the photos
            </button>
            <p className="photo-viewer-small">
              Lantern Bay Bikes is made up for a <Link href="/show-juniper-your-bike/">Parivox demo</Link>. Photos from
              Wikimedia Commons, credited on that page.
            </p>
          </div>
        </div>
      ) : null}
    </main>
  );
}
