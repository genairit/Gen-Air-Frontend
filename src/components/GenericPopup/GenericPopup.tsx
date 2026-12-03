import {
  Box,
  Dialog,
  Divider,
  Typography,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

import { isAxiosError } from "axios";
import Button from "../Button/Button";
import type { RefObject } from "react";
import { Close } from "@mui/icons-material";
import { useStyles } from "./GenericPopup.style";
import type { SxProps, Theme } from "@mui/material";
import { mergeSx } from "../../utilities/sx.utility";
import { logger } from "../../utilities/logger.utility";
import UltraSignature from "../UltraSignature/UltraSignature";
import type { TPopUpIcons } from "./constants/icons.constants";
import { renderPopupIcon } from "./utilities/renderIcon.utility";
import { BUTTON_VARIANTS } from "../Button/constants/button.constants";
import { focusInitialPopupElement } from "../../utilities/focus.utility";
import { type FC, type MouseEvent, type ReactNode, useState } from "react";
import type { TextDirectionType } from "../../constants/direction.constant";
import { getPopupActionErrorMessage } from "./utilities/action-error.utility";
import { AuthorizationContext } from "../../managers/authorization-context.manager";

export type TAlignContent = "left" | "center" | "right" | "start";

export interface IPopupButton {
  text: string;
  isDisabled?: boolean;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void | Promise<void>;
}

export interface IGenericPopupProps {
  open: boolean;
  title: string;
  header?: ReactNode;
  sx?: SxProps<Theme>;
  guidelines?: string;
  signature?: boolean;
  content?: ReactNode;
  onClose?: () => void;
  align?: TAlignContent;
  keepMounted?: boolean;
  dir?: TextDirectionType;
  closeDisabled?: boolean;
  closeAfterAction?: boolean;
  maxWidth?: "sm" | "md" | "lg";
  icon?: TPopUpIcons | ReactNode;
  titleRef?: RefObject<HTMLElement | null> | null;
  getActionErrorMessage?: (error: unknown) => string;
  initialFocusRef?: RefObject<HTMLElement | null> | null;
  buttons: {
    primary: IPopupButton;
    secondary?: Partial<IPopupButton>;
  };
}

const GenericPopup: FC<IGenericPopupProps> = ({
  open,
  sx,
  icon,
  title,
  dir,
  onClose,
  buttons,
  content,
  header,
  signature,
  guidelines,
  initialFocusRef,
  titleRef,
  closeDisabled = false,
  keepMounted = false,
  getActionErrorMessage = getPopupActionErrorMessage,
  align = "left",
  maxWidth = "sm",
  closeAfterAction = true,
}) => {
  const styles = useStyles({ align });

  const [isSigned, setIsSigned] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [primaryButtonLoading, setPrimaryButtonLoading] = useState(false);
  const [secondaryButtonLoading, setSecondaryButtonLoading] = useState(false);

  const focusInitialElement = (): void => {
    if (!open) {
      return;
    }
    focusInitialPopupElement(initialFocusRef?.current ?? null);
  };
  const needToSign = Boolean(signature) && !isSigned;
  const handleClose = () => {
    if (!closeDisabled) {
      onClose?.();
    }
  };

  const handlePrimaryButtonClick = async (event: MouseEvent<HTMLButtonElement>) => {
    const context = new AuthorizationContext();
    try {
      setActionError(null);
      setPrimaryButtonLoading(true);
      await buttons.primary.onClick(event);
      context.assertCurrent();
      if (closeAfterAction) {
        onClose?.();
      }
    } catch (error) {
      logger.error("Popup primary action failed", {
        status: isAxiosError(error) ? error.response?.status : null,
      });
      setActionError(getActionErrorMessage(error));
    } finally {
      setPrimaryButtonLoading(false);
    }
  };

  const handleSecondaryButtonClick = async (event: MouseEvent<HTMLButtonElement>) => {
    const context = new AuthorizationContext();
    try {
      setActionError(null);
      setSecondaryButtonLoading(true);
      await buttons?.secondary?.onClick?.(event);
      context.assertCurrent();
      if (closeAfterAction) {
        onClose?.();
      }
    } catch (error) {
      logger.error("Popup secondary action failed", {
        status: isAxiosError(error) ? error.response?.status : null,
      });
      setActionError(getActionErrorMessage(error));
    } finally {
      setSecondaryButtonLoading(false);
    }
  };

  const popupHeader = header ?? (
    <>
      <Box sx={styles.headerContainer}>
        <DialogTitle tabIndex={-1} ref={titleRef} sx={styles.title}>
          {title ?? ""}
        </DialogTitle>
        <IconButton size="small" aria-label="סגירה" onClick={handleClose} disabled={closeDisabled}>
          <Close />
        </IconButton>
      </Box>
      <Divider />
    </>
  );

  return (
    <Dialog
      fullWidth
      dir={dir}
      open={open}
      aria-label={title}
      maxWidth={maxWidth}
      onClose={handleClose}
      keepMounted={keepMounted}
      sx={mergeSx(styles.root, sx ?? null)}
      slotProps={{ transition: { onEntered: focusInitialElement } }}
    >
      {popupHeader}
      <DialogContent sx={styles.contentContainer}>
        {icon && <Box sx={styles.iconContainer}>{renderPopupIcon(icon) ?? null}</Box>}

        {content && <Box sx={styles.content}>{content}</Box>}

        {signature && <UltraSignature isSigned={isSigned} setIsSigned={setIsSigned} />}

        {guidelines && <Typography sx={styles.guidelines}>{guidelines}</Typography>}
        {actionError && (
          <Box role="alert" sx={styles.actionError}>
            {actionError}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={styles.actions}>
        {buttons.secondary && (
          <Button
            sx={styles.button}
            variant={BUTTON_VARIANTS.NEUTRAL}
            isLoading={secondaryButtonLoading}
            onClick={handleSecondaryButtonClick}
            disabled={buttons.secondary?.isDisabled}
            text={buttons.secondary?.text ?? "ביטול"}
          />
        )}
        <Button
          sx={styles.button}
          text={buttons.primary.text}
          isLoading={primaryButtonLoading}
          variant={BUTTON_VARIANTS.PRIMARY}
          onClick={handlePrimaryButtonClick}
          disabled={buttons.primary.isDisabled || needToSign}
        />
      </DialogActions>
    </Dialog>
  );
};

export default GenericPopup;
