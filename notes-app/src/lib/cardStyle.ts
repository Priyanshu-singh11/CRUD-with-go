export function hashToRange(id: string, min: number, max: number): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const normalized = Math.abs(hash % 1000) / 1000;
  return min + normalized * (max - min);
}

const PIN_COLORS = ["#d96cff", "#ff6ec7", "#8a5cff", "#c084fc", "#f472b6"];

export function pinColorFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  return PIN_COLORS[Math.abs(hash) % PIN_COLORS.length];
}
