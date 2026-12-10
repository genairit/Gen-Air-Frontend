import {
  useProjectTypesQuery,
  useProjectStagesQuery,
  useProjectStageCountsQuery,
} from "../../hooks/queries/project.query";

import {
  PROJECT_PHASE_OPTIONS,
  type ProjectPhaseType,
} from "../../constants/project-phase.constant";

import { useState } from "react";
import BoardJenny from "./components/BoardJenny";
import { useSearchParams } from "react-router-dom";
import BoardToolbar from "./components/BoardToolbar";
import ProjectCards from "./components/ProjectCards";
import { useSessionUser } from "../../store/session.store";
import { withAllOption } from "../../utilities/option.utility";
import { PERMISSIONS } from "../../constants/permission.constant";
import { hasPermission } from "../../utilities/permission.utility";
import { SEARCH_DEBOUNCE_MS } from "../../constants/search.constant";
import { useDebouncedValue } from "../../hooks/debounced-value.hook";
import { ALL_STAGES_TILE_ID } from "../../constants/stage-tile.constant";
import { toKindGroupOptions } from "../../utilities/project-phase.utility";
import type { IProjectQuery } from "../../interfaces/api-request.interface";
import { toStageFilter, toStageFilterOptions } from "../../utilities/stage-tile.utility";
import { BOARD_COPY, ALL_OPTION_ID, BOARD_FILTER_ALL } from "../../constants/board.constant";

const BoardPage = () => {
  const [params, setParams] = useSearchParams();
  const order = params.get("projectSort");
  const nameSort = order === "asc" || order === "desc" ? order : undefined;
  const sessionUser = useSessionUser();
  const [search, setSearch] = useState("");
  const [archived, setArchived] = useState(false);
  const [typeFilterId, setTypeFilterId] = useState<string | null>(null);
  const [phase, setPhase] = useState<ProjectPhaseType | null>(null);
  const [selectedStageId, setSelectedStageId] = useState<string>(ALL_STAGES_TILE_ID);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const query: IProjectQuery = {
    search: debouncedSearch,
    managerId: null,
    phase,
    projectTypeId: typeFilterId,
    archived,
  };

  const stagesQuery = useProjectStagesQuery();
  const typesQuery = useProjectTypesQuery();
  const countsQuery = useProjectStageCountsQuery(query);

  const stages = stagesQuery.data ?? [];
  const counts = countsQuery.data ?? null;
  const stageId = toStageFilter(selectedStageId);
  const typeOptions = withAllOption(
    BOARD_FILTER_ALL.TYPES,
    toKindGroupOptions(typesQuery.data ?? []),
  );

  const selectedBuilding = typesQuery.data?.find(
    type => type.canHaveApartments && type.id === typeFilterId,
  );
  const canCreate = hasPermission(sessionUser, PERMISSIONS.PROJECTS_CREATE);
  const toolbar = (
    <BoardToolbar
      search={search}
      nameSort={nameSort}
      onSearchChange={setSearch}
      canCreateProject={canCreate}
      initialProjectTypeId={selectedBuilding?.id}
      archived={{ value: archived, onChange: setArchived }}
      canUseAirflow={hasPermission(sessionUser, PERMISSIONS.ENGINEERING_ESTIMATES_READ)}
      typeFilter={{
        options: typeOptions,
        selectedId: typeFilterId ?? ALL_OPTION_ID,
        onChange: id => setTypeFilterId(id || null),
      }}
      statusFilter={{
        items: toStageFilterOptions(stages, counts),
        value: selectedStageId,
        onChange: id => setSelectedStageId(id ?? ALL_STAGES_TILE_ID),
      }}
      phaseFilter={{
        options: withAllOption(BOARD_COPY.ALL_PHASES, PROJECT_PHASE_OPTIONS),
        selectedId: phase ?? ALL_OPTION_ID,
        onChange: id => setPhase((id || null) as ProjectPhaseType | null),
      }}
      onSortChange={next =>
        setParams(
          prev => {
            const result = new URLSearchParams(prev);
            if (next) result.set("projectSort", next);
            else result.delete("projectSort");
            return result;
          },
          { replace: true, preventScrollReset: true },
        )
      }
    />
  );

  return (
    <>
      <ProjectCards toolbar={toolbar} query={{ ...query, stageId, nameSort }} />
      {hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ) && <BoardJenny />}
    </>
  );
};

export default BoardPage;
