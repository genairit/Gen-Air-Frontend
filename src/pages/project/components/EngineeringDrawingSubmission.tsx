import {
  useDrawingOrders,
  useDrawingMutation,
} from "../../../hooks/queries/engineering-drawing.query";

import { useState } from "react";
import DriveFolderPicker from "./DriveFolderPicker";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import { PERMISSIONS } from "../../../constants/permission.constant";
import InlineError from "../../../components/InlineError/InlineError";
import SelectField from "../../../components/SelectField/SelectField";
import { hasPermission } from "../../../utilities/permission.utility";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useProjectDriveQuery } from "../../../hooks/queries/project.query";
import { ROOT_DRIVE_LOCATION } from "../../../constants/drive-file.constant";

export default function EngineeringDrawingSubmission({
  projectId,
  version,
  orderId,
}: {
  projectId: string;
  version: number;
  orderId: string | null;
}) {
  const [path, setPath] = useState([ROOT_DRIVE_LOCATION]);
  const [fileId, setFileId] = useState("");
  const [quotationId, setQuotationId] = useState(orderId ?? "");
  const files = useProjectDriveQuery(projectId, path.at(-1)?.folderId ?? null);
  const canReadOrders = hasPermission(useSessionUser(), PERMISSIONS.QUOTATIONS_READ);
  const orders = useDrawingOrders(projectId, canReadOrders);
  const save = useDrawingMutation(projectId);
  const choices = (files.data?.files ?? [])
    .filter(f => /\.pdf$/i.test(f.name))
    .map(f => ({ value: f.id, label: f.name }));
  return (
    <>
      <DriveFolderPicker
        path={path}
        projectId={projectId}
        disabled={save.isPending}
        onChange={next => {
          setFileId("");
          setPath(next);
        }}
      />
      <SelectField
        value={fileId}
        title="תוכנית PDF מדרייב"
        disabled={save.isPending}
        ariaLabel="תוכנית PDF מדרייב"
        onChange={e => setFileId(e.target.value)}
        items={[
          { value: "", label: choices.length ? "בחרו קובץ" : "אין קובצי PDF בתיקייה" },
          ...choices,
        ]}
      />
      {canReadOrders && (
        <SelectField
          value={quotationId}
          title="הזמנה מקושרת"
          ariaLabel="הזמנה מקושרת"
          disabled={orders.isPending || save.isPending}
          onChange={e => setQuotationId(e.target.value)}
          items={[
            { value: "", label: "תכנון ללא הזמנה" },
            ...(orders.data ?? []).map(o => ({ value: o.id, label: o.number })),
          ]}
        />
      )}
      {orders.isError && <InlineError message={getApiErrorMessage(orders.error)} />}
      {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
      <Button
        isLoading={save.isPending}
        text="הגשת תוכנית לאישור מנהל"
        disabled={!fileId || save.isPending}
        onClick={() =>
          save.mutate({
            submission: {
              driveFileId: fileId,
              previousVersion: version,
              ...(quotationId && canReadOrders ? { quotationId } : {}),
            },
          })
        }
      />
    </>
  );
}
