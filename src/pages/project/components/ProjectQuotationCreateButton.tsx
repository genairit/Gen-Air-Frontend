import Button from "../../../components/Button/Button";
import { useLocation, useNavigate } from "react-router-dom";
import { useSessionUser } from "../../../store/session.store";
import type { IApiProject } from "../../../interfaces/api.interface";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import { projectQuotationOrigin } from "../../../utilities/route.utility";
import { BUTTON_SIZES } from "../../../components/Button/constants/button.constants";
import { PROJECT_QUOTATIONS_COPY } from "../../../constants/quotation-sharing.constant";
import { buildProjectQuotationCreatePath } from "../../../constants/navigation.constant";

const ProjectQuotationCreateButton = ({
  project,
  fromOverview = false,
}: {
  project: IApiProject;
  fromOverview?: boolean;
}) => {
  const user = useSessionUser();
  const navigate = useNavigate();
  const location = useLocation();

  if (!hasPermission(user, PERMISSIONS.QUOTATIONS_CREATE)) {
    return null;
  }

  const openCreate = () =>
    navigate(buildProjectQuotationCreatePath(project.id), {
      state: projectQuotationOrigin(location, fromOverview),
    });

  return (
    <Button
      onClick={openCreate}
      size={BUTTON_SIZES.COMPACT}
      text={PROJECT_QUOTATIONS_COPY.CREATE}
    />
  );
};

export default ProjectQuotationCreateButton;
