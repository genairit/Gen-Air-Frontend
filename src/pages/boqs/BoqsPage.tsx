import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import Chip from "../../components/Chip/Chip";
import { useNavigate } from "react-router-dom";
import { BOQS_STYLES } from "./BoqsPage.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import { filterBoqs } from "../../utilities/boq-list.utility";
import InlineError from "../../components/InlineError/InlineError";
import { useScrollReached } from "../../hooks/scroll-reached.hook";
import LoadingState from "../../components/LoadingState/LoadingState";
import { formatMoney } from "../../utilities/project-billing.utility";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { useAllEstimatesQuery } from "../../hooks/engineering-estimate.hook";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { buildEstimateDetailPath } from "../../utilities/engineering-estimate.utility";
import { ESTIMATE_STATUS_LABELS } from "../../constants/engineering-estimate.constant";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";
import type { IEstimateListItem } from "../../interfaces/engineering-estimate.interface";
import { BOQ_LIST_COPY, BOQ_LIST_TABLE_MIN_WIDTH } from "../../constants/boq-list.constant";

const COLUMNS: IDataTableColumn<IEstimateListItem>[] = [
  {
    id: "title",
    track: "minmax(200px, 2fr)",
    header: BOQ_LIST_COPY.TITLE,
    render: item => <Box component="b">{item.name || BOQ_LIST_COPY.TITLE}</Box>,
  },
  {
    id: "project",
    track: "minmax(160px, 1.5fr)",
    header: BOQ_LIST_COPY.PROJECT,
    render: item => item.projectName ?? BOQ_LIST_COPY.NO_PROJECT,
  },
  {
    id: "status",
    track: "minmax(110px, 0.9fr)",
    header: BOQ_LIST_COPY.STATUS,
    render: item => <Chip label={ESTIMATE_STATUS_LABELS[item.status]} />,
  },
  {
    id: "subtotal",
    track: "minmax(120px, 1fr)",
    header: BOQ_LIST_COPY.SUBTOTAL,
    render: item => (item.subtotal ? formatMoney(item.subtotal) : ""),
  },
  {
    id: "owner",
    track: "minmax(110px, 0.9fr)",
    header: BOQ_LIST_COPY.OWNER,
    render: item => item.createdByName ?? "",
  },
  {
    id: "updated",
    track: "minmax(100px, 0.8fr)",
    header: BOQ_LIST_COPY.UPDATED,
    render: item => (
      <Box component="span" sx={BOQS_STYLES.muted}>
        {new Date(item.updatedAt).toLocaleDateString("he-IL")}
      </Box>
    ),
  },
];

const BoqsPage = () => {
  const styles = usePageStyles();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const query = useAllEstimatesQuery();
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const nextRef = useScrollReached({
    isEnabled: Boolean(hasNextPage) && !isFetchingNextPage,
    onReach: () => void fetchNextPage(),
  });

  if (query.isPending) return <LoadingState label={BOQ_LIST_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;

  const loaded = query.data.pages.flatMap(page => page.items);
  const rows = filterBoqs(loaded, search);
  const toolbar = (
    <Box sx={styles.spacedRow}>
      <Box sx={BOQS_STYLES.search}>
        <TextField
          compact
          value={search}
          onChange={setSearch}
          type={FIELD_TYPES.SEARCH}
          startIcon={ICON_NAMES.SEARCH}
          placeholder={BOQ_LIST_COPY.SEARCH_PLACEHOLDER}
        />
      </Box>
      <Box component="span" sx={styles.caption}>
        {BOQ_LIST_COPY.HINT}
      </Box>
    </Box>
  );

  return (
    <DataTable
      fitViewport
      rows={rows}
      toolbar={toolbar}
      columns={COLUMNS}
      getRowId={item => item.id}
      minWidth={BOQ_LIST_TABLE_MIN_WIDTH}
      onRowClick={item => void navigate(buildEstimateDetailPath(item.id))}
      endAdornment={hasNextPage && <Box ref={nextRef} sx={{ minHeight: 1 }} />}
      footer={
        <Box component="span" sx={styles.caption}>
          {loaded.length === 0
            ? BOQ_LIST_COPY.EMPTY
            : rows.length === 0
              ? BOQ_LIST_COPY.NO_MATCH
              : `${rows.length} כתבי כמויות`}
        </Box>
      }
    />
  );
};

export default BoqsPage;
