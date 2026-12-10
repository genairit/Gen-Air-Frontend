import {
  getTaskId,
  toTaskTabs,
  toSortedTaskQuery,
  formatTaskSummary,
} from "../../../utilities/task.utility";

import {
  TASK_FILTER_IDS,
  TASKS_PAGE_COPY,
  TASK_TYPE_FILTER_COPY,
} from "../../../constants/task.constant";

import {
  TASK_SORTS,
  TASK_SORT_COPY,
  TASK_SORT_OPTIONS,
} from "../../../constants/task-sort.constant";

import TaskMobileRow from "./TaskMobileRow";
import { useStyles } from "./TasksTable.style";
import { usePageStyles } from "../../page.style";
import Tabs from "../../../components/Tabs/Tabs";
import Card from "../../../components/Card/Card";
import { Box, useMediaQuery } from "@mui/material";
import Button from "../../../components/Button/Button";
import { type FC, type MouseEvent, useState } from "react";
import MyCaseSections from "../../my-cases/MyCaseSections";
import { useSessionUser } from "../../../store/session.store";
import { ICON_NAMES } from "../../../constants/icon.constant";
import TextField from "../../../components/TextField/TextField";
import DataTable from "../../../components/DataTable/DataTable";
import NextPage from "../../../components/ScrollingList/NextPage";
import { toTaskSort } from "../../../utilities/task-sort.utility";
import { groupMyCases } from "../../../utilities/my-cases.utility";
import type { IApiTask } from "../../../interfaces/task.interface";
import { buildQueueRowPath } from "../../../utilities/task.utility";
import { isTaskStatus } from "../../../utilities/guards/task.guard";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import SelectField from "../../../components/SelectField/SelectField";
import InlineError from "../../../components/InlineError/InlineError";
import { SEARCH_DEBOUNCE_MS } from "../../../constants/search.constant";
import { useDebouncedValue } from "../../../hooks/debounced-value.hook";
import { MOBILE_LAYOUT_QUERY } from "../../../constants/layout.constant";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import ProjectTaskInline from "../../project/components/ProjectTaskInline";
import ScrollingList from "../../../components/ScrollingList/ScrollingList";
import { retryTaskQueriesAction } from "../../../actions/task-query.action";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useClaimTaskMutation } from "../../../hooks/mutations/task.mutation";
import { buildTaskColumns, TASK_TABLE_MIN_WIDTH } from "../columns/task-columns";
import { buildProjectPath, buildCustomerPath } from "../../../utilities/route.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { useMyTasksQuery, useMyTaskCountsQuery } from "../../../hooks/queries/task.query";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { TASK_TYPE_VALUES, TASK_TYPE_LABELS } from "../../../constants/task-type.constant";

interface ITasksTableProps {
  canClaim: boolean;
  onEdit: ((task: IApiTask) => void) | null;
}

