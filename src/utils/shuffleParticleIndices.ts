/** Keeps every prefix of a draw range spread across the whole shape. */
export function shuffleParticleIndices(count: number): number[] {
  const indices = Array.from({ length: count }, (_, index) => index);
  for (let index = count - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const previousIndex = indices[index];
    indices[index] = indices[swapIndex];
    indices[swapIndex] = previousIndex;
  }
  return indices;
}
