import {
  useListSettings,
  useSaveListSetting,
  useListSettingsLoaded,
} from "../../../hooks/app-setting.hook";

import {
  APP_SETTINGS_COPY,
  APP_SETTING_LIST_LABELS,
  APP_SETTING_LIST_DEFAULTS,
  type AppSettingListKeyType,
  APP_SETTING_LIST_KEY_VALUES,
} from "../../../constants/app-setting.constant";

import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Tabs from "../../../components/Tabs/Tabs";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import CardHeader from "../../../components/CardHeader/CardHeader";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { validateFreeText } from "../../../utilities/validators/free-text.validator";
import { formatListText, parseListText } from "../../../utilities/app-setting.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

const TAB_ITEMS = APP_SETTING_LIST_KEY_VALUES.map(id => ({
  id,
  label: APP_SETTING_LIST_LABELS[id],
}));

interface IListEditorProps {
  listKey: AppSettingListKeyType;
}

const ListEditor = ({ listKey }: IListEditorProps) => {
  const styles = usePageStyles();
  const lists = useListSettings();
  const save = useSaveListSetting();
  const [text, setText] = useState(formatListText(lists[listKey]));
  const [notice, setNotice] = useState<string | null>(null);
  const items = parseListText(text);

  const persist = (value: string[], onDone?: () => void) =>
    save.mutate(
      { key: listKey, value },
      {
        onSuccess: () => {
          onDone?.();
          setNotice(APP_SETTINGS_COPY.SAVED);
        },
        onError: () => setNotice(APP_SETTINGS_COPY.ERROR),
      },
    );

  return (
    <>
      <TextField
        multiline
        value={text}
        type={FIELD_TYPES.TEXT}
        disabled={save.isPending}
        validator={validateFreeText}
        infoText={APP_SETTINGS_COPY.HINT}
        onChange={value => setText(value)}
        title={APP_SETTING_LIST_LABELS[listKey]}
      />
      <Box sx={styles.row({})}>
        <Button
          text={APP_SETTINGS_COPY.SAVE}
          onClick={() => persist(items)}
          disabled={save.isPending || items.length === 0}
        />
        <Button
          disabled={save.isPending}
          text={APP_SETTINGS_COPY.RESET}
          variant={BUTTON_VARIANTS.NEUTRAL}
          onClick={() =>
            persist(APP_SETTING_LIST_DEFAULTS[listKey], () =>
              setText(formatListText(APP_SETTING_LIST_DEFAULTS[listKey])),
            )
          }
        />
        {notice && (
          <Box role="status" component="span">
            {notice}
          </Box>
        )}
      </Box>
    </>
  );
};

const ListSettingsCard = () => {
  const loaded = useListSettingsLoaded();
  const [key, setKey] = useState<AppSettingListKeyType>(APP_SETTING_LIST_KEY_VALUES[0]);

  return (
    <Card>
      <CardHeader title={APP_SETTINGS_COPY.TITLE} subtitle={APP_SETTINGS_COPY.SUBTITLE} />
      <Tabs
        activeId={key}
        items={TAB_ITEMS}
        ariaLabel={APP_SETTINGS_COPY.LIST}
        onChange={value => setKey(value as AppSettingListKeyType)}
      />
      {/* the editor seeds its text once, so wait for the saved lists instead of editing the defaults */}
      {loaded ? <ListEditor key={key} listKey={key} /> : <LoadingState />}
    </Card>
  );
};
export default ListSettingsCard;
