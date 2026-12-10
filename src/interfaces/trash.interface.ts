export type TrashKindType = "customer" | "project" | "quotation" | "task" | "contact" | "boq";

export interface ITrashEntry {
  id: string;
  title: string;
  deletedAt: string;
  kind: TrashKindType;
}
