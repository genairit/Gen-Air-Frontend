import type {
  IBoqMaterial,
  IPurchaseBillDraftLine,
} from "../../../interfaces/project-boq.interface";

import {
  toNumberText,
  purchaseBillUnitLabel,
  isValidPurchaseBillLine,
  validatePurchaseBillQuantity,
} from "../../../utilities/purchase-bill-draft.utility";

import {
  BUTTON_SHAPES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { useQuery } from "@tanstack/react-query";
import styles from "../purchase-bill.module.css";
import Button from "../../../components/Button/Button";
import { ICON_NAMES } from "../../../constants/icon.constant";
import TextField from "../../../components/TextField/TextField";
import { useDebouncedValue } from "../../../hooks/debounced-value.hook";
import { SEARCH_DEBOUNCE_MS } from "../../../constants/search.constant";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import { projectBoqService } from "../../../services/project-boq.service";
import { validateDecimal, validateFreeText } from "../../../utilities/validators";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { PURCHASE_BILL_COPY, PURCHASE_BILL_LIMITS } from "../../../constants/project-boq.constant";

interface IPurchaseBillLineProps {
  busy: boolean;
  index: number;
  onRemove: () => void;
  line: IPurchaseBillDraftLine;
  onChange: (line: IPurchaseBillDraftLine) => void;
}

const materialLabel = (material: Pick<IBoqMaterial, "code" | "name">): string =>
  `${material.code} · ${material.name}`;

const PurchaseBillLine: FC<IPurchaseBillLineProps> = ({
  busy,
  index,
  line,
  onChange,
  onRemove,
}) => {
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const materials = useQuery({
    queryKey: ["project-boq-materials", debounced],
    queryFn: () => projectBoqService.materials(debounced),
    enabled: debounced.length > 0,
  });
  const items = (materials.data ?? []).map(material => ({
    value: material.id,
    label: materialLabel(material),
  }));
  const selected = line.materialId
    ? {
        value: line.materialId,
        label: materialLabel({ code: line.materialCode, name: line.materialName }),
      }
    : null;
  const invalid = !isValidPurchaseBillLine(line);
  const rowLabel = `שורה ${index + 1}`;

  const chooseMaterial = (id: string | null): void => {
    const material = materials.data?.find(candidate => candidate.id === id) ?? null;

    if (!material) {
      onChange({ ...line, materialId: "", materialCode: "", materialName: "", materialUnit: "" });
      return;
    }

    onChange({
      ...line,
      materialId: material.id,
      materialCode: material.code,
      materialName: material.name,
      materialUnit: material.unit,
      estimatedUnitCost: line.estimatedUnitCost || toNumberText(material.unitCost),
    });
  };

  return (
    <Box component="tr" aria-invalid={invalid} className={invalid ? styles.invalidRow : ""}>
      <Box component="td">
        <Autocomplete
          isClearable
          items={items}
          disabled={busy}
          onSearch={setSearch}
          selectedItem={selected}
          isClientFiltered={false}
          onChange={chooseMaterial}
          value={line.materialId || null}
          isLoading={materials.isFetching}
          placeholder={PURCHASE_BILL_COPY.MATERIAL_PLACEHOLDER}
          ariaLabel={`${PURCHASE_BILL_COPY.MATERIAL} · ${rowLabel}`}
        />
      </Box>
      <Box component="td">
        <TextField
          compact
          disabled={busy}
          type={FIELD_TYPES.TEXT}
          value={line.systemTitle}
          validator={validateFreeText}
          title={PURCHASE_BILL_COPY.SYSTEM}
          maxLength={PURCHASE_BILL_LIMITS.MAX_SYSTEM_LENGTH}
          onChange={systemTitle => onChange({ ...line, systemTitle })}
        />
      </Box>
      <Box component="td">
        <TextField
          compact
          disabled={busy}
          type={FIELD_TYPES.TEXT}
          value={line.componentTitle}
          validator={validateFreeText}
          title={PURCHASE_BILL_COPY.COMPONENT}
          maxLength={PURCHASE_BILL_LIMITS.MAX_COMPONENT_LENGTH}
          onChange={componentTitle => onChange({ ...line, componentTitle })}
        />
      </Box>
      <Box component="td">
        <TextField
          compact
          disabled={busy}
          type={FIELD_TYPES.NUMBER}
          value={line.requiredQuantity}
          title={PURCHASE_BILL_COPY.QUANTITY}
          titleHint={purchaseBillUnitLabel(line.materialUnit)}
          onChange={requiredQuantity => onChange({ ...line, requiredQuantity })}
          validator={value => validatePurchaseBillQuantity(line.materialUnit, value)}
        />
      </Box>
      <Box component="td">
        <TextField
          compact
          disabled={busy}
          type={FIELD_TYPES.NUMBER}
          validator={validateDecimal}
          value={line.estimatedUnitCost}
          title={PURCHASE_BILL_COPY.UNIT_COST}
          onChange={estimatedUnitCost => onChange({ ...line, estimatedUnitCost })}
        />
      </Box>
      <Box component="td">
        <TextField
          compact
          disabled={busy}
          value={line.notes}
          type={FIELD_TYPES.TEXT}
          validator={validateFreeText}
          title={PURCHASE_BILL_COPY.NOTES}
          onChange={notes => onChange({ ...line, notes })}
          maxLength={PURCHASE_BILL_LIMITS.MAX_NOTES_LENGTH}
        />
      </Box>
      <Box component="td">
        <Button
          disabled={busy}
          onClick={onRemove}
          icon={ICON_NAMES.DELETE}
          shape={BUTTON_SHAPES.CIRCLE}
          variant={BUTTON_VARIANTS.SECONDARY}
          ariaLabel={`${PURCHASE_BILL_COPY.REMOVE_LINE} · ${rowLabel}`}
        />
      </Box>
    </Box>
  );
};

export default PurchaseBillLine;
