import type { Metadata } from "next";
import ScanExperience from "./scan-experience";

export const metadata: Metadata = {
  title: "Hologram Scan",
  description: "Three gold particle busts connected by horizontal scans and spiral transitions.",
};

export default function ScanPage() {
  return <ScanExperience />;
}
