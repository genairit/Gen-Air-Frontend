export const CLIENT_KINDS = {
  PRIVATE: "private",
  DEVELOPER: "developer",
  CONTRACTOR: "contractor",
  ARCHITECT: "architect",
  INSTITUTION: "institution",
} as const;

export type ClientKindType = (typeof CLIENT_KINDS)[keyof typeof CLIENT_KINDS];

export const CLIENT_KIND_LABELS: Record<ClientKindType, string> = {
  private: "פרטי",
  developer: "יזם",
  contractor: "קבלן",
  architect: "אדריכל",
  institution: "מוסד",
};

export const CLIENT_KIND_VALUES = Object.values(CLIENT_KINDS);

export const CLIENT_KIND_OPTIONS = CLIENT_KIND_VALUES.map(id => ({
  id,
  label: CLIENT_KIND_LABELS[id],
}));

export const CLIENT_KIND_COPY = { TITLE: "סוג לקוח (יזם / קבלן / ...)", NONE: "לא נבחר" } as const;

export const isClientKind = (value: unknown): value is ClientKindType =>
  typeof value === "string" && (CLIENT_KIND_VALUES as string[]).includes(value);
