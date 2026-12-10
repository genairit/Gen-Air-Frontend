import {
  PLAN_DRAWER_COPY,
  PLAN_REQUIRED_SLOTS,
  PLAN_FILE_SLOT_LABELS,
} from "../../../constants/engineering-drawing.constant";

import { useEffect } from "react";
import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import Chip from "../../../components/Chip/Chip";
import Button from "../../../components/Button/Button";
import { CHIP_VARIANTS } from "../../../constants/chip.constant";
import { usePlanActions } from "../../../hooks/queries/engineering-drawing.query";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import type {
  IEngineeringDrawing,
  PlanFileSlot,
} from "../../../interfaces/engineering-drawing.interface";

interface IPlanFilesCardProps {
  projectId: string;
  isLatest: boolean;
  drawing: IEngineeringDrawing;
}

const SLOTS = Object.keys(PLAN_FILE_SLOT_LABELS) as PlanFileSlot[];
const shorten = (title: string) => (title.length > 26 ? `${title.slice(0, 24)}…` : title);
const stamp = (value: string) => (value ? new Date(value).toLocaleString("he-IL") : "");

/** The prototype's files card: one chip per file kind (found / missing) read from the project's Drive folders. */
const PlanFilesCard = ({ drawing, projectId, isLatest }: IPlanFilesCardProps) => {
  const { sync } = usePlanActions(projectId);
  const { mutate } = sync;
  useEffect(() => {
    if (isLatest) mutate(drawing.id);
    // one read per opened plan; the button reads again
  }, [drawing.id, isLatest, mutate]);

  return (
    <Card ariaLabel={PLAN_DRAWER_COPY.FILES}>
      <Box sx={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        <Box component="h3" sx={{ margin: 0 }}>
          {PLAN_DRAWER_COPY.FILES}
        </Box>
        <Box role="status" component="span">
          {sync.isPending
            ? PLAN_DRAWER_COPY.SYNCING
            : sync.isError
              ? PLAN_DRAWER_COPY.SYNC_FAILED
              : PLAN_DRAWER_COPY.SYNCED}
        </Box>
        {isLatest && (
          <Button
            disabled={sync.isPending}
            text={PLAN_DRAWER_COPY.SYNC}
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => sync.mutate(drawing.id)}
          />
        )}
      </Box>
      <Box sx={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {SLOTS.map(slot => {
          const file = drawing.files[slot];
          const label = PLAN_FILE_SLOT_LABELS[slot];
          if (!file) {
            const needed = (PLAN_REQUIRED_SLOTS as readonly string[]).includes(slot);
            return (
              <Chip
                key={slot}
                variant={needed ? CHIP_VARIANTS.ALERT : CHIP_VARIANTS.INSET}
                label={`${needed ? PLAN_DRAWER_COPY.MISSING : PLAN_DRAWER_COPY.NONE} ${label}`}
              />
            );
          }
          return (
            <Box
              key={slot}
              component="a"
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ textDecoration: "none" }}
              title={`${file.folder} · ${stamp(file.at)}`}
            >
              <Chip variant={CHIP_VARIANTS.INFO} label={`✓ ${label} · ${shorten(file.title)}`} />
            </Box>
          );
        })}
      </Box>
      {drawing.fileHistory.length > 0 && (
        <Box component="details">
          <Box component="summary">
            {PLAN_DRAWER_COPY.OLDER_VERSIONS} ({drawing.fileHistory.length})
          </Box>
          {[...drawing.fileHistory].reverse().map(file => (
            <Box key={`${file.id}-${file.at}`}>
              <Box component="a" href={file.url} target="_blank" rel="noopener noreferrer">
                {file.title}
              </Box>{" "}
              · {file.folder} · גרסה {file.ver} · {stamp(file.at)}
            </Box>
          ))}
        </Box>
      )}
    </Card>
  );
};

export default PlanFilesCard;
