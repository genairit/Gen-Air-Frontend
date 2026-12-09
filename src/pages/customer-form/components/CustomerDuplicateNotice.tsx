import type { FC } from "react";
import { Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { buildCustomerPath } from "../../../utilities/route.utility";
import NoticeBanner from "../../../components/NoticeBanner/NoticeBanner";
import type { ICustomerDuplicate } from "../../../interfaces/customer.interface";
import { CUSTOMER_DUPLICATE_COPY } from "../../../constants/customer-form.constant";
import { NOTICE_VARIANTS } from "../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

interface ICustomerDuplicateNoticeProps {
  duplicates: ICustomerDuplicate[];
}

/** Advisory only: shares details with an existing customer, which can be legitimate. */
const CustomerDuplicateNotice: FC<ICustomerDuplicateNoticeProps> = ({ duplicates }) => {
  if (duplicates.length === 0) return null;

  return (
    <NoticeBanner
      variant={NOTICE_VARIANTS.warning}
      title={CUSTOMER_DUPLICATE_COPY.TITLE}
      lines={[CUSTOMER_DUPLICATE_COPY.HINT]}
      actions={duplicates.map(duplicate => (
        <Link
          key={duplicate.id}
          underline="hover"
          component={RouterLink}
          to={buildCustomerPath(duplicate.id)}
        >
          {`${duplicate.name} · ${duplicate.reasons
            .map(reason => CUSTOMER_DUPLICATE_COPY.REASONS[reason])
            .join(", ")}`}
        </Link>
      ))}
    />
  );
};

export default CustomerDuplicateNotice;
