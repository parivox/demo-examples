"use client";

import { useEffect } from "react";

/**
 * demo.parivox.net/?room=<slug> used to open a room viewer at the root. Keep
 * those links working by sending them to /room/.
 */
export default function LegacyRoomRedirect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("room")) window.location.replace(`/room/?${params.toString()}`);
  }, []);
  return null;
}
