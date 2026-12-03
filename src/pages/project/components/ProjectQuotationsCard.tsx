import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import { useStyles } from "./ProjectQuotationCard.style";
import ProjectQuotationCard from "./ProjectQuotationCard";
import { useLocation, useNavigate } from "react-router-dom";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { projectQuotationOrigin } from "../../../utilities/route.utility";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useProjectQuotationsQuery } from "../../../hooks/queries/quotation.query";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { PROJECT_QUOTATIONS_COPY } from "../../../constants/quotation-sharing.constant";
import { buildProjectQuotationPath } from "../../../utilities/quotation-sharing.utility";

interface IProjectQuotationsCardProps {
  orders?: boolean;
  projectId: string;
}

const ProjectQuotationsCard: FC<IProjectQuotationsCardProps> = ({ projectId, orders = false }) => {
  const styles = useStyles();
  const page = usePageStyles();
  const location = useLocation();
  const navigate = useNavigate();
  const quotationsQuery = useProjectQuotationsQuery(projectId);

  const pages = quotationsQuery.data?.pages ?? [];
  const quotations = pages
    .flatMap(page => page.items)
    .filter(quotation => (quotation.customerState === "accepted") === orders);
  const isEmpty =
    quotationsQuery.isSuccess && quotations.length === 0 && !quotationsQuery.hasNextPage;
  const returnState = projectQuotationOrigin(location);

  const retry = async () => {
    await quotationsQuery.refetch();
  };

  const loadMore = async () => {
    await quotationsQuery.fetchNextPage();
  };

  return (
    <Box
      component="section"
      sx={page.stack({ gap: "12px" })}
      aria-label={orders ? "הזמנות" : PROJECT_QUOTATIONS_COPY.TITLE}
    >
      {quotationsQuery.isPending && <LoadingState label={PROJECT_QUOTATIONS_COPY.LOADING} />}
      {quotationsQuery.isError && (
        <>
          <InlineError message={getApiErrorMessage(quotationsQuery.error)} />
          <Button
            onClick={retry}
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={PROJECT_QUOTATIONS_COPY.RETRY}
          />
        </>
      )}
      {isEmpty && (
        <Box component="span" sx={page.caption}>
          {orders ? "אין עדיין הצעות שאושרו על ידי הלקוח" : PROJECT_QUOTATIONS_COPY.EMPTY}
        </Box>
      )}
      {quotationsQuery.isSuccess && quotations.length === 0 && quotationsQuery.hasNextPage && (
        <Box component="span" sx={page.caption}>
          {orders ? "בדקו בעמוד הבא להזמנות נוספות" : "בדקו בעמוד הבא להצעות נוספות"}
        </Box>
      )}
      {quotations.length > 0 && (
        <Box sx={styles.grid}>
          {quotations.map(quotation => (
            <ProjectQuotationCard
              key={quotation.id}
              quotation={quotation}
              onOpen={() => navigate(buildProjectQuotationPath(quotation), { state: returnState })}
            />
          ))}
        </Box>
      )}
      {quotationsQuery.hasNextPage && (
        <Button
          onClick={loadMore}
          variant={BUTTON_VARIANTS.NEUTRAL}
          text={PROJECT_QUOTATIONS_COPY.LOAD_MORE}
          isLoading={quotationsQuery.isFetchingNextPage}
        />
      )}
    </Box>
  );
};
export default ProjectQuotationsCard;
