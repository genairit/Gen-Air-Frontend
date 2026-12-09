export interface IDriveTwin {
  id: string;
  name: string;
  files: number;
  url: string | null;
}

export interface IDriveNameCheck {
  missing: string[];
  similar: { existing: string; standard: string }[];
  other: string[];
  otherFiles: Record<string, number>;
  twins: IDriveTwin[];
}

export interface IDriveFolderCandidate {
  id: string;
  name: string;
  score: number;
}

export interface IDriveLinkRow {
  projectId: string;
  projectName: string;
  customerName: string | null;
  best: IDriveFolderCandidate | null;
  candidates: IDriveFolderCandidate[];
}

export interface IDriveLinkProposal {
  rows: IDriveLinkRow[];
  folderCount: number;
}

export interface IDriveLinkResult {
  linked: number;
  failed: string[];
}

export interface IDriveLinkChoice {
  projectId: string;
  folderId: string;
}
