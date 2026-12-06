/**
 * Design token constants (canonical CSS variables: design/tokens.css at repo root).
 * Use `tokens.css` from this package for a portable import path in apps.
 */
export const tokensCssImport = "@codelab/ui-tokens/tokens.css";

/** Repo-root path for tooling (e.g. Storybook, Figma sync). */
export const canonicalTokensCssPath = "design/tokens.css";

export const colors = {
  dark: {
    surface: "#15202b",
    surfaceContainer: "#1b2836",
    surfaceContainerHigh: "#243447",
    onSurface: "#ffffff",
    onSurfaceVariant: "#b0bec5",
    primary: "#04aa6d",
    onPrimary: "#003821",
    primaryContainer: "#026b45",
    secondary: "#ffc300",
    outline: "#3a4a5a",
    error: "#ef5350",
    focusRing: "#7cffcb",
  },
  light: {
    surface: "#f4f7f5",
    primary: "#048a5a",
    onSurface: "#15202b",
  },
} as const;

export const radius = {
  default: "0.5rem",
} as const;