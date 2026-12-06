import {
  formatEndCustomer,
  formatApartmentNumber,
  formatApartmentHeading,
} from "../../../../utilities/apartment.utility";

import type { FC } from "react";
import { Box } from "@mui/material";
import Card from "../../../../components/Card/Card";
import ApartmentStageChip from "./ApartmentStageChip";
import { APARTMENT_COLUMN_STYLES } from "./columns/apartment-columns.style";
import type { IApiProject, IApiProjectStage } from "../../../../interfaces/api.interface";

interface IApartmentMobileRowProps {
  progress?: string;
  apartment: IApiProject;
  stages: IApiProjectStage[];
  onOpen: (apartment: IApiProject) => void;
}

const ApartmentMobileRow: FC<IApartmentMobileRowProps> = ({
  stages,
  apartment,
  onOpen,
  progress,
}) => {
  const unitHeading = formatApartmentHeading(apartment);
  const heading =
    apartment.name === formatApartmentNumber(apartment)
      ? unitHeading
      : `${apartment.name} · ${unitHeading}`;
  return (
    <Card gap="10px" padding="16px" ariaLabel={heading} onClick={() => onOpen(apartment)}>
      <Box sx={APARTMENT_COLUMN_STYLES.mobileRow}>
        <Box component="b" sx={APARTMENT_COLUMN_STYLES.title}>
          {heading}
        </Box>
        <ApartmentStageChip stages={stages} apartment={apartment} />
      </Box>
      <Box component="span" sx={APARTMENT_COLUMN_STYLES.caption}>
        {formatEndCustomer(apartment)}
      </Box>
      {progress && <Box sx={APARTMENT_COLUMN_STYLES.caption}>הנדסה · {progress}</Box>}
    </Card>
  );
};

export default ApartmentMobileRow;
