import {
  PLAN_LIST_COPY,
  PLAN_LIST_TABS,
  PLAN_LIST_TAB_LABELS,
  PLAN_LIST_STATUS_ORDER,
  PLAN_LIST_TABLE_MIN_WIDTH,
} from "../../constants/plan-list.constant";

import { useState } from "react";
import { Box } from "@mui/material";
import PlanDrawer from "./PlanDrawer";
import { Link } from "react-router-dom";
import { usePageStyles } from "../page.style";
import Tabs from "../../components/Tabs/Tabs";
import { PLANS_STYLES } from "./PlansPage.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import EmptyState from "../../components/EmptyState/EmptyState";
import { buildProjectPath } from "../../utilities/route.utility";
import InlineError from "../../components/InlineError/InlineError";
import LoadingState from "../../components/LoadingState/LoadingState";
import { usePlanListQuery } from "../../hooks/queries/plan-list.query";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import type { IPlanListEntry } from "../../interfaces/plan-list.interface";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { countForPlanTab, filterPlans } from "../../utilities/plan-list.utility";
import { DRAWING_STATUS_LABELS } from "../../constants/engineering-drawing.constant";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";

const TAB_ORDER = [PLAN_LIST_TABS.OPEN, PLAN_LIST_TABS.ALL, ...PLAN_LIST_STATUS_ORDER];

const statusLabel = (status: string) =>
  DRAWING_STATUS_LABELS[status as keyof typeof DRAWING_STATUS_LABELS] ?? status;

const formatUpdated = (value: string | null) =>
  value ? new Date(value).toLocaleDateString("he-IL") : "";

const COLUMNS: IDataTableColumn<IPlanListEntry>[] = [
  {
    id: "project",
    track: "minmax(200px, 2fr)",
    header: PLAN_LIST_COPY.PROJECT,
    render: item => (
      <Box component={Link} sx={PLANS_STYLES.link} to={buildProjectPath(item.projectId)}>
        {item.parentProjectName ?? item.projectName}
      </Box>
    ),
  },
  {
    id: "location",
    track: "minmax(110px, 1fr)",
    header: PLAN_LIST_COPY.LOCATION,
    render: item => (item.parentProjectName ? item.projectName : PLAN_LIST_COPY.WHOLE_PROJECT),
  },
  {
    id: "status",
    track: "minmax(160px, 1.4fr)",
    header: PLAN_LIST_COPY.STATUS,
    render: item =>
      item.hasDrift
        ? `${statusLabel(item.status)} · ${PLAN_LIST_COPY.DRIFT}`
        : statusLabel(item.status),
  },
  {
    id: "version",
    track: "minmax(70px, 0.5fr)",
    header: PLAN_LIST_COPY.VERSION,
    render: item => item.version,
  },
  {
    id: "owner",
    track: "minmax(120px, 1fr)",
    header: PLAN_LIST_COPY.OWNER,
    render: item => item.submitterName,
  },
  {
    id: "updated",
    track: "minmax(100px, 0.8fr)",
    header: PLAN_LIST_COPY.UPDATED,
    render: item => (
      <Box component="span" sx={PLANS_STYLES.muted}>
        {formatUpdated(item.updatedAt)}
      </Box>
    ),
  },
];

const PlansPage = () => {
  const styles = usePageStyles();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<string>(PLAN_LIST_TABS.OPEN);
  const [opened, setOpened] = useState<IPlanListEntry | null>(null);
  const query = usePlanListQuery();

  if (query.isPending) return <LoadingState label={PLAN_LIST_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;

  const plans = query.data;
  if (plans.length === 0) {
    return (
      <EmptyState
        icon={ICON_NAMES.DOCUMENT}
        title={PLAN_LIST_COPY.EMPTY_TITLE}
        description={PLAN_LIST_COPY.EMPTY_DESCRIPTION}
      />
    );
  }

  const rows = filterPlans(plans, tab, search);
  const tabs = TAB_ORDER.map(id => ({
    id,
    label: PLAN_LIST_TAB_LABELS[id],
    count: countForPlanTab(plans, id),
  }));
  const toolbar = (
    <Box sx={styles.stack({ gap: "16px" })}>
      <Tabs items={tabs} activeId={tab} onChange={setTab} />
      <Box sx={PLANS_STYLES.search}>
        <TextField
          compact
          value={search}
          onChange={setSearch}
          type={FIELD_TYPES.SEARCH}
          startIcon={ICON_NAMES.SEARCH}
          placeholder={PLAN_LIST_COPY.SEARCH_PLACEHOLDER}
        />
      </Box>
    </Box>
  );

  return (
    <>
      <DataTable
        fitViewport
        rows={rows}
        toolbar={toolbar}
        columns={COLUMNS}
        onRowClick={setOpened}
        getRowId={item => item.id}
        minWidth={PLAN_LIST_TABLE_MIN_WIDTH}
        getRowLabel={item =>
          `${item.parentProjectName ?? item.projectName} · ${statusLabel(item.status)}`
        }
        footer={
          <Box component="span" sx={styles.caption}>
            {rows.length === 0 ? PLAN_LIST_COPY.NO_MATCH : `${rows.length} תוכניות`}
          </Box>
        }
      />
      {opened && <PlanDrawer plan={opened} onClose={() => setOpened(null)} />}
    </>
  );
};

export default PlansPage;
