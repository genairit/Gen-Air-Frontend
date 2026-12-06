import type {
  IEstimatePricedLine,
  IImportedEstimateRow,
  IEngineeringEstimate,
} from "../../../interfaces/engineering-estimate.interface";

import { useState } from "react";
import { Box, Typography } from "@mui/material";
import EstimateSection from "./EstimateSection";
import { useQuery } from "@tanstack/react-query";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import TextField from "../../../components/TextField/TextField";
import InlineError from "../../../components/InlineError/InlineError";
import { quotationMoney } from "../../../utilities/quotation.utility";
import { useDebouncedValue } from "../../../hooks/debounced-value.hook";
import { SEARCH_DEBOUNCE_MS } from "../../../constants/search.constant";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { engineeringEstimateService } from "../../../services/engineering-estimate.service";

interface IRowEditorProps {
  busy: boolean;
  onCancel: () => void;
  row: IImportedEstimateRow;
  line: IEstimatePricedLine;
  onSave: (catalogueItemId: string, quantity: string) => void;
}

function RowEditor({ row, line, busy, onCancel, onSave }: IRowEditorProps) {
  const styles = usePageStyles();
  const [search, setSearch] = useState("");
  const [quantity, setQuantity] = useState(row.reviewedQuantity ?? "");
  const [selected, setSelected] = useState(
    line.catalogueItemId ? { value: line.catalogueItemId, label: line.description } : null,
  );
  const debounced = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const user = useSessionUser();
  const catalogue = useQuery({
    queryKey: ["estimate-import-catalogue", user?.id, debounced],
    queryFn: ({ signal }) => engineeringEstimateService.importCatalogue(debounced, signal),
    enabled: debounced.length > 0,
  });
  const items =
    catalogue.data?.map(item => ({ value: item.id, label: `${item.sku} · ${item.description}` })) ??
    [];
  const valid = /^(?:0|[1-9]\d{0,7})(?:\.\d{1,4})?$/.test(quantity) && Number(quantity) > 0;
  return (
    <Box sx={styles.stack({ gap: "8px" })}>
      <Autocomplete
        isClearable
        items={items}
        disabled={busy}
        title="פריט קטלוג"
        onSearch={setSearch}
        selectedItem={selected}
        isClientFiltered={false}
        value={selected?.value ?? null}
        isLoading={catalogue.isFetching}
        placeholder="חיפוש לפי מק״ט או תיאור"
        onChange={id => setSelected(items.find(item => item.value === id) ?? null)}
      />
      {catalogue.isError && <InlineError message={getApiErrorMessage(catalogue.error)} />}
      <TextField
        compact
        disabled={busy}
        value={quantity}
        onChange={setQuantity}
        title="כמות להצעת המחיר"
        type={FIELD_TYPES.NUMBER}
      />
      <Box sx={styles.row({ gap: "8px" })}>
        <Button
          text="שמירת שורה"
          disabled={busy || !valid || !selected}
          onClick={() => {
            if (selected) onSave(selected.value, quantity);
          }}
        />
        <Button text="ביטול" disabled={busy} onClick={onCancel} variant="secondary" />
      </Box>
    </Box>
  );
}

interface IImportedEstimateReviewProps {
  busy: boolean;
  canEdit: boolean;
  editingRow: string | null;
  estimate: IEngineeringEstimate;
  onEdit: (rowId: string | null) => void;
  onSave: (rowId: string, catalogueItemId: string, quantity: string) => void;
}

export default function ImportedEstimateReview({
  estimate,
  busy,
  canEdit,
  editingRow,
  onEdit,
  onSave,
}: IImportedEstimateReviewProps) {
  const styles = usePageStyles();
  return (
    <EstimateSection title="שורות מהקובץ">
      <Typography>סכום לפי מחירי הקטלוג · {quotationMoney(estimate.subtotal)}</Typography>
      <Box component="ul" sx={{ listStyle: "none", padding: 0, margin: 0 }}>
        {estimate.importedRows?.map((row, index) => {
          const line = estimate.lines[index];
          if (!line) return null;
          const matched = line.catalogueItemId && line.unitPrice !== null;
          return (
            <Box
              key={row.id}
              component="li"
              sx={{ py: 1.5, borderBottom: 1, borderColor: "divider" }}
            >
              <Box sx={styles.stack({ gap: "4px" })}>
                <Typography sx={{ fontWeight: 600 }}>{row.description}</Typography>
                <Typography variant="body2" color="text.secondary">
                  <Box component="bdi">{row.location}</Box> · כמות בקובץ {row.quantity ?? "—"}{" "}
                  {row.unit ?? ""}
                  {row.filePrice !== null && (
                    <> · מחיר יחידה בקובץ {quotationMoney(row.filePrice)}</>
                  )}
                </Typography>
                {matched && line.unitPrice !== null ? (
                  <Typography variant="body2">
                    {line.sku} · {line.description} · {line.quantity} {line.unit} · מחיר יחידה
                    בקטלוג {quotationMoney(line.unitPrice)}
                    {line.total !== null && <> · סה״כ {quotationMoney(line.total)}</>}
                  </Typography>
                ) : (
                  <Typography variant="body2">נדרשת התאמה לפריט קטלוג</Typography>
                )}
                {editingRow === row.id ? (
                  <RowEditor
                    row={row}
                    line={line}
                    busy={busy}
                    key={estimate.version}
                    onCancel={() => onEdit(null)}
                    onSave={(id, quantity) => onSave(row.id, id, quantity)}
                  />
                ) : canEdit ? (
                  <Box>
                    <Button
                      size="compact"
                      variant="secondary"
                      onClick={() => onEdit(row.id)}
                      disabled={busy || editingRow !== null}
                      text={matched ? "עריכת התאמה" : "התאמת פריט"}
                    />
                  </Box>
                ) : null}
              </Box>
            </Box>
          );
        })}
      </Box>
    </EstimateSection>
  );
}
