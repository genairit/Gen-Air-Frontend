import type { IApiDriveItem } from "../interfaces/api.interface";

const PLAN_FILE = /\.(pdf|dwg)$/i;

export interface IPlanFilesFound {
  count: number;
  latest: string | null;
}

/** PDF and DWG files in a folder, and the most recently modified one. */
export const findPlanFiles = (files: readonly IApiDriveItem[]): IPlanFilesFound => {
  const plans = files
    .filter(file => !file.isFolder && PLAN_FILE.test(file.name))
    .sort((a, b) => (b.modifiedTime ?? "").localeCompare(a.modifiedTime ?? ""));

  return { count: plans.length, latest: plans[0]?.name ?? null };
};

export const driveFolderUrl = (folderId: string): string =>
  `https://drive.google.com/drive/folders/${encodeURIComponent(folderId)}`;
