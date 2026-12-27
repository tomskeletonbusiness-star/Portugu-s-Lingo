const STORAGE_KEY = 'pt_autodidata_dynamic_node_ids_v1';

export interface DynamicActivityProgress {
  completedStoryIds: string[];
  completedMatchNodeIds: string[];
  completedRefreshNodeIds: string[];
  refreshDateKey: string;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyDynamicProgress(dateKey = getTodayDateKey()): DynamicActivityProgress {
  return {
    completedStoryIds: [],
    completedMatchNodeIds: [],
    completedRefreshNodeIds: [],
    refreshDateKey: dateKey,
  };
}

export function loadDynamicProgress(): DynamicActivityProgress {
  const today = getTodayDateKey();
  if (typeof window === 'undefined') return createEmptyDynamicProgress(today);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyDynamicProgress(today);
    const parsed = JSON.parse(raw) as Partial<DynamicActivityProgress>;
    // Reset Daily Refresh nodes automatically on a new day
    const sameDay = parsed.refreshDateKey === today;
    return {
      completedStoryIds: Array.isArray(parsed.completedStoryIds) ? parsed.completedStoryIds : [],
      completedMatchNodeIds: Array.isArray(parsed.completedMatchNodeIds)
        ? parsed.completedMatchNodeIds
        : [],
      completedRefreshNodeIds:
        sameDay && Array.isArray(parsed.completedRefreshNodeIds)
          ? parsed.completedRefreshNodeIds
          : [],
      refreshDateKey: today,
    };
  } catch {
    return createEmptyDynamicProgress(today);
  }
}

export function saveDynamicProgress(state: DynamicActivityProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function markStoryCompleted(
  prev: DynamicActivityProgress,
  storyId: string
): DynamicActivityProgress {
  if (prev.completedStoryIds.includes(storyId)) return prev;
  const next = {
    ...prev,
    completedStoryIds: [...prev.completedStoryIds, storyId],
  };
  saveDynamicProgress(next);
  return next;
}

export function markMatchCompleted(
  prev: DynamicActivityProgress,
  nodeId: string
): DynamicActivityProgress {
  if (prev.completedMatchNodeIds.includes(nodeId)) return prev;
  const next = {
    ...prev,
    completedMatchNodeIds: [...prev.completedMatchNodeIds, nodeId],
  };
  saveDynamicProgress(next);
  return next;
}

export function markRefreshNodeCompleted(
  prev: DynamicActivityProgress,
  nodeId: string
): DynamicActivityProgress {
  const today = getTodayDateKey();
  const base =
    prev.refreshDateKey === today ? prev : { ...prev, completedRefreshNodeIds: [], refreshDateKey: today };
  if (base.completedRefreshNodeIds.includes(nodeId)) return base;
  const next = {
    ...base,
    completedRefreshNodeIds: [...base.completedRefreshNodeIds, nodeId],
  };
  saveDynamicProgress(next);
  return next;
}
