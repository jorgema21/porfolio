import type { Lang } from "#lib/types/project.types.js";
import type { AtlasPlace } from "#lib/types/travel-atlas.types.js";
import {
  getAtlasCoverage,
  getAtlasCoverageForRoots,
  type AtlasCoverage,
  type AtlasFilter,
  type AtlasIndex,
} from "./index.js";
import {
  atlasGeographicGroups,
  getAtlasCountryGroup,
  getAtlasGroupCountries,
  type AtlasGeographicGroup,
} from "./geography.js";

export interface AtlasDestination {
  place: AtlasPlace;
  coverage: AtlasCoverage;
}

export interface AtlasNavigation {
  parent: AtlasPlace | null;
  destinations: AtlasDestination[];
}

export type AtlasNavigationEntry =
  | { kind: "place"; place: AtlasPlace; coverage: AtlasCoverage }
  | { kind: "group"; group: AtlasGeographicGroup; coverage: AtlasCoverage };

export function getAtlasNavigation(
  index: AtlasIndex,
  selectedId: string | null,
  filter: AtlasFilter,
  lang: Lang,
): AtlasNavigation {
  const selectedPlace =
    selectedId === null ? null : (index.places.get(selectedId) ?? null);
  const hasChildren =
    selectedPlace !== null &&
    (index.children.get(selectedPlace.id)?.length ?? 0) > 0;
  const parentId = selectedPlace
    ? hasChildren
      ? selectedPlace.id
      : selectedPlace.parentId
    : null;
  const parent =
    parentId === null ? null : (index.places.get(parentId) ?? null);
  const destinations = (index.children.get(parentId) ?? [])
    .map((place) => ({
      place,
      coverage: getAtlasCoverage(index, filter, place.id),
    }))
    .filter(({ coverage }) => coverage.placeCount > 0)
    .sort(
      (a, b) =>
        b.coverage.placeCount - a.coverage.placeCount ||
        a.place.name[lang].localeCompare(b.place.name[lang], lang),
    );
  return { parent, destinations };
}

export function getAtlasGeographicNavigation(
  index: AtlasIndex,
  group: AtlasGeographicGroup | null,
  filter: AtlasFilter,
  lang: Lang,
): AtlasNavigationEntry[] {
  const entries: AtlasNavigationEntry[] = [];
  if (!group) {
    for (const item of atlasGeographicGroups) {
      const countries = getAtlasGroupCountries(index, item);
      entries.push({
        kind: "group",
        group: item,
        coverage: getAtlasCoverageForRoots(
          index,
          filter,
          countries.map((country) => country.id),
        ),
      });
    }
  }
  const countries = group
    ? getAtlasGroupCountries(index, group)
    : (index.children.get(null) ?? []).filter(
        (country) => !getAtlasCountryGroup(country),
      );
  for (const place of countries) {
    entries.push({
      kind: "place",
      place,
      coverage: getAtlasCoverage(index, filter, place.id),
    });
  }
  const label = (entry: AtlasNavigationEntry): string =>
    entry.kind === "group" ? entry.group.name[lang] : entry.place.name[lang];
  return entries
    .filter((entry) => entry.coverage.placeCount > 0)
    .sort(
      (a, b) =>
        b.coverage.placeCount - a.coverage.placeCount ||
        label(a).localeCompare(label(b), lang),
    );
}

export function getAtlasNavigationLabel(
  index: AtlasIndex,
  place: AtlasPlace,
  lang: Lang,
): string {
  const name = place.name[lang];
  const parent = place.parentId ? index.places.get(place.parentId) : null;
  const homonym =
    parent?.name[lang] === name ||
    (index.children.get(place.id) ?? []).some(
      (child) => child.name[lang] === name,
    );
  if (!homonym) return name;
  const types =
    lang === "es"
      ? {
          country: "país",
          region: "región",
          province: "provincia",
          municipality: "municipio",
        }
      : {
          country: "country",
          region: "region",
          province: "province",
          municipality: "municipality",
        };
  return `${name} (${types[place.type]})`;
}
