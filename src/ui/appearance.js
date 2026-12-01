export const OFFICIAL_THEMES = Object.freeze(['ec', 'hc', 'ed', 'hd']);

export function resolveAppearance(theme, accent, prefersDark = false) {
  if (OFFICIAL_THEMES.includes(theme)) return theme;
  const family = accent === '#176b52' ? 'h' : 'e';
  const dark = theme === 'dark' || (theme === 'system' && prefersDark);
  return `${family}${dark ? 'd' : 'c'}`;
}

export function appearanceForPicker(theme, accent, prefersDark = false) {
  return theme === 'system' ? 'system' : resolveAppearance(theme, accent, prefersDark);
}
