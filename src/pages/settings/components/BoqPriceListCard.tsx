import {
  BOQ_PARAM_LABELS,
  BOQ_SETTINGS_COPY as COPY,
} from "../../../constants/boq-estimate.constant";

import {
  useBoqSettingsQuery,
  useBoqSettingsMutation,
} from "../../../hooks/queries/boq-estimate.query";

import type {
  IBoqParams,
  IBoqSettings,
  IBoqPriceItem,
  IBoqSmokeItem,
  IBoqModelMapEntry,
} from "../../../interfaces/boq-estimate.interface";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Tabs from "../../../components/Tabs/Tabs";
import Button from "../../../components/Button/Button";
import CardHeader from "../../../components/CardHeader/CardHeader";
import BoqTextField from "../../project/components/boq/BoqTextField";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { toNumberOrZero } from "../../../utilities/boq-estimate.utility";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

const TABS = [
  { id: "prices", label: COPY.PRICES },
  { id: "smoke", label: COPY.SMOKE },
  { id: "params", label: COPY.PARAMS },
];

const BLANK_PRICE: IBoqPriceItem = {
  code: "",
  description: "",
  unit: "יח'",
  price: 0,
  category: "ציוד",
};
const BLANK_SMOKE: IBoqSmokeItem = {
  code: "",
  description: "",
  unit: "יח'",
  net: 0,
  kind: "raam",
  waste: false,
  group: "",
};

interface IFormProps {
  settings: IBoqSettings;
}

