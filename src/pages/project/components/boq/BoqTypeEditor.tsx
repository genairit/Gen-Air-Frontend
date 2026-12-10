import {
  ventChoices,
  toNumberOrZero,
  equipmentChoices,
} from "../../../../utilities/boq-estimate.utility";

import {
  BOQ_COPY,
  BOQ_DUCT_OPTIONS,
  BOQ_SYSTEM_LABELS,
} from "../../../../constants/boq-estimate.constant";

import type {
  IBoqType,
  TBoqScope,
  TBoqSystem,
  IBoqPriceItem,
  IBoqTypeResult,
} from "../../../../interfaces/boq-estimate.interface";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { Box } from "@mui/material";
import BoqTextField from "./BoqTextField";
import BoqLinesTable from "./BoqLinesTable";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Chip from "../../../../components/Chip/Chip";
import Button from "../../../../components/Button/Button";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import SelectField from "../../../../components/SelectField/SelectField";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";

interface IBoqTypeEditorProps {
  type: IBoqType;
  scope: TBoqScope;
  disabled: boolean;
  onRemove: () => void;
  prices: IBoqPriceItem[];
  result: IBoqTypeResult | undefined;
  onChange: (patch: Partial<IBoqType>) => void;
}

const SYSTEM_ITEMS = Object.entries(BOQ_SYSTEM_LABELS).map(([value, label]) => ({ value, label }));
const NONE = "";

