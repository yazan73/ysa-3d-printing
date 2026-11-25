/* The YSA "signature vase": one profile curve shared by the 3D hero object and
   the 2D drawings in the Idea-to-Object story, so they are the same object. */

/** [height 0..1, radius 0..1] control points of the vase outline. */
const KEYS: [number, number][] = [
  [0, 0.5],
  [0.14, 0.76],
  [0.34, 0.92],
  [0.56, 0.74],
  [0.76, 0.46],
  [0.89, 0.4],
  [1, 0.56],
];

/** Radius of the vase at height t (0 = base, 1 = lip), Catmull-Rom smoothed. */
export function vaseRadius(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  let i = 0;
  while (i < KEYS.length - 2 && x > KEYS[i + 1][0]) i++;
  const p0 = KEYS[Math.max(0, i - 1)];
  const p1 = KEYS[i];
  const p2 = KEYS[i + 1];
  const p3 = KEYS[Math.min(KEYS.length - 1, i + 2)];
  const u = (x - p1[0]) / (p2[0] - p1[0]);
  const u2 = u * u;
  const u3 = u2 * u;
  return 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3);
}

/** Geometry of the 2D drawing (SVG user units, viewBox 0 0 400 420). */
export const VASE_2D = { cx: 200, baseY: 362, topY: 62, scale: 118 } as const;

const yAt = (t: number) => VASE_2D.baseY - (VASE_2D.baseY - VASE_2D.topY) * t;

/** Closed outline of the vase as an SVG path. */
export function vaseOutline(steps = 48): string {
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = vaseRadius(t) * VASE_2D.scale;
    left.push(`${(VASE_2D.cx - r).toFixed(1)} ${yAt(t).toFixed(1)}`);
    right.unshift(`${(VASE_2D.cx + r).toFixed(1)} ${yAt(t).toFixed(1)}`);
  }
  return `M${left.join("L")}L${right.join("L")}Z`;
}

/** Horizontal rings of the wireframe: [cy, rx, ry]. */
export function vaseRings(count = 13): [number, number, number][] {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const rx = vaseRadius(t) * VASE_2D.scale;
    return [yAt(t), rx, rx * 0.16];
  });
}

/** One vertical line of the wireframe at rotation `angle` (radians). */
export function vaseMeridian(angle: number, steps = 30): string {
  const pts: string[] = [];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = vaseRadius(t) * VASE_2D.scale;
    // slight twist with height so the wireframe reads as a spiral vase
    const tw = t * 0.9;
    const x = VASE_2D.cx + r * Math.cos(angle + tw);
    const y = yAt(t) + r * 0.16 * Math.sin(angle + tw);
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  void c;
  void s;
  return `M${pts.join("L")}`;
}

export const VASE_LAYERS = 240;
