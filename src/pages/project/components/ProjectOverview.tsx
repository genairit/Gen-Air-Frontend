import ProjectTasksCard from "./ProjectTasksCard";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { useState } from "react";
import { Box } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import TaskFormPopup from "../../task-form/components/TaskFormPopup";
import ProjectSlotAction from "./ProjectSlotAction";
import ProjectChecklist from "./ProjectChecklist";
import ProjectOverviewDetails from "./ProjectOverviewDetails";
import ProjectOverviewTable, { type IProjectOverviewRow } from "./ProjectOverviewTable";
import ProjectEstimateCreateButton from "./ProjectEstimateCreateButton";
import ProjectQuotationCreateButton from "./ProjectQuotationCreateButton";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import { PROJECT_TABS, PROJECT_TAB_PARAM } from "../../../constants/project-workspace.constant";
import { useProjectWorkspaceQuery } from "../../../hooks/project-workspace-query.hook";
import { useProjectQuotationsQuery } from "../../../hooks/queries/quotation.query";
import { useEngineeringDrawingsQuery } from "../../../hooks/queries/engineering-drawing.query";
import { useEngineeringFile } from "../../../hooks/engineering-file.hook";
import { useEstimatesQuery } from "../../../hooks/engineering-estimate.hook";
import { useBoqEstimatesQuery } from "../../../hooks/queries/boq-estimate.query";
import { BOQ_SCOPE_LABELS } from "../../../constants/boq-estimate.constant";
import { useTasksQuery } from "../../../hooks/queries/task.query";
import { DRAWING_STATUS_LABELS } from "../../../constants/engineering-drawing.constant";
import { ESTIMATE_STATUS_LABELS } from "../../../constants/engineering-estimate.constant";
import {
  QUOTATION_STATUS_LABELS,
  QUOTATION_DERIVED_STATUS_LABELS,
} from "../../../constants/quotation.constant";
import { TASK_STATUS_LABELS } from "../../../constants/task.constant";
import { buildTaskPath, projectQuotationOrigin } from "../../../utilities/route.utility";
import {
  isProjectOrder,
  buildProjectQuotationPath,
} from "../../../utilities/quotation-sharing.utility";
import { quotationNeedsCorrection } from "../../../utilities/quotation-rejection.utility";
import { quotationMoney } from "../../../utilities/quotation.utility";
import { formatDateInputDisplay } from "../../../utilities/date.utility";
import {
  buildEstimateDetailPath,
  estimateOrigin,
} from "../../../utilities/engineering-estimate.utility";
import { isAutomaticQuotationProject } from "../../../utilities/apartment.utility";
import type { IApiProject } from "../../../interfaces/api.interface";
import type { ReactNode } from "react";

const MAX_GROUP_ITEMS = 4;

interface IOverviewQuery {
  isPending: boolean;
  isError: boolean;
  refetch: () => Promise<unknown>;
}

interface IOverviewGroup {
  id: string;
  label: string;
  items: Omit<IProjectOverviewRow, "type">[];
  query: IOverviewQuery;
  action?: ReactNode;
  showAll?: () => void;
  hasMore?: boolean;
  empty?: string;
}

const overviewRows = ({
  id,
  label,
  items,
  query,
  action,
  showAll,
  hasMore,
  empty = "אין",
}: IOverviewGroup): IProjectOverviewRow[] => {
  const more = showAll && (hasMore || items.length > MAX_GROUP_ITEMS);
  const actions =
    action || more ? (
      <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
        {action}
        {more && (
          <Button
            text="הצגת הכול"
            ariaLabel={`הצגת הכול · ${label}`}
            size="compact"
            variant="neutral"
            onClick={showAll}
          />
        )}
      </Box>
    ) : null;
  if (items.length === 0) {
    return [
      {
        id,
        type: label,
        name: query.isError
          ? "טעינת הפריטים נכשלה"
          : query.isPending
            ? "בטעינה…"
            : more
              ? "פריטים נוספים זמינים"
              : empty,
        action: query.isError ? (
          <Button
            text="ניסיון נוסף"
            size="compact"
            variant="neutral"
            onClick={() => void query.refetch()}
          />
        ) : (
          actions
        ),
      },
    ];
  }

  return items.slice(0, MAX_GROUP_ITEMS).map((item, index) => ({
    ...item,
    type: index === 0 ? label : "",
    action: index === 0 ? actions : undefined,
  }));
};

