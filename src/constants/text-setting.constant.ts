export interface ITextSettingField {
  id: string;
  label: string;
  rows?: number;
  hint?: string;
}

export interface ITextSettingGroup {
  key: string;
  title: string;
  subtitle: string;
  scalarRows?: number;
  scalarLabel?: string;
  /** A group with no fields holds one plain text value (the quote terms). */
  fields: ITextSettingField[];
}

/** Keys are the ones the backend accepts (APP_SETTING_KEYS); wording and fields follow the prototype settings tabs. */
export const TEXT_SETTING_GROUPS: ITextSettingGroup[] = [
  {
    key: "company",
    title: "פרטי החברה",
    subtitle: "מופיעים בראש הצעת המחיר ובמיילים",
    fields: [
      { id: "name", label: "שם החברה" },
      { id: "street", label: "רחוב" },
      { id: "city", label: "עיר ומיקוד" },
      { id: "phone", label: "טלפון" },
      { id: "email", label: "מייל" },
      { id: "vat", label: "ח.פ" },
    ],
  },
  {
    key: "quoteTerms",
    title: "תנאים כלליים להצעה",
    subtitle: 'כל פסקה מתחילה בכותרת. "תנאי תשלום" מוחלף לפי סוג המכירה בהצעה',
    fields: [],
    scalarLabel: "תנאים כלליים",
    scalarRows: 14,
  },
  {
    key: "mailTemplates",
    title: "תבניות מייל",
    subtitle: "אפשר להשתמש ב־{לקוח} {מספר} {פרויקט} {סכום} {חתימה}. חלק ריק מדולג",
    fields: [
      { id: "quoteEmailSubject", label: "נושא מייל הצעה" },
      { id: "quoteEmail", label: "מייל הצעה", rows: 6 },
      { id: "planApproval", label: "תוכנית ללקוח לאישור", rows: 4 },
      { id: "executionSubject", label: "נושא מייל לביצוע" },
      { id: "executionBody", label: "גוף מייל לביצוע", rows: 8 },
      { id: "defaultCc", label: "העתק קבוע למיילי ביצוע" },
    ],
  },
];

export const TEXT_SETTING_COPY = {
  SAVE: "שמירה",
  SAVED: "נשמר",
  ERROR: "השמירה נכשלה. נסו שוב.",
} as const;
