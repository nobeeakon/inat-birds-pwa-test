import { useState } from "react";
import { useTranslation } from "react-i18next";

import { getFetchErrorKind } from "@/fetchData";
import { useLocationsContext } from "@/LocationsContext";
import { useIsOffline } from "@/onlineStatus";
import { fetchAndCacheSpecies } from "@/species/customSpecies";
import { parseTaxonIds } from "@/species/parseTaxonIds";
import type { LocationInformation } from "@/types";

type Feedback = { severity: "error" | "info"; message: string };

/** The text a user adds species with, and adding them to the location's list. */
export const useAddCustomSpecies = (location: LocationInformation) => {
  const { t } = useTranslation();
  const { updateSavedLocation } = useLocationsContext();
  const isOffline = useIsOffline();
  const [input, setInput] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const canSubmit = !isAdding && !isOffline && input.trim() !== "";

  /** Resolves to whether everything was added, leaving nothing to tell the user. */
  const addSpecies = async (): Promise<boolean> => {
    if (!canSubmit) {
      return false;
    }

    const { taxonIds, invalidEntries } = parseTaxonIds(input);
    const listedTaxonIds = new Set(location.customTaxonIds);
    const newTaxonIds = taxonIds.filter(
      (taxonId) => !listedTaxonIds.has(taxonId)
    );

    setFeedback(null);
    setIsAdding(true);

    try {
      const foundSpecies =
        newTaxonIds.length > 0
          ? await fetchAndCacheSpecies(newTaxonIds, location)
          : [];
      const foundTaxonIds = new Set(foundSpecies.map((item) => item.taxon.id));

      // In the order they were typed, which is not the one the API answers in
      const addedTaxonIds = newTaxonIds.filter((taxonId) =>
        foundTaxonIds.has(taxonId)
      );

      if (addedTaxonIds.length > 0) {
        updateSavedLocation(location.id, (savedLocation) => ({
          ...savedLocation,
          customTaxonIds: Array.from(
            new Set([...(savedLocation.customTaxonIds ?? []), ...addedTaxonIds])
          ),
        }));
      }

      // What could not be added stays in the field to be corrected
      const rejectedEntries = [
        ...invalidEntries,
        ...newTaxonIds
          .filter((taxonId) => !foundTaxonIds.has(taxonId))
          .map(String),
      ];
      setInput(rejectedEntries.join("\n"));

      if (rejectedEntries.length > 0) {
        setFeedback({
          severity: "error",
          message: t("customSpeciesRejected", {
            entries: rejectedEntries.join(", "),
          }),
        });
        return false;
      }

      if (newTaxonIds.length === 0) {
        setFeedback({
          severity: "info",
          message: t("customSpeciesAlreadyListed"),
        });
        return false;
      }

      return true;
    } catch (error) {
      console.error("Could not add the species:", error);
      setFeedback({
        severity: "error",
        message:
          getFetchErrorKind(error) === "rateLimit"
            ? t("fetchErrorRateLimitBody")
            : t("fetchErrorBody"),
      });
      return false;
    } finally {
      setIsAdding(false);
    }
  };

  return { input, setInput, isAdding, canSubmit, feedback, addSpecies };
};
