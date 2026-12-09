import type { FC } from "react";
import Card from "../Card/Card";
import Chip from "../Chip/Chip";
import { useState } from "react";
import { Box } from "@mui/material";
import Button from "../Button/Button";
import Timeline from "../Timeline/Timeline";
import TextField from "../TextField/TextField";
import CardHeader from "../CardHeader/CardHeader";
import InlineError from "../InlineError/InlineError";
import { usePageStyles } from "../../pages/page.style";
import LoadingState from "../LoadingState/LoadingState";
import { useSessionUser } from "../../store/session.store";
import { CHIP_VARIANTS } from "../../constants/chip.constant";
import { PERMISSIONS } from "../../constants/permission.constant";
import { hasPermission } from "../../utilities/permission.utility";
import { BUTTON_VARIANTS } from "../Button/constants/button.constants";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { FIELD_TYPES } from "../TextField/constants/textfield.constants";
import type { TEntityLogType } from "../../interfaces/entity-log.interface";
import { ENTITY_LOG_COPY as COPY } from "../../constants/entity-log.constant";
import { toEntityTimeline, canChangeNote } from "../../utilities/entity-log.utility";
import {
  useEntityLogQuery,
  useAddEntityNote,
  useEntityNoteChanges,
} from "../../hooks/queries/entity-log.query";

interface IEntityLogCardProps {
  entityId: string;
  canAddNote: boolean;
  entityType: TEntityLogType;
}

const acceptAnyText = () => ({ isValid: true, errorText: "" });

/** The prototype's יומן for one customer, quotation or task: notes with who wrote them and when. */
const EntityLogCard: FC<IEntityLogCardProps> = ({ entityId, entityType, canAddNote }) => {
  const styles = usePageStyles();
  const [text, setText] = useState("");
  const query = useEntityLogQuery(entityType, entityId);
  const add = useAddEntityNote(entityType, entityId);
  const changes = useEntityNoteChanges(entityType, entityId);
  const user = useSessionUser();
  const isManager = hasPermission(user, PERMISSIONS.SETTINGS_MANAGE);
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const trimmed = text.trim();
  const raw = query.data ?? [];
  const entries = toEntityTimeline(raw, COPY.SYSTEM).map(entry => {
    const source = raw.find(item => item.id === entry.id);
    if (!source || !canChangeNote(source, user?.id ?? null, isManager, canAddNote)) return entry;
    return {
      ...entry,
      badge: (
        <Box sx={styles.row({ gap: "6px" })}>
          <Chip label={entry.label} variant={CHIP_VARIANTS.PLAIN} />
          <Button
            size="compact"
            text={COPY.EDIT}
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => setEditing({ id: source.id, text: source.text })}
          />
          <Button
            size="compact"
            text={COPY.DELETE}
            variant={BUTTON_VARIANTS.NEUTRAL}
            disabled={changes.remove.isPending}
            onClick={() => changes.remove.mutate(source.id)}
          />
        </Box>
      ),
    };
  });

  return (
    <Card gap="16px">
      <CardHeader title={COPY.TITLE} />
      {canAddNote && (
        <Box sx={{ display: "grid", gap: 1 }}>
          <TextField
            compact
            multiline
            value={text}
            title={COPY.LABEL}
            onChange={setText}
            type={FIELD_TYPES.TEXT}
            validator={acceptAnyText}
            maxLength={COPY.MAX_LENGTH}
            placeholder={COPY.PLACEHOLDER}
          />
          <Box>
            <Button
              size="compact"
              text={COPY.ADD}
              disabled={trimmed === "" || add.isPending}
              onClick={() => add.mutate(trimmed, { onSuccess: () => setText("") })}
            />
          </Box>
          {add.isError && <InlineError message={getApiErrorMessage(add.error) || COPY.ERROR} />}
        </Box>
      )}
      {editing && (
        <Box sx={{ display: "grid", gap: 1 }}>
          <TextField
            compact
            multiline
            title={COPY.EDITING}
            value={editing.text}
            type={FIELD_TYPES.TEXT}
            validator={acceptAnyText}
            maxLength={COPY.MAX_LENGTH}
            onChange={value => setEditing({ ...editing, text: value })}
          />
          <Box sx={styles.row({ gap: "8px" })}>
            <Button
              size="compact"
              text={COPY.SAVE}
              isLoading={changes.edit.isPending}
              disabled={editing.text.trim() === ""}
              onClick={() =>
                changes.edit.mutate(
                  { id: editing.id, text: editing.text.trim() },
                  { onSuccess: () => setEditing(null) },
                )
              }
            />
            <Button
              size="compact"
              text={COPY.CANCEL}
              onClick={() => setEditing(null)}
              variant={BUTTON_VARIANTS.NEUTRAL}
            />
          </Box>
        </Box>
      )}
      {(changes.edit.isError || changes.remove.isError) && (
        <InlineError message={getApiErrorMessage(changes.edit.error ?? changes.remove.error)} />
      )}
      {query.isPending && <LoadingState />}
      {query.isError && <InlineError message={getApiErrorMessage(query.error)} />}
      {query.isSuccess && entries.length === 0 && (
        <Box component="span" sx={styles.caption}>
          {COPY.EMPTY}
        </Box>
      )}
      <Timeline entries={entries} />
    </Card>
  );
};

export default EntityLogCard;
