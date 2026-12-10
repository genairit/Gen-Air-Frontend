import type { TPlanFiles, TPlanSnapshot } from "../interfaces/engineering-drawing.interface";

/** True when the PDF or DWG differs from what the client saw (same rule as the prototype's filesChangedSince). */
export const filesChangedSince = (files: TPlanFiles, snapshot: TPlanSnapshot | null) =>
  !!snapshot &&
  (["dwg", "pdf"] as const).some(slot => {
    const before = snapshot[slot];
    const now = files[slot];
    return (
      (before?.id ?? "") !== (now?.id ?? "") ||
      (!!before?.modified && !!now?.modified && before.modified !== now.modified)
    );
  });

/** Files a plan needs before it can go to execution. */
export const missingForExecution = (files: TPlanFiles): string[] =>
  [
    ["dwg", "DWG"],
    ["zip", "ZIP"],
  ].flatMap(([slot, label]) => (files[slot as "dwg" | "zip"] ? [] : [label]));
