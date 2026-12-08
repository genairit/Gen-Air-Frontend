export type TEntityLogType = "customer" | "quotation" | "task";

export interface IEntityLogEntry {
  id: string;
  text: string;
  createdAt: string;
  actorName: string | null;
}
