import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Cloud, CloudOff, Menu, RefreshCw, X } from 'lucide-react';
import { CloudSyncControllerProps, CloudSyncPanel } from './components/CloudSyncPanel';
import { AudioStatusBanner } from './components/GlassCard';
import { GlobalSearchBar } from './components/GlobalSearchBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PWAInstallButton } from './components/PWAInstallButton';
import { Sidebar } from './components/Sidebar';
import { WordInspectorModal } from './components/WordInspectorModal';
import { useCloudSync } from './hooks/useCloudSync';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { CategoriesView } from './components/views/CategoriesView';
import {
  EvaluationLaunchRequest,
  EvaluationReturnTarget,
  EvaluationsView,
} from './components/views/EvaluationsView';
import { QuickDynamicKind } from './components/FullCoursePath';
import { MatchMadnessPlayer } from './components/MatchMadnessPlayer';
import { StoryLessonPlayer } from './components/StoryLessonPlayer';
import { THEMATIC_CATEGORIES, getCategoryById } from './data/categories';
import { MINI_STORIES, MiniStory, getMiniStoryById } from './data/stories';
import { ExpressionsView } from './components/views/ExpressionsView';
import { GrammarView } from './components/views/GrammarView';
import { HomeView } from './components/views/HomeView';
import { LibraryView } from './components/views/LibraryView';
import { PronunciationView } from './components/views/PronunciationView';
import { ReviewView } from './components/views/ReviewView';
import { RulesView } from './components/views/RulesView';
import { SentenceBuilderView } from './components/views/SentenceBuilderView';
import { SettingsView } from './components/views/SettingsView';
import { StatsView } from './components/views/StatsView';
import { StoriesHubView } from './components/views/StoriesHubView';
import { VerbsView } from './components/views/VerbsView';
import { VocabularyView } from './components/views/VocabularyView';
import { loadProgressDatabase, saveProgressDatabase } from './storage/indexedDb';
import { createInitialDatabase } from './storage/migrations';
import {
  AppProgressDatabase,
  AudioSettings,
  EvaluationAttempt,
  EvaluationDifficulty,
  EvaluationModality,
  GlobalSearchResult,
  LibraryBucket,
  MasterySettings,
  SectionId,
  VocabItem,
} from './types/learning';
import { AudioStatusSnapshot, audioEngine } from './utils/audio';
import {
  DynamicActivityProgress,
  loadDynamicProgress,
  markMatchCompleted,
  markRefreshNodeCompleted,
  markStoryCompleted,
} from './utils/dynamicProgress';
import {
  QuestionOutcomeInput,
  applyEvaluationAttemptToDatabase,
} from './utils/evaluationEngine';
import { applyWordStudyStatus, computeCategoryProgress, getWordMasteryStatus } from './utils/progress';
import {
  LearningPathNode,
  buildDailyRefreshSection,
  buildFullCoursePath,
  generateListeningLessonQuestions,
  generateNodeMiniLessonQuestions,
  generateSpeakingLessonQuestions,
  getNextNodeInCourse,
} from './utils/learningPath';
import { generateSpiralReviewLesson } from './utils/spiralCurriculum';
import { useMobileFraming } from './utils/mobileFrame';
import { setSoundHapticsConfig } from './utils/soundHaptics';
import { toggleBucketItem, updateLibraryAudioSettings } from './utils/storage';

type ActiveDynamicSession =
  | {
      type: 'story';
      story: MiniStory;
      nodeId?: string;
      isDailyRefresh?: boolean;
      nextNode: LearningPathNode | null;
      nonce: number;
    }
  | {
      type: 'match_madness';
      title: string;
      categoryId?: string;
      nodeId?: string;
      isDailyRefresh?: boolean;
      nextNode: LearningPathNode | null;
      nonce: number;
    };

