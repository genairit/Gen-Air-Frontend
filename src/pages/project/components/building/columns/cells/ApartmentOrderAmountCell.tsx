import type { FC } from "react";
import { Box } from "@mui/material";
import { APARTMENT_COLUMN_STYLES } from "../apartment-columns.style";
import { APARTMENT_COMMERCIAL_COPY } from "../../../../../../constants/apartment.constant";

interface IApartmentOrderAmountCellProps {
  amount: string | null;
}

const ApartmentOrderAmountCell: FC<IApartmentOrderAmountCellProps> = ({ amount }) => (
  <Box dir="ltr" component="span" sx={amount ? undefined : APARTMENT_COLUMN_STYLES.caption}>
    {amount ?? APARTMENT_COMMERCIAL_COPY.NONE}
  </Box>
);

export default ApartmentOrderAmountCell;
