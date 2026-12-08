import {
  formatApartmentAmount,
  formatApartmentBuilding,
  formatApartmentOwnership,
} from "../../../utilities/apartment-commercial.utility";

import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import { ICON_NAMES } from "../../../constants/icon.constant";
import DetailTile from "../../../components/DetailTile/DetailTile";
import CardHeader from "../../../components/CardHeader/CardHeader";
import type { IApiProject } from "../../../interfaces/api.interface";
import { APARTMENT_COMMERCIAL_FIELDS } from "../../../constants/apartment-commercial.constant";

interface IApartmentCommercialCardProps {
  apartment: IApiProject;
}

const ApartmentCommercialCard: FC<IApartmentCommercialCardProps> = ({ apartment }) => {
  const styles = usePageStyles();
  const ownership = formatApartmentOwnership(apartment.apartmentOwnership ?? null);
  const credit = formatApartmentAmount(apartment.apartmentCredit ?? null);
  const agreedPrice = formatApartmentAmount(apartment.developerAgreedPrice ?? null);
  const building = formatApartmentBuilding(apartment.customerBuilding ?? null);

  return (
    <Card gap="18px">
      <CardHeader title="נתוני הדירה" icon={ICON_NAMES.HOME} />
      <Box sx={styles.grid({ minColumnWidth: 180, gap: "14px" })}>
        <DetailTile
          value={apartment.unitStatus || "לא הוגדר"}
          label={APARTMENT_COMMERCIAL_FIELDS.UNIT_STATUS}
        />
        <DetailTile value={ownership} label={APARTMENT_COMMERCIAL_FIELDS.OWNERSHIP} />
        <DetailTile isLtr value={credit} label={APARTMENT_COMMERCIAL_FIELDS.CREDIT} />
        <DetailTile isLtr value={agreedPrice} label={APARTMENT_COMMERCIAL_FIELDS.AGREED_PRICE} />
        <DetailTile isLtr value={building} label={APARTMENT_COMMERCIAL_FIELDS.BUILDING} />
      </Box>
    </Card>
  );
};

export default ApartmentCommercialCard;
