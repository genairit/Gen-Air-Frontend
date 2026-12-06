import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

const ROW_INLINE_PADDING = "16px";
const DIMMED_ROW_OPACITY = 0.55;

interface IGridStyleOptions {
  minWidth: number;
  isSticky?: boolean;
  gridTemplate: string;
}

interface IRowStyleOptions extends IGridStyleOptions {
  isDimmed: boolean;
  isExpanded: boolean;
  isClickable: boolean;
}

const createGridRow = ({ minWidth, gridTemplate }: IGridStyleOptions) => ({
  minWidth,
  gap: "16px",
  display: "grid",
  gridTemplateColumns: gridTemplate,
  alignItems: "center",
  "& > :is([role='cell'], [role='columnheader'], span)": {
    minWidth: 0,
    overflowWrap: "anywhere",
  },
});

export const getTableRowSurfaceStyle = ({
  isDimmed,
  isClickable,
}: Pick<IRowStyleOptions, "isDimmed" | "isClickable">) => ({
  minHeight: 56,
  padding: `8px ${ROW_INLINE_PADDING}`,
  alignItems: "center",
  borderBlockEnd: `1px solid ${theme.glass.border}`,
  backgroundColor: theme.glass.strong,
  transition: "background-color 0.16s ease",
  opacity: isDimmed ? DIMMED_ROW_OPACITY : 1,
  cursor: isClickable ? "pointer" : "default",
  "&:hover": isClickable ? { backgroundColor: theme.palette.surfaceHover } : {},
  "&:focus-visible": isClickable ? { outline: `2px solid ${theme.palette.primary}` } : {},
});

export const useStyles = () =>
  createStyles({
    fittedCard: { maxHeight: "100%", minHeight: 0 },
    toolbar: {
      flexShrink: 0,
      zIndex: 2,
      position: "relative",
    },
    scroller: ({ maxHeight = "none" }: { maxHeight?: string }) => ({
      maxHeight,
      minHeight: 0,
      gap: "0px",
      padding: "4px",
      display: "flex",
      overflow: "auto",
      flexDirection: "column",
      "& > *": { flexShrink: 0 },
    }),
    header: (options: IGridStyleOptions) => ({
      ...createGridRow(options),
      fontSize: 12,
      fontWeight: 600,
      padding: `8px ${ROW_INLINE_PADDING}`,
      color: theme.palette.textMuted,
      top: 0,
      zIndex: 1,
      position: options.isSticky ? "sticky" : "static",
      backgroundColor: theme.glass.strong,
    }),
    actionWrapper: ({ minWidth }: { minWidth: number }) => ({
      minWidth,
      display: "flex",
      position: "relative",
      flexDirection: "column",
    }),
    expandedGroup: ({ minWidth }: { minWidth: number }) => ({
      minWidth,
      display: "flex",
      flexDirection: "column",
      marginBlockStart: "-1px",
      borderBlockStart: `1px solid ${theme.palette.airBlueOutline}`,
      borderBlockEnd: `1px solid ${theme.palette.airBlueOutline}`,
    }),
    expansion: {
      cursor: "default",
      padding: "16px 20px",
      borderInlineStart: `3px solid ${theme.palette.primary}`,
      backgroundColor: theme.palette.surfaceHover,
    },
    rowAction: {
      top: 0,
      bottom: 0,
      display: "flex",
      position: "absolute",
      alignItems: "center",
      insetInlineEnd: ROW_INLINE_PADDING,
    },
    row: ({ isDimmed, isClickable, isExpanded, ...options }: IRowStyleOptions) => ({
      ...createGridRow(options),
      ...getTableRowSurfaceStyle({ isDimmed, isClickable }),
      ...(isExpanded && {
        borderBlockEnd: "none",
        backgroundColor: theme.palette.surfaceHover,
        borderInlineStart: `3px solid ${theme.palette.primary}`,
      }),
    }),
  });
