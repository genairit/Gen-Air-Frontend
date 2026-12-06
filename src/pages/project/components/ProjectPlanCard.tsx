import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import { useStyles } from "./ProjectQuotationCard.style";
import badgeStyles from "../../quotations/quotation.module.css";
import { SURFACE_DEPTHS } from "../../../constants/surface.constant";
import { formatRelativeTime } from "../../../utilities/date.utility";
import { PROJECT_PLANS_COPY } from "../../../constants/project-plans.constant";
import { DRAWING_STATUS_LABELS } from "../../../constants/engineering-drawing.constant";
import type { IEngineeringDrawing } from "../../../interfaces/engineering-drawing.interface";

interface IProjectPlanCardProps {
  onOpen: () => void;
  drawing: IEngineeringDrawing;
  quotationNumber: string | null;
}

const BADGE_WRAP = { whiteSpace: "normal", textAlign: "start", maxWidth: "100%" } as const;

const ProjectPlanCard = ({ drawing, quotationNumber, onOpen }: IProjectPlanCardProps) => {
  const styles = useStyles();
  const status = DRAWING_STATUS_LABELS[drawing.status];
  const last = [...drawing.events].sort((a, b) => a.at.localeCompare(b.at)).at(-1);

  return (
    <Card
      onClick={onOpen}
      sx={styles.card}
      depth={SURFACE_DEPTHS.FLAT}
      ariaLabel={`${PROJECT_PLANS_COPY.VERSION} ${drawing.version} · ${drawing.fileName} · ${status}`}
    >
      <Box sx={styles.header}>
        <Box sx={styles.identity}>
          <Box component="span" sx={styles.number}>
            {PROJECT_PLANS_COPY.VERSION} <Box component="bdi">{drawing.version}</Box>
          </Box>
          <Box
            dir="auto"
            component="bdi"
            sx={{ ...styles.customer, overflow: "hidden", textOverflow: "ellipsis" }}
          >
            {drawing.fileName}
          </Box>
        </Box>
        <Box
          sx={BADGE_WRAP}
          component="span"
          className={badgeStyles.badge}
          data-needs-correction={drawing.status === "returned"}
          data-status={drawing.status === "complete" ? "approved" : undefined}
        >
          {status}
        </Box>
      </Box>
      {quotationNumber && (
        <Box component="span" sx={styles.updated}>
          {PROJECT_PLANS_COPY.QUOTATION} <Box component="bdi">{quotationNumber}</Box>
        </Box>
      )}
      {last && (
        <Box sx={styles.footer}>
          <Box component="bdi" sx={styles.amount}>
            {last.actorName}
          </Box>
          <Box component="time" dateTime={last.at} sx={styles.updated}>
            {PROJECT_PLANS_COPY.UPDATED} {formatRelativeTime(last.at)}
          </Box>
        </Box>
      )}
    </Card>
  );
};
export default ProjectPlanCard;
