import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import { STOCK_STYLES } from "./StockPage.style";
import Button from "../../components/Button/Button";
import StockImportDialog from "./StockImportDialog";
import { ICON_NAMES } from "../../constants/icon.constant";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import { useStockQuery } from "../../hooks/queries/stock.query";
import EmptyState from "../../components/EmptyState/EmptyState";
import type { IStockItem } from "../../interfaces/stock.interface";
import InlineError from "../../components/InlineError/InlineError";
import { useCanManageSettings } from "../../hooks/app-setting.hook";
import LoadingState from "../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { filterStock, formatStockQuantity } from "../../utilities/stock.utility";
import { STOCK_COPY, STOCK_TABLE_MIN_WIDTH } from "../../constants/stock.constant";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";

const COLUMNS: IDataTableColumn<IStockItem>[] = [
  {
    id: "code",
    track: "minmax(120px, 1fr)",
    header: STOCK_COPY.CODE,
    render: item => (
      <Box dir="ltr" component="bdi" sx={STOCK_STYLES.code}>
        {item.code}
      </Box>
    ),
  },
  {
    id: "description",
    track: "minmax(220px, 2.5fr)",
    header: STOCK_COPY.DESCRIPTION,
    render: item => item.description,
  },
  {
    id: "quantity",
    track: "minmax(80px, 0.6fr)",
    header: STOCK_COPY.QUANTITY,
    render: item => formatStockQuantity(item.quantity),
  },
  { id: "unit", track: "minmax(80px, 0.6fr)", header: STOCK_COPY.UNIT, render: item => item.unit },
  {
    id: "location",
    track: "minmax(120px, 1fr)",
    header: STOCK_COPY.LOCATION,
    render: item => item.location,
  },
  {
    id: "notes",
    track: "minmax(140px, 1.2fr)",
    header: STOCK_COPY.NOTES,
    render: item => (
      <Box component="span" sx={STOCK_STYLES.muted}>
        {item.notes}
      </Box>
    ),
  },
];

const StockPage = () => {
  const styles = usePageStyles();
  const [search, setSearch] = useState("");
  const query = useStockQuery();
  const canImport = useCanManageSettings();
  const [importing, setImporting] = useState(false);
  const importAction = canImport ? (
    <Button size="compact" text={STOCK_COPY.IMPORT} onClick={() => setImporting(true)} />
  ) : undefined;
  const dialog = importing && <StockImportDialog onClose={() => setImporting(false)} />;

  if (query.isPending) return <LoadingState label={STOCK_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;

  const items = query.data;
  if (items.length === 0) {
    return (
      <>
        <EmptyState
          action={importAction}
          title={STOCK_COPY.EMPTY_TITLE}
          icon={ICON_NAMES.PROJECT_FOLDER}
          description={STOCK_COPY.EMPTY_DESCRIPTION}
        />
        {dialog}
      </>
    );
  }

  const rows = filterStock(items, search);
  const toolbar = (
    <Box sx={STOCK_STYLES.search}>
      {importAction}
      <TextField
        compact
        value={search}
        onChange={setSearch}
        type={FIELD_TYPES.SEARCH}
        startIcon={ICON_NAMES.SEARCH}
        placeholder={STOCK_COPY.SEARCH_PLACEHOLDER}
      />
    </Box>
  );

  return (
    <>
      {dialog}
      <DataTable
        fitViewport
        rows={rows}
        toolbar={toolbar}
        columns={COLUMNS}
        getRowId={item => item.id}
        minWidth={STOCK_TABLE_MIN_WIDTH}
        footer={
          <Box component="span" sx={styles.caption}>
            {rows.length === 0 ? STOCK_COPY.NO_MATCH : `${rows.length} פריטים`}
          </Box>
        }
      />
    </>
  );
};

export default StockPage;
