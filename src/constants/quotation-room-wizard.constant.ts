/** A unit may be up to 3% under the room's need (prototype autoPick uses btu * 0.97). */
export const ROOM_UNIT_TOLERANCE = 0.97;

export const ROOM_WIZARD_MAX_ROOMS = 40;

/** Largest page the catalogue search returns, so the right-sized indoor unit is among the candidates. */
export const ROOM_WIZARD_CATALOGUE_LIMIT = 100;

export const ROOM_WIZARD_COPY = {
  TITLE: "אשף חדרים",
  SUBTITLE: "שורה לכל חדר: שם וה־BTU הנדרש. היחידה הקטנה ביותר שמספיקה נבחרת מהקטלוג.",
  SECTION: "מערכת",
  ROOMS: "חדרים",
  ROOMS_HINT: "לדוגמה: סלון 18000",
  PREVIEW: "יחידות שנבחרו",
  ADD: "הוספת יחידות פנים",
  NO_UNIT: "לא נמצאה יחידה בקטלוג עבור",
  NO_ROOMS: "הכניסו לפחות חדר אחד עם BTU",
  LOAD_ERROR: "הקטלוג לא נטען, נסו שוב",
  MADE_OF: "חדרים",
} as const;
