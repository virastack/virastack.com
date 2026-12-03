import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

import { siteConfig } from "@/config/site.config";

import { getOgProductName, getOgTheme, OG_SIZE } from "@/lib/og";

export const runtime = "nodejs";

const MAX_TITLE = 90;
const MAX_DESCRIPTION = 150;

/** The ViraStack V, from public/brand/virastack-mono-white.svg (viewBox 12 12 96 96). */
const V_PATHS = ["M98 34L77.47 20L47 98L73 98Z", "M22 34L42.53 20L73 98L47 98Z"];

function truncate(value: string, max: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

/** Shorter titles get a bigger size so a one-word page still fills the card. */
function titleSize(title: string): number {
  if (title.length <= 24) return 80;
  if (title.length <= 44) return 66;
  return 54;
}

async function loadFonts() {
  const fontsDir = join(process.cwd(), "src/assets/fonts");
  const [regular, medium, sora] = await Promise.all([
    readFile(join(fontsDir, "Inter-Regular.ttf")),
    readFile(join(fontsDir, "Inter-Medium.ttf")),
    // Static 700 instance of Sora (latin + latin-ext): ImageResponse cannot read woff2 or variable fonts.
    readFile(join(fontsDir, "Sora-Bold.ttf")),
  ]);
  return [
    { name: "Inter", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Sora", data: sora, weight: 700 as const, style: "normal" as const },
  ];
}

async function loadMarkDataUrl(mark: "white" | "black"): Promise<string> {
  const file = await readFile(join(process.cwd(), `public/brand/virastack-mono-${mark}.png`));
  return `data:image/png;base64,${file.toString("base64")}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const product = searchParams.get("product");
  const productName = getOgProductName(product);
  const theme = getOgTheme(product);
  const rawTitle = searchParams.get("title")?.trim() || productName || siteConfig.name;
  const title = truncate(rawTitle, MAX_TITLE);
  const description = truncate(
    searchParams.get("description")?.trim() || siteConfig.description,
    MAX_DESCRIPTION,
  );
  const path = searchParams.get("path")?.trim() || "";
  const footerUrl = `virastack.com${path.startsWith("/") || path === "" ? path : `/${path}`}`;
  const [g1, g2, g3] = theme.gradient;

  const [fonts, markSrc] = await Promise.all([loadFonts(), loadMarkDataUrl(theme.mark)]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundImage: `radial-gradient(circle at 72% 30%, ${g1} 0%, ${g2} 50%, ${g3} 100%)`,
        color: theme.ink,
        fontFamily: "Inter",
      }}
    >
      <svg
        width={430}
        height={430}
        viewBox="12 12 96 96"
        style={{ position: "absolute", right: -40, bottom: -70, opacity: 0.12 }}
      >
        {V_PATHS.map((d) => (
          <path
            key={d}
            d={d}
            fill={theme.ink}
            stroke={theme.ink}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        ))}
      </svg>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "58px 64px 52px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse requires raw img */}
          <img src={markSrc} width={185} height={40} alt="" />
          {productName ? (
            <div
              style={{
                marginLeft: 8,
                fontFamily: "Sora",
                fontSize: 27,
                fontWeight: 700,
                lineHeight: 1,
              }}
            >
              {productName}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: "Sora",
              fontSize: titleSize(title),
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.04em",
              maxWidth: 900,
            }}
          >
            {title}
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 26,
              fontWeight: 400,
              lineHeight: 1.4,
              color: theme.muted,
              maxWidth: 820,
            }}
          >
            {description}
          </div>
        </div>

        <div style={{ display: "flex", fontFamily: "Sora", fontSize: 22, fontWeight: 700 }}>
          {footerUrl}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts,
      headers: {
        "Cache-Control": "public, immutable, no-transform, max-age=3600",
        // Vercel's CDN caches a function response only with `s-maxage` or this header; without it
        // every share preview re-rendered the image. The query string is part of the cache key.
        "Vercel-CDN-Cache-Control": "public, max-age=31536000, immutable",
      },
    },
  );
}