const TasksTable: FC<ITasksTableProps> = ({ canClaim, onEdit }) => {
  const styles = usePageStyles();
  const toolbarStyles = styles.row({ gap: "12px" });
  const searchStyles = styles.flexItem({ basis: "3 1 300px" });
  const tableStyles = useStyles();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(MOBILE_LAYOUT_QUERY);
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const rawFilter = params.get("filter");
  const filterId =
    isTaskStatus(rawFilter) || rawFilter === TASK_FILTER_IDS.URGENT
      ? rawFilter
      : TASK_FILTER_IDS.ALL;
  const sort = toTaskSort(params.get("sort") ?? "");
  const setParam = (key: string, value: string, defaultValue = "") =>
    setParams(
      previous => {
        const next = new URLSearchParams(previous);
        if (value === defaultValue) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const rawType = params.get("type");
  const taskType = TASK_TYPE_VALUES.find(type => type === rawType) ?? null;
  const query = toSortedTaskQuery({ filterId, search: debouncedSearch, sort, taskType });
  const tasksQuery = useMyTasksQuery(query);
  const countsQuery = useMyTaskCountsQuery();
  const claimMutation = useClaimTaskMutation();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const isGrouped = params.get("group") === "cases";

  const tasks = (tasksQuery.data?.pages ?? []).flatMap(page => page.items);
  const counts = countsQuery.data ?? null;
  const isEmpty = tasksQuery.isSuccess && tasks.length === 0;
  const queryError = tasksQuery.error ?? countsQuery.error ?? claimMutation.error;
  const errorMessage = getApiErrorMessage(queryError);
  const hasError = queryError !== null;
  const canRetryQuery = tasksQuery.isError || countsQuery.isError;
  const isRetrying = tasksQuery.isFetching || countsQuery.isFetching;
  const tabs = toTaskTabs(counts);
  const summary = formatTaskSummary({ visible: tasks.length, total: counts?.total ?? 0, sort });

  const user = useSessionUser();
  const file = hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const drawings =
    file &&
    hasPermission(user, PERMISSIONS.EXECUTION_PLANS_READ) &&
    hasPermission(user, PERMISSIONS.DRIVE_READ);
  const getPath = (task: IApiTask) => buildQueueRowPath(task, { file, drawings });
  const openTask = (task: IApiTask) =>
    navigate(getPath(task), {
      state: { taskQueueReturnTo: location.pathname + location.search },
    });

  const claimTask = (task: IApiTask) => claimMutation.mutate(task.id);

  const retryQueries = () =>
    retryTaskQueriesAction({
      refetchTasks: tasksQuery.refetch,
      refetchCounts: countsQuery.refetch,
    });

  const columns = buildTaskColumns({
    getPath,
    canClaim,
    onEdit,
    onClaim: claimTask,
  });

  const toolbar = (
    <Box sx={styles.stack({ gap: "16px" })}>
      <Box sx={toolbarStyles}>
        <Box sx={searchStyles}>
          <TextField
            compact
            value={search}
            type={FIELD_TYPES.SEARCH}
            startIcon={ICON_NAMES.SEARCH}
            onChange={value => setParam("q", value)}
            placeholder={TASKS_PAGE_COPY.SEARCH_PLACEHOLDER}
            slotProps={{ htmlInput: { "aria-label": TASKS_PAGE_COPY.SEARCH_LABEL } }}
          />
        </Box>
        <Box sx={tableStyles.sort}>
          <SelectField
            compact
            value={taskType ?? ""}
            ariaLabel={TASK_TYPE_FILTER_COPY.LABEL}
            onChange={event => setParam("type", event.target.value)}
            items={[
              { value: "", label: TASK_TYPE_FILTER_COPY.ALL },
              ...TASK_TYPE_VALUES.map(type => ({ value: type, label: TASK_TYPE_LABELS[type] })),
            ]}
          />
        </Box>
        <Box sx={tableStyles.sort}>
          <SelectField
            compact
            value={sort}
            items={TASK_SORT_OPTIONS}
            ariaLabel={TASK_SORT_COPY.LABEL}
            onChange={event => setParam("sort", toTaskSort(event.target.value), TASK_SORTS.DEFAULT)}
          />
        </Box>
        <Button
          onClick={() => setParam("group", isGrouped ? "" : "cases")}
          variant={isGrouped ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
          text={isGrouped ? TASKS_PAGE_COPY.UNGROUP : TASKS_PAGE_COPY.GROUP_BY_CASE}
        />
      </Box>
      <Box sx={tableStyles.filters}>
        <Tabs
          items={tabs}
          activeId={filterId}
          ariaLabel={TASKS_PAGE_COPY.FILTER_LABEL}
          onChange={value => setParam("filter", value, TASK_FILTER_IDS.ALL)}
        />
      </Box>
      {hasError && <InlineError message={errorMessage} />}
      {canRetryQuery && (
        <Box sx={styles.row({ gap: "8px" })}>
          <Button
            disabled={isRetrying}
            onClick={retryQueries}
            text={TASK_SORT_COPY.RETRY}
            variant={BUTTON_VARIANTS.NEUTRAL}
          />
        </Box>
      )}
      {tasksQuery.isPending && <LoadingState label={TASKS_PAGE_COPY.LOADING} />}
    </Box>
  );

  const footer = (
    <Box sx={styles.stack({ gap: "8px" })}>
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {TASKS_PAGE_COPY.NO_RESULTS}
        </Box>
      )}
      {tasks.length > 0 && (
        <Box component="span" sx={styles.caption}>
          {summary}
        </Box>
      )}
    </Box>
  );

  if (isGrouped) {
    const openCase = (item: ReturnType<typeof groupMyCases>[number]) =>
      navigate(
        item.projectId
          ? buildProjectPath(item.projectId)
          : item.customerId
            ? buildCustomerPath(item.customerId)
            : getPath(item.tasks[0]),
      );

    return (
      <Card gap="16px" ariaLabel={TASKS_PAGE_COPY.TITLE} sx={{ maxHeight: "100%", minHeight: 0 }}>
        {toolbar}
        <ScrollingList>
          <MyCaseSections onOpen={openCase} cases={groupMyCases(tasks)} />
          <NextPage query={tasksQuery} />
        </ScrollingList>
        {footer}
      </Card>
    );
  }

  if (isMobile) {
    return (
      <Card gap="16px" ariaLabel={TASKS_PAGE_COPY.TITLE} sx={{ maxHeight: "100%", minHeight: 0 }}>
        {toolbar}
        <ScrollingList>
          {tasks.map(task => (
            <TaskMobileRow task={task} key={task.id} onEdit={onEdit} onOpen={openTask} />
          ))}
          <NextPage query={tasksQuery} />
        </ScrollingList>
        {footer}
      </Card>
    );
  }

  return (
    <DataTable
      fitViewport
      rows={tasks}
      footer={footer}
      columns={columns}
      toolbar={toolbar}
      getRowId={getTaskId}
      onRowClick={openTask}
      minWidth={TASK_TABLE_MIN_WIDTH}
      ariaLabel={TASKS_PAGE_COPY.TITLE}
      isRowExpanded={task => task.id === expandedId}
      endAdornment={<NextPage query={tasksQuery} />}
      getExpansionId={task => `task-inline-${task.id}`}
      renderRowExpansion={task =>
        task.id === expandedId && task.projectId ? (
          <ProjectTaskInline task={task} projectId={task.projectId} canEdit={onEdit !== null} />
        ) : null
      }
      renderRowAction={task =>
        task.projectId && onEdit ? (
          <Button
            size="compact"
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={task.id === expandedId ? "−" : "+"}
            ariaLabel={`${TASKS_PAGE_COPY.QUICK_EDIT}: ${task.title}`}
            onClick={(event: MouseEvent<HTMLButtonElement>) => {
              event.stopPropagation();
              setExpandedId(current => (current === task.id ? null : task.id));
            }}
          />
        ) : null
      }
    />
  );
};

export default TasksTable;
