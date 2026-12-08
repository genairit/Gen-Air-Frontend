import {
  PROJECT_BILLING_COPY,
  MILESTONE_TRIGGER_TITLE,
  MILESTONE_TRIGGER_LABELS,
} from "../../../../constants/project-billing.constant";

import {
  useProjectBillingQuery,
  useProjectDeveloperOrdersQuery,
} from "../../../../hooks/queries/project-billing.query";

import {
  fromApiMilestones,
  isMilestoneTotalComplete,
} from "../../../../utilities/project-collection.utility";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import BillingItemCard from "./BillingItemCard";
import MilestonesDialog from "./MilestonesDialog";
import BillingQueryState from "./BillingQueryState";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Chip from "../../../../components/Chip/Chip";
import Button from "../../../../components/Button/Button";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import type { IApiMilestone } from "../../../../interfaces/project-billing.interface";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";
import { useReplaceMilestonesMutation } from "../../../../hooks/mutations/project-billing.mutation";

interface IMilestonesCardProps {
  canEdit: boolean;
  projectId: string;
}

const MilestonesCard: FC<IMilestonesCardProps> = ({ projectId, canEdit }) => {
  const styles = usePageStyles();
  const billingQuery = useProjectBillingQuery(projectId);
  const ordersQuery = useProjectDeveloperOrdersQuery(projectId);
  const replaceMutation = useReplaceMilestonesMutation(projectId);
  const [isEditing, setIsEditing] = useState(false);

  const milestones = billingQuery.data?.milestones ?? [];
  const inputs = fromApiMilestones(milestones);
  const isEmpty = billingQuery.isSuccess && milestones.length === 0;
  const hasIncompleteTotal = milestones.length > 0 && !isMilestoneTotalComplete(inputs);
  const paymentTerms = ordersQuery.data?.details.paymentTerms ?? null;
  const editButton = canEdit && (
    <Button
      variant={BUTTON_VARIANTS.NEUTRAL}
      onClick={() => setIsEditing(true)}
      text={PROJECT_BILLING_COPY.EDIT_MILESTONES}
    />
  );

  const toggleReached = (milestone: IApiMilestone, isReached: boolean) =>
    replaceMutation.mutateAsync(
      inputs.map((input, index) =>
        milestones[index].id === milestone.id ? { ...input, isReached } : input,
      ),
    );

  const renderMilestone = (milestone: IApiMilestone) => (
    <BillingItemCard
      meta=""
      key={milestone.position}
      title={`${milestone.percent}% · ${milestone.label}`}
      badge={
        <Chip
          label={
            milestone.isReached
              ? PROJECT_BILLING_COPY.MILESTONE_REACHED
              : PROJECT_BILLING_COPY.MILESTONE_PENDING
          }
        />
      }
      actions={
        canEdit ? (
          <CheckBox
            disabled={replaceMutation.isPending}
            value={milestone.isReached}
            text={PROJECT_BILLING_COPY.MILESTONE_REACHED}
            onChange={isReached => toggleReached(milestone, isReached)}
          />
        ) : null
      }
    >
      <Box component="bdi">{`${PROJECT_BILLING_COPY.MILESTONE_AMOUNT}: ${formatMoney(milestone.amount)}`}</Box>
      <Box component="span" sx={styles.caption}>
        {`${MILESTONE_TRIGGER_TITLE}: ${MILESTONE_TRIGGER_LABELS[milestone.triggerEvent] ?? ""}`}
      </Box>
    </BillingItemCard>
  );

  return (
    <Card gap="16px">
      <CardHeader
        action={editButton}
        icon={ICON_NAMES.INVOICE}
        title={PROJECT_BILLING_COPY.MILESTONES_TITLE}
      />
      <BillingQueryState error={billingQuery.error} isPending={billingQuery.isPending} />
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {PROJECT_BILLING_COPY.MILESTONES_EMPTY}
        </Box>
      )}
      {hasIncompleteTotal && (
        <Box component="span" sx={styles.caption}>
          {PROJECT_BILLING_COPY.MILESTONES_NOT_100}
        </Box>
      )}
      <Box sx={styles.stack({ gap: "10px" })}>{milestones.map(renderMilestone)}</Box>
      {isEditing && (
        <MilestonesDialog
          milestones={inputs}
          projectId={projectId}
          paymentTerms={paymentTerms}
          onClose={() => setIsEditing(false)}
        />
      )}
    </Card>
  );
};

export default MilestonesCard;
