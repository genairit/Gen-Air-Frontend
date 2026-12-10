import {
  useBoqRulesQuery,
  useBoqEstimatesQuery,
  useBoqEstimateMutations,
} from "../../../hooks/queries/boq-estimate.query";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import BoqTextField from "./boq/BoqTextField";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import BoqEstimateEditor from "./boq/BoqEstimateEditor";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { useSessionUser } from "../../../store/session.store";
import CardHeader from "../../../components/CardHeader/CardHeader";
import EmptyState from "../../../components/EmptyState/EmptyState";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import SelectField from "../../../components/SelectField/SelectField";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { formatMoney } from "../../../utilities/project-billing.utility";
import type { TBoqScope } from "../../../interfaces/boq-estimate.interface";
import { BOQ_COPY, BOQ_SCOPE_LABELS } from "../../../constants/boq-estimate.constant";
import { emptyBoqData, permanentRules } from "../../../utilities/boq-estimate.utility";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

interface IProjectBoqEstimatesProps {
  projectId: string;
}

const SCOPE_ITEMS = Object.entries(BOQ_SCOPE_LABELS).map(([value, label]) => ({ value, label }));

/** BOQ tab of a project or apartment: its estimates, and the editor of the one that is open. */
const ProjectBoqEstimates: FC<IProjectBoqEstimatesProps> = ({ projectId }) => {
  const styles = usePageStyles();
  const user = useSessionUser();
  const canManage = hasPermission(user, PERMISSIONS.PROJECT_BOQ_MANAGE);
  const query = useBoqEstimatesQuery(projectId);
  const rules = useBoqRulesQuery(canManage);
  const { create } = useBoqEstimateMutations(projectId);
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [scope, setScope] = useState<TBoqScope>("ac");

  if (query.isPending) return <LoadingState />;
  if (query.isError) return <InlineError message={BOQ_COPY.LOAD_ERROR} />;

  const open = query.data.find(estimate => estimate.id === openId);
  if (open) {
    return (
      <BoqEstimateEditor
        key={open.id}
        estimate={open}
        canManage={canManage}
        onClose={() => setOpenId(null)}
      />
    );
  }

  const submit = () =>
    create.mutate(
      {
        name: name.trim() || BOQ_COPY.TAB_TITLE,
        scope,
        data: emptyBoqData(permanentRules(rules.data ?? [])),
      },
      {
        onSuccess: created => {
          setCreating(false);
          setName("");
          setOpenId(created.id);
        },
      },
    );

  return (
    <Card>
      <CardHeader
        title={BOQ_COPY.TAB_TITLE}
        action={
          canManage && !creating ? (
            <Button
              text={BOQ_COPY.NEW}
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => setCreating(true)}
            />
          ) : undefined
        }
      />
      {creating && (
        <Box sx={styles.row({ gap: "12px" })}>
          <BoqTextField
            value={name}
            onChange={setName}
            title={BOQ_COPY.NAME}
            type={FIELD_TYPES.TEXT}
          />
          <SelectField
            value={scope}
            items={SCOPE_ITEMS}
            title={BOQ_COPY.SCOPE}
            ariaLabel={BOQ_COPY.SCOPE}
            onChange={event => setScope(event.target.value as TBoqScope)}
          />
          <Button onClick={submit} text={BOQ_COPY.SAVE} isLoading={create.isPending} />
          <Button
            text="ביטול"
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => setCreating(false)}
          />
        </Box>
      )}
      {create.isError && <InlineError message={BOQ_COPY.SAVE_ERROR} />}
      {query.data.length === 0 && !creating && (
        <EmptyState
          icon={ICON_NAMES.DOCUMENT}
          title={BOQ_COPY.NO_ESTIMATES}
          description={BOQ_COPY.NO_ESTIMATES_HINT}
        />
      )}
      {query.data.map(estimate => (
        <Box key={estimate.id} sx={styles.row({ gap: "12px" })}>
          <Box component="b">{estimate.name}</Box>
          <Box component="span">{BOQ_SCOPE_LABELS[estimate.scope]}</Box>
          <Box component="span">{formatMoney(estimate.result.total)}</Box>
          <Button
            text="פתיחה"
            size={BUTTON_SIZES.COMPACT}
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => setOpenId(estimate.id)}
          />
        </Box>
      ))}
    </Card>
  );
};

export default ProjectBoqEstimates;
