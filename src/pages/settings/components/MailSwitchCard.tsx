import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import CheckBox from "../../../components/CheckBox/CheckBox";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { SETTINGS_COPY } from "../../../constants/settings.constant";
import { useAppSettingValue, useSaveSetting } from "../../../hooks/app-setting.hook";

const MAIL_ENABLED_KEY = "mailEnabled";

/** Sending mail from the system on / off (prototype settings.mail): off blocks sending a quotation by email. */
const MailSwitchCard = () => {
  const styles = usePageStyles();
  const save = useSaveSetting();
  const { value, isLoaded } = useAppSettingValue(MAIL_ENABLED_KEY);
  const enabled = value !== false;

  return (
    <Card>
      <CardHeader title={SETTINGS_COPY.MAIL_TITLE} subtitle={SETTINGS_COPY.MAIL_SUBTITLE} />
      <Box sx={styles.row({})}>
        <CheckBox
          value={enabled}
          text={SETTINGS_COPY.MAIL_ENABLED}
          disabled={!isLoaded || save.isPending}
          onChange={next => save.mutate({ key: MAIL_ENABLED_KEY, value: next })}
        />
      </Box>
      {save.isError && (
        <Box component="span" sx={styles.caption}>
          {SETTINGS_COPY.MAIL_ERROR}
        </Box>
      )}
    </Card>
  );
};
export default MailSwitchCard;
