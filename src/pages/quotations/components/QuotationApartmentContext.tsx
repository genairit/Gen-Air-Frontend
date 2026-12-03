import type { FC } from "react";
import { Box } from "@mui/material";
import styles from "../quotation.module.css";
import QuotationSelect from "./QuotationSelect";
import { useSessionUser } from "../../../store/session.store";
import { PERMISSIONS } from "../../../constants/permission.constant";
import InlineError from "../../../components/InlineError/InlineError";
import { hasPermission } from "../../../utilities/permission.utility";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import type { IQuotation } from "../../../interfaces/quotation.interface";
import { formatApartmentCredit } from "../../../utilities/apartment-commercial.utility";
import { useProjectQuery, useSharedDocumentQuery } from "../../../hooks/queries/project.query";

interface IQuotationApartmentContextProps {
  readOnly: boolean;
  disabled: boolean;
  apartmentId: string;
  offerType: IQuotation["apartmentOfferType"];
  onChange: (type: IQuotation["apartmentOfferType"]) => void;
}

const offerTypes = [
  { value: "", label: "לא נבחר" },
  { value: "standard", label: "סטנדרט" },
  { value: "upgrade", label: "שדרוג" },
] as const;

const QuotationApartmentContext: FC<IQuotationApartmentContextProps> = ({
  apartmentId,
  readOnly,
  disabled,
  offerType,
  onChange,
}) => {
  const user = useSessionUser();
  const canReadProject = hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const canReadDrive = hasPermission(user, PERMISSIONS.DRIVE_READ);
  const apartment = useProjectQuery(canReadProject ? apartmentId : null);
  const standard = useSharedDocumentQuery(apartmentId, canReadProject && canReadDrive);
  const file = standard.data?.file;

  if (!canReadProject) return null;

  return (
    <Box component="section" className={styles.row} aria-label="נתוני דירה להצעה">
      {apartment.isLoading && <LoadingState label="טוען נתוני דירה..." />}
      {apartment.isError && <InlineError message={getApiErrorMessage(apartment.error)} />}
      {apartment.data && (
        <Box component="span">
          זיכוי יזם{" "}
          <Box component="bdi">{formatApartmentCredit(apartment.data.apartmentCredit ?? null)}</Box>
        </Box>
      )}
      {file && (
        <Box component="a" href={file.url} target="_blank" rel="noopener noreferrer">
          מסמך מפרויקט האב
        </Box>
      )}
      {readOnly ? (
        offerType && (
          <Box component="span">{offerTypes.find(item => item.value === offerType)?.label}</Box>
        )
      ) : (
        <QuotationSelect
          disabled={disabled}
          label="סוג הצעה לדירה"
          value={offerType ?? ""}
          items={[...offerTypes]}
          onChange={event => {
            const type = event.target.value;
            onChange(type === "standard" || type === "upgrade" ? type : null);
          }}
        />
      )}
    </Box>
  );
};

export default QuotationApartmentContext;
