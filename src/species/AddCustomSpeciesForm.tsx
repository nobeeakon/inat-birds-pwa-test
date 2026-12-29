import { useState } from "react";
import { Alert, Box, Button, Stack, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
import { useTranslation } from "react-i18next";

import BatchAddSpeciesDialog from "@/species/BatchAddSpeciesDialog";
import { useAddCustomSpecies } from "@/species/useAddCustomSpecies";
import type { LocationInformation } from "@/types";

const AddCustomSpeciesForm = ({
  location,
}: {
  location: LocationInformation;
}) => {
  const { t } = useTranslation();
  const [isBatchDialogOpen, setIsBatchDialogOpen] = useState(false);
  const { input, setInput, isAdding, canSubmit, feedback, addSpecies } =
    useAddCustomSpecies(location);

  return (
    <Box sx={{ mb: 2 }}>
      <Stack
        component="form"
        direction="row"
        spacing={1}
        sx={{ alignItems: "flex-start" }}
        onSubmit={(event) => {
          event.preventDefault();
          addSpecies();
        }}
      >
        {/* Multiline because a single line field drops the line breaks of a pasted
            list, which would run its ids together */}
        <TextField
          label={t("customSpeciesInput")}
          size="small"
          fullWidth
          multiline
          maxRows={4}
          value={input}
          disabled={isAdding}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              addSpecies();
            }
          }}
        />
        <Button
          type="submit"
          variant="contained"
          startIcon={<AddIcon />}
          loading={isAdding}
          disabled={!canSubmit}
          sx={{ flexShrink: 0, height: 40 }}
        >
          {t("add")}
        </Button>
      </Stack>
      {feedback && (
        <Alert
          severity={feedback.severity}
          sx={{ mt: 1, overflowWrap: "anywhere" }}
        >
          {feedback.message}
        </Alert>
      )}
      <Button
        size="small"
        startIcon={<PlaylistAddIcon />}
        onClick={() => setIsBatchDialogOpen(true)}
        sx={{ mt: 0.5 }}
      >
        {t("addSpeciesBatch")}
      </Button>

      <BatchAddSpeciesDialog
        isOpen={isBatchDialogOpen}
        location={location}
        onClose={() => setIsBatchDialogOpen(false)}
      />
    </Box>
  );
};

export default AddCustomSpeciesForm;
