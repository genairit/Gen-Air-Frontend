import {
  BOQ_COPY,
  BOQ_TABS,
  BOQ_TAB_LABELS,
  BOQ_SCOPE_LABELS,
  BOQ_WORKFLOW_COPY,
} from "../../../../constants/boq-estimate.constant";

import {
  useBoqPreviewQuery,
  useBoqSettingsQuery,
  useBoqEstimateMutations,
} from "../../../../hooks/queries/boq-estimate.query";

import type {
  TBoqScope,
  IBoqEstimate,
  IBoqEstimateData,
} from "../../../../interfaces/boq-estimate.interface";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { Box } from "@mui/material";
import BoqFullTab from "./BoqFullTab";
import BoqWorkflow from "./BoqWorkflow";
import { useMemo, useState } from "react";
import BoqTextField from "./BoqTextField";
import BoqQuestions from "./BoqQuestions";
import BoqSketchTab from "./BoqSketchTab";
import { useNavigate } from "react-router-dom";
import BoqSmokeSection from "./BoqSmokeSection";
import BoqProjectPrices from "./BoqProjectPrices";
import BoqArchitectFiles from "./BoqArchitectFiles";
import Tabs from "../../../../components/Tabs/Tabs";
import Chip from "../../../../components/Chip/Chip";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import { useSessionUser } from "../../../../store/session.store";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import { PERMISSIONS } from "../../../../constants/permission.constant";
import { hasPermission } from "../../../../utilities/permission.utility";
import { buildQuotationPath } from "../../../../utilities/route.utility";
import InlineError from "../../../../components/InlineError/InlineError";
import SelectField from "../../../../components/SelectField/SelectField";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import { boqEstimateService } from "../../../../services/boq-estimate.service";
import { FileDownloadManager } from "../../../../managers/file-download.manager";
import { withType, stepAfterQuestions } from "../../../../utilities/boq-estimate.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";

interface IBoqEstimateEditorProps {
  canManage: boolean;
  onClose: () => void;
  estimate: IBoqEstimate;
}

const SCOPE_ITEMS = Object.entries(BOQ_SCOPE_LABELS).map(([value, label]) => ({ value, label }));
const SCALE_ITEMS = [
  { value: "1:50", label: "1:50" },
  { value: "1:100", label: "1:100" },
];
const SMOKE_SCOPES: TBoqScope[] = ["smoke", "smokeonly"];

