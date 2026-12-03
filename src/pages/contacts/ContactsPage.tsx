import {
  buildProjectPath,
  buildCustomerPath,
  buildApartmentPath,
} from "../../utilities/route.utility";

import { useState } from "react";
import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import { usePageStyles } from "../page.style";
import Button from "../../components/Button/Button";
import { ICON_NAMES } from "../../constants/icon.constant";
import { useSessionUser } from "../../store/session.store";
import DataTable from "../../components/DataTable/DataTable";
import TextField from "../../components/TextField/TextField";
import ContactDirectoryEditor from "./ContactDirectoryEditor";
import NextPage from "../../components/ScrollingList/NextPage";
import { QUERY_ROOTS } from "../../constants/query-key.constant";
import { PERMISSIONS } from "../../constants/permission.constant";
import InlineError from "../../components/InlineError/InlineError";
import { hasPermission } from "../../utilities/permission.utility";
import { SEARCH_DEBOUNCE_MS } from "../../constants/search.constant";
import { useDebouncedValue } from "../../hooks/debounced-value.hook";
import GenericPopup from "../../components/GenericPopup/GenericPopup";
import LoadingState from "../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { contactDirectoryService } from "../../services/contact-directory.service";
import type { IDirectoryContact } from "../../interfaces/customer-contact.interface";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";

const COLUMNS: IDataTableColumn<IDirectoryContact>[] = [
  {
    id: "name",
    header: "שם",
    track: "minmax(112px,1.2fr)",
    render: row => <Box component="strong">{row.name}</Box>,
  },
  { id: "role", header: "תפקיד", track: "minmax(80px,.8fr)", render: row => row.role || "—" },
  {
    id: "phone",
    header: "טלפון",
    track: "minmax(104px,.8fr)",
    render: row => <Box component="bdi">{row.phone || "—"}</Box>,
  },
  {
    id: "email",
    header: "דוא״ל",
    track: "minmax(128px,1.2fr)",
    render: row => (
      <Box component="bdi" sx={{ overflowWrap: "anywhere" }}>
        {row.email || "—"}
      </Box>
    ),
  },
  {
    id: "usage",
    header: "מופיע אצל",
    track: "minmax(106px,1fr)",
    render: row => (
      <Box sx={{ display: "grid", gap: "4px" }}>
        {row.customer && <Link to={buildCustomerPath(row.customer.id)}>{row.customer.name}</Link>}
        {row.projects.map(p => (
          <Link
            key={p.id}
            to={
              p.parentProjectId
                ? buildApartmentPath(p.parentProjectId, p.id)
                : buildProjectPath(p.id)
            }
          >
            {p.name}
          </Link>
        ))}
        {!row.customer && !row.projects.length && "—"}
      </Box>
    ),
  },
];

export default function ContactsPage() {
  const styles = usePageStyles();
  const user = useSessionUser();
  const [search, setSearch] = useState("");
  const client = useQueryClient();
  const [removing, setRemoving] = useState<IDirectoryContact | null>(null);
  const archive = useMutation({
    mutationFn: (id: string) => contactDirectoryService.archive(id),
    onSuccess: () => client.invalidateQueries({ queryKey: [QUERY_ROOTS.CONTACT_DIRECTORY] }),
  });
  const [editor, setEditor] = useState<{ contact: IDirectoryContact | null } | null>(null);
  const term = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const customers = hasPermission(user, PERMISSIONS.CUSTOMERS_READ);
  const canCreate = hasPermission(user, PERMISSIONS.PROJECTS_UPDATE);
  const canDelete = customers && hasPermission(user, PERMISSIONS.CUSTOMERS_DELETE);
  const canEdit = hasPermission(user, PERMISSIONS.CUSTOMERS_UPDATE);
  const query = useInfiniteQuery({
    queryKey: [QUERY_ROOTS.CONTACT_DIRECTORY, "page", user?.id, user?.role, customers, term],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) => contactDirectoryService.page(term, pageParam, signal),
    getNextPageParam: page => page.nextCursor,
    staleTime: 0,
  });
  const rows = query.data?.pages.flatMap(page => page.items) ?? [];
  const toolbar = (
    <Box sx={styles.stack({ gap: "8px" })}>
      <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Box sx={{ flex: "1 1 0", minWidth: 0 }}>
          <TextField
            compact
            value={search}
            onChange={setSearch}
            type={FIELD_TYPES.SEARCH}
            startIcon={ICON_NAMES.SEARCH}
            placeholder="חיפוש שם, טלפון, מייל או תפקיד"
            slotProps={{ htmlInput: { "aria-label": "חיפוש אנשי קשר" } }}
          />
        </Box>
        {canCreate && (
          <Button
            size="compact"
            text="איש קשר חדש"
            icon={ICON_NAMES.ADD}
            sx={{ flexShrink: 0 }}
            onClick={() => setEditor({ contact: null })}
          />
        )}
      </Box>
      {query.isPending && <LoadingState label="טוען אנשי קשר" />}
      {query.isError && !query.isFetchNextPageError && (
        <>
          <InlineError message={getApiErrorMessage(query.error)} />
          <Button text="ניסיון נוסף" onClick={() => void query.refetch()} />
        </>
      )}
      {query.isSuccess && !rows.length && (
        <Box role="status">{term ? "לא נמצאו אנשי קשר בחיפוש" : "אין אנשי קשר במדריך"}</Box>
      )}
    </Box>
  );
  return (
    <>
      <DataTable
        fitViewport
        rows={rows}
        padding="12px"
        minWidth={660}
        columns={COLUMNS}
        toolbar={toolbar}
        ariaLabel="אנשי קשר"
        getRowId={row => row.id}
        endAdornment={<NextPage query={query} />}
        actionTrack={canDelete && canEdit ? "90px" : "48px"}
        {...(canEdit || canDelete
          ? {
              renderRowAction: (row: IDirectoryContact) => (
                <Box sx={{ display: "flex", gap: "4px" }}>
                  {canEdit && (
                    <Button
                      size="compact"
                      variant="neutral"
                      icon={ICON_NAMES.EDIT}
                      ariaLabel={`עריכת ${row.name}`}
                      onClick={() => setEditor({ contact: row })}
                    />
                  )}
                  {canDelete && !row.projects.length && !row.customer && (
                    <Button
                      size="compact"
                      variant="neutral"
                      icon={ICON_NAMES.DELETE}
                      ariaLabel={`מחיקת ${row.name}`}
                      onClick={() => setRemoving(row)}
                    />
                  )}
                </Box>
              ),
            }
          : {})}
      />
      {removing && (
        <GenericPopup
          open
          onClose={() => setRemoving(null)}
          closeDisabled={archive.isPending}
          title={`למחוק את ${removing.name}?`}
          getActionErrorMessage={getApiErrorMessage}
          buttons={{
            primary: {
              text: "מחיקה",
              onClick: async () => {
                await archive.mutateAsync(removing.id);
              },
            },
            secondary: {
              text: "ביטול",
              onClick: () => setRemoving(null),
              isDisabled: archive.isPending,
            },
          }}
        />
      )}
      {editor && (
        <ContactDirectoryEditor
          contact={editor.contact}
          onClose={() => setEditor(null)}
          onLocate={name => {
            setSearch(name);
            setEditor(null);
          }}
        />
      )}
    </>
  );
}
