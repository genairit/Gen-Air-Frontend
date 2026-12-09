import { useEffect } from "react";
import type { Blocker } from "react-router-dom";
import { useBeforeUnload, useBlocker } from "react-router-dom";

export const useUnsavedChangesNavigation = (
  pending: boolean,
  includeSearch = false,
  warnOnUnload = pending,
): Blocker => {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      pending &&
      (currentLocation.pathname !== nextLocation.pathname ||
        (includeSearch && currentLocation.search !== nextLocation.search)),
  );
  useBeforeUnload(event => {
    if (warnOnUnload) {
      event.preventDefault();
    }
  });
  useEffect(() => {
    if (blocker.state === "blocked" && !pending) {
      blocker.proceed();
    }
  }, [blocker, pending]);
  return blocker;
};
