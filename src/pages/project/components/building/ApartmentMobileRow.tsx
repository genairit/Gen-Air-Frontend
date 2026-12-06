import {
  formatEndCustomer,
  formatApartmentRecordHeading,
} from "../../../../utilities/apartment.utility";

import {
  getPlanChip,
  getOrderChip,
  getOrderAmount,
  getQuotationChip,
} from "../../../../utilities/apartment-commercial-cell.utility";

import type { FC } from "react";
import { Box } from "@mui/material";
import Card from "../../../../components/Card/Card";
import ApartmentStageChip from "./ApartmentStageChip";
import { APARTMENT_COLUMN_STYLES } from "./columns/apartment-columns.style";
import ApartmentCommercialCell from "./columns/cells/ApartmentCommercialCell";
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
  const heading = formatApartmentRecordHeading(apartment);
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
      <Box sx={APARTMENT_COLUMN_STYLES.mobileRow}>
        <ApartmentCommercialCell
          chip={getQuotationChip(apartment.commercial)}
          documents={apartment.commercial?.documents?.quotations}
        />
        <ApartmentCommercialCell
          chip={getOrderChip(apartment.commercial)}
          documents={apartment.commercial?.documents?.orders}
        />
        {getOrderAmount(apartment.commercial) && (
          <Box dir="ltr" component="span">
            {getOrderAmount(apartment.commercial)}
          </Box>
        )}
        <ApartmentCommercialCell
          chip={getPlanChip(apartment.commercial)}
          documents={apartment.commercial?.documents?.plans}
        />
      </Box>
      {progress && <Box sx={APARTMENT_COLUMN_STYLES.caption}>הנדסה · {progress}</Box>}
    </Card>
  );
};

export default ApartmentMobileRow;
