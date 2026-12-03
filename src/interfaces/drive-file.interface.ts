export interface IDriveFolderLocation {
  name: string;
  folderId: string | null;
}

export interface IDriveFileAction {
  fileId: string;
  projectId: string;
}

export interface IDriveFileMove extends IDriveFileAction {
  folderId: string | null;
}

export interface IArchitectDraftInput {
  folderId: string;
  fileIds: string[];
}

export type TArchitectUploadResult =
  { state: "queued" } | { state: "pending"; input: IArchitectDraftInput };

export interface IExpectedCommercialSheet {
  number: string;
  revision: string;
}
