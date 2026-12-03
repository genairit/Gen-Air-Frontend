import {
  useProjectTypesQuery,
  useProjectStagesQuery,
  useProjectStageCountsQuery,
} from "../../hooks/queries/project.query";

import {
  toStageFilter,
  countInStageFilter,
  toStageFilterOptions,
} from "../../utilities/stage-tile.utility";

import { useState } from "react";
import BoardJenny from "./components/BoardJenny";
import BoardToolbar from "./components/BoardToolbar";
import ProjectCards from "./components/ProjectCards";
import { useSessionUser } from "../../store/session.store";
import { PERMISSIONS } from "../../constants/permission.constant";
import { hasPermission } from "../../utilities/permission.utility";
import { SEARCH_DEBOUNCE_MS } from "../../constants/search.constant";
import { useDebouncedValue } from "../../hooks/debounced-value.hook";
import { ALL_STAGES_TILE_ID } from "../../constants/stage-tile.constant";
import { toOptions, withAllOption } from "../../utilities/option.utility";
import type { IProjectQuery } from "../../interfaces/api-request.interface";
import { ALL_OPTION_ID, BOARD_FILTER_ALL } from "../../constants/board.constant";

const BoardPage = () => {
  const sessionUser = useSessionUser();
  const [search, setSearch] = useState("");
  const [typeFilterId, setTypeFilterId] = useState<string | null>(null);
  const [selectedStageId, setSelectedStageId] = useState<string>(ALL_STAGES_TILE_ID);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const query: IProjectQuery = {
    search: debouncedSearch,
    managerId: null,
    projectTypeId: typeFilterId,
  };

  const stagesQuery = useProjectStagesQuery();
  const typesQuery = useProjectTypesQuery();
  const countsQuery = useProjectStageCountsQuery(query);

  const stages = stagesQuery.data ?? [];
  const counts = countsQuery.data ?? null;
  const stageId = toStageFilter(selectedStageId);
  const typeOptions = withAllOption(BOARD_FILTER_ALL.TYPES, toOptions(typesQuery.data ?? []));

  const buildingTypes = typesQuery.data?.filter(type => type.canHaveApartments) ?? [];
  const selectedBuilding = buildingTypes.find(type => type.id === typeFilterId);
  const buildingType = selectedBuilding ?? buildingTypes[0];
  const canCreate = hasPermission(sessionUser, PERMISSIONS.PROJECTS_CREATE);
  const toolbar = (
    <BoardToolbar
      search={search}
      onSearchChange={setSearch}
      canCreateProject={canCreate}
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
    />
  );

  return (
    <>
      <ProjectCards
        toolbar={toolbar}
        query={{ ...query, stageId }}
        showBuildings={!typeFilterId || !!selectedBuilding}
        total={counts ? countInStageFilter(counts, stageId) : null}
        buildingTypeId={canCreate ? (buildingType?.id ?? null) : null}
      />
      {hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ) && <BoardJenny />}
    </>
  );
};

export default BoardPage;
