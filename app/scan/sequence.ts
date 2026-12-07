export const models = [
  {
    name: "Neutral",
    path: "/models/bust-neutral.glb",
    detectionRanges: [[0.19, 0.27], [0.77, 0.84]], // Head, chest.
  },
  {
    name: "Female",
    path: "/models/bust-female.glb",
    detectionRanges: [[0.325, 0.35], [0.53, 0.575]], // Nose, neck.
  },
  {
    name: "Male",
    path: "/models/bust-male.glb",
    detectionRanges: [[0.52, 0.565], [0.87, 0.92]], // Neck, lower chest.
  },
] as const;

const scanLeadIn = 0.5;
const scanSweepDuration = 4.3;
const detectionHoldDuration = 0.75;
export const detectionsPerScan = models[0].detectionRanges.length;
export const scanDuration = scanLeadIn + scanSweepDuration + detectionsPerScan * detectionHoldDuration;

export type ScanFrame = { index: number; revealed: number };

export function createScanDetections({ detectionRanges }: (typeof models)[number]) {
  // Progress is measured from the top of the model's sweep to the bottom.
  return detectionRanges.map(([min, max]) => min + Math.random() * (max - min));
}

export function getScanState(elapsedInPhase: number, detections: readonly number[]) {
  let revealed = 0;
  for (const point of detections) {
    const holdStart = scanLeadIn + point * scanSweepDuration + revealed * detectionHoldDuration;
    if (elapsedInPhase < holdStart) break;
    revealed++;
    if (elapsedInPhase < holdStart + detectionHoldDuration) {
      return { progress: point, revealed, detecting: true };
    }
  }

  const sweepTime = elapsedInPhase - scanLeadIn - revealed * detectionHoldDuration;
  const progress = Math.min(1, Math.max(0, sweepTime / scanSweepDuration));
  return { progress, revealed, detecting: false };
}

export const phases = [
  { id: "neutral", kind: "scan", model: 0, pair: 0, duration: scanDuration, label: "Scanning neutral" },
  { id: "to-female", kind: "morph", model: 1, pair: 0, duration: 1.15, label: "Forming female bust" },
  { id: "female", kind: "scan", model: 1, pair: 1, duration: scanDuration, label: "Scanning female" },
  { id: "to-male", kind: "morph", model: 2, pair: 1, duration: 1.15, label: "Forming male bust" },
  { id: "male", kind: "scan", model: 2, pair: 1, duration: scanDuration, label: "Scanning male" },
  { id: "complete", kind: "hold", model: 2, pair: 1, duration: Infinity, label: "Sequence complete" },
] as const;

export function getPhase(elapsed: number) {
  for (let index = 0; index < phases.length - 1; index++) {
    const { duration } = phases[index];
    if (elapsed < duration) return { index, progress: elapsed / duration, elapsedInPhase: elapsed };
    elapsed -= duration;
  }

  return { index: phases.length - 1, progress: 1, elapsedInPhase: elapsed };
}
