"use client";

import { useEffect, useState } from "react";
import PermanentRoomEmbed from "../components/PermanentRoomEmbed";
import styles from "../components/permanent-room-page.module.css";

const NEXUS_BASE_URL = process.env.NEXT_PUBLIC_NEXUS_BASE_URL ?? "https://rooms.parivox.net";
const DEFAULT_ROOM_SLUG = process.env.NEXT_PUBLIC_PERMANENT_ROOM_SLUG?.trim().toLowerCase() ?? "";
const ROOM_SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,126}[a-z0-9])?$/;

type RoomSelection =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "invalid"; value: string }
  | { status: "ready"; slug: string };

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function PermanentRoomClient() {
  const [selection, setSelection] = useState<RoomSelection>({ status: "loading" });

  useEffect(() => {
    const queryValue = new URLSearchParams(window.location.search).get("room")?.trim().toLowerCase();
    const slug = queryValue || DEFAULT_ROOM_SLUG;

    if (!slug) {
      setSelection({ status: "missing" });
    } else if (!ROOM_SLUG_PATTERN.test(slug)) {
      setSelection({ status: "invalid", value: slug });
    } else {
      setSelection({ status: "ready", slug });
    }
  }, []);

  if (selection.status === "loading") {
    return <main className={styles.statusPage}>Loading permanent room…</main>;
  }

  if (selection.status !== "ready") {
    return (
      <main className={styles.statusPage}>
        <section className={styles.statusCard}>
          <p className={styles.eyebrow}>Parivox permanent room</p>
          <h1>{selection.status === "missing" ? "Choose a room" : "Invalid room"}</h1>
          <p>
            {selection.status === "missing"
              ? "Add a permanent-room slug with ?room=your-room-slug, or configure a deployment default."
              : `“${selection.value}” is not a valid permanent-room slug.`}
          </p>
        </section>
      </main>
    );
  }

  const roomTitle = titleFromSlug(selection.slug);

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Parivox permanent room</p>
            <h1>{roomTitle}</h1>
          </div>
          <a
            className={styles.openLink}
            href={`${NEXUS_BASE_URL.replace(/\/$/, "")}/r/${encodeURIComponent(selection.slug)}`}
            target="_blank"
            rel="noreferrer"
          >
            Open in a new tab
          </a>
        </header>

        <section className={styles.roomPanel} aria-label={`${roomTitle} room`}>
          <PermanentRoomEmbed
            roomSlug={selection.slug}
            baseUrl={NEXUS_BASE_URL}
            title={`${roomTitle} permanent room`}
            height="min(720px, calc(100vh - 210px))"
            className={styles.room}
          />
        </section>
      </div>
    </main>
  );
}
