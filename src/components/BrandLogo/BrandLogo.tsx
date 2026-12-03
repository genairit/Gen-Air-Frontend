import type { FC } from "react";
import { Box } from "@mui/material";
import genairLogo from "../../assets/genair-logo.png";
import { theme } from "../../constants/theme.constants";
import { BRAND } from "../../constants/navigation.constant";
import { useColorMode } from "../../context/color-mode.context";

interface IBrandLogoProps {
  alt?: string;
  width: string;
  adaptToColorMode?: boolean;
}

const BrandLogo: FC<IBrandLogoProps> = ({ width, alt = BRAND.TITLE, adaptToColorMode = false }) => {
  const { mode } = useColorMode();
  // CR: Allow permanently white document sheets to keep the original wordmark when the surrounding application uses dark mode.
  if (adaptToColorMode && mode === "dark") {
    return (
      <Box
        role="img"
        aria-label={alt}
        sx={{
          width,
          aspectRatio: "760 / 255",
          mask: `url("${genairLogo}") center / contain no-repeat`,
          backgroundImage: `linear-gradient(90deg, #00ADEF 30%, ${theme.palette.charcoal} 30%)`,
        }}
      />
    );
  }
  return (
    <Box
      alt={alt}
      component="img"
      src={genairLogo}
      sx={{ width, height: "auto", display: "block" }}
    />
  );
};

export default BrandLogo;
