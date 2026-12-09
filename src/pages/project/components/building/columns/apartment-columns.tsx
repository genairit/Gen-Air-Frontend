import {
  APARTMENT_TABLE_HEADERS,
  APARTMENT_COMMERCIAL_COPY,
} from "../../../../../constants/apartment.constant";

import {
  getPlanChip,
  getOrderChip,
  getOrderAmount,
  getQuotationChip,
} from "../../../../../utilities/apartment-commercial-cell.utility";

import { Box } from "@mui/material";
import ApartmentUnitCell from "./cells/ApartmentUnitCell";
import ApartmentStageCell from "./cells/ApartmentStageCell";
import ApartmentSelectCell from "./cells/ApartmentSelectCell";
import ApartmentExpandToggle from "./cells/ApartmentExpandToggle";
import CheckBox from "../../../../../components/CheckBox/CheckBox";
import { APARTMENT_COLUMN_STYLES } from "./apartment-columns.style";
import ApartmentCommercialCell from "./cells/ApartmentCommercialCell";
import ApartmentOrderAmountCell from "./cells/ApartmentOrderAmountCell";
import ApartmentEndCustomerCell from "./cells/ApartmentEndCustomerCell";
import type { IDataTableColumn } from "../../../../../interfaces/data-table.interface";
import type { IApartmentSelection } from "../../../../../interfaces/apartment.interface";
import type { IApiProject, IApiProjectStage } from "../../../../../interfaces/api.interface";

export const getApartmentPanelId = (apartmentId: string) => `apartment-panel-${apartmentId}`;

export const APARTMENT_TABLE_MIN_WIDTH = 1240;

interface IApartmentExpansion {
  toggle: (apartmentId: string) => void;
  isExpanded: (apartmentId: string) => boolean;
}

interface IApartmentColumnsOptions {
  stages: IApiProjectStage[];
  expansion?: IApartmentExpansion;
  selection: IApartmentSelection | null;
}

const buildSelectColumn = (selection: IApartmentSelection): IDataTableColumn<IApiProject> => ({
  id: "select",
  track: "44px",
  header: (
    <CheckBox
      text=""
      ariaLabel="בחר את כל הדירות"
      onChange={selection.toggleAll}
      value={selection.isAllSelected}
    />
  ),
  render: apartment => (
    <ApartmentSelectCell
      isSelected={selection.isSelected(apartment.id)}
      onToggle={() => selection.toggle(apartment.id)}
      label={`בחר דירה ${apartment.customerApartment ?? apartment.name}`}
    />
  ),
});

const buildDetailColumns = (
  stages: IApiProjectStage[],
  expansion?: IApartmentExpansion,
): IDataTableColumn<IApiProject>[] => [
  {
    id: "apartment",
    track: "minmax(140px, 1fr)",
    header: APARTMENT_TABLE_HEADERS.APARTMENT,
    render: apartment =>
      expansion ? (
        <Box sx={{ gap: "10px", display: "flex", alignItems: "center" }}>
          <ApartmentExpandToggle
            panelId={getApartmentPanelId(apartment.id)}
            isExpanded={expansion.isExpanded(apartment.id)}
            onToggle={() => expansion.toggle(apartment.id)}
          />
          <ApartmentUnitCell apartment={apartment} />
        </Box>
      ) : (
        <ApartmentUnitCell apartment={apartment} />
      ),
  },
  {
    id: "endCustomer",
    track: "minmax(160px, 1.3fr)",
    header: APARTMENT_TABLE_HEADERS.END_CUSTOMER,
    render: apartment => <ApartmentEndCustomerCell apartment={apartment} />,
  },
  {
    id: "stage",
    track: "minmax(150px, 1fr)",
    header: APARTMENT_TABLE_HEADERS.STAGE,
    render: apartment => <ApartmentStageCell stages={stages} apartment={apartment} />,
  },
  {
    id: "unitStatus",
    track: "minmax(110px, 0.8fr)",
    header: APARTMENT_TABLE_HEADERS.UNIT_STATUS,
    render: apartment => (
      <Box component="span" sx={apartment.unitStatus ? undefined : APARTMENT_COLUMN_STYLES.caption}>
        {apartment.unitStatus || APARTMENT_COMMERCIAL_COPY.NONE}
      </Box>
    ),
  },
  {
    id: "quotation",
    track: "minmax(120px, 0.9fr)",
    header: APARTMENT_TABLE_HEADERS.QUOTATION,
    render: apartment => (
      <ApartmentCommercialCell
        chip={getQuotationChip(apartment.commercial)}
        documents={apartment.commercial?.documents?.quotations}
      />
    ),
  },
  {
    id: "order",
    track: "minmax(100px, 0.7fr)",
    header: APARTMENT_TABLE_HEADERS.ORDER,
    render: apartment => (
      <ApartmentCommercialCell
        chip={getOrderChip(apartment.commercial)}
        documents={apartment.commercial?.documents?.orders}
      />
    ),
  },
  {
    id: "orderAmount",
    track: "minmax(110px, 0.8fr)",
    header: APARTMENT_TABLE_HEADERS.ORDER_AMOUNT,
    render: apartment => <ApartmentOrderAmountCell amount={getOrderAmount(apartment.commercial)} />,
  },
  {
    id: "plan",
    track: "minmax(130px, 0.9fr)",
    header: APARTMENT_TABLE_HEADERS.PLAN,
    render: apartment => (
      <ApartmentCommercialCell
        chip={getPlanChip(apartment.commercial)}
        documents={apartment.commercial?.documents?.plans}
      />
    ),
  },
];

export const buildApartmentColumns = ({
  stages,
  selection,
  expansion,
}: IApartmentColumnsOptions) => {
  const detailColumns = buildDetailColumns(stages, expansion);

  if (!selection) {
    return detailColumns;
  }

  return [buildSelectColumn(selection), ...detailColumns];
};
