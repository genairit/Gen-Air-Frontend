export const AIRFLOW_TYPES = [
  { value: "duct", label: "תעלת פח", factor: 1 },
  { value: "dcl", label: "תריס DCL", factor: 1.4 },
  { value: "slt", label: "תריס SLT", factor: 1.6 },
  { value: "rona", label: "תריס רונה", factor: 0.6 },
  { value: "cross", label: "שתי וערב", factor: 0.8 },
] as const;

export const AIRFLOW_VELOCITIES = [
  { label: "תעלת אספקה ראשית", value: "900" },
  { label: "תעלת אוויר חוזר", value: "700" },
  { label: "גריל אספקה", value: "450" },
  { label: "גריל אוויר חוזר", value: "350" },
];

export const AIRFLOW_WIDTHS = [
  10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 120, 140, 160, 180, 200,
];
const CM2_PER_SQUARE_FOOT = 10000 / 10.8;

export const calculateAirflow = ({
  flow,
  speed,
  width,
  height,
  insulation,
  type,
}: {
  flow: string;
  speed: string;
  width: string;
  height: string;
  insulation: string;
  type: string;
}) => {
  const selected = AIRFLOW_TYPES.find(item => item.value === type);
  const cfm = Number(flow);
  const fpm = Number(speed);
  const w = Number(width);
  const h = Number(height);
  const addition = selected?.value === "duct" ? Number(insulation) : 0;
  if (
    !selected ||
    ![cfm, fpm, w, h, addition].every(value => Number.isFinite(value) && value >= 0) ||
    cfm === 0 ||
    fpm === 0
  )
    return null;

  // CR: Reject non-finite computed results and cover forward/reverse sizing, factors, and invalid inputs with calculator tests.
  const area = (cfm / fpm) * CM2_PER_SQUARE_FOOT;
  const adjusted = area * selected.factor;
  const dimensions = (netWidth: number, netHeight: number) => ({
    width: netWidth,
    height: netHeight,
    grossWidth: Math.ceil(netWidth) + addition,
    grossHeight: Math.ceil(netHeight) + addition,
    ratio: Math.max(netWidth, netHeight) / Math.min(netWidth, netHeight),
  });
  const velocityMode = w > 0 && h > 0;
  const velocity = velocityMode ? (cfm * CM2_PER_SQUARE_FOOT * selected.factor) / (w * h) : null;
  const size = velocityMode
    ? null
    : w > 0
      ? dimensions(w, adjusted / w)
      : h > 0
        ? dimensions(adjusted / h, h)
        : null;
  const diameter = selected.value === "duct" ? Math.ceil(Math.sqrt((4 * area) / Math.PI)) : null;

  const result = {
    area,
    size,
    velocity,
    diameter,
    grossDiameter: diameter === null ? null : diameter + addition,
    existingArea: velocityMode ? (w * h) / selected.factor : null,
    velocityDifference: velocity === null ? null : ((velocity - fpm) / fpm) * 100,
    widths: AIRFLOW_WIDTHS.map(commonWidth => dimensions(commonWidth, adjusted / commonWidth)),
  };
  const allValues = [
    area,
    velocity,
    diameter,
    result.grossDiameter,
    result.existingArea,
    result.velocityDifference,
    ...Object.values(size ?? {}),
    ...result.widths.flatMap(row => Object.values(row)),
  ];
  return allValues.every(value => value === null || Number.isFinite(value)) ? result : null;
};
