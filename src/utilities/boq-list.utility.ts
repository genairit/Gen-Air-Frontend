import type { IEstimateListItem } from "../interfaces/engineering-estimate.interface";

import type { IBoqEstimateListItem } from "../interfaces/boq-estimate.interface";

const normalize = (text: string) => text.trim().toLocaleLowerCase("he");

export const filterBoqs = (items: IEstimateListItem[], search: string) => {
  const needle = normalize(search);
  if (!needle) return items;

  return items.filter(item =>
    normalize(`${item.name} ${item.projectName ?? ""} ${item.createdByName ?? ""}`).includes(
      needle,
    ),
  );
};

export const filterBoqEstimates = (items: IBoqEstimateListItem[], search: string) => {
  const needle = normalize(search);
  if (!needle) return items;

  return items.filter(item =>
    normalize(`${item.name} ${item.projectName ?? ""} ${item.ownerName ?? ""}`).includes(needle),
  );
};
