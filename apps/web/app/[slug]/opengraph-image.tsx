import { ImageResponse } from "next/og";
import { getPublicNewsletter } from "@/lib/public-newsletters";

export const runtime = "edge";
export const alt = "A newsletter published on Penna";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface Props {
  params: Promise<{ slug: string }>;
}

const featherBarbs = Array.from({ length: 26 }, (_, index) => {
  const t = 0.08 + index * 0.032;
  const x = 70 + 230 * t;
  const y = 458 - 380 * t;
  const reach = Math.sin(Math.PI * t) * 84;
  return [-1, 1].map((side) => {
    const endX = x + side * reach * 0.84;
    const endY = y + side * reach * 0.54;
    return `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${(x + side * reach * 0.42).toFixed(1)} ${(y + side * reach * 0.42)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  });
}).flat();

export default async function OpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const newsletter = await getPublicNewsletter(slug);
  const name = newsletter?.name ?? slug;
  const description = newsletter?.description?.trim() || `A newsletter from ${name}.`;
  const titleSize = name.length > 42 ? 54 : name.length > 26 ? 64 : 76;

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
      <div style={{ display: "flex", position: "absolute", right: -20, top: 24, width: 420, height: 560, opacity: 0.3, transform: "rotate(8deg)" }}>
        <svg width="420" height="560" viewBox="0 0 400 500" fill="none">
          <path d="M70 458 C 126 396 202 170 300 78" stroke="#79684f" strokeWidth="1.2" />
          {featherBarbs.map((path, index) => (
            <path key={index} d={path} stroke="#79684f" strokeWidth="0.8" strokeLinecap="round" />
          ))}
        </svg>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 25, zIndex: 1 }}>
        <div style={{ color: "#79684f", fontSize: 16, fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase" }}>
          A newsletter on Penna
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 820 }}>
          <h1 style={{ margin: 0, fontSize: titleSize, fontWeight: 600, letterSpacing: "-0.055em", lineHeight: 1.04 }}>
            {name}
          </h1>
          <p style={{ margin: 0, maxWidth: 730, fontSize: 25, lineHeight: 1.42, color: "#68675e" }}>
            {description}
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
