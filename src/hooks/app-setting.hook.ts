import {
  APP_SETTING_LIST_DEFAULTS,
  type AppSettingListKeyType,
} from "../constants/app-setting.constant";

import { useMemo } from "react";
import { useSessionUser } from "../store/session.store";
import { QUERY_KEYS } from "../constants/query-key.constant";
import { PERMISSIONS } from "../constants/permission.constant";
import { hasPermission } from "../utilities/permission.utility";
import { appSettingService } from "../services/app-setting.service";
import { mergeListSettings } from "../utilities/app-setting.utility";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const STALE_MS = 60_000;

/** The editable lists with stored overrides applied; defaults are used while loading or on error. */
export const useListSettingsLoaded = () =>
  useQuery({
    staleTime: STALE_MS,
    queryKey: QUERY_KEYS.APP_SETTINGS,
    queryFn: () => appSettingService.getAll(),
  }).isSuccess;

export const useListSettings = () => {
  const { data } = useQuery({
    staleTime: STALE_MS,
    queryKey: QUERY_KEYS.APP_SETTINGS,
    queryFn: () => appSettingService.getAll(),
  });

  return useMemo(() => (data ? mergeListSettings(data) : APP_SETTING_LIST_DEFAULTS), [data]);
};

export const useListSetting = (key: AppSettingListKeyType) => useListSettings()[key];

export const useCanManageSettings = () =>
  hasPermission(useSessionUser(), PERMISSIONS.SETTINGS_MANAGE);

export const useSaveListSetting = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ key, value }: { key: AppSettingListKeyType; value: string[] }) =>
      appSettingService.save(key, value),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.APP_SETTINGS }),
  });
};
