import { Box } from "@mui/material";
import { CatalogueItemName } from "./CatalogueItemName";
import type { ICatalogueItem } from "../../interfaces/quotation.interface";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { cataloguePrice, catalogueCapacity } from "./catalogue-display.utility";

const itemText = { fontSize: 16, fontWeight: 700, overflowWrap: "anywhere" };

const catalogueColumnHeading = (label: string) => (
  <Box component="span" sx={{ fontSize: 14, fontWeight: 700 }}>
    {label}
  </Box>
);

export const CATALOGUE_COLUMNS: IDataTableColumn<ICatalogueItem>[] = [
  {
    id: "sku",
    header: catalogueColumnHeading("מק״ט"),
    track: "minmax(95px, 1.2fr)",
    render: row => (
      <Box sx={itemText} component="bdi">
        {row.sku}
      </Box>
    ),
  },
  {
    id: "description",
    header: catalogueColumnHeading("תיאור"),
    track: "minmax(165px, 3fr)",
    render: row => <CatalogueItemName item={row} />,
  },
  {
    id: "category",
    header: catalogueColumnHeading("קטגוריה"),
    track: "minmax(95px, 1fr)",
    render: row => row.directoryCategory || "—",
  },
  {
    id: "brand",
    header: catalogueColumnHeading("חברה"),
    track: "minmax(85px, 1fr)",
    render: row => row.brand || "—",
  },
  {
    id: "system",
    header: catalogueColumnHeading("מערכת"),
    track: "minmax(80px, 1fr)",
    render: row => <Box component="bdi">{row.directorySystem || "—"}</Box>,
  },
  {
    id: "capacity",
    header: catalogueColumnHeading("תפוקה (BTU)"),
    track: "minmax(105px, 1fr)",
    render: row => <Box component="bdi">{catalogueCapacity(row.capacityBtu)}</Box>,
  },
  {
    id: "price",
    header: catalogueColumnHeading("מחיר"),
    track: "minmax(100px, 1fr)",
    render: row => (
      <Box sx={itemText} component="bdi">
        {cataloguePrice(row.price)}
      </Box>
    ),
  },
];
