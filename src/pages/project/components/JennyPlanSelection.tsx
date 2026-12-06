import {
  useUploadProjectFilesMutation,
  useStartArchitectDraftMutation,
} from "../../../hooks/mutations/project.mutation";

import { useState } from "react";
import { Box } from "@mui/material";
import DriveFolderDialog from "./DriveFolderDialog";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import DropZone from "../../../components/DropZone/DropZone";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useProjectDriveQuery } from "../../../hooks/queries/project.query";
import type { IDriveFolderLocation } from "../../../interfaces/drive-file.interface";
import { DRIVE_FILE_COPY, ROOT_DRIVE_LOCATION } from "../../../constants/drive-file.constant";

const MAX_PLANS = 20;
const PLAN_TYPES = ["application/pdf", "image/png", "image/jpeg"];

export default function JennyPlanSelection({ projectId }: { projectId: string }) {
  const [path, setPath] = useState<IDriveFolderLocation[]>([ROOT_DRIVE_LOCATION]);
  const [choosing, setChoosing] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const location = path.at(-1) ?? ROOT_DRIVE_LOCATION;
  const contents = useProjectDriveQuery(projectId, location.folderId);
  const upload = useUploadProjectFilesMutation();
  const generate = useStartArchitectDraftMutation();
  const files = (contents.data?.files ?? []).filter(
    file => !file.isFolder && PLAN_TYPES.includes(file.mimeType),
  );
  const ids = files.filter(file => selected.includes(file.id)).map(file => file.id);
  const busy = upload.isPending || generate.isPending;
  const ready = contents.isSuccess && !busy;
  const addPlans = (plans: File[]) => {
    if (!ready || plans.length === 0) return;
    generate.reset();
    setError("");
    if (plans.some(file => !/\.(pdf|png|jpe?g)$/i.test(file.name))) {
      setError("ניתן לצרף תוכניות בפורמט PDF, PNG או JPEG בלבד.");
      return;
    }
    if (plans.length + ids.length > MAX_PLANS) {
      setError(`אפשר לבחור עד ${MAX_PLANS} תוכניות בכל בקשה.`);
      return;
    }
    upload.mutate(
      { projectId, folderId: location.folderId, files: plans },
      {
        onSuccess: items =>
          setSelected(existing => [...new Set([...existing, ...items.map(file => file.id)])]),
      },
    );
  };
  const start = () => {
    if (!ready || !contents.data?.folderId || ids.length === 0) return;
    generate.mutate(
      { projectId, input: { folderId: contents.data.folderId, fileIds: ids } },
      {
        onSuccess: () => setSelected([]),
      },
    );
  };

  return (
    <Box component="section" aria-label="בחירת תוכניות" sx={{ display: "grid", gap: 1, mb: 2 }}>
      <Box component="p" sx={{ m: 0 }}>
        בחרו תוכניות מהתיק או גררו מספר קבצים יחד. לאחר הבחירה לחצו על יצירה כדי שג׳ני תכין כתב
        כמויות והצעת מחיר.
      </Box>
      <Button
        size="compact"
        disabled={busy}
        variant="neutral"
        onClick={() => setChoosing(true)}
        text={DRIVE_FILE_COPY.CHOOSE_FOLDER}
      />
      <Box>{path.map(folder => folder.name).join(" / ")}</Box>
      {choosing && (
        <DriveFolderDialog
          error={null}
          initialPath={path}
          projectId={projectId}
          onClose={() => setChoosing(false)}
          title={DRIVE_FILE_COPY.CHOOSE_FOLDER}
          confirmLabel={DRIVE_FILE_COPY.SELECT_FOLDER}
          onConfirm={next => {
            setPath(next);
            setSelected([]);
            setError("");
            upload.reset();
            generate.reset();
            setChoosing(false);
          }}
        />
      )}
      {contents.isPending && <LoadingState label={DRIVE_FILE_COPY.LOADING} />}
      {contents.isError && <InlineError message={getApiErrorMessage(contents.error)} />}
      {files.map(file => (
        <CheckBox
          key={file.id}
          text={file.name}
          value={ids.includes(file.id)}
          disabled={busy || (!ids.includes(file.id) && ids.length >= MAX_PLANS)}
          onChange={checked => {
            generate.reset();
            setError("");
            setSelected(current =>
              checked ? [...current, file.id] : current.filter(id => id !== file.id),
            );
          }}
        />
      ))}
      <DropZone
        compact
        multiple
        disabled={!ready}
        buttonLabel="בחירת קבצים"
        title="גרירת תוכניות לכאן"
        onFilesSelected={addPlans}
        accept={PLAN_TYPES.join(",")}
        description="PDF, PNG או JPEG · הקבצים יישמרו בתיקייה שנבחרה."
      />
      {upload.isPending && <LoadingState label="מעלה תוכניות…" />}
      {error && <InlineError message={error} />}
      {upload.isError && <InlineError message={getApiErrorMessage(upload.error)} />}
      <Button
        size="compact"
        onClick={start}
        isLoading={generate.isPending}
        text="יצירת כתב כמויות והצעת מחיר"
        disabled={!ready || ids.length === 0}
      />
      {generate.isError && <InlineError message={getApiErrorMessage(generate.error)} />}
      {generate.isSuccess && (
        <Box role="status">הבקשה התקבלה. ניתן לעקוב כאן אחר קריאת התוכניות.</Box>
      )}
    </Box>
  );
}
