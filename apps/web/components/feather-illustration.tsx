import styles from "./footer.module.css";

type SpinePoint = { x: number; y: number; tx: number; ty: number; nx: number; ny: number };
type Barb = { id: string; side: number; endX: number; endY: number; main: string; detail: string };

function getSpinePoint(t: number): SpinePoint {
  const start = { x: 82, y: 438 };
  const controlA = { x: 142, y: 375 };
  const controlB = { x: 215, y: 160 };
  const tip = { x: 326, y: 48 };
  const inverse = 1 - t;
  const x = inverse ** 3 * start.x + 3 * inverse ** 2 * t * controlA.x + 3 * inverse * t ** 2 * controlB.x + t ** 3 * tip.x;
  const y = inverse ** 3 * start.y + 3 * inverse ** 2 * t * controlA.y + 3 * inverse * t ** 2 * controlB.y + t ** 3 * tip.y;
  const dx = 3 * inverse ** 2 * (controlA.x - start.x) + 6 * inverse * t * (controlB.x - controlA.x) + 3 * t ** 2 * (tip.x - controlB.x);
  const dy = 3 * inverse ** 2 * (controlA.y - start.y) + 6 * inverse * t * (controlB.y - controlA.y) + 3 * t ** 2 * (tip.y - controlB.y);
  const tangentLength = Math.hypot(dx, dy);
  const tx = dx / tangentLength;
  const ty = dy / tangentLength;

  return { x, y, tx, ty, nx: -ty, ny: tx };
}

const barbs: Barb[] = Array.from({ length: 35 }, (_, index) => {
  const t = 0.045 + index * 0.027;
  const point = getSpinePoint(t);
  const fullness = Math.sin(Math.PI * t);
  const baseLength = fullness * (78 - 14 * t);

  return [-1, 1].map((side) => {
    const length = baseLength * (side === -1 ? 0.98 : 0.76);
    const nx = point.nx * side;
    const ny = point.ny * side;
    const endX = point.x + nx * length;
    const endY = point.y + ny * length;
    const controlX = point.x + nx * length * 0.55 + point.tx * side * 2.5;
    const controlY = point.y + ny * length * 0.55 + point.ty * side * 2.5;
    const fineBarbs = [0.34, 0.52, 0.7, 0.86].map((fraction) => {
      const x = point.x + nx * length * fraction;
      const y = point.y + ny * length * fraction;
      const reach = 2.5 * Math.sin(Math.PI * fraction);
      const controlOffsetX = point.tx * side * reach;
      const controlOffsetY = point.ty * side * reach;
      const endOffsetX = point.tx * side * reach * 2 + nx * reach * 0.4;
      const endOffsetY = point.ty * side * reach * 2 + ny * reach * 0.4;
      return `M ${x.toFixed(2)} ${y.toFixed(2)} q ${controlOffsetX.toFixed(2)} ${controlOffsetY.toFixed(2)} ${endOffsetX.toFixed(2)} ${endOffsetY.toFixed(2)}`;
    });

    return {
      id: `${index}-${side}`,
      side,
      endX,
      endY,
      main: `M ${point.x.toFixed(2)} ${point.y.toFixed(2)} Q ${controlX.toFixed(2)} ${controlY.toFixed(2)} ${endX.toFixed(2)} ${endY.toFixed(2)}`,
      detail: fineBarbs.join(" "),
    };
  });
}).flat();

const leftEdge = barbs.filter((barb) => barb.side === -1);
const rightEdge = barbs.filter((barb) => barb.side === 1);
const edgePath = (points: Barb[]) =>
  points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.endX.toFixed(2)} ${point.endY.toFixed(2)}`).join(" ");
const vaneShape = `${edgePath(leftEdge)} ${rightEdge
  .slice()
  .reverse()
  .map((point) => `L ${point.endX.toFixed(2)} ${point.endY.toFixed(2)}`)
  .join(" ")} Z`;

const crosshatching = Array.from({ length: 13 }, (_, index) => {
  const t = 0.28 + index * 0.035;
  const point = getSpinePoint(t);
  const side = index % 2 === 0 ? -1 : 1;
  const fullness = Math.sin(Math.PI * t) * (78 - 14 * t);

  return [0.28, 0.43, 0.58].map((fraction) => {
    const x = point.x + point.nx * side * fullness * fraction;
    const y = point.y + point.ny * side * fullness * fraction;
    const dx = point.tx * 3.2 - point.nx * side * 2.4;
    const dy = point.ty * 3.2 - point.ny * side * 2.4;
    return `M ${(x - dx / 2).toFixed(2)} ${(y - dy / 2).toFixed(2)} l ${dx.toFixed(2)} ${dy.toFixed(2)}`;
  }).join(" ");
}).join(" ");

export function FeatherIllustration() {
  return (
    <svg
      className={styles.feather}
      viewBox="0 0 400 500"
      role="img"
      aria-labelledby="feather-title feather-description"
      fill="none"
    >
      <title id="feather-title">An engraved feather</title>
      <desc id="feather-description">
        A botanical feather study with individually etched barbs, fine barbules, and crosshatching.
      </desc>

      <path d={vaneShape} fill="currentColor" opacity="0.035" />
      <g className={styles.linework} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path className={styles.engraving} pathLength={1} strokeWidth="0.8" opacity="0.55" d={edgePath(leftEdge)} />
        <path className={styles.engraving} pathLength={1} strokeWidth="0.8" opacity="0.55" d={edgePath(rightEdge)} />
        <path className={styles.engraving} pathLength={1} strokeWidth="1.05" d="M 82 438 C 142 375 215 160 326 48" />
        <path className={styles.engraving} pathLength={1} strokeWidth="0.42" opacity="0.72" d="M 88 440 C 151 376 222 164 331 54" />
        {barbs.map((barb) => (
          <g key={barb.id}>
            <path className={styles.engraving} pathLength={1} strokeWidth="0.56" d={barb.main} />
            <path className={styles.engraving} pathLength={1} strokeWidth="0.31" opacity="0.78" d={barb.detail} />
          </g>
        ))}
        <path className={styles.engraving} pathLength={1} strokeWidth="0.3" opacity="0.72" d={crosshatching} />
        <path className={styles.engraving} pathLength={1} strokeWidth="0.74" d="M 82 438 C 75 448 67 457 57 466" />
        <path className={styles.engraving} pathLength={1} strokeWidth="0.46" opacity="0.7" d="M 82 438 C 90 449 98 459 108 466" />
      </g>
    </svg>
  );
}
