export const LIGHT_COLORS = {
  canvas: "#F8FAFC",
  surface: "#FFFFFF",
  ink: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  outline: "#C9CBD1",
  selected: "#E1EDFA",
  hover: "#EFF6FD",
  link: "#1668BD",
  disabled: "#737984",
  raisedDark: "#0F172A",
} as const;

export const DARK_COLORS: Record<keyof typeof LIGHT_COLORS, string> = {
  canvas: "#101826",
  surface: "#192537",
  ink: "#E7EEF8",
  muted: "#A7B8CB",
  border: "#34455C",
  outline: "#596D86",
  selected: "#203E60",
  hover: "#23354B",
  link: "#8AC2FA",
  disabled: "#8B9BB0",
  raisedDark: "#304863",
};

const color = (role: keyof typeof LIGHT_COLORS) => `var(--genair-${role}, ${LIGHT_COLORS[role]})`;

const PALETTE = {
  white: "#FFFFFF",
  danger: "#DE4040",
  primary: "#1668BD",
  outline: color("outline"),
  divider: color("border"),
  airBlue: color("selected"),
  charcoal: color("ink"),
  raisedDark: color("raisedDark"),
  iceWhite: color("canvas"),
  surface: color("surface"),
  link: color("link"),
  textBody: color("ink"),
  textMuted: color("muted"),
  statusBlue: "#3E7BC4",
  statusGray: "#8A8D93",
  primaryHover: "#0F5CA8",
  surfaceHover: color("hover"),
  placeholder: color("muted"),
  errorSurface: "#FFF1F0",
  sidebarMuted: "#A3A6AD",
  disabledText: color("disabled"),
  mobileNavDot: "#4A4D52",
  dangerSurface: "#FFE5E3",
  airBlueStrong: "#B8D3F2",
  airBlueOutline: "#A7C6EA",
  spinnerTrack: "#D6D7DC",
} as const;

const GLASS_BORDER = color("border");

export const theme = {
  background: {
    lightGray: color("canvas"),
    purpleGradient: "linear-gradient(135deg, #0F5CA8 0%, #1668BD 100%)",
    flippedPurpleGradient: "linear-gradient(135deg, #1668BD 0%, #0F5CA8 100%)",
  },
  colors: {
    info: "#262E3A",
    error: "#DE4040",
    white: "#FFFFFF",
    black: "#000000",
    purple: "#1668BD",
    warning: "#DEA140",
    success: "#5ADE40",
    lightPurple: "#1F7FDB",
  },
  palette: PALETTE,
  button: {
    primary: "#1668BD",
    secondary: "#E1EDFA",
  },
  border: {
    primary: "#262E3A",
    natural: color("border"),
  },
  shadow: {
    default: "#e0e0e0",
    card: "0 2px 10px rgba(15, 23, 42, 0.08)",
    secondary: "inset 0 0 0 1px rgba(16,22,26,.2), inset 0 -1px 0 rgba(16,22,26,.1)",
  },
  radius: {
    card: "22px",
    pill: "999px",
    panel: "20px",
    badge: "14px",
    checkbox: "7px",
  },
  controlHeight: {
    dense: 38,
    large: 56,
    medium: 48,
    compact: 44,
  },
  font: {
    body: "'Rubik', 'Heebo', system-ui, sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  glass: {
    edge: `inset 0 0 0 1px ${GLASS_BORDER}`,
    selectedEdge: `inset 0 0 0 1px ${PALETTE.primary}`,
    card: color("surface"),
    strong: color("surface"),
    rim: GLASS_BORDER,
    border: GLASS_BORDER,
    blur: "blur(8px)",
    shadow: "0 2px 10px rgba(15, 23, 42, 0.08)",
    shadowSmall: "0 1px 3px rgba(15, 23, 42, 0.08)",
    focus: "0 0 0 3px rgba(22, 104, 189, 0.18)",
    gradient: "linear-gradient(135deg, #0F5CA8 0%, #1668BD 100%)",
  },
  severity: {
    info: PALETTE.textMuted,
    warning: "#DEA140",
    error: PALETTE.danger,
  },
  text: {
    textfield: {
      default: color("ink"),
      disabled: color("disabled"),
    },
  },
} as const;
