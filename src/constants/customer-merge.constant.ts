export const CUSTOMER_MERGE_COPY = {
  TITLE: "איחוד כפילויות",
  SUBTITLE: "הלקוח שנבחר נמחק וכל הפרויקטים, ההצעות, המשימות ואנשי הקשר שלו עוברים ללקוח הזה.",
  PICK: "לקוח כפול לאיחוד",
  PLACEHOLDER: "חיפוש הלקוח הכפול...",
  CONFIRM: "אני מבין שהלקוח הכפול יימחק ולא ניתן לבטל את האיחוד",
  ACTION: "איחוד לתוך לקוח זה",
  DONE: (result: { projects: number; quotations: number; tasks: number; contacts: number }) =>
    `אוחד: ${result.projects} פרויקטים · ${result.quotations} הצעות · ${result.tasks} משימות · ${result.contacts} אנשי קשר`,
} as const;
