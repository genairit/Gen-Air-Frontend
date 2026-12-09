import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { Box, Tooltip } from "@mui/material";
import Chip from "../../../../components/Chip/Chip";
import Button from "../../../../components/Button/Button";
import DataTable from "../../../../components/DataTable/DataTable";
import { CHIP_VARIANTS } from "../../../../constants/chip.constant";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import type { IBoqLine } from "../../../../interfaces/boq-estimate.interface";
import type { IDataTableColumn } from "../../../../interfaces/data-table.interface";
import { BOQ_COPY, BOQ_SOURCE_LABELS } from "../../../../constants/boq-estimate.constant";

interface IBoqLinesTableProps {
  lines: IBoqLine[];
  disabled: boolean;
  onRemove: (code: string) => void;
}

/** The priced lines of one type, with the reason each line exists and a way to drop it. */
const BoqLinesTable: FC<IBoqLinesTableProps> = ({ lines, disabled, onRemove }) => {
  const columns: IDataTableColumn<IBoqLine>[] = [
    { id: "code", track: "90px", header: 'מק"ט', render: line => line.code },
    {
      id: "description",
      track: "minmax(200px, 2fr)",
      header: "תיאור",
      render: line => (line.how ? `${line.description} · ${line.how}` : line.description),
    },
    { id: "qty", track: "70px", header: "כמות", render: line => `${line.qty} ${line.unit}` },
    {
      id: "price",
      track: "100px",
      header: "מחיר",
      render: line =>
        line.priceSource === "missing" ? (
          <Chip label="חסר מחיר" variant={CHIP_VARIANTS.ALERT} />
        ) : (
          formatMoney(line.price)
        ),
    },
    { id: "total", track: "110px", header: 'סה"כ', render: line => formatMoney(line.total) },
    {
      id: "source",
      track: "120px",
      header: "מקור",
      render: line => <Chip label={BOQ_SOURCE_LABELS[line.source]} />,
    },
  ];

  return (
    <DataTable
      padding="0"
      rows={lines}
      minWidth={680}
      columns={columns}
      actionTrack="80px"
      getRowId={line => `${line.code}-${line.how}`}
      renderRowAction={line => (
        <Tooltip title={BOQ_COPY.REMOVE_LINE}>
          <Box component="span">
            <Button
              disabled={disabled}
              text={BOQ_COPY.REMOVE_LINE}
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => onRemove(line.code)}
            />
          </Box>
        </Tooltip>
      )}
    />
  );
};

export default BoqLinesTable;
