export interface IDriveTemplateFolderNode {
  id: string;
  name: string;
  position: number;
  parentId: string | null;
  children: IDriveTemplateFolderNode[];
}
