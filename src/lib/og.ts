import type { Metadata } from "next";

import type { BrandPaletteId } from "@/config/brand-palettes.config";
import { brandPalettes } from "@/config/brand-palettes.config";
import { siteConfig } from "@/config/site.config";

import { routing } from "@/i18n/routing";

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Pre-rendered landing cards are 2:1 (X large card and GitHub social preview). */
export const LANDING_OG_SIZE = { width: 1280, height: 640 } as const;

export type OgTheme = {
  /** Radial gradient stops, light to dark. */
  gradient: readonly [string, string, string];
  ink: string;
  muted: string;
  /** Which mono lockup reads on the gradient. */
  mark: "white" | "black";
};

const LIGHT_INK = { ink: "#ffffff", muted: "rgba(255,255,255,0.85)", mark: "white" } as const;

/**
 * Card backgrounds per product. The 3D landing cards (private omergulcicek/skills,
 * `brand-designer/renderers/objects/render-og.mjs`) use the same stops: change both together.
 */
const OG_THEMES: Record<BrandPaletteId | "virastack", OgTheme> = {
  virastack: { gradient: ["#1fd6c0", "#00a08d", "#007a6d"], ...LIGHT_INK },
  academy: { gradient: ["#27b4ff", "#0084d1", "#0068ad"], ...LIGHT_INK },
  start: { gradient: ["#16c763", "#009a46", "#007a36"], ...LIGHT_INK },
  ai: { gradient: ["#ea4dff", "#c112d8", "#8f00a6"], ...LIGHT_INK },
  mask: { gradient: ["#7a6dff", "#4f39f6", "#3a22d4"], ...LIGHT_INK },
  password: { gradient: ["#7a6dff", "#4f39f6", "#3a22d4"], ...LIGHT_INK },
  address: { gradient: ["#7a6dff", "#4f39f6", "#3a22d4"], ...LIGHT_INK },
  // White text fails contrast on amber, so Guide uses dark ink.
  guide: {
    gradient: ["#ffd65c", "#ffb900", "#e89a00"],
    ink: "#1f1600",
    muted: "rgba(31,22,0,0.8)",
    mark: "black",
  },
};

export type OgImageParams = {
  /** Page / product headline shown large (e.g. "Start", "About"). */
  title?: string;
  description?: string;
  /** Background colour + product name in the lockup. */
  product?: BrandPaletteId;
  /** Footer path after virastack.com, without the locale prefix (e.g. "/start"). */
  path?: string;
  /** Page locale; a non-default locale prefixes the footer path (e.g. "/tr/start"). */
  locale?: string;
};

function localizedPath(path: string | undefined, locale: string | undefined): string | undefined {
  if (!locale || locale === routing.defaultLocale) return path;
  return `/${locale}${path ?? ""}`;
}

function findPalette(product?: string | null) {
  return product ? brandPalettes.find((item) => item.id === product) : undefined;
}

/** Card theme for a product id from the query string; unknown ids get the ViraStack teal. */
export function getOgTheme(product?: string | null): OgTheme {
  const palette = findPalette(product);
  return palette ? OG_THEMES[palette.id] : OG_THEMES.virastack;
}

export function getOgProductName(product?: string | null): string | null {
  return findPalette(product)?.productName ?? null;
}

/** Relative OG image URL resolved via `metadataBase`. */
export function buildOgImagePath(params: OgImageParams = {}): string {
  const search = new URLSearchParams();

  if (params.title) search.set("title", params.title);
  if (params.description) search.set("description", params.description);
  if (params.product) search.set("product", params.product);
  const path = localizedPath(params.path, params.locale);
  if (path) search.set("path", path);

  const query = search.toString();
  return query ? `/og?${query}` : "/og";
}

export function buildOgImages(
  params: OgImageParams = {},
  alt = siteConfig.name,
): NonNullable<NonNullable<Metadata["openGraph"]>["images"]> {
  return [
    {
      url: buildOgImagePath(params),
      width: OG_SIZE.width,
      height: OG_SIZE.height,
      alt,
    },
  ];
}

/** Open Graph + Twitter image fields for page metadata. `locale` is required so Turkish cards show "/tr". */
export function buildOgImageMetadata(
  params: OgImageParams & { locale: string },
): Pick<Metadata, "openGraph" | "twitter"> {
  const images = buildOgImages(params);
  const twitterImage = buildOgImagePath(params);

  return {
    openGraph: { images },
    twitter: { images: [twitterImage] },
  };
}

/** Pages that ship a pre-rendered card in `public/og-images/<locale>/<id>.png` (source: private omergulcicek/skills, `brand-designer/renderers/objects/render-og.mjs`, output in `out/og`). */
export type OgLandingId =
  "home" | "academy" | "start" | "ai" | "mask" | "password" | "address" | "guide";

/** Open Graph + Twitter image fields for a landing page, from the pre-rendered 3D product-colour card. */
export function buildLandingOgImageMetadata(
  locale: string,
  id: OgLandingId,
  alt = siteConfig.name,
): Pick<Metadata, "openGraph" | "twitter"> {
  const url = `/og-images/${locale}/${id}.png`;

  return {
    openGraph: { images: [{ url, ...LANDING_OG_SIZE, alt }] },
    twitter: { images: [{ url, alt }] },
  };
}
