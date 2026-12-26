import { DEFAULT_LANGUAGE_ID, normalizeLanguageKey } from './languages.js';
import { getValidThemeId } from './themes.js';
import { supabase } from './supabase.js';

export const FAMILY_STORAGE_KEY = 'duolio_family_v1';
export const DEFAULT_WEEKLY_GOAL = 250;

export const INITIAL_PROFILES = [
  {
    id: 'hugo',
    name: 'Hugo',
    avatarId: 'avatar_hugo_base',
    theme: 'duolio',
  },
  {
    id: 'kiara',
    name: 'Kiara',
    avatarId: 'avatar_kiara_base',
    theme: 'rosa',
  },
  {
    id: 'mathi',
    name: 'Mathi',
    avatarId: 'avatar_mathi_base',
    theme: 'negro_morado',
  },
  {
    id: 'teo',
    name: 'Teo',
    avatarId: 'avatar_teo_base',
    theme: 'morado_oscuro',
  },
  {
    id: 'noe',
    name: 'Noe',
    avatarId: 'avatar_noe_base',
    theme: 'amarillo_azul',
  },
];

/**
 * Devuelve una fecha local en formato YYYY-MM-DD.
 */
export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayDateString(today = new Date()) {
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  return getLocalDateString(yesterday);
}

/**
 * Devuelve el lunes local de la semana actual en formato YYYY-MM-DD.
 */
export function getCurrentWeekKey(date = new Date()) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0 = domingo, 1 = lunes, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return getLocalDateString(copy);
}

function createFreshProfile(seed, weekKey = getCurrentWeekKey()) {
  return {
    id: seed.id,
    name: seed.name,
    avatarId: seed.avatarId,
    theme: getValidThemeId(seed.theme),
    language: DEFAULT_LANGUAGE_ID,
    completedByLanguage: { en: [], pt: [], fr: [] },
    totalXp: 0,
    weeklyXp: 0,
    weekKey,
    streak: 0,
    lastCompletedDate: null,
  };
}

function normalizeCompletedByLanguage(raw) {
  const result = { en: [], pt: [], fr: [] };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;

  for (const [key, list] of Object.entries(raw)) {
    if (!Array.isArray(list)) continue;
    const normKey = normalizeLanguageKey(key);
    const merged = new Set([
      ...result[normKey],
      ...list.filter((item) => typeof item === 'string'),
    ]);
    result[normKey] = Array.from(merged);
  }
  return result;
}

function normalizeProfile(rawProfile, seed, today, yesterday, currentWeekKey) {
  const base = createFreshProfile(seed, currentWeekKey);
  if (!rawProfile || typeof rawProfile !== 'object') return base;

  const name =
    typeof rawProfile.name === 'string' && rawProfile.name.trim()
      ? rawProfile.name.trim()
      : base.name;
  const avatarId =
    typeof rawProfile.avatarId === 'string' && rawProfile.avatarId.trim()
      ? rawProfile.avatarId
      : base.avatarId;
  const theme = getValidThemeId(rawProfile.theme || base.theme);
  const language = normalizeLanguageKey(rawProfile.language);
  const completedByLanguage = normalizeCompletedByLanguage(
    rawProfile.completedByLanguage
  );
  const totalXp =
    typeof rawProfile.totalXp === 'number' && rawProfile.totalXp >= 0
      ? rawProfile.totalXp
      : 0;
  const isSameWeek = rawProfile.weekKey === currentWeekKey;
  const weeklyXp =
    isSameWeek &&
    typeof rawProfile.weeklyXp === 'number' &&
    rawProfile.weeklyXp >= 0
      ? rawProfile.weeklyXp
      : 0;

  const lastCompletedDate =
    typeof rawProfile.lastCompletedDate === 'string'
      ? rawProfile.lastCompletedDate
      : null;

  let streak =
    typeof rawProfile.streak === 'number' && rawProfile.streak >= 0
      ? rawProfile.streak
      : 0;

  if (
    lastCompletedDate &&
    lastCompletedDate !== today &&
    lastCompletedDate !== yesterday
  ) {
    streak = 0;
  }

  return {
    id: seed.id,
    name,
    avatarId,
    theme,
    language,
    completedByLanguage,
    totalXp,
    weeklyXp,
    weekKey: currentWeekKey,
    streak,
    lastCompletedDate,
  };
}

