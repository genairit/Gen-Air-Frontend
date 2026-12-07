import { Box } from "@mui/material";
import type { FC, ReactNode } from "react";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";

interface IBillingItemCardProps {
  meta: string;
  title: ReactNode;
  badge?: ReactNode;
  actions: ReactNode;
  children?: ReactNode;
}

const BillingItemCard: FC<IBillingItemCardProps> = ({ title, badge, meta, actions, children }) => {
  const styles = usePageStyles();

  return (
    <Card gap="10px" padding="12px 14px">
      <Box sx={styles.spacedRow}>
        <Box component="b" sx={styles.wrappingText}>
          {title}
        </Box>
        {badge}
      </Box>
      {children}
      {meta && (
        <Box component="span" sx={[styles.caption, styles.wrappingText]}>
          {meta}
        </Box>
      )}
      <Box sx={styles.endRow}>{actions}</Box>
    </Card>
  );
};

export default BillingItemCard;
