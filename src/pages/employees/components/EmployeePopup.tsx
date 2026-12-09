import {
  toEmployeeFormValues,
  canSubmitEmployeeForm,
  toEmployeeUpdatePayload,
  canSubmitEmployeeUpdate,
} from "../../../utilities/employee.utility";

import {
  useAddEmployeeMutation,
  useUpdateEmployeeMutation,
} from "../../../hooks/mutations/user.mutation";

import {
  isProfileDirty,
  isProfileValid,
  toProfileValues,
  toProfilePayload,
} from "../../../utilities/user-profile.utility";

import { Box } from "@mui/material";
import { type FC, useRef, useState } from "react";
import { useStyles } from "./EmployeePopup.style";
import { useQueryClient } from "@tanstack/react-query";
import EmployeeProfileFields from "./EmployeeProfileFields";
import TextField from "../../../components/TextField/TextField";
import { QUERY_ROOTS } from "../../../constants/query-key.constant";
import { EMPLOYEES_COPY } from "../../../constants/employee.constant";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { userProfileService } from "../../../services/user-profile.service";
import { useUserProfilesQuery } from "../../../hooks/queries/user-profile.query";
import { createPasswordConfirmationValidator } from "../../../utilities/validators";
import type { IUserProfileValues } from "../../../interfaces/user-profile.interface";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import type { IEmployee, IEmployeeFormValues } from "../../../interfaces/employee.interface";
import RoleAssignmentFields from "../../../components/RoleAssignmentFields/RoleAssignmentFields";

interface IEmployeePopupProps {
  onClose: () => void;
  employee: IEmployee | null;
}

const EmployeePopup: FC<IEmployeePopupProps> = ({ employee, onClose }) => {
  const styles = useStyles();
  const nameRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(() => toEmployeeFormValues(employee));
  const validateConfirmation = createPasswordConfirmationValidator(values.password);
  const addMutation = useAddEmployeeMutation();
  const updateMutation = useUpdateEmployeeMutation();
  const client = useQueryClient();
  const profilesQuery = useUserProfilesQuery(employee !== null);
  const storedProfile = toProfileValues(
    profilesQuery.data?.find(profile => profile.userId === employee?.id),
  );
  const [profileEdits, setProfileEdits] = useState<Partial<IUserProfileValues>>({});
  const profile = { ...storedProfile, ...profileEdits };
  const profileDirty = employee !== null && isProfileDirty(profile, storedProfile);
  const profileReady = employee === null || profilesQuery.isSuccess;
  const changes = employee ? toEmployeeUpdatePayload(employee, values) : null;
  const isPending = addMutation.isPending || updateMutation.isPending;
  const hasEmployeeChanges = changes !== null && Object.keys(changes).length > 0;
  const canSubmit = employee
    ? profileReady &&
      isProfileValid(profile) &&
      (hasEmployeeChanges ? canSubmitEmployeeUpdate(changes ?? {}, values) : profileDirty)
    : canSubmitEmployeeForm(values);
  const title = employee ? EMPLOYEES_COPY.EDIT : EMPLOYEES_COPY.ADD_TITLE;
  const submitLabel = employee ? EMPLOYEES_COPY.SAVE_CHANGES : EMPLOYEES_COPY.ADD_BUTTON;

  const saveEmployee = async () => {
    if (!employee) {
      return addMutation.mutateAsync(values);
    }
    if (hasEmployeeChanges && changes) {
      await updateMutation.mutateAsync({ userId: employee.id, changes });
    }
    if (profileDirty) {
      await userProfileService.save(employee.id, toProfilePayload(profile));
      await client.invalidateQueries({ queryKey: [QUERY_ROOTS.USER_PROFILES] });
    }
  };

  const updateValues = (changes: Partial<IEmployeeFormValues>) =>
    setValues(current => ({ ...current, ...changes }));

  return (
    <GenericPopup
      open
      title={title}
      onClose={onClose}
      initialFocusRef={nameRef}
      closeDisabled={isPending}
      getActionErrorMessage={getApiErrorMessage}
      buttons={{
        secondary: { text: EMPLOYEES_COPY.CANCEL, isDisabled: isPending },
        primary: {
          text: submitLabel,
          onClick: saveEmployee,
          isDisabled: isPending || !canSubmit,
        },
      }}
      content={
        <Box sx={styles.form}>
          <TextField
            compact
            inputRef={nameRef}
            isRequired
            value={values.name}
            type={FIELD_TYPES.TEXT}
            title={EMPLOYEES_COPY.NAME_LABEL}
            titleHint={EMPLOYEES_COPY.NAME_HINT}
            onChange={name => updateValues({ name })}
            placeholder={EMPLOYEES_COPY.NAME_PLACEHOLDER}
          />
          <Box sx={styles.fields}>
            <TextField
              compact
              isRequired
              value={values.email}
              type={FIELD_TYPES.EMAIL}
              title={EMPLOYEES_COPY.EMAIL_LABEL}
              onChange={email => updateValues({ email })}
              placeholder={EMPLOYEES_COPY.EMAIL_PLACEHOLDER}
            />
            <TextField
              compact
              isRequired
              value={values.phone}
              type={FIELD_TYPES.PHONE}
              title={EMPLOYEES_COPY.PHONE_LABEL}
              onChange={phone => updateValues({ phone })}
              placeholder={EMPLOYEES_COPY.PHONE_PLACEHOLDER}
            />
          </Box>
          <RoleAssignmentFields
            assignedRoles={values.assignedRoles}
            onAssignedRolesChange={assignedRoles => updateValues({ assignedRoles })}
          />
          {employee && (
            <EmployeeProfileFields
              values={profile}
              disabled={!profileReady}
              onChange={edits => setProfileEdits(current => ({ ...current, ...edits }))}
            />
          )}
          {!employee && (
            <>
              <Box sx={styles.fields}>
                <TextField
                  compact
                  isLtr
                  isRequired
                  value={values.password}
                  type={FIELD_TYPES.PASSWORD}
                  autoComplete="new-password"
                  title={EMPLOYEES_COPY.PASSWORD_LABEL}
                  titleHint={EMPLOYEES_COPY.PASSWORD_HINT}
                  onChange={password => updateValues({ password })}
                />
                <TextField
                  compact
                  isLtr
                  isRequired
                  type={FIELD_TYPES.PASSWORD}
                  autoComplete="new-password"
                  validator={validateConfirmation}
                  value={values.passwordConfirmation}
                  title={EMPLOYEES_COPY.PASSWORD_CONFIRMATION_LABEL}
                  onChange={passwordConfirmation => updateValues({ passwordConfirmation })}
                />
              </Box>
              <Box component="p" sx={styles.securityHint}>
                {EMPLOYEES_COPY.PASSWORD_SHARE_HINT}
              </Box>
            </>
          )}
        </Box>
      }
    />
  );
};

export default EmployeePopup;
