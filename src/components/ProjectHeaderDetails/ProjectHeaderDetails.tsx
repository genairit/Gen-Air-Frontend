import { Box } from "@mui/material";
import Button from "../Button/Button";
import { type ReactNode, useState } from "react";
import GenericPopup from "../GenericPopup/GenericPopup";
import { useStyles } from "./ProjectHeaderDetails.style";
import { BUTTON_SIZES, BUTTON_VARIANTS } from "../Button/constants/button.constants";

interface IProjectHeaderDetailsProps {
  children: ReactNode;
  journey?: ReactNode;
}

const ProjectHeaderDetails = ({ children, journey }: IProjectHeaderDetailsProps) => {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Box sx={styles.section}>
      {journey}
      <Button
        sx={styles.toggle}
        text="פרטים נוספים"
        size={BUTTON_SIZES.COMPACT}
        onClick={() => setOpen(true)}
        variant={BUTTON_VARIANTS.NEUTRAL}
      />
      {open && (
        <GenericPopup
          open
          maxWidth="lg"
          align="start"
          onClose={close}
          title="פרטים נוספים"
          closeAfterAction={false}
          content={<Box sx={styles.content}>{children}</Box>}
          buttons={{ primary: { text: "סגירה", onClick: close } }}
        />
      )}
    </Box>
  );
};
export default ProjectHeaderDetails;
