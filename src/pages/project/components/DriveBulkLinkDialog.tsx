import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../page.style";
import CheckBox from "../../../components/CheckBox/CheckBox";
import InlineError from "../../../components/InlineError/InlineError";
import SelectField from "../../../components/SelectField/SelectField";
import LoadingState from "../../../components/LoadingState/LoadingState";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { DRIVE_CHECK_COPY } from "../../../constants/drive-check.constant";
import type { IDriveLinkRow } from "../../../interfaces/drive-check.interface";
import {
  useBulkDriveLinkMutation,
  useDriveLinkProposalQuery,
} from "../../../hooks/queries/drive-check.query";

interface IDriveBulkLinkDialogProps {
  onClose: () => void;
}

const NONE = "";

/** Prototype "bulk link": rank existing company folders for the projects that have none; the user confirms. */
const DriveBulkLinkDialog: FC<IDriveBulkLinkDialogProps> = ({ onClose }) => {
  const styles = usePageStyles();
  const query = useDriveLinkProposalQuery(true);
  const mutation = useBulkDriveLinkMutation();
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [unchecked, setUnchecked] = useState<ReadonlySet<string>>(new Set());
  const [message, setMessage] = useState("");
  const rows = query.data?.rows ?? [];
  const folderOf = (row: IDriveLinkRow) =>
    picked[row.projectId] ?? row.best?.id ?? row.candidates[0]?.id ?? NONE;
  const isChosen = (row: IDriveLinkRow) =>
    !unchecked.has(row.projectId) &&
    (row.projectId in picked ? picked[row.projectId] !== NONE : Boolean(row.best));
  const chosen = rows.filter(row => isChosen(row) && folderOf(row) !== NONE);

  const save = async () => {
    const result = await mutation.mutateAsync(
      chosen.map(row => ({ projectId: row.projectId, folderId: folderOf(row) })),
    );
    setMessage(DRIVE_CHECK_COPY.BULK_DONE(result.linked, result.failed.length));
    setUnchecked(current => new Set([...current, ...chosen.map(row => row.projectId)]));
  };

  const toggle = (row: IDriveLinkRow, on: boolean) =>
    on
      ? (setUnchecked(current => new Set([...current].filter(id => id !== row.projectId))),
        setPicked(current => ({ ...current, [row.projectId]: folderOf(row) })))
      : setUnchecked(current => new Set(current).add(row.projectId));

  let content = <LoadingState label={DRIVE_CHECK_COPY.BULK_LOADING} />;
  if (query.isError) {
    content = <InlineError message={getApiErrorMessage(query.error)} />;
  } else if (query.isSuccess && rows.length === 0) {
    content = <Box sx={styles.caption}>{DRIVE_CHECK_COPY.BULK_NONE}</Box>;
  } else if (query.isSuccess) {
    content = (
      <Box sx={styles.stack({ gap: "10px" })}>
        <Box sx={styles.caption}>
          {DRIVE_CHECK_COPY.BULK_INFO(query.data.folderCount, rows.filter(row => row.best).length)}
        </Box>
        {rows.map(row => (
          <Box key={row.projectId} sx={styles.row({ gap: "12px" })}>
            <CheckBox
              text=""
              value={isChosen(row)}
              ariaLabel={row.projectName}
              onChange={on => toggle(row, on)}
            />
            <Box sx={{ flex: "1 1 160px" }}>
              <Box component="b">{row.projectName}</Box>
              {row.customerName && <Box sx={styles.caption}>{row.customerName}</Box>}
            </Box>
            <Box sx={{ flex: "2 1 260px" }}>
              <SelectField
                value={folderOf(row)}
                title={DRIVE_CHECK_COPY.BULK_FOLDER}
                ariaLabel={`${DRIVE_CHECK_COPY.BULK_FOLDER} – ${row.projectName}`}
                items={[
                  { value: NONE, label: DRIVE_CHECK_COPY.BULK_NO_MATCH },
                  ...row.candidates.map(item => ({ value: item.id, label: item.name })),
                ]}
                onChange={event => {
                  setPicked(current => ({ ...current, [row.projectId]: event.target.value }));
                  setUnchecked(current => new Set([...current].filter(id => id !== row.projectId)));
                }}
              />
            </Box>
          </Box>
        ))}
        {message && <Box sx={styles.caption}>{message}</Box>}
        {mutation.isError && <InlineError message={getApiErrorMessage(mutation.error)} />}
      </Box>
    );
  }

  return (
    <GenericPopup
      open
      onClose={onClose}
      content={content}
      title={DRIVE_CHECK_COPY.BULK_TITLE}
      buttons={{
        primary: {
          text: DRIVE_CHECK_COPY.BULK_SAVE,
          isDisabled: chosen.length === 0 || mutation.isPending,
          onClick: save,
        },
        secondary: { text: DRIVE_CHECK_COPY.BULK_CLOSE, onClick: onClose },
      }}
    />
  );
};

export default DriveBulkLinkDialog;
