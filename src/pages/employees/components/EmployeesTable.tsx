import {
  getEmployeeId,
  isEmployeeDisabled,
  countUsersForFilter,
} from "../../../utilities/employee.utility";

import {
  EMPLOYEES_COPY,
  EMPLOYEE_FILTERS,
  EMPLOYEE_PAGE_SIZE,
  ALL_EMPLOYEES_FILTER_ID,
} from "../../../constants/employee.constant";

import { Box } from "@mui/material";
import { type FC, useState } from "react";
import EmployeePopup from "./EmployeePopup";
import { usePageStyles } from "../../page.style";
import Tabs from "../../../components/Tabs/Tabs";
import Button from "../../../components/Button/Button";
import { useEmployeeStyles } from "./EmployeesTable.style";
import { ICON_NAMES } from "../../../constants/icon.constant";
import TextField from "../../../components/TextField/TextField";
import DataTable from "../../../components/DataTable/DataTable";
import { toEmployee } from "../../../utilities/mappers/user.mapper";
import { formatVisibleCount } from "../../../utilities/text.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { SEARCH_DEBOUNCE_MS } from "../../../constants/search.constant";
import { useDebouncedValue } from "../../../hooks/debounced-value.hook";
import type { IEmployee } from "../../../interfaces/employee.interface";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { useProgressiveRows } from "../../../hooks/progressive-rows.hook";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useRemoveEmployeeMutation } from "../../../hooks/mutations/user.mutation";
import { BUTTON_SIZES } from "../../../components/Button/constants/button.constants";
import { useUsersQuery, useUserRoleCountsQuery } from "../../../hooks/queries/user.query";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { createEmployeeColumns, EMPLOYEE_TABLE_MIN_WIDTH } from "../columns/employee-columns";

interface IEmployeesTableProps {
  canCreate: boolean;
  canEditRoles: boolean;
  canDeleteUsers: boolean;
}

const EmployeesTable: FC<IEmployeesTableProps> = ({ canCreate, canDeleteUsers, canEditRoles }) => {
  const styles = usePageStyles();
  const employeeStyles = useEmployeeStyles();
  const [search, setSearch] = useState("");
  const [filterId, setFilterId] = useState<string>(ALL_EMPLOYEES_FILTER_ID);
  const [editor, setEditor] = useState<{ employee: IEmployee | null } | null>(null);
  const canOpenEditor = editor?.employee ? canEditRoles : canCreate;
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const activeFilter =
    EMPLOYEE_FILTERS.find(filter => filter.id === filterId) ?? EMPLOYEE_FILTERS[0];
  const usersQuery = useUsersQuery({ search: debouncedSearch, role: activeFilter.role });
  const roleCountsQuery = useUserRoleCountsQuery();
  const removeMutation = useRemoveEmployeeMutation();

  const employees = (usersQuery.data ?? []).map(toEmployee);
  const {
    rows: pageEmployees,
    nextRef,
    hasMore,
  } = useProgressiveRows(
    employees,
    EMPLOYEE_PAGE_SIZE,
    JSON.stringify([filterId, debouncedSearch]),
  );
  const sentinel = hasMore && <Box ref={nextRef} sx={{ minHeight: 1 }} />;
  const totalUsers = employees.length;
  const actionError = removeMutation.error ?? usersQuery.error;

  const filterTabs = EMPLOYEE_FILTERS.map(filter => ({
    id: filter.id,
    label: filter.label,
    count: countUsersForFilter(roleCountsQuery.data ?? null, filter),
  }));

  const columns = createEmployeeColumns({
    canDelete: canDeleteUsers,
    canEdit: canEditRoles,
    onEdit: employee => setEditor({ employee }),
    onDelete: employee => removeMutation.mutate(employee.id),
  });

  const handleFilterChange = (nextFilterId: string) => {
    setFilterId(nextFilterId);
  };

  const handleSearchChange = (nextSearch: string) => {
    setSearch(nextSearch);
  };

  return (
    <>
      <DataTable
        fitViewport
        columns={columns}
        rows={pageEmployees}
        endAdornment={sentinel}
        getRowId={getEmployeeId}
        isRowDimmed={isEmployeeDisabled}
        minWidth={EMPLOYEE_TABLE_MIN_WIDTH}
        footer={
          <Box sx={styles.spacedRow}>
            <Box component="span" sx={styles.caption}>
              {formatVisibleCount({ visible: pageEmployees.length, total: totalUsers })}
            </Box>
          </Box>
        }
        toolbar={
          <Box sx={styles.stack({ gap: "16px" })}>
            <Box sx={styles.spacedRow}>
              <Box sx={styles.flexItem({ basis: "0 1 360px" })}>
                <TextField
                  compact
                  value={search}
                  type={FIELD_TYPES.SEARCH}
                  onChange={handleSearchChange}
                  startIcon={ICON_NAMES.SEARCH}
                  placeholder={EMPLOYEES_COPY.SEARCH_PLACEHOLDER}
                />
              </Box>
              {canCreate && (
                <Button
                  size={BUTTON_SIZES.COMPACT}
                  icon={ICON_NAMES.ADD}
                  text={EMPLOYEES_COPY.ADD_TITLE}
                  onClick={() => setEditor({ employee: null })}
                />
              )}
            </Box>
            <Box sx={employeeStyles.tabScroller}>
              <Tabs
                isScrollable
                items={filterTabs}
                activeId={filterId}
                onChange={handleFilterChange}
                ariaLabel={EMPLOYEES_COPY.FILTER_BY_ROLE}
              />
            </Box>
            {actionError && <InlineError message={getApiErrorMessage(actionError)} />}
            {usersQuery.isPending && <LoadingState label={EMPLOYEES_COPY.LOADING} />}
          </Box>
        }
      />
      {editor && canOpenEditor && (
        <EmployeePopup employee={editor.employee} onClose={() => setEditor(null)} />
      )}
    </>
  );
};

export default EmployeesTable;
