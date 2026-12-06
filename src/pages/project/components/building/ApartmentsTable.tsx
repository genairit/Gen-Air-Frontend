import {
  getApartmentPanelId,
  buildApartmentColumns,
  APARTMENT_TABLE_MIN_WIDTH,
} from "./columns/apartment-columns";

import {
  formatApartmentResults,
  formatVisibleApartments,
} from "../../../../utilities/apartment.utility";

import { useQueries } from "@tanstack/react-query";
import { Box, useMediaQuery } from "@mui/material";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import ApartmentMobileRow from "./ApartmentMobileRow";
import { useState, type FC, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ApartmentSelectionBar from "./ApartmentSelectionBar";
import ApartmentExpandedPanel from "./ApartmentExpandedPanel";
import { useSessionUser } from "../../../../store/session.store";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import TextField from "../../../../components/TextField/TextField";
import DataTable from "../../../../components/DataTable/DataTable";
import NextPage from "../../../../components/ScrollingList/NextPage";
import { useIdSelection } from "../../../../hooks/id-selection.hook";
import { PERMISSIONS } from "../../../../constants/permission.constant";
import { hasPermission } from "../../../../utilities/permission.utility";
import { buildApartmentPath } from "../../../../utilities/route.utility";
import InlineError from "../../../../components/InlineError/InlineError";
import { apartmentService } from "../../../../services/apartment.service";
import { SEARCH_DEBOUNCE_MS } from "../../../../constants/search.constant";
import { useDebouncedValue } from "../../../../hooks/debounced-value.hook";
import { MOBILE_LAYOUT_QUERY } from "../../../../constants/layout.constant";
import LoadingState from "../../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { BUILDING_PAGE_COPY } from "../../../../constants/apartment.constant";
import { CASE_MILESTONES } from "../../../../constants/engineering-file.constant";
import { useApartmentPagesQuery } from "../../../../hooks/queries/apartment.query";
import ProjectNameSort from "../../../../components/ProjectNameSort/ProjectNameSort";
import { engineeringFileService } from "../../../../services/engineering-file.service";
import { useProjectWorkspaceQuery } from "../../../../hooks/project-workspace-query.hook";
import type { IApiProject, IApiProjectStage } from "../../../../interfaces/api.interface";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import { withFolderDocuments } from "../../../../utilities/apartment-commercial-cell.utility";

interface IApartmentsTableProps {
  buildingId: string;
  stageId: string | null;
  scrollToolbar?: boolean;
  stages: IApiProjectStage[];
  scrollingControls?: ReactNode;
}

const DOCUMENTS_STALE_MS = 5 * 60 * 1000;

const getApartmentId = (apartment: IApiProject) => apartment.id;

const ApartmentsTable: FC<IApartmentsTableProps> = ({
  buildingId,
  stageId,
  stages,
  scrollToolbar = false,
  scrollingControls,
}) => {
  const navigate = useNavigate();
  const styles = usePageStyles();
  const isMobile = useMediaQuery(MOBILE_LAYOUT_QUERY);
  const location = useLocation();
  const { params, update } = useProjectWorkspaceQuery();
  const search = params.get("apartmentSearch") ?? "";
  const setSearch = (value: string) => update("apartmentSearch", value, true);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const requestedSort = params.get("apartmentSort");
  const nameSort = requestedSort === "desc" ? "desc" : "asc";
  const apartmentsQuery = useApartmentPagesQuery(buildingId, {
    search: debouncedSearch,
    stageId,
    nameSort,
  });

  const pages = apartmentsQuery.data?.pages ?? [];
  const user = useSessionUser();
  const showProgress =
    hasPermission(user, PERMISSIONS.TASKS_READ) && hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const progressPages = useQueries({
    queries: pages.map(page => {
      const ids = page.items.map(getApartmentId);
      return {
        queryKey: ["engineering-apartments", buildingId, ids],
        enabled: showProgress && ids.length > 0,
        queryFn: () => engineeringFileService.apartmentProgress(buildingId, ids),
      };
    }),
  });
  const progress = new Map(
    progressPages.flatMap(
      page => page.data?.map(row => [row.id, CASE_MILESTONES[row.milestone]] as const) ?? [],
    ),
  );
  const showDocuments =
    hasPermission(user, PERMISSIONS.DRIVE_READ) && hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const documentPages = useQueries({
    queries: pages.map(page => {
      const ids = page.items.map(getApartmentId);
      return {
        retry: false,
        staleTime: DOCUMENTS_STALE_MS,
        queryKey: ["apartment-documents", buildingId, ids],
        enabled: showDocuments && ids.length > 0,
        queryFn: () => apartmentService.getDocuments(buildingId, ids),
      };
    }),
  });
  const folderDocuments = new Map(
    documentPages.flatMap(
      page => page.data?.map(entry => [entry.apartmentId, entry.documents] as const) ?? [],
    ),
  );
  const apartments = pages
    .flatMap(page => page.items)
    .map(apartment => withFolderDocuments(apartment, folderDocuments.get(apartment.id)));
  const total = pages[0]?.total ?? 0;
  const selection = useIdSelection(apartments.map(getApartmentId));
  const hasSelection = selection.selectedIds.length > 0;
  const isFiltered = Boolean(debouncedSearch.trim()) || stageId !== null;
  const isEmpty = apartmentsQuery.isSuccess && apartments.length === 0;

  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
  const toggleExpanded = (apartmentId: string) =>
    setExpandedIds(current => {
      const next = new Set(current);
      if (!next.delete(apartmentId)) {
        next.add(apartmentId);
      }
      return next;
    });

  const columns = buildApartmentColumns({
    stages,
    selection,
    progress,
    expansion: { toggle: toggleExpanded, isExpanded: id => expandedIds.has(id) },
  });
  const openApartment = (apartment: IApiProject) =>
    navigate(buildApartmentPath(buildingId, apartment.id), {
      state: { buildingSearch: location.search },
    });

  const toolbar = (
    <Box sx={styles.stack({ gap: "16px" })}>
      <Box sx={styles.spacedRow}>
        <Box sx={styles.row({ gap: "8px" })}>
          <Box component="b">{BUILDING_PAGE_COPY.APARTMENTS_TITLE}</Box>
          <Box component="span" sx={styles.caption}>
            {formatApartmentResults(total)}
          </Box>
        </Box>
        <Box
          data-apartment-filters=""
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: "6px",
            flex: "1 1 320px",
            minWidth: 0,
            "& > :first-child": { flexShrink: 0 },
          }}
        >
          <ProjectNameSort
            value={nameSort}
            label="מיון דירות"
            nameLabel="שם הדירה"
            onChange={value => update("apartmentSort", value ?? "", true)}
          />
          <Box sx={{ flex: "1 1 130px", minWidth: 0, maxWidth: 460 }}>
            <TextField
              value={search}
              onChange={setSearch}
              type={FIELD_TYPES.SEARCH}
              startIcon={ICON_NAMES.SEARCH}
              placeholder={BUILDING_PAGE_COPY.SEARCH_PLACEHOLDER}
            />
          </Box>
        </Box>
      </Box>
      {hasSelection && (
        <ApartmentSelectionBar
          stages={stages}
          onClear={selection.clear}
          apartmentIds={selection.selectedIds}
        />
      )}
      {apartmentsQuery.isError && (
        <InlineError message={getApiErrorMessage(apartmentsQuery.error)} />
      )}
      {apartmentsQuery.isPending && <LoadingState label={BUILDING_PAGE_COPY.LOADING} />}
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {isFiltered ? BUILDING_PAGE_COPY.NO_RESULTS : BUILDING_PAGE_COPY.EMPTY_DESCRIPTION}
        </Box>
      )}
    </Box>
  );

  const footer = (
    <Box sx={styles.stack({ gap: "8px" })}>
      <Box component="span" sx={styles.caption}>
        {formatVisibleApartments({ visible: apartments.length, total })}
      </Box>
    </Box>
  );

  const fixedToolbar = scrollToolbar ? null : toolbar;
  const scrollingToolbar = scrollingControls ? (
    <Box sx={styles.stack({ gap: "8px" })}>
      {scrollingControls}
      {scrollToolbar && toolbar}
    </Box>
  ) : null;

  if (isMobile) {
    return (
      <Card gap="12px">
        {fixedToolbar}
        <Box
          tabIndex={0}
          data-app-scroll-region="apartment-rows"
          aria-label={BUILDING_PAGE_COPY.APARTMENTS_TITLE}
          sx={{ display: "grid", alignContent: "start", gap: "10px" }}
        >
          {scrollingToolbar}
          {apartments.map(apartment => (
            <ApartmentMobileRow
              stages={stages}
              key={apartment.id}
              apartment={apartment}
              onOpen={openApartment}
              progress={progress.get(apartment.id)}
            />
          ))}
          <NextPage query={apartmentsQuery} />
        </Box>
        {footer}
      </Card>
    );
  }

  return (
    <DataTable
      fitViewport
      footer={footer}
      columns={columns}
      rows={apartments}
      toolbar={fixedToolbar}
      getRowId={getApartmentId}
      onRowClick={openApartment}
      scrollRegion="apartment-rows"
      scrollingToolbar={scrollingToolbar}
      minWidth={APARTMENT_TABLE_MIN_WIDTH}
      endAdornment={<NextPage query={apartmentsQuery} />}
      isRowExpanded={apartment => expandedIds.has(apartment.id)}
      getExpansionId={apartment => getApartmentPanelId(apartment.id)}
      renderRowExpansion={apartment =>
        expandedIds.has(apartment.id) ? (
          <ApartmentExpandedPanel stages={stages} apartment={apartment} onOpen={openApartment} />
        ) : null
      }
    />
  );
};

export default ApartmentsTable;
