export type TJennyWorkflow = "chat" | "estimate";

const ACTION =
  /^(?:(?:ג[׳']ני|בבקשה|אני רוצה|אני צריך|אני צריכה|תוכלי|אפשר)[,\s]+)*(?:צרי|תצרי|יצירת|ליצור|הכיני|תכיני|להכין|פתחי|תפתחי|פתיחת|לפתוח|מלאי|תמלאי|מילוי|למלא|המשיכי|תמשיכי|להמשיך)(?=\s|$)/u;

export const requestedJennyWorkflow = (prompt: string): TJennyWorkflow => {
  const text = prompt.trim();
  if (!ACTION.test(text)) return "chat";
  return /כת(?:ב|בי)\s+(?:כמויות|כמיוות)/u.test(text) ? "estimate" : "chat";
};
