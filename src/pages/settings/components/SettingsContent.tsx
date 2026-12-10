import { Box } from "@mui/material";
import BackupCard from "./BackupCard";
import PasswordCard from "./PasswordCard";
import MailSwitchCard from "./MailSwitchCard";
import DriveSwitchCard from "./DriveSwitchCard";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Tabs from "../../../components/Tabs/Tabs";
import ListSettingsCard from "./ListSettingsCard";
import BoqPriceListCard from "./BoqPriceListCard";
import TextSettingsCard from "./TextSettingsCard";
import DriveTemplateCard from "./DriveTemplateCard";
import { useSessionUser } from "../../../store/session.store";
import EngineeringReferenceCard from "./EngineeringReferenceCard";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { useColorMode } from "../../../context/color-mode.context";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import { useCanManageSettings } from "../../../hooks/app-setting.hook";
import { TEXT_SETTING_GROUPS } from "../../../constants/text-setting.constant";
import { SETTINGS_COPY, COLOR_MODE_ITEMS } from "../../../constants/settings.constant";

const SettingsContent = () => {
  const styles = usePageStyles();
  const { mode, setMode } = useColorMode();
  const canManageSettings = useCanManageSettings();
  const canEditBoq = hasPermission(useSessionUser(), PERMISSIONS.PROJECT_BOQ_MANAGE);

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
      {canManageSettings && <MailSwitchCard />}
      {canManageSettings && <DriveSwitchCard />}
      {canManageSettings && <BackupCard />}
      <DriveTemplateCard />
      {canEditBoq && <BoqPriceListCard />}
      {canManageSettings && <EngineeringReferenceCard />}
      {canManageSettings &&
        TEXT_SETTING_GROUPS.map(group => <TextSettingsCard group={group} key={group.key} />)}
      <PasswordCard />
    </Box>
  );
};
export default SettingsContent;