export function loadFamilyData() {
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  const currentWeekKey = getCurrentWeekKey();

  try {
    const raw = window.localStorage.getItem(FAMILY_STORAGE_KEY);
    if (!raw) {
      const initial = {
        weeklyGoal: DEFAULT_WEEKLY_GOAL,
        profiles: INITIAL_PROFILES.map((seed) =>
          createFreshProfile(seed, currentWeekKey)
        ),
      };
      saveFamilyData(initial);
      return initial;
    }

    const parsed = JSON.parse(raw);
    const weeklyGoal =
      typeof parsed?.weeklyGoal === 'number' && parsed.weeklyGoal > 0
        ? Math.round(parsed.weeklyGoal)
        : DEFAULT_WEEKLY_GOAL;

    const rawProfiles = Array.isArray(parsed?.profiles) ? parsed.profiles : [];
    const byId = new Map(
      rawProfiles.filter((p) => p && p.id).map((p) => [p.id, p])
    );

    const profiles = INITIAL_PROFILES.map((seed) =>
      normalizeProfile(byId.get(seed.id), seed, today, yesterday, currentWeekKey)
    );

    return { weeklyGoal, profiles };
  } catch {
    return {
      weeklyGoal: DEFAULT_WEEKLY_GOAL,
      profiles: INITIAL_PROFILES.map((seed) =>
        createFreshProfile(seed, currentWeekKey)
      ),
    };
  }
}

