import {
  quotationCustomerService,
  type CustomerQuotationAction,
} from "../../../services/quotation-customer.service";

import {
  QUOTATION_SEND_COPY,
  QUOTATION_SEND_CHECK_COPY,
  QUOTATION_PAYMENT_CONFIRM_COPY,
} from "../../../constants/quotation-send-check.constant";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import TextField from "../../../components/TextField/TextField";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { FileDownloadManager } from "../../../managers/file-download.manager";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SessionRequestManager } from "../../../managers/session-request.manager";
import { quotationCustomerKey } from "../../../constants/quotation-customer.constant";
import { QUOTATION_SHARING_KEYS } from "../../../constants/quotation-sharing.constant";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { refreshEngineeringFileActions } from "../../../actions/engineering-file.action";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

interface Props {
  id: string;
  legacy: boolean;
  version: number;
  /** Amount and payment terms the sender confirms before every send. */
  terms: string[];
  canSend: boolean;
  blocked: boolean;
  /** Things to confirm before sending (missing pipe, sale type that does not fit the amount). */
  checks: string[];
  approved: boolean;
  canRecord: boolean;
  published: boolean;
  canDownload: boolean;
}

const MAX_RECIPIENTS = 20;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The CC field: addresses separated by comma, semicolon or space. */
const parseCopyEmails = (text: string): { valid: string[]; invalid: string[] } => {
  const parts = text
    .split(/[,;\s]+/)
    .map(part => part.trim().toLowerCase())
    .filter(part => part !== "");
  return {
    valid: [...new Set(parts.filter(part => EMAIL_PATTERN.test(part)))].slice(0, MAX_RECIPIENTS),
    invalid: parts.filter(part => !EMAIL_PATTERN.test(part)),
  };
};

