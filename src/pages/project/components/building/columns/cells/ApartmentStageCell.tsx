import {
  APARTMENT_ROW_COPY,
  APARTMENT_PAGE_COPY,
} from "../../../../../../constants/apartment.constant";

import type { FC } from "react";
import { Box } from "@mui/material";
import ApartmentStageChip from "../../ApartmentStageChip";
import { useSessionUser } from "../../../../../../store/session.store";
import { PERMISSIONS } from "../../../../../../constants/permission.constant";
import SelectField from "../../../../../../components/SelectField/SelectField";
import { hasPermission } from "../../../../../../utilities/permission.utility";
import InlineError from "../../../../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../../../../utilities/api-error.utility";
import { useStageReasonGate } from "../../../../../../hooks/stage-reason-gate.hook";
import { STAGE_REASON_COPY } from "../../../../../../constants/project-stage.constant";
import StageReasonPopup from "../../../../../../components/StageReasonPopup/StageReasonPopup";
import type { IApiProject, IApiProjectStage } from "../../../../../../interfaces/api.interface";
import { useMoveApartmentsMutation } from "../../../../../../hooks/mutations/apartment.mutation";

interface IApartmentStageCellProps {
  apartment: IApiProject;
  stages: IApiProjectStage[];
}

const stopRowClick = (event: { stopPropagation: () => void }) => event.stopPropagation();

const ApartmentStageCell: FC<IApartmentStageCellProps> = ({ apartment, stages }) => {
  const user = useSessionUser();
  const moveMutation = useMoveApartmentsMutation();
  const apartmentIds = [apartment.id];

  const stageGate = useStageReasonGate({
    onCancel: moveMutation.reset,
    moveWithReason: move => moveMutation.mutateAsync({ ...move, apartmentIds }),
    moveToStage: stageId => moveMutation.mutate({ stageId, apartmentIds }),
  });

  if (!hasPermission(user, PERMISSIONS.PROJECTS_STATUS_CHANGE)) {
    return <ApartmentStageChip stages={stages} apartment={apartment} />;
  }

  return (
    <Box sx={{ minWidth: 0 }} onClick={stopRowClick}>
      <SelectField
        compact
        value={apartment.stageId}
        disabled={moveMutation.isPending}
        ariaLabel={APARTMENT_ROW_COPY.CHANGE_STATUS}
        onChange={event => stageGate.requestStage(event.target.value)}
        items={stages.map(stage => ({ value: stage.id, label: stage.name }))}
      />
      {moveMutation.isError && !stageGate.isReasonOpen && (
        <InlineError message={getApiErrorMessage(moveMutation.error)} />
      )}
      <StageReasonPopup
        open={stageGate.isReasonOpen}
        title={STAGE_REASON_COPY.TITLE}
        onCancel={stageGate.cancelReason}
        onConfirm={stageGate.confirmReason}
        contextText={APARTMENT_PAGE_COPY.WAITING_REASON_CONTEXT}
      />
    </Box>
  );
};

export default ApartmentStageCell;
