import {
  useQuotationListQuery,
  useQuotationStatusCountsQuery,
} from "../../hooks/queries/quotation.query";

import {
  countForTab,
  sumOpenPretax,
  tabToServerStatus,
  quotationClientLabel,
  filterQuotationsByTab,
} from "../../utilities/quotation-list.utility";

import {
  OPEN_TAB_MIN_ROWS,
  QUOTATION_LIST_COPY,
  QUOTATION_LIST_TABS,
  NEW_QUOTATION_POPUP_COPY,
  QUOTATION_LIST_TAB_ORDER,
  QUOTATION_LIST_MIN_WIDTH,
  QUOTATION_LIST_TAB_LABELS,
  QUOTATION_STATUS_DOT_COLORS,
} from "../../constants/quotation-list.constant";

import { useEffect, useState } from "react";
import { usePageStyles } from "../page.style";
import Tabs from "../../components/Tabs/Tabs";
import Card from "../../components/Card/Card";
import Chip from "../../components/Chip/Chip";
import { useNavigate } from "react-router-dom";
import { Box, useMediaQuery } from "@mui/material";
import Button from "../../components/Button/Button";
import CheckBox from "../../components/CheckBox/CheckBox";
import { formatDate } from "../../utilities/date.utility";
import { useSessionUser } from "../../store/session.store";
import { QUOTATIONS_STYLES } from "./QuotationsPage.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import { ROUTE_PATHS } from "../../constants/routes.constant";
import { PERMISSIONS } from "../../constants/permission.constant";
import { hasPermission } from "../../utilities/permission.utility";
import { buildQuotationPath } from "../../utilities/route.utility";
import InlineError from "../../components/InlineError/InlineError";
import { useScrollReached } from "../../hooks/scroll-reached.hook";
import { SEARCH_DEBOUNCE_MS } from "../../constants/search.constant";
import { useDebouncedValue } from "../../hooks/debounced-value.hook";
import { formatMoney } from "../../utilities/project-billing.utility";
import { MOBILE_LAYOUT_QUERY } from "../../constants/layout.constant";
import LoadingState from "../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import type { IQuotation } from "../../interfaces/quotation.interface";
import NewQuotationProjectPopup from "./components/NewQuotationProjectPopup";
import { QUOTATION_STATUS_LABELS } from "../../constants/quotation.constant";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import type { QuotationListTabType } from "../../constants/quotation-list.constant";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";