const BoqPriceListForm: FC<IFormProps> = ({ settings }) => {
  const styles = usePageStyles();
  const mutation = useBoqSettingsMutation();
  const [tab, setTab] = useState("prices");
  const [prices, setPrices] = useState<IBoqPriceItem[]>(settings.prices);
  const [smoke, setSmoke] = useState<IBoqSmokeItem[]>(settings.smokeItems);
  const [params, setParams] = useState<IBoqParams>(settings.params);
  const [modelMap, setModelMap] = useState<IBoqModelMapEntry[]>(settings.modelMap);
  const [saved, setSaved] = useState(false);
  const active = { prices: mutation.prices, smoke: mutation.smokeItems, params: mutation.params }[
    tab as "prices" | "smoke" | "params"
  ];
  const touch = () => setSaved(false);
  const done = { onSuccess: () => setSaved(true) };

  const persist = () => {
    if (tab === "prices") mutation.prices.mutate(prices, done);
    else if (tab === "smoke") mutation.smokeItems.mutate(smoke, done);
    else mutation.params.mutate({ params, modelMap }, done);
  };
  const editPrice = (index: number, patch: Partial<IBoqPriceItem>) => {
    touch();
    setPrices(rows => rows.map((row, at) => (at === index ? { ...row, ...patch } : row)));
  };
  const editSmoke = (index: number, patch: Partial<IBoqSmokeItem>) => {
    touch();
    setSmoke(rows => rows.map((row, at) => (at === index ? { ...row, ...patch } : row)));
  };
  const field = (
    title: string,
    value: string,
    onChange: (value: string) => void,
    number = false,
  ) => (
    <BoqTextField
      compact
      title={title}
      value={value}
      onChange={onChange}
      type={number ? FIELD_TYPES.NUMBER : FIELD_TYPES.TEXT}
    />
  );

  return (
    <>
      <Tabs items={TABS} activeId={tab} onChange={setTab} ariaLabel={COPY.TITLE} />
      {tab === "prices" &&
        prices.map((row, index) => (
          <Box key={index} sx={styles.row({ gap: "8px" })}>
            {field(COPY.CODE, row.code, value => editPrice(index, { code: value }))}
            {field(COPY.DESCRIPTION, row.description, value =>
              editPrice(index, { description: value }),
            )}
            {field(COPY.UNIT, row.unit, value => editPrice(index, { unit: value }))}
            {field(
              COPY.PRICE,
              String(row.price),
              value => editPrice(index, { price: toNumberOrZero(value) }),
              true,
            )}
            {field(COPY.CATEGORY, row.category, value => editPrice(index, { category: value }))}
            <Button
              text="מחיקה"
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => {
                touch();
                setPrices(rows => rows.filter((_, at) => at !== index));
              }}
            />
          </Box>
        ))}
      {tab === "smoke" &&
        smoke.map((row, index) => (
          <Box key={index} sx={styles.row({ gap: "8px" })}>
            {field(COPY.CODE, row.code, value => editSmoke(index, { code: value }))}
            {field(COPY.DESCRIPTION, row.description, value =>
              editSmoke(index, { description: value }),
            )}
            {field(COPY.UNIT, row.unit, value => editSmoke(index, { unit: value }))}
            {field(
              COPY.NET,
              String(row.net),
              value => editSmoke(index, { net: toNumberOrZero(value) }),
              true,
            )}
            {field(COPY.GROUP, row.group, value => editSmoke(index, { group: value }))}
            <Box component="span">{row.kind}</Box>
            <Button
              text="מחיקה"
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => {
                touch();
                setSmoke(rows => rows.filter((_, at) => at !== index));
              }}
            />
          </Box>
        ))}
      {tab === "params" && (
        <>
          <Box sx={styles.row({ gap: "12px" })}>
            {(Object.keys(BOQ_PARAM_LABELS) as (keyof IBoqParams)[]).map(key => (
              <Box key={key}>
                {field(
                  BOQ_PARAM_LABELS[key],
                  String(params[key]),
                  value => {
                    touch();
                    setParams(current => ({ ...current, [key]: toNumberOrZero(value) }));
                  },
                  true,
                )}
              </Box>
            ))}
          </Box>
          {modelMap.map((entry, index) => (
            <Box key={index} sx={styles.row({ gap: "8px" })}>
              {field("דגם", entry.model, value => {
                touch();
                setModelMap(rows =>
                  rows.map((row, at) => (at === index ? { ...row, model: value } : row)),
                );
              })}
              {field(COPY.CODE, entry.code, value => {
                touch();
                setModelMap(rows =>
                  rows.map((row, at) => (at === index ? { ...row, code: value } : row)),
                );
              })}
              <Button
                text="מחיקה"
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => {
                  touch();
                  setModelMap(rows => rows.filter((_, at) => at !== index));
                }}
              />
            </Box>
          ))}
        </>
      )}
      {active.isError && <InlineError message={COPY.ERROR} />}
      <Box sx={styles.row({ gap: "8px" })}>
        {tab !== "params" && (
          <Button
            text={COPY.ADD}
            size={BUTTON_SIZES.COMPACT}
            variant={BUTTON_VARIANTS.SECONDARY}
            onClick={() => {
              touch();
              if (tab === "prices") setPrices(rows => [...rows, BLANK_PRICE]);
              else setSmoke(rows => [...rows, BLANK_SMOKE]);
            }}
          />
        )}
        {tab === "params" && (
          <Button
            text={COPY.ADD}
            size={BUTTON_SIZES.COMPACT}
            variant={BUTTON_VARIANTS.SECONDARY}
            onClick={() => setModelMap(rows => [...rows, { model: "", code: "" }])}
          />
        )}
        <Button text={COPY.SAVE} onClick={persist} isLoading={active.isPending} />
        {saved && (
          <Box role="status" component="span">
            {COPY.SAVED}
          </Box>
        )}
      </Box>
    </>
  );
};

/** Editable BOQ price list, smoke/equipment items and engine parameters (engineering owns the numbers). */
const BoqPriceListCard: FC = () => {
  const query = useBoqSettingsQuery();

  return (
    <Card>
      <CardHeader title={COPY.TITLE} subtitle={COPY.SUBTITLE} />
      {query.isPending && <LoadingState />}
      {query.isError && <InlineError message={COPY.LOAD_ERROR} />}
      {query.data && <BoqPriceListForm settings={query.data} />}
    </Card>
  );
};

export default BoqPriceListCard;
