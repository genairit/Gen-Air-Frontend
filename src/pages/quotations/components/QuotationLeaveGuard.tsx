import type { FC } from "react";
import { useEffect, useState } from "react";
import type { Blocker } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { followUpService } from "../../../services/follow-up.service";
import InlineError from "../../../components/InlineError/InlineError";
import { quotationService } from "../../../services/quotation.service";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { QUOTATION_LEAVE_COPY, QUOTATION_QUERY_KEY } from "../../../constants/quotation.constant";

interface Props {
  id: string;
  /** The draft has no lines: it was opened by mistake and is removed on the way out (prototype hashchange guard). */
  empty: boolean;
  version: number;
  blocker: Blocker;
  onSubmitForReview: () => Promise<boolean>;
}

/** A draft must end with a status (prototype leave-draft guard): leave it for later, send it for approval, or stay. */
const QuotationLeaveGuard: FC<Props> = ({ blocker, id, version, empty, onSubmitForReview }) => {
  const cache = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const blocked = blocker.state === "blocked";

  useEffect(() => {
    if (!blocked || !empty) return;
    quotationService
      .delete({ id, version })
      .then(() => cache.invalidateQueries({ queryKey: QUOTATION_QUERY_KEY }))
      .catch(() => undefined)
      .finally(() => blocker.proceed());
  }, [blocked, empty, id, version, cache, blocker]);

  if (!blocked || empty) return null;

  const keepDraft = async (): Promise<void> => {
    try {
      await followUpService.remindLater(id);
      blocker.proceed();
    } catch (failure) {
      setError(getApiErrorMessage(failure));
    }
  };
  const submit = async (): Promise<void> => {
    if (await onSubmitForReview()) blocker.proceed();
  };

  return (
    <GenericPopup
      open
      onClose={() => blocker.reset()}
      title={QUOTATION_LEAVE_COPY.TITLE}
      guidelines={QUOTATION_LEAVE_COPY.TEXT}
      content={error ? <InlineError message={error} /> : undefined}
      buttons={{
        primary: { text: QUOTATION_LEAVE_COPY.KEEP, onClick: keepDraft },
        secondary: { text: QUOTATION_LEAVE_COPY.SUBMIT, onClick: submit },
      }}
    />
  );
};

export default QuotationLeaveGuard;
