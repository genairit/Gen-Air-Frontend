import {
  hasDeveloperCredit,
  withDeveloperCredit,
} from "../../../utilities/quotation-credit.utility";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import styles from "../quotation.module.css";
import Tabs from "../../../components/Tabs/Tabs";
import QuotationDocument from "./QuotationDocument";
import QuotationItemsTable from "./QuotationItemsTable";
import { TAB_MODES } from "../../../constants/tabs.constant";
import QuotationApartmentContext from "./QuotationApartmentContext";
import type { IQuotation } from "../../../interfaces/quotation.interface";
import { QUOTATION_WORKSPACE_TABS } from "../../../constants/quotation.constant";
import { QuotationPricingProvider } from "../../../contexts/quotation-pricing.context";
import { QUOTATION_PROJECT_KIND } from "../../../constants/quotation-sharing.constant";

interface IQuotationWorkspaceProps {
  disabled: boolean;
  readOnly: boolean;
  quotation: IQuotation;
  onChange: (quotation: IQuotation) => void;
}

const QuotationWorkspace: FC<IQuotationWorkspaceProps> = ({
  quotation,
  disabled,
  readOnly,
  onChange,
}) => {
  const [activeTab, setActiveTab] = useState("items");
  return (
    <QuotationPricingProvider value={quotation.developerPercent ?? "0"}>
      <Box component="div" className={styles.workspace} data-active-pane={activeTab}>
        <Box component="div" className={styles.workspaceTabs}>
          <Tabs
            isFullWidth
            activeId={activeTab}
            mode={TAB_MODES.TABS}
            onChange={setActiveTab}
            ariaLabel="תצוגת ההצעה"
            items={QUOTATION_WORKSPACE_TABS}
          />
        </Box>
        <Box component="div" className={styles.workspacePanes}>
          <Box component="section" aria-label="פריטי ההצעה" className={styles.itemsPane}>
            {quotation.primaryProject?.kind === QUOTATION_PROJECT_KIND.APARTMENT &&
              quotation.primaryProject.id === quotation.projectId && (
                <QuotationApartmentContext
                  disabled={disabled}
                  readOnly={readOnly}
                  offerType={quotation.apartmentOfferType}
                  apartmentId={quotation.primaryProject.id}
                  creditApplied={hasDeveloperCredit(quotation)}
                  onChange={apartmentOfferType => onChange({ ...quotation, apartmentOfferType })}
                  onAddCredit={(item, amount) =>
                    onChange(withDeveloperCredit(quotation, item, amount))
                  }
                />
              )}
            <QuotationItemsTable
              readOnly={readOnly}
              disabled={disabled}
              onChange={onChange}
              quotation={quotation}
            />
          </Box>
          <Box component="section" aria-label="מסמך ההצעה" className={styles.documentPane}>
            <QuotationDocument quotation={quotation} />
          </Box>
        </Box>
      </Box>
    </QuotationPricingProvider>
  );
};

export default QuotationWorkspace;