export default function App() {
  const [db, setDb] = useState<AppProgressDatabase>(() => createInitialDatabase());
  const latestDbRef = useRef<AppProgressDatabase>(db);
  latestDbRef.current = db;
  const [dynamicProgress, setDynamicProgress] = useState<DynamicActivityProgress>(() =>
    loadDynamicProgress()
  );
  const latestDynamicRef = useRef<DynamicActivityProgress>(dynamicProgress);
  latestDynamicRef.current = dynamicProgress;
  const activeRefreshNodeIdRef = useRef<string | null>(null);
  const [activeDynamicSession, setActiveDynamicSession] = useState<ActiveDynamicSession | null>(
    null
  );
  const [storageBackend, setStorageBackend] = useState<'indexeddb' | 'local-fallback'>(
    'indexeddb'
  );
  const hasHydratedRef = useRef(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  const [activeSection, setActiveSection] = useState<SectionId>('inicio');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [categoriesFilterText, setCategoriesFilterText] = useState<string>('');
  const [selectedVerbId, setSelectedVerbId] = useState<string | null>(null);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [selectedGrammarId, setSelectedGrammarId] = useState<string | null>(null);
  const [evalLaunch, setEvalLaunch] = useState<EvaluationLaunchRequest | null>(null);
  const [sentenceLaunch, setSentenceLaunch] = useState<{
    categoryId: string;
    tab: 'practica';
    nonce: number;
  } | null>(null);
  const [inspectedWord, setInspectedWord] = useState<VocabItem | null>(null);

  const categoriesGridMemoryRef = useRef<{ scrollY: number; lastCategoryId: string | null }>({
    scrollY: 0,
    lastCategoryId: null,
  });
  const pendingScrollRestoreRef = useRef<
    { type: 'categories-grid'; overrideScrollY?: number } | { type: 'scroll-y'; scrollY: number } | null
  >(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [isLessonFocused, setIsLessonFocused] = useState(false);
  const [audioErrorDismissed, setAudioErrorDismissed] = useState(false);
  const [audioState, setAudioState] = useState<AudioStatusSnapshot>(() =>
    audioEngine.getSnapshot()
  );
  const { isOnline } = useOnlineStatus();
  const {
    config: mobileFraming,
    isPhoneMode,
    isCenteredDesktopPhoneFrame,
    updateConfig: updateMobileFraming,
    cycleMode: cycleMobileFramingMode,
  } = useMobileFraming();

  // Hydrate from IndexedDB on mount (with automatic v1 -> v2 migration)
  useEffect(() => {
    let active = true;
    void loadProgressDatabase().then((res) => {
      if (!active) return;
      hasHydratedRef.current = true;
      setHasHydrated(true);
      setDb(res.database);
      setStorageBackend(res.backend);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleAdoptMergedDb = useCallback((nextDb: AppProgressDatabase) => {
    setDb(nextDb);
  }, []);

  const cloudSync = useCloudSync({
    db,
    hydrated: hasHydrated,
    isOnline,
    onAdoptMergedDb: handleAdoptMergedDb,
  });

  const cloudSyncProps: CloudSyncControllerProps = {
    user: cloudSync.user,
    authReady: cloudSync.authReady,
    syncStatus: cloudSync.syncStatus,
    syncRegistry: cloudSync.syncRegistry,
    hasPendingOffline: Boolean(cloudSync.pendingOffline),
    lastSyncedAt: cloudSync.lastSyncedAt,
    syncError: cloudSync.syncError,
    deviceLabel: cloudSync.deviceLabel,
    isOnline,
    onSignIn: cloudSync.signIn,
    onSignOut: cloudSync.signOut,
    onManualSync: cloudSync.manualSync,
  };

  useEffect(() => {
    if (!showSyncModal && !mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileMenuOpen) setMobileMenuOpen(false);
        if (showSyncModal) setShowSyncModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSyncModal, mobileMenuOpen]);

  useEffect(() => {
    if (isLessonFocused) {
      setMobileMenuOpen(false);
    }
  }, [isLessonFocused]);

  // Sync audio engine subscription
  useEffect(() => {
    const unsub = audioEngine.subscribe((snap) => {
      setAudioState(snap);
      if (snap.lastError) {
        setAudioErrorDismissed(false);
      }
    });
    return unsub;
  }, []);

  // Persist DB to IndexedDB + sync audio settings, sound/haptics & reduced motion
  useEffect(() => {
    audioEngine.updateSettings(db.library.audioSettings);
    setSoundHapticsConfig({
      enabled: db.library.audioSettings.soundEffectsEnabled !== false,
      volume: db.library.audioSettings.volume,
    });
    document.documentElement.setAttribute(
      'data-reduced-motion',
      db.library.reducedMotion ? 'true' : 'false'
    );
    if (hasHydratedRef.current) {
      void saveProgressDatabase(db);
    }
  }, [db]);

  const handleToggleBucket = (bucket: LibraryBucket, id: string) => {
    setDb((prev) => ({
      ...prev,
      library: toggleBucketItem(prev.library, bucket, id),
    }));
  };

  const handleUpdateAudioSettings = (patch: Partial<AudioSettings>) => {
    setDb((prev) => ({
      ...prev,
      library: updateLibraryAudioSettings(prev.library, patch),
    }));
  };

  const handleUpdateMasterySettings = (patch: Partial<MasterySettings>) => {
    setDb((prev) => ({
      ...prev,
      library: {
        ...prev.library,
        masterySettings: {
          ...prev.library.masterySettings,
          ...patch,
        },
      },
    }));
  };

  const handleToggleReducedMotion = () => {
    setDb((prev) => ({
      ...prev,
      library: {
        ...prev.library,
        reducedMotion: !prev.library.reducedMotion,
      },
    }));
  };

  const handleMarkWordSeen = (word: VocabItem) => {
    setDb((prev) =>
      applyWordStudyStatus(prev, {
        wordId: word.id,
        categoryId: word.categoryId,
        subsection: word.subsection,
        wordPt: word.pt,
        mode: 'seen',
      })
    );
  };

  const handleToggleStudiedWord = (word: VocabItem) => {
    setDb((prev) =>
      applyWordStudyStatus(prev, {
        wordId: word.id,
        categoryId: word.categoryId,
        subsection: word.subsection,
        wordPt: word.pt,
        mode: 'toggle_studied',
      })
    );
  };

  const handleOpenWordInspector = (word: VocabItem) => {
    handleMarkWordSeen(word);
    setInspectedWord(word);
  };

  const handleToggleGrammarCompleted = (topicId: string, forceComplete?: boolean) => {
    setDb((prev) => {
      const exists = prev.completedGrammarIds.includes(topicId);
      if (forceComplete && exists) return prev;
      const nextIds = exists
        ? forceComplete
          ? prev.completedGrammarIds
          : prev.completedGrammarIds.filter((x) => x !== topicId)
        : [...prev.completedGrammarIds, topicId];
      const nextHistory = !exists
        ? [
            {
              id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
              type: 'grammar_completed' as const,
              title: `Tema de gramática completado`,
              detail: topicId,
            },
            ...prev.studyHistory,
          ].slice(0, 300)
        : prev.studyHistory;
      return {
        ...prev,
        completedGrammarIds: nextIds,
        studyHistory: nextHistory,
      };
    });
  };

  const handleToggleRuleCompleted = (ruleId: string, forceComplete?: boolean) => {
    setDb((prev) => {
      const exists = prev.completedRuleIds.includes(ruleId);
      if (forceComplete && exists) return prev;
      const nextIds = exists
        ? forceComplete
          ? prev.completedRuleIds
          : prev.completedRuleIds.filter((x) => x !== ruleId)
        : [...prev.completedRuleIds, ruleId];
      const nextHistory = !exists
        ? [
            {
              id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
              type: 'rule_practiced' as const,
              title: `Regla español-portugués practicada`,
              detail: ruleId,
            },
            ...prev.studyHistory,
          ].slice(0, 300)
        : prev.studyHistory;
      return {
        ...prev,
        completedRuleIds: nextIds,
        studyHistory: nextHistory,
      };
    });
  };

  const handleMarkVerbPracticed = (verbId: string) => {
    setDb((prev) => {
      const exists = prev.practicedVerbIds.includes(verbId);
      const nextIds = exists ? prev.practicedVerbIds : [...prev.practicedVerbIds, verbId];
      const nextHistory = !exists
        ? [
            {
              id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
              type: 'verb_practiced' as const,
              title: `Verbo practicado: ${verbId}`,
              detail: 'Conjugación brasileña',
            },
            ...prev.studyHistory,
          ].slice(0, 300)
        : prev.studyHistory;
      return {
        ...prev,
        practicedVerbIds: nextIds,
        studyHistory: nextHistory,
      };
    });
  };

  const handleRecordEvaluationAttempt = (params: {
    scopeType: EvaluationAttempt['scopeType'];
    scopeId: string;
    scopeTitle: string;
    modality: EvaluationModality;
    difficulty: EvaluationDifficulty;
    durationSeconds: number;
    outcomes: QuestionOutcomeInput[];
  }): EvaluationAttempt => {
    const { updatedDb, attempt } = applyEvaluationAttemptToDatabase(db, params);
    setDb(updatedDb);
    if (activeRefreshNodeIdRef.current) {
      const doneNodeId = activeRefreshNodeIdRef.current;
      activeRefreshNodeIdRef.current = null;
      setDynamicProgress((prev) => markRefreshNodeCompleted(prev, doneNodeId));
    }
    return attempt;
  };

  const handleCreateCollection = (name: string, description: string) => {
    setDb((prev) => ({
      ...prev,
      collections: [
        {
          id: `col_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name,
          description,
          createdAt: new Date().toISOString(),
          wordIds: [],
        },
        ...prev.collections,
      ],
    }));
  };

  const handleDeleteCollection = (collectionId: string) => {
    setDb((prev) => ({
      ...prev,
      collections: prev.collections.filter((c) => c.id !== collectionId),
    }));
  };

  const handleToggleWordInCollection = (collectionId: string, wordId: string) => {
    setDb((prev) => ({
      ...prev,
      collections: prev.collections.map((col) => {
        if (col.id !== collectionId) return col;
        const exists = col.wordIds.includes(wordId);
        return {
          ...col,
          wordIds: exists
            ? col.wordIds.filter((id) => id !== wordId)
            : [...col.wordIds, wordId],
        };
      }),
    }));
  };

  const handleSaveNote = (key: string, text: string) => {
    setDb((prev) => {
      const nextNotes = { ...prev.notes };
      if (!text.trim()) {
        delete nextNotes[key];
      } else {
        nextNotes[key] = text.trim();
      }
      return {
        ...prev,
        notes: nextNotes,
      };
    });
  };

  // Restore exact scroll position or anchor card synchronously after returning to a menu/section
  useLayoutEffect(() => {
    const task = pendingScrollRestoreRef.current;
    if (!task) return;
    pendingScrollRestoreRef.current = null;

    const applyScroll = () => {
      if (task.type === 'scroll-y') {
        window.scrollTo({ top: task.scrollY, behavior: 'instant' });
        return;
      }
      if (task.type === 'categories-grid' && activeSection === 'categorias' && !selectedCategoryId) {
        const { scrollY, lastCategoryId } = categoriesGridMemoryRef.current;
        const targetY = task.overrideScrollY ?? scrollY;
        if (targetY > 0) {
          window.scrollTo({ top: targetY, behavior: 'instant' });
        } else if (lastCategoryId) {
          const cardEl = document.querySelector(
            `[data-category-card="${lastCategoryId}"]`
          ) as HTMLElement | null;
          cardEl?.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }
    };

    applyScroll();
    const raf1 = window.requestAnimationFrame(() => {
      applyScroll();
    });

    return () => {
      window.cancelAnimationFrame(raf1);
    };
  }, [activeSection, selectedCategoryId]);

  const buildReturnLabel = (section: SectionId, catId: string | null): string => {
    if (section === 'categorias') {
      if (catId) {
        const cat = getCategoryById(catId);
        return cat ? `Volver a ${cat.name}` : 'Volver a la categoría';
      }
      return 'Volver a Categorías temáticas';
    }
    const labels: Partial<Record<SectionId, string>> = {
      gramatica: 'Volver a Gramática',
      reglas: 'Volver a Reglas',
      verbos: 'Volver a Verbos',
      estadisticas: 'Volver a Estadísticas',
      biblioteca: 'Volver a Mi biblioteca',
      repaso: 'Volver a Repaso',
    };
    return labels[section] ?? 'Volver';
  };

  const handleNavigateSection = (section: SectionId) => {
    audioEngine.stop();
    setMobileMenuOpen(false);
    setActiveDynamicSession(null);
    activeRefreshNodeIdRef.current = null;
    pendingScrollRestoreRef.current = null;
    if (section === 'evaluaciones') {
      setEvalLaunch(null);
    }
    if (section !== 'evaluaciones' && section !== 'repaso' && section !== 'biblioteca') {
      setIsLessonFocused(false);
    }
    setActiveSection(section);
    if (section !== 'categorias') {
      setSelectedCategoryId(null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenCategory = (categoryId: string) => {
    setMobileMenuOpen(false);
    categoriesGridMemoryRef.current = {
      scrollY: activeSection === 'categorias' && !selectedCategoryId ? window.scrollY : 0,
      lastCategoryId: categoryId,
    };
    setSelectedCategoryId(categoryId);
    setActiveSection('categorias');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleCategoriesViewSelect = (categoryId: string | null, scrollYAtAction?: number) => {
    if (categoryId) {
      categoriesGridMemoryRef.current = {
        scrollY: scrollYAtAction ?? window.scrollY,
        lastCategoryId: categoryId,
      };
      setSelectedCategoryId(categoryId);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      pendingScrollRestoreRef.current = { type: 'categories-grid' };
      setSelectedCategoryId(null);
    }
  };

  const handleLaunchEvaluation = (
    scopeType: 'category' | 'subcategory' | 'section',
    scopeId: string,
    modality?: EvaluationModality
  ) => {
    setMobileMenuOpen(false);
    const activeCatId = activeSection === 'categorias' ? selectedCategoryId : null;
    const returnTo: EvaluationReturnTarget = {
      section: activeSection,
      selectedCategoryId: activeCatId,
      scrollY: window.scrollY,
      exitLabel: buildReturnLabel(activeSection, activeCatId),
    };
    if (activeSection === 'categorias' && !selectedCategoryId && scopeType === 'category') {
      categoriesGridMemoryRef.current = {
        scrollY: window.scrollY,
        lastCategoryId: scopeId,
      };
    }
    setEvalLaunch({
      scopeType,
      scopeId,
      modality,
      nonce: Date.now(),
      returnTo,
    });
    setActiveSection('evaluaciones');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handlePracticeCategorySentences = (categoryId: string) => {
    audioEngine.stop();
    setMobileMenuOpen(false);
    setSentenceLaunch({
      categoryId,
      tab: 'practica',
      nonce: Date.now(),
    });
    setActiveSection('oraciones');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleStartPathNode = (node: LearningPathNode) => {
    audioEngine.stop();
    setMobileMenuOpen(false);

    const currentDb = latestDbRef.current;
    const currentDynamic = latestDynamicRef.current;
    const fullCourse = buildFullCoursePath(currentDb, currentDynamic);
    const dailyRefresh = buildDailyRefreshSection(currentDb, { dynamicProgress: currentDynamic });
    const nextNode = getNextNodeInCourse([...fullCourse, dailyRefresh], node.id);

    if (node.launch.type === 'story') {
      const story = getMiniStoryById(node.launch.storyId) ?? MINI_STORIES[0];
      activeRefreshNodeIdRef.current = null;
      setActiveDynamicSession({
        type: 'story',
        story,
        nodeId: node.id,
        isDailyRefresh: node.isDailyRefresh,
        nextNode,
        nonce: Date.now(),
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (node.launch.type === 'match_madness') {
      activeRefreshNodeIdRef.current = null;
      setActiveDynamicSession({
        type: 'match_madness',
        title: node.launch.title,
        categoryId: node.launch.categoryId,
        nodeId: node.id,
        isDailyRefresh: node.isDailyRefresh,
        nextNode,
        nonce: Date.now(),
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    setActiveDynamicSession(null);

    if (node.launch.type === 'sentences') {
      activeRefreshNodeIdRef.current = node.isDailyRefresh ? node.id : null;
      if (node.isDailyRefresh) {
        setDynamicProgress((prev) => markRefreshNodeCompleted(prev, node.id));
      }
      handlePracticeCategorySentences(node.launch.categoryId);
      return;
    }

    const activeCatId = activeSection === 'categorias' ? selectedCategoryId : null;
    const returnTo: EvaluationReturnTarget = {
      section: activeSection,
      selectedCategoryId: activeCatId,
      scrollY: window.scrollY,
      exitLabel: buildReturnLabel(activeSection, activeCatId),
    };

    if (node.launch.type === 'listening') {
      const listenLesson = generateListeningLessonQuestions({
        categoryId: node.launch.categoryId,
        db: currentDb,
      });
      activeRefreshNodeIdRef.current = node.isDailyRefresh ? node.id : null;
      setEvalLaunch({
        scopeType: 'category',
        scopeId: node.launch.categoryId ?? THEMATIC_CATEGORIES[0].id,
        modality: 'G_audio',
        nonce: Date.now(),
        returnTo,
        customQuestions: listenLesson.questions,
        customTitle: listenLesson.title,
        nextStepLabel: nextNode ? `Siguiente: ${nextNode.title}` : undefined,
        onContinueNextStep: nextNode ? () => handleStartPathNode(nextNode) : undefined,
      });
      setActiveSection('evaluaciones');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (node.launch.type === 'speaking') {
      const speakLesson = generateSpeakingLessonQuestions({
        categoryId: node.launch.categoryId,
        db: currentDb,
      });
      activeRefreshNodeIdRef.current = node.isDailyRefresh ? node.id : null;
      setEvalLaunch({
        scopeType: 'category',
        scopeId: node.launch.categoryId,
        modality: 'K_speaking',
        nonce: Date.now(),
        returnTo,
        customQuestions: speakLesson.questions,
        customTitle: speakLesson.title,
        nextStepLabel: nextNode ? `Siguiente: ${nextNode.title}` : undefined,
        onContinueNextStep: nextNode ? () => handleStartPathNode(nextNode) : undefined,
      });
      setActiveSection('evaluaciones');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const mini = generateNodeMiniLessonQuestions({ node, db: currentDb });
    const scopeType: 'category' | 'section' =
      node.launch.type === 'section_eval' ? 'section' : 'category';
    const scopeId =
      node.launch.type === 'section_eval' ? node.launch.scopeId : node.launch.categoryId;

    activeRefreshNodeIdRef.current = node.isDailyRefresh ? node.id : null;

    setEvalLaunch({
      scopeType,
      scopeId,
      modality: 'J_comprehensive',
      nonce: Date.now(),
      returnTo,
      customQuestions: mini.questions,
      customTitle: mini.title,
      nextStepLabel: nextNode ? `Siguiente: ${nextNode.title}` : undefined,
      onContinueNextStep: nextNode ? () => handleStartPathNode(nextNode) : undefined,
    });
    setActiveSection('evaluaciones');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleQuickLaunchDynamic = (kind: QuickDynamicKind) => {
    const currentDb = latestDbRef.current;
    const currentDynamic = latestDynamicRef.current;
    const activeCat =
      THEMATIC_CATEGORIES.find((c) => computeCategoryProgress(c, currentDb).percent < 100) ??
      THEMATIC_CATEGORIES[0];

    if (kind === 'refresh') {
      const refresh = buildDailyRefreshSection(currentDb, { dynamicProgress: currentDynamic });
      const firstNode =
        refresh.units[0]?.nodes.find((n) => n.status !== 'completed') ?? refresh.units[0]?.nodes[0];
      if (firstNode) {
        handleStartPathNode(firstNode);
      }
      return;
    }

    if (kind === 'story') {
      const nextStory =
        MINI_STORIES.find((s) => !currentDynamic.completedStoryIds.includes(s.id)) ??
        MINI_STORIES[0];
      setActiveDynamicSession({
        type: 'story',
        story: nextStory,
        nextNode: null,
        nonce: Date.now(),
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (kind === 'spiral') {
      const spiralLesson = generateSpiralReviewLesson({ db: currentDb, questionCount: 12 });
      setEvalLaunch({
        scopeType: 'category',
        scopeId: activeCat.id,
        modality: 'J_comprehensive',
        nonce: Date.now(),
        returnTo: {
          section: 'inicio',
          selectedCategoryId: null,
          scrollY: window.scrollY,
          exitLabel: 'Volver a la ruta',
        },
        customQuestions: spiralLesson.questions,
        customTitle: spiralLesson.title,
      });
      setActiveSection('evaluaciones');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (kind === 'match_madness') {
      setActiveDynamicSession({
        type: 'match_madness',
        title: `Parejas rápidas · ${activeCat.name}`,
        categoryId: activeCat.id,
        nextNode: null,
        nonce: Date.now(),
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    // Listening radio quick launch
    const listenLesson = generateListeningLessonQuestions({
      categoryId: activeCat.id,
      db: currentDb,
    });
    setEvalLaunch({
      scopeType: 'category',
      scopeId: activeCat.id,
      modality: 'G_audio',
      nonce: Date.now(),
      returnTo: {
        section: 'inicio',
        selectedCategoryId: null,
        scrollY: window.scrollY,
        exitLabel: 'Volver a la ruta',
      },
      customQuestions: listenLesson.questions,
      customTitle: listenLesson.title,
    });
    setActiveSection('evaluaciones');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleReturnFromEvaluation = (target: EvaluationReturnTarget) => {
    setEvalLaunch(null);
    activeRefreshNodeIdRef.current = null;
    pendingScrollRestoreRef.current =
      target.section === 'categorias' && target.selectedCategoryId === null
        ? { type: 'categories-grid', overrideScrollY: target.scrollY }
        : { type: 'scroll-y', scrollY: target.scrollY };
    setSelectedCategoryId(target.selectedCategoryId);
    setActiveSection(target.section);
  };

  const handleSelectSearchResult = (res: GlobalSearchResult) => {
    setMobileMenuOpen(false);
    if (res.type === 'categoría' && res.categoryId) {
      handleOpenCategory(res.categoryId);
      return;
    }
    if (res.type === 'verbo' && res.verbId) {
      setSelectedVerbId(res.verbId);
      setActiveSection('verbos');
      return;
    }
    if (res.type === 'regla' && res.ruleId) {
      setSelectedRuleId(res.ruleId);
      setActiveSection('reglas');
      return;
    }
    if (res.type === 'gramática' && res.grammarId) {
      setSelectedGrammarId(res.grammarId);
      setActiveSection('gramatica');
      return;
    }
    setActiveSection(res.section);
  };

  const { library } = db;
  const totalLibraryCount =
    library.words.length +
    library.expressions.length +
    library.verbs.length +
    library.rules.length +
    library.pendingCategories.length +
    library.pendingWords.length;

  const isDynamicFocused = Boolean(activeDynamicSession);
  const isAnyLessonFocus =
    isDynamicFocused ||
    (isLessonFocused &&
      (activeSection === 'evaluaciones' ||
        activeSection === 'repaso' ||
        activeSection === 'biblioteca'));

  const sidebarAutoCollapsed = activeSection !== 'inicio' || isLessonFocused || isDynamicFocused;
  const showMenuTriggerOnDesktop = isCenteredDesktopPhoneFrame || sidebarAutoCollapsed;
  const isCleanStudyHeader = sidebarAutoCollapsed;

  return (
    <div
      className={`min-h-screen flex flex-col phone-frame-shell bg-[#0B0C10] ${
        isCenteredDesktopPhoneFrame ? '' : 'lg:flex-row'
      }`}
    >
      {!isAnyLessonFocus && (
        <Sidebar
          db={db}
          activeSection={activeSection}
          onSelectSection={handleNavigateSection}
          libraryCount={totalLibraryCount}
          reducedMotion={library.reducedMotion}
          onToggleReducedMotion={handleToggleReducedMotion}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenSyncModal={() => setShowSyncModal(true)}
          mobileFramingMode={mobileFraming.mode}
          forceMobileDrawer={isCenteredDesktopPhoneFrame}
          autoCollapsed={sidebarAutoCollapsed}
          onCycleMobileFraming={cycleMobileFramingMode}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Bar (completely hidden on BOTH desktop and mobile during active learning) */}
        {!isAnyLessonFocus && (
          <header
            data-testid="workspace-header"
            className={`sticky top-0 z-30 border-b border-white/[0.07] bg-[#0B0C10]/92 backdrop-blur-xl pt-safe ${
              isPhoneMode ? 'px-2.5 pb-1.5' : 'px-3 sm:px-5 py-2.5 sm:py-3'
            }`}
          >
            <div
              className={`${
                isCleanStudyHeader ? 'w-full' : 'max-w-6xl mx-auto'
              } flex items-center gap-2 sm:gap-3.5 ${isPhoneMode ? 'pt-1.5' : ''}`}
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú de secciones"
                title="Abrir menú de secciones"
                data-testid="open-sections-menu-btn"
                className={`${
                  showMenuTriggerOnDesktop ? '' : 'lg:hidden'
                } h-11 w-11 inline-flex items-center justify-center rounded-xl bg-white/[0.05] border border-white/10 text-slate-200 hover:bg-white/[0.1] shrink-0`}
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>

              <GlobalSearchBar
                audioState={audioState}
                onSelectResult={handleSelectSearchResult}
                onInspectWord={handleOpenWordInspector}
                compact={isPhoneMode}
                expanded={isCleanStudyHeader}
              />

              {!isCleanStudyHeader ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowSyncModal(true)}
                    aria-label="Conexión, registro de guardado y actualizaciones"
                    data-testid="sync-status-header-button"
                    className={`inline-flex items-center justify-center gap-2 min-h-[44px] ${
                      isPhoneMode ? 'w-11 px-0' : 'px-2.5 sm:px-3'
                    } rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cloudSync.syncStatus === 'synced'
                        ? 'bg-[#13161D] hover:bg-[#191D26] border-white/12 text-slate-200'
                        : cloudSync.syncStatus === 'offline_pending' || !isOnline
                          ? 'bg-amber-500/12 hover:bg-amber-500/20 border-amber-400/35 text-amber-100'
                          : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-slate-200'
                    }`}
                  >
                    {cloudSync.syncStatus === 'syncing' ? (
                      <RefreshCw className="w-4 h-4 animate-spin text-violet-300 shrink-0" aria-hidden="true" />
                    ) : cloudSync.user ? (
                      <Cloud className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <CloudOff className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className={isPhoneMode ? 'hidden' : 'hidden sm:inline'}>
                      {cloudSync.syncStatus === 'synced'
                        ? 'Sincronizado'
                        : cloudSync.syncStatus === 'syncing'
                          ? 'Sincronizando'
                          : cloudSync.syncStatus === 'offline_pending' || !isOnline
                            ? 'Guardado local'
                            : 'Sincronizar'}
                    </span>
                  </button>

                  {!isPhoneMode && (
                    <PWAInstallButton
                      db={db}
                      variant="header"
                      compact={false}
                      onOpenSyncModal={() => setShowSyncModal(true)}
                    />
                  )}
                </>
              ) : (
                !isPhoneMode && <div className="hidden sm:block w-11 shrink-0" aria-hidden="true" />
              )}
            </div>
          </header>
        )}

        <main
          className={`flex-1 phone-frame-main ${
            isAnyLessonFocus
              ? isPhoneMode
                ? 'px-0 pb-0 pt-safe-lesson'
                : 'px-4 sm:px-6 py-4 sm:py-6 min-h-screen pt-safe-lesson'
              : isPhoneMode
                ? ''
                : 'px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 lg:pb-8'
          }`}
        >
          <div className={`${isAnyLessonFocus ? 'w-full max-w-4xl' : isLessonFocused ? 'w-full max-w-[1380px]' : 'max-w-6xl'} mx-auto`}>
            <div className="flex-1 min-w-0">
              {!isAnyLessonFocus && <OfflineIndicator hideReadyToast={activeSection === 'inicio'} />}

              {!isAnyLessonFocus && (!audioErrorDismissed || audioState.isSpeaking) && (
                <AudioStatusBanner
                  audioState={audioState}
                  onOpenPronunciation={() => handleNavigateSection('pronunciacion')}
                  onDismissError={() => setAudioErrorDismissed(true)}
                />
              )}

            {activeDynamicSession?.type === 'story' ? (
              <StoryLessonPlayer
                key={`${activeDynamicSession.story.id}-${activeDynamicSession.nonce}`}
                story={activeDynamicSession.story}
                isPhoneMode={isPhoneMode}
                nextStepLabel={
                  activeDynamicSession.nextNode
                    ? `Siguiente: ${activeDynamicSession.nextNode.title}`
                    : undefined
                }
                onContinueNextStep={
                  activeDynamicSession.nextNode
                    ? () => handleStartPathNode(activeDynamicSession.nextNode!)
                    : undefined
                }
                onComplete={(storyId) => {
                  setDynamicProgress((prev) => {
                    let next = markStoryCompleted(prev, storyId);
                    if (activeDynamicSession.isDailyRefresh && activeDynamicSession.nodeId) {
                      next = markRefreshNodeCompleted(next, activeDynamicSession.nodeId);
                    }
                    return next;
                  });
                }}
                onExit={() => setActiveDynamicSession(null)}
              />
            ) : activeDynamicSession?.type === 'match_madness' ? (
              <MatchMadnessPlayer
                key={`${activeDynamicSession.nodeId ?? 'quick'}-${activeDynamicSession.nonce}`}
                title={activeDynamicSession.title}
                categoryId={activeDynamicSession.categoryId}
                isPhoneMode={isPhoneMode}
                nextStepLabel={
                  activeDynamicSession.nextNode
                    ? `Siguiente: ${activeDynamicSession.nextNode.title}`
                    : undefined
                }
                onContinueNextStep={
                  activeDynamicSession.nextNode
                    ? () => handleStartPathNode(activeDynamicSession.nextNode!)
                    : undefined
                }
                onComplete={() => {
                  setDynamicProgress((prev) => {
                    let next = activeDynamicSession.nodeId
                      ? markMatchCompleted(prev, activeDynamicSession.nodeId)
                      : prev;
                    if (activeDynamicSession.isDailyRefresh && activeDynamicSession.nodeId) {
                      next = markRefreshNodeCompleted(next, activeDynamicSession.nodeId);
                    }
                    return next;
                  });
                }}
                onExit={() => setActiveDynamicSession(null)}
              />
            ) : (
              <>
            {activeSection === 'inicio' && (
              <HomeView
                audioState={audioState}
                db={db}
                dynamicProgress={dynamicProgress}
                isPhoneMode={isPhoneMode}
                onNavigateSection={handleNavigateSection}
                onOpenCategory={handleOpenCategory}
                onInspectWord={handleOpenWordInspector}
                onStartPathNode={handleStartPathNode}
                onQuickLaunchDynamic={handleQuickLaunchDynamic}
              />
            )}

            {activeSection === 'historias' && (
              <StoriesHubView
                completedStoryIds={dynamicProgress.completedStoryIds}
                onStartStory={(story) => {
                  audioEngine.stop();
                  setActiveDynamicSession({
                    type: 'story',
                    story,
                    nextNode: null,
                    nonce: Date.now(),
                  });
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
              />
            )}

            {activeSection === 'categorias' && (
              <CategoriesView
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={handleCategoriesViewSelect}
                filterText={categoriesFilterText}
                onFilterTextChange={setCategoriesFilterText}
                audioState={audioState}
                db={db}
                isPhoneMode={isPhoneMode}
                onToggleSaveWord={(id) => handleToggleBucket('words', id)}
                onToggleStudiedWord={handleToggleStudiedWord}
                onTogglePendingWord={(id) => handleToggleBucket('pendingWords', id)}
                onMarkWordSeen={handleMarkWordSeen}
                onTogglePendingCategory={(id) => handleToggleBucket('pendingCategories', id)}
                onInspectWord={handleOpenWordInspector}
                onStartEvaluation={({ scopeType, scopeId }) =>
                  handleLaunchEvaluation(scopeType, scopeId)
                }
                onPracticeSentences={handlePracticeCategorySentences}
                onStartPathNode={handleStartPathNode}
              />
            )}

            {activeSection === 'vocabulario' && (
              <VocabularyView
                audioState={audioState}
                db={db}
                onToggleSaveWord={(id) => handleToggleBucket('words', id)}
                onToggleStudiedWord={handleToggleStudiedWord}
                onInspectWord={handleOpenWordInspector}
              />
            )}

            {activeSection === 'gramatica' && (
              <GrammarView
                audioState={audioState}
                audioSettings={library.audioSettings}
                completedGrammarIds={db.completedGrammarIds}
                onToggleGrammarCompleted={handleToggleGrammarCompleted}
                onStartEvaluation={() => handleLaunchEvaluation('section', 'gramatica')}
                onAudioCoachEvent={undefined}
                initialTopicId={selectedGrammarId}
              />
            )}

            {activeSection === 'reglas' && (
              <RulesView
                audioState={audioState}
                library={library}
                completedRuleIds={db.completedRuleIds}
                onToggleSaveRule={(id) => handleToggleBucket('rules', id)}
                onToggleRuleCompleted={handleToggleRuleCompleted}
                onStartEvaluation={() => handleLaunchEvaluation('section', 'reglas')}
                onAudioCoachEvent={undefined}
                initialRuleId={selectedRuleId}
              />
            )}

            {activeSection === 'verbos' && (
              <VerbsView
                audioState={audioState}
                library={library}
                practicedVerbIds={db.practicedVerbIds}
                masterySettings={library.masterySettings}
                onToggleSaveVerb={(id) => handleToggleBucket('verbs', id)}
                onMarkVerbPracticed={handleMarkVerbPracticed}
                onStartEvaluation={() => handleLaunchEvaluation('section', 'verbos')}
                onAudioCoachEvent={undefined}
                initialVerbId={selectedVerbId}
              />
            )}

            {activeSection === 'oraciones' && (
              <SentenceBuilderView
                db={db}
                audioState={audioState}
                audioSettings={library.audioSettings}
                masterySettings={library.masterySettings}
                isPhoneMode={isPhoneMode}
                initialCategoryId={sentenceLaunch?.categoryId ?? null}
                initialTab={sentenceLaunch?.tab}
                launchNonce={sentenceLaunch?.nonce}
                onAudioCoachEvent={undefined}
              />
            )}

            {activeSection === 'expresiones' && (
              <ExpressionsView
                audioState={audioState}
                library={library}
                onToggleSaveExpression={(id) => handleToggleBucket('expressions', id)}
              />
            )}

            {activeSection === 'pronunciacion' && (
              <PronunciationView
                audioState={audioState}
                audioSettings={library.audioSettings}
                onUpdateAudioSettings={handleUpdateAudioSettings}
              />
            )}

            {activeSection === 'evaluaciones' && (
              <EvaluationsView
                db={db}
                audioState={audioState}
                isPhoneMode={isPhoneMode}
                isCenteredDesktopPhoneFrame={isCenteredDesktopPhoneFrame}
                initialLaunch={evalLaunch}
                onReturnToOrigin={handleReturnFromEvaluation}
                onLessonActiveChange={setIsLessonFocused}
                onAudioCoachEvent={undefined}
                onRecordAttempt={handleRecordEvaluationAttempt}
              />
            )}

            {activeSection === 'repaso' && (
              <ReviewView
                db={db}
                audioState={audioState}
                isPhoneMode={isPhoneMode}
                isCenteredDesktopPhoneFrame={isCenteredDesktopPhoneFrame}
                onLessonActiveChange={setIsLessonFocused}
                onAudioCoachEvent={undefined}
                onRecordAttempt={handleRecordEvaluationAttempt}
                onInspectWord={handleOpenWordInspector}
                onNavigateSection={handleNavigateSection}
              />
            )}

            {activeSection === 'biblioteca' && (
              <LibraryView
                audioState={audioState}
                db={db}
                isPhoneMode={isPhoneMode}
                isCenteredDesktopPhoneFrame={isCenteredDesktopPhoneFrame}
                onLessonActiveChange={setIsLessonFocused}
                onAudioCoachEvent={undefined}
                onRecordAttempt={handleRecordEvaluationAttempt}
                onToggleStudiedWord={handleToggleStudiedWord}
                onToggleRuleCompleted={handleToggleRuleCompleted}
                onRemoveItem={handleToggleBucket}
                onCreateCollection={handleCreateCollection}
                onDeleteCollection={handleDeleteCollection}
                onToggleWordInCollection={handleToggleWordInCollection}
                onSaveNote={handleSaveNote}
                onInspectWord={handleOpenWordInspector}
                onOpenCategory={handleOpenCategory}
                onOpenVerb={(id) => {
                  setSelectedVerbId(id);
                  setActiveSection('verbos');
                }}
                onOpenRule={(id) => {
                  setSelectedRuleId(id);
                  setActiveSection('reglas');
                }}
                onNavigateSection={handleNavigateSection}
              />
            )}

            {activeSection === 'estadisticas' && (
              <StatsView
                db={db}
                onOpenCategory={handleOpenCategory}
                onNavigateSection={handleNavigateSection}
                onStartCategoryEval={(catId) => handleLaunchEvaluation('category', catId)}
              />
            )}

              {activeSection === 'configuracion' && (
                <SettingsView
                  db={db}
                  storageBackend={storageBackend}
                  audioState={audioState}
                  cloudSyncProps={cloudSyncProps}
                  mobileFraming={mobileFraming}
                  isPhoneMode={isPhoneMode}
                  onUpdateMobileFraming={updateMobileFraming}
                  onRecordBackupRestored={() =>
                    cloudSync.recordLocalRegistryEvent(
                      'backup_restore',
                      'Copia de seguridad JSON restaurada en este dispositivo'
                    )
                  }
                  onUpdateAudioSettings={handleUpdateAudioSettings}
                  onUpdateMasterySettings={handleUpdateMasterySettings}
                  onToggleReducedMotion={handleToggleReducedMotion}
                  onImportDatabase={(nextDb) => setDb(nextDb)}
                />
              )}
              </>
            )}
            </div>
          </div>
        </main>
      </div>

      {!isAnyLessonFocus && (
        <MobileBottomNav
          activeSection={activeSection}
          mobileMenuOpen={mobileMenuOpen}
          forceShow={isCenteredDesktopPhoneFrame}
          onSelectSection={handleNavigateSection}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />
      )}

      {showSyncModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Sincronización y registro de guardado"
            onClick={() => setShowSyncModal(false)}
          >
            <div
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#13161E] border border-white/12 p-5 sm:p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-slate-400">
                  Estado de conexión · PC ↔ Teléfono
                </p>
                <button
                  type="button"
                  onClick={() => setShowSyncModal(false)}
                  aria-label="Cerrar panel de sincronización"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-white/[0.12] shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <CloudSyncPanel {...cloudSyncProps} compact />
            </div>
          </div>,
          document.body
        )}

      <WordInspectorModal
        word={inspectedWord}
        audioState={audioState}
        isSaved={inspectedWord ? library.words.includes(inspectedWord.id) : false}
        isPending={inspectedWord ? library.pendingWords.includes(inspectedWord.id) : false}
        masteryStatus={
          inspectedWord
            ? getWordMasteryStatus(db.wordProgress[inspectedWord.id])
            : 'unseen'
        }
        personalNote={inspectedWord ? db.notes[inspectedWord.id] ?? '' : ''}
        onToggleSave={(id) => handleToggleBucket('words', id)}
        onToggleStudied={handleToggleStudiedWord}
        onTogglePending={(id) => handleToggleBucket('pendingWords', id)}
        onSaveNote={handleSaveNote}
        onClose={() => setInspectedWord(null)}
        onNavigateCategory={handleOpenCategory}
      />
    </div>
  );
}
