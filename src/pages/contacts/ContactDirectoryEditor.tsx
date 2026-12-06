import {
  toCustomerContactDraft,
  toCustomerContactInput,
  validateCustomerContactDraft,
} from "../../utilities/customer-contact.utility";

import { useState } from "react";
import { Box } from "@mui/material";
import Button from "../../components/Button/Button";
import { toDialablePhone } from "../../utilities/phone.utility";
import { QUERY_ROOTS } from "../../constants/query-key.constant";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import GenericPopup from "../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { contactDirectoryService } from "../../services/contact-directory.service";
import type { ICustomerContact } from "../../interfaces/customer-contact.interface";
import { useContactDirectorySearch } from "../../hooks/queries/contact-directory.query";
import CustomerContactEditor from "../../components/CustomerContacts/CustomerContactEditor";

interface IContactEditorProps {
  onClose: () => void;
  contact: ICustomerContact | null;
  onLocate?: (name: string) => void;
  onSaved?: (contact: ICustomerContact) => void;
  onSelectExisting?: (contact: ICustomerContact) => void;
}
export default function ContactDirectoryEditor({
  contact,
  onClose,
  onLocate,
  onSaved,
  onSelectExisting,
}: IContactEditorProps) {
  const client = useQueryClient();
  const [draft, setDraft] = useState(() => toCustomerContactDraft(contact));
  const name = draft.name.trim();
  const phone = toDialablePhone(draft.phone);
  const email = draft.email.trim().toLowerCase();
  const matchesName = useContactDirectorySearch({
    search: name,
    enabled: !contact && name.length >= 2,
  });
  const matchesPhone = useContactDirectorySearch({
    search: draft.phone,
    enabled: !contact && !!phone,
  });
  const matchesEmail = useContactDirectorySearch({
    search: email,
    enabled: !contact && email.includes("@"),
  });
  const candidates = [
    ...new Map(
      [...matchesName.contacts, ...matchesPhone.contacts, ...matchesEmail.contacts]
        .filter(
          row =>
            row.name.trim().toLowerCase() === name.toLowerCase() ||
            (!!email && row.email?.toLowerCase() === email) ||
            (!!phone && row.phone && toDialablePhone(row.phone) === phone),
        )
        .map(row => [row.id, row]),
    ).values(),
  ];
  const save = useMutation({
    mutationFn: async () => {
      const input = toCustomerContactInput(draft);
      return contact
        ? contactDirectoryService.update(contact.id, input)
        : contactDirectoryService.create(input);
    },
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: [QUERY_ROOTS.CONTACT_DIRECTORY] }),
        client.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT_CONTACTS] }),
        client.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT] }),
        client.invalidateQueries({ queryKey: [QUERY_ROOTS.CUSTOMER] }),
      ]),
  });
  return (
    <GenericPopup
      open
      dir="rtl"
      maxWidth="sm"
      onClose={onClose}
      closeDisabled={save.isPending}
      getActionErrorMessage={getApiErrorMessage}
      title={contact ? "עריכת איש קשר" : "איש קשר חדש"}
      guidelines={contact ? "עדכון הפרטים יחול בכל התיקים המקושרים." : ""}
      buttons={{
        primary: {
          text: "שמירה",
          isDisabled: save.isPending || validateCustomerContactDraft(draft).length > 0,
          onClick: async () => {
            const saved = await save.mutateAsync();
            onSaved?.(saved);
          },
        },
        secondary: { text: "ביטול", onClick: onClose, isDisabled: save.isPending },
      }}
      content={
        <>
          <CustomerContactEditor
            values={draft}
            onChange={setDraft}
            busy={save.isPending}
            error={null}
          />
          {candidates.length > 0 && (
            <Box role="status" sx={{ display: "grid", gap: 1 }}>
              <Box component="strong">אנשי קשר דומים במדריך</Box>
              {candidates.map(row => (
                <Button
                  key={row.id}
                  text={[row.name, row.phone ?? row.email].filter(Boolean).join(" · ")}
                  variant="neutral"
                  disabled={save.isPending}
                  onClick={() => {
                    onLocate?.(row.name);
                    if (onSelectExisting) {
                      onSelectExisting(row);
                      onClose();
                    }
                  }}
                />
              ))}
            </Box>
          )}
        </>
      }
    />
  );
}
