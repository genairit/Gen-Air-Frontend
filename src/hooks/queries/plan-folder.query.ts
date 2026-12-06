import { useProjectDriveQuery } from "./project.query";
import { PLAN_FOLDER_NAME } from "../../constants/project-plans.constant";

/** Plans always live in the project's root "PDF" folder, so no folder browsing is needed. */
export const usePlanFolderFilesQuery = (projectId: string, enabled = true) => {
  const root = useProjectDriveQuery(projectId, null, enabled);
  const folder = root.data?.folders.find(
    f => f.name.trim().toLowerCase() === PLAN_FOLDER_NAME.toLowerCase(),
  );
  const contents = useProjectDriveQuery(projectId, folder?.id ?? null, enabled && Boolean(folder));
  return {
    isPending: root.isPending || (Boolean(folder) && contents.isPending),
    error: root.error ?? contents.error,
    missing: root.isSuccess && !folder,
    files: (folder ? (contents.data?.files ?? []) : []).filter(f => /\.pdf$/i.test(f.name)),
  };
};
