import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import MyCasesPage from "../pages/my-cases/MyCasesPage";
import { useSessionUser } from "../store/session.store";
import { PERMISSIONS } from "../constants/permission.constant";
import { hasPermission } from "../utilities/permission.utility";
import { homeRedirectFor, firstLandingRedirectFor } from "../utilities/home-route.utility";

const LANDED_KEY = "genair.landed";

/** Reading never writes, so a double render in development decides the same way; storage failing counts as landed. */
const hasLanded = () => {
  try {
    return window.sessionStorage.getItem(LANDED_KEY) !== null;
  } catch {
    return true;
  }
};

const markLanded = () => {
  try {
    window.sessionStorage.setItem(LANDED_KEY, "1");
  } catch {
    /* nothing to remember without storage */
  }
};

/** The landing page; billing users start on the dashboard, people who cannot read tasks go to the board. */
const HomeRoute = () => {
  const user = useSessionUser();
  const first = firstLandingRedirectFor(user, hasLanded());

  useEffect(markLanded, []);

  if (first) return <Navigate replace to={first} />;

  if (!hasPermission(user, PERMISSIONS.TASKS_READ)) {
    return <Navigate replace to={homeRedirectFor(user)} />;
  }

  return <MyCasesPage />;
};

export default HomeRoute;
