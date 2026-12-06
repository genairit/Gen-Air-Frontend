export const PROJECT_BOQ_REVIEW = { PENDING: "pending", CONFIRMED: "confirmed" } as const;
export const PROJECT_BOQ_BASIS = {
  FIXED: "fixed",
  CONDITIONAL: "conditional",
  MEASUREMENT: "project_measurement",
  MANUAL: "manual",
} as const;
export type ProjectBoqBasisType = (typeof PROJECT_BOQ_BASIS)[keyof typeof PROJECT_BOQ_BASIS];
export const PROJECT_BOQ_QUANTITY_PATTERN = /^\d{1,8}(?:\.\d{1,8})?$/;
export const PROJECT_BOQ_COST_PATTERN = /^\d{1,12}(?:\.\d{1,4})?$/;
export const PURCHASE_BILL_UNIT = {
  UNIT: "unit",
  SET: "set",
  METRE: "m",
  SQUARE_METRE: "sqm",
} as const;
export const PURCHASE_BILL_UNIT_LABELS: ReadonlyMap<string, string> = new Map([
  [PURCHASE_BILL_UNIT.UNIT, "יחידה"],
  [PURCHASE_BILL_UNIT.SET, "ערכה"],
  [PURCHASE_BILL_UNIT.METRE, "מ׳"],
  [PURCHASE_BILL_UNIT.SQUARE_METRE, "מ״ר"],
]);
export const PURCHASE_BILL_LIMITS = {
  MAX_NOTES_LENGTH: 1000,
  MAX_SYSTEM_LENGTH: 200,
  MAX_COMPONENT_LENGTH: 300,
} as const;
export const PURCHASE_BILL_COPY = {
  TITLE: "כתב רכש",
  SAVE: "שמירה",
  EXPORT: "ייצוא ל-Drive",
  EXPORTING: "מייצא…",
  EXPORT_SAVE_FIRST: "יש לשמור את השינויים לפני הייצוא ל-Drive.",
  SAVING: "שומר…",
  SAVED: "כתב הרכש נשמר",
  EXPORTED: "כתב הרכש נשמר בתיקיית כתבי רכש בתיק ב-Drive",
  OPEN_FILE: "פתיחת הקובץ (בחלון חדש)",
  DIRTY: "שינויים שטרם נשמרו",
  CLEAN: "כל השינויים נשמרו",
  INVALID: "יש להשלים חומר, מערכת, רכיב וכמות בכל שורה לפני השמירה.",
  WHOLE_COUNT: "יש להזין מספר שלם ליחידות ולערכות",
  ADD_LINE: "הוספת שורה",
  REMOVE_LINE: "מחיקת שורה",
  EMPTY_TABLE: "אין עדיין שורות בכתב הרכש. אפשר להוסיף שורה או להיעזר בג׳ני במסך הראשי.",
  EMPTY_PREVIEW: "הוסיפו חומרים להצגת כתב הרכש.",
  MISSING_COST: "חסרה עלות",
  PARTIAL_TOTAL: "עלות משוערת חלקית לפני מע״מ",
  TOTAL: "עלות משוערת לפני מע״מ",
  MATERIAL: "חומר",
  MATERIAL_PLACEHOLDER: "חיפוש לפי קוד או שם",
  SYSTEM: "מערכת",
  COMPONENT: "רכיב",
  QUANTITY: "כמות",
  UNIT_COST: "עלות ליחידה ₪",
  NOTES: "הערה",
  LINE_TOTAL: "סה״כ",
  ACTIONS: "פעולות",
  PREVIEW_LABEL: "תצוגה מקדימה של כתב הרכש",
  EDITOR_LABEL: "עריכת שורות כתב הרכש",
  PANELS_LABEL: "עורך ותצוגה מקדימה",
} as const;
export const PURCHASE_BILL_JENNY_COPY = {
  CONTEXT: "מילוי כתב רכש",
  QUESTION:
    "היי! רוצה שאמלא את כתב הרכש לפי פריטי הקטלוג של התיק? אעבור על הצעות המחיר וכתבי הכמויות, והחומרים יחושבו לפי פירוט החומרים של כל פריט.",
  REPLACE_WARNING: "השורות שבטבלה יוחלפו בהצעה שלי. השינויים לא יישמרו עד שתלחצו על שמירה.",
  ACCEPT: "כן, מלאי את הטבלה",
  DECLINE: "לא, תודה",
  DECLINED: "בסדר! אפשר לפתוח אותי שוב בכל רגע.",
  WORKING: "עוברת על פריטי הקטלוג של התיק…",
  MISSING_QUANTITIES: (count: number) => `${count} שורות דורשות השלמת כמות — השלימו אותן בטבלה.`,
  UNMAPPED: (skus: string) => `לפריטים הבאים אין פירוט חומרים בקטלוג: ${skus}`,
  OPEN_EDITOR: "פתיחה בטבלת כתב הרכש",
  BILL_CHANGED:
    "כתב הרכש השתנה מאז הכנת הטיוטה. מוצגת הגרסה העדכנית. אפשר להכין טיוטה חדשה מג׳ני במסך הראשי.",
  LOADING: "טוענת את כתב הרכש…",
  RETRY: "נסו שוב",
} as const;
export const PURCHASE_BILL_QUERY_KEYS = {
  JENNY_DRAFT: (projectId: string, ticket: string) => [
    "purchase-bill-jenny-draft",
    projectId,
    ticket,
  ],
  BILL: (projectId: string) => ["project-boq", projectId],
  WORKSPACE: (projectId: string) => ["purchase-workspace", projectId],
} as const;
