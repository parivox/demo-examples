import type { Metadata, Viewport } from "next";
import PhotoViewer from "./PhotoViewer";

export const metadata: Metadata = {
  title: "Sample bike parts",
  description: "Hold these photos up to your laptop's webcam to show Juniper a worn bike part.",
  robots: { index: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#000000" };

/** The phone page: one big photo at a time, to hold up to the laptop's webcam. */
export default function SamplePhotosPage() {
  return <PhotoViewer />;
}
