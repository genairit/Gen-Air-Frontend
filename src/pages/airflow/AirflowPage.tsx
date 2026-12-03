import { useState } from "react";
import { Box } from "@mui/material";
import Card from "../../components/Card/Card";
import { usePageStyles } from "../page.style";
import Button from "../../components/Button/Button";
import { theme } from "../../constants/theme.constants";
import TextField from "../../components/TextField/TextField";
import { SURFACE_DEPTHS } from "../../constants/surface.constant";
import SelectField from "../../components/SelectField/SelectField";
import { AIRFLOW_TYPES, AIRFLOW_VELOCITIES, calculateAirflow } from "./airflow-calculation";

const DEFAULT_FIELDS = {
  flow: "1480",
  speed: "700",
  width: "15",
  height: "",
  insulation: "5",
  type: "duct",
};
const STORAGE_KEY = "genair-airflow-inputs";

const loadFields = () => {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (
      typeof data === "object" &&
      data !== null &&
      Object.keys(DEFAULT_FIELDS).every(key => typeof Reflect.get(data, key) === "string") &&
      AIRFLOW_TYPES.some(item => item.value === Reflect.get(data, "type"))
    ) {
      return data as typeof DEFAULT_FIELDS;
    }
  } catch {
    return DEFAULT_FIELDS;
  }
  return DEFAULT_FIELDS;
};

const number = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 1 });
const format = (value: number) => number.format(value);

const fields = [
  { key: "flow", label: "ספיקה (CFM)" },
  { key: "speed", label: "מהירות רצויה (FPM)" },
  { key: "width", label: "רוחב (ס״מ)" },
  { key: "height", label: "גובה (ס״מ)" },
] as const;

