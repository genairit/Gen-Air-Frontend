import { ROUTE_PATHS } from "../constants/routes.constant";
import { useLayoutEffect, useRef, type UIEvent } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const SCROLLER = "[data-app-scroll-region]";

const trackedRegions = (viewport: HTMLDivElement | null) =>
  viewport ? [viewport, ...viewport.querySelectorAll(SCROLLER)] : [];

const regionKey = (element: Element, index: number) =>
  `${element.getAttribute("data-app-scroll-region") ?? "viewport"}:${index}`;

export const useWorkspaceScrollRestoration = () => {
  const { key, pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const viewport = useRef<HTMLDivElement>(null);
  const priorPath = useRef<string | null>(null);
  const positions = useRef(new Map<string, Map<string, number>>());
  const historyKey = pathname === ROUTE_PATHS.TASKS ? pathname + search : key;

  useLayoutEffect(() => {
    const changedPage = priorPath.current !== pathname;
    priorPath.current = pathname;
    if (!changedPage && navigationType !== "POP") return;

    const saved = positions.current.get(historyKey);
    const shouldRestore = navigationType === "POP" || pathname === ROUTE_PATHS.TASKS;
    trackedRegions(viewport.current).forEach((region, index) => {
      region.scrollTop = (shouldRestore && saved?.get(regionKey(region, index))) || 0;
    });
  }, [historyKey, navigationType, pathname]);

  const recordScroll = ({ target }: UIEvent<HTMLDivElement>) => {
    if (!(target instanceof Element)) return;
    const index = trackedRegions(viewport.current).indexOf(target);
    if (index < 0) return;
    const saved = positions.current.get(historyKey) ?? new Map<string, number>();
    saved.set(regionKey(target, index), target.scrollTop);
    positions.current.set(historyKey, saved);
  };

  return { viewport, recordScroll };
};