const ProjectOverview = ({ project, canDraw }: { project: IApiProject; canDraw: boolean }) => {
  const user = useSessionUser();
  const [creatingTask, setCreatingTask] = useState(false);
  const [showTasks, setShowTasks] = useState(false);
  const closeTasks = () => setShowTasks(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { update, openFiles } = useProjectWorkspaceQuery();
  const canOpenDrive = hasPermission(user, PERMISSIONS.DRIVE_READ);
  const canReadTasks = hasPermission(user, PERMISSIONS.TASKS_READ);
  const canReadFile = canReadTasks && hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const canReadQuotes = hasPermission(user, PERMISSIONS.QUOTATIONS_READ);
  const canReadEstimates =
    isAutomaticQuotationProject(project) &&
    hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_READ);
  const showQuoteAction =
    Boolean(project.customerId) && hasPermission(user, PERMISSIONS.QUOTATIONS_CREATE);
  const canCreateEstimate = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canSubmitDrawing = hasPermission(user, PERMISSIONS.EXECUTION_PLANS_SUBMIT);
  const canCreateTask = hasPermission(user, PERMISSIONS.TASKS_CREATE);
  const { summary } = useEngineeringFile(project.id, canReadFile);
  const quotes = useProjectQuotationsQuery(project.id, canReadQuotes);
  const drawings = useEngineeringDrawingsQuery(project.id, canDraw);
  const estimates = useEstimatesQuery(project.id, canReadEstimates);
  const canReadBoq = hasPermission(user, PERMISSIONS.PROJECT_BOQ_READ);
  const boqEstimates = useBoqEstimatesQuery(project.id, canReadBoq);
  const tasks = useTasksQuery({ projectId: project.id }, canReadTasks);
  const openTab = (tab: keyof typeof PROJECT_TABS) =>
    update(PROJECT_TAB_PARAM, PROJECT_TABS[tab].id);
  const review = () => openFiles("review");
  const quotationReturn = projectQuotationOrigin(location, true);
  const openTask = (taskId: string) =>
    navigate(buildTaskPath(taskId), {
      state: {
        taskProjectReturnTo: quotationReturn.quotationReturnTo,
        buildingSearch: location.state?.buildingSearch,
      },
    });
  const quotationRows = (accepted: boolean) =>
    (quotes.data?.pages.flatMap((page) => page.items) ?? [])
      .filter((quote) => isProjectOrder(quote) === accepted)
      .map((quote) => ({
        id: quote.id,
        name: quote.number,
        detail: `גרסה ${quote.version} · ${quotationMoney(accepted ? quote.totals.total : quote.totals.pretax)}`,
        status: accepted
          ? quote.customerState === "accepted"
            ? "אושרה על ידי הלקוח"
            : "הזמנה"
          : quote.customerState === "waiting"
            ? QUOTATION_DERIVED_STATUS_LABELS.SENT
            : quotationNeedsCorrection(quote)
              ? QUOTATION_DERIVED_STATUS_LABELS.NEEDS_FIX
              : QUOTATION_STATUS_LABELS[quote.status],
        onOpen: () => navigate(buildProjectQuotationPath(quote), { state: quotationReturn }),
      }));

  const file = canReadFile ? summary.data : undefined;
  const quoteAction = file && (
    <ProjectSlotAction type="quotation" projectId={project.id} file={file} />
  );
  const planAction = file && (
    <ProjectSlotAction type="planning" projectId={project.id} file={file} />
  );
  const latestDrawing = drawings.data?.[0];
  const rows = [
    ...(canReadQuotes
      ? [
          ...overviewRows({
            id: "quotations",
            label: "הצעת מחיר",
            items: quotationRows(false),
            query: quotes,
            showAll: () => openTab("quotations"),
            hasMore: quotes.hasNextPage,
            action: (showQuoteAction || quoteAction) && (
              <>
                {showQuoteAction && (
                  <ProjectQuotationCreateButton project={project} fromOverview />
                )}
                {quoteAction}
              </>
            ),
          }),
          ...overviewRows({
            id: "orders",
            label: "הזמנה",
            items: quotationRows(true),
            query: quotes,
            showAll: () => openTab("orders"),
            hasMore: quotes.hasNextPage,
            empty: "נפתחת מהצעה שאושרה",
          }),
        ]
      : []),
    ...(canDraw
      ? overviewRows({
          id: "drawing",
          label: "תוכנית",
          query: drawings,
          items: latestDrawing
            ? [
                {
                  id: latestDrawing.id,
                  name: `גרסה ${latestDrawing.version}`,
                  status: DRAWING_STATUS_LABELS[latestDrawing.status],
                  onOpen: review,
                },
              ]
            : [],
          action: ((!latestDrawing && canSubmitDrawing) || planAction) && (
            <>
              {!latestDrawing && canSubmitDrawing && (
                <Button text="הגשת תוכנית" size="compact" variant="neutral" onClick={review} />
              )}
              {planAction}
            </>
          ),
        })
      : []),
    ...(canReadEstimates
      ? overviewRows({
          id: "estimates",
          label: "כתב כמויות",
          query: estimates,
          items:
            estimates.data?.pages
              .flatMap((page) => page.items)
              .map((estimate) => ({
                id: estimate.id,
                name: estimate.name,
                status: ESTIMATE_STATUS_LABELS[estimate.status],
                onOpen: () =>
                  navigate(buildEstimateDetailPath(estimate.id), {
                    state: estimateOrigin(location, project.id, PROJECT_TABS.overview.id),
                  }),
              })) ?? [],
          showAll: () => openTab("estimates"),
          hasMore: estimates.hasNextPage,
          action: canCreateEstimate && (
            <ProjectEstimateCreateButton projectId={project.id} returnTab="overview" />
          ),
        })
      : []),
    ...(canReadBoq
      ? overviewRows({
          id: "boq-estimates",
          label: "חישוב כמויות",
          query: boqEstimates,
          items: (boqEstimates.data ?? []).map((estimate) => ({
            id: estimate.id,
            name: estimate.name,
            status: BOQ_SCOPE_LABELS[estimate.scope],
            onOpen: () => openTab("boq"),
          })),
          showAll: () => openTab("boq"),
        })
      : []),
    ...(canReadTasks
      ? overviewRows({
          id: "tasks",
          label: "משימה",
          query: tasks,
          items:
            tasks.data?.pages
              .flatMap((page) => page.items)
              .filter((task) => task.taskType === "general" || task.isCaseGeneral)
              .map((task) => ({
                id: task.id,
                name: task.title,
                status: TASK_STATUS_LABELS[task.status],
                detail: task.dueDate
                  ? formatDateInputDisplay(task.dueDate.slice(0, 10))
                  : undefined,
                onOpen: () => openTask(task.id),
              })) ?? [],
          showAll: () => setShowTasks(true),
          hasMore:
            canCreateTask || tasks.hasNextPage ||
            tasks.data?.pages.some((page) =>
              page.items.some((task) => task.taskType !== "general" && !task.isCaseGeneral),
            ),
          action: (
            <>
              {canCreateTask && (
                <Button
                  text="יצירת משימה"
                  size="compact"
                  variant="neutral"
                  onClick={() => setCreatingTask(true)}
                />
              )}
              {!canReadQuotes && quoteAction}
              {!canDraw && planAction}
            </>
          ),
        })
      : []),
  ];

  return (
    <>
      <Box
        sx={{
          display: "grid",
          gap: { xs: 1.5, md: 3 },
          alignItems: "start",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 1fr) minmax(250px, 31%)",
          },
        }}
      >
        <Box sx={{ minWidth: 0, display: "grid", gap: 2 }}>
          {rows.length > 0 && <ProjectOverviewTable rows={rows} />}
          {summary.data && canReadFile && (
            <ProjectChecklist projectId={project.id} file={summary.data} />
          )}
        </Box>
        <ProjectOverviewDetails
          project={project}
          engineer={summary.data?.owner ?? null}
          openPeople={() => openTab("people")}
          openDrive={canOpenDrive ? () => openFiles() : undefined}
        />
      </Box>
      {showTasks && canReadTasks && (
        <GenericPopup
          open
          maxWidth="lg"
          align="start"
          title="משימות בתיק"
          onClose={closeTasks}
          closeAfterAction={false}
          buttons={{ primary: { text: "סיום", onClick: closeTasks } }}
          content={<ProjectTasksCard project={project} />}
        />
      )}
      {creatingTask && canCreateTask && (
        <TaskFormPopup
          mode="create"
          project={project}
          initialTaskType="general"
          onClose={() => setCreatingTask(false)}
          onCreated={openTask}
        />
      )}
    </>
  );
};

export default ProjectOverview;
