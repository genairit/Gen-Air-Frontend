import { Navigate } from "react-router-dom";
import MyCasesPage from "../pages/my-cases/MyCasesPage";
import { useSessionUser } from "../store/session.store";
import { ROUTE_PATHS } from "../constants/routes.constant";
import { PERMISSIONS } from "../constants/permission.constant";
import { hasPermission } from "../utilities/permission.utility";

/** The landing page; people who cannot read tasks go to the project board instead. */
const HomeRoute = () => {
  const user = useSessionUser();

  if (!hasPermission(user, PERMISSIONS.TASKS_READ)) {
    return <Navigate replace to={ROUTE_PATHS.BOARD} />;
  }

  return <MyCasesPage />;
};

export default HomeRoute;
