import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Chip from "../../../components/Chip/Chip";
import { useStyles } from "./ApartmentNotes.style";
import { Link, useLocation } from "react-router-dom";
import { useSessionUser } from "../../../store/session.store";
import { ICON_NAMES } from "../../../constants/icon.constant";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { hasTamaNote } from "../../../utilities/apartment.utility";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import { hasPermission } from "../../../utilities/permission.utility";
import { getApartmentBuildingPath } from "../../../utilities/route.utility";
import { questionnaireFacts } from "../../../utilities/project-questionnaire.utility";
import { QUESTIONNAIRE_COPY } from "../../../constants/project-questionnaire.constant";
import { APARTMENT_PAGE_COPY, BUILDING_PAGE_COPY } from "../../../constants/apartment.constant";
import { useProjectQuestionnaireQuery } from "../../../hooks/queries/project-questionnaire.query";

interface IParentNotesCardProps {
  apartment: IApiProject;
}

const ParentNotesCard: FC<IParentNotesCardProps> = ({ apartment }) => {
  const location = useLocation();
  const styles = useStyles();
  const pageStyles = usePageStyles();
  const parentNotes = apartment.parentNotes ?? null;
  const canRead = hasPermission(useSessionUser(), PERMISSIONS.PROJECTS_READ);
  const questionnaire = useProjectQuestionnaireQuery(apartment.parentProjectId, canRead);
  const facts = questionnaireFacts(questionnaire.data?.answers ?? null);

  return (
    <Card gap="16px">
      <CardHeader
        icon={ICON_NAMES.INFO}
        title={APARTMENT_PAGE_COPY.PARENT_NOTES_TITLE}
        action={<Chip label={APARTMENT_PAGE_COPY.READ_ONLY} />}
      />
      <Box sx={pageStyles.row({ gap: "8px" })}>
        {hasTamaNote(parentNotes) && <Chip label={BUILDING_PAGE_COPY.TAMA_BADGE} />}
        <Box component="span" sx={pageStyles.caption}>
          {APARTMENT_PAGE_COPY.PASSES_TO_ALL}
        </Box>
      </Box>
      <Box sx={styles.notesBox}>{parentNotes ?? BUILDING_PAGE_COPY.NO_NOTES}</Box>
      {facts.length > 0 && (
        <Box sx={styles.notesBox}>
          <Box component="b">{QUESTIONNAIRE_COPY.FACTS_TITLE}</Box>
          {facts.map(fact => (
            <Box key={fact}>{fact}</Box>
          ))}
        </Box>
      )}
      <Box
        component={Link}
        sx={styles.link}
        to={getApartmentBuildingPath(
          apartment.parentProjectId ?? "",
          location.state?.buildingSearch,
        )}
      >
        {APARTMENT_PAGE_COPY.OPEN_PARENT}
      </Box>
    </Card>
  );
};

export default ParentNotesCard;
