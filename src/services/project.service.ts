import type {
  IProjectQuery,
  IProjectPayload,
  IProjectPageQuery,
} from "../interfaces/api-request.interface";

import type { IStageMove } from "../interfaces/project.interface";
import { httpClient, ensureResponse } from "./http-client.service";
import { PROJECT_BOARD_PAGE_SIZE } from "../constants/board.constant";
import { toStageMovePayload } from "../utilities/stage-reason.utility";
import { API_ENDPOINTS, API_PAGE_SIZE } from "../constants/api.constant";
import { isRecord, isArrayOf } from "../utilities/guards/primitive.guard";
import type { ProjectPhaseType } from "../constants/project-phase.constant";
import { isApiProject, isCursorPageOf, isProjectStageCounts } from "../utilities/guards/api.guard";

export interface IApartmentSearchHit {
  id: string;
  name: string;
  buildingId: string;
  buildingName: string;
  tenantName: string | null;
}

const isApartmentHit = (value: unknown): value is IApartmentSearchHit =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.buildingId === "string" &&
  typeof value.buildingName === "string" &&
  (value.tenantName === null || typeof value.tenantName === "string");

const toQueryParams = ({ search, managerId, projectTypeId, archived, phase }: IProjectQuery) => ({
  phase: phase ?? undefined,
  search: search.trim() || null,
  managerId,
  projectTypeId,
  archived: archived ? "true" : undefined,
});

class ProjectService {
  async getByFilter(query: IProjectQuery) {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.PROJECTS, {
      params: { ...toQueryParams(query), batchSize: API_PAGE_SIZE },
    });

    return ensureResponse(API_ENDPOINTS.PROJECTS, response.data, isCursorPageOf(isApiProject))
      .items;
  }

  async searchApartments(search: string, signal?: AbortSignal) {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.PROJECT_APARTMENT_SEARCH, {
      signal,
      params: { search },
    });

    return ensureResponse(
      API_ENDPOINTS.PROJECT_APARTMENT_SEARCH,
      response.data,
      isArrayOf(isApartmentHit),
    );
  }

  async getPage(query: IProjectPageQuery, batchCursor: string | null) {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.PROJECTS, {
      params: {
        ...toQueryParams(query),
        batchCursor,
        stageId: query.stageId,
        nameSort: query.nameSort,
        batchSize: PROJECT_BOARD_PAGE_SIZE,
      },
    });

    return ensureResponse(API_ENDPOINTS.PROJECTS, response.data, isCursorPageOf(isApiProject));
  }

  async getStageCounts(query: IProjectQuery) {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.PROJECT_STAGE_COUNTS, {
      params: toQueryParams(query),
    });

    return ensureResponse(API_ENDPOINTS.PROJECT_STAGE_COUNTS, response.data, isProjectStageCounts);
  }

  async getById(projectId: string) {
    const endpoint = API_ENDPOINTS.projectById(projectId);
    const response = await httpClient.get<unknown>(endpoint);

    return ensureResponse(endpoint, response.data, isApiProject);
  }

  async create(payload: IProjectPayload) {
    const response = await httpClient.post<unknown>(API_ENDPOINTS.PROJECTS, payload);

    return ensureResponse(API_ENDPOINTS.PROJECTS, response.data, isApiProject);
  }

  async update(projectId: string, payload: IProjectPayload) {
    const endpoint = API_ENDPOINTS.projectById(projectId);
    const response = await httpClient.patch<unknown>(endpoint, payload);

    return ensureResponse(endpoint, response.data, isApiProject);
  }

  async setArchived(projectId: string, archived: boolean): Promise<void> {
    await httpClient.post(
      archived
        ? API_ENDPOINTS.projectArchive(projectId)
        : API_ENDPOINTS.projectUnarchive(projectId),
    );
  }

  async setPhase(projectId: string, phase: ProjectPhaseType) {
    const endpoint = API_ENDPOINTS.projectById(projectId);
    const response = await httpClient.patch<unknown>(endpoint, { phase });

    return ensureResponse(endpoint, response.data, isApiProject);
  }

  async moveToStage(projectId: string, move: IStageMove) {
    const endpoint = API_ENDPOINTS.projectStage(projectId);
    const response = await httpClient.patch<unknown>(endpoint, toStageMovePayload(move));

    return ensureResponse(endpoint, response.data, isApiProject);
  }

  async delete(projectId: string) {
    await httpClient.delete(API_ENDPOINTS.projectById(projectId));
  }
}

export const projectService = new ProjectService();
