import {
  getCustomerId,
  formatCustomerCount,
  countCustomersForFilter,
} from "../../../utilities/customer.utility";

import {
  CUSTOMERS_COPY,
  CUSTOMER_PAGE_SIZE,
  CUSTOMER_SYNC_FILTERS,
  ALL_CUSTOMERS_FILTER_ID,
} from "../../../constants/customer.constant";

import {
  useCustomersQuery,
  useCustomerSyncStatusCountsQuery,
} from "../../../hooks/queries/customer.query";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePageStyles } from "../../page.style";
import Tabs from "../../../components/Tabs/Tabs";
import Card from "../../../components/Card/Card";
import { Box, useMediaQuery } from "@mui/material";
import { useStyles } from "./CustomersTable.style";
import CustomerMobileRow from "./CustomerMobileRow";
import Button from "../../../components/Button/Button";
import CustomerCreateAction from "./CustomerCreateAction";
import { ICON_NAMES } from "../../../constants/icon.constant";
import TextField from "../../../components/TextField/TextField";
import DataTable from "../../../components/DataTable/DataTable";
import { buildCustomerPath } from "../../../utilities/route.utility";
import type { IApiCustomer } from "../../../interfaces/api.interface";
import InlineError from "../../../components/InlineError/InlineError";
import { SEARCH_DEBOUNCE_MS } from "../../../constants/search.constant";
import { useDebouncedValue } from "../../../hooks/debounced-value.hook";
import { MOBILE_LAYOUT_QUERY } from "../../../constants/layout.constant";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { useProgressiveRows } from "../../../hooks/progressive-rows.hook";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import ScrollingList from "../../../components/ScrollingList/ScrollingList";
import { CUSTOMER_TABLE_HEADERS } from "../../../constants/customer.constant";
import { CUSTOMER_COLUMNS, CUSTOMER_TABLE_MIN_WIDTH } from "../columns/customer-columns";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import CustomerEditButton from "../../../components/CustomerEditButton/CustomerEditButton";
import { CLIENT_KIND_OPTIONS, type ClientKindType } from "../../../constants/client-kind.constant";
import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

interface ICustomersTableProps {
  onCreate: () => void;
  onEdit: ((customer: IApiCustomer) => void) | null;
}

const CustomersTable = ({ onEdit, onCreate }: ICustomersTableProps) => {
  const navigate = useNavigate();
  const styles = usePageStyles();
  const tableStyles = useStyles();
  const isMobile = useMediaQuery(MOBILE_LAYOUT_QUERY);
  const [search, setSearch] = useState("");
  const [filterId, setFilterId] = useState<string>(ALL_CUSTOMERS_FILTER_ID);
  const [kind, setKind] = useState<ClientKindType | null>(null);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const activeFilter =
    CUSTOMER_SYNC_FILTERS.find(filter => filter.id === filterId) ?? CUSTOMER_SYNC_FILTERS[0];
  const customersQuery = useCustomersQuery({
    search: debouncedSearch,
    clientKind: kind,
    prioritySyncStatus: activeFilter.status,
  });
  const statusCountsQuery = useCustomerSyncStatusCountsQuery();

  const customers = customersQuery.data ?? [];
  const {
    rows: pageCustomers,
    nextRef,
    hasMore,
  } = useProgressiveRows(
    customers,
    CUSTOMER_PAGE_SIZE,
    JSON.stringify([filterId, debouncedSearch, kind]),
  );
  const sentinel = hasMore && <Box ref={nextRef} sx={{ minHeight: 1 }} />;
  const statusCounts = statusCountsQuery.data ?? null;
  const queryError = customersQuery.error ?? statusCountsQuery.error;
  const isEmpty = customersQuery.isSuccess && customers.length === 0;

  const filterTabs = CUSTOMER_SYNC_FILTERS.map(filter => ({
    id: filter.id,
    label: filter.label,
    count: countCustomersForFilter(statusCounts, filter),
  }));

  const openCustomer = (customer: IApiCustomer) => navigate(buildCustomerPath(customer.id));

  const handleFilterChange = (nextFilterId: string) => {
    setFilterId(nextFilterId);
  };

  const handleSearchChange = (nextSearch: string) => {
    setSearch(nextSearch);
  };

  const editAction = (customer: IApiCustomer) =>
    onEdit && <CustomerEditButton onEdit={onEdit} customer={customer} />;

  const columns = onEdit
    ? [
        ...CUSTOMER_COLUMNS,
        {
          id: "edit",
          track: "48px",
          header: "",
          render: editAction,
        },
      ]
    : CUSTOMER_COLUMNS;

  const toolbar = (
    <Box sx={styles.stack({ gap: "16px" })}>
      <Box sx={styles.spacedRow}>
        <Tabs items={filterTabs} activeId={filterId} onChange={handleFilterChange} />
        <Box sx={tableStyles.searchActions}>
          <CustomerCreateAction onClick={onCreate} />
          <Box sx={tableStyles.search}>
            <TextField
              compact
              value={search}
              type={FIELD_TYPES.SEARCH}
              onChange={handleSearchChange}
              startIcon={ICON_NAMES.SEARCH}
              placeholder={CUSTOMERS_COPY.SEARCH_PLACEHOLDER}
            />
          </Box>
        </Box>
      </Box>
      <Box role="group" sx={styles.row({ gap: "6px" })} aria-label={CUSTOMER_TABLE_HEADERS.KIND}>
        <Button
          text="הכול"
          size={BUTTON_SIZES.COMPACT}
          onClick={() => setKind(null)}
          variant={kind === null ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
        />
        {CLIENT_KIND_OPTIONS.map(option => (
          <Button
            key={option.id}
            text={option.label}
            size={BUTTON_SIZES.COMPACT}
            onClick={() => setKind(kind === option.id ? null : option.id)}
            variant={kind === option.id ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
          />
        ))}
      </Box>
      {queryError && <InlineError message={getApiErrorMessage(queryError)} />}
      {customersQuery.isPending && <LoadingState label={CUSTOMERS_COPY.LOADING} />}
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {CUSTOMERS_COPY.EMPTY}
        </Box>
      )}
    </Box>
  );

  const footer = (
    <Box sx={styles.spacedRow}>
      <Box component="span" sx={styles.caption}>
        {formatCustomerCount({ visible: pageCustomers.length, total: customers.length })}
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Card gap="16px" sx={{ maxHeight: "100%", minHeight: 0 }}>
        {toolbar}
        <ScrollingList>
          {pageCustomers.map(customer => (
            <CustomerMobileRow
              key={customer.id}
              customer={customer}
              onOpen={openCustomer}
              action={editAction(customer)}
            />
          ))}
          {sentinel}
        </ScrollingList>
        {footer}
      </Card>
    );
  }

  return (
    <DataTable
      fitViewport
      footer={footer}
      toolbar={toolbar}
      columns={columns}
      rows={pageCustomers}
      endAdornment={sentinel}
      getRowId={getCustomerId}
      onRowClick={openCustomer}
      minWidth={CUSTOMER_TABLE_MIN_WIDTH}
    />
  );
};

export default CustomersTable;
