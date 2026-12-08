import { ICON_NAMES } from "./icon.constant";
import { generatePath, type Params } from "react-router-dom";
import { ROUTE_PARAMS, ROUTE_PATHS } from "./routes.constant";
import { PROJECT_TAB_PARAM, PROJECT_TABS } from "./project-workspace.constant";
import type { IBackLinkRoute, INavigationItem } from "../interfaces/navigation-item.interface";

export const APP_NAVIGATION_ITEMS: INavigationItem[] = [
  { id: ROUTE_PATHS.DASHBOARD, label: "לוח בקרה", icon: ICON_NAMES.PROGRESS },
  { id: ROUTE_PATHS.HOME, label: "התיקים שלי", icon: ICON_NAMES.HOME },
  { id: ROUTE_PATHS.TASKS, label: "משימות", icon: ICON_NAMES.TASKS },
  { id: ROUTE_PATHS.BOARD, label: "פרויקטים", icon: ICON_NAMES.PROJECTS },
  { id: ROUTE_PATHS.QUOTATIONS, label: "הצעות מחיר", icon: ICON_NAMES.DOCUMENT },
  { id: ROUTE_PATHS.CUSTOMERS, label: "לקוחות", icon: ICON_NAMES.CUSTOMER },
  { id: ROUTE_PATHS.CONTACTS, label: "אנשי קשר", icon: ICON_NAMES.CONTACTS },
  { id: ROUTE_PATHS.AIRFLOW, label: "מחשבון CFM", icon: ICON_NAMES.AIR },
  { id: ROUTE_PATHS.PLANS, label: "תוכניות", icon: ICON_NAMES.DOCUMENT },
  { id: ROUTE_PATHS.BOQS, label: "כתבי כמויות", icon: ICON_NAMES.DOCUMENT },
  { id: ROUTE_PATHS.FINANCE, label: "כספים", icon: ICON_NAMES.INVOICE },
  { id: ROUTE_PATHS.STOCK, label: "מלאי במחסן", icon: ICON_NAMES.PROJECT_FOLDER },
  { id: ROUTE_PATHS.PURCHASING, label: "רכש", icon: ICON_NAMES.GDRIVE },
  { id: ROUTE_PATHS.CATALOGUE, label: "כרטיס פריט", icon: ICON_NAMES.HVAC },
  { id: ROUTE_PATHS.EMPLOYEES, label: "ניהול עובדים", icon: ICON_NAMES.CONTACTS },
  { id: ROUTE_PATHS.TRACKING, label: "מעקב", icon: ICON_NAMES.TASKS },
  { id: ROUTE_PATHS.TRASH, label: "סל מחזור", icon: ICON_NAMES.DELETE },
  { id: ROUTE_PATHS.SETTINGS, label: "הגדרות", icon: ICON_NAMES.SETTINGS },
];

export const MOBILE_NAVIGATION_ITEMS: INavigationItem[] = [
  { id: ROUTE_PATHS.HOME, label: "התיקים שלי", icon: ICON_NAMES.HOME },
  { id: ROUTE_PATHS.TASKS, label: "משימות", icon: ICON_NAMES.TASKS },
  { id: ROUTE_PATHS.BOARD, label: "פרויקטים", icon: ICON_NAMES.PROJECTS },
  { id: ROUTE_PATHS.CUSTOMERS, label: "לקוחות", icon: ICON_NAMES.CUSTOMER },
  { id: ROUTE_PATHS.CONTACTS, label: "אנשי קשר", icon: ICON_NAMES.CONTACTS },
  { id: ROUTE_PATHS.CATALOGUE, label: "כרטיס פריט", icon: ICON_NAMES.HVAC },
  { id: ROUTE_PATHS.EMPLOYEES, label: "עובדים", icon: ICON_NAMES.CONTACTS },
  { id: ROUTE_PATHS.SETTINGS, label: "הגדרות", icon: ICON_NAMES.SETTINGS },
  { id: ROUTE_PATHS.LOGIN, label: "יציאה", icon: ICON_NAMES.LOGOUT },
];

