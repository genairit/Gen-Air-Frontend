import { Box } from "@mui/material";
import { useState, type FC } from "react";
import TextField from "../../components/TextField/TextField";
import { QUERY_ROOTS } from "../../constants/query-key.constant";
import SelectField from "../../components/SelectField/SelectField";
import { useDebouncedValue } from "../../hooks/debounced-value.hook";
import { SEARCH_DEBOUNCE_MS } from "../../constants/search.constant";
import GenericPopup from "../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { contactMergeLabel } from "../../utilities/contact-merge.utility";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contactDirectoryService } from "../../services/contact-directory.service";
import { CONTACT_MERGE_COPY as COPY } from "../../constants/contact-merge.constant";
import type { IDirectoryContact } from "../../interfaces/customer-contact.interface";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";

interface IContactMergeDialogProps {
  onClose: () => void;
  duplicate: IDirectoryContact;
}

const acceptAny = () => ({ isValid: true, errorText: "" });

/** Folds the chosen duplicate into another contact: its project links and details move to the kept one. */
const ContactMergeDialog: FC<IContactMergeDialogProps> = ({ duplicate, onClose }) => {
  const client = useQueryClient();
  const [search, setSearch] = useState(duplicate.name);
  const [keepId, setKeepId] = useState("");
  const term = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const matches = useQuery({
    queryKey: [QUERY_ROOTS.CONTACT_DIRECTORY, "merge-search", term],
    queryFn: ({ signal }) => contactDirectoryService.search(term, signal),
  });
  const merge = useMutation({
    mutationFn: (keep: string) => contactDirectoryService.merge(duplicate.id, keep),
    onSuccess: () => client.invalidateQueries({ queryKey: [QUERY_ROOTS.CONTACT_DIRECTORY] }),
  });
  const items = (matches.data ?? [])
    .filter(contact => contact.id !== duplicate.id)
    .map(contact => ({ value: contact.id, label: contactMergeLabel(contact) }));

  return (
    <GenericPopup
      open
      closeAfterAction
      onClose={onClose}
      closeDisabled={merge.isPending}
      title={COPY.TITLE(duplicate.name)}
      getActionErrorMessage={getApiErrorMessage}
      buttons={{
        primary: {
          text: COPY.ACTION,
          isDisabled: keepId === "" || merge.isPending,
          onClick: async () => {
            await merge.mutateAsync(keepId);
          },
        },
        secondary: { text: COPY.CANCEL, onClick: onClose, isDisabled: merge.isPending },
      }}
      content={
        <Box sx={{ display: "grid", gap: 1.5 }}>
          <Box component="span">{COPY.HINT}</Box>
          <TextField
            compact
            value={search}
            onChange={setSearch}
            title={COPY.SEARCH}
            validator={acceptAny}
            type={FIELD_TYPES.SEARCH}
          />
          <SelectField
            value={keepId}
            items={items}
            title={COPY.KEEP}
            ariaLabel={COPY.KEEP}
            onChange={event => setKeepId(event.target.value)}
          />
        </Box>
      }
    />
  );
};

export default ContactMergeDialog;