const statusChip = (quotation: IQuotation) => (
  <Box component="span" sx={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
    <Chip
      label={QUOTATION_STATUS_LABELS[quotation.status]}
      dotColor={QUOTATION_STATUS_DOT_COLORS[quotation.status]}
    />
    {quotation.archivedAt && <Chip label={QUOTATION_LIST_COPY.ARCHIVED_TAG} />}
  </Box>
);

const COLUMNS: IDataTableColumn<IQuotation>[] = [
  {
    id: "number",
    track: "minmax(110px, 0.8fr)",
    header: QUOTATION_LIST_COPY.NUMBER,
    render: quotation => (
      <Box component="b" sx={QUOTATIONS_STYLES.number}>
        {quotation.number}
      </Box>
    ),
  },
  {
    id: "client",
    track: "minmax(220px, 2fr)",
    header: QUOTATION_LIST_COPY.CLIENT_PROJECT,
    render: quotation => (
      <Box component="span" sx={QUOTATIONS_STYLES.strong}>
        {quotationClientLabel(quotation, QUOTATION_LIST_COPY.NO_PROJECT)}
      </Box>
    ),
  },
  {
    id: "status",
    track: "minmax(150px, 1fr)",
    header: QUOTATION_LIST_COPY.STATUS,
    render: statusChip,
  },
  {
    id: "agent",
    track: "minmax(110px, 0.8fr)",
    header: QUOTATION_LIST_COPY.AGENT,
    render: quotation => quotation.salesAgentName ?? "",
  },
  {
    id: "updated",
    track: "minmax(100px, 0.7fr)",
    header: QUOTATION_LIST_COPY.UPDATED,
    render: quotation => formatDate(new Date(quotation.updatedAt)),
  },
  {
    id: "pretax",
    track: "minmax(110px, 0.8fr)",
    header: QUOTATION_LIST_COPY.PRETAX,
    render: quotation => formatMoney(quotation.totals.pretax),
  },
];

const QuotationsPage = () => {
  const navigate = useNavigate();
  const styles = usePageStyles();
  const isMobile = useMediaQuery(MOBILE_LAYOUT_QUERY);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<QuotationListTabType>(QUOTATION_LIST_TABS.OPEN);
  const [mine, setMine] = useState(false);
  const [archived, setArchived] = useState(false);
  const [isNewOpen, setIsNewOpen] = useState(false);
  const canCreate = hasPermission(useSessionUser(), PERMISSIONS.QUOTATIONS_CREATE);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const listQuery = useQuotationListQuery(
    debouncedSearch,
    tabToServerStatus(tab),
    mine,
    archived,
    tab === QUOTATION_LIST_TABS.FOLLOW,
  );
  const countsQuery = useQuotationStatusCountsQuery(debouncedSearch, mine, archived);

  const loaded = (listQuery.data?.pages ?? []).flatMap(page => page.items);
  const rows = filterQuotationsByTab(loaded, tab);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = listQuery;
  const needsMore = tab === QUOTATION_LIST_TABS.OPEN && rows.length < OPEN_TAB_MIN_ROWS;
  const nextRef = useScrollReached({
    isEnabled: Boolean(hasNextPage) && !isFetchingNextPage,
    onReach: () => void fetchNextPage(),
  });

  useEffect(() => {
    if (needsMore && hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [needsMore, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const counts = countsQuery.data ?? null;
  const queryError = listQuery.error ?? countsQuery.error;
  const open = (quotation: IQuotation) =>
    navigate(buildQuotationPath(quotation.id), {
      state: { quotationReturnTo: ROUTE_PATHS.QUOTATIONS },
    });
  const tabs = QUOTATION_LIST_TAB_ORDER.map(id => ({
    id,
    label: QUOTATION_LIST_TAB_LABELS[id],
    count: countForTab(counts, id),
  }));
  const sentinel = hasNextPage && <Box ref={nextRef} sx={{ minHeight: 1 }} />;

  const toolbar = (
    <Box sx={styles.stack({ gap: "16px" })}>
      <Box sx={styles.spacedRow}>
        <Tabs items={tabs} activeId={tab} onChange={id => setTab(id as QuotationListTabType)} />
        <Box sx={QUOTATIONS_STYLES.searchActions}>
          {canCreate && (
            <Button
              size="compact"
              icon={ICON_NAMES.ADD}
              onClick={() => setIsNewOpen(true)}
              text={NEW_QUOTATION_POPUP_COPY.BUTTON}
            />
          )}
          <CheckBox value={mine} onChange={setMine} text={QUOTATION_LIST_COPY.MINE} />
          <CheckBox value={archived} onChange={setArchived} text={QUOTATION_LIST_COPY.ARCHIVE} />
          <Box sx={QUOTATIONS_STYLES.search}>
            <TextField
              compact
              value={search}
              onChange={setSearch}
              type={FIELD_TYPES.SEARCH}
              startIcon={ICON_NAMES.SEARCH}
              placeholder={QUOTATION_LIST_COPY.SEARCH_PLACEHOLDER}
            />
          </Box>
        </Box>
      </Box>
      {isNewOpen && <NewQuotationProjectPopup onClose={() => setIsNewOpen(false)} />}
      {queryError && <InlineError message={getApiErrorMessage(queryError)} />}
      {listQuery.isPending && <LoadingState label={QUOTATION_LIST_COPY.LOADING} />}
      {listQuery.isSuccess && rows.length === 0 && !hasNextPage && (
        <Box component="span" sx={styles.caption}>
          {QUOTATION_LIST_COPY.EMPTY}
        </Box>
      )}
    </Box>
  );

  const footer = (
    <Box component="span" sx={styles.caption}>
      {`${rows.length} הצעות · ${formatMoney(sumOpenPretax(rows))} לפני מע״מ`}
    </Box>
  );

  if (isMobile) {
    return (
      <Card gap="16px" sx={{ maxHeight: "100%", minHeight: 0, overflow: "auto" }}>
        {toolbar}
        {rows.map(quotation => (
          <Box
            type="button"
            key={quotation.id}
            component="button"
            onClick={() => open(quotation)}
            sx={QUOTATIONS_STYLES.mobileRow}
          >
            <Box component="b" sx={QUOTATIONS_STYLES.number}>
              {quotation.number}
            </Box>
            <Box component="span">
              {quotationClientLabel(quotation, QUOTATION_LIST_COPY.NO_PROJECT)}
            </Box>
            {statusChip(quotation)}
            <Box component="span" sx={QUOTATIONS_STYLES.caption}>
              {formatMoney(quotation.totals.pretax)}
            </Box>
          </Box>
        ))}
        {sentinel}
        {footer}
      </Card>
    );
  }

  return (
    <DataTable
      fitViewport
      rows={rows}
      footer={footer}
      toolbar={toolbar}
      columns={COLUMNS}
      onRowClick={open}
      endAdornment={sentinel}
      minWidth={QUOTATION_LIST_MIN_WIDTH}
      getRowId={quotation => quotation.id}
    />
  );
};

export default QuotationsPage;
