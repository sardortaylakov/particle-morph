type Point = { x: number; y: number };

const links = [
  [0, 1], [0, 2], [0, 3], [1, 2], [1, 3],
  [2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [4, 5],
] as const;
const desktopColumns = [0.3, 0.69, 0.26, 0.73, 0.35, 0.66];

export function drawExposureNetwork(canvas: HTMLCanvasElement, icons: HTMLElement[]) {
  const bounds = canvas.getBoundingClientRect();
  const density = Math.min(window.devicePixelRatio, 2);
  const width = Math.ceil(bounds.width * density);
  const height = Math.ceil(bounds.height * density);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(density, 0, 0, density, 0, 0);
  context.clearRect(0, 0, bounds.width, bounds.height);
  if (icons.length === 0) return;

  const compact = window.matchMedia("(max-width: 639px)").matches;
  const offset = Math.min(bounds.height * 0.09, 35);
  const anchors = icons.map((icon) => {
    const rect = icon.getBoundingClientRect();
    return {
      x: rect.left - bounds.left + rect.width / 2,
      y: rect.top - bounds.top + rect.height / 2,
    };
  });
  const junctions = anchors.map((anchor, index) => {
    const left = index % 2 === 0;
    const column = compact ? (left ? 0.47 : 0.54) : desktopColumns[index];
    return { x: bounds.width * column, y: anchor.y + (left ? offset : -offset) };
  });

  const line = (start: Point, end: Point, opacity: number) => {
    context.strokeStyle = `rgba(217, 154, 78, ${opacity})`;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
  };

  for (const [from, to] of links) {
    if (junctions[from] && junctions[to]) line(junctions[from], junctions[to], 0.16);
  }
  junctions.forEach((junction, index) => {
    line(anchors[index], junction, 0.35);
    if (!compact) {
      const left = index % 2 === 0;
      const satellite = {
        x: bounds.width * (left ? 0.41 : 0.61),
        y: junction.y + (left ? -2 : 2) * offset,
      };
      line(junction, satellite, 0.15);
      context.fillStyle = "#bc864b";
      context.beginPath();
      context.arc(satellite.x, satellite.y, 1.1, 0, 2 * Math.PI);
      context.fill();
    }
  });

  context.save();
  context.fillStyle = "#f6cb83";
  context.shadowBlur = 11 * density;
  context.shadowColor = "#ffae52";
  junctions.forEach(({ x, y }) => {
    context.beginPath();
    context.arc(x, y, compact ? 1.35 : 2, 0, 2 * Math.PI);
    context.fill();
  });
  context.restore();
}
