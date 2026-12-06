"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { ParticleMorphConfig, ShapeStage } from "../src/types";
import { particleLimits } from "./particle-density";

const ParticleMorph = dynamic(
  () => import("../src/components/ParticleMorph").then((mod) => mod.ParticleMorph),
  { ssr: false }
);

const busts = [
  { id: "neutral", label: "Neutral" },
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
];

const camera: ParticleMorphConfig["camera"] = {
  position: { 0: [0, 0, 12.5], 768: [0, 0, 11.5] },
  fov: 34,
};

export default function Home() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [density, setDensity] = useState(100);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeBust = busts[activeIndex];
  const stages = useMemo<ShapeStage[]>(
    () => [
      {
        shape: {
          type: "model",
          modelPath: `/models/bust-${activeBust.id}.glb`,
          size: { 0: 2.45, 480: 3.4, 768: 4.35 },
        },
        scrollStart: 0,
        scrollEnd: 1,
      },
    ],
    [activeBust.id]
  );

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const lastIndex = busts.length - 1;
    let nextIndex: number;

    switch (event.key) {
      case "ArrowLeft":
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case "ArrowRight":
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <main aria-label="Human bust particle hologram">
      <div className="bust-tabs" role="tablist" aria-label="Hologram models">
        {busts.map((bust, index) => (
          <button
            key={bust.id}
            ref={(button) => {
              tabRefs.current[index] = button;
            }}
            type="button"
            id={`tab-${bust.id}`}
            role="tab"
            aria-selected={activeIndex === index}
            aria-controls="bust-panel"
            tabIndex={activeIndex === index ? 0 : -1}
            onClick={() => setActiveIndex(index)}
            onKeyDown={(event) => handleTabKey(event, index)}
          >
            {bust.label}
          </button>
        ))}
      </div>
      <Link className="scan-link" href="/scan">
        Scan sequence <span aria-hidden="true">→</span>
      </Link>
      <div id="bust-panel" role="tabpanel" aria-labelledby={`tab-${activeBust.id}`}>
        <ParticleMorph
          stages={stages}
          targetParticleCount={particleLimits}
          visibleParticleCount={{
            0: (particleLimits[0] * density) / 100,
            768: (particleLimits[768] * density) / 100,
          }}
          particleColor="#FAD991"
          particleSize={{ 0: 4.4, 768: 4.8 }}
          particleSizeRange={{ min: 0.55, max: 1.35 }}
          camera={camera}
          interactive
          rotation={{ y: 0.12, autoRotate: { enabled: false } }}
          particleAnimation={{
            enabled: true,
            driftSpeed: 0.8,
            driftAmplitude: 0.12,
          }}
          glow={{ enabled: true, intensity: 1.2, frequency: 1.5, coverage: 0.28 }}
        />
      </div>
      <div className="bust-controls">
        <label className="density-control">
          <span>Density</span>
          <input
            type="range"
            min={10}
            max={100}
            value={density}
            aria-valuetext={`${density}%`}
            onChange={(event) => setDensity(event.currentTarget.valueAsNumber)}
          />
          <span className="density-value" aria-hidden="true">{density}%</span>
        </label>
        <p>Drag to rotate</p>
      </div>
    </main>
  );
}
