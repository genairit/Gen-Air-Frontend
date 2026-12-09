import {
  openBills,
  toMonthBars,
  topOpenBills,
  groupByPhase,
  collectedTotal,
  computeFigures,
} from "../../utilities/finance-dashboard.utility";

import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import { Link, useNavigate } from "react-router-dom";
import { DASHBOARD_STYLES } from "./DashboardPage.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import { ROUTE_PATHS } from "../../constants/routes.constant";
import EmptyState from "../../components/EmptyState/EmptyState";
import InlineError from "../../components/InlineError/InlineError";
import { buildProjectTabPath } from "../../utilities/route.utility";
import { DASHBOARD_COPY } from "../../constants/dashboard.constant";
import LoadingState from "../../components/LoadingState/LoadingState";
import { formatMoney } from "../../utilities/project-billing.utility";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { PROJECT_TABS } from "../../constants/project-workspace.constant";
import { PROJECT_PHASE_LABELS } from "../../constants/project-phase.constant";
import { useFinanceQuery, useFinanceMonthlyQuery } from "../../hooks/queries/finance.query";

const DashboardPage = () => {
  const page = usePageStyles();
  const navigate = useNavigate();
  const query = useFinanceQuery();
  const monthly = useFinanceMonthlyQuery();

  if (query.isPending) return <LoadingState label={DASHBOARD_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;
  if (query.data.length === 0) {
    return (
      <EmptyState
        icon={ICON_NAMES.INVOICE}
        title={DASHBOARD_COPY.EMPTY_TITLE}
        description={DASHBOARD_COPY.EMPTY_DESCRIPTION}
      />
    );
  }

  const rows = query.data;
  const figures = computeFigures(rows);
  const columns = groupByPhase(rows);
  const bills = topOpenBills(rows);
  const months = monthly.data ?? [];
  const bars = toMonthBars(months);
  const widest = Math.max(1, ...columns.map(column => column.count));
  const widestBill = bills.length > 0 ? openBills(bills[0]) : 1;
  const tiles: [string, string, string, string | null][] = [
    [
      formatMoney(figures.activeOrders),
      DASHBOARD_COPY.ACTIVE_ORDERS,
      `${figures.activeCount} ${DASHBOARD_COPY.PROJECTS}`,
      null,
    ],
    [
      formatMoney(figures.openBills),
      DASHBOARD_COPY.OPEN_BILLS,
      `${figures.openBillsCount} ${DASHBOARD_COPY.PROJECTS} · ${DASHBOARD_COPY.OPEN_BILLS_NOTE}`,
      ROUTE_PATHS.FINANCE,
    ],
    [
      formatMoney(figures.dueNow),
      DASHBOARD_COPY.DUE_NOW,
      `${figures.dueNowCount} ${DASHBOARD_COPY.PROJECTS}`,
      ROUTE_PATHS.FINANCE,
    ],
    [
      formatMoney(figures.unbilled),
      DASHBOARD_COPY.UNBILLED,
      `${DASHBOARD_COPY.PAID_TO_DATE} ${formatMoney(figures.paidToDate)}`,
      null,
    ],
  ];
  if (monthly.data) {
    tiles.push([
      formatMoney(collectedTotal(months)),
      DASHBOARD_COPY.COLLECTED_12M,
      DASHBOARD_COPY.MONTHLY_TITLE,
      null,
    ]);
  }

  return (
    <Box sx={page.page}>
      <Box sx={DASHBOARD_STYLES.tiles}>
        {tiles.map(([value, label, note, target]) => (
          <Card
            key={label}
            ariaLabel={label}
            onClick={target ? () => void navigate(target) : undefined}
          >
            <Box component="span" sx={DASHBOARD_STYLES.caption}>
              {label}
            </Box>
            <Box component="b" sx={DASHBOARD_STYLES.tileValue}>
              {value}
            </Box>
            <Box component="span" sx={DASHBOARD_STYLES.caption}>
              {note}
            </Box>
          </Card>
        ))}
      </Box>

      {monthly.data && (
        <Card gap="10px" ariaLabel={DASHBOARD_COPY.MONTHLY_TITLE}>
          <Box component="h2" sx={DASHBOARD_STYLES.sectionTitle}>
            {DASHBOARD_COPY.MONTHLY_TITLE}
          </Box>
          <Box sx={DASHBOARD_STYLES.chart}>
            {bars.map(bar => (
              <Box key={bar.month} sx={DASHBOARD_STYLES.chartMonth}>
                <Box
                  title={DASHBOARD_COPY.SUBMITTED}
                  sx={DASHBOARD_STYLES.chartBar(bar.submittedRatio, false)}
                />
                <Box
                  title={DASHBOARD_COPY.COLLECTED}
                  sx={DASHBOARD_STYLES.chartBar(bar.collectedRatio, true)}
                />
              </Box>
            ))}
          </Box>
          <Box sx={DASHBOARD_STYLES.chartLabels}>
            {bars.map(bar => (
              <Box key={bar.month} component="span">
                {bar.label}
              </Box>
            ))}
          </Box>
          <Box component="span" sx={DASHBOARD_STYLES.caption}>
            {DASHBOARD_COPY.SUBMITTED} (אפור) · {DASHBOARD_COPY.COLLECTED} (כהה)
          </Box>
        </Card>
      )}

      <Box sx={DASHBOARD_STYLES.split}>
        <Card gap="10px">
          <Box component="h2" sx={DASHBOARD_STYLES.sectionTitle}>
            {DASHBOARD_COPY.BY_PHASE}
          </Box>
          {columns.map(column => (
            <Box key={column.phase} sx={DASHBOARD_STYLES.barRow}>
              <Box component="span">{PROJECT_PHASE_LABELS[column.phase]}</Box>
              <Box sx={DASHBOARD_STYLES.track}>
                <Box sx={DASHBOARD_STYLES.fill(column.count / widest)} />
              </Box>
              <Box component="span">{column.count}</Box>
            </Box>
          ))}
        </Card>
        <Card gap="10px">
          <Box component="h2" sx={DASHBOARD_STYLES.sectionTitle}>
            {DASHBOARD_COPY.TOP_OPEN_BILLS}
          </Box>
          {bills.length === 0 && (
            <Box component="span" sx={DASHBOARD_STYLES.caption}>
              {DASHBOARD_COPY.NO_OPEN_BILLS}
            </Box>
          )}
          {bills.map(row => (
            <Box key={row.projectId} sx={DASHBOARD_STYLES.barRow}>
              <Box
                component={Link}
                sx={DASHBOARD_STYLES.link}
                to={buildProjectTabPath(row.projectId, PROJECT_TABS.developerOrder.id)}
              >
                {row.projectName}
              </Box>
              <Box sx={DASHBOARD_STYLES.track}>
                <Box sx={DASHBOARD_STYLES.fill(openBills(row) / widestBill)} />
              </Box>
              <Box component="span">{formatMoney(openBills(row))}</Box>
            </Box>
          ))}
        </Card>
      </Box>

      <Box sx={DASHBOARD_STYLES.board}>
        {columns.map(column => (
          <Box key={column.phase} sx={DASHBOARD_STYLES.column}>
            <Box component="h3" sx={DASHBOARD_STYLES.sectionTitle}>
              {PROJECT_PHASE_LABELS[column.phase]} · {column.count}
            </Box>
            {column.cards.length === 0 && (
              <Box component="span" sx={DASHBOARD_STYLES.caption}>
                {DASHBOARD_COPY.NONE}
              </Box>
            )}
            {column.cards.map(row => (
              <Card
                gap="4px"
                key={row.projectId}
                ariaLabel={row.projectName}
                onClick={() =>
                  void navigate(buildProjectTabPath(row.projectId, PROJECT_TABS.developerOrder.id))
                }
              >
                <Box component="b">{row.projectName}</Box>
                <Box component="span" sx={DASHBOARD_STYLES.caption}>
                  {row.customerName ?? ""}
                </Box>
                {(row.dueNow ?? 0) > 0 ? (
                  <Box component="span">
                    {DASHBOARD_COPY.DUE_NOW_SHORT} {formatMoney(row.dueNow)}
                  </Box>
                ) : (row.balance ?? 0) > 0 ? (
                  <Box component="span">
                    {DASHBOARD_COPY.BALANCE} {formatMoney(row.balance)}
                  </Box>
                ) : null}
              </Card>
            ))}
            {column.hidden > 0 && (
              <Button
                size="compact"
                variant="secondary"
                text={`${DASHBOARD_COPY.MORE} ${column.hidden}`}
                onClick={() => void navigate(ROUTE_PATHS.FINANCE)}
              />
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default DashboardPage;
