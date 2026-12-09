import type { FC } from "react";
import { Box } from "@mui/material";
import Button from "./QuotationButton";
import styles from "../quotation.module.css";
import QuotationSelect from "./QuotationSelect";
import { useSessionUser } from "../../../store/session.store";
import { PERMISSIONS } from "../../../constants/permission.constant";
import InlineError from "../../../components/InlineError/InlineError";
import { hasPermission } from "../../../utilities/permission.utility";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { QUOTATION_SYSTEM } from "../../../constants/quotation.constant";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useQuotationCatalogueQuery } from "../../../hooks/queries/quotation.query";
import { formatApartmentAmount } from "../../../utilities/apartment-commercial.utility";
import type { IQuotation, ICatalogueItem } from "../../../interfaces/quotation.interface";
import { useProjectQuery, useSharedDocumentQuery } from "../../../hooks/queries/project.query";
import { CREDIT_SKU, QUOTATION_CREDIT_COPY } from "../../../constants/quotation-credit.constant";

interface IQuotationApartmentContextProps {
  readOnly: boolean;
  disabled: boolean;
  apartmentId: string;
  creditApplied: boolean;
  offerType: IQuotation["apartmentOfferType"];
  onChange: (type: IQuotation["apartmentOfferType"]) => void;
  onAddCredit: (item: ICatalogueItem, amount: string) => void;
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
  creditApplied,
  onAddCredit,
}) => {
  const user = useSessionUser();
  const canReadProject = hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const canReadDrive = hasPermission(user, PERMISSIONS.DRIVE_READ);
  const apartment = useProjectQuery(canReadProject ? apartmentId : null);
  const standard = useSharedDocumentQuery(apartmentId, canReadProject && canReadDrive);
  const file = standard.data?.file;
  const creditItem = useQuotationCatalogueQuery(
    { search: CREDIT_SKU, systemType: QUOTATION_SYSTEM.GENERAL },
    !readOnly && canReadProject,
  ).data?.find(item => item.sku === CREDIT_SKU);
  const creditAmount = Number(apartment.data?.apartmentCredit ?? 0);

  if (!canReadProject) return null;

  return (
    <Box component="section" className={styles.row} aria-label="נתוני דירה להצעה">
      {apartment.isLoading && <LoadingState label="טוען נתוני דירה..." />}
      {apartment.isError && <InlineError message={getApiErrorMessage(apartment.error)} />}
      {apartment.data && (
        <Box component="span">
          זיכוי יזם{" "}
          <Box component="bdi">{formatApartmentAmount(apartment.data.apartmentCredit ?? null)}</Box>
        </Box>
      )}
      {!readOnly && (
        <Button
          size="compact"
          disabled={disabled || !creditItem || !(creditAmount > 0)}
          onClick={() => creditItem && onAddCredit(creditItem, String(creditAmount))}
          text={creditApplied ? QUOTATION_CREDIT_COPY.UPDATE : QUOTATION_CREDIT_COPY.ADD}
        />
      )}
      {!readOnly && (!creditItem || !(creditAmount > 0)) && (
        <Box component="small">
          {!creditItem ? QUOTATION_CREDIT_COPY.NO_ITEM : QUOTATION_CREDIT_COPY.NO_CREDIT}
        </Box>
      )}
      {file && (
        <Box component="a" href={file.url} target="_blank" rel="noopener noreferrer">
          מסמך מתיק האב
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
