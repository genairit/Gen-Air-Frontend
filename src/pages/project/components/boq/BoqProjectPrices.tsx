import type {
  IBoqEstimateData,
  IBoqEstimateResult,
} from "../../../../interfaces/boq-estimate.interface";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import BoqTextField from "./BoqTextField";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import { BOQ_COPY } from "../../../../constants/boq-estimate.constant";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import { withProjectPrice, toggleOpenPrice } from "../../../../utilities/boq-estimate.utility";

interface IBoqProjectPricesProps {
  disabled: boolean;
  data: IBoqEstimateData;
  result: IBoqEstimateResult | undefined;
  onChange: (data: IBoqEstimateData) => void;
}

/** Price overrides that apply to this estimate only, and codes engineering left without a price on purpose. */
const BoqProjectPrices: FC<IBoqProjectPricesProps> = ({ data, result, disabled, onChange }) => {
  const styles = usePageStyles();
  const [open, setOpen] = useState(false);
  const lines = new Map<string, { description: string; price: number; source: string }>();
  result?.types.forEach(type =>
    type.lines.forEach(line =>
      lines.set(line.code, {
        description: line.description,
        price: line.price,
        source: line.priceSource,
      }),
    ),
  );
  const codes = [...new Set([...lines.keys(), ...Object.keys(data.projPrices ?? {})])];

  return (
    <Card>
      <CardHeader
        title={BOQ_COPY.PRICES}
        subtitle={BOQ_COPY.PRICES_HINT}
        action={
          <Button
            size={BUTTON_SIZES.COMPACT}
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={open ? "הסתרה" : "הצגה"}
            onClick={() => setOpen(value => !value)}
          />
        }
      />
      {open &&
        codes.map(code => {
          const line = lines.get(code);
          return (
            <Box key={code} sx={styles.row({ gap: "12px" })}>
              <Box component="b">{code}</Box>
              <Box component="span">{line?.description ?? ""}</Box>
              <Box component="span">{line ? formatMoney(line.price) : ""}</Box>
              <BoqTextField
                disabled={disabled}
                title="מחיר לפרויקט"
                type={FIELD_TYPES.NUMBER}
                value={String(data.projPrices?.[code] ?? "")}
                onChange={value => onChange(withProjectPrice(data, code, value))}
              />
              <CheckBox
                disabled={disabled}
                text={BOQ_COPY.OPEN_PRICE}
                value={(data.openPrice ?? []).includes(code)}
                onChange={value => onChange(toggleOpenPrice(data, code, value))}
              />
            </Box>
          );
        })}
    </Card>
  );
};

export default BoqProjectPrices;
