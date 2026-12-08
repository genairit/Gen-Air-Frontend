import { useState } from "react";
import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import { usePageStyles } from "../page.style";
import Chip from "../../components/Chip/Chip";
import { PURCHASING_STYLES } from "./PurchasingPage.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import { CHIP_VARIANTS } from "../../constants/chip.constant";
import EmptyState from "../../components/EmptyState/EmptyState";
import { buildProjectPath } from "../../utilities/route.utility";
import InlineError from "../../components/InlineError/InlineError";
import LoadingState from "../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { isProjectPhase } from "../../utilities/project-phase.utility";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { PROJECT_PHASE_LABELS } from "../../constants/project-phase.constant";
import type { IPurchasingFolders } from "../../interfaces/purchasing.interface";
import { usePurchasingFoldersQuery } from "../../hooks/queries/purchasing.query";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";
import { filterPurchasing, purchasingCountLabel } from "../../utilities/purchasing.utility";
import { PURCHASING_COPY, PURCHASING_TABLE_MIN_WIDTH } from "../../constants/purchasing.constant";

const renderFolderLink = (url: string | null) =>
  url ? (
    <Box
      href={url}
      component="a"
      target="_blank"
      rel="noopener noreferrer"
      sx={PURCHASING_STYLES.link}
    >
      {PURCHASING_COPY.OPEN_FOLDER}
    </Box>
  ) : (
    <Box component="span" sx={PURCHASING_STYLES.muted}>
      —
    </Box>
  );

const COLUMNS: IDataTableColumn<IPurchasingFolders>[] = [
  {
    id: "project",
    track: "minmax(200px, 2fr)",
    header: PURCHASING_COPY.PROJECT,
    render: item => (
      <Box component={Link} sx={PURCHASING_STYLES.link} to={buildProjectPath(item.projectId)}>
        {item.projectName}
      </Box>
    ),
  },
  {
    id: "client",
    track: "minmax(140px, 1.5fr)",
    header: PURCHASING_COPY.CLIENT,
    render: item => item.customerName ?? "",
  },
  {
    id: "phase",
    track: "minmax(100px, 0.8fr)",
    header: PURCHASING_COPY.PHASE,
    render: item =>
      isProjectPhase(item.phase) ? (
        <Chip variant={CHIP_VARIANTS.PLAIN} label={PROJECT_PHASE_LABELS[item.phase]} />
      ) : null,
  },
  {
    id: "orders",
    track: "minmax(120px, 1fr)",
    header: PURCHASING_COPY.PURCHASE_ORDERS,
    render: item => renderFolderLink(item.purchaseOrdersUrl),
  },
  {
    id: "equipment",
    track: "minmax(120px, 1fr)",
    header: PURCHASING_COPY.EQUIPMENT_ORDERS,
    render: item => renderFolderLink(item.equipmentOrdersUrl),
  },
];

const PurchasingPage = () => {
  const styles = usePageStyles();
  const [search, setSearch] = useState("");
  const query = usePurchasingFoldersQuery();

  if (query.isPending) return <LoadingState label={PURCHASING_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;

  if (query.data.length === 0) {
    return (
      <EmptyState
        icon={ICON_NAMES.PROJECT_FOLDER}
        title={PURCHASING_COPY.EMPTY_TITLE}
        description={PURCHASING_COPY.EMPTY_DESCRIPTION}
      />
    );
  }

  const rows = filterPurchasing(query.data, search);
  const toolbar = (
    <Box sx={PURCHASING_STYLES.search}>
      <TextField
        compact
        value={search}
        onChange={setSearch}
        type={FIELD_TYPES.SEARCH}
        startIcon={ICON_NAMES.SEARCH}
        placeholder={PURCHASING_COPY.SEARCH_PLACEHOLDER}
      />
    </Box>
  );

  return (
    <DataTable
      fitViewport
      rows={rows}
      toolbar={toolbar}
      columns={COLUMNS}
      getRowId={item => item.projectId}
      minWidth={PURCHASING_TABLE_MIN_WIDTH}
      footer={
        <Box component="span" sx={styles.caption}>
          {rows.length === 0 ? PURCHASING_COPY.NO_MATCH : purchasingCountLabel(rows.length)}
        </Box>
      }
    />
  );
};

export default PurchasingPage;
