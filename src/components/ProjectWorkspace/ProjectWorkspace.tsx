import {
  PROJECT_TABS,
  PROJECT_TAB_PARAM,
  LEGACY_DRAWING_TAB,
  LEGACY_ENGINEERING_TAB,
} from "../../constants/project-workspace.constant";

import Card from "../Card/Card";
import Tabs from "../Tabs/Tabs";
import { Box } from "@mui/material";
import CardHeader from "../CardHeader/CardHeader";
import { useStyles } from "./ProjectWorkspace.style";
import { useId, useState, useEffect, type ReactNode } from "react";
import type { ITabItem } from "../../interfaces/tab-item.interface";
import { WorkspaceToolbarContext } from "./WorkspaceToolbar.context";
import { TABS_VARIANTS, TAB_MODES } from "../../constants/tabs.constant";
import { useVisibleActiveTab } from "../../hooks/visible-active-tab.hook";
import { useProjectWorkspaceQuery } from "../../hooks/project-workspace-query.hook";

interface IPanel extends ITabItem {
  content: ReactNode;
  action?: ReactNode;
}

interface IWorkspaceProps {
  panels: IPanel[];
  header: ReactNode;
  defaultTab: string;
  activeTab?: string;
  footer?: ReactNode;
  layout?: "project";
  keepMounted?: boolean;
  onTabChange?: (id: string) => void;
}

const WorkspacePanel = ({
  panel,
  active,
  keepMounted,
  prefix,
  toolbar,
  projectLayout,
}: {
  panel: IPanel;
  active: boolean;
  keepMounted: boolean;
  prefix: string;
  toolbar: HTMLElement | null;
  projectLayout: boolean;
}) => {
  const styles = useStyles();
  const [visited, setVisited] = useState(active);
  if (active && !visited) setVisited(true);
  const showHeading = projectLayout && Boolean(panel.action);
  return (
    <Box
      tabIndex={0}
      role="tabpanel"
      hidden={!active}
      data-project-panel={panel.id}
      data-app-scroll-region={panel.id}
      id={`${prefix}-panel-${panel.id}`}
      aria-labelledby={`${prefix}-tab-${panel.id}`}
      sx={showHeading ? [styles.panel, styles.titledPanel] : styles.panel}
    >
      {active && showHeading && (
        <CardHeader titleElement="h2" title={panel.label} action={panel.action} />
      )}
      <WorkspaceToolbarContext.Provider value={active ? toolbar : null}>
        {(keepMounted || active || visited) && panel.content}
      </WorkspaceToolbarContext.Provider>
    </Box>
  );
};

const ProjectWorkspace = ({
  header,
  panels,
  defaultTab,
  activeTab,
  onTabChange,
  keepMounted = false,
  footer,
  layout,
}: IWorkspaceProps) => {
  const prefix = useId();
  const [toolbar, setToolbar] = useState<HTMLElement | null>(null);
  const styles = useStyles();
  const { params, update } = useProjectWorkspaceQuery();
  const requestedTab = activeTab ?? params.get(PROJECT_TAB_PARAM);
  const legacyOverview =
    !activeTab &&
    requestedTab === LEGACY_ENGINEERING_TAB &&
    panels.some(panel => panel.id === PROJECT_TABS.overview.id);
  const requested = legacyOverview
    ? PROJECT_TABS.overview.id
    : requestedTab === LEGACY_DRAWING_TAB
      ? PROJECT_TABS.files.id
      : requestedTab;
  useEffect(() => {
    if (legacyOverview) update(PROJECT_TAB_PARAM, PROJECT_TABS.overview.id, true);
  }, [legacyOverview, update]);
  const activePanel =
    panels.find(panel => panel.id === requested) ?? panels.find(panel => panel.id === defaultTab);
  const selected = activePanel?.id ?? defaultTab;
  const panelActionAttribute = activePanel?.action ? "" : null;
  const tabScroll = useVisibleActiveTab(selected);
  const selectTab = (id: string) => {
    if (id === selected) return;
    if (onTabChange) onTabChange(id);
    else update(PROJECT_TAB_PARAM, id);
  };
  const projectLayout = layout === "project";
  const tabs = (
    <Box ref={tabScroll} sx={projectLayout ? styles.projectTabBar : styles.tabBar}>
      <Tabs
        items={panels}
        activeId={selected}
        onChange={selectTab}
        mode={TAB_MODES.TABS}
        panelIdPrefix={prefix}
        ariaLabel="לשוניות הפרויקט"
        isScrollable={!projectLayout}
        variant={projectLayout ? TABS_VARIANTS.UNDERLINE : TABS_VARIANTS.SEGMENTED}
      />
    </Box>
  );

  return (
    <Box data-layout={layout} sx={styles.workspace} data-project-workspace="">
      {header}
      {projectLayout && tabs}
      <Card gap="4px" padding="8px" sx={projectLayout ? styles.projectSurface : styles.surface}>
        {!projectLayout && (
          <Box sx={styles.toolbar} data-panel-action={panelActionAttribute}>
            {tabs}
            <Box ref={setToolbar} sx={styles.actions}>
              {activePanel?.action}
            </Box>
          </Box>
        )}
        {panels.map(panel => (
          <WorkspacePanel
            panel={panel}
            key={panel.id}
            prefix={prefix}
            toolbar={toolbar}
            keepMounted={keepMounted}
            projectLayout={projectLayout}
            active={panel.id === selected}
          />
        ))}
      </Card>
      {footer && (
        <Box component="footer" sx={styles.footer}>
          {footer}
        </Box>
      )}
    </Box>
  );
};
export default ProjectWorkspace;
