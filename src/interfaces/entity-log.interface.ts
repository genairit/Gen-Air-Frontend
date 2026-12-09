export type TEntityLogType = "customer" | "quotation" | "task";

export interface IEntityLogEntry {
  id: string;
  text: string;
  kind: "event" | "note";
  actorId: string | null;
  createdAt: string;
  actorName: string | null;
}
