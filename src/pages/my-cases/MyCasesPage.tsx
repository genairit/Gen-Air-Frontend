import {
  buildTaskPath,
  buildProjectPath,
  buildCustomerPath,
  buildQuotationPath,
} from "../../utilities/route.utility";

import {
  groupMyCases,
  projectKeyOf,
  summarizeMyTasks,
  projectFilterOptions,
  apartmentFilterOptions,
} from "../../utilities/my-cases.utility";

import {
  MY_CASES_COPY,
  FOLLOW_UP_COPY,
  BOQ_QUEUE_COPY,
  PLAN_QUEUE_COPY,
  APPROVAL_QUEUE_COPY,
} from "../../constants/my-cases.constant";

import {
  useFollowUpsQuery,
  useKeepDraftMutation,
  usePostponePlanMutation,
  useSnoozeFollowUpMutation,
} from "../../hooks/queries/follow-up.query";

import { useState } from "react";
import { Box } from "@mui/material";
import Card from "../../components/Card/Card";
import Chip from "../../components/Chip/Chip";
import { usePageStyles } from "../page.style";
import MyCaseSections from "./MyCaseSections";
import { useNavigate } from "react-router-dom";
import { useStyles } from "./MyCasesPage.style";
import Button from "../../components/Button/Button";
import { ICON_NAMES } from "../../constants/icon.constant";
import { useSessionUser } from "../../store/session.store";
import { CHIP_VARIANTS } from "../../constants/chip.constant";
import { ROUTE_PATHS } from "../../constants/routes.constant";
import { useMyOpenTasks } from "../../hooks/my-open-tasks.hook";
import EmptyState from "../../components/EmptyState/EmptyState";
import { addDaysToDateInput } from "../../utilities/date.utility";
import { PERMISSIONS } from "../../constants/permission.constant";
import InlineError from "../../components/InlineError/InlineError";
import SelectField from "../../components/SelectField/SelectField";
import { buildProjectTabPath } from "../../utilities/route.utility";
import LoadingState from "../../components/LoadingState/LoadingState";
import { usePlanListQuery } from "../../hooks/queries/plan-list.query";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { PROJECT_TABS } from "../../constants/project-workspace.constant";
import { useQuotationListQuery } from "../../hooks/queries/quotation.query";
import { useAllBoqEstimatesQuery } from "../../hooks/queries/boq-estimate.query";
import { GLOBAL_SEARCH_SHORTCUT_KEY } from "../../constants/global-search.constant";
import { DRAWING_STATUS_LABELS } from "../../constants/engineering-drawing.constant";
import { BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";
import { hasPermission, canCancelQuotation } from "../../utilities/permission.utility";
import { QUOTATION_STATUS, QUOTATION_INTENT } from "../../constants/quotation.constant";

const ALL = "";

const MyCasesPage = () => {
  const styles = useStyles();
  const page = usePageStyles();
  const navigate = useNavigate();
  const [projectKey, setProjectKey] = useState(ALL);
  const [apartmentKey, setApartmentKey] = useState(ALL);
  const { data: tasks = [], isLoading, isError } = useMyOpenTasks();
  const followUpData = useFollowUpsQuery().data;
  const followUps = followUpData?.quotations ?? [];
  const taskFollowUps = followUpData?.tasks ?? [];
  const planFollowUps = followUpData?.plans ?? [];
  const postponePlan = usePostponePlanMutation();
  const snooze = useSnoozeFollowUpMutation();
  const keepDraft = useKeepDraftMutation();
  const sessionUser = useSessionUser();
  const canUpdateQuotations = hasPermission(sessionUser, PERMISSIONS.QUOTATIONS_UPDATE);
  const canCancelQuotations = canCancelQuotation(sessionUser);
  const canApprove = hasPermission(sessionUser, PERMISSIONS.QUOTATIONS_APPROVE);
  const inReview = useQuotationListQuery("", QUOTATION_STATUS.REVIEW, false);
  const canReadPlans = hasPermission(sessionUser, PERMISSIONS.EXECUTION_PLANS_READ);
  const canApprovePlans = hasPermission(sessionUser, PERMISSIONS.EXECUTION_PLANS_APPROVE);
  const plans = usePlanListQuery({ enabled: canReadPlans }).data ?? [];
  const myName = sessionUser ? `${sessionUser.firstName} ${sessionUser.lastName}`.trim() : "";
  const myPlans = plans.filter(
    plan => plan.submitterName === myName && !["executing", "complete"].includes(plan.status),
  );
  const checkPlans = canApprovePlans ? plans.filter(plan => plan.status === "accepted") : [];
  const canReadBoqs = hasPermission(sessionUser, PERMISSIONS.PROJECT_BOQ_READ);
  const openQuestionBoqs = (useAllBoqEstimatesQuery({ enabled: canReadBoqs }).data ?? []).filter(
    boq => boq.openQuestions > 0,
  );
  const planBlocks = [
    { id: "mine", title: PLAN_QUEUE_COPY.MINE_TITLE, items: myPlans },
    { id: "check", title: PLAN_QUEUE_COPY.CHECK_TITLE, items: checkPlans },
  ].filter(block => block.items.length > 0);
  const reviewQuotations = canApprove
    ? (inReview.data?.pages.flatMap(page => page.items) ?? [])
    : [];

  if (isLoading) return <LoadingState />;
  if (isError) {
    return <InlineError message={MY_CASES_COPY.LOAD_ERROR} />;
  }

  const options = projectFilterOptions(tasks);
  const activeKey = options.some(option => option.value === projectKey) ? projectKey : ALL;
  const apartments = activeKey ? apartmentFilterOptions(tasks, activeKey) : [];
  const activeApartment = apartments.some(option => option.value === apartmentKey)
    ? apartmentKey
    : ALL;
  const visible = tasks.filter(
    task =>
      (!activeKey || projectKeyOf(task) === activeKey) &&
      (!activeApartment || (task.projectId ?? "—") === activeApartment),
  );
  const counts = summarizeMyTasks(visible);
  const cases = groupMyCases(visible);
  const openCase = (item: (typeof cases)[number]) =>
    navigate(
      item.projectId
        ? buildProjectPath(item.projectId)
        : item.customerId
          ? buildCustomerPath(item.customerId)
          : buildTaskPath(item.tasks[0].id),
    );
  const tiles = [
    [counts.urgent, MY_CASES_COPY.TILE_URGENT],
    [counts.waiting, MY_CASES_COPY.TILE_WAITING],
    [counts.approval, MY_CASES_COPY.TILE_APPROVAL],
    [followUpData?.openDrafts ?? 0, MY_CASES_COPY.TILE_QUOTES_WAITING],
    [
      followUps.filter(notice => notice.kind === "awaiting_customer").length,
      MY_CASES_COPY.TILE_QUOTES_FOLLOW,
    ],
  ] as const;
  return (
    <Box sx={page.page}>
      <Box sx={styles.tiles}>
        {tiles.map(([value, label]) => (
          <Card
            key={label}
            ariaLabel={label}
            onClick={() =>
              navigate(
                label === MY_CASES_COPY.TILE_QUOTES_WAITING ||
                  label === MY_CASES_COPY.TILE_QUOTES_FOLLOW
                  ? ROUTE_PATHS.QUOTATIONS
                  : ROUTE_PATHS.TASKS,
              )
            }
          >
            <Box component="b" sx={styles.tileValue}>
              {value}
            </Box>
            <Box component="span" sx={styles.tileLabel}>
              {label}
            </Box>
          </Card>
        ))}
      </Box>

      {reviewQuotations.length > 0 && (
        <Card gap="8px" ariaLabel={APPROVAL_QUEUE_COPY.TITLE}>
          <Box sx={styles.sectionHeader}>
            <Box component="b" sx={styles.sectionTitle}>
              {APPROVAL_QUEUE_COPY.TITLE}
            </Box>
            <Chip variant={CHIP_VARIANTS.PLAIN} label={`${reviewQuotations.length}`} />
          </Box>
          {reviewQuotations.map(quotation => (
            <Box key={quotation.id} sx={styles.caseRow}>
              <Box
                type="button"
                component="button"
                sx={styles.caseHead}
                onClick={() => navigate(buildQuotationPath(quotation.id))}
              >
                <Box sx={styles.caseTitle}>{quotation.customerName ?? quotation.number}</Box>
                <Box sx={styles.casePlace}>
                  {quotation.number}
                  {quotation.projectName ? ` · ${quotation.projectName}` : ""} ·{" "}
                  {APPROVAL_QUEUE_COPY.HINT}
                </Box>
              </Box>
            </Box>
          ))}
        </Card>
      )}

      {planBlocks.map(block => (
        <Card gap="8px" key={block.id} ariaLabel={block.title}>
          <Box sx={styles.sectionHeader}>
            <Box component="b" sx={styles.sectionTitle}>
              {block.title}
            </Box>
            <Chip variant={CHIP_VARIANTS.PLAIN} label={`${block.items.length}`} />
          </Box>
          {block.items.map(plan => (
            <Box key={plan.id} sx={styles.caseRow}>
              <Box
                type="button"
                component="button"
                sx={styles.caseHead}
                onClick={() =>
                  navigate(
                    buildProjectTabPath(
                      plan.parentProjectId ?? plan.projectId,
                      PROJECT_TABS.plans.id,
                    ),
                  )
                }
              >
                <Box sx={styles.caseTitle}>{plan.parentProjectName ?? plan.projectName}</Box>
                <Box sx={styles.casePlace}>
                  {PLAN_QUEUE_COPY.VERSION} {plan.version} ·{" "}
                  {DRAWING_STATUS_LABELS[plan.status as keyof typeof DRAWING_STATUS_LABELS] ??
                    plan.status}
                </Box>
              </Box>
            </Box>
          ))}
        </Card>
      ))}

      {openQuestionBoqs.length > 0 && (
        <Card gap="8px" ariaLabel={BOQ_QUEUE_COPY.TITLE}>
          <Box sx={styles.sectionHeader}>
            <Box component="b" sx={styles.sectionTitle}>
              {BOQ_QUEUE_COPY.TITLE}
            </Box>
            <Chip variant={CHIP_VARIANTS.PLAIN} label={`${openQuestionBoqs.length}`} />
          </Box>
          {openQuestionBoqs.map(boq => (
            <Box key={boq.id} sx={styles.caseRow}>
              <Box
                type="button"
                component="button"
                sx={styles.caseHead}
                onClick={() => navigate(buildProjectTabPath(boq.projectId, PROJECT_TABS.boq.id))}
              >
                <Box sx={styles.caseTitle}>{boq.name}</Box>
                <Box sx={styles.casePlace}>
                  {boq.projectName ?? ""} · {boq.openQuestions} {BOQ_QUEUE_COPY.OPEN}
                </Box>
              </Box>
            </Box>
          ))}
        </Card>
      )}

      {followUps.length + taskFollowUps.length + planFollowUps.length > 0 && (
        <Card gap="8px">
          <Box sx={styles.sectionHeader}>
            <Box component="b" sx={styles.sectionTitle}>
              {FOLLOW_UP_COPY.TITLE}
            </Box>
            <Chip
              variant={CHIP_VARIANTS.PLAIN}
              label={`${followUps.length + taskFollowUps.length + planFollowUps.length}`}
            />
          </Box>
          {snooze.isError && <InlineError message={getApiErrorMessage(snooze.error)} />}
          {followUps.map(notice => (
            <Box sx={styles.caseRow} key={notice.quotationId}>
              <Box
                type="button"
                component="button"
                sx={styles.caseHead}
                onClick={() => navigate(buildQuotationPath(notice.quotationId))}
              >
                <Box sx={styles.caseTitle}>{notice.customerName ?? notice.number}</Box>
                <Box sx={styles.casePlace}>
                  {notice.number} ·{" "}
                  {notice.kind === "stale_draft"
                    ? FOLLOW_UP_COPY.STALE_DRAFT_HINT
                    : `${FOLLOW_UP_COPY.AWAITING_HINT} ${new Date(notice.since).toLocaleDateString("he-IL")}`}
                </Box>
              </Box>
              {notice.sourceVersion !== null && canUpdateQuotations && (
                <Button
                  size="compact"
                  disabled={snooze.isPending}
                  text={FOLLOW_UP_COPY.STILL_WAITING}
                  onClick={() => {
                    if (notice.sourceVersion === null) return;
                    snooze.mutate({
                      id: notice.quotationId,
                      version: notice.sourceVersion,
                      date: addDaysToDateInput(FOLLOW_UP_COPY.SNOOZE_DAYS),
                    });
                  }}
                />
              )}
              {notice.kind === "awaiting_customer" && canCancelQuotations && (
                <>
                  <Button
                    size="compact"
                    text={FOLLOW_UP_COPY.CANCELLED}
                    onClick={() =>
                      navigate(buildQuotationPath(notice.quotationId), {
                        state: { quotationIntent: QUOTATION_INTENT.CANCEL },
                      })
                    }
                  />
                  <Button
                    size="compact"
                    text={FOLLOW_UP_COPY.ORDER}
                    onClick={() =>
                      navigate(buildQuotationPath(notice.quotationId), {
                        state: { quotationIntent: QUOTATION_INTENT.ORDER },
                      })
                    }
                  />
                </>
              )}
              {notice.kind === "stale_draft" && canUpdateQuotations && (
                <Button
                  size="compact"
                  disabled={keepDraft.isPending}
                  text={FOLLOW_UP_COPY.KEEP_DRAFT}
                  onClick={() => keepDraft.mutate(notice.quotationId)}
                />
              )}
              <Chip
                variant={notice.kind === "stale_draft" ? CHIP_VARIANTS.INSET : CHIP_VARIANTS.ALERT}
                label={
                  notice.kind === "stale_draft"
                    ? FOLLOW_UP_COPY.STALE_DRAFT
                    : FOLLOW_UP_COPY.AWAITING_CUSTOMER
                }
              />
            </Box>
          ))}
          {taskFollowUps.map(notice => (
            <Box sx={styles.caseRow} key={notice.taskId}>
              <Box
                type="button"
                component="button"
                sx={styles.caseHead}
                onClick={() => navigate(buildTaskPath(notice.taskId))}
              >
                <Box sx={styles.caseTitle}>{notice.title}</Box>
                <Box sx={styles.casePlace}>
                  {[
                    notice.projectName,
                    notice.waitingFor && `${FOLLOW_UP_COPY.TASK_WAITING_FOR}${notice.waitingFor}`,
                    `${FOLLOW_UP_COPY.TASK_SINCE} ${new Date(notice.since).toLocaleDateString("he-IL")}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Box>
              </Box>
              <Chip variant={CHIP_VARIANTS.ALERT} label={FOLLOW_UP_COPY.TASK_WAITING} />
            </Box>
          ))}
          {planFollowUps.map(notice => (
            <Box sx={styles.caseRow} key={notice.planId}>
              <Box
                type="button"
                component="button"
                sx={styles.caseHead}
                onClick={() => navigate(buildProjectPath(notice.projectId))}
              >
                <Box sx={styles.caseTitle}>{notice.projectName}</Box>
                <Box sx={styles.casePlace}>
                  {FOLLOW_UP_COPY.PLAN_HINT} ·{" "}
                  {(DRAWING_STATUS_LABELS as Record<string, string | undefined>)[notice.status] ??
                    notice.status}{" "}
                  · {new Date(notice.since).toLocaleDateString("he-IL")}
                </Box>
              </Box>
              <Button
                size="compact"
                text={FOLLOW_UP_COPY.PLAN_LATER}
                disabled={postponePlan.isPending}
                onClick={() => postponePlan.mutate(notice.planId)}
              />
              <Chip variant={CHIP_VARIANTS.ALERT} label={FOLLOW_UP_COPY.PLAN_WAITING} />
            </Box>
          ))}
        </Card>
      )}

      <Card gap="8px">
        <Box sx={styles.toolbar}>
          <Chip
            variant={CHIP_VARIANTS.PLAIN}
            label={`${cases.length} תיקים · ${visible.length} משימות`}
          />
          {options.length > 1 && (
            <Box sx={styles.filter}>
              <SelectField
                compact
                value={activeKey}
                ariaLabel={MY_CASES_COPY.PROJECT_FILTER_LABEL}
                items={[{ value: ALL, label: MY_CASES_COPY.ALL_PROJECTS }, ...options]}
                onChange={event => {
                  setProjectKey(event.target.value);
                  setApartmentKey(ALL);
                }}
              />
            </Box>
          )}
          {activeKey && apartments.length > 1 && (
            <Box sx={styles.filter}>
              <SelectField
                compact
                value={activeApartment}
                ariaLabel={MY_CASES_COPY.APARTMENT_FILTER_LABEL}
                onChange={event => setApartmentKey(event.target.value)}
                items={[{ value: ALL, label: MY_CASES_COPY.ALL_APARTMENTS }, ...apartments]}
              />
            </Box>
          )}
          {activeKey && (
            <Button
              text={MY_CASES_COPY.CLEAR}
              onClick={() => {
                setProjectKey(ALL);
                setApartmentKey(ALL);
              }}
            />
          )}
          <Box sx={styles.spacer} />
          <Button
            text={MY_CASES_COPY.OPEN_CASE}
            variant={BUTTON_VARIANTS.PRIMARY}
            onClick={() => {
              document.dispatchEvent(
                new KeyboardEvent("keydown", { key: GLOBAL_SEARCH_SHORTCUT_KEY }),
              );
            }}
          />
          <Button text={MY_CASES_COPY.ALL_TASKS} onClick={() => navigate(ROUTE_PATHS.TASKS)} />
        </Box>

        {cases.length === 0 && (
          <EmptyState
            icon={ICON_NAMES.TASKS}
            title={MY_CASES_COPY.EMPTY_TITLE}
            description={MY_CASES_COPY.EMPTY_DESCRIPTION}
          />
        )}

        <MyCaseSections cases={cases} onOpen={openCase} />
      </Card>
    </Box>
  );
};

export default MyCasesPage;
