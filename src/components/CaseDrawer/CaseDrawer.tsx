import {
  buildTaskPath,
  buildProjectPath,
  buildProjectTabPath,
} from "../../utilities/route.utility";

import type { FC } from "react";
import Card from "../Card/Card";
import Chip from "../Chip/Chip";
import Button from "../Button/Button";
import { Box, Drawer } from "@mui/material";
import { useNavigate } from "react-router-dom";
import SelectField from "../SelectField/SelectField";
import InlineError from "../InlineError/InlineError";
import TaskStatusChip from "../TaskStatusChip/TaskStatusChip";
import { CHIP_VARIANTS } from "../../constants/chip.constant";
import { useUsersQuery } from "../../hooks/queries/user.query";
import { useProjectQuery } from "../../hooks/queries/project.query";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { useEngineeringFile } from "../../hooks/engineering-file.hook";
import { BUTTON_VARIANTS } from "../Button/constants/button.constants";
import ProjectChecklist from "../../pages/project/components/ProjectChecklist";
import { CASE_DRAWER_COPY, CASE_DRAWER_SLOTS } from "../../constants/case-drawer.constant";
import { TASK_TYPES, TASK_TYPE_LABELS, type TaskType } from "../../constants/task-type.constant";

interface ICaseDrawerProps {
  projectId: string;
  onClose: () => void;
}

const NO_FILTER = { search: "", role: null };
const NONE = "";

/** The client's file ("תיק לקוח"): the people on it and one card per work slot, from anywhere in the app. */
const CaseDrawer: FC<ICaseDrawerProps> = ({ projectId, onClose }) => {
  const navigate = useNavigate();
  const project = useProjectQuery(projectId).data ?? null;
  const { summary, start, setHandler } = useEngineeringFile(projectId);
  const users = useUsersQuery(NO_FILTER);
  const file = summary.data ?? null;
  const people = (users.data ?? []).map(user => ({
    value: user.id,
    label: `${user.firstName} ${user.lastName}`.trim(),
  }));
  const canAssign = file?.actions.assignHandler === true;
  const place = [project?.parentProject?.name, project?.name].filter(Boolean).join(" · ");
  const error = summary.error ?? start.error ?? setHandler.error;
  const open = (taskId: string) => {
    onClose();
    navigate(buildTaskPath(taskId));
  };

  const slotLink = (type: TaskType) => {
    if (type === TASK_TYPES.QUOTATION && file?.quotation) {
      return {
        label: `${CASE_DRAWER_COPY.QUOTE} ${file.quotation.number}`,
        go: () => navigate(buildProjectTabPath(projectId, "quotations")),
      };
    }
    if (type === TASK_TYPES.PLANNING && file?.drawing) {
      return {
        label: `${CASE_DRAWER_COPY.PLAN} ${file.drawing.version}`,
        go: () => navigate(buildProjectTabPath(projectId, "plans")),
      };
    }

    return null;
  };

  return (
    <Drawer
      open
      anchor="left"
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: "100%", sm: 460 } } } }}
    >
      <Box
        role="dialog"
        aria-label={CASE_DRAWER_COPY.TITLE}
        sx={{ display: "grid", gap: 2, padding: 2 }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ flex: 1 }}>
            <Box component="b">
              {project?.customer?.name ?? project?.name ?? CASE_DRAWER_COPY.TITLE}
            </Box>
            <Box sx={{ fontSize: 12, color: "text.secondary" }}>{place}</Box>
          </Box>
          <Button
            size="compact"
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={CASE_DRAWER_COPY.OPEN_FILE}
            onClick={() => {
              onClose();
              navigate(buildProjectPath(projectId));
            }}
          />
          <Button
            size="compact"
            onClick={onClose}
            text={CASE_DRAWER_COPY.CLOSE}
            variant={BUTTON_VARIANTS.NEUTRAL}
          />
        </Box>
        {error && <InlineError message={getApiErrorMessage(error)} />}
        {file && (
          <Card gap="8px" ariaLabel={CASE_DRAWER_COPY.PEOPLE}>
            <SelectField
              compact
              value={file.ownerId ?? NONE}
              title={CASE_DRAWER_COPY.HANDLER}
              ariaLabel={CASE_DRAWER_COPY.HANDLER}
              disabled={!canAssign || setHandler.isPending}
              items={[{ value: NONE, label: CASE_DRAWER_COPY.NO_ONE }, ...people]}
              onChange={event =>
                setHandler.mutate({ kind: "case", userId: event.target.value || null })
              }
            />
            <SelectField
              compact
              title={CASE_DRAWER_COPY.BILLING}
              ariaLabel={CASE_DRAWER_COPY.BILLING}
              value={file.billingHandlerId ?? NONE}
              disabled={!canAssign || setHandler.isPending}
              items={[{ value: NONE, label: CASE_DRAWER_COPY.NO_ONE }, ...people]}
              onChange={event =>
                setHandler.mutate({ kind: "billing", userId: event.target.value || null })
              }
            />
            {canAssign && (
              <Box sx={{ fontSize: 12, color: "text.secondary" }}>
                {CASE_DRAWER_COPY.HANDLER_HINT}
              </Box>
            )}
          </Card>
        )}
        {file &&
          CASE_DRAWER_SLOTS.map(type => {
            const task = file.tasks.find(item => item.type === type);
            const link = slotLink(type);

            return (
              <Card gap="6px" key={type} ariaLabel={TASK_TYPE_LABELS[type]}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                  <Box component="b" sx={{ flex: 1 }}>
                    {TASK_TYPE_LABELS[type]}
                  </Box>
                  {task ? (
                    <>
                      <TaskStatusChip status={task.status} />
                      {task.owner && <Chip label={task.owner} variant={CHIP_VARIANTS.PLAIN} />}
                    </>
                  ) : (
                    <Chip variant={CHIP_VARIANTS.PLAIN} label={CASE_DRAWER_COPY.NOT_STARTED} />
                  )}
                </Box>
                {link && (
                  <Button
                    size="compact"
                    text={link.label}
                    onClick={link.go}
                    variant={BUTTON_VARIANTS.NEUTRAL}
                  />
                )}
                {type === TASK_TYPES.GENERAL && (
                  <ProjectChecklist file={file} projectId={projectId} />
                )}
                {task && type !== TASK_TYPES.GENERAL && (
                  <Button
                    size="compact"
                    onClick={() => open(task.id)}
                    text={CASE_DRAWER_COPY.DETAILS}
                    variant={BUTTON_VARIANTS.NEUTRAL}
                  />
                )}
                {!task && type !== TASK_TYPES.GENERAL && file.actions.start && (
                  <Button
                    size="compact"
                    disabled={start.isPending}
                    text={CASE_DRAWER_COPY.START}
                    variant={BUTTON_VARIANTS.PRIMARY}
                    onClick={() => start.mutate(type, { onSuccess: result => open(result.id) })}
                  />
                )}
              </Card>
            );
          })}
      </Box>
    </Drawer>
  );
};

export default CaseDrawer;
