export const THEME_STORAGE_KEY = 'duolio_theme_v1';
export const DEFAULT_THEME_ID = 'duolio';

export const THEMES = [
  {
    id: 'duolio',
    name: 'DuoLio (Base)',
    mode: 'Claro',
    bg: '#FAF6EE',
    surface: '#FFFFFF',
    primary: '#F07B1E',
    accent: '#17B5C2',
  },
  {
    id: 'rojinegro',
    name: 'Rojinegro',
    mode: 'Oscuro',
    bg: '#141418',
    surface: '#1F1F26',
    primary: '#DC2626',
    accent: '#E4E4E7',
  },
  {
    id: 'amarillo_azul',
    name: 'Sol y Mar',
    mode: 'Claro',
    bg: '#FFFDF5',
    surface: '#FFFFFF',
    primary: '#F5B800',
    accent: '#1D4ED8',
  },
  {
    id: 'morado_oscuro',
    name: 'Morado Real',
    mode: 'Claro',
    bg: '#F5F3FF',
    surface: '#FFFFFF',
    primary: '#4C1D95',
    accent: '#27AA36',
  },
  {
    id: 'negro_morado',
    name: 'Sombra Violeta',
    mode: 'Oscuro',
    bg: '#0D0D12',
    surface: '#181822',
    primary: '#8B5CF6',
    accent: '#C4B5FD',
  },
  {
    id: 'rosa',
    name: 'Rosa Brisa',
    mode: 'Claro',
    bg: '#FFF5F7',
    surface: '#FFFFFF',
    primary: '#E85D88',
    accent: '#38B2AC',
  },
  {
    id: 'oceano',
    name: 'Océano',
    mode: 'Claro',
    bg: '#F0F9FF',
    surface: '#FFFFFF',
    primary: '#0284C7',
    accent: '#06B6D4',
  },
];

const THEME_MAP = new Map(THEMES.map((theme) => [theme.id, theme]));

export function getValidThemeId(themeId) {
  return THEME_MAP.has(themeId) ? themeId : DEFAULT_THEME_ID;
}

export function loadTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return getValidThemeId(saved);
  } catch {
    return DEFAULT_THEME_ID;
  }
}

export function applyTheme(themeId) {
  const validId = getValidThemeId(themeId);
  const theme = THEME_MAP.get(validId);

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', validId);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && theme) {
      metaTheme.setAttribute('content', theme.primary);
    }
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, validId);
  } catch {
    // Ignorar errores de almacenamiento en modo privado
  }

  return validId;
}