export const PAGE_TITLE_BY_ROUTE: Record<string, string> = {
  [ROUTE_PATHS.HOME]: "התיקים שלי",
  [ROUTE_PATHS.CATALOGUE]: "כרטיס פריט",
  [ROUTE_PATHS.QUOTATIONS]: "הצעות מחיר",
  [ROUTE_PATHS.STOCK]: "מלאי במחסן",
  [ROUTE_PATHS.PURCHASING]: "רכש",
  [ROUTE_PATHS.PLANS]: "תוכניות",
  [ROUTE_PATHS.BOQS]: "כתבי כמויות",
  [ROUTE_PATHS.FINANCE]: "כספים",
  [ROUTE_PATHS.DASHBOARD]: "לוח בקרה",
  [ROUTE_PATHS.TRASH]: "סל מחזור",
  [ROUTE_PATHS.TRACKING]: "מעקב",
  [ROUTE_PATHS.QUOTATION_CLONE]: "שכפול הצעת מחיר",
  [ROUTE_PATHS.PROJECT_QUOTATION_CREATE]: "הצעת מחיר חדשה",
  [ROUTE_PATHS.QUOTATION]: "הצעת מחיר",
  [ROUTE_PATHS.BOARD]: "פרויקטים",
  [ROUTE_PATHS.AIRFLOW]: "מחשבון CFM",
  [ROUTE_PATHS.ENGINEERING_ESTIMATES]: "כתבי כמויות",
  [ROUTE_PATHS.PROJECT_BOQS]: "כתבי רכש",
  [ROUTE_PATHS.PROJECT_BOQ]: "כתב רכש לתיק",
  [ROUTE_PATHS.PROJECT]: "תצוגת תיק",
  [ROUTE_PATHS.NEW_PROJECT]: "יצירת תיק חדש",
  [ROUTE_PATHS.EDIT_PROJECT]: "עריכת תיק",
  [ROUTE_PATHS.NEW_APARTMENT]: "הוספת דירה",
  [ROUTE_PATHS.TASKS]: "משימות",
  [ROUTE_PATHS.TASK]: "תצוגת משימה",
  [ROUTE_PATHS.NEW_TASK]: "משימה חדשה",
  [ROUTE_PATHS.APARTMENT]: "תצוגת דירה",
  [ROUTE_PATHS.SETTINGS]: "הגדרות מערכת",
  [ROUTE_PATHS.EMPLOYEES]: "ניהול עובדים",
  [ROUTE_PATHS.CONTACTS]: "אנשי קשר",
  [ROUTE_PATHS.CUSTOMERS]: "לקוחות",
  [ROUTE_PATHS.NEW_CUSTOMER]: "לקוח חדש",
  [ROUTE_PATHS.CUSTOMER]: "כרטיס לקוח",
  [ROUTE_PATHS.COMPONENTS]: "ספריית רכיבים",
};

export const PAGE_SUBTITLE_BY_ROUTE: Record<string, string> = {
  [ROUTE_PATHS.QUOTATIONS]: "כל הצעות המחיר של כל הפרויקטים",
  [ROUTE_PATHS.STOCK]: "מה יש במחסן, כמויות ומיקום",
  [ROUTE_PATHS.PURCHASING]: "פרויקטים עם תיקיית רכש בדרייב",
  [ROUTE_PATHS.PLANS]: "כל התוכניות של כל הפרויקטים",
  [ROUTE_PATHS.BOQS]: "כל כתבי הכמויות של כל הפרויקטים",
  [ROUTE_PATHS.FINANCE]: "הזמנות, חשבונות ויתרות לגבייה",
  [ROUTE_PATHS.DASHBOARD]: "גבייה והתקדמות פרויקטים במבט אחד",
  [ROUTE_PATHS.TRASH]: "פריטים שנמחקו – אפשר לשחזר",
  [ROUTE_PATHS.TRACKING]: "משימות פתוחות לפי עובד וסוג, והצעות לפי סטטוס",
  [ROUTE_PATHS.BOARD]: "כל הפרויקטים והבניינים",
  [ROUTE_PATHS.AIRFLOW]: "חישוב ספיקות אוויר",
  [ROUTE_PATHS.TASKS]: "כל משימה מקושרת ללקוח, פרויקט או דירה",
  [ROUTE_PATHS.CONTACTS]: "כל איש קשר נשמר פעם אחת ומקושר לכל המקומות",
  [ROUTE_PATHS.CATALOGUE]: "מחירי לקוח לפני מע״מ",
  [ROUTE_PATHS.SETTINGS]: "רשימות, נוסחים, מחירונים ומבנה תיקיות",
  [ROUTE_PATHS.ENGINEERING_ESTIMATES]: "כל כתבי הכמויות של כל הפרויקטים",
};

