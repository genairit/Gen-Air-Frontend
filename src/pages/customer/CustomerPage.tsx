import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import Button from "../../components/Button/Button";
import { useNavigate, useParams } from "react-router-dom";
import { ICON_NAMES } from "../../constants/icon.constant";
import { useSessionUser } from "../../store/session.store";
import EntityLogCard from "../../components/EntityLog/EntityLogCard";
import CustomerSyncCard from "./components/CustomerSyncCard";
import CustomerMergeCard from "./components/CustomerMergeCard";
import EmptyState from "../../components/EmptyState/EmptyState";
import CustomerHeaderCard from "./components/CustomerHeaderCard";
import { PERMISSIONS } from "../../constants/permission.constant";
import CustomerFormPopup from "../customer-form/CustomerFormPopup";
import CustomerDetailsCard from "./components/CustomerDetailsCard";
import { hasPermission } from "../../utilities/permission.utility";
import CustomerProjectsCard from "./components/CustomerProjectsCard";
import LoadingState from "../../components/LoadingState/LoadingState";
import { useCustomerQuery } from "../../hooks/queries/customer.query";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { CUSTOMER_PAGE_COPY } from "../../constants/customer.constant";
import { NAVIGATION_LABELS } from "../../constants/navigation.constant";
import { ROUTE_PARAMS, ROUTE_PATHS } from "../../constants/routes.constant";
import CustomerPrimaryContactCard from "./components/CustomerPrimaryContactCard";
import { CUSTOMER_PROJECT_COPY } from "../../constants/customer-project.constant";
import { BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";
import CustomerPaymentDefault from "../../components/CustomerPaymentDefault/CustomerPaymentDefault";

const CustomerPage = () => {
  const navigate = useNavigate();
  const styles = usePageStyles();
  const user = useSessionUser();
  const params = useParams();
  const customerId = params[ROUTE_PARAMS.CUSTOMER_ID] ?? null;
  const [editingId, setEditingId] = useState<string | null>(null);
  const customerQuery = useCustomerQuery(customerId);

  if (customerQuery.isPending) {
    return <LoadingState label={CUSTOMER_PAGE_COPY.LOADING} />;
  }

  if (customerQuery.isError) {
    return (
      <EmptyState
        icon={ICON_NAMES.CUSTOMER}
        title={CUSTOMER_PAGE_COPY.NOT_FOUND_TITLE}
        description={getApiErrorMessage(customerQuery.error)}
        action={
          <Button
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={NAVIGATION_LABELS.BACK_TO_CUSTOMERS}
            onClick={() => navigate(ROUTE_PATHS.CUSTOMERS)}
          />
        }
      />
    );
  }

  const customer = customerQuery.data;
  const canEdit = hasPermission(user, PERMISSIONS.CUSTOMERS_UPDATE);
  const openEditor = canEdit ? () => setEditingId(customer.id) : null;
  const showEditor = canEdit && editingId === customer.id;

  return (
    <Box sx={styles.page}>
      <CustomerHeaderCard customer={customer} />
      <Box sx={styles.grid({ minColumnWidth: 500 })}>
        <CustomerDetailsCard customer={customer} onEdit={openEditor} />
        <CustomerPrimaryContactCard customer={customer} onEdit={openEditor} />
      </Box>
      <Box sx={styles.grid({ minColumnWidth: 500 })}>
        <CustomerSyncCard customer={customer} />
        <CustomerPaymentDefault customer={customer} key={`customer-payment:${customer.id}`} />
      </Box>
      {hasPermission(user, PERMISSIONS.CUSTOMERS_UPDATE) &&
        hasPermission(user, PERMISSIONS.CUSTOMERS_DELETE) && (
          <CustomerMergeCard customerId={customer.id} key={`customer-merge:${customer.id}`} />
        )}
      <EntityLogCard entityType="customer" entityId={customer.id} canAddNote={canEdit} />
      {showEditor && <CustomerFormPopup customer={customer} onClose={() => setEditingId(null)} />}
      {hasPermission(user, PERMISSIONS.PROJECTS_READ) && (
        <Box
          component="section"
          key={`customer-projects:${customer.id}`}
          aria-label={CUSTOMER_PROJECT_COPY.TITLE}
        >
          <CustomerProjectsCard customerId={customer.id} />
        </Box>
      )}
    </Box>
  );
};

export default CustomerPage;
