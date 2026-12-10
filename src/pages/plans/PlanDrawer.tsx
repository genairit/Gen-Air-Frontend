import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import { buildProjectPath } from "../../utilities/route.utility";
import GenericPopup from "../../components/GenericPopup/GenericPopup";
import type { IPlanListEntry } from "../../interfaces/plan-list.interface";
import { PLAN_DRAWER_COPY } from "../../constants/engineering-drawing.constant";
import EngineeringDrawingPanel from "../project/components/EngineeringDrawingPanel";

interface IPlanDrawerProps {
  onClose: () => void;
  plan: IPlanListEntry;
}

/** Opens a plan from the plans list: the same plan panel as the project's plan tab, in a window. */
const PlanDrawer = ({ plan, onClose }: IPlanDrawerProps) => {
  const projectName = plan.parentProjectName ?? plan.projectName;
  const location = plan.parentProjectName ? plan.projectName : null;

  return (
    <GenericPopup
      open
      align="start"
      maxWidth="lg"
      onClose={onClose}
      closeAfterAction={false}
      title={`${PLAN_DRAWER_COPY.TITLE} · ${projectName}`}
      buttons={{ primary: { text: "סגירה", onClick: onClose } }}
      content={<EngineeringDrawingPanel projectId={plan.projectId} />}
      header={
        <Box sx={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
          {location && <Box component="span">{location}</Box>}
          <Box component="span">
            גרסה {plan.version} · {plan.submitterName}
          </Box>
          <Box component={Link} to={buildProjectPath(plan.projectId)}>
            {PLAN_DRAWER_COPY.TO_PROJECT}
          </Box>
        </Box>
      }
    />
  );
};

export default PlanDrawer;
