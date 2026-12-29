import { useTranslation } from "react-i18next";

/**
 * Taxa the app can browse, sent as the iNaturalist `iconic_taxa[]` query param.
 *
 * To add one: append its iNaturalist iconic taxon name here, then add the matching
 * label in useTaxaLabels below. TypeScript will flag the missing label until you do.
 */
export const TAXA = [
  "Aves",
  "Plantae",
  "Amphibia",
  "Fungi",
  "Mammalia",
  "Mollusca",
  "Insecta",
  "Arachnida",
] as const;

export type Taxa = (typeof TAXA)[number];

/**
 * Stands in for the taxa at locations with a species list of the user's own, which can
 * mix groups and so is never narrowed to one. Being a scope of its own is also what
 * keeps their caches and exclusions apart from the ones made while browsing a taxa.
 */
export const CUSTOM_SPECIES_LIST = "custom";

export type TaxaScope = Taxa | typeof CUSTOM_SPECIES_LIST;

export const DEFAULT_TAXA: Taxa = "Aves";

export const isTaxa = (value: unknown): value is Taxa =>
  typeof value === "string" && (TAXA as readonly string[]).includes(value);

/**
 * Display labels for each taxa. The t() calls are written out literally because
 * i18next-parser only extracts static keys and runs with keepRemoved: false, so
 * dynamically built keys would be stripped from the locale files.
 */
export const useTaxaLabels = (): Record<Taxa, string> => {
  const { t } = useTranslation();

  return {
    Aves: t("taxaAves"),
    Plantae: t("taxaPlantae"),
    Amphibia: t("taxaAmphibia"),
    Fungi: t("taxaFungi"),
    Mammalia: t("taxaMammalia"),
    Mollusca: t("taxaMollusca"),
    Insecta: t("taxaInsecta"),
    Arachnida: t("taxaArachnida"),
  };
};
