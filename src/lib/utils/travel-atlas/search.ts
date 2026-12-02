import type { Lang } from "#lib/types/project.types.js";
import type { AtlasPlace } from "#lib/types/travel-atlas.types.js";

import { getAtlasPath, type AtlasIndex } from "./index.js";
import { getAtlasNavigationLabel } from "./navigation.js";

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ł/g, "l")
    .replace(/ø/g, "o")
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .replace(/ß/g, "ss")
    .replace(/ð/g, "d")
    .replace(/þ/g, "th")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function getAtlasDestinationList(
  index: AtlasIndex,
  lang: Lang,
): AtlasPlace[] {
  return [...index.places.values()].sort(
    (a, b) =>
      a.name[lang].localeCompare(b.name[lang], lang) ||
      Number(b.type === "municipality") - Number(a.type === "municipality") ||
      a.id.localeCompare(b.id),
  );
}

export function getAtlasSearchPath(
  index: AtlasIndex,
  placeId: string,
  lang: Lang,
): string {
  return getAtlasPath(index, placeId)
    .slice(0, -1)
    .map((place) => getAtlasNavigationLabel(index, place, lang))
    .join(" · ");
}

export function searchAtlasDestinations(
  index: AtlasIndex,
  destinations: readonly AtlasPlace[],
  searchQuery: string,
  lang: Lang,
): AtlasPlace[] {
  const query = normalizeSearch(searchQuery);
  if (!query) return [];

  const otherLang = lang === "es" ? "en" : "es";
  const tokens = query.split(" ");

  return destinations
    .map((place) => {
      const name = normalizeSearch(place.name[lang]);
      const otherName = normalizeSearch(place.name[otherLang]);
      const ancestors = getAtlasPath(index, place.id).slice(0, -1);
      const geographicPath = ancestors
        .map((ancestor) => normalizeSearch(ancestor.name[lang]))
        .join(" ");
      const otherPath = ancestors
        .map((ancestor) => normalizeSearch(ancestor.name[otherLang]))
        .join(" ");
      const searchable = `${name} ${otherName} ${geographicPath} ${otherPath}`;
      const priority =
        name === query
          ? 6
          : otherName === query
            ? 5
            : name.startsWith(query)
              ? 4
              : otherName.startsWith(query)
                ? 3
                : name.includes(query)
                  ? 2
                  : otherName.includes(query)
                    ? 1
                    : geographicPath.includes(query) ||
                        otherPath.includes(query)
                      ? 0
                      : tokens.every((token) => searchable.includes(token))
                        ? -1
                        : null;
      return priority === null ? null : { place, priority };
    })
    .filter((result) => result !== null)
    .sort(
      (a, b) =>
        b.priority - a.priority ||
        Number(b.place.type === "municipality") -
          Number(a.place.type === "municipality") ||
        a.place.name[lang].localeCompare(b.place.name[lang], lang) ||
        a.place.id.localeCompare(b.place.id),
    )
    .slice(0, 8)
    .map(({ place }) => place);
}
