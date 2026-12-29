const TAXON_ID_PATTERN = /^\d+$/;

/**
 * The host is not checked: iNaturalist has a site per country, several on domains of
 * their own, and the id is only ever looked up on the API.
 */
const TAXON_URL_PATTERN = /\/taxa\/(\d+)(?:[-/?#]|$)/;

const parseTaxonId = (entry: string): number | null => {
  const digits = TAXON_ID_PATTERN.test(entry)
    ? entry
    : TAXON_URL_PATTERN.exec(entry)?.[1];
  const taxonId = Number(digits);

  return Number.isSafeInteger(taxonId) && taxonId > 0 ? taxonId : null;
};

/** Reads taxon ids and iNaturalist taxon URLs separated by spaces, commas or lines. */
export const parseTaxonIds = (
  input: string
): { taxonIds: number[]; invalidEntries: string[] } => {
  const taxonIds = new Set<number>();
  const invalidEntries: string[] = [];

  for (const entry of input.split(/[\s,;]+/).filter(Boolean)) {
    const taxonId = parseTaxonId(entry);

    if (taxonId === null) {
      invalidEntries.push(entry);
    } else {
      taxonIds.add(taxonId);
    }
  }

  return { taxonIds: Array.from(taxonIds), invalidEntries };
};
