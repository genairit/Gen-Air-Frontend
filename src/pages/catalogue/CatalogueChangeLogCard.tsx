import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import Card from "../../components/Card/Card";
import CardHeader from "../../components/CardHeader/CardHeader";
import InlineError from "../../components/InlineError/InlineError";
import { describeCatalogueChange } from "../../utilities/catalogue-change.utility";
import { useCatalogueChangeLogQuery } from "../../hooks/queries/catalogue-change.query";
import { CATALOGUE_CHANGE_COPY as COPY } from "../../constants/catalogue-change.constant";

/** Who created or edited which catalogue item, newest first (the bulk price changes have their own log above). */
const CatalogueChangeLogCard: FC = () => {
  const styles = usePageStyles();
  const log = useCatalogueChangeLogQuery();

  return (
    <Card>
      <CardHeader title={COPY.TITLE} />
      {log.isError && <InlineError message={COPY.ERROR} />}
      {log.data?.length === 0 && <Box component="span">{COPY.EMPTY}</Box>}
      {log.data?.map(entry => (
        <Box key={entry.id} sx={styles.row({ gap: "12px" })}>
          <Box component="span">{new Date(entry.createdAt).toLocaleString("he-IL")}</Box>
          <Box component="span">{entry.actorName ?? ""}</Box>
          <Box component="bdi">{entry.sku}</Box>
          <Box component="span">{describeCatalogueChange(entry)}</Box>
        </Box>
      ))}
    </Card>
  );
};

export default CatalogueChangeLogCard;
