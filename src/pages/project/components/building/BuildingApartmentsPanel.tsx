import { type FC } from "react";
import ApartmentsTable from "./ApartmentsTable";
import { Box, useMediaQuery } from "@mui/material";
import { usePageStyles } from "../../../page.style";
import Tabs from "../../../../components/Tabs/Tabs";
import Button from "../../../../components/Button/Button";
import { useLocation, useNavigate } from "react-router-dom";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import { useSessionUser } from "../../../../store/session.store";
import { PERMISSIONS } from "../../../../constants/permission.constant";
import type { IApiProject } from "../../../../interfaces/api.interface";
import { hasPermission } from "../../../../utilities/permission.utility";
import NoticeBanner from "../../../../components/NoticeBanner/NoticeBanner";
import { MOBILE_LAYOUT_QUERY } from "../../../../constants/layout.constant";
import { buildNewApartmentPath } from "../../../../utilities/route.utility";
import { useApartmentImport } from "../../../../hooks/apartment-import.hook";
import { BUILDING_PAGE_COPY } from "../../../../constants/apartment.constant";
import { ALL_STAGES_TILE_ID } from "../../../../constants/stage-tile.constant";
import { useProjectStagesQuery } from "../../../../hooks/queries/project.query";
import { cleanAnswers } from "../../../../utilities/project-questionnaire.utility";
import ApartmentImport from "../../../../components/ApartmentImport/ApartmentImport";
import { toStageTiles, toStageFilter } from "../../../../utilities/stage-tile.utility";
import { useApartmentStageCountsQuery } from "../../../../hooks/queries/apartment.query";
import { QUESTIONNAIRE_COPY } from "../../../../constants/project-questionnaire.constant";
import { useProjectWorkspaceQuery } from "../../../../hooks/project-workspace-query.hook";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";
import { canImportApartments } from "../../../../utilities/apartment-import-permission.utility";
import { useProjectQuestionnaireQuery } from "../../../../hooks/queries/project-questionnaire.query";
import { NOTICE_VARIANTS } from "../../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

interface IBuildingApartmentsPanelProps {
  project: IApiProject;
}

const BuildingApartmentsPanel: FC<IBuildingApartmentsPanelProps> = ({ project }) => {
  const navigate = useNavigate();
  const isMobile = useMediaQuery(MOBILE_LAYOUT_QUERY);
  const compactHeight = useMediaQuery("(max-height: 680px)");
  const styles = usePageStyles();
  const sessionUser = useSessionUser();
  const location = useLocation();
  const { params, update } = useProjectWorkspaceQuery();
  const activeTileId = params.get("apartmentStage") ?? ALL_STAGES_TILE_ID;
  const setActiveTileId = (id: string) => update("apartmentStage", id, true);
  const apartmentImport = useApartmentImport(project.id);
  const questionnaireQuery = useProjectQuestionnaireQuery(project.id);
  const isQuestionnaireMissing =
    questionnaireQuery.isSuccess &&
    Object.keys(cleanAnswers(questionnaireQuery.data.answers ?? {})).length === 0;
  const stagesQuery = useProjectStagesQuery();
  const stageCountsQuery = useApartmentStageCountsQuery(project.id);

  const stages = stagesQuery.data ?? [];
  const stageCounts = stageCountsQuery.data ?? null;
  const canCreateApartment = hasPermission(sessionUser, PERMISSIONS.APARTMENTS_CREATE);
  const canImport = canImportApartments(sessionUser);
  const importOpen = canImport && apartmentImport.open;

  const importAction = canImport ? (
    <Button
      size="compact"
      icon={ICON_NAMES.UPLOAD}
      text="ייבוא דירות מאקסל"
      variant={BUTTON_VARIANTS.NEUTRAL}
      onClick={apartmentImport.openImport}
    />
  ) : null;
  const addApartmentAction = (
    <>
      {canCreateApartment && (
        <Button
          size="compact"
          icon={ICON_NAMES.ADD}
          text={BUILDING_PAGE_COPY.ADD_APARTMENT}
          onClick={() =>
            navigate(buildNewApartmentPath(project.id), {
              state: { buildingSearch: location.search },
            })
          }
        />
      )}
      {importAction}
    </>
  );

  const stageControls = (
    <Box sx={[styles.spacedRow, { flexShrink: 0 }]}>
      <Box sx={{ maxWidth: "100%", minWidth: 0, overflowX: "auto" }}>
        <Tabs
          isScrollable={isMobile}
          activeId={activeTileId}
          onChange={setActiveTileId}
          items={toStageTiles(stages, stageCounts)}
          ariaLabel={BUILDING_PAGE_COPY.STAGES_TITLE}
        />
      </Box>
      <Box sx={styles.row({ gap: "8px" })}>{addApartmentAction}</Box>
    </Box>
  );

  return (
    <Box
      sx={[
        styles.stack({ gap: "12px" }),
        {
          minHeight: 0,
          flex: "1 1 auto",
          "& > section": { minHeight: 0, flex: "1 1 auto" },
          '& [data-app-scroll-region="apartment-rows"]': {
            minHeight: 0,
            flex: "1 1 auto",
            overflow: "auto",
            overscrollBehavior: "contain",
          },
        },
      ]}
    >
      <ApartmentImport
        open={importOpen}
        view={apartmentImport.view}
        buildingName={project.name}
        onRetry={apartmentImport.retry}
        onFinish={apartmentImport.finish}
        onClose={apartmentImport.closeImport}
        existingCount={stageCounts?.total ?? 0}
        onFilesSelected={apartmentImport.selectFiles}
        onDownloadReport={apartmentImport.downloadReport}
        onDownloadTemplate={apartmentImport.downloadTemplate}
      />
      {isQuestionnaireMissing && (
        <NoticeBanner
          variant={NOTICE_VARIANTS.warning}
          title={QUESTIONNAIRE_COPY.MISSING_TITLE}
          lines={[QUESTIONNAIRE_COPY.MISSING_LINE]}
        />
      )}
      {!compactHeight && !isMobile && stageControls}

      <ApartmentsTable
        stages={stages}
        buildingId={project.id}
        scrollToolbar={compactHeight}
        stageId={toStageFilter(activeTileId)}
        scrollingControls={compactHeight || isMobile ? stageControls : null}
      />
    </Box>
  );
};

export default BuildingApartmentsPanel;
