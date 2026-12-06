import { useState } from "react";
import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import EngineeringDrawingReview from "./EngineeringDrawingReview";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import SelectField from "../../../components/SelectField/SelectField";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import EngineeringDrawingSubmission from "./EngineeringDrawingSubmission";
import { DRAWING_STATUS_LABELS } from "../../../constants/engineering-drawing.constant";
import { useEngineeringDrawingsQuery } from "../../../hooks/queries/engineering-drawing.query";

export default function EngineeringDrawingPanel({
  projectId,
  constraints,
}: {
  projectId: string;
  constraints?: string;
}) {
  const query = useEngineeringDrawingsQuery(projectId);
  const [selected, setSelected] = useState("");
  const [openVersion, setOpenVersion] = useState<number | null>(null);
  const canSubmit = hasPermission(useSessionUser(), PERMISSIONS.EXECUTION_PLANS_SUBMIT);
  if (query.isPending) return <LoadingState label="טוען תוכניות הנדסיות…" />;
  if (query.isError)
    return (
      <>
        <InlineError message={getApiErrorMessage(query.error)} />
        <Button
          text="ניסיון נוסף"
          onClick={() => {
            void query.refetch();
          }}
        />
      </>
    );
  const latest = query.data[0];
  const active = query.data.find(row => row.id === selected) ?? latest;
  const canCreate = canSubmit && (!latest || ["returned", "complete"].includes(latest.status));
  const showForm = canCreate && (openVersion === (latest?.version ?? 0) || !latest);
  return (
    <Card ariaLabel="תוכניות הנדסיות">
      {query.data.length > 1 && (
        <SelectField
          value={active.id}
          title="גרסת תוכנית"
          ariaLabel="גרסת תוכנית"
          onChange={e => setSelected(e.target.value)}
          items={query.data.map(row => ({
            value: row.id,
            label: `גרסה ${row.version} · ${DRAWING_STATUS_LABELS[row.status]}`,
          }))}
        />
      )}
      {active ? (
        <EngineeringDrawingReview
          key={active.id}
          drawing={active}
          projectId={projectId}
          constraints={constraints}
          isLatest={active.id === latest.id}
        />
      ) : (
        <Box component="strong">טרם הוגשה תוכנית לבדיקה</Box>
      )}
      {canCreate && latest && (
        <Button
          text={showForm ? "סגירת טופס הגשה" : "הגשת גרסה חדשה"}
          onClick={() => {
            setOpenVersion(showForm ? null : latest.version);
            setSelected("");
          }}
        />
      )}
      {showForm && (
        <EngineeringDrawingSubmission
          projectId={projectId}
          key={latest?.version ?? 0}
          version={latest?.version ?? 0}
          onSubmitted={() => setOpenVersion(null)}
        />
      )}
    </Card>
  );
}
