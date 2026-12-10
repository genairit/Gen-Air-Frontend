/** The prototype treats an order above this pretax amount as a "large" sale. */
export const LARGE_ORDER_PRETAX = 100000;

export const QUOTATION_SEND_CHECK_COPY = {
  TITLE: "רגע לפני ששולחים",
  SPECIAL_NEED: (name: string) => `בהערות הפרויקט כתוב "${name}" ואין שורה כזו בהצעה`,
  NO_MAMAD: 'בבניין יש התקן עומ"ר ואין שורת ממ"ד',
  NO_PIPE: "אין צנרת בהצעה",
  NO_CREDIT: "הצעה לדירה בבנייה רוויה – לא בוצע זיכוי ללקוח (זיכוי יזם / 50%)",
  SALE_TYPE: (suggested: string) => `לפי סכום ההצעה מתאים סוג המכירה "${suggested}"`,
  CONFIRM: "זה בכוונה – בדקתי",
} as const;

export const QUOTATION_PAYMENT_CONFIRM_COPY = {
  TITLE: "אישור תנאי תשלום לפני שליחה",
  AMOUNT: (pretax: string, total: string) => `סכום ההצעה: ${pretax} לפני מע״מ · ${total} כולל מע״מ`,
  TERMS: (label: string) => `תנאי התשלום: ${label}`,
  NO_TERMS: "לא נבחר סוג מכירה בהצעה",
  CHANGE_HINT: "לשינוי תנאי התשלום יש לערוך את ההצעה (היא תחזור לטיוטה ותאושר מחדש)",
  CONFIRM: "תנאי התשלום נבדקו",
} as const;

export const QUOTATION_SEND_COPY = {
  TITLE: "העתק (CC)",
  HINT: "אפשר להוסיף כתובות נוספות, מופרדות בפסיק. הן יופיעו בהעתק של המייל",
  INVALID: "יש כתובת דוא״ל שאינה תקינה",
} as const;
