import type { FC } from "react";
import { Box } from "@mui/material";
import Chip from "../../../../../../components/Chip/Chip";
import { APARTMENT_COLUMN_STYLES } from "../apartment-columns.style";
import { APARTMENT_COMMERCIAL_COPY } from "../../../../../../constants/apartment.constant";
import type { IApartmentCommercialChip } from "../../../../../../utilities/apartment-commercial-cell.utility";

interface IApartmentCommercialCellProps {
  chip: IApartmentCommercialChip | null;
}

const ApartmentCommercialCell: FC<IApartmentCommercialCellProps> = ({ chip }) => {
  if (!chip) {
    return (
      <Box component="span" sx={APARTMENT_COLUMN_STYLES.caption}>
        {APARTMENT_COMMERCIAL_COPY.NONE}
      </Box>
    );
  }

  return (
    <Box sx={APARTMENT_COLUMN_STYLES.cell}>
      <Chip label={chip.label} dotColor={chip.dotColor} />
      {chip.caption && (
        <Box component="span" sx={APARTMENT_COLUMN_STYLES.caption}>
          {chip.caption}
        </Box>
      )}
    </Box>
  );
};

export default ApartmentCommercialCell;
