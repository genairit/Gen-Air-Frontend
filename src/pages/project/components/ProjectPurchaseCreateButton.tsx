import type { FC } from "react";
import { Box } from "@mui/material";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useNavigate, generatePath } from "react-router-dom";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import { ROUTE_PATHS } from "../../../constants/routes.constant";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import { PROJECT_PURCHASE_COPY } from "../../../constants/project-purchase.constant";
import { BUTTON_SIZES } from "../../../components/Button/constants/button.constants";
import { useProjectBoqDocumentsQuery } from "../../../hooks/queries/project-boq.query";
import { useCreatePurchaseBillMutation } from "../../../hooks/mutations/project-boq.mutation";

interface IProjectPurchaseCreateButtonProps {
  projectId: string;
}

const ProjectPurchaseCreateButton: FC<IProjectPurchaseCreateButtonProps> = ({ projectId }) => {
  const navigate = useNavigate();
  const user = useSessionUser();
  const documents = useProjectBoqDocumentsQuery(projectId);
  const create = useCreatePurchaseBillMutation(projectId);
  const canCreate = hasPermission(user, PERMISSIONS.PROJECT_BOQ_MANAGE);
  const hasBill = (documents.data?.length ?? 0) > 0;

  if (!canCreate || !documents.isSuccess || hasBill) {
    return null;
  }

  const createAndOpen = (): void =>
    create.mutate(undefined, {
      onSuccess: () => navigate(generatePath(ROUTE_PATHS.PROJECT_BOQ, { projectId })),
    });

  return (
    <Box sx={{ display: "grid", gap: "4px", justifyItems: "end" }}>
      <Button
        onClick={createAndOpen}
        size={BUTTON_SIZES.COMPACT}
        isLoading={create.isPending}
        disabled={create.isPending}
        text={create.isPending ? PROJECT_PURCHASE_COPY.CREATING : PROJECT_PURCHASE_COPY.CREATE}
      />
      {create.isError && <InlineError message={getApiErrorMessage(create.error)} />}
    </Box>
  );
};

export default ProjectPurchaseCreateButton;
