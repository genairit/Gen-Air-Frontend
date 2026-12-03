import { Box } from "@mui/material";
import Chip from "../../../components/Chip/Chip";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import { CHIP_VARIANTS } from "../../../constants/chip.constant";
import { useEngineeringFile } from "../../../hooks/engineering-file.hook";
import type { IEngineeringFile } from "../../../interfaces/engineering-file.interface";

const STAGES = ["הצעה", "הזמנה", "תוכנית", "אישורים"] as const;

const stageOf = (file: IEngineeringFile) => {
  if (file.drawing) {
    return ["sent", "accepted", "complete"].includes(file.drawing.status) ? 3 : 2;
  }
  return file.quotation?.accepted ? 1 : 0;
};

const ProjectJourney = ({ projectId }: { projectId: string }) => {
  const { data } = useEngineeringFile(projectId).summary;
  if (!data) return null;
  const current = stageOf(data);

  return (
    <Box
      role="list"
      component="ol"
      aria-label="שלבי הפרויקט"
      sx={{
        m: 0,
        flexBasis: "100%",
        px: 0,
        py: 1,
        gap: 0.75,
        display: "flex",
        overflowX: "auto",
        maxWidth: "100%",
        "& > li": { flexShrink: 0 },
        "@media (max-width: 480px)": {
          gap: 0.25,
          "& > li": { gap: 0.25 },
          "& > li > :last-child": { px: 0.75 },
        },
        listStyle: "none",
        alignItems: "center",
      }}
    >
      {STAGES.map((label, index) => (
        <Box
          key={label}
          component="li"
          aria-current={index === current ? "step" : undefined}
          sx={{ display: "inline-flex", gap: 0.75, alignItems: "center" }}
        >
          {index > 0 && (
            <ChevronLeftIcon aria-hidden="true" sx={{ color: "text.secondary", fontSize: 14 }} />
          )}
          <Chip
            variant={index === current ? CHIP_VARIANTS.INSET : CHIP_VARIANTS.PLAIN}
            label={index < current || data.milestone === "complete" ? `✓ ${label}` : label}
          />
        </Box>
      ))}
    </Box>
  );
};

export default ProjectJourney;
