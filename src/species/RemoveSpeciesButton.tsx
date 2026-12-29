import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";

import {
  DESTRUCTIVE_BUTTON_BACKGROUND,
  OVERLAY_BUTTON_BACKGROUND,
} from "@/components/overlayButton";

/** Takes a species off a custom list. Confirmed, since undoing it takes the species' id. */
const RemoveSpeciesButton = ({
  speciesName,
  onRemove,
}: {
  speciesName: string;
  onRemove: () => void;
}) => {
  const { t } = useTranslation();
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <>
      <IconButton
        size="small"
        aria-label={t("removeFromList")}
        onClick={() => setIsConfirming(true)}
        sx={{
          color: "common.white",
          backgroundColor: OVERLAY_BUTTON_BACKGROUND,
          "&:hover": { backgroundColor: DESTRUCTIVE_BUTTON_BACKGROUND },
        }}
      >
        <DeleteIcon fontSize="small" />
      </IconButton>

      <Dialog open={isConfirming} onClose={() => setIsConfirming(false)}>
        <DialogTitle>
          {t("removeSpeciesTitle", { name: speciesName })}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>{t("removeSpeciesExplanation")}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsConfirming(false)}>{t("cancel")}</Button>
          <Button
            color="error"
            autoFocus
            onClick={() => {
              setIsConfirming(false);
              onRemove();
            }}
          >
            {t("removeFromList")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default RemoveSpeciesButton;
