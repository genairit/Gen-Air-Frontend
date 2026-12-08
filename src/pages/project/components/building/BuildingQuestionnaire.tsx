import type { FC } from "react";
import BuildingQuestionnaireCard from "./BuildingQuestionnaireCard";
import InlineError from "../../../../components/InlineError/InlineError";
import LoadingState from "../../../../components/LoadingState/LoadingState";
import { QUESTIONNAIRE_COPY } from "../../../../constants/project-questionnaire.constant";
import { useProjectQuestionnaireQuery } from "../../../../hooks/queries/project-questionnaire.query";

interface IBuildingQuestionnaireProps {
  canEdit: boolean;
  projectId: string;
}

/** Loads the stored answers, then hands them to the form (which keeps its own draft). */
const BuildingQuestionnaire: FC<IBuildingQuestionnaireProps> = ({ projectId, canEdit }) => {
  const query = useProjectQuestionnaireQuery(projectId);

  if (query.isPending) return <LoadingState />;
  if (query.isError) return <InlineError message={QUESTIONNAIRE_COPY.LOAD_ERROR} />;

  return (
    <BuildingQuestionnaireCard
      canEdit={canEdit}
      projectId={projectId}
      initial={query.data.answers}
      key={query.data.updatedAt ?? "new"}
    />
  );
};

export default BuildingQuestionnaire;
