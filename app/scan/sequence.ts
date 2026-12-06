export const models = [
  { name: "Neutral", path: "/models/bust-neutral.glb" },
  { name: "Female", path: "/models/bust-female.glb" },
  { name: "Male", path: "/models/bust-male.glb" },
] as const;

export const scanLeadIn = 0.5;
export const scanDuration = scanLeadIn + 8.6;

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