/** Edits one estimate: the server prices the draft live from the price list, and saving stores it. */
const BoqEstimateEditor: FC<IBoqEstimateEditorProps> = ({ estimate, canManage, onClose }) => {
  const styles = usePageStyles();
  const navigate = useNavigate();
  const sessionUser = useSessionUser();
  const canProduceQuote = canManage && hasPermission(sessionUser, PERMISSIONS.QUOTATIONS_CREATE);
  const settings = useBoqSettingsQuery();
  const mutations = useBoqEstimateMutations(estimate.projectId);
  const [name, setName] = useState(estimate.name);
  const [scope, setScope] = useState<TBoqScope>(estimate.scope);
  const [data, setData] = useState<IBoqEstimateData>(estimate.data);
  const [failed, setFailed] = useState<string | null>(null);
  const input = useMemo(() => ({ name, scope, data }), [name, scope, data]);
  const preview = useBoqPreviewQuery(input);
  const result = preview.data ?? estimate.result;
  const prices = settings.data?.prices ?? [];
  const showSmoke = SMOKE_SCOPES.includes(scope);
  const canApprove = hasPermission(sessionUser, PERMISSIONS.SETTINGS_MANAGE);
  const [tab, setTab] = useState<string>(BOQ_TABS.FILES);
  const openQuestions = (data.questions ?? []).filter(question => !question.answer).length;

  const save = () => {
    setFailed(null);
    mutations.update.mutate(
      { id: estimate.id, input },
      { onError: () => setFailed(BOQ_COPY.SAVE_ERROR) },
    );
  };
  /** Saves the typed estimate first so the quote is built from what is on screen. */
  const produceQuote = () => {
    setFailed(null);
    mutations.update.mutate(
      { id: estimate.id, input },
      {
        onError: () => setFailed(BOQ_COPY.SAVE_ERROR),
        onSuccess: () =>
          mutations.produceQuotation.mutate(estimate.id, {
            onSuccess: ({ quotationId, drive }) => {
              if (drive === "failed") setFailed(BOQ_COPY.DRIVE_ERROR);
              else void navigate(buildQuotationPath(quotationId));
            },
            onError: () => setFailed(BOQ_COPY.PRODUCE_ERROR),
          }),
      },
    );
  };
  const remove = () =>
    mutations.remove.mutate(estimate.id, {
      onSuccess: onClose,
      onError: () => setFailed(BOQ_COPY.SAVE_ERROR),
    });
  const download = async () => {
    try {
      FileDownloadManager.download(await boqEstimateService.export(estimate.id), `${name}.xlsx`);
    } catch {
      setFailed(BOQ_COPY.EXPORT_ERROR);
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <Card>
        <CardHeader
          badge={formatMoney(result.total)}
          title={name || BOQ_COPY.TAB_TITLE}
          action={
            <Box sx={styles.row({ gap: "8px" })}>
              <Button
                text="סגירה"
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={onClose}
              />
              <Button
                text={BOQ_COPY.EXPORT}
                onClick={download}
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.SECONDARY}
              />
              {estimate.quotationId && (
                <Button
                  text={BOQ_COPY.OPEN_QUOTE}
                  size={BUTTON_SIZES.COMPACT}
                  variant={BUTTON_VARIANTS.SECONDARY}
                  onClick={() => void navigate(buildQuotationPath(estimate.quotationId ?? ""))}
                />
              )}
              {canProduceQuote && (
                <Button
                  onClick={produceQuote}
                  size={BUTTON_SIZES.COMPACT}
                  disabled={result.missing.length > 0 || result.total <= 0}
                  isLoading={mutations.produceQuotation.isPending}
                  text={estimate.quotationId ? BOQ_COPY.UPDATE_QUOTE : BOQ_COPY.PRODUCE_QUOTE}
                />
              )}
              {canManage && (
                <Button
                  text={BOQ_COPY.DELETE}
                  onClick={remove}
                  size={BUTTON_SIZES.COMPACT}
                  variant={BUTTON_VARIANTS.DANGER}
                  isLoading={mutations.remove.isPending}
                />
              )}
              {canManage && (
                <Button
                  text={BOQ_COPY.SAVE}
                  onClick={save}
                  size={BUTTON_SIZES.COMPACT}
                  isLoading={mutations.update.isPending}
                />
              )}
            </Box>
          }
        />
        <Box sx={styles.row({ gap: "12px" })}>
          <BoqTextField
            value={name}
            onChange={setName}
            title={BOQ_COPY.NAME}
            disabled={!canManage}
            type={FIELD_TYPES.TEXT}
          />
          <SelectField
            value={scope}
            items={SCOPE_ITEMS}
            disabled={!canManage}
            title={BOQ_COPY.SCOPE}
            ariaLabel={BOQ_COPY.SCOPE}
            onChange={event => setScope(event.target.value as TBoqScope)}
          />
        </Box>
        {data.frozenPrices && <Chip label={BOQ_WORKFLOW_COPY.FROZEN} />}
        <Box sx={styles.row({ gap: "12px" })}>
          <SelectField
            items={SCALE_ITEMS}
            disabled={!canManage}
            value={data.scale ?? "1:50"}
            title={BOQ_WORKFLOW_COPY.SCALE}
            ariaLabel={BOQ_WORKFLOW_COPY.SCALE}
            onChange={event =>
              setData({ ...data, scale: event.target.value === "1:100" ? "1:100" : "1:50" })
            }
          />
          <BoqTextField
            disabled={!canManage}
            type={FIELD_TYPES.TEXT}
            value={data.notes ?? ""}
            title={BOQ_WORKFLOW_COPY.NOTES}
            onChange={notes => setData({ ...data, notes })}
          />
        </Box>
        <BoqWorkflow
          step={data.step ?? 1}
          disabled={!canManage}
          onStep={step => setData({ ...data, step })}
        />
        {failed && <InlineError message={failed} />}
        {result.missing.length > 0 && (
          <InlineError
            message={`${BOQ_COPY.MISSING}: ${result.missing
              .map(item => `${item.typeName} · ${item.code}`)
              .join(", ")}`}
          />
        )}
      </Card>
      <Tabs
        activeId={tab}
        onChange={setTab}
        ariaLabel={BOQ_COPY.TAB_TITLE}
        items={[
          { id: BOQ_TABS.FILES, label: BOQ_TAB_LABELS.files },
          {
            id: BOQ_TABS.QUESTIONS,
            label: BOQ_TAB_LABELS.questions,
            count: openQuestions || undefined,
          },
          { id: BOQ_TABS.SKETCH, label: BOQ_TAB_LABELS.sketch },
          { id: BOQ_TABS.FULL, label: BOQ_TAB_LABELS.full },
          ...(showSmoke
            ? [
                {
                  id: BOQ_TABS.SMOKE,
                  label: BOQ_TAB_LABELS.smoke,
                  count: result.smokeTotal > 0 ? formatMoney(result.smokeTotal) : undefined,
                },
              ]
            : []),
        ]}
      />
      {tab === BOQ_TABS.FILES && (
        <BoqArchitectFiles estimateId={estimate.id} projectId={estimate.projectId} />
      )}
      {tab === BOQ_TABS.QUESTIONS && (
        <BoqQuestions
          step={data.step}
          disabled={!canManage}
          canMakePermanent={canApprove}
          questions={data.questions ?? []}
          onApplied={() => setData({ ...data, step: 5 })}
          onChange={questions =>
            setData({
              ...data,
              questions,
              step: stepAfterQuestions(data.step, data.questions ?? [], questions),
            })
          }
        />
      )}
      {tab === BOQ_TABS.SKETCH && (
        <BoqSketchTab
          data={data}
          scope={scope}
          prices={prices}
          result={result}
          onChange={setData}
          canManage={canManage}
          canApprove={canApprove}
        />
      )}
      {tab === BOQ_TABS.FULL && (
        <BoqFullTab
          data={data}
          scope={scope}
          result={result}
          disabled={!canManage}
          onRemoveLine={(typeId, code) =>
            setData(
              withType(data, typeId, {
                removed: [...(data.types.find(type => type.id === typeId)?.removed ?? []), code],
              }),
            )
          }
        />
      )}
      {tab === BOQ_TABS.SMOKE && showSmoke && (
        <BoqSmokeSection
          data={data}
          lines={result.smoke}
          disabled={!canManage}
          items={settings.data?.smokeItems ?? []}
          onChange={smoke => setData({ ...data, smoke })}
        />
      )}
      <BoqProjectPrices data={data} result={result} onChange={setData} disabled={!canManage} />
      <Card>
        <Box sx={styles.row({ gap: "16px" })}>
          <Box component="span">
            {BOQ_COPY.TYPES_TOTAL}: {formatMoney(result.typesTotal)}
          </Box>
          <Box component="span">
            {BOQ_COPY.SMOKE_TOTAL}: {formatMoney(result.smokeTotal)}
          </Box>
          <Box component="b">
            {BOQ_COPY.TOTAL}: {formatMoney(result.total)}
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default BoqEstimateEditor;
