import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import { TRASH_STYLES } from "./TrashPage.style";
import Button from "../../components/Button/Button";
import { ICON_NAMES } from "../../constants/icon.constant";
import { filterTrash } from "../../utilities/trash.utility";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import EmptyState from "../../components/EmptyState/EmptyState";
import InlineError from "../../components/InlineError/InlineError";
import type { ITrashEntry } from "../../interfaces/trash.interface";
import LoadingState from "../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";
import { useTrashQuery, useRestoreTrashMutation } from "../../hooks/queries/trash.query";
import {
  TRASH_COPY,
  TRASH_KIND_LABELS,
  TRASH_TABLE_MIN_WIDTH,
} from "../../constants/trash.constant";

const TrashPage = () => {
  const styles = usePageStyles();
  const [search, setSearch] = useState("");
  const query = useTrashQuery();
  const restore = useRestoreTrashMutation();

  if (query.isPending) return <LoadingState label={TRASH_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;

  const columns: IDataTableColumn<ITrashEntry>[] = [
    {
      id: "kind",
      track: "minmax(100px, 0.8fr)",
      header: TRASH_COPY.KIND,
      render: entry => TRASH_KIND_LABELS[entry.kind],
    },
    {
      id: "title",
      track: "minmax(200px, 2fr)",
      header: TRASH_COPY.TITLE,
      render: entry => entry.title,
    },
    {
      id: "deleted",
      track: "minmax(110px, 1fr)",
      header: TRASH_COPY.DELETED,
      render: entry => (
        <Box component="span" sx={TRASH_STYLES.muted}>
          {new Date(entry.deletedAt).toLocaleDateString("he-IL")}
        </Box>
      ),
    },
    {
      id: "restore",
      track: "minmax(100px, 0.8fr)",
      header: "",
      render: entry => (
        <Button
          size="compact"
          text={TRASH_COPY.RESTORE}
          disabled={restore.isPending}
          onClick={() => restore.mutate({ kind: entry.kind, id: entry.id })}
        />
      ),
    },
  ];

  if (query.data.length === 0) {
    return (
      <EmptyState
        icon={ICON_NAMES.DELETE}
        title={TRASH_COPY.EMPTY_TITLE}
        description={TRASH_COPY.EMPTY_DESCRIPTION}
      />
    );
  }

  const rows = filterTrash(query.data, search);
  const toolbar = (
    <Box sx={styles.stack({ gap: "12px" })}>
      <Box sx={TRASH_STYLES.search}>
        <TextField
          compact
          value={search}
          onChange={setSearch}
          type={FIELD_TYPES.SEARCH}
          startIcon={ICON_NAMES.SEARCH}
          placeholder={TRASH_COPY.SEARCH_PLACEHOLDER}
        />
      </Box>
      {restore.isError && <InlineError message={getApiErrorMessage(restore.error)} />}
    </Box>
  );

  return (
    <DataTable
      fitViewport
      rows={rows}
      columns={columns}
      toolbar={toolbar}
      minWidth={TRASH_TABLE_MIN_WIDTH}
      getRowId={entry => `${entry.kind}:${entry.id}`}
      footer={
        <Box component="span" sx={styles.caption}>
          {rows.length === 0 ? TRASH_COPY.NO_MATCH : `${rows.length} פריטים`}
        </Box>
      }
    />
  );
};

export default TrashPage;
