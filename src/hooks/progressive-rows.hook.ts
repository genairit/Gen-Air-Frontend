import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useScrollReached } from "./scroll-reached.hook";

const visibleCounts = new Map<string, number>();

export const useProgressiveRows = <T>(rows: T[], batchSize: number, resetKey = "") => {
  const { key } = useLocation();
  const listKey = JSON.stringify([key, batchSize, resetKey]);
  const initialCount = visibleCounts.get(listKey) ?? batchSize;
  const [loaded, setLoaded] = useState({ listKey, count: initialCount });
  const count = loaded.listKey === listKey ? loaded.count : initialCount;

  const nextRef = useScrollReached({
    isEnabled: count < rows.length,
    onReach: () => {
      const nextCount = Math.min(count + batchSize, rows.length);
      visibleCounts.set(listKey, nextCount);
      setLoaded({ listKey, count: nextCount });
    },
  });

  return { rows: rows.slice(0, count), nextRef, hasMore: count < rows.length };
};
