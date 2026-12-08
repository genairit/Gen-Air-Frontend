import {
  hasPermission,
  canCancelQuotation,
  canRestoreQuotation,
} from "../../utilities/permission.utility";

import type { FC } from "react";
import { Box } from "@mui/material";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Button from "../../components/Button/Button";
import { useSessionUser } from "../../store/session.store";
import QuotationEditor from "./components/QuotationEditor";
import { PERMISSIONS } from "../../constants/permission.constant";
import { quotationService } from "../../services/quotation.service";
import EntityLogCard from "../../components/EntityLog/EntityLogCard";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { QUOTATION_DETAIL_KEY } from "../../constants/quotation.constant";

const QuotationPage: FC = () => {
  const user = useSessionUser();
  const { quotationId } = useParams();
  const canCancel = canCancelQuotation(user);
  const canRestore = canRestoreQuotation(user);
  const canEditQuotation = hasPermission(user, PERMISSIONS.QUOTATIONS_UPDATE);
  const canCloneQuotation =
    hasPermission(user, PERMISSIONS.QUOTATIONS_CREATE) &&
    hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const canExportQuotation =
    hasPermission(user, PERMISSIONS.QUOTATIONS_EXPORT) &&
    hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const canDeleteQuotation = hasPermission(user, PERMISSIONS.QUOTATIONS_DELETE);
  const canApproveQuotation = hasPermission(user, PERMISSIONS.QUOTATIONS_APPROVE);
  const query = useQuery({
    queryKey: QUOTATION_DETAIL_KEY(quotationId ?? ""),
    queryFn: () => quotationService.get(quotationId ?? ""),
    enabled: quotationId != null && quotationId.length > 0,
    refetchOnWindowFocus: false,
  });
  if (query.isPending) {
    return (
      <Box component="p" role="status">
        טוען הצעת מחיר...
      </Box>
    );
  }
  if (query.isError) {
    return (
      <Box role="alert" component="div">
        {getApiErrorMessage(query.error)}
        <Button
          text="נסה שוב"
          onClick={async () => {
            await query.refetch();
          }}
        />
      </Box>
    );
  }
  return (
    <>
      <QuotationEditor
        key={query.data.id}
        initial={query.data}
        canCancel={canCancel}
        canRestore={canRestore}
        editable={canEditQuotation}
        canExport={canExportQuotation}
        canDelete={canDeleteQuotation}
        canApprove={canApproveQuotation}
        canClone={canCloneQuotation && !query.data.primaryProject?.automaticQuotation}
      />
      <Box sx={{ marginTop: 2 }}>
        <EntityLogCard
          entityType="quotation"
          entityId={query.data.id}
          canAddNote={canEditQuotation}
        />
      </Box>
    </>
  );
};
export default QuotationPage;
