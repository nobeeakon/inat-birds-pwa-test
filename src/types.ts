export type LocationInformation = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number;
  /** Shows the species in customTaxonIds instead of the ones iNaturalist has nearby. */
  usesCustomSpeciesList?: boolean;
  /** Kept while the option is off, so that turning it back on restores the list. */
  customTaxonIds?: number[];
};
