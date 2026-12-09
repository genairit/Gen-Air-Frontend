import {
  usePriceChangeLogQuery,
  usePriceChangeMutations,
  usePriceChangePreviewMutation,
} from "../../hooks/queries/catalogue-price-change.query";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import Chip from "../../components/Chip/Chip";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import TextField from "../../components/TextField/TextField";
import CardHeader from "../../components/CardHeader/CardHeader";
import SelectField from "../../components/SelectField/SelectField";
import InlineError from "../../components/InlineError/InlineError";
import { formatMoney } from "../../utilities/project-billing.utility";
import { useCatalogueFilterOptions } from "../../hooks/catalogue.hook";
import { validateFreeText } from "../../utilities/validators/free-text.validator";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";
import { BUTTON_SIZES, BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";
import type {
  IPriceChangePreview,
  TPriceRounding,
} from "../../interfaces/catalogue-price-change.interface";
import {
  PRICE_CHANGE_COPY as COPY,
  PRICE_ROUNDING_ITEMS,
} from "../../constants/catalogue-price-change.constant";
import {
  EMPTY_PRICE_CHANGE,
  toPriceChangeInput,
  type IPriceChangeDraft,
} from "../../utilities/catalogue-price-change.utility";

const toItems = (values: string[] = []) => [
  { value: "", label: COPY.ANY },
  ...values.map(value => ({ value, label: value })),
];

/** Admin tool: raise or lower every matching catalogue price by a percentage, with a log and one-step undo. */
const CataloguePriceChangeCard: FC = () => {
  const styles = usePageStyles();
  const options = useCatalogueFilterOptions();
  const log = usePriceChangeLogQuery();
  const preview = usePriceChangePreviewMutation();
  const { apply, undo } = usePriceChangeMutations();
  const [draft, setDraft] = useState<IPriceChangeDraft>(EMPTY_PRICE_CHANGE);
  const [shown, setShown] = useState<IPriceChangePreview | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const edit = (patch: Partial<IPriceChangeDraft>) => {
    setDraft(current => ({ ...current, ...patch }));
    setShown(null);
    setMessage("");
  };
  const fail = () => setError(COPY.ERROR);

  const show = () => {
    setError("");
    const built = toPriceChangeInput(draft);
    if ("error" in built) return setError(built.error);
    preview.mutate(built.input, { onSuccess: setShown, onError: fail });
  };
  const confirm = () => {
    const built = toPriceChangeInput(draft);
    if ("input" in built) {
      apply.mutate(built.input, {
        onError: fail,
        onSuccess: () => {
          setShown(null);
          setMessage(COPY.APPLIED);
        },
      });
    }
  };

  return (
    <Card>
      <CardHeader title={COPY.TITLE} subtitle={COPY.SUBTITLE} />
      <Box sx={styles.row({ gap: "12px" })}>
        <SelectField
          title={COPY.BRAND}
          value={draft.brand}
          ariaLabel={COPY.BRAND}
          items={toItems(options.data?.brands)}
          onChange={event => edit({ brand: event.target.value })}
        />
        <SelectField
          title={COPY.CATEGORY}
          value={draft.category}
          ariaLabel={COPY.CATEGORY}
          items={toItems(options.data?.categories)}
          onChange={event => edit({ category: event.target.value })}
        />
        <SelectField
          title={COPY.SYSTEM}
          value={draft.system}
          ariaLabel={COPY.SYSTEM}
          items={toItems(options.data?.systems)}
          onChange={event => edit({ system: event.target.value })}
        />
        <TextField
          title={COPY.SEARCH}
          value={draft.search}
          type={FIELD_TYPES.TEXT}
          validator={validateFreeText}
          onChange={value => edit({ search: value })}
        />
      </Box>
      <Box sx={styles.row({ gap: "12px" })}>
        <TextField
          title={COPY.PERCENT}
          value={draft.percent}
          type={FIELD_TYPES.TEXT}
          validator={validateFreeText}
          onChange={value => edit({ percent: value })}
        />
        <SelectField
          title={COPY.ROUNDING}
          value={draft.rounding}
          ariaLabel={COPY.ROUNDING}
          items={PRICE_ROUNDING_ITEMS}
          onChange={event => edit({ rounding: event.target.value as TPriceRounding })}
        />
        <Button
          onClick={show}
          text={COPY.PREVIEW}
          isLoading={preview.isPending}
          variant={BUTTON_VARIANTS.SECONDARY}
        />
      </Box>
      {error && <InlineError message={error} />}
      {message && (
        <Box role="status" component="span">
          {message}
        </Box>
      )}
      {shown && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <Box component="b">{shown.summary}</Box>
          {shown.examples.map(example => (
            <Box component="span" key={example.sku}>
              {example.sku}: {formatMoney(example.from)} ← {formatMoney(example.to)}
            </Box>
          ))}
          <Box sx={styles.row({})}>
            <Button text={COPY.APPLY} onClick={confirm} isLoading={apply.isPending} />
          </Box>
        </Box>
      )}
      <Box component="b">{COPY.LOG}</Box>
      {log.data?.length === 0 && <Box component="span">{COPY.NO_LOG}</Box>}
      {log.data?.map(entry => (
        <Box key={entry.id} sx={styles.row({ gap: "12px" })}>
          <Box component="span">{new Date(entry.createdAt).toLocaleString("he-IL")}</Box>
          <Box component="span">{entry.actorName ?? ""}</Box>
          <Box component="span">{entry.summary}</Box>
          {entry.undoneAt && <Chip label={COPY.UNDONE} />}
          {entry.canUndo && (
            <Button
              text={COPY.UNDO}
              isLoading={undo.isPending}
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.DANGER}
              onClick={() =>
                undo.mutate(entry.id, { onError: fail, onSuccess: () => setMessage(COPY.REVERTED) })
              }
            />
          )}
        </Box>
      ))}
    </Card>
  );
};

export default CataloguePriceChangeCard;
