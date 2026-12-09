import ProjectNameSort, {
  type NameSort,
} from "../../../components/ProjectNameSort/ProjectNameSort";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useStyles } from "./BoardToolbar.style";
import Tabs from "../../../components/Tabs/Tabs";
import Button from "../../../components/Button/Button";
import BuildingImportDialog from "./BuildingImportDialog";
import CheckBox from "../../../components/CheckBox/CheckBox";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { BOARD_COPY } from "../../../constants/board.constant";
import TextField from "../../../components/TextField/TextField";
import { ROUTE_PATHS } from "../../../constants/routes.constant";
import { TABS_VARIANTS } from "../../../constants/tabs.constant";
import { MOBILE_LAYOUT_QUERY } from "../../../constants/layout.constant";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import type { IDropdownOption } from "../../../interfaces/dropdown.interface";
import { BUILDING_IMPORT_COPY } from "../../../constants/building-import.constant";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import type { IAutocompleteOption } from "../../../vendor/smartbase/interfaces/autocomplete.interface";

interface IBoardFilter {
  selectedId: string | null;
  options: IDropdownOption[];
  onChange: (label: string | null) => void;
}

interface IBoardToolbarProps {
  search: string;
  nameSort?: NameSort;
  canUseAirflow: boolean;
  typeFilter: IBoardFilter;
  phaseFilter: IBoardFilter;
  canCreateProject: boolean;
  initialProjectTypeId?: string;
  onSearchChange: (search: string) => void;
  onSortChange: (value: NameSort | undefined) => void;
  archived?: { value: boolean; onChange: (value: boolean) => void };
  statusFilter: {
    value: string;
    items: IAutocompleteOption[];
    onChange: (id: string | null) => void;
  };
}

const BoardToolbar: FC<IBoardToolbarProps> = ({
  search,
  nameSort,
  onSortChange,
  typeFilter,
  phaseFilter,
  statusFilter,
  onSearchChange,
  canCreateProject,
  archived,
  canUseAirflow,
  initialProjectTypeId,
}) => {
  const navigate = useNavigate();
  const [importing, setImporting] = useState(false);
  const styles = useStyles();

  return (
    <Box sx={styles.toolbar}>
      <Box sx={styles.filters}>
        <Box sx={styles.search}>
          <TextField
            compact
            value={search}
            onChange={onSearchChange}
            type={FIELD_TYPES.SEARCH}
            startIcon={ICON_NAMES.SEARCH}
            placeholder={BOARD_COPY.SEARCH_PLACEHOLDER}
            slotProps={{ htmlInput: { "aria-label": BOARD_COPY.SEARCH_PLACEHOLDER } }}
          />
        </Box>
        <Box sx={styles.statusFilter}>
          <ProjectNameSort
            value={nameSort}
            label="מיון תיקים"
            nameLabel="שם התיק"
            onChange={onSortChange}
            defaultLabel="נוצרו לאחרונה"
          />
        </Box>
        {archived && (
          <CheckBox value={archived.value} text={BOARD_COPY.ARCHIVE} onChange={archived.onChange} />
        )}
        <Box sx={styles.statusFilter}>
          <Autocomplete
            isAutocomplete={false}
            ariaLabel={BOARD_COPY.STATUS_FILTER}
            {...statusFilter}
          />
        </Box>
      </Box>
      <Box sx={styles.actions}>
        {canUseAirflow && (
          <Button
            size="compact"
            text="מחשבון CFM"
            variant="neutral"
            onClick={() => navigate(ROUTE_PATHS.AIRFLOW)}
            sx={{ display: "none", [`@media ${MOBILE_LAYOUT_QUERY}`]: { display: "inline-flex" } }}
          />
        )}
        {canCreateProject && (
          <Button
            size="compact"
            variant="neutral"
            text={BUILDING_IMPORT_COPY.BUTTON}
            onClick={() => setImporting(true)}
          />
        )}
        {importing && <BuildingImportDialog onClose={() => setImporting(false)} />}
        {canCreateProject && (
          <Button
            size="compact"
            icon={ICON_NAMES.ADD}
            text={BOARD_COPY.NEW_PROJECT}
            onClick={() => navigate(ROUTE_PATHS.NEW_PROJECT, { state: { initialProjectTypeId } })}
          />
        )}
      </Box>
      <Box sx={{ width: "100%", minWidth: 0 }}>
        <Tabs
          isScrollable
          variant={TABS_VARIANTS.PILLS}
          onChange={typeFilter.onChange}
          ariaLabel={BOARD_COPY.TYPE_FILTER}
          activeId={typeFilter.selectedId ?? ""}
          items={typeFilter.options.map(option => ({ id: String(option.id), label: option.label }))}
        />
      </Box>
      <Box sx={{ width: "100%", minWidth: 0 }}>
        <Tabs
          isScrollable
          variant={TABS_VARIANTS.PILLS}
          onChange={phaseFilter.onChange}
          ariaLabel={BOARD_COPY.PHASE_FILTER}
          activeId={phaseFilter.selectedId ?? ""}
          items={phaseFilter.options.map(option => ({
            id: String(option.id),
            label: option.label,
          }))}
        />
      </Box>
    </Box>
  );
};

export default BoardToolbar;
