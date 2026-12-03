import { useState } from "react";
import { usePageStyles } from "../page.style";
import Card from "../../components/Card/Card";
import { Box, useMediaQuery } from "@mui/material";
import Button from "../../components/Button/Button";
import { useCatalogueStyles } from "./catalogue.style";
import { CatalogueItemName } from "./CatalogueItemName";
import { CATALOGUE_COLUMNS } from "./catalogue-columns";
import CheckBox from "../../components/CheckBox/CheckBox";
import { ICON_NAMES } from "../../constants/icon.constant";
import ChoiceRow from "../../components/ChoiceRow/ChoiceRow";
import DataTable from "../../components/DataTable/DataTable";
import TextField from "../../components/TextField/TextField";
import CatalogueArchiveDialog from "./CatalogueArchiveDialog";
import NextPage from "../../components/ScrollingList/NextPage";
import SelectField from "../../components/SelectField/SelectField";
import InlineError from "../../components/InlineError/InlineError";
import { SEARCH_DEBOUNCE_MS } from "../../constants/search.constant";
import { useDebouncedValue } from "../../hooks/debounced-value.hook";
import { CATALOGUE_STATUS } from "../../constants/quotation.constant";
import LoadingState from "../../components/LoadingState/LoadingState";
import { MOBILE_LAYOUT_QUERY } from "../../constants/layout.constant";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import ScrollingList from "../../components/ScrollingList/ScrollingList";
import type { ICatalogueItem } from "../../interfaces/quotation.interface";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";
import { useCatalogueDirectory, useCatalogueFilterOptions } from "../../hooks/catalogue.hook";
import { cataloguePrice, catalogueCapacity, catalogueRowLabel } from "./catalogue-display.utility";
import { BUTTON_SHAPES, BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";

interface ICatalogueDirectoryProps {
  canManage: boolean;
  onRemoved: (message: string) => void;
  onOpen: (item: ICatalogueItem) => void;
}

const SEARCH_LABEL = "חיפוש לפי מק״ט, תיאור או BTU";
const LIST_LABEL = "רשימת פריטי קטלוג";

const CatalogueDirectory = ({ canManage, onOpen, onRemoved }: ICatalogueDirectoryProps) => {
  const page = usePageStyles();
  const styles = useCatalogueStyles();
  const isMobile = useMediaQuery(MOBILE_LAYOUT_QUERY);
  const [search, setSearch] = useState("");
  const [pricedOnly, setPricedOnly] = useState(true);
  const [brand, setBrand] = useState("");
  const [system, setSystem] = useState("");
  const [category, setCategory] = useState("");
  const [removing, setRemoving] = useState<ICatalogueItem | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const query = useCatalogueDirectory({
    search: debouncedSearch,
    pricedOnly,
    canManage,
    brand,
    system,
    category,
  });
  const filterOptions = useCatalogueFilterOptions();
  const rows = query.data?.pages.flatMap(batch => batch.items) ?? [];

  const canRemove = (item: ICatalogueItem) =>
    canManage && item.status !== CATALOGUE_STATUS.ARCHIVED;
  const removeButton = (item: ICatalogueItem) =>
    canRemove(item) ? (
      <Button
        icon={ICON_NAMES.DELETE}
        shape={BUTTON_SHAPES.CIRCLE}
        variant={BUTTON_VARIANTS.NEUTRAL}
        onClick={() => setRemoving(item)}
        ariaLabel={`הסרת ${item.sku} מהקטלוג`}
      />
    ) : null;
  const removeDialog = removing && (
    <CatalogueArchiveDialog
      item={removing}
      onClose={() => setRemoving(null)}
      onArchived={message => {
        setRemoving(null);
        onRemoved(message);
      }}
    />
  );

  const filters = [
    {
      label: "כל הקטגוריות",
      value: category,
      values: filterOptions.data?.categories,
      change: setCategory,
    },
    { label: "כל החברות", value: brand, values: filterOptions.data?.brands, change: setBrand },
    {
      label: "כל סוגי המערכות",
      value: system,
      values: filterOptions.data?.systems,
      change: setSystem,
    },
  ];

  const toolbar = (
    <Box sx={styles.filters}>
      <Box sx={styles.search}>
        <TextField
          compact
          value={search}
          maxLength={200}
          onChange={setSearch}
          type={FIELD_TYPES.SEARCH}
          placeholder={SEARCH_LABEL}
          startIcon={ICON_NAMES.SEARCH}
          slotProps={{ htmlInput: { "aria-label": SEARCH_LABEL } }}
        />
      </Box>
      {filters.map(filter => (
        <Box key={filter.label} sx={styles.filterSelect}>
          <SelectField
            compact
            value={filter.value}
            ariaLabel={filter.label}
            onChange={event => filter.change(event.target.value)}
            disabled={filterOptions.isPending || filterOptions.isError}
            items={[
              { value: "", label: filter.label },
              ...(filter.values ?? []).map(value => ({ value, label: value })),
            ]}
          />
        </Box>
      ))}
      <CheckBox text="רק עם מחיר" value={pricedOnly} onChange={setPricedOnly} />
      {filterOptions.isError && (
        <Button
          size="compact"
          variant="neutral"
          text="טעינה מחדש של הסינונים"
          onClick={async () => {
            await filterOptions.refetch();
          }}
        />
      )}
    </Box>
  );

  const feedback = (
    <>
      {query.isPending && <LoadingState label="טוען פריטי קטלוג" />}
      {query.isError && (
        <Box sx={page.stack({ gap: "10px" })}>
          <InlineError message={getApiErrorMessage(query.error)} />
          <Box>
            <Button
              text="נסו שוב"
              onClick={async () => {
                await query.refetch();
              }}
            />
          </Box>
        </Box>
      )}
      {query.isSuccess && rows.length === 0 && (
        <Box role="status" sx={page.caption}>
          {debouncedSearch || pricedOnly || category || brand || system
            ? "לא נמצאו פריטים שתואמים לחיפוש"
            : "אין פריטי קטלוג להצגה"}
        </Box>
      )}
    </>
  );

  const footer = rows.length > 0 && (
    <Box sx={page.spacedRow}>
      <Box role="status" component="span" sx={page.caption}>
        {query.hasNextPage ? `מוצגים ${rows.length} פריטים עד כה` : `מוצגים ${rows.length} פריטים`}
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Card ariaLabel={LIST_LABEL} sx={{ maxHeight: "100%", minHeight: 0 }}>
        {toolbar}
        <ScrollingList>
          {rows.map(item => (
            <Box key={item.id} sx={styles.mobileRowWrapper}>
              <ChoiceRow
                sx={styles.mobileRow}
                data-row-id={item.id}
                onClick={() => onOpen(item)}
                aria-label={catalogueRowLabel(item)}
              >
                <CatalogueItemName item={item} />
                <Box component="bdi">{item.sku}</Box>
                <Box component="span" sx={styles.mobileMetadata}>
                  {[item.directoryCategory, item.brand, item.directorySystem]
                    .filter(Boolean)
                    .map((label, index) => (
                      <Box key={index} component="bdi">
                        {label}
                      </Box>
                    ))}
                  <Box component="bdi">{catalogueCapacity(item.capacityBtu)}</Box>
                  <Box component="strong">
                    <Box component="bdi">{cataloguePrice(item.price)}</Box>
                  </Box>
                </Box>
              </ChoiceRow>
              {canRemove(item) && <Box sx={styles.mobileRowAction}>{removeButton(item)}</Box>}
            </Box>
          ))}
          {feedback}
          <NextPage query={query} />
        </ScrollingList>
        {footer}
        {removeDialog}
      </Card>
    );
  }

  return (
    <>
      <DataTable
        rows={rows}
        fitViewport
        minWidth={815}
        footer={footer}
        toolbar={toolbar}
        onRowClick={onOpen}
        ariaLabel={LIST_LABEL}
        getRowId={item => item.id}
        columns={CATALOGUE_COLUMNS}
        getRowLabel={catalogueRowLabel}
        renderRowAction={canManage ? removeButton : undefined}
        endAdornment={
          <>
            {feedback}
            <NextPage query={query} />
          </>
        }
      />
      {removeDialog}
    </>
  );
};

export default CatalogueDirectory;
