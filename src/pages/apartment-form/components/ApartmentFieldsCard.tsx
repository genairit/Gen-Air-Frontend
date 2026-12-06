import type { FC, ReactNode } from "react";
import Card from "../../../components/Card/Card";
import { ICON_NAMES } from "../../../constants/icon.constant";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { ADD_APARTMENT_COPY } from "../../../constants/apartment.constant";
import type { IApartmentUnitValues } from "../../../interfaces/apartment.interface";
import ApartmentUnitFields from "../../../components/ApartmentUnitFields/ApartmentUnitFields";

interface IApartmentFieldsCardProps {
  children?: ReactNode;
  isSubmitAttempted: boolean;
  values: IApartmentUnitValues;
  onChange: (changes: Partial<IApartmentUnitValues>) => void;
}

const ApartmentFieldsCard: FC<IApartmentFieldsCardProps> = ({
  values,
  children,
  onChange,
  isSubmitAttempted,
}) => (
  <Card gap="22px" padding="24px">
    <CardHeader icon={ICON_NAMES.HOME} title={ADD_APARTMENT_COPY.UNIT_TITLE} />
    <ApartmentUnitFields
      values={values}
      onChange={onChange}
      isSubmitAttempted={isSubmitAttempted}
    />
    {children}
  </Card>
);

export default ApartmentFieldsCard;
