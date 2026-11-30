import type {
  IBoqSource,
  IBoqLineAdd,
  IBoqPreview,
  IProjectBoq,
  IBoqLineEdit,
  IBoqMaterial,
  IBoqRevision,
  IProjectBoqSummary,
  IPurchaseBillExport,
  IPurchaseBillSaveLine,
  IPurchaseBillJennyDraft,
} from "../interfaces/project-boq.interface";

import { httpClient } from "./http-client.service";

const path = (projectId: string) => `/project-boq/${projectId}`;

export const projectBoqService = {
  async documents(projectId: string): Promise<IProjectBoqSummary[]> {
    const response = await httpClient.get<IProjectBoqSummary[]>(`${path(projectId)}/documents`);
    return response.data;
  },
  async revision(projectId: string, revision: number): Promise<IBoqRevision> {
    const response = await httpClient.get<IBoqRevision>(`${path(projectId)}/revisions/${revision}`);
    return response.data;
  },
  async get(projectId: string): Promise<IProjectBoq> {
    const response = await httpClient.get<IProjectBoq>(path(projectId));
    return response.data;
  },
  async sources(projectId: string): Promise<IBoqSource[]> {
    const response = await httpClient.get<IBoqSource[]>(`${path(projectId)}/sources`);
    return response.data;
  },
  async materials(search: string): Promise<IBoqMaterial[]> {
    const response = await httpClient.get<IBoqMaterial[]>("/project-boq/materials", {
      params: { search, limit: 50 },
    });
    return response.data;
  },
  async preview(projectId: string, quotationId: string): Promise<IBoqPreview> {
    const response = await httpClient.get<IBoqPreview>(`${path(projectId)}/preview`, {
      params: { quotationId },
    });
    return response.data;
  },
  async generate(
    projectId: string,
    preview: IBoqPreview,
    expectedRevision: number,
  ): Promise<IProjectBoq> {
    const response = await httpClient.post<IProjectBoq>(`${path(projectId)}/generate`, {
      quotationId: preview.quotationId,
      quotationVersion: preview.quotationVersion,
      previewFingerprint: preview.fingerprint,
      expectedRevision,
    });
    return response.data;
  },
  async updateLine(projectId: string, lineId: string, edit: IBoqLineEdit): Promise<IProjectBoq> {
    const response = await httpClient.patch<IProjectBoq>(
      `${path(projectId)}/lines/${lineId}`,
      edit,
    );
    return response.data;
  },
  async addLine(projectId: string, input: IBoqLineAdd): Promise<IProjectBoq> {
    const response = await httpClient.post<IProjectBoq>(`${path(projectId)}/lines`, input);
    return response.data;
  },
  async replaceLines(
    projectId: string,
    expectedRevision: number,
    lines: IPurchaseBillSaveLine[],
  ): Promise<IProjectBoq> {
    const response = await httpClient.put<IProjectBoq>(`${path(projectId)}/lines`, {
      expectedRevision,
      lines,
    });
    return response.data;
  },
  async jennyDraft(projectId: string): Promise<IPurchaseBillJennyDraft> {
    const response = await httpClient.post<IPurchaseBillJennyDraft>(
      `${path(projectId)}/jenny-draft`,
    );
    return response.data;
  },
  async exportToDrive(projectId: string, revision: number): Promise<IPurchaseBillExport> {
    const response = await httpClient.post<IPurchaseBillExport>(`${path(projectId)}/export`, {
      revision,
    });
    return response.data;
  },
  async create(projectId: string): Promise<IProjectBoq> {
    const response = await httpClient.post<IProjectBoq>(path(projectId));
    return response.data;
  },
  async remove(projectId: string): Promise<void> {
    await httpClient.delete(path(projectId));
  },
};
