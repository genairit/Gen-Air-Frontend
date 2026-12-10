import {
  sumFinance,
  FINANCE_FILTERS,
  financeHandlers,
  filterFinanceRows,
  countFinanceFilter,
  type FinanceFilterType,
} from "../../utilities/finance.utility";

import {
  FINANCE_COPY,
  FINANCE_FILTER_ORDER,
  FINANCE_FILTER_LABELS,
  COLLECTION_STAGE_LABELS,
  FINANCE_TABLE_MIN_WIDTH,
} from "../../constants/finance.constant";

import { useState } from "react";
import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import { usePageStyles } from "../page.style";
import Tabs from "../../components/Tabs/Tabs";
import Chip from "../../components/Chip/Chip";
import Card from "../../components/Card/Card";
import { useNavigate } from "react-router-dom";
import UnseenOrdersCard from "./UnseenOrdersCard";
import { FINANCE_STYLES } from "./FinancePage.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import { CHIP_VARIANTS } from "../../constants/chip.constant";
import EmptyState from "../../components/EmptyState/EmptyState";
import SelectField from "../../components/SelectField/SelectField";
import InlineError from "../../components/InlineError/InlineError";
import { useFinanceQuery } from "../../hooks/queries/finance.query";
import { buildProjectTabPath } from "../../utilities/route.utility";
import { formatDateInputDisplay } from "../../utilities/date.utility";
import LoadingState from "../../components/LoadingState/LoadingState";
import { formatMoney } from "../../utilities/project-billing.utility";
import type { IFinanceRow } from "../../interfaces/finance.interface";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { isProjectPhase } from "../../utilities/project-phase.utility";
import { PROJECT_TABS } from "../../constants/project-workspace.constant";
import { PROJECT_PHASE_LABELS } from "../../constants/project-phase.constant";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";

const COLUMNS: IDataTableColumn<IFinanceRow>[] = [
  {
    id: "client",
    track: "minmax(140px, 1.4fr)",
    header: FINANCE_COPY.CLIENT,
    render: row => row.customerName ?? "—",
  },
  {
    id: "project",
    track: "minmax(180px, 1.8fr)",
    header: FINANCE_COPY.PROJECT,
    render: row => (
      <Box
        component={Link}
        sx={FINANCE_STYLES.link}
        to={buildProjectTabPath(row.projectId, PROJECT_TABS.developerOrder.id)}
      >
        {row.projectName}
      </Box>
    ),
  },
  {
    id: "phase",
    track: "minmax(90px, 0.7fr)",
    header: FINANCE_COPY.PHASE,
    render: row => (isProjectPhase(row.phase) ? PROJECT_PHASE_LABELS[row.phase] : ""),
  },
  {
    id: "stage",
    track: "minmax(90px, 0.7fr)",
    header: FINANCE_COPY.STAGE,
    render: row =>
      row.stage && row.stage in COLLECTION_STAGE_LABELS ? (
        <Chip
          variant={row.stage === "claim" ? CHIP_VARIANTS.ALERT : CHIP_VARIANTS.INFO}
          label={COLLECTION_STAGE_LABELS[row.stage as keyof typeof COLLECTION_STAGE_LABELS]}
        />
      ) : (
        ""
      ),
  },
  {
    id: "handler",
    track: "minmax(90px, 0.7fr)",
    header: FINANCE_COPY.HANDLER,
    render: row => row.handler ?? "",
  },
  {
    id: "followUp",
    track: "minmax(90px, 0.7fr)",
    header: FINANCE_COPY.FOLLOW_UP,
    render: row => (row.followUpOn ? formatDateInputDisplay(row.followUpOn) : ""),
  },
  {
    id: "orders",
    track: "minmax(100px, 0.9fr)",
    header: FINANCE_COPY.ORDERS,
    render: row => formatMoney(row.orderTotal),
  },
  {
    id: "paid",
    track: "minmax(100px, 0.9fr)",
    header: FINANCE_COPY.PAID,
    render: row => formatMoney(row.paid),
  },
  {
    id: "balance",
    track: "minmax(100px, 0.9fr)",
    header: FINANCE_COPY.BALANCE,
    render: row => formatMoney(row.balance),
  },
  {
    id: "dueNow",
    track: "minmax(110px, 0.9fr)",
    header: FINANCE_COPY.DUE_NOW,
    render: row => (row.dueNow ? <Box component="b">{formatMoney(row.dueNow)}</Box> : "—"),
  },
];