const AirflowPage = () => {
  const styles = usePageStyles();
  const [input, setInput] = useState(loadFields);
  const result = calculateAirflow(input);
  const setFields = (patch: Partial<typeof DEFAULT_FIELDS>) => {
    const next = { ...input, ...patch };
    setInput(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Calculations still work when the browser disallows storage.
    }
  };
  const size = result?.size;
  const presets = AIRFLOW_VELOCITIES.map(({ label, value }) => ({
    value,
    label: `${label} · ${value} FPM`,
  }));
  const results = result && [
    { label: "שטח חתך נדרש", value: `${format(result.area)} סמ״ר` },
    ...(size
      ? [
          { label: "רוחב וגובה נטו", value: `${format(size.width)} × ${format(size.height)} ס״מ` },
          {
            label: input.type === "duct" ? "מידות מעוגלות כולל בידוד" : "מידות מעוגלות",
            value: `${format(size.grossWidth)} × ${format(size.grossHeight)} ס״מ`,
          },
          {
            label: "יחס צלעות",
            value: `1:${format(size.ratio)}`,
            note: size.ratio > 4 ? "יחס גבוה מ־1:4" : undefined,
          },
        ]
      : []),
    ...(result.velocity !== null &&
    result.velocityDifference !== null &&
    result.existingArea !== null
      ? [
          { label: "מהירות בפועל", value: `${format(result.velocity)} FPM` },
          { label: "שטח חתך קיים", value: `${format(result.existingArea)} סמ״ר` },
          {
            label: "סטייה מהמהירות הרצויה",
            value: `${format(result.velocityDifference)}%`,
            note: Math.abs(result.velocityDifference) > 10 ? "סטייה מעל 10%" : undefined,
          },
        ]
      : []),
    ...(result.diameter !== null && result.grossDiameter !== null
      ? [
          {
            label: "קוטר עגול נטו / כולל בידוד",
            value: `${format(result.diameter)} / ${format(result.grossDiameter)} ס״מ`,
          },
        ]
      : []),
  ];

  return (
    <Box sx={styles.page}>
      <Box
        sx={{
          display: "grid",
          gap: 1.5,
          gridTemplateColumns: { xs: "minmax(0,1fr)", md: "repeat(2,minmax(0,1fr))" },
          alignItems: "start",
        }}
      >
        <Card ariaLabel="נתוני ספיקה" depth={SURFACE_DEPTHS.FLAT}>
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 1 }}>
            {fields.map(({ key, label }) => (
              <TextField
                compact
                key={key}
                type="number"
                title={label}
                value={input[key]}
                onChange={value => setFields({ [key]: value })}
              />
            ))}
            <SelectField
              compact
              title="מהירויות נפוצות"
              ariaLabel="מהירויות נפוצות"
              items={[{ value: "", label: "מהירות מותאמת" }, ...presets]}
              value={presets.some(preset => preset.value === input.speed) ? input.speed : ""}
              onChange={event => {
                // CR: Choosing the custom speed option must exit the preset and allow a new speed.
                if (event.target.value) setFields({ speed: event.target.value });
              }}
            />
            <SelectField
              compact
              title="סוג חישוב"
              value={input.type}
              ariaLabel="סוג חישוב"
              onChange={event => setFields({ type: event.target.value })}
              items={AIRFLOW_TYPES.map(({ value, label }) => ({ value, label }))}
            />
            {input.type === "duct" && (
              <TextField
                compact
                type="number"
                value={input.insulation}
                title="תוספת בידוד (ס״מ)"
                onChange={insulation => setFields({ insulation })}
              />
            )}
          </Box>
          <Box sx={styles.caption}>
            הזינו רוחב או גובה לחישוב המידה השנייה. הזינו את שניהם לחישוב המהירות בפועל.
          </Box>
        </Card>

        <Card ariaLabel="תוצאות ספיקה" depth={SURFACE_DEPTHS.FLAT}>
          <Box component="h2" sx={{ m: 0, fontSize: 16 }}>
            תוצאה
          </Box>
          <Box component="dl" sx={{ m: 0, display: "grid", gap: 0.5 }}>
            {results ? (
              results.map(({ label, value, ...entry }) => (
                <Box
                  key={label}
                  sx={{
                    display: "flex",
                    gap: 1,
                    justifyContent: "space-between",
                    borderBottom: `1px solid ${theme.glass.border}`,
                    py: 0.5,
                  }}
                >
                  <Box component="dt">{label}</Box>
                  <Box component="dd" sx={{ m: 0, textAlign: "end", fontWeight: 600 }}>
                    <Box dir="ltr" component="bdi">
                      {value}
                    </Box>
                    {"note" in entry && entry.note && (
                      <Box sx={{ fontSize: 12, color: theme.palette.textMuted }}>{entry.note}</Box>
                    )}
                  </Box>
                </Box>
              ))
            ) : (
              <Box sx={{ m: 0 }} component="dd">
                הזינו ספיקה ומהירות חיוביות ומידות תקינות.
              </Box>
            )}
          </Box>
        </Card>
      </Box>
      {result && (
        <Card depth={SURFACE_DEPTHS.FLAT} ariaLabel="גובה לפי רוחבים נפוצים">
          <Box component="h2" sx={{ m: 0, fontSize: 16 }}>
            גובה לפי רוחבים נפוצים
          </Box>
          <Box sx={{ overflow: "auto", maxHeight: "min(36dvh, 340px)" }}>
            <Box
              component="table"
              sx={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "start",
                "& td,& th": {
                  textAlign: "start",
                  padding: "2px 6px",
                  borderBottom: `1px solid ${theme.glass.border}`,
                },
                "& thead": { position: "sticky", top: 0, backgroundColor: theme.palette.white },
              }}
            >
              <Box component="thead">
                <Box component="tr">
                  {["רוחב", "גובה נטו", "מידות מעוגלות", "יחס צלעות"].map(label => (
                    <Box scope="col" key={label} component="th">
                      {label}
                    </Box>
                  ))}
                </Box>
              </Box>
              <Box component="tbody">
                {result.widths.map(row => (
                  <Box
                    component="tr"
                    key={row.width}
                    sx={{ color: row.ratio > 4 ? theme.palette.textMuted : "inherit" }}
                  >
                    <Box component="td">
                      <Button
                        size="compact"
                        variant="neutral"
                        text={String(row.width)}
                        ariaLabel={`בחירת רוחב ${row.width} ס״מ`}
                        onClick={() => setFields({ width: String(row.width), height: "" })}
                      />
                    </Box>
                    <Box component="td">{format(row.height)}</Box>
                    <Box component="td">
                      <Box dir="ltr" component="bdi">
                        {format(row.grossWidth)} × {format(row.grossHeight)}
                      </Box>
                    </Box>
                    <Box component="td">
                      <Box dir="ltr" component="bdi">
                        1:{format(row.ratio)}
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Card>
      )}
    </Box>
  );
};

export default AirflowPage;
