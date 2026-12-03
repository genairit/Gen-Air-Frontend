import type { QueryClient } from "@tanstack/react-query";
import { QUERY_ROOTS } from "../constants/query-key.constant";

export const refreshEngineeringFileActions = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: [QUERY_ROOTS.TASKS, "mine"] }),
    client.invalidateQueries({ queryKey: [QUERY_ROOTS.TASK_COUNTS, "mine"] }),
    client.invalidateQueries({ queryKey: ["engineering-file"] }),
    client.invalidateQueries({ queryKey: ["engineering-apartments"] }),
  ]);
