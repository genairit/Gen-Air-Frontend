import type { FC } from "react";
import type { IApiProject } from "../../../interfaces/api.interface";
import { getProjectKind } from "../../../utilities/apartment.utility";
import NoticeBanner from "../../../components/NoticeBanner/NoticeBanner";
import { PROJECT_RULES_COPY } from "../../../constants/project-page.constant";
import { questionnaireFacts } from "../../../utilities/project-questionnaire.utility";
import { PROJECT_CONSTRAINT_COPY } from "../../../constants/project-constraints.constant";
import { useProjectQuestionnaireQuery } from "../../../hooks/queries/project-questionnaire.query";
import { NOTICE_VARIANTS } from "../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

interface IProjectRulesBarProps {
  project: IApiProject;
}

/** What every person opening the file should see first: the building notes, the file's own notes and the lighting lowering. */
const ProjectRulesBar: FC<IProjectRulesBarProps> = ({ project }) => {
  const buildingId =
    project.parentProjectId ?? (getProjectKind(project) === "building" ? project.id : null);
  const answers = useProjectQuestionnaireQuery(buildingId).data?.answers;
  const facts = questionnaireFacts(answers ?? null);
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
    project.isTama
      ? `${PROJECT_RULES_COPY.TAMA}${project.tamaNotes?.trim() ? `: ${project.tamaNotes.trim()}` : ""}`
      : null,
    ...facts,
  ].filter((line): line is string => line !== null);

  if (lines.length === 0) return null;

  return (
    <NoticeBanner lines={lines} variant={NOTICE_VARIANTS.info} title={PROJECT_RULES_COPY.TITLE} />
  );
};

export default ProjectRulesBar;