const FinancePage = () => {
  const navigate = useNavigate();
  const styles = usePageStyles();
  const [search, setSearch] = useState("");
  const [handler, setHandler] = useState("");
  const [filter, setFilter] = useState<FinanceFilterType>(FINANCE_FILTERS.BALANCE);
  const query = useFinanceQuery();

  if (query.isPending) return <LoadingState label={FINANCE_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;

  const all = query.data;
  if (all.length === 0) {
    return (
      <Box sx={FINANCE_STYLES.stack}>
        <UnseenOrdersCard />
        <EmptyState
          icon={ICON_NAMES.INVOICE}
          title={FINANCE_COPY.EMPTY_TITLE}
          description={FINANCE_COPY.EMPTY_DESCRIPTION}
        />
      </Box>
    );
  }

  const handlers = financeHandlers(all);
  const handlerItems = [
    { value: "", label: FINANCE_COPY.ALL_HANDLERS },
    ...handlers.map(name => ({ value: name, label: name })),
  ];
  const rows = filterFinanceRows(all, filter, search, handler);
  const tiles: [string, string, FinanceFilterType | null][] = [
    [formatMoney(sumFinance(all, "balance")), FINANCE_COPY.TILE_BALANCE, FINANCE_FILTERS.BALANCE],
    [formatMoney(sumFinance(all, "dueNow")), FINANCE_COPY.TILE_DUE_NOW, FINANCE_FILTERS.NOW],
    [formatMoney(sumFinance(all, "orderTotal")), FINANCE_COPY.TILE_ORDERS, null],
    [formatMoney(sumFinance(all, "submitted")), FINANCE_COPY.TILE_SUBMITTED, null],
    [formatMoney(sumFinance(all, "paid")), FINANCE_COPY.TILE_PAID, null],
  ];
  const tabs = FINANCE_FILTER_ORDER.map(id => ({
    id,
    label: FINANCE_FILTER_LABELS[id],
    count: countFinanceFilter(all, id, handler),
  }));
  const toolbar = (
    <Box sx={styles.stack({ gap: "16px" })}>
      <Tabs items={tabs} activeId={filter} onChange={id => setFilter(id as FinanceFilterType)} />
      <Box sx={FINANCE_STYLES.filters}>
        <Box sx={FINANCE_STYLES.search}>
          <TextField
            compact
            value={search}
            onChange={setSearch}
            type={FIELD_TYPES.SEARCH}
            startIcon={ICON_NAMES.SEARCH}
            placeholder={FINANCE_COPY.SEARCH_PLACEHOLDER}
          />
        </Box>
        {handlers.length > 0 && (
          <SelectField
            compact
            value={handler}
            items={handlerItems}
            ariaLabel={FINANCE_COPY.HANDLER_FILTER}
            onChange={event => setHandler(event.target.value)}
          />
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={FINANCE_STYLES.stack}>
      <UnseenOrdersCard />
      <Box sx={FINANCE_STYLES.tiles}>
        {tiles.map(([value, label, target]) => (
          <Card
            key={label}
            ariaLabel={label}
            onClick={target ? () => setFilter(target) : undefined}
          >
            <Box component="b" sx={FINANCE_STYLES.tileValue}>
              {value}
            </Box>
            <Box component="span" sx={FINANCE_STYLES.tileLabel}>
              {label}
            </Box>
          </Card>
        ))}
      </Box>
      <DataTable
        fitViewport
        rows={rows}
        toolbar={toolbar}
        columns={COLUMNS}
        getRowId={row => row.projectId}
        minWidth={FINANCE_TABLE_MIN_WIDTH}
        onRowClick={row =>
          navigate(buildProjectTabPath(row.projectId, PROJECT_TABS.developerOrder.id))
        }
        footer={
          <Box component="span" sx={styles.caption}>
            {rows.length === 0 ? FINANCE_COPY.NO_MATCH : `${rows.length} פרויקטים`}
          </Box>
        }
      />
    </Box>
  );
};

export default FinancePage;
