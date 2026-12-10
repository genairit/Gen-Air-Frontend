import type { FC } from "react";
import { useRef, useState } from "react";
import { Box, ButtonBase } from "@mui/material";
import Button from "../../components/Button/Button";
import { useQueryClient } from "@tanstack/react-query";
import CheckBox from "../../components/CheckBox/CheckBox";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import InlineError from "../../components/InlineError/InlineError";
import { canConfirmStockImport } from "../../utilities/stock.utility";
import GenericPopup from "../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { stockImportService } from "../../services/stock-import.service";
import { FileDownloadManager } from "../../managers/file-download.manager";
import type { IStockImportResult } from "../../interfaces/stock-import.interface";
import { STOCK_COPY as COPY, STOCK_IMPORT_TEMPLATE_FILENAME } from "../../constants/stock.constant";

interface IStockImportDialogProps {
  onClose: () => void;
}

const ROW_STYLE = {
  display: "grid",
  gridTemplateColumns: "3rem minmax(0,1.4fr) 5rem minmax(0,2fr)",
  gap: 1,
  py: 0.75,
  alignItems: "center",
  borderBottom: "1px solid rgba(0,0,0,0.08)",
} as const;

/** Preview first, then commit: an Excel list replaces / adds stock rows by code. */
const StockImportDialog: FC<IStockImportDialogProps> = ({ onClose }) => {
  const client = useQueryClient();
  const input = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<IStockImportResult | null>(null);
  const [removeMissing, setRemoveMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (selected: File, dryRun: boolean, remove: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const outcome = await stockImportService.upload(selected, dryRun, remove);
      setResult(outcome);
      if (!dryRun) await client.invalidateQueries({ queryKey: QUERY_KEYS.STOCK });
    } catch (caught) {
      setError(getApiErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      FileDownloadManager.download(
        await stockImportService.template(),
        STOCK_IMPORT_TEMPLATE_FILENAME,
      );
    } catch {
      setError(COPY.IMPORT_ERROR);
    }
  };

  const committed = result !== null && !result.dryRun;
  const canConfirm = canConfirmStockImport(result);

  return (
    <GenericPopup
      open
      onClose={onClose}
      closeDisabled={busy}
      closeAfterAction={false}
      title={COPY.IMPORT_TITLE}
      buttons={{
        primary: committed
          ? { text: COPY.IMPORT_CLOSE, onClick: onClose }
          : {
              text: COPY.IMPORT_CONFIRM,
              isDisabled: busy || !canConfirm,
              onClick: async () => {
                if (file) await run(file, false, removeMissing);
              },
            },
        secondary: committed
          ? undefined
          : { text: COPY.IMPORT_CANCEL, isDisabled: busy, onClick: onClose },
      }}
      content={
        <Box sx={{ display: "grid", gap: 1.5, minWidth: { sm: "34rem" } }}>
          <Box sx={{ color: "text.secondary", fontSize: "0.875rem" }}>{COPY.IMPORT_HINT}</Box>
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
            <Box
              component="input"
              hidden
              type="file"
              ref={input}
              data-testid="stock-import-file"
              accept=".xlsx"
              onChange={event => {
                const selected = event.target.files?.[0];
                event.target.value = "";
                if (!selected) return;
                setFile(selected);
                setResult(null);
                void run(selected, true, removeMissing);
              }}
            />
            <Button
              size="compact"
              variant="neutral"
              text={file ? file.name : COPY.IMPORT_PICK}
              disabled={busy || committed}
              onClick={() => input.current?.click()}
            />
            <ButtonBase
              type="button"
              onClick={() => void downloadTemplate()}
              sx={{ textDecoration: "underline" }}
            >
              {COPY.IMPORT_TEMPLATE}
            </ButtonBase>
          </Box>
          <CheckBox
            value={removeMissing}
            disabled={busy || committed}
            text={COPY.IMPORT_REMOVE}
            onChange={next => {
              setRemoveMissing(next);
              if (file && !committed) void run(file, true, next);
            }}
          />
          {error && <InlineError message={error} />}
          {result && (
            <Box>
              <Box component="b">
                {committed
                  ? `${COPY.IMPORT_DONE}: +${result.created} · ~${result.updated} · −${result.removed}`
                  : `${COPY.IMPORT_PREVIEW} — ${result.rows.length}`}
              </Box>
              <Box sx={{ maxHeight: "18rem", overflowY: "auto", mt: 1 }}>
                {result.rows.map(row => (
                  <Box key={row.rowNumber} sx={ROW_STYLE} data-status={row.status}>
                    <Box>{row.rowNumber}</Box>
                    <Box component="bdi">{row.code || "—"}</Box>
                    <Box>
                      {row.status === "new"
                        ? COPY.IMPORT_NEW
                        : row.status === "update"
                          ? COPY.IMPORT_UPDATE
                          : ""}
                    </Box>
                    <Box sx={{ color: "error.main" }}>{row.reason ?? ""}</Box>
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

export default StockImportDialog;