const QuotationCustomerDecision: FC<Props> = ({
  id,
  version,
  canSend,
  canRecord,
  approved,
  published,
  canDownload,
  legacy,
  blocked,
  checks,
  terms,
}) => {
  const [termsConfirmed, setTermsConfirmed] = useState(false);
  const [checksConfirmed, setChecksConfirmed] = useState(false);
  const [followUpDate, setFollowUpDate] = useState("");
  const [recipient, setRecipient] = useState("");
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [recordManually, setRecordManually] = useState(false);
  const [copyText, setCopyText] = useState("");
  const copyEmails = parseCopyEmails(copyText);
  const cache = useQueryClient();
  const authorization = SessionRequestManager.getAuthorizationGeneration();
  const key = quotationCustomerKey(authorization, id, version);
  const history = useQuery({
    queryKey: [...key, "deliveries"],
    queryFn: () => quotationCustomerService.history(id),
  });
  const attempts = useQuery({
    queryKey: [...key, "attempts"],
    queryFn: () => quotationCustomerService.attempts(id),
    enabled: approved && canRecord,
  });
  const current = history.data?.find(row => row.sourceVersion === version);
  const outstanding = attempts.data?.find(row => row.sourceVersion === version);
  const showRecipients =
    approved &&
    published &&
    canSend &&
    history.isSuccess &&
    !current &&
    attempts.isSuccess &&
    !outstanding;
  const recipients = useQuery({
    queryKey: [...key, "recipients"],
    queryFn: () => quotationCustomerService.recipients(id),
    enabled: showRecipients,
  });
  const selected = recipients.data?.filter(contact => selectedEmails.includes(contact.email)) ?? [];
  const selectionLimitReached = selected.length >= MAX_RECIPIENTS;
  const toggleRecipient = (email: string, checked: boolean) =>
    setSelectedEmails(previous =>
      checked ? [...previous, email] : previous.filter(value => value !== email),
    );
  const address = outstanding?.recipient ?? recipient.trim();
  const action = useMutation({
    mutationFn: (kind: CustomerQuotationAction | "reschedule" | "send") => {
      if (kind === "send") {
        return quotationCustomerService.send(
          id,
          version,
          selected.map(contact => contact.email),
          copyEmails.valid,
        );
      }
      if (kind === "reschedule")
        return quotationCustomerService.reschedule(id, version, followUpDate);
      return quotationCustomerService.act(id, version, kind, address);
    },
    onSuccess: async rows => {
      if (authorization !== SessionRequestManager.getAuthorizationGeneration()) return;
      cache.setQueryData([...key, "deliveries"], rows);
      await Promise.all([
        refreshEngineeringFileActions(cache),
        cache.invalidateQueries({ queryKey: [QUOTATION_SHARING_KEYS.PROJECT_QUOTATIONS_ROOT] }),
        cache.invalidateQueries({ queryKey: ["engineering-estimates"] }),
      ]);
    },
    onError: async (_error, kind) => {
      await Promise.all([
        history.refetch(),
        approved && canRecord ? attempts.refetch() : Promise.resolve(),
        kind === "send" ? recipients.refetch() : Promise.resolve(),
      ]);
    },
  });
  const verify = useMutation({
    mutationFn: (requestId: string) =>
      quotationCustomerService.verifyNondelivery(id, version, requestId),
    onSuccess: rows => {
      if (authorization !== SessionRequestManager.getAuthorizationGeneration()) return;
      cache.setQueryData([...key, "attempts"], rows);
      action.reset();
    },
    onError: async () => {
      await Promise.all([attempts.refetch(), history.refetch()]);
    },
  });
  const download = useMutation({
    mutationFn: (sourceVersion: number) => quotationCustomerService.download(id, sourceVersion),
    onSuccess: ({ filename, pdf }) => {
      if (authorization === SessionRequestManager.getAuthorizationGeneration())
        FileDownloadManager.download(pdf, filename);
    },
  });
  const locked = blocked || action.isPending || verify.isPending || !attempts.isSuccess;
  if (!approved && !history.data?.length) return null;
  return (
    <Card>
      <Box component="h2">שליחה ואישור לקוח</Box>
      {history.isPending && <LoadingState label="טוען היסטוריית שליחה…" />}
      {(history.isError ||
        attempts.isError ||
        action.isError ||
        verify.isError ||
        download.isError) && (
        <InlineError
          message={getApiErrorMessage(
            download.error ?? verify.error ?? action.error ?? history.error ?? attempts.error,
          )}
        />
      )}
      {approved && history.isSuccess && !current && (
        <>
          <Box component="p" role="status">
            {published
              ? "הגרסה המאושרת מוכנה לשליחה."
              : legacy
                ? "זהו מסמך היסטורי. לשליחת הצעה עדכנית יש להחזיר לעריכה ולהגיש לאישור מחדש."
                : "טרם זמין PDF מאושר לגרסה זו. יש לבדוק את מצב הפרסום ב-Drive."}
          </Box>
          {outstanding && (
            <Box role="alert" sx={{ overflowWrap: "anywhere" }}>
              המסירה אל{" "}
              <Box dir="ltr" component="bdi">
                {outstanding.recipient}
              </Box>{" "}
              לא אומתה. יש לבדוק עם כל הנמענים לפני אישור המסירה או ניסיון שליחה נוסף. אם רק חלק
              מהנמענים קיבלו את ההצעה, יש לשלוח את ה-PDF ידנית למי שלא קיבל ולאחר מכן לאשר מסירה
              לכולם.
            </Box>
          )}
          {published && canDownload && (
            <Button
              disabled={download.isPending}
              text="הורדת ה-PDF המאושר לשליחה"
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => download.mutate(version)}
            />
          )}
          {canRecord && published && (
            <>
              {showRecipients && (
                <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
                  <Box component="legend" sx={{ fontWeight: 700, p: 0 }}>
                    נמענים לשליחה
                  </Box>
                  {recipients.isPending && <LoadingState label="טוען נמענים…" />}
                  {recipients.isError && (
                    <InlineError message={getApiErrorMessage(recipients.error)} />
                  )}
                  {recipients.isSuccess && !recipients.data.length && (
                    <Box component="p" role="status">
                      אין ללקוח או לאנשי הקשר בפרויקט כתובת דוא״ל תקינה. יש לעדכן את פרטי הקשר.
                    </Box>
                  )}
                  {recipients.data?.map(contact => {
                    const checked = selectedEmails.includes(contact.email);
                    return (
                      <Box key={contact.email} sx={{ overflowWrap: "anywhere" }}>
                        <CheckBox
                          value={checked}
                          disabled={locked || (selectionLimitReached && !checked)}
                          onChange={value => toggleRecipient(contact.email, value)}
                          text={
                            <Box component="span">
                              {contact.name}
                              {contact.isCustomer && " (לקוח)"} ·{" "}
                              <Box component="bdi" dir="ltr">
                                {contact.email}
                              </Box>
                            </Box>
                          }
                        />
                      </Box>
                    );
                  })}
                  <TextField
                    value={copyText}
                    disabled={locked}
                    onChange={setCopyText}
                    type={FIELD_TYPES.TEXT}
                    title={QUOTATION_SEND_COPY.TITLE}
                    infoText={QUOTATION_SEND_COPY.HINT}
                    warningText={
                      copyEmails.invalid.length > 0 ? QUOTATION_SEND_COPY.INVALID : undefined
                    }
                  />
                  {selectionLimitReached && (
                    <Box component="p" role="status">
                      אפשר לבחור עד {MAX_RECIPIENTS} נמענים.
                    </Box>
                  )}
                </Box>
              )}
              {recordManually && !outstanding && (
                <TextField
                  maxLength={254}
                  disabled={locked}
                  value={recipient}
                  type={FIELD_TYPES.TEXT}
                  onChange={setRecipient}
                  title="נמען לשליחה שבוצעה ידנית"
                />
              )}
              {(canSend || recordManually) && !outstanding && (
                <Box sx={{ display: "grid", gap: 0.5 }}>
                  <Box component="b">{QUOTATION_PAYMENT_CONFIRM_COPY.TITLE}</Box>
                  {terms.map(line => (
                    <Box key={line} component="span">
                      {line}
                    </Box>
                  ))}
                  <Box component="span">{QUOTATION_PAYMENT_CONFIRM_COPY.CHANGE_HINT}</Box>
                  <CheckBox
                    value={termsConfirmed}
                    text={QUOTATION_PAYMENT_CONFIRM_COPY.CONFIRM}
                    onChange={async checked => setTermsConfirmed(checked)}
                  />
                </Box>
              )}
              {(canSend || recordManually) && !outstanding && checks.length > 0 && (
                <Box sx={{ display: "grid", gap: 0.5 }}>
                  <Box component="b">{QUOTATION_SEND_CHECK_COPY.TITLE}</Box>
                  {checks.map(check => (
                    <Box key={check} component="span">
                      {check}
                    </Box>
                  ))}
                  <CheckBox
                    value={checksConfirmed}
                    text={QUOTATION_SEND_CHECK_COPY.CONFIRM}
                    onChange={async checked => setChecksConfirmed(checked)}
                  />
                </Box>
              )}
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {canSend && !outstanding && (
                  <Button
                    text="שליחת PDF בדוא״ל"
                    onClick={() => action.mutate("send")}
                    disabled={
                      locked ||
                      !recipients.isSuccess ||
                      !selected.length ||
                      copyEmails.invalid.length > 0 ||
                      !termsConfirmed ||
                      (checks.length > 0 && !checksConfirmed)
                    }
                  />
                )}
                {outstanding && (
                  <Button
                    disabled={locked}
                    variant={BUTTON_VARIANTS.SECONDARY}
                    text="בדקתי עם כל הנמענים – ההצעה לא התקבלה"
                    onClick={() => verify.mutate(outstanding.requestId)}
                  />
                )}
                {outstanding || recordManually ? (
                  <Button
                    variant={BUTTON_VARIANTS.SECONDARY}
                    onClick={() => action.mutate("record")}
                    text={outstanding ? "אימתתי מסירה לכל הנמענים" : "שמירת תיעוד השליחה"}
                    disabled={
                      locked ||
                      !address ||
                      (!outstanding && (!termsConfirmed || (checks.length > 0 && !checksConfirmed)))
                    }
                  />
                ) : (
                  <Button
                    disabled={locked}
                    text="תיעוד שליחה ידנית"
                    variant={BUTTON_VARIANTS.SECONDARY}
                    onClick={() => setRecordManually(true)}
                  />
                )}
              </Box>
            </>
          )}
        </>
      )}
      {history.data?.map(row => (
        <Box key={row.sourceVersion} sx={{ display: "grid", gap: 1 }}>
          <Box component="strong">
            {row.acceptedAt
              ? "הזמנה – הלקוח אישר"
              : row.sourceVersion === version && approved
                ? "מחכה לתשובה"
                : "נשלחה ללקוח"}{" "}
            · גרסה {row.sourceVersion}
          </Box>
          <Box component="span" sx={{ overflowWrap: "anywhere" }}>
            <Box component="bdi">{row.recipient}</Box> ·{" "}
            {new Date(row.sentAt).toLocaleDateString("he-IL")}
          </Box>
          {canDownload && (
            <Button
              text="הורדת העותק שנשלח"
              disabled={download.isPending}
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => download.mutate(row.sourceVersion)}
            />
          )}
          {row.acceptedAt ? (
            <Box component="span">
              הלקוח אישר ב-{new Date(row.acceptedAt).toLocaleDateString("he-IL")}
            </Box>
          ) : (
            row.sourceVersion === version &&
            approved && (
              <Box component="span">
                מעקב ב-{new Date(row.followUpAt).toLocaleDateString("he-IL")}
              </Box>
            )
          )}
        </Box>
      ))}
      {approved && current && !current.acceptedAt && canRecord && (
        <>
          <Box sx={{ display: "flex", alignItems: "end", gap: 1, flexWrap: "wrap" }}>
            <TextField
              disabled={locked}
              value={followUpDate}
              title="מועד מעקב חדש"
              type={FIELD_TYPES.DATE}
              onChange={setFollowUpDate}
            />
            <Button
              text="עדכון מועד מעקב"
              disabled={locked || !followUpDate}
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => action.mutate("reschedule")}
            />
          </Box>
          <Button
            disabled={locked}
            text="תיעוד אישור הלקוח והפיכה להזמנה"
            onClick={() => action.mutate("accept")}
          />
        </>
      )}
    </Card>
  );
};
export default QuotationCustomerDecision;
