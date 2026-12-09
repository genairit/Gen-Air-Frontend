import {
  skippedScanLines,
  buildScanSections,
  initialScanChoice,
} from "../../../utilities/quotation-scan.utility";

import {
  QUOTATION_SCAN_COPY,
  QUOTATION_SCAN_MAX_BYTES,
} from "../../../constants/quotation-scan.constant";

import type {
  IScanLineChoice,
  IScannedQuotation,
} from "../../../interfaces/quotation-scan.interface";

import type { FC } from "react";
import { Box } from "@mui/material";
import Button from "./QuotationButton";
import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import CheckBox from "../../../components/CheckBox/CheckBox";
import InlineError from "../../../components/InlineError/InlineError";
import { quotationService } from "../../../services/quotation.service";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import type { IQuotation } from "../../../interfaces/quotation.interface";
import { quotationScanService } from "../../../services/quotation-scan.service";
import { useCreateProjectQuotation } from "../../../hooks/queries/quotation.query";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";

const NOTES_LIMIT = 4900;

const isPdf = (file: File) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

const buildNotes = (scan: IScannedQuotation, skippedNames: string[]): string => {
  const header = ["יובא מהצעה ישנה", scan.company, scan.number && `מס׳ ${scan.number}`, scan.date]
    .filter(Boolean)
    .join(" · ");
  const parts = [
    header,
    scan.discount && `${QUOTATION_SCAN_COPY.DISCOUNT_NOTE}${scan.discount}`,
    skippedNames.length > 0 && `${QUOTATION_SCAN_COPY.EXCLUDED_NOTE}${skippedNames.join("; ")}`,
    scan.notes,
  ];
  return parts.filter(Boolean).join("\n").slice(0, NOTES_LIMIT);
};

const ROW_STYLE = {
  display: "grid",
  gridTemplateColumns: "minmax(0,2fr) 4rem 6rem minmax(0,1.4fr)",
  gap: 1,
  alignItems: "center",
  py: 0.75,
  borderBottom: "1px solid rgba(0,0,0,0.08)",
} as const;

interface IQuotationScanImportProps {
  projectId: string;
  customerId: string;
  salesAgentId: string | null;
  onCreated: (quotation: IQuotation) => void;
}

