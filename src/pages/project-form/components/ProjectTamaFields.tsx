import type { FC } from "react";
import { Box } from "@mui/material";
import { useStyles } from "./ProjectLighting.style";
import Switch from "../../../components/Switch/Switch";
import TextField from "../../../components/TextField/TextField";
import type { IProjectTamaFormValues } from "../../../interfaces/project.interface";
import { PROJECT_CONSTRAINT_COPY } from "../../../constants/project-constraints.constant";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

interface IProjectTamaFieldsProps {
  values: IProjectTamaFormValues;
  onChange: (changes: Partial<IProjectTamaFormValues>) => void;
}

/** Per-project TAMA 38 switch with its own rules note. */
const ProjectTamaFields: FC<IProjectTamaFieldsProps> = ({ values, onChange }) => {
  const styles = useStyles();

  return (
    <Box sx={styles.container} data-project-field="tama">
      <Box sx={styles.toggle}>
        <Box sx={styles.copy}>
          <Box component="b" sx={styles.title}>
            {PROJECT_CONSTRAINT_COPY.TAMA_TITLE}
          </Box>
          <Box component="span" sx={styles.subtitle}>
            {PROJECT_CONSTRAINT_COPY.TAMA_SUBTITLE}
          </Box>
        </Box>
        <Switch
          label=""
          value={values.isTama}
          ariaLabel={PROJECT_CONSTRAINT_COPY.TAMA_TITLE}
          onChange={isTama => onChange({ isTama, tamaNotes: isTama ? values.tamaNotes : "" })}
        />
      </Box>
      {values.isTama && (
        <TextField
          multiline
          minRows={2}
          maxLength={2000}
          type={FIELD_TYPES.TEXT}
          value={values.tamaNotes}
          onChange={tamaNotes => onChange({ tamaNotes })}
          title={PROJECT_CONSTRAINT_COPY.TAMA_NOTES_LABEL}
          titleHint={PROJECT_CONSTRAINT_COPY.TAMA_NOTES_HINT}
        />
      )}
    </Box>
  );
};

export default ProjectTamaFields;
