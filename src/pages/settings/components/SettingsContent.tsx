import { Box } from "@mui/material";
import PasswordCard from "./PasswordCard";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Tabs from "../../../components/Tabs/Tabs";
import ListSettingsCard from "./ListSettingsCard";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { useColorMode } from "../../../context/color-mode.context";
import { useCanManageSettings } from "../../../hooks/app-setting.hook";
import { SETTINGS_COPY, COLOR_MODE_ITEMS } from "../../../constants/settings.constant";

const SettingsContent = () => {
  const styles = usePageStyles();
  const { mode, setMode } = useColorMode();
  const canManageSettings = useCanManageSettings();

  return (
    <Box sx={styles.page}>
      <Card>
        <CardHeader title={SETTINGS_COPY.APPEARANCE} />
        <Box sx={styles.row({})}>
          <Tabs
            activeId={mode}
            items={COLOR_MODE_ITEMS}
            ariaLabel={SETTINGS_COPY.APPEARANCE}
            onChange={value => setMode(value === "dark" ? "dark" : "light")}
          />
        </Box>
      </Card>
      {canManageSettings && <ListSettingsCard />}
      <PasswordCard />
    </Box>
  );
};
export default SettingsContent;
