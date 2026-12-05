import type { AtlasPlace } from "#lib/types/travel-atlas.types.js";
import type { AtlasIndex } from "./index.js";

const countryColors: Readonly<Partial<Record<string, string>>> = {
  ESP: "#C62828",
  FRA: "#1756B8",
  ITA: "#13824B",
  DEU: "#946200",
  CHE: "#8C244C",
  CZE: "#7541A6",
  POL: "#C23879",
  EST: "#147A78",
  FIN: "#087F99",
  AUT: "#28658C",
  HUN: "#397047",
  DNK: "#98374A",
  NOR: "#344C73",
};

const tones = [
  0, 0.68, -0.52, 0.33, -0.27, 0.51, -0.4, 0.16, 0.74, -0.62, 0.43, -0.14, 0.24,
  -0.34, 0.59, -0.46, 0.08, -0.07, 0.38, -0.2, 0.56, -0.57, 0.63, 0.28,
] as const;

function hashId(id: string): number {
  let hash = 2166136261;
  for (const character of id) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function rgb(color: string): [number, number, number] {
  return [1, 3, 5].map((offset) =>
    Number.parseInt(color.slice(offset, offset + 2), 16),
  ) as [number, number, number];
}

function hex(channels: readonly number[]): string {
  return `#${channels.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function mix(base: string, tone: number): string {
  const target = tone < 0 ? 0 : 255;
  return hex(
    rgb(base).map((channel) => channel + (target - channel) * Math.abs(tone)),
  );
}

function fallbackColor(id: string, attempt: number): string {
  const hue = (((hashId(id) % 360) + attempt * 137) % 360) / 60;
  const chroma = 0.48;
  const x = chroma * (1 - Math.abs((hue % 2) - 1));
  const m = 0.36 - chroma / 2;
  const channels =
    hue < 1
      ? [chroma, x, 0]
      : hue < 2
        ? [x, chroma, 0]
        : hue < 3
          ? [0, chroma, x]
          : hue < 4
            ? [0, x, chroma]
            : hue < 5
              ? [x, 0, chroma]
              : [chroma, 0, x];
  return hex(channels.map((channel) => (channel + m) * 255));
}

function compareIds(a: AtlasPlace, b: AtlasPlace): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function nationalColor(index: AtlasIndex, country: AtlasPlace): string {
  const key = country.boundaryId ?? country.id;
  const known = countryColors[key];
  if (known) return known;

  const used = new Set(Object.values(countryColors));
  const roots = [...(index.children.get(null) ?? [])]
    .filter((root) => !countryColors[root.boundaryId ?? root.id])
    .sort(compareIds);

  for (const root of roots) {
    const rootKey = root.boundaryId ?? root.id;
    let color = fallbackColor(rootKey, 0);
    for (let attempt = 1; used.has(color) && attempt < 360; attempt++) {
      color = fallbackColor(rootKey, attempt);
    }
    if (root.id === country.id) return color;
    used.add(color);
  }
  return fallbackColor(key, 0);
}

export function getAtlasPlaceColor(
  index: AtlasIndex,
  place: AtlasPlace,
): string {
  let country: AtlasPlace | undefined = place;
  while (country && country.parentId !== null) {
    country = index.places.get(country.parentId);
  }
  if (!country) return "var(--color-travel)";

  const base = nationalColor(index, country);
  if (place.type === "country") return base;

  const siblings = [...(index.children.get(place.parentId) ?? [])].sort(
    (a, b) => hashId(a.id) - hashId(b.id) || compareIds(a, b),
  );
  const palette = [...new Set(tones.map((tone) => mix(base, tone)))];
  const position = siblings.findIndex((sibling) => sibling.id === place.id);
  return palette[(position < 0 ? hashId(place.id) : position) % palette.length];
}

export function getAtlasLabelColor(background: string): "#000000" | "#FFFFFF" {
  if (!/^#[0-9a-f]{6}$/i.test(background)) return "#FFFFFF";
  const [r, g, b] = rgb(background).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05)
    ? "#000000"
    : "#FFFFFF";
}
