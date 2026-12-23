/** The interface colors a theme file may set (spec §5). Buy, sell, paper and real-money colors
 * are not among them, so a theme can never make a sell look like a buy. */
export const THEME_TOKENS = [
  "bg",
  "surface",
  "surface2",
  "border",
  "text",
  "muted",
  "accent",
] as const;
export type ThemeToken = (typeof THEME_TOKENS)[number];
export type ThemeFile = Partial<Record<ThemeToken, string>>;

/** What the host cuts off or refuses (spec §4.3). */
export const LIMITS = {
  /** Time for `activate`, a report section or an overlay to answer. Commands have no limit. */
  answerMs: 5000,
  /** Time `deactivate` has before the sandbox is removed. */
  deactivateMs: 1000,
  /** Canvas operations recorded per overlay and draw; later ones are dropped. */
  overlayOperations: 5000,
  /** Blocks shown per report section, and rows shown per table block. */
  reportBlocks: 50,
  tableRows: 200,
  /** Characters kept of one log message. */
  logCharacters: 2000,
  /** Bytes of one package file. */
  fileBytes: 512 * 1024,
} as const;
