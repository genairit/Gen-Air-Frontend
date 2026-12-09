import {
  BOQ_COPY,
  BOQ_SMOKE_KIND_LABELS,
  BOQ_DEFAULT_SMOKE_MARGIN,
} from "../../../../constants/boq-estimate.constant";

import type {
  ISmokeRow,
  ISmokeLine,
  IBoqSmokeItem,
  IBoqEstimateData,
} from "../../../../interfaces/boq-estimate.interface";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { Box } from "@mui/material";
import BoqTextField from "./BoqTextField";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import SelectField from "../../../../components/SelectField/SelectField";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import { toNumberOrZero } from "../../../../utilities/boq-estimate.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";

interface IBoqSmokeSectionProps {
  disabled: boolean;
  lines: ISmokeLine[];
  data: IBoqEstimateData;
  items: IBoqSmokeItem[];
  onChange: (smoke: NonNullable<IBoqEstimateData["smoke"]>) => void;
}

/** Building-level smoke extraction and public ventilation: items priced net ÷ margin by their kind. */
const BoqSmokeSection: FC<IBoqSmokeSectionProps> = ({ data, items, lines, disabled, onChange }) => {
  const styles = usePageStyles();
  const rows = data.smoke?.rows ?? [];
  const margin = data.smoke?.margin ?? BOQ_DEFAULT_SMOKE_MARGIN;
  const byCode = new Map(items.map(item => [item.code, item]));
  const setRows = (next: ISmokeRow[]) => onChange({ margin, rows: next });
  const patch = (index: number, change: Partial<ISmokeRow>) =>
    setRows(rows.map((row, at) => (at === index ? { ...row, ...change } : row)));

  return (
    <Card>
      <CardHeader
        title={BOQ_COPY.SMOKE_TITLE}
        badge={formatMoney(lines.reduce((sum, line) => sum + line.total, 0))}
      />
      <BoqTextField
        disabled={disabled}
        value={String(margin)}
        type={FIELD_TYPES.NUMBER}
        title={BOQ_COPY.SMOKE_MARGIN}
        onChange={value =>
          onChange({ margin: toNumberOrZero(value) || BOQ_DEFAULT_SMOKE_MARGIN, rows })
        }
      />
      {rows.map((row, index) => {
        const item = byCode.get(row.code);
        const line = lines.find(entry => entry.code === row.code && entry.qty === Number(row.qty));
        return (
          <Box key={index} sx={styles.row({ gap: "8px" })}>
            <SelectField
              ariaLabel="פריט"
              value={row.code}
              disabled={disabled}
              onChange={event => patch(index, { code: event.target.value })}
              items={[
                { value: "", label: "בחירת פריט" },
                ...items.map(entry => ({
                  value: entry.code,
                  label: `${entry.group} · ${entry.description}`,
                })),
              ]}
            />
            <BoqTextField
              title="כמות"
              disabled={disabled}
              type={FIELD_TYPES.NUMBER}
              value={row.qty ? String(row.qty) : ""}
              onChange={value => patch(index, { qty: toNumberOrZero(value) })}
            />
            <BoqTextField
              disabled={disabled}
              type={FIELD_TYPES.NUMBER}
              onChange={value => patch(index, { net: value })}
              value={row.net === undefined ? "" : String(row.net)}
              title={item ? BOQ_SMOKE_KIND_LABELS[item.kind] : "נטו"}
            />
            <BoqTextField
              title="הערה"
              disabled={disabled}
              value={row.note ?? ""}
              type={FIELD_TYPES.TEXT}
              onChange={value => patch(index, { note: value })}
            />
            <Box component="span">{line ? formatMoney(line.total) : ""}</Box>
            <Button
              disabled={disabled}
              text={BOQ_COPY.DELETE}
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => setRows(rows.filter((_, at) => at !== index))}
            />
          </Box>
        );
      })}
      <Box sx={styles.row({})}>
        <Button
          disabled={disabled}
          text={BOQ_COPY.ADD_ROW}
          size={BUTTON_SIZES.COMPACT}
          variant={BUTTON_VARIANTS.SECONDARY}
          onClick={() => setRows([...rows, { code: "", qty: 1 }])}
        />
      </Box>
    </Card>
  );
};

export default BoqSmokeSection;
