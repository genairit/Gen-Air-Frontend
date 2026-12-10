export interface ICatalogueChangeEntry {
  id: string;
  sku: string;
  action: string;
  changes: object;
  createdAt: string;
  actorName: string | null;
}
