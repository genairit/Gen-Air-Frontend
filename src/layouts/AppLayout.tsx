import {
  getPageTitle,
  getPageSubtitle,
  getBackLinkTarget,
  getActiveNavigationId,
} from "../utilities/route.utility";

import {
  BRAND,
  NAVIGATION_LABELS,
  APP_NAVIGATION_ITEMS,
  MOBILE_NAVIGATION_ITEMS,
} from "../constants/navigation.constant";

import { useEffect } from "react";
import { Box } from "@mui/material";
import { useStyles } from "./AppLayout.style";
import { useQuery } from "@tanstack/react-query";
import TopBar from "../components/TopBar/TopBar";
import Sidebar from "../components/Sidebar/Sidebar";
import BackLink from "../components/BackLink/BackLink";
import { useNavCounts } from "../hooks/nav-counts.hook";
import { ICON_NAMES } from "../constants/icon.constant";
import { useSessionUser } from "../store/session.store";
import { useContextBar } from "../hooks/context-bar.hook";
import BrandLogo from "../components/BrandLogo/BrandLogo";
import { ROUTE_PATHS } from "../constants/routes.constant";
import { toPerson } from "../utilities/mappers/user.mapper";
import { PERMISSIONS } from "../constants/permission.constant";
import { hasPermission } from "../utilities/permission.utility";
import CaseDrawer from "../components/CaseDrawer/CaseDrawer";
import SidebarAction from "../components/Sidebar/SidebarAction";
import { quotationService } from "../services/quotation.service";
import ContextCrumbs from "../components/ContextBar/ContextCrumbs";
import ContextActions from "../components/ContextBar/ContextActions";
import { BRAND_LOGO_WIDTHS } from "../constants/brand-logo.constant";
import { clearSessionAction } from "../actions/session-reset.action";
import FollowUpPopup from "../components/FollowUpPopup/FollowUpPopup";
import { buildGreetingSubtitle } from "../utilities/greeting.utility";
import { QUOTATION_DETAIL_KEY } from "../constants/quotation.constant";
import { switchActiveRoleAction } from "../actions/role-switch.action";
import MobileBottomNav from "../components/MobileBottomNav/MobileBottomNav";
import { withNavigationCounts } from "../utilities/navigation-count.utility";
import { refreshSessionUserAction } from "../actions/session-refresh.action";
import { Outlet, matchPath, useLocation, useNavigate } from "react-router-dom";
import { SessionBroadcastManager } from "../managers/session-broadcast.manager";
import { CASE_DRAWER_PARAM, resolveContextRoute } from "../utilities/context-bar.utility";
import { useWorkspaceScrollRestoration } from "../hooks/workspace-scroll-restoration.hook";
import { filterNavigationByPermissions } from "../utilities/navigation-permission.utility";

