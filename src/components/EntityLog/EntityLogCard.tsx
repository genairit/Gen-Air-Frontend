import type { FC } from "react";
import Card from "../Card/Card";
import { useState } from "react";
import { Box } from "@mui/material";
import Button from "../Button/Button";
import Timeline from "../Timeline/Timeline";
import TextField from "../TextField/TextField";
import CardHeader from "../CardHeader/CardHeader";
import InlineError from "../InlineError/InlineError";
import { usePageStyles } from "../../pages/page.style";
import LoadingState from "../LoadingState/LoadingState";
import { toEntityTimeline } from "../../utilities/entity-log.utility";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { FIELD_TYPES } from "../TextField/constants/textfield.constants";
import type { TEntityLogType } from "../../interfaces/entity-log.interface";
import { ENTITY_LOG_COPY as COPY } from "../../constants/entity-log.constant";
import { useEntityLogQuery, useAddEntityNote } from "../../hooks/queries/entity-log.query";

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
  const trimmed = text.trim();
  const entries = toEntityTimeline(query.data ?? [], COPY.SYSTEM);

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
