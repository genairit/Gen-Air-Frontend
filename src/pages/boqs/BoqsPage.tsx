import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import Chip from "../../components/Chip/Chip";
import { useNavigate } from "react-router-dom";
import { BOQS_STYLES } from "./BoqsPage.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import InlineError from "../../components/InlineError/InlineError";
import { buildProjectTabPath } from "../../utilities/route.utility";
import { filterBoqEstimates } from "../../utilities/boq-list.utility";
import LoadingState from "../../components/LoadingState/LoadingState";
import { formatMoney } from "../../utilities/project-billing.utility";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { PROJECT_TABS } from "../../constants/project-workspace.constant";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { useAllBoqEstimatesQuery } from "../../hooks/queries/boq-estimate.query";
import { BOQ_SCOPE_LABELS, BOQ_STEPS } from "../../constants/boq-estimate.constant";
import type { IBoqEstimateListItem } from "../../interfaces/boq-estimate.interface";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";
import { BOQ_LIST_COPY, BOQ_LIST_TABLE_MIN_WIDTH } from "../../constants/boq-list.constant";

const COLUMNS: IDataTableColumn<IBoqEstimateListItem>[] = [
  {
    id: "title",
    track: "minmax(180px, 2fr)",
    header: BOQ_LIST_COPY.TITLE,
    render: item => <Box component="b">{item.name || BOQ_LIST_COPY.TITLE}</Box>,
  },
  {
    id: "project",
    track: "minmax(150px, 1.5fr)",
    header: BOQ_LIST_COPY.PROJECT,
    render: item => item.projectName ?? BOQ_LIST_COPY.NO_PROJECT,
  },
  {
    id: "scope",
    track: "minmax(130px, 1.1fr)",
    header: BOQ_LIST_COPY.SCOPE,
    render: item => BOQ_SCOPE_LABELS[item.scope],
  },
  {
    id: "step",
    track: "minmax(120px, 1fr)",
    header: BOQ_LIST_COPY.STEP,
    render: item => <Chip label={BOQ_STEPS[item.step - 1] ?? ""} />,
  },
  {
    id: "owner",
    track: "minmax(100px, 0.9fr)",
    header: BOQ_LIST_COPY.OWNER,
    render: item => item.ownerName ?? "",
  },
  {
    id: "questions",
    track: "minmax(90px, 0.7fr)",
    header: BOQ_LIST_COPY.QUESTIONS,
    render: item => (item.openQuestions > 0 ? item.openQuestions : "—"),
  },
  {
    id: "subtotal",
    track: "minmax(110px, 1fr)",
    header: BOQ_LIST_COPY.SUBTOTAL,
    render: item => (item.total ? formatMoney(item.total) : ""),
  },
  {
    id: "updated",
    track: "minmax(90px, 0.8fr)",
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
  const query = useAllBoqEstimatesQuery();

  if (query.isPending) return <LoadingState label={BOQ_LIST_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;

  const rows = filterBoqEstimates(query.data, search);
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
      onRowClick={item => void navigate(buildProjectTabPath(item.projectId, PROJECT_TABS.boq.id))}
      footer={
        <Box component="span" sx={styles.caption}>
          {query.data.length === 0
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
