import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import CheckBox from "../../../components/CheckBox/CheckBox";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { SETTINGS_COPY } from "../../../constants/settings.constant";
import { useAppSettingValue, useSaveSetting } from "../../../hooks/app-setting.hook";

const DRIVE_AUTO_KEY = "driveAutoProvision";

/** Drive switch (prototype settings.drive): off stops new projects from getting folders automatically. */
const DriveSwitchCard = () => {
  const styles = usePageStyles();
  const save = useSaveSetting();
  const { value, isLoaded } = useAppSettingValue(DRIVE_AUTO_KEY);

  return (
    <Card>
      <CardHeader title={SETTINGS_COPY.DRIVE_TITLE} subtitle={SETTINGS_COPY.DRIVE_SUBTITLE} />
      <Box sx={styles.row({})}>
        <CheckBox
          value={value !== false}
          text={SETTINGS_COPY.DRIVE_AUTO}
          disabled={!isLoaded || save.isPending}
          onChange={next => save.mutate({ key: DRIVE_AUTO_KEY, value: next })}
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
export default DriveSwitchCard;