/** One apartment / area type: the plan facts engineering types in, and the lines the engine builds from them. */
const BoqTypeEditor: FC<IBoqTypeEditorProps> = ({
  type,
  scope,
  prices,
  result,
  disabled,
  onChange,
  onRemove,
}) => {
  const styles = usePageStyles();
  const units = type.units ?? [];
  const conds = type.conds ?? [];
  const vent = type.vent ?? [];
  const choices = equipmentChoices(prices, type.system).map(item => ({
    value: item.code,
    label: `${item.code} · ${item.description}`,
  }));
  const pickable = [{ value: NONE, label: "בחירת פריט" }, ...choices];
  const text = (
    key: "name" | "floor" | "building" | "pipe" | "ductSegs" | "grS" | "grR" | "planned",
    title: string,
  ) => (
    <BoqTextField
      title={title}
      disabled={disabled}
      type={FIELD_TYPES.TEXT}
      value={type[key] ?? ""}
      onChange={value => onChange({ [key]: value })}
    />
  );
  const number = (key: "count" | "bends" | "ga" | "heated" | "area", title: string) => (
    <BoqTextField
      title={title}
      disabled={disabled}
      type={FIELD_TYPES.NUMBER}
      value={type[key] ? String(type[key]) : ""}
      onChange={value => onChange({ [key]: toNumberOrZero(value) })}
    />
  );
  const removed = type.removed ?? [];

  return (
    <Card>
      <CardHeader
        title={type.name || "סוג חדש"}
        badge={result ? formatMoney(result.total) : undefined}
        action={
          <Button
            disabled={disabled}
            text={BOQ_COPY.DELETE}
            size={BUTTON_SIZES.COMPACT}
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={onRemove}
          />
        }
      />
      <Box sx={styles.row({ gap: "12px" })}>
        {text("name", BOQ_COPY.NAME)}
        {text("building", BOQ_COPY.BUILDING)}
        {text("floor", BOQ_COPY.FLOOR)}
        {number("area", BOQ_COPY.AREA)}
        {number("count", BOQ_COPY.MODEL_COUNT)}
        <SelectField
          title="מערכת"
          ariaLabel="מערכת"
          disabled={disabled}
          value={type.system}
          items={SYSTEM_ITEMS}
          onChange={event => onChange({ system: event.target.value as TBoqSystem })}
        />
      </Box>
      {type.system === "mc" && (
        <Box sx={styles.row({ gap: "12px" })}>
          <SelectField
            title="מזגן"
            ariaLabel="מזגן"
            items={pickable}
            disabled={disabled}
            value={type.equip ?? NONE}
            onChange={event => onChange({ equip: event.target.value })}
          />
          {text("planned", "דגם מתוכנן")}
        </Box>
      )}
      {(type.system === "wa" || type.system === "vrf") && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <Box component="b">{type.system === "vrf" ? "מאיידים" : "מזגנים"}</Box>
          {units.map((unit, index) => (
            <Box key={index} sx={styles.row({ gap: "8px" })}>
              <SelectField
                ariaLabel="פריט"
                items={pickable}
                value={unit.code}
                disabled={disabled}
                onChange={event =>
                  onChange({
                    units: units.map((entry, at) =>
                      at === index ? { ...entry, code: event.target.value } : entry,
                    ),
                  })
                }
              />
              <BoqTextField
                title="כמות"
                disabled={disabled}
                type={FIELD_TYPES.NUMBER}
                value={unit.qty ? String(unit.qty) : "1"}
                onChange={value =>
                  onChange({
                    units: units.map((entry, at) =>
                      at === index ? { ...entry, qty: toNumberOrZero(value) } : entry,
                    ),
                  })
                }
              />
              <BoqTextField
                title="חדר"
                disabled={disabled}
                type={FIELD_TYPES.TEXT}
                value={unit.room ?? ""}
                onChange={value =>
                  onChange({
                    units: units.map((entry, at) =>
                      at === index ? { ...entry, room: value } : entry,
                    ),
                  })
                }
              />
              <Button
                disabled={disabled}
                text={BOQ_COPY.DELETE}
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => onChange({ units: units.filter((_, at) => at !== index) })}
              />
            </Box>
          ))}
          <Box sx={styles.row({ gap: "8px" })}>
            <Button
              disabled={disabled}
              text={BOQ_COPY.ADD_ROW}
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => onChange({ units: [...units, { code: NONE, qty: 1 }] })}
            />
          </Box>
        </Box>
      )}
      {type.system === "vrf" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <Box component="b">מעבים</Box>
          {conds.map((cond, index) => (
            <Box key={index} sx={styles.row({ gap: "8px" })}>
              <SelectField
                ariaLabel="מעבה"
                items={pickable}
                value={cond.code}
                disabled={disabled}
                onChange={event =>
                  onChange({
                    conds: conds.map((entry, at) =>
                      at === index ? { ...entry, code: event.target.value } : entry,
                    ),
                  })
                }
              />
              <Button
                disabled={disabled}
                text={BOQ_COPY.DELETE}
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => onChange({ conds: conds.filter((_, at) => at !== index) })}
              />
            </Box>
          ))}
          <Box sx={styles.row({ gap: "8px" })}>
            <Button
              disabled={disabled}
              text={BOQ_COPY.ADD_ROW}
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => onChange({ conds: [...conds, { code: NONE, qty: 1 }] })}
            />
            {result?.diversity != null && result.diversity > 0 && (
              <Chip label={`${BOQ_COPY.DIVERSITY} ${result.diversity.toFixed(2)}`} />
            )}
          </Box>
        </Box>
      )}
      <Box sx={styles.row({ gap: "12px" })}>
        {text("pipe", "צנרת (מטרים, למשל 1.9+8.3)")}
        <SelectField
          title="תעלה"
          ariaLabel="תעלה"
          disabled={disabled}
          items={BOQ_DUCT_OPTIONS}
          value={type.duct ?? NONE}
          onChange={event => onChange({ duct: event.target.value as IBoqType["duct"] })}
        />
        {type.duct === "pm" && text("ductSegs", "קטעי תעלה (מטרים)")}
        {type.duct === "pm" && number("bends", "כיפופים")}
      </Box>
      {type.system !== "prep" && (
        <Box sx={styles.row({ gap: "12px" })}>
          {text("grS", "גרילי אספקה (מ״א)")}
          {text("grR", "א״ח קווי (מ״א)")}
          {number("ga", "גרילי א״ח")}
          <CheckBox
            text="ממ״ד"
            disabled={disabled}
            value={Boolean(type.mamad)}
            onChange={value => onChange({ mamad: value })}
          />
        </Box>
      )}
      {scope === "heat" && number("heated", 'שטח מחומם (מ"ר)')}
      {scope === "acvent" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <Box component="b">אוורור</Box>
          {vent.map((item, index) => (
            <Box key={index} sx={styles.row({ gap: "8px" })}>
              <SelectField
                value={item.code}
                disabled={disabled}
                ariaLabel="פריט אוורור"
                onChange={event =>
                  onChange({
                    vent: vent.map((entry, at) =>
                      at === index ? { ...entry, code: event.target.value } : entry,
                    ),
                  })
                }
                items={[
                  { value: NONE, label: "בחירת פריט" },
                  ...ventChoices(prices).map(price => ({
                    value: price.code,
                    label: `${price.code} · ${price.description}`,
                  })),
                ]}
              />
              <BoqTextField
                title="כמות"
                disabled={disabled}
                type={FIELD_TYPES.NUMBER}
                value={item.qty ? String(item.qty) : ""}
                onChange={value =>
                  onChange({
                    vent: vent.map((entry, at) =>
                      at === index ? { ...entry, qty: toNumberOrZero(value) } : entry,
                    ),
                  })
                }
              />
              <Button
                disabled={disabled}
                text={BOQ_COPY.DELETE}
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => onChange({ vent: vent.filter((_, at) => at !== index) })}
              />
            </Box>
          ))}
          <Box sx={styles.row({})}>
            <Button
              disabled={disabled}
              text={BOQ_COPY.ADD_ROW}
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => onChange({ vent: [...vent, { code: NONE, qty: 1 }] })}
            />
          </Box>
        </Box>
      )}
      {result && result.lines.length > 0 && (
        <BoqLinesTable
          disabled={disabled}
          lines={result.lines}
          onRemove={code => onChange({ removed: [...removed, code] })}
        />
      )}
      {removed.length > 0 && (
        <Box sx={styles.row({ gap: "8px" })}>
          {removed.map(code => (
            <Button
              key={code}
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              text={`${BOQ_COPY.RESTORE} ${code}`}
              onClick={() => onChange({ removed: removed.filter(entry => entry !== code) })}
            />
          ))}
        </Box>
      )}
    </Card>
  );
};

export default BoqTypeEditor;
