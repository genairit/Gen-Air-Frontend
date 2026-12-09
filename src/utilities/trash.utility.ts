import { TRASH_KIND_LABELS } from "../constants/trash.constant";
import type { ITrashEntry } from "../interfaces/trash.interface";

const normalize = (text: string) => text.trim().toLocaleLowerCase("he");

export const filterTrash = (entries: ITrashEntry[], search: string) => {
  const needle = normalize(search);
  if (!needle) return entries;

  return entries.filter(entry =>
    normalize(`${entry.title} ${TRASH_KIND_LABELS[entry.kind]}`).includes(needle),
  );
};
