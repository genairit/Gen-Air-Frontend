import { useSessionUser } from "../store/session.store";
import { QUERY_KEYS } from "../constants/query-key.constant";
import { PERMISSIONS } from "../constants/permission.constant";
import { hasPermission } from "../utilities/permission.utility";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { driveTemplateFolderService } from "../services/drive-template-folder.service";

export const useDriveTemplateTree = () =>
  useQuery({
    queryKey: QUERY_KEYS.DRIVE_TEMPLATE_FOLDERS,
    queryFn: () => driveTemplateFolderService.getTree(),
  });

export const useDriveTemplateActions = () => {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: QUERY_KEYS.DRIVE_TEMPLATE_FOLDERS });
  return {
    create: useMutation({
      mutationFn: ({ name, parentId }: { name: string; parentId?: string }) =>
        driveTemplateFolderService.create(name, parentId),
      onSuccess: refresh,
    }),
    rename: useMutation({
      mutationFn: ({ id, name }: { id: string; name: string }) =>
        driveTemplateFolderService.rename(id, name),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => driveTemplateFolderService.remove(id),
      onSuccess: refresh,
    }),
    seed: useMutation({
      mutationFn: async (names: readonly string[]) => {
        for (const name of names) await driveTemplateFolderService.create(name);
      },
      onSuccess: refresh,
    }),
  };
};

export const useDriveTemplatePermissions = () => {
  const user = useSessionUser();
  return {
    canRead: hasPermission(user, PERMISSIONS.DRIVE_TEMPLATES_READ),
    canCreate: hasPermission(user, PERMISSIONS.DRIVE_TEMPLATES_CREATE),
    canUpdate: hasPermission(user, PERMISSIONS.DRIVE_TEMPLATES_UPDATE),
    canDelete: hasPermission(user, PERMISSIONS.DRIVE_TEMPLATES_DELETE),
  };
};
