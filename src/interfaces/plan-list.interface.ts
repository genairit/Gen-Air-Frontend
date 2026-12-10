export interface IPlanListEntry {
  id: string;
  status: string;
  version: number;
  projectId: string;
  projectName: string;
  parentProjectId: string | null;
  parentProjectName: string | null;
  hasDrift: boolean;
  submitterName: string;
  updatedAt: string | null;
}
