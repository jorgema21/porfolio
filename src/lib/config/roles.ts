import type { RoleType } from "#lib/types/project.types.js";

type RoleConfig = {
  readonly icon: "graphics" | "writing" | "development" | "data";
  readonly label: {
    readonly es: string;
    readonly en: string;
  };
};

export const ROLE_MAP = {
  graficos: {
    icon: "graphics",
    label: { es: "Gráficos", en: "Graphics" },
  },
  texto: {
    icon: "writing",
    label: { es: "Texto", en: "Writing" },
  },
  desarrollo: {
    icon: "development",
    label: { es: "Desarrollo", en: "Development" },
  },
  datos: {
    icon: "data",
    label: { es: "Datos", en: "Data" },
  },
} as const satisfies Record<RoleType, RoleConfig>;
