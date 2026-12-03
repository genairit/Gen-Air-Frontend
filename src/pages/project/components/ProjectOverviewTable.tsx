import type { ReactNode } from "react";
import Chip from "../../../components/Chip/Chip";
import Card from "../../../components/Card/Card";
import { Box, ButtonBase, Tooltip } from "@mui/material";
import { theme } from "../../../constants/theme.constants";
import { ELLIPSIS_TEXT } from "../../../styles/templates.style";
import { CHIP_VARIANTS } from "../../../constants/chip.constant";
import { SURFACE_DEPTHS } from "../../../constants/surface.constant";

export interface IProjectOverviewRow {
  id: string;
  type: string;
  name: string;
  status?: string;
  detail?: string;
  action?: ReactNode;
  onOpen?: () => void;
}

const MOBILE = "@media (max-width: 680px)";
const table = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "start",
  "& th, & td": {
    textAlign: "start",
    borderBlockEnd: `1px solid ${theme.palette.divider}`,
    padding: "7px 6px",
    overflowWrap: "anywhere",
  },
  "& thead th": { color: theme.palette.textMuted, fontSize: "0.8rem" },
  "& tbody tr[data-open]:hover": { backgroundColor: theme.palette.airBlue },
  "& tbody button": {
    minHeight: 30,
    height: "auto",
    p: "3px 7px",
    borderRadius: theme.radius.checkbox,
    boxShadow: "none",
    fontSize: 12,
    whiteSpace: "normal",
  },
  "& tbody td:last-child": { textAlign: "end" },
  "& tbody th": { whiteSpace: "nowrap", fontWeight: 600 },
  "& tbody tr:last-child > *": { borderBlockEnd: 0 },
  [MOBILE]: {
    display: "block",
    "& thead": { display: "none" },
    "& tbody": { display: "grid" },
    "& tbody tr": {
      display: "grid",
      minWidth: 0,
      gridTemplateColumns: "minmax(0, 1fr) auto",
      gap: "2px 8px",
      paddingBlock: "6px",
      borderBlockEnd: `1px solid ${theme.palette.divider}`,
    },
    "& tbody tr:last-child": { border: 0 },
    "& tbody th, & tbody td": { padding: 0, border: 0, minWidth: 0 },
    "& tbody th": { gridColumn: "1 / -1", color: theme.palette.textMuted, fontSize: "0.8rem" },
    "& tbody td:last-child": { gridColumn: "1 / -1", textAlign: "start" },
    "& tbody :is(th, td):empty": { display: "none" },
  },
};

const ProjectOverviewTable = ({ rows }: { rows: IProjectOverviewRow[] }) => (
  <Card gap="6px" padding="12px" ariaLabel="מה יש בפרויקט" depth={SURFACE_DEPTHS.FLAT}>
    <Box component="h3" sx={{ m: 0, fontSize: "1rem" }}>
      מה יש בפרויקט
    </Box>
    <Box sx={table} role="table" component="table" aria-label="פריטי הפרויקט">
      <Box role="rowgroup" component="thead">
        <Box role="row" component="tr">
          <Box scope="col" component="th">
            סוג
          </Box>
          <Box scope="col" component="th">
            פריט
          </Box>
          <Box scope="col" component="th">
            סטטוס
          </Box>
          <Box scope="col" component="th" aria-label="פעולה" />
        </Box>
      </Box>
      <Box role="rowgroup" component="tbody">
        {rows.map(row => (
          <Box
            role="row"
            key={row.id}
            component="tr"
            data-open={row.onOpen ? "" : undefined}
            sx={{ cursor: row.onOpen ? "pointer" : undefined }}
            onClick={
              row.onOpen
                ? event => {
                    if (!(event.target instanceof Element) || event.target.closest("button, a"))
                      return;
                    row.onOpen?.();
                  }
                : undefined
            }
          >
            <Box scope="row" component="th">
              {row.type}
            </Box>
            <Box component="td">
              {row.onOpen ? (
                <Tooltip describeChild title={row.detail ?? row.name}>
                  <ButtonBase
                    onClick={row.onOpen}
                    aria-label={row.type ? `${row.type} · ${row.name}` : row.name}
                    sx={{
                      maxWidth: "100%",
                      minWidth: 0,
                      color: theme.palette.primary,
                      fontWeight: 600,
                      "&:hover": { textDecoration: "underline" },
                      "&.Mui-focusVisible": { outline: `2px solid ${theme.palette.primary}` },
                    }}
                  >
                    <Box component="span" sx={ELLIPSIS_TEXT}>
                      {row.name}
                    </Box>
                  </ButtonBase>
                </Tooltip>
              ) : (
                <Box component="span" sx={{ color: theme.palette.textMuted }}>
                  {row.name}
                </Box>
              )}
            </Box>
            <Box component="td">
              {row.status && <Chip label={row.status} variant={CHIP_VARIANTS.INFO} />}
            </Box>
            <Box component="td">{row.action}</Box>
          </Box>
        ))}
      </Box>
    </Box>
  </Card>
);

export default ProjectOverviewTable;
