import {
  toReferenceText,
  parseReferenceText,
} from "../../../utilities/engineering-reference.utility";

import {
  ENGINEERING_REFERENCE_SETS,
  ENGINEERING_REFERENCE_COPY as COPY,
} from "../../../constants/engineering-reference.constant";

import {
  useSaveEngineeringReference,
  useEngineeringReferenceQuery,
} from "../../../hooks/queries/engineering-reference.query";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import CardHeader from "../../../components/CardHeader/CardHeader";
import SelectField from "../../../components/SelectField/SelectField";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { validateFreeText } from "../../../utilities/validators/free-text.validator";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import type { IEngineeringReferenceSet } from "../../../interfaces/engineering-reference.interface";

interface IEditorProps {
  sets: IEngineeringReferenceSet[];
}

const ReferenceEditor: FC<IEditorProps> = ({ sets }) => {
  const styles = usePageStyles();
  const save = useSaveEngineeringReference();
  const [key, setKey] = useState<string>(ENGINEERING_REFERENCE_SETS[0].key);
  const [text, setText] = useState(toReferenceText(sets, key));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const current = ENGINEERING_REFERENCE_SETS.find(set => set.key === key);
  const choose = (next: string) => {
    setKey(next);
    setText(toReferenceText(sets, next));
    setError("");
    setSaved(false);
  };
  const persist = () => {
    const parsed = parseReferenceText(text);
    if ("error" in parsed) return setError(COPY.BAD_JSON);
    setError("");
    save.mutate(
      { key, data: parsed.data },
      { onSuccess: () => setSaved(true), onError: () => setError(COPY.ERROR) },
    );
  };

  return (
    <>
      <SelectField
        value={key}
        title={COPY.SET}
        ariaLabel={COPY.SET}
        onChange={event => choose(event.target.value)}
        items={ENGINEERING_REFERENCE_SETS.map(set => ({ value: set.key, label: set.label }))}
      />
      {current && <Box component="span">{current.hint}</Box>}
      <TextField
        multiline
        value={text}
        title={current?.label}
        type={FIELD_TYPES.TEXT}
        validator={validateFreeText}
        onChange={value => {
          setSaved(false);
          setText(value);
        }}
      />
      {error && <InlineError message={error} />}
      <Box sx={styles.row({})}>
        <Button text={COPY.SAVE} onClick={persist} isLoading={save.isPending} />
        <Button text={COPY.RESET} onClick={() => choose(key)} variant={BUTTON_VARIANTS.NEUTRAL} />
        {saved && (
          <Box role="status" component="span">
            {COPY.SAVED}
          </Box>
        )}
      </Box>
    </>
  );
};

/** Settings card for the engineering datasets copied from the prototype (pipe limits, connection tables, price lists). */
const EngineeringReferenceCard: FC = () => {
  const query = useEngineeringReferenceQuery();

  return (
    <Card>
      <CardHeader title={COPY.TITLE} subtitle={COPY.SUBTITLE} />
      {query.data ? <ReferenceEditor sets={query.data} /> : <LoadingState />}
      {query.isError && <InlineError message={COPY.ERROR} />}
    </Card>
  );
};

export default EngineeringReferenceCard;
