"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { models, phases } from "./sequence";
import styles from "./scan.module.css";

const ScanScene = dynamic(() => import("./scan-scene"), { ssr: false });

export default function ScanExperience() {
  const [status, setStatus] = useState<number | "loading" | "error">("loading");
  const [playing, setPlaying] = useState(true);
  const [replay, setReplay] = useState(0);
  const phase = typeof status === "number" ? phases[status] : undefined;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
  }, []);

  return (
    <main className={styles.page} data-phase={phase?.id ?? status} data-playing={playing}>
      <div className={styles.viewport} aria-hidden="true">
        <ScanScene paused={!playing} replay={replay} onStatus={setStatus} />
      </div>
      <header className={styles.header}>
        <Link href="/" className={styles.back}>
          <span aria-hidden="true">←</span> Bust viewer
        </Link>
        <h1>Hologram scan</h1>
        <div className={styles.actions}>
          <button
            type="button"
            disabled={!phase}
            onClick={() => setPlaying((current) => !current)}
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            disabled={!phase}
            onClick={() => {
              setReplay((current) => current + 1);
              setPlaying(true);
            }}
          >
            Replay
          </button>
        </div>
      </header>
      <footer className={styles.footer}>
        <ol className={styles.sequence} aria-label="Scan sequence">
          {models.map(({ name }, index) => (
            <li
              key={name}
              aria-current={phase?.model === index ? "step" : undefined}
              data-complete={phase !== undefined && index < phase.model}
            >
              {name}
            </li>
          ))}
        </ol>
        <p className={styles.status} role="status">
          {phase?.label ?? (status === "error" ? "Could not load the busts" : "Loading busts…")}
        </p>
      </footer>
    </main>
  );
}
