import { Box } from "@mui/material";
import type { FC, ReactElement } from "react";
import { usePageStyles } from "../page.style";
import Card from "../../components/Card/Card";
import DataTable from "../../components/DataTable/DataTable";
import CardHeader from "../../components/CardHeader/CardHeader";
import { TRACKING_COPY } from "../../constants/tracking.constant";
import type { ITracking } from "../../interfaces/tracking.interface";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { DRAWING_STATUS_LABELS } from "../../constants/engineering-drawing.constant";

interface ITrackingMoreCardProps {
  tracking: ITracking;
}

const percent = (won: number, sent: number) =>
  sent > 0 ? `${Math.round((won / sent) * 100)}%` : "—";
const month = (value: string) => value.split("-").reverse().join("/");
const planLabel = (status: string) =>
  (DRAWING_STATUS_LABELS as Record<string, string | undefined>)[status] ?? status;

const section = (title: string, empty: boolean, table: ReactElement) => (
  <Box key={title} sx={{ minWidth: 0 }}>
    <Box component="h3" sx={{ margin: "0 0 8px" }}>
      {title}
    </Box>
    {empty ? <Box component="span">{TRACKING_COPY.NO_DATA}</Box> : table}
  </Box>
);

/** The prototype's "more data": plans by stage, close rate per agent and month, cancel reasons and the price-change log. */
const TrackingMoreCard: FC<ITrackingMoreCardProps> = ({ tracking }) => {
  const styles = usePageStyles();
  const track = "minmax(80px, 1fr)";
  const planColumns: IDataTableColumn<ITracking["plans"][number]>[] = [
    { id: "status", track, header: TRACKING_COPY.STATUS, render: row => planLabel(row.status) },
    { id: "count", track, header: TRACKING_COPY.COUNT, render: row => row.count },
  ];
  const agentColumns: IDataTableColumn<ITracking["agents"][number]>[] = [
    {
      id: "name",
      track,
      header: TRACKING_COPY.AGENT,
      render: row => row.name ?? TRACKING_COPY.NO_AGENT,
    },
    { id: "sent", track, header: TRACKING_COPY.SENT, render: row => row.sent },
    { id: "won", track, header: TRACKING_COPY.WON, render: row => row.won },
    { id: "pct", track, header: TRACKING_COPY.PERCENT, render: row => percent(row.won, row.sent) },
  ];
  const monthColumns: IDataTableColumn<ITracking["months"][number]>[] = [
    { id: "month", track, header: TRACKING_COPY.MONTH, render: row => month(row.month) },
    { id: "sent", track, header: TRACKING_COPY.SENT, render: row => row.sent },
    { id: "won", track, header: TRACKING_COPY.WON, render: row => row.won },
    { id: "pct", track, header: TRACKING_COPY.PERCENT, render: row => percent(row.won, row.sent) },
  ];
  const reasonColumns: IDataTableColumn<ITracking["cancelReasons"][number]>[] = [
    {
      id: "reason",
      track: "minmax(140px, 2fr)",
      header: TRACKING_COPY.REASONS_TITLE,
      render: row => row.reason,
    },
    { id: "count", track, header: TRACKING_COPY.COUNT, render: row => row.count },
  ];
  const priceColumns: IDataTableColumn<ITracking["priceChanges"][number]>[] = [
    {
      id: "at",
      track,
      header: TRACKING_COPY.MONTH,
      render: row => new Date(row.at).toLocaleString("he-IL"),
    },
    { id: "by", track, header: TRACKING_COPY.TASK_ASSIGNEE, render: row => row.by ?? "—" },
    {
      id: "summary",
      track: "minmax(160px, 2fr)",
      header: TRACKING_COPY.PRICES_TITLE,
      render: row => (row.undone ? `${row.summary} (${TRACKING_COPY.UNDONE})` : row.summary),
    },
  ];

  return (
    <Card gap="16px">
      <CardHeader title={TRACKING_COPY.MORE_TITLE} />
      <Box sx={styles.grid({ minColumnWidth: 320, gap: "16px" })}>
        {section(
          TRACKING_COPY.PLANS_TITLE,
          tracking.plans.length === 0,
          <DataTable
            minWidth={240}
            rows={tracking.plans}
            columns={planColumns}
            getRowId={row => row.status}
          />,
        )}
        {section(
          TRACKING_COPY.AGENTS_TITLE,
          tracking.agents.length === 0,
          <DataTable
            minWidth={320}
            rows={tracking.agents}
            columns={agentColumns}
            getRowId={row => row.name ?? "none"}
          />,
        )}
        {section(
          TRACKING_COPY.MONTHS_TITLE,
          tracking.months.length === 0,
          <DataTable
            minWidth={320}
            rows={tracking.months}
            columns={monthColumns}
            getRowId={row => row.month}
          />,
        )}
        {section(
          TRACKING_COPY.REASONS_TITLE,
          tracking.cancelReasons.length === 0,
          <DataTable
            minWidth={260}
            columns={reasonColumns}
            getRowId={row => row.reason}
            rows={tracking.cancelReasons}
          />,
        )}
        {section(
          TRACKING_COPY.PRICES_TITLE,
          tracking.priceChanges.length === 0,
          <DataTable
            minWidth={420}
            columns={priceColumns}
            rows={tracking.priceChanges}
            getRowId={row => `${row.at}-${row.summary}`}
          />,
        )}
      </Box>
    </Card>
  );
};

export default TrackingMoreCard;
