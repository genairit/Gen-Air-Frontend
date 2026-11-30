import type { FC } from "react";
import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import { useStyles } from "./ProjectQuotationCard.style";
import { useNavigate, generatePath } from "react-router-dom";
import badgeStyles from "../../quotations/quotation.module.css";
import { ROUTE_PATHS } from "../../../constants/routes.constant";
import { SURFACE_DEPTHS } from "../../../constants/surface.constant";
import { formatRelativeTime } from "../../../utilities/date.utility";
import { quotationMoney } from "../../../utilities/quotation.utility";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { purchaseBillStatus } from "../../../utilities/project-purchase.utility";
import { PROJECT_PURCHASE_COPY } from "../../../constants/project-purchase.constant";
import { PROJECT_QUOTATIONS_COPY } from "../../../constants/quotation-sharing.constant";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { useProjectBoqDocumentsQuery } from "../../../hooks/queries/project-boq.query";

interface IProjectPurchaseDocumentsProps {
  projectId: string;
}

const ProjectPurchaseDocuments: FC<IProjectPurchaseDocumentsProps> = ({ projectId }) => {
  const styles = useStyles();
  const page = usePageStyles();
  const navigate = useNavigate();
  const query = useProjectBoqDocumentsQuery(projectId);
  const bills = query.data ?? [];
  const isEmpty = query.isSuccess && bills.length === 0;
  const openBill = (): void => {
    navigate(generatePath(ROUTE_PATHS.PROJECT_BOQ, { projectId }));
  };
  const retry = async (): Promise<void> => {
    await query.refetch();
  };

  return (
    <Box component="section" aria-label={PROJECT_PURCHASE_COPY.TITLE} sx={page.stack({ gap: "12px" })}>
      {query.isPending && <LoadingState label={PROJECT_PURCHASE_COPY.LOADING} />}
      {query.isError && (
        <Box sx={page.row({ gap: "8px" })}>
          <InlineError message={getApiErrorMessage(query.error)} />
          <Button
            size="compact"
            onClick={retry}
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={PROJECT_PURCHASE_COPY.RETRY}
          />
        </Box>
      )}
      {isEmpty && (
        <Box role="status" sx={page.caption}>
          {PROJECT_PURCHASE_COPY.EMPTY}
        </Box>
      )}
      {bills.length > 0 && (
        <Box sx={styles.grid}>
          {bills.map(bill => {
            const status = purchaseBillStatus(bill);

            return (
              <Card
                gap="12px"
                key={bill.id}
                sx={styles.card}
                onClick={openBill}
                depth={SURFACE_DEPTHS.FLAT}
                ariaLabel={PROJECT_PURCHASE_COPY.CARD_LABEL(bill.name, status.label)}
              >
                <Box sx={styles.header}>
                  <Box sx={styles.identity}>
                    <Box component="bdi" sx={styles.number}>
                      {bill.name}
                    </Box>
                    {bill.createdByName && (
                      <Box component="bdi" sx={styles.customer}>
                        {bill.createdByName}
                      </Box>
                    )}
                    <Box component="span" sx={styles.customer}>
                      {PROJECT_PURCHASE_COPY.LINES(bill.lineCount)}
                    </Box>
                  </Box>
                  <Box component="span" className={badgeStyles.badge} data-status={status.status}>
                    {status.label}
                  </Box>
                </Box>
                <Box sx={styles.footer}>
                  <Box component="bdi" sx={styles.amount}>
                    {quotationMoney(bill.estimatedTotal)}
                  </Box>
                  <Box component="time" sx={styles.updated} dateTime={bill.updatedAt}>
                    {PROJECT_QUOTATIONS_COPY.UPDATED} {formatRelativeTime(bill.updatedAt)}
                  </Box>
                </Box>
              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default ProjectPurchaseDocuments;
