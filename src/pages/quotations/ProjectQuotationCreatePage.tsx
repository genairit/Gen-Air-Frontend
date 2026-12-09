import {
  useCreateProjectQuotation,
  useProjectQuotationsQuery,
} from "../../hooks/queries/quotation.query";

import { useState } from "react";
import { Box } from "@mui/material";
import styles from "./quotation.module.css";
import Card from "../../components/Card/Card";
import Button from "./components/QuotationButton";
import type { IApiProject } from "../../interfaces/api.interface";
import InlineError from "../../components/InlineError/InlineError";
import { buildQuotationPath } from "../../utilities/route.utility";
import QuotationScanImport from "./components/QuotationScanImport";
import { useProjectQuery } from "../../hooks/queries/project.query";
import LoadingState from "../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import QuotationSalesAgentPicker from "./components/QuotationSalesAgentPicker";
import { findEmptyDraft } from "../../utilities/quotation-empty-draft.utility";

const ProjectQuotationCreateForm = ({ project }: { project: IApiProject }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [salesAgentId, setSalesAgentId] = useState<string | null>(null);
  const create = useCreateProjectQuotation();
  const existing = useProjectQuotationsQuery(project.id);
  const emptyDraft = findEmptyDraft(existing.data?.pages.flatMap(page => page.items) ?? []);

  const submit = () => {
    if (!project.customerId || create.isPending) {
      return;
    }

    create.mutate(
      { customerId: project.customerId, projectId: project.id, salesAgentId },
      {
        onSuccess: quotation =>
          navigate(buildQuotationPath(quotation.id), { replace: true, state: location.state }),
      },
    );
  };

  return (
    <Card ariaLabel="הצעת מחיר חדשה">
      <Box component="h1" className={styles.listTitle}>
        הצעת מחיר חדשה
      </Box>
      <Box>
        {project.name}
        {project.customer?.name && ` · ${project.customer.name}`}
      </Box>
      {project.customerId ? (
        <>
          {emptyDraft && (
            <Box>
              יש כבר הצעה ריקה בתיק ({emptyDraft.number}).{" "}
              <Button
                text="פתיחת ההצעה הריקה"
                onClick={() =>
                  navigate(buildQuotationPath(emptyDraft.id), {
                    replace: true,
                    state: location.state,
                  })
                }
              />
            </Box>
          )}
          <QuotationSalesAgentPicker
            value={salesAgentId}
            onChange={setSalesAgentId}
            disabled={create.isPending}
          />
          <Button onClick={submit} text="יצירת הצעה" isLoading={create.isPending} />
          <QuotationScanImport
            projectId={project.id}
            salesAgentId={salesAgentId}
            customerId={project.customerId}
            onCreated={quotation =>
              navigate(buildQuotationPath(quotation.id), { replace: true, state: location.state })
            }
          />
        </>
      ) : (
        <InlineError message="יש לקשר לקוח לתיק כדי ליצור הצעת מחיר." />
      )}
      {create.isError && <InlineError message={getApiErrorMessage(create.error)} />}
    </Card>
  );
};

const ProjectQuotationCreatePage = () => {
  const { projectId } = useParams();
  const project = useProjectQuery(projectId ?? null);
  if (project.isPending) {
    return <LoadingState label="טוען תיק..." />;
  }

  if (project.isError) {
    return <InlineError message={getApiErrorMessage(project.error)} />;
  }

  return (
    <Box component="main" className={styles.page}>
      <ProjectQuotationCreateForm key={project.data.id} project={project.data} />
    </Box>
  );
};

export default ProjectQuotationCreatePage;
