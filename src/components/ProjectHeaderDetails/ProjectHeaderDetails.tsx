import { Box } from "@mui/material";
import type { ReactNode } from "react";
import { useStyles } from "./ProjectHeaderDetails.style";

interface IProjectHeaderDetailsProps {
  children: ReactNode;
  journey?: ReactNode;
}

const ProjectHeaderDetails = ({ children, journey }: IProjectHeaderDetailsProps) => {
  const styles = useStyles();
  return (
    <Box sx={styles.section}>
      {journey}
      <Box component="details" sx={styles.disclosure}>
        <Box sx={styles.toggle} component="summary">
          פרטים נוספים
        </Box>
        <Box sx={styles.content}>{children}</Box>
      </Box>
    </Box>
  );
};
export default ProjectHeaderDetails;
