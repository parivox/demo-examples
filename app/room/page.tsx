import type { Metadata } from "next";
import PermanentRoomClient from "./PermanentRoomClient";

export const metadata: Metadata = {
  title: "Parivox Permanent Room",
  description: "A hosted Parivox permanent-room experience.",
  robots: { index: false, follow: false },
};

/** The original demo.parivox.net room viewer: /room/?room=<permanent-room-slug>. */
export default function RoomPage() {
  return <PermanentRoomClient />;
}