const AppLayout = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const { pathname, state, search } = useLocation();
  const { viewport, recordScroll } = useWorkspaceScrollRestoration();
  const sessionUser = useSessionUser();
  const contextBar = useContextBar();
  const caseProjectId = new URLSearchParams(search).get(CASE_DRAWER_PARAM)
    ? resolveContextRoute(pathname).projectId
    : null;
  const quotationId = matchPath(ROUTE_PATHS.QUOTATION, pathname)?.params.quotationId ?? "";
  const { data: quotationProjectId } = useQuery({
    enabled: false,
    queryKey: QUOTATION_DETAIL_KEY(quotationId),
    queryFn: () => quotationService.get(quotationId),
    select: quotation => quotation.primaryProject?.id ?? null,
  });
  useEffect(() => SessionBroadcastManager.subscribeToUserChanges(refreshSessionUserAction), []);
  const navCounts = useNavCounts(Boolean(sessionUser));
  const navigationItems = withNavigationCounts(
    filterNavigationByPermissions(APP_NAVIGATION_ITEMS, sessionUser),
    navCounts,
  );
  const mobileItems = filterNavigationByPermissions(MOBILE_NAVIGATION_ITEMS, sessionUser);
  const airflowNavigation = navigationItems.find(item => item.id === ROUTE_PATHS.AIRFLOW);
  if (airflowNavigation && !mobileItems.some(item => item.id === ROUTE_PATHS.BOARD)) {
    mobileItems.unshift(airflowNavigation);
  }
  const activeNavigationId = getActiveNavigationId(pathname);
  const canSeeFollowUps = hasPermission(sessionUser, PERMISSIONS.QUOTATIONS_READ);
  const isBilling = navigationItems.some(item => item.id === ROUTE_PATHS.FINANCE);

  const logout = () => {
    clearSessionAction();
    navigate(ROUTE_PATHS.LOGIN, { replace: true });
  };

  const handleNavigate = (path: string) => {
    if (path === ROUTE_PATHS.LOGIN) {
      logout();
      return;
    }

    navigate(path);
  };

  if (!sessionUser) {
    return null;
  }

  const titleComponent = [ROUTE_PATHS.CUSTOMERS, ROUTE_PATHS.AIRFLOW].some(path =>
    matchPath(path, pathname),
  )
    ? "h1"
    : "b";
  const accountMenuProps = {
    user: toPerson(sessionUser),
    activeRole: sessionUser.role,
    assignedRoles: sessionUser.assignedRoles,
    onRoleChange: switchActiveRoleAction,
  };
  const backLinkTarget = getBackLinkTarget(pathname, {
    taskQueueReturnTo: state?.taskQueueReturnTo,
    taskProjectReturnTo: state?.taskProjectReturnTo,
    quotationProjectId,
    buildingSearch: state?.buildingSearch,
    quotationReturnTo: state?.quotationReturnTo,
  });
  const backLinkState = matchPath(ROUTE_PATHS.QUOTATION_CLONE, pathname)
    ? state
    : { buildingSearch: state?.buildingSearch };
  const topBarLeading = backLinkTarget && (
    <BackLink state={backLinkState} to={backLinkTarget.to} label={backLinkTarget.label} />
  );

  return (
    <Box sx={styles.shell}>
      <Box sx={styles.sidebarSlot}>
        <Sidebar
          sx={styles.sidebar}
          items={navigationItems}
          onSelect={handleNavigate}
          activeId={activeNavigationId}
          sectionTitle={BRAND.SECTION_TITLE}
          brand={<BrandLogo adaptToColorMode width={BRAND_LOGO_WIDTHS.SIDEBAR} />}
          footer={
            <SidebarAction
              label={NAVIGATION_LABELS.LOGOUT}
              icon={ICON_NAMES.LOGOUT}
              onClick={logout}
            />
          }
        />
      </Box>

      <Box component="main" sx={styles.main}>
        <TopBar
          leading={topBarLeading}
          title={getPageTitle(pathname)}
          titleComponent={titleComponent}
          crumbs={<ContextCrumbs crumbs={contextBar.crumbs} />}
          actions={<ContextActions actions={contextBar.actions} />}
          subtitle={
            pathname === ROUTE_PATHS.HOME
              ? buildGreetingSubtitle(accountMenuProps.user.name, new Date().getHours())
              : getPageSubtitle(pathname)
          }
          {...accountMenuProps}
        />
        <Box
          ref={viewport}
          sx={styles.viewport}
          data-app-viewport=""
          onScrollCapture={recordScroll}
        >
          <Outlet />
          {canSeeFollowUps && <FollowUpPopup kind="followups" />}
          {isBilling && <FollowUpPopup kind="billing" />}
        </Box>
        {caseProjectId && (
          <CaseDrawer
            projectId={caseProjectId}
            onClose={() => navigate({ pathname, search: "" }, { replace: true })}
          />
        )}
      </Box>

      <MobileBottomNav
        items={mobileItems}
        onSelect={handleNavigate}
        sx={styles.mobileNavigation}
        activeId={activeNavigationId}
      />
    </Box>
  );
};

export default AppLayout;
