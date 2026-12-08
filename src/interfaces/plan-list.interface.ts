export interface IPlanListEntry {
  id: string;
  status: string;
  version: number;
  projectId: string;
  projectName: string;
  submitterName: string;
  updatedAt: string | null;
}
