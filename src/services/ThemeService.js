export const THEMES = [
  { id: 'midnight-purple', name: 'MIDNIGHT PURPLE', background: '#0B0D12', surface: '#141821', accent: '#8B5CF6', secondary: '#3B82F6', text: '#F8FAFC' },
  { id: 'cyber-neon', name: 'CYBER NEON', background: '#080D0F', surface: '#101A1D', accent: '#00F5D4', secondary: '#39FF14', text: '#F0FDFB' },
  { id: 'ocean-blue', name: 'OCEAN BLUE', background: '#071521', surface: '#102536', accent: '#00B4D8', secondary: '#0077B6', text: '#EAF6FF' },
  { id: 'crimson-red', name: 'CRIMSON RED', background: '#120B0D', surface: '#211316', accent: '#EF4444', secondary: '#B91C1C', text: '#FFF1F2' },
  { id: 'emerald', name: 'EMERALD', background: '#07130F', surface: '#10231B', accent: '#10B981', secondary: '#059669', text: '#ECFDF5' },
  { id: 'sunset', name: 'SUNSET', background: '#180D13', surface: '#28151E', accent: '#F97316', secondary: '#EC4899', text: '#FFF7ED' },
  { id: 'arctic', name: 'ARCTIC', background: '#F1F5F9', surface: '#FFFFFF', accent: '#2563EB', secondary: '#06B6D4', text: '#0F172A' },
  { id: 'gold-luxury', name: 'GOLD LUXURY', background: '#0D0D0D', surface: '#191919', accent: '#D4AF37', secondary: '#BFA15F', text: '#F5F5F0' }
];

export const DEFAULT_THEME_ID = 'midnight-purple';
export const THEME_STORAGE_KEY = 'callmegame-theme';

export function isValidThemeId(themeId) {
  return THEMES.some((theme) => theme.id === themeId);
}

export function getSavedThemeId() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemeId(saved) ? saved : DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
}

export function applyTheme(themeId) {
  const validId = isValidThemeId(themeId) ? themeId : DEFAULT_THEME_ID;
  document.documentElement.dataset.theme = validId;
  document.documentElement.style.colorScheme = validId === 'arctic' ? 'light' : 'dark';

  const theme = THEMES.find((item) => item.id === validId) || THEMES[0];
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) themeColorMeta.setAttribute('content', theme.background);

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, validId);
  } catch (error) {
    console.warn('Le thème ne peut pas être sauvegardé localement:', error);
  }

  window.dispatchEvent(new CustomEvent('callmegame-theme-change', {
    detail: { themeId: validId }
  }));
  return validId;
}

export function initializeTheme() {
  return applyTheme(getSavedThemeId());
}
