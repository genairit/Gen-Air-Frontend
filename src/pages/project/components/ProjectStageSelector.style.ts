import { createStyles } from "../../../create-styles";

export const PROJECT_STAGE_SELECTOR_STYLES = createStyles({
  control: {
    width: 178,
    "& label": {
      position: "absolute",
      width: 1,
      height: 1,
      overflow: "hidden",
      clipPath: "inset(50%)",
      whiteSpace: "nowrap",
    },
    "& > div:first-of-type > label + div": { minHeight: 32 },
    "& [role=combobox]": { minHeight: 32 },
    maxWidth: "100%",
  },
});
