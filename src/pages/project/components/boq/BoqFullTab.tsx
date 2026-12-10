import type {
  TBoqScope,
  IBoqEstimateData,
  IBoqEstimateResult,
} from "../../../../interfaces/boq-estimate.interface";

import type { FC } from "react";
import { Box } from "@mui/material";
import BoqLinesTable from "./BoqLinesTable";
import Card from "../../../../components/Card/Card";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import EmptyState from "../../../../components/EmptyState/EmptyState";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import { BOQ_COPY, BOQ_SKETCH_COPY } from "../../../../constants/boq-estimate.constant";

interface IBoqFullTabProps {
  scope: TBoqScope;
  disabled: boolean;
  data: IBoqEstimateData;
  result: IBoqEstimateResult;
  onRemoveLine: (typeId: string, code: string) => void;
}

const byPlace = (
  a: { building?: string; floor?: string },
  b: { building?: string; floor?: string },
) =>
  (a.building ?? "").localeCompare(b.building ?? "", "he") ||
  (a.floor ?? "").localeCompare(b.floor ?? "", "he");

/** The full BOQ: building → floor → type → line. It exists only once the sketch is approved. */
const BoqFullTab: FC<IBoqFullTabProps> = ({ data, scope, result, disabled, onRemoveLine }) => {
  if (!data.sketch?.approved && scope !== "smokeonly") {
    return (
      <EmptyState
        icon={ICON_NAMES.DOCUMENT}
        title={BOQ_SKETCH_COPY.FULL_LOCKED}
        description={BOQ_SKETCH_COPY.FULL_LOCKED_HINT}
      />
    );
  }
  const types = [...data.types].sort(byPlace);

  return (
    <Box sx={{ display: "grid", gap: "12px" }}>
      <Card>
        <CardHeader title={BOQ_SKETCH_COPY.FULL_TITLE} badge={formatMoney(result.typesTotal)} />
        {types.map(type => {
          const entry = result.types.find(item => item.id === type.id);
          if (!entry) return null;
          const place = [
            type.building && `בניין ${type.building}`,
            type.floor && `קומה ${type.floor}`,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <Card key={type.id} ariaLabel={type.name}>
              <CardHeader
                title={[place, type.name].filter(Boolean).join(" — ")}
                badge={`${formatMoney(entry.total)}${(type.count ?? 1) > 1 ? ` × ${type.count} = ${formatMoney(entry.total * (type.count ?? 1))}` : ""}`}
              />
              <BoqLinesTable
                lines={entry.lines}
                disabled={disabled}
                onRemove={code => onRemoveLine(type.id, code)}
              />
            </Card>
          );
        })}
        <Box component="b">
          {BOQ_COPY.TOTAL}: {formatMoney(result.total)}
        </Box>
      </Card>
    </Box>
  );
};

export default BoqFullTab;
