import type { FC } from "react";
import { Box } from "@mui/material";
import Button from "./QuotationButton";
import styles from "../quotation.module.css";
import { EQUIPMENT_ROLE } from "../../../constants/quotation.constant";
import { CONDENSER_COPY } from "../../../constants/quotation-condenser.constant";
import { useQuotationCatalogueQuery } from "../../../hooks/queries/quotation.query";
import type { ICatalogueItem, IQuotationSection } from "../../../interfaces/quotation.interface";
import {
  recommendCondenser,
  sectionIndoorBtu,
} from "../../../utilities/quotation-condenser.utility";

interface IQuotationCondenserHintProps {
  disabled: boolean;
  section: IQuotationSection;
  onAdd: (item: ICatalogueItem) => void;
}
const QuotationCondenserHint: FC<IQuotationCondenserHintProps> = ({ section, disabled, onAdd }) => {
  const indoor = sectionIndoorBtu(section);
  const catalogue = useQuotationCatalogueQuery(
    {
      brand: section.brand ?? "",
      systemType: section.systemType,
      equipmentRole: EQUIPMENT_ROLE.OUTDOOR,
    },
    Boolean(section.brand),
  );
  const recommended = recommendCondenser(catalogue.data ?? [], indoor);

  return (
    <Box component="div" className={styles.row}>
      <Box component="b">
        {CONDENSER_COPY.MISSING} · {section.title}
      </Box>
      {recommended ? (
        <>
          <Box component="span">
            {CONDENSER_COPY.RECOMMENDED}: {recommended.sku} ({recommended.capacityBtu} BTU)
          </Box>
          <Button
            size="compact"
            disabled={disabled}
            text={CONDENSER_COPY.ADD}
            onClick={() => onAdd(recommended)}
          />
        </>
      ) : (
        catalogue.isSuccess && <Box component="span">{CONDENSER_COPY.NONE_FOUND}</Box>
      )}
    </Box>
  );
};
export default QuotationCondenserHint;
