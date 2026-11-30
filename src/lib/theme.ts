export type ThemeKey = 'silent' | 'frost';

export const THEMES: { key: ThemeKey; label: string; swatch: string }[] = [
  { key: 'silent', label: 'SILENT CITY · 橙红', swatch: '#e35f3f' },
  { key: 'frost', label: '原冷银', swatch: '#cfd9de' },
];

const THEME_KEY = 'exoplanet_theme_v1';

export function readTheme(): ThemeKey {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === 'silent' || v === 'frost') return v;
  } catch { /* 隐私模式下忽略 */ }
  return 'silent';
}

export function applyTheme(key: ThemeKey) {
  document.documentElement.dataset.theme = key;
  try { localStorage.setItem(THEME_KEY, key); } catch { /* 忽略 */ }
}

/** 读取当前主题下的 CSS 变量值，供图表使用 */
export function themeColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
