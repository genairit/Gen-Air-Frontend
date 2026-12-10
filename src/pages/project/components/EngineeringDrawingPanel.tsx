import {
  usePlanActions,
  useDrawingMutation,
  useEngineeringDrawingsQuery,
} from "../../../hooks/queries/engineering-drawing.query";

import { useState } from "react";
import { Box } from "@mui/material";
import PlanStepper from "./PlanStepper";
import PlanNowCard from "./PlanNowCard";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import EngineeringDrawingReview from "./EngineeringDrawingReview";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import SelectField from "../../../components/SelectField/SelectField";
import LoadingState from "../../../components/LoadingState/LoadingState";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import EngineeringDrawingSubmission from "./EngineeringDrawingSubmission";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import {
  PLAN_DRAWER_COPY,
  DRAWING_STATUS_LABELS,
} from "../../../constants/engineering-drawing.constant";

export default function EngineeringDrawingPanel({
  projectId,
  constraints,
}: {
  projectId: string;
  constraints?: string;
}) {
  const query = useEngineeringDrawingsQuery(projectId);
  const start = useDrawingMutation(projectId);
  const { cancel } = usePlanActions(projectId);
  const [confirmCancel, setConfirmCancel] = useState(false);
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
  const planning = latest?.status === "planning";
  const canCreate =
    canSubmit && (!latest || ["returned", "complete", "executing"].includes(latest.status));
  const showForm =
    (planning && canSubmit) || (canCreate && (openVersion === (latest?.version ?? 0) || !latest));
  const formVersion = planning ? latest.version - 1 : (latest?.version ?? 0);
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
      {active && <PlanStepper status={active.status} />}
      {active && active.id === latest.id && <PlanNowCard drawing={active} />}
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
      {canCreate && !planning && (
        <Button
          text="פתיחת תוכנית בתכנון"
          disabled={start.isPending}
          isLoading={start.isPending}
          onClick={() => start.mutate({ start: true })}
        />
      )}
      {canSubmit &&
        latest &&
        latest.status !== "executing" &&
        latest.sends.length === 0 &&
        (!selected || active.id === latest.id) && (
          <Button
            disabled={cancel.isPending}
            text={PLAN_DRAWER_COPY.CANCEL}
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => setConfirmCancel(true)}
          />
        )}
      {confirmCancel && (
        <GenericPopup
          open
          maxWidth="sm"
          closeAfterAction
          title={PLAN_DRAWER_COPY.CANCEL_TITLE}
          onClose={() => setConfirmCancel(false)}
          content={<Box component="p">{PLAN_DRAWER_COPY.CANCEL_TEXT}</Box>}
          buttons={{
            primary: {
              text: PLAN_DRAWER_COPY.CANCEL,
              onClick: async () => {
                await cancel.mutateAsync(latest.id);
              },
            },
            secondary: { text: "חזרה", onClick: () => setConfirmCancel(false) },
          }}
        />
      )}
      {cancel.isError && <InlineError message={getApiErrorMessage(cancel.error)} />}
      {start.isError && <InlineError message={getApiErrorMessage(start.error)} />}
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
          key={formVersion}
          projectId={projectId}
          version={formVersion}
          onSubmitted={() => setOpenVersion(null)}
        />
      )}
    </Card>
  );
}
