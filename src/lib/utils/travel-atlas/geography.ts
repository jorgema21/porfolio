import type { AtlasPlace } from "#lib/types/travel-atlas.types.js";
import type { TranslatedText } from "#lib/types/project.types.js";
import type { AtlasIndex } from "./index.js";

export interface AtlasGeographicGroup {
  id: string;
  name: TranslatedText;
  color: string;
  countries: readonly string[];
}

export const atlasGeographicGroups: readonly AtlasGeographicGroup[] = [
  {
    id: "geo:central-europe",
    name: { es: "Centroeuropa", en: "Central Europe" },
    color: "#94651D",
    countries: ["DEU", "POL", "AUT", "CZE", "HUN", "CHE", "SVK", "LIE", "SVN"],
  },
  {
    id: "geo:western-europe",
    name: { es: "Europa occidental", en: "Western Europe" },
    color: "#235DAD",
    countries: ["FRA", "BEL", "NLD", "LUX", "GBR", "IRL", "MCO"],
  },
  {
    id: "geo:southern-europe",
    name: { es: "Europa del sur", en: "Southern Europe" },
    color: "#AE343D",
    countries: [
      "ESP",
      "PRT",
      "ITA",
      "GRC",
      "AND",
      "SMR",
      "VAT",
      "MLT",
      "HRV",
      "BIH",
      "SRB",
      "MNE",
      "MKD",
      "ALB",
      "KOS",
    ],
  },
  {
    id: "geo:northern-europe",
    name: { es: "Norte de Europa", en: "Northern Europe" },
    color: "#167872",
    countries: ["DNK", "NOR", "SWE", "FIN", "ISL", "EST", "LVA", "LTU"],
  },
  {
    id: "geo:eastern-europe",
    name: { es: "Europa oriental", en: "Eastern Europe" },
    color: "#7541A6",
    countries: ["UKR", "BLR", "MDA", "ROU", "BGR", "RUS"],
  },
];

const byCountry = new Map<string, AtlasGeographicGroup>();
for (const group of atlasGeographicGroups) {
  for (const code of group.countries) {
    if (byCountry.has(code))
      throw new Error(`Atlas: país duplicado en agrupaciones: ${code}.`);
    byCountry.set(code, group);
  }
}

export function getAtlasGroup(id: string | null): AtlasGeographicGroup | null {
  return atlasGeographicGroups.find((group) => group.id === id) ?? null;
}

export function getAtlasCountryGroup(
  country: AtlasPlace | null | undefined,
): AtlasGeographicGroup | null {
  return country?.boundaryId
    ? (byCountry.get(country.boundaryId) ?? null)
    : null;
}

export function getAtlasGroupCountries(
  index: AtlasIndex,
  group: AtlasGeographicGroup,
): AtlasPlace[] {
  return (index.children.get(null) ?? []).filter(
    (country) => getAtlasCountryGroup(country)?.id === group.id,
  );
}
