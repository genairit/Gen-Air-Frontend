import {
  APARTMENT_PAGE_COPY,
  EDIT_APARTMENT_COPY,
  APARTMENT_UNIT_FIELDS,
} from "../../../constants/apartment.constant";

import {
  toApartmentEditValues,
  toApartmentEditChanges,
  toApartmentContactInputs,
  haveApartmentContactsChanged,
  getEffectiveApartmentEditName,
} from "../../../utilities/apartment-edit.utility";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import { Box } from "@mui/material";
import { type FC, useState } from "react";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import ApartmentFieldsCard from "./ApartmentFieldsCard";
import InheritedPreviewCard from "./InheritedPreviewCard";
import { useLocation, useNavigate } from "react-router-dom";
import { ICON_NAMES } from "../../../constants/icon.constant";
import ApartmentTeamDraftCard from "./ApartmentTeamDraftCard";
import { useSessionUser } from "../../../store/session.store";
import TextField from "../../../components/TextField/TextField";
import ApartmentContactDraftCard from "./ApartmentContactDraftCard";
import ApartmentCommercialFields from "./ApartmentCommercialFields";
import { PERMISSIONS } from "../../../constants/permission.constant";
import ApartmentLightingDraftCard from "./ApartmentLightingDraftCard";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import CustomerFormPopup from "../../customer-form/CustomerFormPopup";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { useCustomerQuery } from "../../../hooks/queries/customer.query";
import { isCustomerSelectable } from "../../../utilities/customer.utility";
import { useProjectFormTabs } from "../../../hooks/project-form-tabs.hook";
import { PROJECT_TABS } from "../../../constants/project-workspace.constant";
import { PROJECT_FORM_MODES } from "../../../constants/project-form.constant";
import { countStageNoteErrors } from "../../../utilities/stage-reason.utility";
import { STAGE_REASON_FIELD_ID } from "../../../constants/project-stage.constant";
import { FIELD_INPUT_LIMITS } from "../../../constants/field-validation.constant";
import ProjectDetailsCard from "../../project-form/components/ProjectDetailsCard";
import { validatePhoneNumber } from "../../../utilities/validators/phone.validator";
import type { IApartmentEditValues } from "../../../interfaces/apartment.interface";
import { useDeleteProjectMutation } from "../../../hooks/mutations/project.mutation";
import ProjectWorkspace from "../../../components/ProjectWorkspace/ProjectWorkspace";
import { isProjectContactRole } from "../../../utilities/project-contact-role.utility";
import type { IApiProject, IApiProjectStage } from "../../../interfaces/api.interface";
import { buildApartmentPath, buildProjectPath } from "../../../utilities/route.utility";
import { getLightingHeightError } from "../../../utilities/project-constraints.utility";
import type { IProjectContactLink } from "../../../interfaces/project-contact.interface";
import { useUpdateApartmentMutation } from "../../../hooks/mutations/apartment.mutation";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { isApartmentAmountInvalid } from "../../../utilities/apartment-commercial.utility";
import type { ProjectContactRoleType } from "../../../constants/project-contact-role.constant";
import ProjectCustomerPickerCard from "../../project-form/components/ProjectCustomerPickerCard";
import { getProjectMutationError } from "../../../utilities/existing-drive-folder-error.utility";

interface IEditApartmentFormProps {
  building: IApiProject;
  apartment: IApiProject;
  stages: IApiProjectStage[];
  contacts: IProjectContactLink[];
}

