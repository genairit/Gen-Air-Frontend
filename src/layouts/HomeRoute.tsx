import { Navigate } from "react-router-dom";
import MyCasesPage from "../pages/my-cases/MyCasesPage";
import { useSessionUser } from "../store/session.store";
import { PERMISSIONS } from "../constants/permission.constant";
import { hasPermission } from "../utilities/permission.utility";
import { homeRedirectFor } from "../utilities/home-route.utility";

/** The landing page; people who cannot read tasks go to the finance dashboard (billing) or the project board. */
const HomeRoute = () => {
  const user = useSessionUser();

  if (!hasPermission(user, PERMISSIONS.TASKS_READ)) {
    return <Navigate replace to={homeRedirectFor(user)} />;
  }

  return <MyCasesPage />;
};

export default HomeRoute;
