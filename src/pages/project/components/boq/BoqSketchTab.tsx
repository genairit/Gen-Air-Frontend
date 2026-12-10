import {
  BOQ_COPY,
  BOQ_SKETCH_COPY,
  BOQ_SYSTEM_LABELS,
  BOQ_WORKFLOW_COPY,
} from "../../../../constants/boq-estimate.constant";

import type {
  IBoqType,
  TBoqScope,
  IBoqPriceItem,
  IBoqEstimateData,
  IBoqEstimateResult,
} from "../../../../interfaces/boq-estimate.interface";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import BoqLinesTable from "./BoqLinesTable";
import BoqTypeEditor from "./BoqTypeEditor";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import DataTable from "../../../../components/DataTable/DataTable";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import NoticeBanner from "../../../../components/NoticeBanner/NoticeBanner";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import type { IDataTableColumn } from "../../../../interfaces/data-table.interface";
import { newBoqType, withType, withoutType } from "../../../../utilities/boq-estimate.utility";
import { NOTICE_VARIANTS } from "../../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

interface IBoqSketchTabProps {
  scope: TBoqScope;
  canManage: boolean;
  canApprove: boolean;
  data: IBoqEstimateData;
  prices: IBoqPriceItem[];
  result: IBoqEstimateResult;
  onChange: (data: IBoqEstimateData) => void;
}

const SKETCH_SIZE = 2;

