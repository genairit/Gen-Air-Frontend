import { Box } from "@mui/material";
import Chip from "../../components/Chip/Chip";
import { useNavigate } from "react-router-dom";
import { useStyles } from "./MyCasesPage.style";
import Button from "../../components/Button/Button";
import { Fragment, useState, type FC } from "react";
import { CHIP_VARIANTS } from "../../constants/chip.constant";
import type { IApiTask } from "../../interfaces/task.interface";
import { buildProjectPath } from "../../utilities/route.utility";
import TaskTypeChip from "../../components/TaskTypeChip/TaskTypeChip";
import { CASE_DRAWER_PARAM } from "../../utilities/context-bar.utility";
import { CASE_DRAWER_COPY } from "../../constants/case-drawer.constant";
import ProjectTaskInline from "../project/components/ProjectTaskInline";
import TaskStatusChip from "../../components/TaskStatusChip/TaskStatusChip";
import { openItemCount, type IMyCase } from "../../utilities/my-cases.utility";
import { BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";
import { MY_CASE_SECTION_ORDER, MY_CASE_SECTION_LABELS } from "../../constants/my-cases.constant";

interface IMyCaseSectionsProps {
  cases: IMyCase[];
  onOpen: (item: IMyCase) => void;
}

/** Cases grouped urgent / mine / waiting, each with slot chips that expand into the quick editor. */
const MyCaseSections: FC<IMyCaseSectionsProps> = ({ cases, onOpen }) => {
  const styles = useStyles();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setExpanded(current => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const renderChip = (task: IApiTask) => (
    <Box
      key={task.id}
      type="button"
      component="button"
      sx={styles.taskChip}
      onClick={() => toggle(task.id)}
      aria-expanded={expanded.has(task.id)}
    >
      <TaskTypeChip taskType={task.taskType} />
      <TaskStatusChip status={task.status} />
      {openItemCount(task) > 0 && (
        <Chip variant={CHIP_VARIANTS.PLAIN} label={`${openItemCount(task)}`} />
      )}
    </Box>
  );

  return (
    <>
      {MY_CASE_SECTION_ORDER.map(section => {
        const items = cases.filter(item => item.section === section);
        if (items.length === 0) return null;

        return (
          <Box key={section}>
            <Box sx={styles.sectionHeader}>
              <Box component="b" sx={styles.sectionTitle}>
                {MY_CASE_SECTION_LABELS[section]}
              </Box>
              <Chip label={`${items.length}`} variant={CHIP_VARIANTS.PLAIN} />
            </Box>
            {items.map(item => (
              <Fragment key={item.key}>
                <Box sx={styles.caseRow}>
                  <Box
                    type="button"
                    component="button"
                    sx={styles.caseHead}
                    onClick={() => onOpen(item)}
                  >
                    <Box sx={styles.caseTitle}>{item.title}</Box>
                    {item.place && <Box sx={styles.casePlace}>{item.place}</Box>}
                  </Box>
                  <Box sx={styles.chips}>{item.tasks.map(renderChip)}</Box>
                  {item.projectId && (
                    <Button
                      size="compact"
                      variant={BUTTON_VARIANTS.NEUTRAL}
                      text={CASE_DRAWER_COPY.CASE_BUTTON}
                      onClick={() =>
                        navigate(`${buildProjectPath(item.projectId ?? "")}?${CASE_DRAWER_PARAM}=1`)
                      }
                    />
                  )}
                </Box>
                {item.tasks
                  .filter(task => expanded.has(task.id))
                  .map(task => (
                    <Box key={task.id} sx={styles.inline}>
                      <ProjectTaskInline
                        task={task}
                        projectId={task.projectId ?? ""}
                        canEdit={Boolean(task.projectId)}
                      />
                    </Box>
                  ))}
              </Fragment>
            ))}
          </Box>
        );
      })}
    </>
  );
};

export default MyCaseSections;
