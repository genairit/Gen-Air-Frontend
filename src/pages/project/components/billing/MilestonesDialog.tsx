import {
  MILESTONE_LIMITS,
  PROJECT_BILLING_COPY,
  MILESTONE_TRIGGER_TITLE,
  MILESTONE_TRIGGER_LABELS,
  MILESTONE_TRIGGER_VALUES,
  type MilestoneTriggerType,
} from "../../../../constants/project-billing.constant";

import {
  toMilestoneRows,
  isMilestoneValid,
  keepReachedFlags,
  areMilestonesValid,
  toMilestonePayload,
  sumMilestonePercents,
  parseMilestonesFromTerms,
  isMilestoneTotalComplete,
} from "../../../../utilities/project-collection.utility";

import type {
  IMilestoneInput,
  IMilestoneFormRow,
} from "../../../../interfaces/project-billing.interface";

import { Box } from "@mui/material";
import { useRef, useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import Button from "../../../../components/Button/Button";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import TextField from "../../../../components/TextField/TextField";
import Autocomplete from "../../../../components/Autocomplete/Autocomplete";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { toErrorValidator } from "../../../../utilities/field-feedback.utility";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import { useReplaceMilestonesMutation } from "../../../../hooks/mutations/project-billing.mutation";

const TRIGGER_ITEMS = MILESTONE_TRIGGER_VALUES.map(value => ({
  value,
  label: MILESTONE_TRIGGER_LABELS[value],
}));

interface IMilestonesDialogProps {
  projectId: string;
  onClose: () => void;
  paymentTerms: string | null;
  milestones: IMilestoneInput[];
}

const MilestonesDialog: FC<IMilestonesDialogProps> = ({
  onClose,
  projectId,
  milestones,
  paymentTerms,
}) => {
  const styles = usePageStyles();
  const replaceMutation = useReplaceMilestonesMutation(projectId);
  const [rows, setRows] = useState<IMilestoneFormRow[]>(toMilestoneRows(milestones));
  const nextKey = useRef(milestones.length);
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);

  const canSplitTerms = paymentTerms !== null && paymentTerms.trim().length > 0;
  const canAddRow = rows.length < MILESTONE_LIMITS.MAX_COUNT;
  const isTotalComplete = isMilestoneTotalComplete(rows);
  const changeRow = (key: string, changes: Partial<IMilestoneInput>) =>
    setRows(current => current.map(row => (row.key === key ? { ...row, ...changes } : row)));
  const createKey = () => {
    nextKey.current += 1;

    return `milestone-new-${nextKey.current}`;
  };
  const rowError = (row: IMilestoneFormRow) =>
    isSubmitAttempted && !isMilestoneValid(row) ? PROJECT_BILLING_COPY.INVALID_MILESTONE : "";
  const removeRow = (key: string) => setRows(current => current.filter(row => row.key !== key));
  const addRow = () =>
    setRows(current => [
      ...current,
      { label: "", percent: "", isReached: false, triggerEvent: "manual", key: createKey() },
    ]);
  const splitFromTerms = () =>
    setRows(current =>
      toMilestoneRows(keepReachedFlags(parseMilestonesFromTerms(paymentTerms ?? ""), current)),
    );

  const save = async () => {
    if (!areMilestonesValid(rows)) {
      setIsSubmitAttempted(true);
      throw new Error(PROJECT_BILLING_COPY.INVALID_MILESTONE);
    }
    await replaceMutation.mutateAsync(toMilestonePayload(rows));
  };

  return (
    <GenericPopup
      open
      maxWidth="md"
      onClose={onClose}
      title={PROJECT_BILLING_COPY.MILESTONES_TITLE}
      guidelines={isTotalComplete ? undefined : PROJECT_BILLING_COPY.MILESTONES_NOT_100}
      buttons={{
        primary: { text: PROJECT_BILLING_COPY.SAVE, onClick: save },
        secondary: { text: PROJECT_BILLING_COPY.CANCEL, onClick: onClose },
      }}
      content={
        <Box sx={styles.stack({ gap: "12px" })}>
          <Box sx={styles.row({ gap: "10px" })}>
            {canSplitTerms && (
              <Button
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={splitFromTerms}
                text={PROJECT_BILLING_COPY.SPLIT_FROM_TERMS}
              />
            )}
            <Button
              disabled={!canAddRow}
              onClick={addRow}
              variant={BUTTON_VARIANTS.NEUTRAL}
              text={PROJECT_BILLING_COPY.ADD_MILESTONE}
            />
            <Box component="span" sx={styles.caption}>
              {`${sumMilestonePercents(rows)}%`}
            </Box>
          </Box>
          {rows.map(row => (
            <Box key={row.key} sx={styles.grid({ minColumnWidth: 160, gap: "10px" })}>
              <TextField
                isLtr
                type={FIELD_TYPES.TEXT}
                value={row.percent}
                id={`${row.key}-percent`}
                title={PROJECT_BILLING_COPY.MILESTONE_PERCENT}
                validator={toErrorValidator(rowError(row))}
                onChange={percent => changeRow(row.key, { percent })}
              />
              <TextField
                value={row.label}
                id={`${row.key}-label`}
                validator={toErrorValidator()}
                type={FIELD_TYPES.TEXT}
                title={PROJECT_BILLING_COPY.MILESTONE_LABEL}
                onChange={label => changeRow(row.key, { label })}
              />
              <Autocomplete
                isAutocomplete={false}
                title={MILESTONE_TRIGGER_TITLE}
                items={TRIGGER_ITEMS}
                value={row.triggerEvent}
                selectedItem={TRIGGER_ITEMS.find(item => item.value === row.triggerEvent) ?? null}
                onChange={value =>
                  changeRow(row.key, { triggerEvent: (value ?? "manual") as MilestoneTriggerType })
                }
              />
              <CheckBox
                value={row.isReached}
                text={PROJECT_BILLING_COPY.MILESTONE_REACHED}
                onChange={isReached => changeRow(row.key, { isReached })}
              />
              <Button
                onClick={() => removeRow(row.key)}
                variant={BUTTON_VARIANTS.DANGER}
                text={PROJECT_BILLING_COPY.REMOVE_MILESTONE}
              />
            </Box>
          ))}
        </Box>
      }
    />
  );
};

export default MilestonesDialog;