/** The sketch tab: the two apartments chosen for approval, and the list of all types (a type opens in a window). */
const BoqSketchTab: FC<IBoqSketchTabProps> = ({
  data,
  scope,
  prices,
  result,
  onChange,
  canManage,
  canApprove,
}) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const sketch = data.sketch ?? { approved: false };
  const approved = sketch.approved;
  const chosen = (sketch.ids ?? []).filter(id => data.types.some(type => type.id === id));
  const opened = data.types.find(type => type.id === openId);
  const toggle = (id: string) =>
    onChange({
      ...data,
      sketch: {
        ...sketch,
        ids: chosen.includes(id) ? chosen.filter(entry => entry !== id) : [...chosen, id],
      },
    });
  const duplicate = (type: IBoqType) => {
    const copy = {
      ...type,
      id: crypto.randomUUID(),
      name: `${type.name}${BOQ_SKETCH_COPY.COPY_SUFFIX}`,
    };
    onChange({ ...data, types: [...data.types, copy] });
  };
  const add = () => {
    const created = newBoqType();
    onChange({ ...data, types: [...data.types, created] });
    setOpenId(created.id);
  };
  const columns: IDataTableColumn<IBoqType>[] = [
    {
      id: "sketch",
      track: "70px",
      header: BOQ_SKETCH_COPY.IN_SKETCH,
      render: type => (
        <CheckBox
          text=""
          value={chosen.includes(type.id)}
          onChange={() => toggle(type.id)}
          disabled={!canManage || approved}
          ariaLabel={BOQ_SKETCH_COPY.IN_SKETCH}
        />
      ),
    },
    {
      id: "name",
      track: "minmax(160px, 2fr)",
      header: BOQ_SKETCH_COPY.NAME,
      render: type => type.name || "—",
    },
    {
      id: "place",
      track: "minmax(110px, 1fr)",
      header: BOQ_SKETCH_COPY.BUILDING_FLOOR,
      render: type =>
        [type.building && `בניין ${type.building}`, type.floor && `קומה ${type.floor}`]
          .filter(Boolean)
          .join(" · "),
    },
    {
      id: "system",
      track: "100px",
      header: BOQ_SKETCH_COPY.SYSTEM,
      render: type => BOQ_SYSTEM_LABELS[type.system],
    },
    {
      id: "count",
      track: "70px",
      header: BOQ_SKETCH_COPY.COUNT,
      render: type => type.count ?? 1,
    },
    {
      id: "each",
      track: "110px",
      header: BOQ_SKETCH_COPY.PER_APARTMENT,
      render: type => formatMoney(result.types.find(entry => entry.id === type.id)?.total ?? 0),
    },
    {
      id: "total",
      track: "120px",
      header: BOQ_SKETCH_COPY.TOTAL,
      render: type => {
        const entry = result.types.find(item => item.id === type.id);
        return formatMoney((entry?.total ?? 0) * (type.count ?? 1));
      },
    },
  ];

  return (
    <Box sx={{ display: "grid", gap: "12px" }}>
      <Card>
        <CardHeader badge={BOQ_SKETCH_COPY.HINT} title={BOQ_SKETCH_COPY.TITLE} />
        {approved && (
          <NoticeBanner
            variant={NOTICE_VARIANTS.success}
            title={`${BOQ_WORKFLOW_COPY.SKETCH_BY} ${sketch.by ?? ""}${
              sketch.approvedAt ? ` · ${new Date(sketch.approvedAt).toLocaleString("he-IL")}` : ""
            }`}
          />
        )}
        {chosen.map(id => {
          const type = data.types.find(entry => entry.id === id);
          const entry = result.types.find(item => item.id === id);
          if (!type || !entry) return null;
          return (
            <Card key={id} ariaLabel={type.name}>
              <CardHeader title={type.name || "—"} badge={formatMoney(entry.total)} />
              <BoqLinesTable disabled lines={entry.lines} onRemove={() => undefined} />
            </Card>
          );
        })}
        <Box sx={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {!approved && chosen.length >= SKETCH_SIZE && canManage && canApprove && (
            <Button
              text={BOQ_WORKFLOW_COPY.SKETCH_APPROVE}
              onClick={() =>
                onChange({
                  ...data,
                  step: Math.max(data.step ?? 1, 7),
                  sketch: { ...sketch, approved: true },
                })
              }
            />
          )}
          {!approved && chosen.length >= SKETCH_SIZE && canManage && !canApprove && (
            <Button
              text={BOQ_WORKFLOW_COPY.SEND_FOR_APPROVAL}
              onClick={() => onChange({ ...data, step: Math.max(data.step ?? 1, 6) })}
            />
          )}
          {!approved && chosen.length < SKETCH_SIZE && (
            <Box component="span">{BOQ_SKETCH_COPY.PICK_TWO}</Box>
          )}
          {approved && canApprove && canManage && (
            <Button
              variant={BUTTON_VARIANTS.NEUTRAL}
              text={BOQ_WORKFLOW_COPY.SKETCH_REOPEN}
              onClick={() => onChange({ ...data, sketch: { ids: chosen, approved: false } })}
            />
          )}
        </Box>
      </Card>
      <Card>
        <CardHeader
          title={BOQ_SKETCH_COPY.ALL_TYPES}
          action={
            canManage && scope !== "smokeonly" ? (
              <Button
                onClick={add}
                text={BOQ_SKETCH_COPY.ADD}
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.SECONDARY}
              />
            ) : undefined
          }
        />
        {data.types.length === 0 ? (
          <Box component="span">{BOQ_SKETCH_COPY.NO_TYPES}</Box>
        ) : (
          <DataTable
            padding="0"
            minWidth={700}
            rows={data.types}
            columns={columns}
            actionTrack="170px"
            getRowId={type => type.id}
            renderRowAction={type => (
              <Box sx={{ display: "flex", gap: "6px" }}>
                <Button
                  text={BOQ_SKETCH_COPY.OPEN}
                  size={BUTTON_SIZES.COMPACT}
                  variant={BUTTON_VARIANTS.NEUTRAL}
                  onClick={() => setOpenId(type.id)}
                />
                <Button
                  disabled={!canManage}
                  text={BOQ_SKETCH_COPY.DUPLICATE}
                  size={BUTTON_SIZES.COMPACT}
                  variant={BUTTON_VARIANTS.NEUTRAL}
                  onClick={() => duplicate(type)}
                />
              </Box>
            )}
          />
        )}
        <Box component="b">
          {BOQ_COPY.TYPES_TOTAL}: {formatMoney(result.typesTotal)}
        </Box>
      </Card>
      {opened && (
        <GenericPopup
          open
          align="start"
          maxWidth="lg"
          closeAfterAction={false}
          onClose={() => setOpenId(null)}
          title={opened.name || BOQ_SKETCH_COPY.DIALOG_TITLE}
          buttons={{ primary: { text: BOQ_SKETCH_COPY.CLOSE, onClick: () => setOpenId(null) } }}
          content={
            <BoqTypeEditor
              type={opened}
              scope={scope}
              prices={prices}
              disabled={!canManage}
              result={result.types.find(entry => entry.id === opened.id)}
              onChange={patch => onChange(withType(data, opened.id, patch))}
              onRemove={() => {
                onChange(withoutType(data, opened.id));
                setOpenId(null);
              }}
            />
          }
        />
      )}
    </Box>
  );
};

export default BoqSketchTab;
