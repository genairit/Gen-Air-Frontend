import { Box } from "@mui/material";
import Button from "../../../components/Button/Button";
import { theme } from "../../../constants/theme.constants";
import { useLocation, useNavigate } from "react-router-dom";
import InlineError from "../../../components/InlineError/InlineError";
import { TASK_STATUS_LABELS } from "../../../constants/task.constant";
import { formatDateInputDisplay } from "../../../utilities/date.utility";
import { useEngineeringFile } from "../../../hooks/engineering-file.hook";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import type { IEngineeringFile } from "../../../interfaces/engineering-file.interface";
import { buildTaskPath, projectQuotationOrigin } from "../../../utilities/route.utility";

interface IProjectSlotActionProps {
  projectId: string;
  file: IEngineeringFile;
  type: "quotation" | "planning";
}

const SLOT_LABELS = { quotation: "הצעת מחיר", planning: "תוכנית" };

const ProjectSlotAction = ({ type, projectId, file }: IProjectSlotActionProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { start } = useEngineeringFile(projectId);
  const task = file.tasks.find(item => item.type === type);
  if (!task && !file.actions.start) return null;

  const origin = projectQuotationOrigin(location, true);
  const open = (id: string) =>
    navigate(buildTaskPath(id), {
      state: {
        taskProjectReturnTo: origin.quotationReturnTo,
        buildingSearch: origin.buildingSearch,
      },
    });
  return (
    <Box sx={{ display: "grid", gap: 0.25, justifyItems: "start" }}>
      <Button
        size="compact"
        variant="neutral"
        disabled={start.isPending}
        text={task ? "פתיחת משימה" : "התחלת טיפול"}
        ariaLabel={task ? `פתיחת משימת ${SLOT_LABELS[type]}` : `התחלת טיפול · ${SLOT_LABELS[type]}`}
        onClick={() => {
          if (task) open(task.id);
          else start.mutate(type, { onSuccess: result => open(result.id) });
        }}
      />
      {task && (
        <Box sx={{ color: theme.palette.textMuted, fontSize: 12 }}>
          {[
            TASK_STATUS_LABELS[task.status],
            task.owner,
            task.waitingFor && `ממתין לתשובת ${task.waitingFor}`,
            task.followUpAt && `מעקב ${formatDateInputDisplay(task.followUpAt.slice(0, 10))}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </Box>
      )}
      {start.isError && <InlineError message={getApiErrorMessage(start.error)} />}
    </Box>
  );
};

export default ProjectSlotAction;
