import {
  readTextFields,
  readScalarText,
  cleanTextFields,
  cleanScalarText,
} from "../../../utilities/text-setting.utility";

import {
  TEXT_SETTING_COPY,
  type ITextSettingGroup,
} from "../../../constants/text-setting.constant";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import CardHeader from "../../../components/CardHeader/CardHeader";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { validateFreeText } from "../../../utilities/validators/free-text.validator";
import { useAppSettingValue, useSaveSetting } from "../../../hooks/app-setting.hook";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

interface ITextSettingsFormProps {
  stored: unknown;
  group: ITextSettingGroup;
}

const TextSettingsForm: FC<ITextSettingsFormProps> = ({ group, stored }) => {
  const styles = usePageStyles();
  const save = useSaveSetting();
  const isScalar = group.fields.length === 0;
  const [draft, setDraft] = useState(readTextFields(stored, group.fields));
  const [scalar, setScalar] = useState(readScalarText(stored));
  const [saved, setSaved] = useState(false);

  const persist = () =>
    save.mutate(
      {
        key: group.key,
        value: isScalar ? cleanScalarText(scalar) : cleanTextFields(draft, group.fields),
      },
      { onSuccess: () => setSaved(true) },
    );

  return (
    <>
      {isScalar && (
        <TextField
          multiline
          value={scalar}
          type={FIELD_TYPES.TEXT}
          validator={validateFreeText}
          title={group.scalarLabel ?? group.title}
          onChange={value => {
            setSaved(false);
            setScalar(value);
          }}
        />
      )}
      {group.fields.map(field => (
        <TextField
          key={field.id}
          title={field.label}
          type={FIELD_TYPES.TEXT}
          validator={validateFreeText}
          value={draft[field.id] ?? ""}
          multiline={Boolean(field.rows)}
          onChange={value => {
            setSaved(false);
            setDraft(current => ({ ...current, [field.id]: value }));
          }}
        />
      ))}
      {save.isError && <InlineError message={TEXT_SETTING_COPY.ERROR} />}
      <Box sx={styles.row({})}>
        <Button onClick={persist} isLoading={save.isPending} text={TEXT_SETTING_COPY.SAVE} />
        {saved && (
          <Box role="status" component="span">
            {TEXT_SETTING_COPY.SAVED}
          </Box>
        )}
      </Box>
    </>
  );
};

interface ITextSettingsCardProps {
  group: ITextSettingGroup;
}

/** One stored setting edited as text fields; waits for the saved value so the form never starts from blanks. */
const TextSettingsCard: FC<ITextSettingsCardProps> = ({ group }) => {
  const { isLoaded, value } = useAppSettingValue(group.key);

  return (
    <Card>
      <CardHeader title={group.title} subtitle={group.subtitle} />
      {isLoaded ? <TextSettingsForm group={group} stored={value} /> : <LoadingState />}
    </Card>
  );
};

export default TextSettingsCard;
