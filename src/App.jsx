import { useCallback, useEffect, useState } from 'react';
import ProfileSelector from './components/ProfileSelector.jsx';
import FamilyBoard from './components/FamilyBoard.jsx';
import LessonMap from './components/LessonMap.jsx';
import LessonSession from './components/LessonSession.jsx';
import VictoryScreen from './components/VictoryScreen.jsx';
import OutOfLivesScreen from './components/OutOfLivesScreen.jsx';
import TopBar from './components/TopBar.jsx';
import { loadCoursesCatalog, loadUnitData } from './utils/dataLoader.js';
import {
  loadFamilyData,
  recordProfileLessonCompletion,
  resetProfileProgress,
  updateProfile,
  updateWeeklyGoal,
} from './utils/storage.js';
import { applyTheme, DEFAULT_THEME_ID } from './utils/themes.js';
import { getLanguageConfig } from './utils/languages.js';

const BASE_LESSON_XP = 10;
const NO_MISTAKE_BONUS_XP = 5;

export default function App() {
  const [familyData, setFamilyData] = useState(() => loadFamilyData());
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [view, setView] = useState('profiles'); // 'profiles' | 'family_board' | 'map' | 'lesson' | 'victory' | 'out_of_lives'
  const [boardReturnView, setBoardReturnView] = useState('profiles');

  const [coursesCatalog, setCoursesCatalog] = useState(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [selectedUnitByLang, setSelectedUnitByLang] = useState({});

  const [unit, setUnit] = useState(null);
  const [loadingUnit, setLoadingUnit] = useState(false);
  const [unitError, setUnitError] = useState(null);

  const [activeLesson, setActiveLesson] = useState(null);
  const [attemptKey, setAttemptKey] = useState(0);
  const [lastResult, setLastResult] = useState(null);

  const activeProfile =
    familyData.profiles.find((p) => p.id === activeProfileId) || null;

  // Aplicar inmediatamente el tema del perfil activo (o base en selector de perfil)
  useEffect(() => {
    applyTheme(activeProfile ? activeProfile.theme : DEFAULT_THEME_ID);
  }, [activeProfile]);

  const activeLanguageId = activeProfile?.language || 'en';
  const activeLanguageConfig = getLanguageConfig(activeLanguageId);

  const fetchCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const catalog = await loadCoursesCatalog();
      setCoursesCatalog(catalog);
    } catch (err) {
      setCatalogError(
        err instanceof Error
          ? err.message
          : 'Error inesperado al cargar el catálogo de cursos.'
      );
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const activeCourse =
    coursesCatalog?.courses?.find((c) => c.languageId === activeLanguageId) ||
    null;
  const courseUnits = activeCourse?.units || [];
  const savedUnitId = selectedUnitByLang[activeLanguageId];
  const selectedUnitId = courseUnits.some((u) => u.unit_id === savedUnitId)
    ? savedUnitId
    : courseUnits[0]?.unit_id || null;
  const selectedUnitMeta =
    courseUnits.find((u) => u.unit_id === selectedUnitId) || null;

  const fetchUnit = useCallback(async (unitMeta, isCancelled = () => false) => {
    if (!unitMeta) {
      setUnit(null);
      setUnitError(null);
      setLoadingUnit(false);
      return;
    }

    setLoadingUnit(true);
    setUnitError(null);
    try {
      const data = await loadUnitData(unitMeta.file);
      if (!isCancelled()) {
        setUnit(data);
      }
    } catch (err) {
      if (!isCancelled()) {
        setUnitError(
          err instanceof Error
            ? err.message
            : 'Error inesperado al cargar la unidad.'
        );
      }
    } finally {
      if (!isCancelled()) {
        setLoadingUnit(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!activeProfileId || loadingCatalog || catalogError) return;
    let cancelled = false;
    fetchUnit(selectedUnitMeta, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [activeProfileId, loadingCatalog, catalogError, selectedUnitMeta, fetchUnit]);

  const handleSelectUnit = useCallback(
    (unitId) => {
      setSelectedUnitByLang((prev) => ({
        ...prev,
        [activeLanguageId]: unitId,
      }));
    },
    [activeLanguageId]
  );

  const handleSelectProfile = useCallback((profileId) => {
    setActiveProfileId(profileId);
    setActiveLesson(null);
    setLastResult(null);
    setView('map');
  }, []);

  const handleSwitchProfile = useCallback(() => {
    setActiveProfileId(null);
    setActiveLesson(null);
    setLastResult(null);
    setView('profiles');
  }, []);

  const handleUpdateActiveProfile = useCallback(
    (patch) => {
      if (!activeProfileId) return;
      const next = updateProfile(activeProfileId, patch);
      setFamilyData(next);
    },
    [activeProfileId]
  );

  const handleSelectLanguage = useCallback(
    (nextLangId) => {
      if (!activeProfileId) return;
      const next = updateProfile(activeProfileId, { language: nextLangId });
      setFamilyData(next);
      setActiveLesson(null);
      setLastResult(null);
      setView('map');
    },
    [activeProfileId]
  );

  const handleResetActiveProfileProgress = useCallback(() => {
    if (!activeProfileId) return;
    const next = resetProfileProgress(activeProfileId);
    setFamilyData(next);
    setActiveLesson(null);
    setLastResult(null);
    setView('map');
  }, [activeProfileId]);

  const handleUpdateWeeklyGoal = useCallback((goal) => {
    const next = updateWeeklyGoal(goal);
    setFamilyData(next);
  }, []);

  const handleOpenFamilyBoard = useCallback((fromView) => {
    setBoardReturnView(fromView);
    setView('family_board');
  }, []);

  function handleStartLesson(lesson) {
    setActiveLesson(lesson);
    setAttemptKey((k) => k + 1);
    setView('lesson');
  }

  function handleCompleteLesson({ hadAnyMistake }) {
    if (!activeLesson || !unit || !activeProfile) return;
    const bonusXp = hadAnyMistake ? 0 : NO_MISTAKE_BONUS_XP;
    const earnedXp = BASE_LESSON_XP + bonusXp;
    const updatedData = recordProfileLessonCompletion({
      profileId: activeProfile.id,
      language: unit.language,
      lessonId: activeLesson.lesson_id,
      earnedXp,
    });
    setFamilyData(updatedData);
    setLastResult({
      lessonTitle: activeLesson.title,
      baseXp: BASE_LESSON_XP,
      bonusXp,
    });
    setView('victory');
  }

  function handleRetryLesson() {
    setAttemptKey((k) => k + 1);
    setView('lesson');
  }

  if (view === 'family_board') {
    return (
      <FamilyBoard
        familyData={familyData}
        activeProfileId={activeProfileId}
        onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
        onSelectProfile={handleSelectProfile}
        onBack={() =>
          setView(
            boardReturnView === 'map' && activeProfile ? 'map' : 'profiles'
          )
        }
      />
    );
  }

  if (view === 'profiles' || !activeProfile) {
    return (
      <ProfileSelector
        profiles={familyData.profiles}
        onSelectProfile={handleSelectProfile}
        onOpenFamilyBoard={() => handleOpenFamilyBoard('profiles')}
      />
    );
  }

  if (loadingCatalog || loadingUnit) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col items-center justify-center p-6 text-center">
        <div
          className="w-16 h-16 rounded-full bg-[var(--primary)] text-[var(--primary-text)] flex items-center justify-center text-3xl animate-bounce mb-4 shadow-lg"
          style={{ boxShadow: '0 10px 24px -6px var(--primary-shadow)' }}
        >
          🐱
        </div>
        <p className="font-display font-bold text-lg text-[var(--text)]">
          Cargando perfil de {activeProfile.name}...
        </p>
      </div>
    );
  }

  if (catalogError) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="text-5xl mb-3">⚠️</div>
        <h1 className="font-display text-xl font-bold text-[var(--text)]">
          No pudimos cargar los cursos
        </h1>
        <p className="text-sm font-medium text-[var(--text-muted)] mt-2 mb-6">
          {catalogError}
        </p>
        <button
          type="button"
          onClick={fetchCatalog}
          className="btn-primary-pill px-7 py-3.5 font-bold uppercase tracking-wider shadow-lg cursor-pointer"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (courseUnits.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
        <TopBar
          profile={activeProfile}
          onSelectLanguage={handleSelectLanguage}
          onUpdateProfile={handleUpdateActiveProfile}
          onResetProfileProgress={handleResetActiveProfileProgress}
          onSwitchProfile={handleSwitchProfile}
          onOpenFamilyBoard={() => handleOpenFamilyBoard('map')}
        />
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-12 flex flex-col items-center justify-center text-center">
          <div className="w-full rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-8 shadow-sm">
            <div className="text-5xl mb-3" aria-hidden="true">
              {activeLanguageConfig.flag}
            </div>
            <h1 className="font-display text-2xl font-bold text-[var(--text)]">
              {activeLanguageConfig.label} — Próximamente
            </h1>
            <p className="text-sm font-medium text-[var(--text-muted)] mt-2">
              Estamos preparando las unidades de {activeLanguageConfig.label}.
              Mientras tanto puedes elegir Inglés o Portugués desde la barra superior.
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (unitError || !unit) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="text-5xl mb-3">⚠️</div>
        <h1 className="font-display text-xl font-bold text-[var(--text)]">
          No pudimos cargar la unidad
        </h1>
        <p className="text-sm font-medium text-[var(--text-muted)] mt-2 mb-6">
          {unitError}
        </p>
        <button
          type="button"
          onClick={() => fetchUnit(selectedUnitMeta)}
          className="btn-primary-pill px-7 py-3.5 font-bold uppercase tracking-wider shadow-lg cursor-pointer"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (view === 'lesson' && activeLesson) {
    return (
      <LessonSession
        key={`${activeProfile.id}-${unit.language}-${activeLesson.lesson_id}-${attemptKey}`}
        lesson={activeLesson}
        language={unit.language}
        onExit={() => setView('map')}
        onComplete={handleCompleteLesson}
        onOutOfLives={() => setView('out_of_lives')}
      />
    );
  }

  if (view === 'victory' && lastResult) {
    return (
      <VictoryScreen
        lessonTitle={lastResult.lessonTitle}
        baseXp={lastResult.baseXp}
        bonusXp={lastResult.bonusXp}
        streak={activeProfile.streak}
        totalXp={activeProfile.totalXp}
        onContinue={() => {
          setActiveLesson(null);
          setView('map');
        }}
      />
    );
  }

  if (view === 'out_of_lives' && activeLesson) {
    return (
      <OutOfLivesScreen
        lessonTitle={activeLesson.title}
        onRetry={handleRetryLesson}
        onBackToMap={() => {
          setActiveLesson(null);
          setView('map');
        }}
      />
    );
  }

  return (
    <LessonMap
      unit={unit}
      courseUnits={courseUnits}
      selectedUnitId={selectedUnitId}
      onSelectUnit={handleSelectUnit}
      profile={activeProfile}
      onSelectLanguage={handleSelectLanguage}
      onUpdateProfile={handleUpdateActiveProfile}
      onResetProfileProgress={handleResetActiveProfileProgress}
      onSwitchProfile={handleSwitchProfile}
      onOpenFamilyBoard={() => handleOpenFamilyBoard('map')}
      onStartLesson={handleStartLesson}
    />
  );
}
