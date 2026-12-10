import {
  useUnseenOrdersQuery,
  useMarkOrderSeenMutation,
} from "../../hooks/queries/unseen-orders.query";

import type { FC } from "react";
import { Box } from "@mui/material";
import Card from "../../components/Card/Card";
import { useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import { ICON_NAMES } from "../../constants/icon.constant";
import CardHeader from "../../components/CardHeader/CardHeader";
import { buildQuotationPath } from "../../utilities/route.utility";
import { UNSEEN_ORDERS_COPY } from "../../constants/finance.constant";
import { BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";

/** "New order" notice for the billing department (prototype showBillingAlerts): opening or acknowledging marks it seen. */
const UnseenOrdersCard: FC = () => {
  const navigate = useNavigate();
  const orders = useUnseenOrdersQuery();
  const seen = useMarkOrderSeenMutation();
  const rows = orders.data ?? [];
  if (rows.length === 0) return null;

  return (
    <Card>
      <CardHeader
        icon={ICON_NAMES.INVOICE}
        badge={String(rows.length)}
        title={UNSEEN_ORDERS_COPY.TITLE}
        subtitle={UNSEEN_ORDERS_COPY.SUBTITLE}
      />
      {rows.map(order => (
        <Box
          key={order.id}
          sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", py: 0.75 }}
        >
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Box component="b">{order.number}</Box> · {order.customerName}
            <Box component="div" sx={{ opacity: 0.7, fontSize: 13 }}>
              {[
                order.projectName,
                UNSEEN_ORDERS_COPY.ORDERED(
                  order.orderedAt?.slice(0, 10) ?? "",
                  order.orderedBy ?? "",
                ),
              ]
                .filter(Boolean)
                .join(" · ")}
            </Box>
          </Box>
          <Button
            text={UNSEEN_ORDERS_COPY.OPEN}
            variant={BUTTON_VARIANTS.SECONDARY}
            onClick={() => {
              seen.mutate(order.id);
              navigate(buildQuotationPath(order.id));
            }}
          />
          <Button
            disabled={seen.isPending}
            text={UNSEEN_ORDERS_COPY.SEEN}
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => seen.mutate(order.id)}
          />
        </Box>
      ))}
    </Card>
  );
};

export default UnseenOrdersCard;
