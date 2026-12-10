import {
  LARGE_ORDER_PRETAX,
  QUOTATION_SEND_CHECK_COPY,
  QUOTATION_PAYMENT_CONFIRM_COPY,
} from "../constants/quotation-send-check.constant";

import { formatMoney } from "./project-billing.utility";
import { isCreditLine } from "./quotation-credit.utility";
import { isOptionLine } from "./quotation-document.utility";
import { EQUIPMENT_ROLE } from "../constants/quotation.constant";
import type { IQuotation } from "../interfaces/quotation.interface";
import { isPipeLine, isStandardCredit } from "./quotation-line-price.utility";
import { SALE_TYPES, SALE_TYPE_DETAILS, saleTypeLabel } from "../constants/sale-type.constant";

const LARGE_COUNTERPART = {
  [SALE_TYPES.PRIVATE]: SALE_TYPES.LARGE,
  [SALE_TYPES.BUILDING]: SALE_TYPES.BUILDING_LARGE,
} as const;
const SMALL_COUNTERPART = {
  [SALE_TYPES.LARGE]: SALE_TYPES.PRIVATE,
  [SALE_TYPES.BUILDING_LARGE]: SALE_TYPES.BUILDING,
} as const;

/** Needs written in the project notes that must have a line in the quote (prototype qSaveSend). */
const SPECIAL_NEEDS: [string, RegExp][] = [
  ["מנוף", /מנוף/],
  ["פיגום", /פיגום/],
  ["סנפלינג / גלישה", /סנפלינג|גלישה|אלפיניסט/],
  ["משאבת ניקוז", /משאבת\s*ניקוז|משאבת\s*עיבוי/],
];

/** Add-ons that tend to get lost and payment terms that do not fit the amount; the sender confirms them before sending. */
export const quotationSendChecks = (
  quotation: IQuotation,
  options: { isApartment?: boolean; projectNotes?: string; mamadAnswer?: string } = {},
): string[] => {
  const lines = quotation.sections.flatMap(section => section.items);
  const priced = lines.filter(line => Number(line.quantity) > 0 && !isOptionLine(line));
  const hasEquipment = priced.some(
    line =>
      line.equipmentRole === EQUIPMENT_ROLE.INDOOR || line.equipmentRole === EQUIPMENT_ROLE.OUTDOOR,
  );
  const hasPipe = priced.some(line =>
    isPipeLine({ ...line, quantity: line.quantity, quotedPrice: line.quotedPrice }),
  );
  const checks: string[] = [];

  if (hasEquipment && !hasPipe) checks.push(QUOTATION_SEND_CHECK_COPY.NO_PIPE);

  const MAMAD_LINE = /ממ"ד|עומ"ר/;
  const hasMamadLine = priced.some(
    line => line.category === 'ממ"ד' || MAMAD_LINE.test(line.description ?? ""),
  );
  if (hasEquipment && /עומ/.test(options.mamadAnswer ?? "") && !hasMamadLine) {
    checks.push(QUOTATION_SEND_CHECK_COPY.NO_MAMAD);
  }

  const hasCredit = lines.some(line => isCreditLine(line) || isStandardCredit(line));
  if (options.isApartment && priced.length > 0 && !hasCredit) {
    checks.push(QUOTATION_SEND_CHECK_COPY.NO_CREDIT);
  }

  if (options.projectNotes) {
    const text = `${lines.map(line => line.description).join(" ")} ${quotation.internalNotes ?? ""}`;
    for (const [name, pattern] of SPECIAL_NEEDS) {
      if (pattern.test(options.projectNotes) && !pattern.test(text)) {
        checks.push(QUOTATION_SEND_CHECK_COPY.SPECIAL_NEED(name));
      }
    }
  }

  const saleType = quotation.saleType;
  const big = Number(quotation.totals.pretax) > LARGE_ORDER_PRETAX;
  const better = !saleType
    ? undefined
    : big
      ? (LARGE_COUNTERPART as Partial<Record<string, string>>)[saleType]
      : (SMALL_COUNTERPART as Partial<Record<string, string>>)[saleType];
  if (better && better in SALE_TYPE_DETAILS) {
    const suggested = SALE_TYPE_DETAILS[better as keyof typeof SALE_TYPE_DETAILS].name;
    checks.push(QUOTATION_SEND_CHECK_COPY.SALE_TYPE(suggested));
  }

  return checks;
};

/** The payment terms shown to the sender before every send, with the amount in front of them (prototype qSaveSend). */
export const quotationPaymentConfirmation = (quotation: IQuotation): string[] => [
  QUOTATION_PAYMENT_CONFIRM_COPY.AMOUNT(
    formatMoney(quotation.totals.pretax),
    formatMoney(quotation.totals.total),
  ),
  quotation.saleType
    ? QUOTATION_PAYMENT_CONFIRM_COPY.TERMS(saleTypeLabel(quotation.saleType))
    : QUOTATION_PAYMENT_CONFIRM_COPY.NO_TERMS,
];
