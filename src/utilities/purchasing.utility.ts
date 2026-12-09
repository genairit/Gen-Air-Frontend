import type { IPurchasingFolders } from "../interfaces/purchasing.interface";

const normalize = (text: string) => text.trim().toLocaleLowerCase("he");

export const filterPurchasing = (items: IPurchasingFolders[], search: string) => {
  const needle = normalize(search);
  if (!needle) return items;

  return items.filter(item =>
    normalize(`${item.projectName} ${item.customerName ?? ""}`).includes(needle),
  );
};

export const purchasingCountLabel = (count: number) => `${count} פרויקטים עם תיקיית רכש בדרייב`;
