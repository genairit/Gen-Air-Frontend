import { Menu, MenuItem } from "@mui/material";
import { formatStageLabel } from "../../../utilities/text.utility";
import type { IApiProject } from "../../../interfaces/api.interface";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useStageReasonGate } from "../../../hooks/stage-reason-gate.hook";
import { useProjectStagesQuery } from "../../../hooks/queries/project.query";
import { PROJECT_PAGE_COPY } from "../../../constants/project-page.constant";
import { STAGE_REASON_COPY } from "../../../constants/project-stage.constant";
import StageReasonPopup from "../../../components/StageReasonPopup/StageReasonPopup";
import { useMoveProjectStageMutation } from "../../../hooks/mutations/project.mutation";

interface IProjectCardStageMenuProps {
  anchor: HTMLElement;
  onClose: () => void;
  project: IApiProject;
}

const ProjectCardStageMenu = ({ project, anchor, onClose }: IProjectCardStageMenuProps) => {
  const stages = useProjectStagesQuery();
  const move = useMoveProjectStageMutation();
  const gate = useStageReasonGate({
    onCancel: onClose,
    moveToStage: stageId => move.mutate({ projectId: project.id, stageId }, { onSuccess: onClose }),
    moveWithReason: async change => {
      await move.mutateAsync({ projectId: project.id, ...change });
      onClose();
    },
  });
  const error = stages.error ?? move.error;
  return (
    <>
      <Menu
        anchorEl={anchor}
        open={!gate.isReasonOpen}
        slotProps={{ list: { "aria-label": PROJECT_PAGE_COPY.STAGE_TITLE } }}
        onClose={() => {
          if (!move.isPending) onClose();
        }}
      >
        {stages.data?.map(stage => (
          <MenuItem
            key={stage.id}
            disabled={move.isPending}
            selected={stage.id === project.stageId}
            onClick={() => (stage.id === project.stageId ? onClose() : gate.requestStage(stage.id))}
          >
            {formatStageLabel(stage.name)}
          </MenuItem>
        ))}
        {stages.isPending && <MenuItem disabled>טוען שלבים…</MenuItem>}
        {error && (
          <MenuItem disabled>
            <InlineError message={getApiErrorMessage(error)} />
          </MenuItem>
        )}
      </Menu>
      <StageReasonPopup
        open={gate.isReasonOpen}
        onCancel={gate.cancelReason}
        onConfirm={gate.confirmReason}
        title={STAGE_REASON_COPY.TITLE}
        contextText={PROJECT_PAGE_COPY.WAITING_REASON_CONTEXT}
      />
    </>
  );
};
export default ProjectCardStageMenu;
