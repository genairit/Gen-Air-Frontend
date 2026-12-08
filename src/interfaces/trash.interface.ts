export type TrashKindType = "customer" | "project" | "quotation" | "task";

export interface ITrashEntry {
  id: string;
  title: string;
  deletedAt: string;
  kind: TrashKindType;
}
