import type { IconNameType } from "../constants/icon.constant";

export interface ITabItem {
  id: string;
  label: string;
  icon?: IconNameType;
  count?: number | string;
  dotColor?: string | null;
}