const EditApartmentForm: FC<IEditApartmentFormProps> = ({
  apartment,
  building,
  stages,
  contacts,
}) => {
  const styles = usePageStyles();
  const location = useLocation();
  const navigate = useNavigate();
  const user = useSessionUser();
  const canEditCustomers = hasPermission(user, PERMISSIONS.CUSTOMERS_UPDATE);
  const canReadCustomers = hasPermission(user, PERMISSIONS.CUSTOMERS_READ);
  const { activeTab, setActiveTab, focusError } = useProjectFormTabs();
  const [original] = useState(apartment);
  const [originalContacts] = useState(contacts);
  const [contactLinks, setContactLinks] = useState(contacts);
  const [contactRoleEdits, setContactRoleEdits] = useState<Record<string, string>>({});
  const [roleActivity, setRoleActivity] = useState<
    Partial<Record<ProjectContactRoleType, boolean>>
  >({});
  const [values, setValues] = useState(() => toApartmentEditValues(original));
  const [showClientEditor, setShowClientEditor] = useState(false);
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);
  const updateMutation = useUpdateApartmentMutation();
  const customerQuery = useCustomerQuery(canReadCustomers ? values.customerId : null);

  const selectedClient = customerQuery.data;
  const name = getEffectiveApartmentEditName(original, values);
  const isLegacyCustomer = !values.customerId && !original.customerId;
  const hasValidCustomer =
    values.customerId === original.customerId || isCustomerSelectable(customerQuery.data);
  const hasUnfinishedContact = Object.values(roleActivity).some(Boolean);
  const draftContacts = toApartmentContactInputs(contactLinks, contactRoleEdits);
  const hasInvalidContactRole = contactLinks.some(
    link =>
      !isProjectContactRole(link.role) &&
      isProjectContactRole(contactRoleEdits[link.contactId]?.trim() ?? null),
  );
  const invalidUnit = APARTMENT_UNIT_FIELDS.find(
    field => !field.validate(values[field.field]).isValid,
  );
  const stageErrorCount = countStageNoteErrors({
    stageId: values.stageId,
    stageNote: values.stageNote,
    originalStageId: original.stageId,
  });
  const invalidPhone =
    isLegacyCustomer &&
    !!values.customerPhone.trim() &&
    !validatePhoneNumber(values.customerPhone.trim()).isValid;

  const deleteMutation = useDeleteProjectMutation();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const canDelete = hasPermission(user, PERMISSIONS.PROJECTS_DELETE);
  const confirmDelete = async () => {
    await deleteMutation.mutateAsync(apartment.id);
    navigate(buildProjectPath(building.id), { replace: true });
  };

  const exit = () =>
    navigate(
      {
        pathname: buildApartmentPath(building.id, apartment.id),
        search: location.state?.apartmentSearch,
      },
      { replace: true, state: { buildingSearch: location.state?.buildingSearch } },
    );
  const updateValues = (changes: Partial<IApartmentEditValues>) =>
    setValues(current => ({ ...current, ...changes }));
  const changeRoleActivity = (role: ProjectContactRoleType, active: boolean) =>
    setRoleActivity(current => ({ ...current, [role]: active }));
  const changeContactRole = (contactId: string, role: string) =>
    setContactRoleEdits(current => ({ ...current, [contactId]: role }));

  const validationTargets = [
    { invalid: !name.trim(), tab: PROJECT_TABS.details.id, selector: "#project-form-name" },
    {
      invalid: stageErrorCount > 0,
      tab: PROJECT_TABS.details.id,
      selector: `#${STAGE_REASON_FIELD_ID}`,
    },
    {
      invalid: Boolean(invalidUnit),
      tab: PROJECT_TABS.details.id,
      selector: `#apartment-${invalidUnit?.field}`,
    },
    {
      invalid: !hasValidCustomer,
      tab: PROJECT_TABS.details.id,
      selector: "[data-apartment-customer] :is(input,button:not(:disabled))",
    },
    { invalid: invalidPhone, tab: PROJECT_TABS.details.id, selector: "#apartment-legacy-phone" },
    {
      invalid: isApartmentAmountInvalid(values.apartmentCredit),
      tab: PROJECT_TABS.details.id,
      selector: "#apartment-credit",
    },
    {
      invalid: isApartmentAmountInvalid(values.developerAgreedPrice),
      tab: PROJECT_TABS.details.id,
      selector: "#apartment-agreed-price",
    },
    {
      invalid: values.hasOwnLighting && Boolean(getLightingHeightError(values)),
      tab: PROJECT_TABS.technical.id,
      selector: 'input:not([type="checkbox"]):not([type="radio"])',
    },
    { invalid: hasUnfinishedContact || hasInvalidContactRole, tab: PROJECT_TABS.people.id },
  ];
  const firstError = validationTargets.find(target => target.invalid);

  const save = () => {
    setIsSubmitAttempted(true);
    if (firstError) {
      focusError(firstError.tab, firstError.selector);
      return;
    }

    if (updateMutation.isPending) {
      return;
    }

    const changes = {
      ...toApartmentEditChanges(original, values),
      ...(haveApartmentContactsChanged(originalContacts, draftContacts) && {
        contacts: draftContacts,
      }),
    };
    if (Object.keys(changes).length === 0) {
      exit();
      return;
    }

    updateMutation.mutate({ apartmentId: apartment.id, changes }, { onSuccess: exit });
  };

  const details = (
    <Box sx={styles.stack({ gap: "16px" })}>
      <Box sx={styles.grid({ minColumnWidth: 330, gap: "16px" })}>
        <ApartmentFieldsCard
          values={values}
          onChange={updateValues}
          isSubmitAttempted={isSubmitAttempted}
        >
          <ProjectDetailsCard
            stages={stages}
            onChange={updateValues}
            values={{ ...values, name }}
            mode={PROJECT_FORM_MODES.EDIT}
            originalStageId={original.stageId}
            isSubmitAttempted={isSubmitAttempted}
          />
        </ApartmentFieldsCard>
        {canReadCustomers && (
          <Box data-apartment-customer>
            <ProjectCustomerPickerCard
              isApartment
              customerId={values.customerId}
              title={APARTMENT_PAGE_COPY.END_CUSTOMER_TITLE}
              onChange={customerId => updateValues({ customerId })}
              isSubmitAttempted={isSubmitAttempted && !hasValidCustomer}
            />
            {canEditCustomers && selectedClient && (
              <Button
                text="ערוך פרטי לקוח"
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                disabled={updateMutation.isPending}
                onClick={() => setShowClientEditor(true)}
              />
            )}
            {showClientEditor && selectedClient && (
              <CustomerFormPopup
                customer={selectedClient}
                onClose={() => setShowClientEditor(false)}
              />
            )}
          </Box>
        )}
      </Box>
      {isLegacyCustomer && (
        <Card>
          <Box sx={styles.grid({ minColumnWidth: 200, gap: "16px" })}>
            <TextField
              title="שם לקוח מקומי"
              type={FIELD_TYPES.TEXT}
              value={values.customerName}
              maxLength={FIELD_INPUT_LIMITS.CUSTOMER_NAME_CHARACTERS}
              onChange={customerName => updateValues({ customerName })}
            />
            <TextField
              title="טלפון לקוח מקומי"
              type={FIELD_TYPES.PHONE}
              id="apartment-legacy-phone"
              value={values.customerPhone}
              maxLength={FIELD_INPUT_LIMITS.PHONE_CHARACTERS}
              onChange={customerPhone => updateValues({ customerPhone })}
              validator={value =>
                !value.trim() ? { isValid: true, errorText: "" } : validatePhoneNumber(value.trim())
              }
            />
          </Box>
        </Card>
      )}
      <ApartmentCommercialFields
        values={values}
        onChange={updateValues}
        isSubmitAttempted={isSubmitAttempted}
      />
      <Card>
        <TextField
          multiline
          minRows={3}
          value={values.notes}
          type={FIELD_TYPES.TEXT}
          title={APARTMENT_PAGE_COPY.NOTES_TITLE}
          onChange={notes => updateValues({ notes })}
          placeholder={APARTMENT_PAGE_COPY.NOTES_PLACEHOLDER}
          maxLength={FIELD_INPUT_LIMITS.PROJECT_NOTES_CHARACTERS}
        />
      </Card>
    </Box>
  );
  const panels = [
    { ...PROJECT_TABS.details, content: details },
    {
      ...PROJECT_TABS.technical,
      content: (
        <>
          <ApartmentLightingDraftCard
            values={values}
            building={building}
            onChange={updateValues}
            isSubmitAttempted={isSubmitAttempted}
          />
          <InheritedPreviewCard building={building} />
        </>
      ),
    },
    {
      ...PROJECT_TABS.people,
      content: (
        <>
          <ApartmentContactDraftCard
            links={contactLinks}
            apartmentId={apartment.id}
            onChange={setContactLinks}
            roleEdits={contactRoleEdits}
            onRoleEdit={changeContactRole}
            disabled={updateMutation.isPending}
            onActivityChange={changeRoleActivity}
          />
          {isSubmitAttempted && hasUnfinishedContact && (
            <InlineError message="יש לסיים את עריכת איש הקשר לפני שמירת הדירה" />
          )}
          <ApartmentTeamDraftCard
            building={building}
            members={values.members}
            engineerUserId={values.engineerUserId}
            onChange={members => updateValues({ members })}
            onEngineerChange={engineerUserId => updateValues({ engineerUserId })}
          />
        </>
      ),
    },
  ];

  return (
    <ProjectWorkspace
      keepMounted
      panels={panels}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      defaultTab={PROJECT_TABS.details.id}
      header={
        <Box sx={styles.headerText}>
          <Box component="h1" sx={styles.heading}>
            {EDIT_APARTMENT_COPY.TITLE}
          </Box>
          <Box sx={styles.caption}>
            {building.name} · {apartment.name} · {apartment.code}
          </Box>
        </Box>
      }
      footer={
        <>
          {updateMutation.isError && (
            <InlineError message={getProjectMutationError(updateMutation.error)} />
          )}
          <Box sx={styles.spacedRow}>
            <Box>
              {canDelete && (
                <Button
                  icon={ICON_NAMES.DELETE}
                  size={BUTTON_SIZES.COMPACT}
                  text={EDIT_APARTMENT_COPY.DELETE}
                  variant={BUTTON_VARIANTS.DANGER}
                  onClick={() => setIsDeleteOpen(true)}
                  disabled={updateMutation.isPending || deleteMutation.isPending}
                />
              )}
            </Box>
            <Box sx={styles.endRow}>
              <Button
                onClick={exit}
                size={BUTTON_SIZES.COMPACT}
                text={APARTMENT_PAGE_COPY.CANCEL}
                variant={BUTTON_VARIANTS.NEUTRAL}
                disabled={updateMutation.isPending}
              />
              <Button
                onClick={save}
                icon={ICON_NAMES.SAVE}
                size={BUTTON_SIZES.COMPACT}
                text={EDIT_APARTMENT_COPY.SAVE}
                disabled={updateMutation.isPending}
                isLoading={updateMutation.isPending}
              />
            </Box>
          </Box>
          {isDeleteOpen && (
            <GenericPopup
              open
              title={EDIT_APARTMENT_COPY.DELETE_TITLE}
              guidelines={EDIT_APARTMENT_COPY.DELETE_TEXT(apartment.name)}
              onClose={() => setIsDeleteOpen(false)}
              buttons={{
                primary: { text: EDIT_APARTMENT_COPY.DELETE, onClick: confirmDelete },
                secondary: {
                  text: APARTMENT_PAGE_COPY.CANCEL,
                  onClick: () => setIsDeleteOpen(false),
                },
              }}
            />
          )}
        </>
      }
    />
  );
};

export default EditApartmentForm;
