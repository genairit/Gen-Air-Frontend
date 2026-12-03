import type { RefObject } from "react";
import { useStyles } from "./Button.style";
import { Button as MuiButton } from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import type { FC, MouseEvent, ReactNode } from "react";
import { mergeSx } from "../../../../utilities/sx.utility";
import type { TButtonVariant } from "./constants/button.constant";
import { getAriaControlsAttributes } from "../../../../utilities/aria.utility";
import { BUTTON_TYPES, type NativeButtonType } from "../../../../constants/button-type.constant";

interface IButtonProps {
  id?: string;
  ariaLabel?: string;
  disabled?: boolean;
  children: ReactNode;
  sx?: SxProps<Theme>;
  isLoading?: boolean;
  ariaExpanded?: boolean;
  type?: NativeButtonType;
  variant?: TButtonVariant;
  ariaControls?: string | null;
  focusableWhenDisabled?: boolean;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void | Promise<void>;
}

const Button: FC<IButtonProps> = ({
  id,
  sx,
  type = BUTTON_TYPES.BUTTON,
  children,
  onClick,
  disabled,
  buttonRef,
  ariaLabel,
  ariaControls = null,
  ariaExpanded,
  isLoading = false,
  focusableWhenDisabled = false,
  variant = "primary",
}) => {
  const styles = useStyles();
  const isUnavailable = disabled === true || isLoading;
  const showOverlay = isUnavailable;
  const nativeDisabled = isUnavailable && !focusableWhenDisabled;
  const activate = async (event: MouseEvent<HTMLButtonElement>): Promise<void> => {
    if (isUnavailable) {
      event.preventDefault();
      return;
    }

    await onClick?.(event);
  };

  return (
    <MuiButton
      id={id}
      type={type}
      disableRipple
      ref={buttonRef}
      onClick={activate}
      aria-busy={isLoading}
      aria-label={ariaLabel}
      disabled={nativeDisabled}
      aria-expanded={ariaExpanded}
      aria-disabled={isUnavailable}
      sx={mergeSx(styles.button({ isLoading, showOverlay, variant }), sx ?? null)}
      {...getAriaControlsAttributes(ariaControls)}
    >
      {children}
    </MuiButton>
  );
};

export default Button;
