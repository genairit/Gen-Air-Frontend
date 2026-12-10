import {
  useFinanceQuery,
  useUpdateCollectionMutation,
} from "../../../../hooks/queries/finance.query";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import TextField from "../../../../components/TextField/TextField";
import DateField from "../../../../components/DateField/DateField";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import SelectField from "../../../../components/SelectField/SelectField";
import InlineError from "../../../../components/InlineError/InlineError";
import { COLLECTION_STAGES } from "../../../../utilities/finance.utility";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import {
  COLLECTION_CARD_COPY,
  COLLECTION_STAGE_LABELS,
} from "../../../../constants/finance.constant";

interface ICollectionStateCardProps {
  projectId: string;
}

const NO_STAGE = "";
const STAGE_ITEMS = [
  { value: NO_STAGE, label: COLLECTION_CARD_COPY.NO_STAGE },
  ...Object.values(COLLECTION_STAGES).map(value => ({
    value,
    label: COLLECTION_STAGE_LABELS[value],
  })),
];

/** The collection stage chip, the person handling it and the next follow-up date; shown on the finance page. */
const CollectionStateCard: FC<ICollectionStateCardProps> = ({ projectId }) => {
  const styles = usePageStyles();
  const query = useFinanceQuery();
  const save = useUpdateCollectionMutation(projectId);
  const row = query.data?.find(item => item.projectId === projectId);
  const [draft, setDraft] = useState<{ stage: string; handler: string; followUpOn: string } | null>(
    null,
  );

  if (!query.data) return null;
  const saved = {
    stage: row?.stage ?? NO_STAGE,
    handler: row?.handler ?? "",
    followUpOn: row?.followUpOn ?? "",
  };
  const value = draft ?? saved;
  const isDirty =
    value.stage !== saved.stage ||
    value.handler !== saved.handler ||
    value.followUpOn !== saved.followUpOn;
  const submit = () =>
    save.mutate(
      {
        stage: value.stage || null,
        handler: value.handler.trim() || null,
        followUpOn: value.followUpOn || null,
      },
      { onSuccess: () => setDraft(null) },
    );

  return (
    <Card gap="16px">
      <CardHeader
        icon={ICON_NAMES.INVOICE}
        title={COLLECTION_CARD_COPY.TITLE}
        subtitle={COLLECTION_CARD_COPY.HINT}
      />
      <Box sx={styles.grid({ minColumnWidth: 200, gap: "12px" })}>
        <SelectField
          items={STAGE_ITEMS}
          value={value.stage}
          title={COLLECTION_CARD_COPY.STAGE}
          ariaLabel={COLLECTION_CARD_COPY.STAGE}
          onChange={event => setDraft({ ...value, stage: event.target.value })}
        />
        <TextField
          maxLength={100}
          value={value.handler}
          type={FIELD_TYPES.TEXT}
          title={COLLECTION_CARD_COPY.HANDLER}
          onChange={handler => setDraft({ ...value, handler })}
        />
        <DateField
          value={value.followUpOn}
          title={COLLECTION_CARD_COPY.FOLLOW_UP}
          ariaLabel={COLLECTION_CARD_COPY.FOLLOW_UP}
          onChange={followUpOn => setDraft({ ...value, followUpOn })}
        />
      </Box>
      {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
      <Box>
        <Button
          onClick={submit}
          text={COLLECTION_CARD_COPY.SAVE}
          disabled={!isDirty || save.isPending}
        />
      </Box>
    </Card>
  );
};

export default CollectionStateCard;
