import type { FC } from "react";
import InlineError from "../../../../components/InlineError/InlineError";
import LoadingState from "../../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";

interface IBillingQueryStateProps {
  isPending: boolean;
  error: Error | null;
}

const BillingQueryState: FC<IBillingQueryStateProps> = ({ isPending, error }) => {
  if (isPending) {
    return <LoadingState label={PROJECT_BILLING_COPY.LOADING} />;
  }

  return error ? <InlineError message={getApiErrorMessage(error)} /> : null;
};

export default BillingQueryState;
