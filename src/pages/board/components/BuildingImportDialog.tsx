import {
  BUILDING_IMPORT_COPY as COPY,
  BUILDING_IMPORT_TEMPLATE_FILENAME,
} from "../../../constants/building-import.constant";

import type { FC } from "react";
import { useRef, useState } from "react";
import { Box, ButtonBase } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import Button from "../../../components/Button/Button";
import { QUERY_ROOTS } from "../../../constants/query-key.constant";
import InlineError from "../../../components/InlineError/InlineError";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { FileDownloadManager } from "../../../managers/file-download.manager";
import { buildingImportService } from "../../../services/building-import.service";
import type { IBuildingImportResult } from "../../../interfaces/building-import.interface";

interface IBuildingImportDialogProps {
  onClose: () => void;
}

const ROW_STYLE = {
  display: "grid",
  gridTemplateColumns: "3rem minmax(0,1.4fr) minmax(0,1.4fr) minmax(0,2fr)",
  gap: 1,
  py: 0.75,
  alignItems: "center",
  borderBottom: "1px solid rgba(0,0,0,0.08)",
} as const;

const BuildingImportDialog: FC<IBuildingImportDialogProps> = ({ onClose }) => {
  const client = useQueryClient();
  const input = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<IBuildingImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (selected: File, dryRun: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const outcome = await buildingImportService.upload(selected, dryRun);
      setResult(outcome);
      if (!dryRun) {
        await client.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECTS] });
      }
    } catch (caught) {
      setError(getApiErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const pick = async (selected: File | undefined) => {
    if (!selected) return;
    setFile(selected);
    setResult(null);
    await run(selected, true);
  };

  const downloadTemplate = async () => {
    try {
      FileDownloadManager.download(
        await buildingImportService.template(),
        BUILDING_IMPORT_TEMPLATE_FILENAME,
      );
    } catch {
      setError(COPY.UPLOAD_ERROR);
    }
  };

  const committed = result !== null && !result.dryRun;
  const canConfirm = result?.dryRun === true && result.ready > 0 && file !== null;

  return (
    <GenericPopup
      open
      onClose={onClose}
      title={COPY.TITLE}
      closeDisabled={busy}
      closeAfterAction={false}
      buttons={{
        primary: committed
          ? { text: COPY.CLOSE, onClick: onClose }
          : {
              text: COPY.CONFIRM,
              isDisabled: busy || !canConfirm,
              onClick: async () => {
                if (file) await run(file, false);
              },
            },
        secondary: committed
          ? undefined
          : { text: COPY.CANCEL, isDisabled: busy, onClick: onClose },
      }}
      content={
        <Box sx={{ display: "grid", gap: 1.5, minWidth: { sm: "34rem" } }}>
          <Box sx={{ color: "text.secondary", fontSize: "0.875rem" }}>{COPY.HINT}</Box>
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
            <Box
              component="input"
              hidden
              type="file"
              ref={input}
              data-testid="building-import-file"
              accept=".xlsx"
              onChange={event => {
                void pick(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <Button
              size="compact"
              variant="neutral"
              text={file ? file.name : COPY.PICK}
              disabled={busy || committed}
              onClick={() => input.current?.click()}
            />
            <ButtonBase
              type="button"
              onClick={() => void downloadTemplate()}
              sx={{ textDecoration: "underline" }}
            >
              {COPY.TEMPLATE}
            </ButtonBase>
          </Box>
          {error && <InlineError message={error} />}
          {result && (
            <Box>
              <Box component="b">
                {committed
                  ? `${COPY.CREATED}: ${result.created} · ${COPY.FAILED}: ${result.failed}`
                  : `${COPY.PREVIEW} — ${COPY.READY}: ${result.ready} · ${COPY.FAILED}: ${result.failed}`}
              </Box>
              <Box sx={{ maxHeight: "18rem", overflowY: "auto", mt: 1 }}>
                {result.rows.map(row => (
                  <Box key={row.rowNumber} sx={ROW_STYLE} data-status={row.status}>
                    <Box>{row.rowNumber}</Box>
                    <Box component="b">{row.name || "—"}</Box>
                    <Box>
                      {row.customerName}
                      {row.customerIsNew ? ` (${COPY.NEW_CUSTOMER})` : ""}
                    </Box>
                    <Box sx={{ color: row.status === "error" ? "error.main" : "text.secondary" }}>
                      {row.status === "error" ? row.reason : row.address}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      }
    />
  );
};

export default BuildingImportDialog;
