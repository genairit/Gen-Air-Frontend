import { createStyles } from "../../../create-styles";

export const PROJECT_STAGE_SELECTOR_STYLES = createStyles({
  control: {
    width: 240,
    "& > div:first-of-type": {
      display: "grid",
      gridTemplateColumns: "max-content minmax(0,1fr)",
      alignItems: "center",
      gap: "10px",
    },
    "& label": { margin: 0, fontSize: 12 },
    "& > div:first-of-type > label + div": { minHeight: 32 },
    "& [role=combobox]": { minHeight: 32 },
    maxWidth: "100%",
  },
});