export function saveFamilyData(data) {
  try {
    window.localStorage.setItem(FAMILY_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignorar errores de cuota o modo privado
  }
}

export function updateProfile(profileId, patch) {
  const data = loadFamilyData();
  const nextProfiles = data.profiles.map((profile) => {
    if (profile.id !== profileId) return profile;

    const nextName =
      typeof patch.name === 'string' && patch.name.trim()
        ? patch.name.trim()
        : profile.name;

    return {
      ...profile,
      ...patch,
      name: nextName,
      theme: patch.theme ? getValidThemeId(patch.theme) : profile.theme,
      language: patch.language
        ? normalizeLanguageKey(patch.language)
        : profile.language,
    };
  });

  const nextData = { ...data, profiles: nextProfiles };
  saveFamilyData(nextData);
  return nextData;
}

export function updateWeeklyGoal(goal) {
  const data = loadFamilyData();
  const parsed = Number(goal);
  const weeklyGoal =
    Number.isFinite(parsed) && parsed >= 10
      ? Math.round(parsed)
      : DEFAULT_WEEKLY_GOAL;

  const nextData = { ...data, weeklyGoal };
  saveFamilyData(nextData);
  return nextData;
}

export function getCompletedLessonsForProfile(profile, language) {
  const langKey = normalizeLanguageKey(language || profile?.language);
  const list = profile?.completedByLanguage?.[langKey];
  return Array.isArray(list) ? list : [];
}

export function hasPracticedToday(profile) {
  if (!profile?.lastCompletedDate) return false;
  return profile.lastCompletedDate === getLocalDateString();
}

export function recordProfileLessonCompletion({
  profileId,
  language,
  lessonId,
  earnedXp,
}) {
  const data = loadFamilyData();
  const langKey = normalizeLanguageKey(language);
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  const currentWeekKey = getCurrentWeekKey();
  const gained = Math.max(0, earnedXp);

  const nextProfiles = data.profiles.map((profile) => {
    if (profile.id !== profileId) return profile;

    const existingForLang = getCompletedLessonsForProfile(profile, langKey);
    const completedSet = new Set(existingForLang);
    if (lessonId) {
      completedSet.add(lessonId);
    }

    let nextStreak = 1;
    if (profile.lastCompletedDate === today) {
      nextStreak = Math.max(1, profile.streak);
    } else if (profile.lastCompletedDate === yesterday) {
      nextStreak = Math.max(1, profile.streak) + 1;
    }

    const baseWeekly =
      profile.weekKey === currentWeekKey ? profile.weeklyXp : 0;

    return {
      ...profile,
      completedByLanguage: {
        ...profile.completedByLanguage,
        [langKey]: Array.from(completedSet),
      },
      totalXp: profile.totalXp + gained,
      weeklyXp: baseWeekly + gained,
      weekKey: currentWeekKey,
      streak: nextStreak,
      lastCompletedDate: today,
    };
  });

  const nextData = { ...data, profiles: nextProfiles };
  saveFamilyData(nextData);
  return nextData;
}

export function resetProfileProgress(profileId) {
  const data = loadFamilyData();
  const currentWeekKey = getCurrentWeekKey();

  const nextProfiles = data.profiles.map((profile) => {
    if (profile.id !== profileId) return profile;
    return {
      ...profile,
      completedByLanguage: { en: [], pt: [], fr: [] },
      totalXp: 0,
      weeklyXp: 0,
      weekKey: currentWeekKey,
      streak: 0,
      lastCompletedDate: null,
    };
  });

  const nextData = { ...data, profiles: nextProfiles };
  saveFamilyData(nextData);
  return nextData;
}

function mapCloudProfileToLocal(row) {
  return {
    id: row.id,
    name: row.name,
    avatarId: row.avatar_id,
    theme: row.theme,
    language: row.language,
    completedByLanguage: row.completed_by_language,
    totalXp: row.total_xp,
    weeklyXp: row.weekly_xp,
    weekKey: row.week_key,
    streak: row.streak,
    lastCompletedDate: row.last_completed_date,
  };
}

export async function fetchFamilyDataFromCloud() {
  if (!supabase) return null;

  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  const currentWeekKey = getCurrentWeekKey();

  try {
    const [profilesRes, settingsRes] = await Promise.all([
      supabase
        .from('profiles')
        .select(
          'id, name, avatar_id, theme, language, completed_by_language, total_xp, weekly_xp, week_key, streak, last_completed_date'
        ),
      supabase
        .from('family_settings')
        .select('weekly_goal')
        .eq('id', 'default')
        .maybeSingle(),
    ]);

    if (profilesRes.error) {
      console.warn(
        'No se pudieron cargar los perfiles desde Supabase:',
        profilesRes.error
      );
      return null;
    }

    if (settingsRes.error) {
      console.warn(
        'No se pudo cargar la configuración familiar desde Supabase:',
        settingsRes.error
      );
      return null;
    }

    if (!Array.isArray(profilesRes.data) || profilesRes.data.length === 0) {
      return null;
    }

    const byId = new Map(
      profilesRes.data
        .filter((row) => row && row.id)
        .map((row) => [row.id, mapCloudProfileToLocal(row)])
    );

    const profiles = INITIAL_PROFILES.map((seed) =>
      normalizeProfile(byId.get(seed.id), seed, today, yesterday, currentWeekKey)
    );

    const weeklyGoal =
      typeof settingsRes.data?.weekly_goal === 'number' &&
      settingsRes.data.weekly_goal > 0
        ? Math.round(settingsRes.data.weekly_goal)
        : DEFAULT_WEEKLY_GOAL;

    const nextData = { weeklyGoal, profiles };
    saveFamilyData(nextData);
    return nextData;
  } catch (err) {
    console.warn('Error de red al consultar Supabase:', err);
    return null;
  }
}

export async function syncProfileToCloud(profile) {
  if (!supabase || !profile?.id) return false;

  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        name: profile.name,
        avatar_id: profile.avatarId,
        theme: profile.theme,
        language: profile.language,
        completed_by_language: profile.completedByLanguage,
        total_xp: profile.totalXp,
        weekly_xp: profile.weeklyXp,
        week_key: profile.weekKey,
        streak: profile.streak,
        last_completed_date: profile.lastCompletedDate,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.id);

    if (error) {
      console.warn(
        `No se pudo sincronizar el perfil "${profile.id}" en Supabase:`,
        error
      );
      return false;
    }
    return true;
  } catch (err) {
    console.warn(
      `Error de red al sincronizar el perfil "${profile.id}" en Supabase:`,
      err
    );
    return false;
  }
}

export async function syncWeeklyGoalToCloud(weeklyGoal) {
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from('family_settings')
      .update({ weekly_goal: weeklyGoal })
      .eq('id', 'default');

    if (error) {
      console.warn(
        'No se pudo sincronizar la meta semanal en Supabase:',
        error
      );
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Error de red al sincronizar la meta semanal en Supabase:', err);
    return false;
  }
}
