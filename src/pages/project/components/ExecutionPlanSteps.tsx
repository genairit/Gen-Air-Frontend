import type { FC } from "react";
import { Box } from "@mui/material";
import { theme } from "../../../constants/theme.constants";

interface IExecutionPlanStepsProps {
  labels: string[];
  activeIndex: number;
  doneThrough: number;
}

const circleSx = (state: "active" | "done" | "upcoming") => ({
  width: 24,
  height: 24,
  flexShrink: 0,
  display: "grid",
  placeItems: "center",
  borderRadius: "50%",
  fontSize: 13,
  fontWeight: 600,
  border: state === "upcoming" ? `1px solid ${theme.glass.border}` : "none",
  background:
    state === "active"
      ? theme.glass.gradient
      : state === "done"
        ? theme.palette.airBlue
        : theme.palette.surface,
  color:
    state === "active"
      ? theme.palette.white
      : state === "done"
        ? theme.palette.primary
        : theme.palette.textMuted,
});

const ExecutionPlanSteps: FC<IExecutionPlanStepsProps> = ({ labels, activeIndex, doneThrough }) => (
  <Box
    component="ol"
    sx={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      margin: 0,
      padding: 0,
      listStyle: "none",
    }}
  >
    {labels.map((label, index) => {
      const state = index === activeIndex ? "active" : index <= doneThrough ? "done" : "upcoming";
      return (
        <Box
          key={label}
          component="li"
          aria-current={state === "active" ? "step" : undefined}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flex: index < labels.length - 1 ? 1 : "none",
          }}
        >
          <Box aria-hidden component="span" sx={circleSx(state)}>
            {state === "done" ? "✓" : index + 1}
          </Box>
          <Box
            component="span"
            sx={{
              fontSize: 13,
              fontWeight: state === "active" ? 600 : 400,
              color: state === "upcoming" ? theme.palette.textMuted : theme.palette.charcoal,
              display: { xs: state === "active" ? "inline" : "none", sm: "inline" },
            }}
          >
            {label}
          </Box>
          {index < labels.length - 1 && (
            <Box aria-hidden sx={{ flex: 1, height: "1px", background: theme.glass.border }} />
          )}
        </Box>
      );
    })}
  </Box>
);

export default ExecutionPlanSteps;