export const ACTIVE_NAVIGATION_BY_ROUTE: Record<string, string> = {
  [ROUTE_PATHS.HOME]: ROUTE_PATHS.HOME,
  [ROUTE_PATHS.CATALOGUE]: ROUTE_PATHS.CATALOGUE,
  [ROUTE_PATHS.QUOTATIONS]: ROUTE_PATHS.QUOTATIONS,
  [ROUTE_PATHS.STOCK]: ROUTE_PATHS.STOCK,
  [ROUTE_PATHS.PURCHASING]: ROUTE_PATHS.PURCHASING,
  [ROUTE_PATHS.PLANS]: ROUTE_PATHS.PLANS,
  [ROUTE_PATHS.BOQS]: ROUTE_PATHS.BOQS,
  [ROUTE_PATHS.FINANCE]: ROUTE_PATHS.FINANCE,
  [ROUTE_PATHS.DASHBOARD]: ROUTE_PATHS.DASHBOARD,
  [ROUTE_PATHS.TRASH]: ROUTE_PATHS.TRASH,
  [ROUTE_PATHS.TRACKING]: ROUTE_PATHS.TRACKING,
  [ROUTE_PATHS.QUOTATION]: ROUTE_PATHS.QUOTATIONS,
  [ROUTE_PATHS.QUOTATION_CLONE]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.PROJECT_QUOTATION_CREATE]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.BOARD]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.AIRFLOW]: ROUTE_PATHS.AIRFLOW,
  [ROUTE_PATHS.ENGINEERING_ESTIMATES]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.PROJECT_BOQS]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.PROJECT_BOQ]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.PROJECT]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.NEW_PROJECT]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.EDIT_PROJECT]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.NEW_APARTMENT]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.TASKS]: ROUTE_PATHS.TASKS,
  [ROUTE_PATHS.TASK]: ROUTE_PATHS.TASKS,
  [ROUTE_PATHS.NEW_TASK]: ROUTE_PATHS.TASKS,
  [ROUTE_PATHS.APARTMENT]: ROUTE_PATHS.BOARD,
  [ROUTE_PATHS.SETTINGS]: ROUTE_PATHS.SETTINGS,
  [ROUTE_PATHS.EMPLOYEES]: ROUTE_PATHS.EMPLOYEES,
  [ROUTE_PATHS.CONTACTS]: ROUTE_PATHS.CONTACTS,
  [ROUTE_PATHS.CUSTOMERS]: ROUTE_PATHS.CUSTOMERS,
  [ROUTE_PATHS.NEW_CUSTOMER]: ROUTE_PATHS.CUSTOMERS,
  [ROUTE_PATHS.CUSTOMER]: ROUTE_PATHS.CUSTOMERS,
  [ROUTE_PATHS.COMPONENTS]: ROUTE_PATHS.BOARD,
};

export const buildProjectQuotationCreatePath = (projectId: string) =>
  generatePath(ROUTE_PATHS.PROJECT_QUOTATION_CREATE, { projectId });

export const buildQuotationClonePath = (quotationId: string) =>
  generatePath(ROUTE_PATHS.QUOTATION_CLONE, { quotationId });

export const BRAND = {
  TITLE: "GENAIR",
  SECTION_TITLE: "פלטפורמת תפעול",
} as const;

export const NAVIGATION_LABELS = {
  BACK_TO_HOME: "חזרה לתיקים שלי",
  LOGOUT: "התנתק",
  BACK_TO_PROJECT: "חזרה לתיק",
  BACK_TO_ORDERS: "חזרה להזמנות",
  BACK_TO_QUOTATIONS: "חזרה להצעות מחיר",
  BACK_TO_BOARD: "חזרה לתיקים",
  BACK_TO_CUSTOMERS: "חזרה ללקוחות",
  BACK_TO_BUILDING: "חזרה לבניין",
  BACK_TO_TASKS: "חזרה למשימות",
} as const;

const toBuildingPath = (params: Params) =>
  generatePath(ROUTE_PATHS.PROJECT, { projectId: params[ROUTE_PARAMS.PROJECT_ID] ?? "" });

export const BACK_LINK_BY_ROUTE: Record<string, IBackLinkRoute> = {
  [ROUTE_PATHS.PROJECT_BOQ]: {
    label: "חזרה לכתבי רכש",
    buildPath: params =>
      `${toBuildingPath(params)}?${PROJECT_TAB_PARAM}=${PROJECT_TABS.purchase.id}`,
  },
  [ROUTE_PATHS.QUOTATION_CLONE]: {
    label: "חזרה להצעת המקור",
    buildPath: params =>
      generatePath(ROUTE_PATHS.QUOTATION, { quotationId: params.quotationId ?? "" }),
  },
  [ROUTE_PATHS.NEW_CUSTOMER]: {
    label: NAVIGATION_LABELS.BACK_TO_CUSTOMERS,
    buildPath: () => ROUTE_PATHS.CUSTOMERS,
  },
  [ROUTE_PATHS.PROJECT]: {
    label: NAVIGATION_LABELS.BACK_TO_BOARD,
    buildPath: () => ROUTE_PATHS.BOARD,
  },
  [ROUTE_PATHS.CUSTOMER]: {
    label: NAVIGATION_LABELS.BACK_TO_CUSTOMERS,
    buildPath: () => ROUTE_PATHS.CUSTOMERS,
  },
  [ROUTE_PATHS.TASK]: {
    label: NAVIGATION_LABELS.BACK_TO_TASKS,
    buildPath: () => ROUTE_PATHS.TASKS,
  },
  [ROUTE_PATHS.NEW_TASK]: {
    label: NAVIGATION_LABELS.BACK_TO_TASKS,
    buildPath: () => ROUTE_PATHS.TASKS,
  },
  [ROUTE_PATHS.NEW_APARTMENT]: {
    buildPath: toBuildingPath,
    label: NAVIGATION_LABELS.BACK_TO_BUILDING,
  },
  [ROUTE_PATHS.APARTMENT]: {
    buildPath: toBuildingPath,
    label: NAVIGATION_LABELS.BACK_TO_BUILDING,
  },
};
