import type { FC } from "react";
import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import { useStyles } from "./ContextBar.style";
import { CONTEXT_BAR_COPY } from "../../constants/context-bar.constant";
import type { IContextCrumb } from "../../utilities/context-bar.utility";

interface IContextCrumbsProps {
  crumbs: IContextCrumb[];
}

const ContextCrumbs: FC<IContextCrumbsProps> = ({ crumbs }) => {
  const styles = useStyles();

  if (crumbs.length === 0) return null;

  return (
    <Box component="nav" sx={styles.crumbs} aria-label={CONTEXT_BAR_COPY.CRUMBS_LABEL}>
      {crumbs.map((crumb, index) => (
        <Box component="span" sx={styles.crumb} key={`${crumb.label}-${index}`}>
          {index > 0 && (
            <Box aria-hidden component="span">
              {" · "}
            </Box>
          )}
          {crumb.to ? (
            <Box to={crumb.to} component={Link} sx={styles.crumbLink}>
              {crumb.label}
            </Box>
          ) : (
            crumb.label
          )}
        </Box>
      ))}
    </Box>
  );
};

export default ContextCrumbs;
