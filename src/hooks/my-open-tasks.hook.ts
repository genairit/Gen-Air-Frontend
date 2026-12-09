import { useQuery } from "@tanstack/react-query";
import { taskService } from "../services/task.service";
import { isOpenTask } from "../utilities/my-cases.utility";
import { QUERY_KEYS } from "../constants/query-key.constant";
import type { IApiTask } from "../interfaces/task.interface";

const MAX_PAGES = 10;
const REFRESH_MS = 60_000;

const loadMyOpenTasks = async (): Promise<IApiTask[]> => {
  const tasks: IApiTask[] = [];
  let cursor: string | null = null;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await taskService.getMyTasks({}, cursor);
    tasks.push(...result.items);
    cursor = result.nextCursor;
    if (!cursor) break;
  }

  return tasks.filter(isOpenTask);
};

/** Every open task assigned to the signed-in user; refreshed in the background. */
export const useMyOpenTasks = () =>
  useQuery({
    staleTime: REFRESH_MS / 2,
    refetchInterval: REFRESH_MS,
    queryFn: loadMyOpenTasks,
    queryKey: QUERY_KEYS.MY_OPEN_TASKS,
  });
