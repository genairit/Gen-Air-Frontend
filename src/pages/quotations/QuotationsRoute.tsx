import QuotationsPage from "./QuotationsPage";
import { useSearchParams } from "react-router-dom";
import RequireFeature from "../../layouts/RequireFeature";
import LegacyQuotationsRedirect from "./LegacyQuotationsRedirect";
import { PERMISSIONS } from "../../constants/permission.constant";

/** The quotes list; old `?cloneFrom=` links still go to the clone page. */
const QuotationsRoute = () => {
  const [params] = useSearchParams();

  if (params.get("cloneFrom")) return <LegacyQuotationsRedirect />;

  return (
    <RequireFeature permission={PERMISSIONS.QUOTATIONS_READ}>
      <QuotationsPage />
    </RequireFeature>
  );
};

export default QuotationsRoute;
