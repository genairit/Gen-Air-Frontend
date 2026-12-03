import JennyPanel from "./JennyPanel";
import JennySheet from "./JennySheet";
import { Portal } from "@mui/material";
import Button from "../../Button/Button";
import { useStyles } from "../Jenny.style";
import type { FC, ReactNode, RefObject } from "react";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { JENNY_COPY } from "../../../constants/jenny.constant";
import type { useJennyDialog } from "../../../hooks/jenny-dialog.hook";
import { BUTTON_SIZES, BUTTON_SHAPES } from "../../Button/constants/button.constants";

interface IJennyDialogProps {
  children: ReactNode;
  launcherText?: string;
  showLauncher?: boolean;
  inputRef: RefObject<HTMLElement | null>;
  dialog: ReturnType<typeof useJennyDialog>;
}

const JennyDialog: FC<IJennyDialogProps> = ({
  dialog,
  inputRef,
  children,
  launcherText,
  showLauncher = true,
}) => {
  const styles = useStyles();
  const { isMobile, panelId, titleId, isOpen, launcherRef, controlledPanelId, close, toggle } =
    dialog;
  const Surface = isMobile ? JennySheet : JennyPanel;

  return (
    <>
      {showLauncher && (
        <Button
          onClick={toggle}
          text={launcherText}
          ariaExpanded={isOpen}
          icon={ICON_NAMES.AIR}
          buttonRef={launcherRef}
          ariaControls={controlledPanelId}
          sx={launcherText ? undefined : styles.launcher}
          ariaLabel={launcherText ?? JENNY_COPY.LAUNCHER_LABEL}
          shape={launcherText ? undefined : BUTTON_SHAPES.CIRCLE}
          size={launcherText ? BUTTON_SIZES.COMPACT : BUTTON_SIZES.LARGE}
        />
      )}
      <Portal disablePortal={!launcherText}>
        <Surface
          isOpen={isOpen}
          onClose={close}
          panelId={panelId}
          titleId={titleId}
          inputRef={inputRef}
        >
          {children}
        </Surface>
      </Portal>
    </>
  );
};

export default JennyDialog;
