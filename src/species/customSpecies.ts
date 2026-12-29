import { fetchData } from "@/fetchData";
import { resolveCountryPlaceId } from "@/placeLookup";
import {
  readCachedSpeciesList,
  writeCachedSpeciesList,
  type SpeciesListCacheKey,
} from "@/species/speciesListCache";
import type { SpeciesData } from "@/species/useFetchSpecies";
import { CUSTOM_SPECIES_LIST } from "@/taxa";
import type { LocationInformation } from "@/types";
import { getTaxaUrl, MAX_TAXA_PER_REQUEST } from "@/utils";

type TaxaResponse = {
  results: (SpeciesData["taxon"] & { rank_level: number })[];
};

/** iNaturalist's level for a species. Subspecies and the like sit below it. */
const SPECIES_RANK_LEVEL = 10;

type CustomListLocation = Pick<LocationInformation, "id" | "lat" | "lng">;

/** The radius is left at zero: the species of a custom list do not depend on it. */
export const getCustomListCacheKey = ({
  id,
  lat,
  lng,
}: CustomListLocation): SpeciesListCacheKey => ({
  locationId: id,
  taxa: CUSTOM_SPECIES_LIST,
  lat,
  lng,
  radius: 0,
});

/** Leaves out the ids iNaturalist does not know and the ones above species rank. */
export const fetchSpeciesByIds = async (
  taxonIds: number[],
  { lat, lng }: Pick<CustomListLocation, "lat" | "lng">,
  abortSignal?: AbortSignal
): Promise<SpeciesData[]> => {
  const species: SpeciesData[] = [];

  // Before the first URL is built, so the names come back as the country has them
  await resolveCountryPlaceId({ lat, lng });

  for (
    let position = 0;
    position < taxonIds.length;
    position += MAX_TAXA_PER_REQUEST
  ) {
    const { results } = await fetchData<TaxaResponse>(
      getTaxaUrl({
        taxonIds: taxonIds.slice(position, position + MAX_TAXA_PER_REQUEST),
        lat,
        lng,
      }),
      abortSignal
    );

    species.push(
      ...results
        .filter((taxon) => taxon.rank_level <= SPECIES_RANK_LEVEL)
        .map((taxon) => ({ taxon }))
    );
  }

  return species;
};

/**
 * Looks up species about to be added to a location's list and caches their details, so
 * that showing them afterwards costs no second request.
 */
export const fetchAndCacheSpecies = async (
  taxonIds: number[],
  location: CustomListLocation
): Promise<SpeciesData[]> => {
  const fetchedSpecies = await fetchSpeciesByIds(taxonIds, location);

  const cacheKey = getCustomListCacheKey(location);
  const cachedList = await readCachedSpeciesList(cacheKey);
  const fetchedTaxonIds = new Set(fetchedSpecies.map((item) => item.taxon.id));
  const keptSpecies = (
    cachedList?.matchesRequest ? cachedList.species : []
  ).filter((item) => !fetchedTaxonIds.has(item.taxon.id));

  const species = [...keptSpecies, ...fetchedSpecies];
  await writeCachedSpeciesList(cacheKey, species, species.length);

  return fetchedSpecies;
};
