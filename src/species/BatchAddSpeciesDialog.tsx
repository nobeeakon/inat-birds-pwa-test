import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useTranslation } from "react-i18next";

import { useAddCustomSpecies } from "@/species/useAddCustomSpecies";
import type { LocationInformation } from "@/types";

const BatchAddSpeciesDialog = ({
  isOpen,
  location,
  onClose,
}: {
  isOpen: boolean;
  location: LocationInformation;
  onClose: () => void;
}) => {
  const { t } = useTranslation();
  const { input, setInput, isAdding, canSubmit, feedback, addSpecies } =
    useAddCustomSpecies(location);

  // Stays open when something was rejected, which is only reported in here
  const handleAdd = async () => {
    if (await addSpecies()) onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={isAdding ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="batch-add-species-title"
    >
      <DialogTitle id="batch-add-species-title">
        {t("addSpeciesBatch")}
      </DialogTitle>
      <DialogContent>
        <TextField
          label={t("customSpeciesBatchInput")}
          helperText={t("customSpeciesBatchHint")}
          placeholder={
            "850859\nhttps://www.inaturalist.org/taxa/9083-Cardinalis-cardinalis"
          }
          fullWidth
          multiline
          minRows={8}
          maxRows={14}
          autoFocus
          value={input}
          disabled={isAdding}
          onChange={(event) => setInput(event.target.value)}
          // Room for the floating label, which the dialog content would clip
          sx={{ mt: 1 }}
        />
        {feedback && (
          <Alert
            severity={feedback.severity}
            sx={{ mt: 1, overflowWrap: "anywhere" }}
          >
            {feedback.message}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isAdding}>
          {t("cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleAdd}
          loading={isAdding}
          disabled={!canSubmit}
        >
          {t("add")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BatchAddSpeciesDialog;
