import { Box } from "@mui/material";
import { CUSTOMER_COLUMN_STYLES } from "./customer-columns.style";
import type { IApiCustomer } from "../../../interfaces/api.interface";
import { CLIENT_KIND_LABELS } from "../../../constants/client-kind.constant";
import { CUSTOMER_TABLE_HEADERS } from "../../../constants/customer.constant";
import type { IDataTableColumn } from "../../../interfaces/data-table.interface";
import CustomerSyncChip from "../../../components/CustomerSyncChip/CustomerSyncChip";
import { formatCustomerContactDetails } from "../../../utilities/customer-contact.utility";
import { formatPriorityId, formatCustomerTaxId } from "../../../utilities/customer.utility";

export const CUSTOMER_TABLE_MIN_WIDTH = 900;

export const CUSTOMER_COLUMNS: IDataTableColumn<IApiCustomer>[] = [
  {
    id: "customer",
    track: "minmax(240px, 2fr)",
    header: CUSTOMER_TABLE_HEADERS.CUSTOMER,
    render: customer => (
      <Box sx={CUSTOMER_COLUMN_STYLES.cell}>
        <Box component="b" sx={CUSTOMER_COLUMN_STYLES.name}>
          {customer.name}
        </Box>
        <Box dir="ltr" component="span" sx={CUSTOMER_COLUMN_STYLES.caption}>
          {formatCustomerTaxId(customer)}
        </Box>
      </Box>
    ),
  },
  {
    id: "contact",
    track: "minmax(180px, 1.4fr)",
    header: CUSTOMER_TABLE_HEADERS.CONTACT,
    render: customer => (
      <Box sx={CUSTOMER_COLUMN_STYLES.cell}>
        <Box dir="ltr" component="bdi" sx={CUSTOMER_COLUMN_STYLES.contactDetails}>
          {formatCustomerContactDetails(customer.primaryContact ?? null)}
        </Box>
      </Box>
    ),
  },
  {
    id: "kind",
    track: "minmax(90px, 0.6fr)",
    header: CUSTOMER_TABLE_HEADERS.KIND,
    render: customer => (
      <Box component="span">
        {customer.clientKind ? CLIENT_KIND_LABELS[customer.clientKind] : "—"}
      </Box>
    ),
  },
  {
    id: "projects",
    track: "minmax(80px, 0.5fr)",
    header: CUSTOMER_TABLE_HEADERS.PROJECTS,
    render: customer => <Box component="span">{customer.projectCount ?? 0}</Box>,
  },
  {
    id: "openQuotations",
    track: "minmax(100px, 0.6fr)",
    header: CUSTOMER_TABLE_HEADERS.OPEN_QUOTATIONS,
    render: customer => <Box component="span">{customer.openQuotationCount ?? 0}</Box>,
  },
  {
    id: "sync",
    track: "minmax(200px, 1.2fr)",
    header: CUSTOMER_TABLE_HEADERS.SYNC,
    render: customer => (
      <Box sx={CUSTOMER_COLUMN_STYLES.cell}>
        <CustomerSyncChip status={customer.prioritySyncStatus} />
        <Box component="span" sx={CUSTOMER_COLUMN_STYLES.priorityId}>
          {formatPriorityId(customer)}
        </Box>
      </Box>
    ),
  },
];
