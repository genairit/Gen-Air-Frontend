import { useState } from "react";
import { useScrollReached } from "./scroll-reached.hook";

export const useProgressiveRows = <T>(rows: T[], batchSize: number, resetKey = "") => {
  const [window, setWindow] = useState({ resetKey, count: batchSize });
  const count = window.resetKey === resetKey ? window.count : batchSize;
  const nextRef = useScrollReached({
    isEnabled: count < rows.length,
    onReach: () => setWindow({ resetKey, count: count + batchSize }),
  });
  return { rows: rows.slice(0, count), nextRef, hasMore: count < rows.length };
};
