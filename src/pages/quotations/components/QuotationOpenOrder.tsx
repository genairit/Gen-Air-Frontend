import {
  QUOTATION_QUERY_KEY,
  QUOTATION_DETAIL_KEY,
  QUOTATION_ORDER_COPY,
} from "../../../constants/quotation.constant";

import type { FC } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import Button from "../../../components/Button/Button";
import InlineError from "../../../components/InlineError/InlineError";
import { buildQuotationPath } from "../../../utilities/route.utility";
import { quotationService } from "../../../services/quotation.service";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";

interface Props {
  id: string;
  number: string;
  version: number;
  blocked: boolean;
  /** Opens the confirmation at once (coming from the follow-up card). */
  autoOpen?: boolean;
}

/** "Open an order" on an approved quote (prototype qOrder): confirm, create the order, go to it. */
const QuotationOpenOrder: FC<Props> = ({ id, number, version, blocked, autoOpen = false }) => {
  const [open, setOpen] = useState(autoOpen && !blocked);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cache = useQueryClient();
  const navigate = useNavigate();

  const confirm = async (): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      const order = await quotationService.openOrder({ id, version });
      cache.setQueryData(QUOTATION_DETAIL_KEY(order.id), order);
      await cache.invalidateQueries({ queryKey: QUOTATION_QUERY_KEY });
      cache.removeQueries({ queryKey: QUOTATION_DETAIL_KEY(id) });
      setOpen(false);
      navigate(buildQuotationPath(order.id));
    } catch (failure) {
      setError(getApiErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button
        disabled={blocked}
        onClick={() => setOpen(true)}
        variant={BUTTON_VARIANTS.PRIMARY}
        text={QUOTATION_ORDER_COPY.BUTTON}
      />
      {open && (
        <GenericPopup
          open
          onClose={() => setOpen(false)}
          title={QUOTATION_ORDER_COPY.TITLE}
          guidelines={QUOTATION_ORDER_COPY.TEXT(number)}
          content={error ? <InlineError message={error} /> : undefined}
          buttons={{
            primary: {
              text: busy ? QUOTATION_ORDER_COPY.BUSY : QUOTATION_ORDER_COPY.CONFIRM,
              onClick: confirm,
            },
            secondary: { text: QUOTATION_ORDER_COPY.CANCEL, onClick: () => setOpen(false) },
          }}
        />
      )}
    </>
  );
};

export default QuotationOpenOrder;
