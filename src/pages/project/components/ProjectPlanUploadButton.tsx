import { useState } from "react";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import EngineeringDrawingSubmission from "./EngineeringDrawingSubmission";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { PROJECT_PLANS_COPY } from "../../../constants/project-plans.constant";
import { BUTTON_SIZES } from "../../../components/Button/constants/button.constants";
import { useEngineeringDrawingsQuery } from "../../../hooks/queries/engineering-drawing.query";

const ProjectPlanUploadButton = ({ projectId }: { projectId: string }) => {
  const canSubmit = hasPermission(useSessionUser(), PERMISSIONS.EXECUTION_PLANS_SUBMIT);
  const query = useEngineeringDrawingsQuery(projectId, canSubmit);
  const [open, setOpen] = useState(false);
  if (!canSubmit) return null;
  const latest = query.data?.[0];
  const blocked = Boolean(latest) && !["returned", "complete"].includes(latest?.status ?? "");
  const close = () => setOpen(false);

  return (
    <>
      <Button
        size={BUTTON_SIZES.COMPACT}
        text={PROJECT_PLANS_COPY.UPLOAD}
        disabled={!query.isSuccess || blocked}
        ariaLabel={blocked ? PROJECT_PLANS_COPY.UPLOAD_BLOCKED : PROJECT_PLANS_COPY.UPLOAD}
        onClick={() => setOpen(true)}
      />
      {open && (
        <GenericPopup
          open
          onClose={close}
          title={PROJECT_PLANS_COPY.UPLOAD_TITLE}
          buttons={{ primary: { text: PROJECT_PLANS_COPY.CANCEL, onClick: close } }}
          content={
            <Card ariaLabel={PROJECT_PLANS_COPY.UPLOAD_TITLE}>
              <EngineeringDrawingSubmission
                projectId={projectId}
                version={latest?.version ?? 0}
                onSubmitted={close}
              />
            </Card>
          }
        />
      )}
    </>
  );
};
export default ProjectPlanUploadButton;