const QuotationScanImport: FC<IQuotationScanImportProps> = ({
  customerId,
  projectId,
  salesAgentId,
  onCreated,
}) => {
  const input = useRef<HTMLInputElement | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [scan, setScan] = useState<IScannedQuotation | null>(null);
  const [choices, setChoices] = useState<IScanLineChoice[]>([]);
  const [useTodayPrice, setUseTodayPrice] = useState(false);
  const [open, setOpen] = useState(false);
  const create = useCreateProjectQuotation();

  const reader = useMutation({
    mutationFn: quotationScanService.scan,
    onSuccess: result => {
      setScan(result);
      setChoices(result.items.map(initialScanChoice));
    },
  });

  const build = useMutation({
    mutationFn: async (): Promise<IQuotation> => {
      if (!scan) throw new Error("אין הצעה סרוקה");
      const sections = buildScanSections(scan.items, choices, useTodayPrice);
      const skipped = skippedScanLines(scan.items, choices).map(line => line.description);
      const created = await create.mutateAsync({ customerId, projectId, salesAgentId });
      return quotationService.save({
        ...created,
        sections,
        internalNotes: buildNotes(scan, skipped),
      });
    },
    onSuccess: onCreated,
  });

  const pick = (file: File | undefined) => {
    setFileError(null);
    if (!file) return;
    if (!isPdf(file) || file.size === 0 || file.size > QUOTATION_SCAN_MAX_BYTES) {
      setFileError(QUOTATION_SCAN_COPY.NOT_PDF);
      return;
    }
    setScan(null);
    reader.mutate(file);
  };

  const updateChoice = (index: number, patch: Partial<IScanLineChoice>) =>
    setChoices(current => current.map((c, i) => (i === index ? { ...c, ...patch } : c)));

  const usable = scan
    ? buildScanSections(scan.items, choices, useTodayPrice).reduce((n, s) => n + s.items.length, 0)
    : 0;

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        text={QUOTATION_SCAN_COPY.BUTTON}
        variant={BUTTON_VARIANTS.SECONDARY}
      />
    );
  }

  return (
    <Box
      component="section"
      sx={{ display: "grid", gap: 1.5 }}
      aria-label={QUOTATION_SCAN_COPY.TITLE}
    >
      <Box component="h2">{QUOTATION_SCAN_COPY.TITLE}</Box>
      <Box
        hidden
        type="file"
        ref={input}
        component="input"
        accept="application/pdf,.pdf"
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
          pick(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {!scan && !reader.isPending && (
        <Button
          text="בחירת קובץ PDF"
          variant={BUTTON_VARIANTS.SECONDARY}
          onClick={() => input.current?.click()}
        />
      )}
      {reader.isPending && <LoadingState label={QUOTATION_SCAN_COPY.READING} />}
      {fileError && <InlineError message={fileError} />}
      {reader.isError && <InlineError message={getApiErrorMessage(reader.error)} />}
      {scan && (
        <>
          <Box component="p">{QUOTATION_SCAN_COPY.WARNING}</Box>
          <Box component="strong">
            {[scan.company, scan.number && `מס׳ ${scan.number}`, scan.date]
              .filter(Boolean)
              .join(" · ")}
          </Box>
          <Box role="table" aria-label="שורות ההצעה הסרוקה">
            {scan.items.map((item, index) => {
              const choice = choices[index];
              if (item.isSection) {
                return (
                  <Box key={index} component="strong" sx={{ display: "block", pt: 1 }}>
                    {item.description}
                  </Box>
                );
              }
              return (
                <Box role="row" key={index} sx={ROW_STYLE}>
                  <Box dir="auto">
                    {item.description}
                    <Box component="div" sx={{ fontSize: 12, opacity: 0.75 }}>
                      {item.code && `${item.code} · `}
                      {item.match
                        ? `${QUOTATION_SCAN_COPY.MATCHED}: ${item.match.sku}`
                        : item.suggestion
                          ? `${QUOTATION_SCAN_COPY.SUGGESTED}: ${item.suggestion.sku} ${item.suggestion.description}`
                          : QUOTATION_SCAN_COPY.MISSING}
                    </Box>
                  </Box>
                  <Box>{item.quantity}</Box>
                  <Box>{item.price ? `₪${item.price}` : "—"}</Box>
                  <Box>
                    {!item.match && item.suggestion && (
                      <CheckBox
                        value={choice.useSuggestion}
                        text={QUOTATION_SCAN_COPY.USE_SUGGESTION}
                        onChange={value => updateChoice(index, { useSuggestion: value })}
                      />
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>
          <CheckBox
            value={useTodayPrice}
            onChange={setUseTodayPrice}
            text={QUOTATION_SCAN_COPY.USE_TODAY_PRICE}
          />
          {scan.discount && (
            <Box component="p">{`${QUOTATION_SCAN_COPY.DISCOUNT_NOTE}${scan.discount}`}</Box>
          )}
          {usable === 0 && <InlineError message={QUOTATION_SCAN_COPY.NOTHING_TO_CREATE} />}
          {build.isError && <InlineError message={getApiErrorMessage(build.error)} />}
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              isLoading={build.isPending}
              onClick={() => build.mutate()}
              text={QUOTATION_SCAN_COPY.CREATE}
              disabled={usable === 0 || build.isPending}
            />
            <Button
              disabled={build.isPending}
              text={QUOTATION_SCAN_COPY.CANCEL}
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => {
                setOpen(false);
                setScan(null);
              }}
            />
          </Box>
        </>
      )}
    </Box>
  );
};

export default QuotationScanImport;
