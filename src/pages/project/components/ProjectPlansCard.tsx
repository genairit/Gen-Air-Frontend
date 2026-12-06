import {
  useDrawingOrders,
  useEngineeringDrawingsQuery,
} from "../../../hooks/queries/engineering-drawing.query";

import { useState } from "react";
import { Box } from "@mui/material";
import ProjectPlanCard from "./ProjectPlanCard";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import { useStyles } from "./ProjectQuotationCard.style";
import EngineeringDrawingReview from "./EngineeringDrawingReview";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { PROJECT_PLANS_COPY } from "../../../constants/project-plans.constant";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";

interface IProjectPlansCardProps {
  projectId: string;
  constraints?: string;
}

const ProjectPlansCard = ({ projectId, constraints }: IProjectPlansCardProps) => {
  const styles = useStyles();
  const page = usePageStyles();
  const query = useEngineeringDrawingsQuery(projectId);
  const [openId, setOpenId] = useState<string | null>(null);
  const drawings = query.data ?? [];
  const linked = drawings.some(drawing => drawing.quotationId);
  const orders = useDrawingOrders(projectId, linked);
  const numbers = new Map((orders.data ?? []).map(order => [order.id, order.number]));
  const opened = drawings.find(drawing => drawing.id === openId) ?? null;
  const close = () => setOpenId(null);

  return (
    <Box component="section" sx={page.stack({ gap: "12px" })} aria-label={PROJECT_PLANS_COPY.TITLE}>
      {query.isPending && <LoadingState label={PROJECT_PLANS_COPY.LOADING} />}
      {query.isError && (
        <>
          <InlineError message={getApiErrorMessage(query.error)} />
          <Button
            text={PROJECT_PLANS_COPY.RETRY}
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => {
              void query.refetch();
            }}
          />
        </>
      )}
      {query.isSuccess && drawings.length === 0 && (
        <Box component="span" sx={page.caption}>
          {PROJECT_PLANS_COPY.EMPTY}
        </Box>
      )}
      {drawings.length > 0 && (
        <Box sx={styles.grid}>
          {drawings.map(drawing => (
            <ProjectPlanCard
              key={drawing.id}
              drawing={drawing}
              onOpen={() => setOpenId(drawing.id)}
              quotationNumber={(drawing.quotationId && numbers.get(drawing.quotationId)) || null}
            />
          ))}
        </Box>
      )}
      {opened && (
        <GenericPopup
          open
          maxWidth="lg"
          align="start"
          onClose={close}
          closeAfterAction={false}
          title={PROJECT_PLANS_COPY.POPUP_TITLE}
          buttons={{ primary: { text: PROJECT_PLANS_COPY.DONE, onClick: close } }}
          content={
            <Card ariaLabel={PROJECT_PLANS_COPY.POPUP_TITLE}>
              <EngineeringDrawingReview
                key={opened.id}
                drawing={opened}
                projectId={projectId}
                constraints={constraints}
                isLatest={opened.id === drawings[0].id}
              />
            </Card>
          }
        />
      )}
    </Box>
  );
};
export default ProjectPlansCard;
