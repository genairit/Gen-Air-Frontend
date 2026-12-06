import {
  setApartmentRoleContact,
  setApartmentAdditionalContacts,
} from "../../../utilities/apartment-edit.utility";

import {
  isProjectContactRole,
  contactAutocompleteItem,
  projectRoleContactsFromLinks,
} from "../../../utilities/project-contact-role.utility";

import {
  PROJECT_CONTACT_ROLE_COPY,
  type ProjectContactRoleType,
} from "../../../constants/project-contact-role.constant";

import { Box } from "@mui/material";
import { type FC, useState } from "react";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import TextField from "../../../components/TextField/TextField";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import ContactDirectoryEditor from "../../contacts/ContactDirectoryEditor";
import { toErrorValidator } from "../../../utilities/field-feedback.utility";
import { FIELD_INPUT_LIMITS } from "../../../constants/field-validation.constant";
import type { ICustomerContact } from "../../../interfaces/customer-contact.interface";
import type { IProjectContactLink } from "../../../interfaces/project-contact.interface";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import ProjectRoleContactsCard from "../../../components/ProjectContactRoles/ProjectRoleContactsCard";
import DirectoryContactPicker from "../../../components/DirectoryContactPicker/DirectoryContactPicker";

type TApartmentContactDraftCardProps = {
  disabled: boolean;
  apartmentId: string;
  links: IProjectContactLink[];
  roleEdits: Record<string, string>;
  onChange: (links: IProjectContactLink[]) => void;
  onRoleEdit: (contactId: string, value: string) => void;
  onActivityChange: (role: ProjectContactRoleType, active: boolean) => void;
};

const ApartmentContactDraftCard: FC<TApartmentContactDraftCardProps> = ({
  links,
  onChange,
  disabled,
  roleEdits,
  onRoleEdit,
  apartmentId,
  onActivityChange,
}) => {
  const user = useSessionUser();
  const [editor, setEditor] = useState<{ contact: ICustomerContact | null } | null>(null);
  const canEditDetails = hasPermission(user, PERMISSIONS.CUSTOMERS_UPDATE);
  const roleLinks = links.filter(link => isProjectContactRole(link.role));
  const additional = links.filter(link => !isProjectContactRole(link.role));
  const primaryId = links.find(link => link.isPrimary)?.contactId ?? null;
  const primaryOptions = links.map(link => contactAutocompleteItem(link.contact));
  const setRoleContact = (role: ProjectContactRoleType, contact: ICustomerContact | null) =>
    onChange(setApartmentRoleContact(links, apartmentId, role, contact));
  const setAdditional = (contacts: ICustomerContact[]) =>
    onChange(setApartmentAdditionalContacts(links, apartmentId, contacts));
  const setPrimary = (contactId: string | null) =>
    onChange(
      links.map(link => ({
        ...link,
        isPrimary: link.contactId === contactId,
      })),
    );

  const closeEditor = () => setEditor(null);
  const acceptAdditionalContact = (contact: ICustomerContact) => {
    const existing = links.some(link => link.contactId === contact.id);
    if (existing) {
      onChange(links.map(link => (link.contactId === contact.id ? { ...link, contact } : link)));
      return;
    }

    setAdditional([...additional.map(link => link.contact), contact]);
  };

  const renderRole = (contact: ICustomerContact) => {
    const value =
      roleEdits[contact.id] ?? additional.find(link => link.contactId === contact.id)?.role ?? "";
    const error = isProjectContactRole(value.trim()) ? "יש לבחור תפקיד זה בשדה הייעודי" : "";

    return (
      <>
        <TextField
          value={value}
          title="תפקיד בדירה"
          disabled={disabled}
          type={FIELD_TYPES.TEXT}
          validator={toErrorValidator(error)}
          onChange={role => onRoleEdit(contact.id, role)}
          maxLength={FIELD_INPUT_LIMITS.CONTACT_ROLE_CHARACTERS}
        />
        {canEditDetails && (
          <Button
            size="compact"
            variant="neutral"
            disabled={disabled}
            text={`ערוך את ${contact.name}`}
            onClick={() => setEditor({ contact })}
          />
        )}
      </>
    );
  };

  return (
    <ProjectRoleContactsCard
      canCreateContact
      disabled={disabled}
      onChange={setRoleContact}
      canEditDetails={canEditDetails}
      onActivityChange={onActivityChange}
      contacts={projectRoleContactsFromLinks(links)}
    >
      {canEditDetails && <Box>{PROJECT_CONTACT_ROLE_COPY.SHARED_EDIT}</Box>}
      <DirectoryContactPicker
        embedded
        multiple
        disabled={disabled}
        managesPrimary={false}
        title="אנשי קשר נוספים"
        onChange={setAdditional}
        renderSelectedFields={renderRole}
        subtitle="חפש ובחר אנשי קשר לשיוך לדירה"
        selected={additional.map(link => link.contact)}
        excludedContactIds={roleLinks.map(link => link.contactId)}
      />
      <Button
        size="compact"
        variant="neutral"
        disabled={disabled}
        text="צור איש קשר במדריך"
        onClick={() => setEditor({ contact: null })}
      />
      {editor && (
        <ContactDirectoryEditor
          onClose={closeEditor}
          contact={editor.contact}
          onSaved={acceptAdditionalContact}
          onSelectExisting={acceptAdditionalContact}
        />
      )}
      {links.length > 0 && (
        <Autocomplete
          isClearable
          value={primaryId}
          disabled={disabled}
          onChange={setPrimary}
          isAutocomplete={false}
          items={primaryOptions}
          title="איש קשר ראשי בדירה"
        />
      )}
    </ProjectRoleContactsCard>
  );
};

export default ApartmentContactDraftCard;
