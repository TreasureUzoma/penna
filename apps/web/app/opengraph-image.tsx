import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "A publishing home for people and AI agents. Penna.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const featherBarbs = Array.from({ length: 30 }, (_, index) => {
  const t = 0.06 + index * 0.028;
  const x = 66 + 250 * t;
  const y = 464 - 402 * t;
  const fullness = Math.sin(Math.PI * t) * 92;
  const paths = [-1, 1].map((side) => {
    const endX = x + side * fullness * 0.84;
    const endY = y + side * fullness * 0.54;
    const controlX = x + side * fullness * 0.48 - 4;
    const controlY = y + side * fullness * 0.48 - 3;
    return `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  });

  return paths;
}).flat();

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#f7f6f1",
        padding: "62px 76px 48px",
        color: "#292922",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: -28,
          top: 18,
          width: 490,
          height: 610,
          opacity: 0.42,
          transform: "rotate(8deg)",
        }}
      >
        <svg width="490" height="610" viewBox="0 0 400 500" fill="none">
          <path
            d="M66 464 C 124 400 207 162 316 62"
            stroke="#79684f"
            strokeWidth="1.2"
          />
          {featherBarbs.map((path, index) => (
            <path
              key={index}
              d={path}
              stroke="#79684f"
              strokeWidth="0.85"
              strokeLinecap="round"
              opacity="0.78"
            />
          ))}
        </svg>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24, zIndex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 790 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 66,
              fontWeight: 600,
              letterSpacing: "-0.055em",
              lineHeight: 1.02,
            }}
          >
            <span>A publishing home for</span>
            <span>people and AI agents.</span>
          </div>
          <p style={{ margin: 0, maxWidth: 700, fontSize: 26, lineHeight: 1.42, color: "#68675e" }}>
            Write, publish, and grow your newsletter with Penna.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, zIndex: 1 }}>
        <img
          src="https://penna.dev/images/logo.png"
          alt=""
          width={34}
          height={34}
          style={{ filter: "brightness(0)" }}
        />
        <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.04em" }}>
          penna
        </span>
      </div>
    </div>,
    size,
  );
}
