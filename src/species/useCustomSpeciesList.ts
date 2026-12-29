import { useCallback, useEffect, useMemo, useState } from "react";

import { getFetchErrorKind, type FetchErrorKind } from "@/fetchData";
import { useIsOffline } from "@/onlineStatus";
import {
  fetchSpeciesByIds,
  getCustomListCacheKey,
} from "@/species/customSpecies";
import {
  readCachedSpeciesList,
  writeCachedSpeciesList,
} from "@/species/speciesListCache";
import type { SpeciesData } from "@/species/useFetchSpecies";
import type { LocationInformation } from "@/types";
import { notNullish } from "@/utils";

type CustomSpeciesState = {
  /** Which location the species below were read for. */
  requestKey: string;
  loading: boolean;
  /** Can hold species since removed from the list; null until something is known. */
  knownSpecies: SpeciesData[] | null;
  error: FetchErrorKind | null;
};

const createInitialState = (requestKey: string): CustomSpeciesState => ({
  requestKey,
  loading: true,
  knownSpecies: null,
  error: null,
});

/**
 * The species list the user made for a location, in the order they added them.
 *
 * The location only stores the ids. The details come from the cache, and only the ones
 * missing from it are requested: normally none, since adding a species caches it.
 *
 * Idle at locations without a custom list, see @/species/useFetchSpecies.
 */
export const useCustomSpeciesList = ({
  id: locationId,
  lat,
  lng,
  usesCustomSpeciesList = false,
  customTaxonIds,
}: LocationInformation) => {
  const requestKey = `${locationId}-${lat}-${lng}`;
  // A string so that it can be an effect dependency
  const listedTaxonIds = (customTaxonIds ?? []).join(",");

  const [state, setState] = useState(() => createInitialState(requestKey));
  if (state.requestKey !== requestKey) {
    setState(createInitialState(requestKey));
  }

  const [retryToken, setRetryToken] = useState(0);
  const retry = useCallback(() => setRetryToken((token) => token + 1), []);

  const isOffline = useIsOffline();

  useEffect(() => {
    if (!usesCustomSpeciesList) {
      return;
    }

    let isStaleRequest = false;
    const abortController = new AbortController();

    const loadSpecies = async () => {
      const cacheKey = getCustomListCacheKey({ id: locationId, lat, lng });
      const cachedList = await readCachedSpeciesList(cacheKey);
      if (isStaleRequest) return;

      const cachedSpecies = cachedList?.species ?? null;
      const usableSpecies = cachedList?.matchesRequest
        ? cachedList.species
        : [];
      const usableTaxonIds = new Set(
        usableSpecies.map((item) => item.taxon.id)
      );
      const missingTaxonIds = listedTaxonIds
        .split(",")
        .filter(Boolean)
        .map(Number)
        .filter((taxonId) => !usableTaxonIds.has(taxonId));

      if (isOffline || missingTaxonIds.length === 0) {
        setState({
          requestKey,
          loading: false,
          // An empty list is known to be empty. Left null, it would count as not loaded
          // the moment its first species is added, taking the page down with it.
          knownSpecies:
            cachedSpecies ?? (missingTaxonIds.length === 0 ? [] : null),
          error: null,
        });
        return;
      }

      setState((previous) => ({
        requestKey,
        loading: true,
        knownSpecies:
          cachedSpecies ??
          (previous.requestKey === requestKey ? previous.knownSpecies : null),
        error: null,
      }));

      try {
        const fetchedSpecies = await fetchSpeciesByIds(
          missingTaxonIds,
          { lat, lng },
          abortController.signal
        );
        if (isStaleRequest) return;

        const species = [...usableSpecies, ...fetchedSpecies];
        await writeCachedSpeciesList(cacheKey, species, species.length);
        if (isStaleRequest) return;

        setState({
          requestKey,
          loading: false,
          knownSpecies: species,
          error: null,
        });
      } catch (error) {
        if (isStaleRequest) return;

        setState({
          requestKey,
          loading: false,
          knownSpecies: cachedSpecies,
          error: getFetchErrorKind(error),
        });
      }
    };

    loadSpecies();

    return () => {
      isStaleRequest = true;
      abortController.abort();
    };
  }, [
    usesCustomSpeciesList,
    requestKey,
    locationId,
    lat,
    lng,
    listedTaxonIds,
    isOffline,
    retryToken,
  ]);

  // Read off the ids on every change rather than waiting for the effect, so a removed
  // species leaves the page at once
  const { knownSpecies } = state;
  const species = useMemo(() => {
    if (listedTaxonIds === "") {
      return [];
    }
    if (knownSpecies === null) {
      return null;
    }

    const speciesByTaxonId = new Map(
      knownSpecies.map((item) => [item.taxon.id, item])
    );

    return listedTaxonIds
      .split(",")
      .map((taxonId) => speciesByTaxonId.get(Number(taxonId)))
      .filter(notNullish);
  }, [knownSpecies, listedTaxonIds]);

  return { species, loading: state.loading, error: state.error, retry };
};
