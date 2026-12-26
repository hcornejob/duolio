export const DEFAULT_LANGUAGE_ID = 'en';

export const LANGUAGES = [
  {
    id: 'en',
    bcp47: 'en-US',
    label: 'Inglés',
    shortLabel: 'EN',
    fullLabel: 'Inglés (en-US)',
    flag: '🇺🇸',
    dataUrl: '/unidad_01_en.json',
    subtitle: 'Inglés Pre-A1',
  },
  {
    id: 'pt',
    bcp47: 'pt-BR',
    label: 'Portugués',
    shortLabel: 'PT',
    fullLabel: 'Portugués (pt-BR)',
    flag: '🇧🇷',
    dataUrl: '/unidad_01_pt.json',
    subtitle: 'Portugués Pre-A1',
  },
  {
    id: 'fr',
    bcp47: 'fr-FR',
    label: 'Francés',
    shortLabel: 'FR',
    fullLabel: 'Francés (fr-FR)',
    flag: '🇫🇷',
    subtitle: 'Francés Pre-A1',
  },
];

const LANGUAGE_MAP = new Map(LANGUAGES.map((lang) => [lang.id, lang]));

export function normalizeLanguageKey(lang) {
  if (!lang || typeof lang !== 'string') return DEFAULT_LANGUAGE_ID;
  const lower = lang.toLowerCase();
  if (lower === 'pt' || lower.startsWith('pt-')) return 'pt';
  if (lower === 'fr' || lower.startsWith('fr-')) return 'fr';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return DEFAULT_LANGUAGE_ID;
}

export function getValidLanguageId(langId) {
  const normalized = normalizeLanguageKey(langId);
  return LANGUAGE_MAP.has(normalized) ? normalized : DEFAULT_LANGUAGE_ID;
}

export function getLanguageConfig(langId) {
  return LANGUAGE_MAP.get(getValidLanguageId(langId));
}
