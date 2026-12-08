import type { FC } from "react";
import { useState } from "react";
import { Box, Link, Checkbox, FormControlLabel } from "@mui/material";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { TASK_CLOSE_COPY } from "../../../constants/task-close.constant";
import { useProjectDriveQuery } from "../../../hooks/queries/project.query";
import { findPlanFiles, driveFolderUrl } from "../../../utilities/plan-file.utility";

interface IPlanDoneDialogProps {
  context: string;
  onClose: () => void;
  projectId: string | null;
  checklist: readonly string[];
  onConfirm: (items: string[]) => void | Promise<void>;
}

/** Completing a plan task: every checklist step must be ticked first. */
export const TaskPlanDoneDialog: FC<IPlanDoneDialogProps> = ({
  context,
  projectId,
  checklist,
  onClose,
  onConfirm,
}) => {
  const drive = useProjectDriveQuery(projectId ?? "", null, Boolean(projectId));
  const planFiles = findPlanFiles(drive.data?.files ?? []);
  const steps = [...checklist, TASK_CLOSE_COPY.PLAN_DRIVE, TASK_CLOSE_COPY.PLAN_SENT];
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const toggle = (step: string) =>
    setTicked(current => {
      const next = new Set(current);
      if (!next.delete(step)) next.add(step);
      return next;
    });
  return (
    <GenericPopup
      open
      onClose={onClose}
      closeAfterAction={false}
      title={TASK_CLOSE_COPY.PLAN_TITLE}
      guidelines={`${context} · ${TASK_CLOSE_COPY.PLAN_HINT}`}
      buttons={{
        primary: {
          text: TASK_CLOSE_COPY.PLAN_CONFIRM,
          isDisabled: ticked.size < steps.length,
          onClick: async () => {
            await onConfirm(steps);
            onClose();
          },
        },
        secondary: { text: TASK_CLOSE_COPY.CANCEL, onClick: onClose },
      }}
      content={
        <Box role="group" aria-label="סעיפי סגירה" sx={{ display: "grid", gap: 0.5 }}>
          {steps.map(step => (
            <Box key={step}>
              <FormControlLabel
                label={step}
                control={<Checkbox checked={ticked.has(step)} onChange={() => toggle(step)} />}
              />
              {step === TASK_CLOSE_COPY.PLAN_DRIVE && (
                <Box sx={{ marginInlineStart: 4, fontSize: 13 }}>
                  {drive.data ? (
                    <>
                      <Link
                        href={driveFolderUrl(drive.data.folderId)}
                        target="_blank"
                        rel="noopener"
                      >
                        {TASK_CLOSE_COPY.DRIVE_OPEN}
                      </Link>
                      {" · "}
                      {planFiles.count > 0
                        ? `נמצאו ${planFiles.count} קבצי תוכנית, האחרון: ${planFiles.latest}`
                        : TASK_CLOSE_COPY.DRIVE_NO_FILE}
                    </>
                  ) : drive.isPending && projectId ? (
                    TASK_CLOSE_COPY.DRIVE_CHECKING
                  ) : (
                    TASK_CLOSE_COPY.DRIVE_NO_FOLDER
                  )}
                </Box>
              )}
            </Box>
          ))}
        </Box>
      }
    />
  );
};

interface ISendNextDialogProps {
  onOpen: () => void;
  onClose: () => void;
  quotationNumber: string;
}

/** Completing a quote task whose quote has not gone out: send the quote on instead of closing. */
export const TaskSendNextDialog: FC<ISendNextDialogProps> = ({
  quotationNumber,
  onClose,
  onOpen,
}) => (
  <GenericPopup
    open
    onClose={onClose}
    title={TASK_CLOSE_COPY.SEND_TITLE}
    guidelines={`הצעה ${quotationNumber}: ${TASK_CLOSE_COPY.SEND_TEXT}`}
    buttons={{
      primary: { text: TASK_CLOSE_COPY.SEND_OPEN, onClick: onOpen },
      secondary: { text: TASK_CLOSE_COPY.CANCEL, onClick: onClose },
    }}
  />
);
