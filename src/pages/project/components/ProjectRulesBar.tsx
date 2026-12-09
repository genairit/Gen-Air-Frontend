import type { FC } from "react";
import type { IApiProject } from "../../../interfaces/api.interface";
import NoticeBanner from "../../../components/NoticeBanner/NoticeBanner";
import { PROJECT_RULES_COPY } from "../../../constants/project-page.constant";
import { PROJECT_CONSTRAINT_COPY } from "../../../constants/project-constraints.constant";
import { NOTICE_VARIANTS } from "../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

interface IProjectRulesBarProps {
  project: IApiProject;
}

/** What every person opening the file should see first: the building notes, the file's own notes and the lighting lowering. */
const ProjectRulesBar: FC<IProjectRulesBarProps> = ({ project }) => {
  const lines = [
    project.parentNotes?.trim()
      ? `${PROJECT_RULES_COPY.BUILDING}: ${project.parentNotes.trim()}`
      : null,
    project.notes?.trim() ? `${PROJECT_RULES_COPY.NOTES}: ${project.notes.trim()}` : null,
    project.hasGeneralLightingCeilingLowering
      ? `${PROJECT_RULES_COPY.LOWERING}: ${
          project.generalLightingCeilingLoweringHeight ?? ""
        } ${PROJECT_CONSTRAINT_COPY.HEIGHT_UNIT}`.trim()
      : null,
  ].filter((line): line is string => line !== null);

  if (lines.length === 0) return null;

  return (
    <NoticeBanner lines={lines} variant={NOTICE_VARIANTS.info} title={PROJECT_RULES_COPY.TITLE} />
  );
};

export default ProjectRulesBar;
