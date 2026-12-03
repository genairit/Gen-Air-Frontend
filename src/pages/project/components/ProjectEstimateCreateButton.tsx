import {
  estimateOrigin,
  buildEstimateDetailPath,
} from "../../../utilities/engineering-estimate.utility";

import { useRef, type FC } from "react";
import Button from "../../../components/Button/Button";
import { useNavigate, useLocation } from "react-router-dom";
import { useSessionUser } from "../../../store/session.store";
import { useElementFocus } from "../../../hooks/element-focus.hook";
import { PERMISSIONS } from "../../../constants/permission.constant";
import InlineError from "../../../components/InlineError/InlineError";
import { hasPermission } from "../../../utilities/permission.utility";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useCreateEstimate } from "../../../hooks/engineering-estimate.hook";
import { CommandIdentityManager } from "../../../managers/command-identity.manager";
import { BUTTON_SIZES } from "../../../components/Button/constants/button.constants";

interface IProjectEstimateCreateButtonProps {
  projectId: string;
  returnTab?: "overview" | "estimates";
}

const ProjectEstimateCreateButton: FC<IProjectEstimateCreateButtonProps> = ({
  projectId,
  returnTab,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSessionUser();
  const create = useCreateEstimate();
  const active = useRef(false);
  const request = useRef<{ projectId: string; id: string } | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const canCreate =
    hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE) &&
    hasPermission(user, PERMISSIONS.PROJECTS_READ);
  useElementFocus(button, canCreate && location.state?.focusEstimateCreate === true);

  if (!canCreate) return null;
  const openDraft = (): void => {
    if (active.current) return;
    active.current = true;
    if (request.current?.projectId !== projectId) {
      request.current = { projectId, id: CommandIdentityManager.create() };
    }
    create.mutate(
      { projectId, requestId: request.current.id, name: "כתב כמויות", scope: "hvac" },
      {
        onSuccess: estimate => {
          navigate(buildEstimateDetailPath(estimate.id), {
            state: {
              editEstimate: estimate.id,
              ...estimateOrigin(location, projectId, returnTab),
            },
          });
        },
        onSettled: () => {
          active.current = false;
        },
      },
    );
  };

  return (
    <>
      <Button
        buttonRef={button}
        onClick={openDraft}
        text="יצירת כתב כמויות"
        size={BUTTON_SIZES.COMPACT}
        disabled={create.isPending}
        isLoading={create.isPending}
      />
      {create.isError && <InlineError message={getApiErrorMessage(create.error)} />}
    </>
  );
};

export default ProjectEstimateCreateButton;
