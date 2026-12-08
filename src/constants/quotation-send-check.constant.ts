/** The prototype treats an order above this pretax amount as a "large" sale. */
export const LARGE_ORDER_PRETAX = 100000;

export const QUOTATION_SEND_CHECK_COPY = {
  TITLE: "רגע לפני ששולחים",
  NO_PIPE: "אין צנרת בהצעה",
  SALE_TYPE: (suggested: string) => `לפי סכום ההצעה מתאים סוג המכירה "${suggested}"`,
  CONFIRM: "זה בכוונה – בדקתי",
} as const;
