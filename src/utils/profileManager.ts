import {
  DEFAULT_PROFILE_PRIVACY,
  getLocalDateKey,
  loadDailyAndProfileState,
  loadSavedGameState,
  saveDailyAndProfileState,
  saveGameState,
  type DailyAndProfileState,
  type SavedGameState,
} from './gameStorage';
import { loadCompletedLessonIds, saveCompletedLessonIds } from './lessonTracker';
import {
  generateRandomProceduralAvatarId,
  sanitizeAvatarEmblemId,
} from './profileAvatar';
import { sanitizePlayerText } from './sanitize';
import {
  safeStorageGet,
  safeStorageRemove,
  safeStorageSet,
} from './storageGuard';

export const PROFILES_REGISTRY_KEY = 'skssf_profiles_registry_v1';
const PROFILE_SLOT_PREFIX = 'skssf_profile_slot_';

/**
 * All localStorage keys isolated per browser profile.
 * Display theme/font/audio/haptics remain shared browser-level preferences.
 */
export const PER_PROFILE_STORAGE_KEYS: readonly string[] = [
  'skssf_guide_progress_v2',
  'skssf_guide_run_history_v2',
  'skssf_guide_daily_v1',
  'skssf_guide_completed_lessons_v1',
  'skssf_confirmed_lessons_v1',
  'skssf_ecosystem_state_v1',
  'skssf_eco_sync_queue_v1',
  'skssf_milestones_seen_v1',
  'skssf_onboarding_hints_v1',
  'skssf_seen_sections_v1',
  'skssf_learning_mode_v1',
  'skssf_player_battle_stats_v1',
  'skssf_ilm_wall_user_posts_v2',
  'skssf_ilm_wall_interactions_v1',
  'skssf_curated_quick_msgs_v2',
  'skssf_study_circles_v2',
  'skssf_selected_district_channel_v1',
];

export interface BrowserProfileMeta {
  id: string;
  name: string;
  unitName: string;
  district?: string;
  avatarEmblemId?: string;
  xp: number;
  completedLessonsCount: number;
  quizzesAnswered: number;
  quizzesCorrect: number;
  badgesCount: number;
  streakDays: number;
  friendIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ProfilesRegistryState {
  version: 1;
  activeProfileId: string;
  profiles: BrowserProfileMeta[];
}

export interface ProfileLiveOverrides {
  xp?: number;
  completedLessonsCount?: number;
  quizzesAnswered?: number;
  quizzesCorrect?: number;
  badgesCount?: number;
  streakDays?: number;
  name?: string;
  unitName?: string;
  district?: string;
  avatarEmblemId?: string;
}

export interface ProfileLeaderboardEntry extends BrowserProfileMeta {
  rankPosition: number;
  accuracyPct: number;
  isActive: boolean;
  isFriend: boolean;
}

export interface FrontProfileSuggestion {
  kind: 'challenge_leader' | 'add_friend_profile' | 'add_second_profile' | 'keep_lead';
  targetProfile?: ProfileLeaderboardEntry;
  headline: string;
  detail: string;
  xpGap?: number;
}

function slotKey(profileId: string): string {
  return `${PROFILE_SLOT_PREFIX}${profileId}`;
}

function captureCurrentLiveSlot(): Record<string, string> {
  const snapshot: Record<string, string> = {};
  if (typeof window === 'undefined') return snapshot;
  for (const key of PER_PROFILE_STORAGE_KEYS) {
    const val = safeStorageGet(key);
    if (typeof val === 'string') {
      snapshot[key] = val;
    }
  }
  return snapshot;
}

function clearLivePerProfileKeys(): void {
  if (typeof window === 'undefined') return;
  for (const key of PER_PROFILE_STORAGE_KEYS) {
    safeStorageRemove(key);
  }
  try {
    const extraKeys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('mission_samastha_')) {
        extraKeys.push(k);
      }
    }
    extraKeys.forEach((k) => safeStorageRemove(k));
  } catch {
    // Ignore storage read limits
  }
}

function applySlotToLiveStorage(snapshot: Record<string, string>): void {
  clearLivePerProfileKeys();
  for (const key of PER_PROFILE_STORAGE_KEYS) {
    const val = snapshot[key];
    if (typeof val === 'string') {
      safeStorageSet(key, val);
    }
  }
}

function saveSlotSnapshot(profileId: string, snapshot: Record<string, string>): void {
  try {
    safeStorageSet(slotKey(profileId), JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors
  }
}

function loadSlotSnapshot(profileId: string): Record<string, string> | null {
  try {
    const raw = safeStorageGet(slotKey(profileId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const clean: Record<string, string> = {};
    for (const key of PER_PROFILE_STORAGE_KEYS) {
      const v = (parsed as Record<string, unknown>)[key];
      if (typeof v === 'string') {
        clean[key] = v;
      }
    }
    return clean;
  } catch {
    return null;
  }
}

function createEmptySavedGameState(): SavedGameState {
  return {
    version: 1,
    stage: 'prologue',
    currentLevel: 1,
    activeLessonId: 'prologue_curiosity',
    xp: 0,
    awardedActions: [],
    badges: [],
    unlockedLevels: [1, 2, 3, 4],
    completedLevels: [],
    completedLessonIds: [],
    collectedEggs: [],
    quizAnswers: {},
    lives: 3,
    runNumber: 1,
    savedAt: Date.now(),
  };
}

function createFreshDailyForProfile(params: {
  name: string;
  unitName: string;
  district?: string;
  avatarEmblemId?: string;
}): DailyAndProfileState {
  const today = getLocalDateKey();
  return {
    streakDays: 0,
    bestStreak: 0,
    lastActiveDate: '',
    lastStreakEarnedDate: '',
    lastRealTimestamp: Date.now(),
    todayDate: today,
    todayLessonsCount: 0,
    todayQuizzesCorrect: 0,
    todaySpecialGameDone: false,
    streakHistoryDates: [],
    completedDailyGameDates: [],
    dailyGameBestScore: 0,
    claimedMissionsToday: [],
    profile: {
      playerName: params.name,
      unitName: params.unitName,
      mekhalaName: '',
      district: params.district || '',
      avatarEmblemId: sanitizeAvatarEmblemId(
        params.avatarEmblemId || generateRandomProceduralAvatarId()
      ),
      privacy: { ...DEFAULT_PROFILE_PRIVACY },
    },
  };
}

function readLiveMetrics(
  fallbackIndex = 1,
  overrides?: ProfileLiveOverrides
): Omit<BrowserProfileMeta, 'id' | 'friendIds' | 'createdAt' | 'updatedAt'> {
  const daily = loadDailyAndProfileState();
  const saved = loadSavedGameState();
  const trackerIds = loadCompletedLessonIds();
  const savedIds = saved?.completedLessonIds || [];
  const uniqueLessonsCount = new Set([...trackerIds, ...savedIds]).size;

  const quizEntries = Object.values(saved?.quizAnswers || {});
  const quizzesAnswered = overrides?.quizzesAnswered ?? quizEntries.length;
  const quizzesCorrect =
    overrides?.quizzesCorrect ?? quizEntries.filter((q) => q.isCorrect).length;

  const resolvedName = (
    overrides?.name ??
    daily.profile.lockedCertificateName ??
    daily.profile.playerName ??
    ''
  ).trim();

  const resolvedUnit = (
    overrides?.unitName ??
    daily.profile.unitName ??
    ''
  ).trim();

  return {
    name: resolvedName || `പ്രൊഫൈൽ ${fallbackIndex}`,
    unitName: resolvedUnit,
    district: overrides?.district ?? daily.profile.district ?? '',
    avatarEmblemId: sanitizeAvatarEmblemId(
      overrides?.avatarEmblemId ?? daily.profile.avatarEmblemId
    ),
    xp: Math.max(0, overrides?.xp ?? saved?.xp ?? 0),
    completedLessonsCount: Math.max(
      0,
      overrides?.completedLessonsCount ?? uniqueLessonsCount
    ),
    quizzesAnswered: Math.max(0, quizzesAnswered),
    quizzesCorrect: Math.max(0, quizzesCorrect),
    badgesCount: Math.max(0, overrides?.badgesCount ?? saved?.badges?.length ?? 0),
    streakDays: Math.max(0, overrides?.streakDays ?? daily.streakDays ?? 0),
  };
}

function sanitizeRegistry(raw: unknown): ProfilesRegistryState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const parsed = raw as Partial<ProfilesRegistryState>;
  if (!Array.isArray(parsed.profiles) || parsed.profiles.length === 0) return null;

  const cleanProfiles: BrowserProfileMeta[] = [];
  const seenIds = new Set<string>();

  parsed.profiles.forEach((p, idx) => {
    if (!p || typeof p !== 'object') return;
    const id = typeof p.id === 'string' && p.id.trim() ? p.id.trim() : `profile_${idx + 1}`;
    if (seenIds.has(id)) return;
    seenIds.add(id);

    cleanProfiles.push({
      id,
      name:
        typeof p.name === 'string' && p.name.trim()
          ? p.name.trim().slice(0, 60)
          : `പ്രൊഫൈൽ ${cleanProfiles.length + 1}`,
      unitName: typeof p.unitName === 'string' ? p.unitName.slice(0, 60) : '',
      district: typeof p.district === 'string' ? p.district.slice(0, 45) : '',
      avatarEmblemId: sanitizeAvatarEmblemId(p.avatarEmblemId),
      xp: typeof p.xp === 'number' && Number.isFinite(p.xp) ? Math.max(0, Math.round(p.xp)) : 0,
      completedLessonsCount:
        typeof p.completedLessonsCount === 'number' && Number.isFinite(p.completedLessonsCount)
          ? Math.max(0, Math.round(p.completedLessonsCount))
          : 0,
      quizzesAnswered:
        typeof p.quizzesAnswered === 'number' && Number.isFinite(p.quizzesAnswered)
          ? Math.max(0, Math.round(p.quizzesAnswered))
          : 0,
      quizzesCorrect:
        typeof p.quizzesCorrect === 'number' && Number.isFinite(p.quizzesCorrect)
          ? Math.max(0, Math.round(p.quizzesCorrect))
          : 0,
      badgesCount:
        typeof p.badgesCount === 'number' && Number.isFinite(p.badgesCount)
          ? Math.max(0, Math.round(p.badgesCount))
          : 0,
      streakDays:
        typeof p.streakDays === 'number' && Number.isFinite(p.streakDays)
          ? Math.max(0, Math.round(p.streakDays))
          : 0,
      friendIds: Array.isArray(p.friendIds)
        ? p.friendIds.filter((f): f is string => typeof f === 'string' && f !== id)
        : [],
      createdAt:
        typeof p.createdAt === 'number' && Number.isFinite(p.createdAt)
          ? p.createdAt
          : Date.now(),
      updatedAt:
        typeof p.updatedAt === 'number' && Number.isFinite(p.updatedAt)
          ? p.updatedAt
          : Date.now(),
    });
  });

  if (cleanProfiles.length === 0) return null;

  const activeId =
    typeof parsed.activeProfileId === 'string' && seenIds.has(parsed.activeProfileId)
      ? parsed.activeProfileId
      : cleanProfiles[0].id;

  return {
    version: 1,
    activeProfileId: activeId,
    profiles: cleanProfiles,
  };
}

function saveRegistry(reg: ProfilesRegistryState): void {
  try {
    safeStorageSet(PROFILES_REGISTRY_KEY, JSON.stringify(reg));
  } catch {
    // Ignore storage limits
  }
}

export function ensureProfilesInitialized(): ProfilesRegistryState {
  try {
    const raw = safeStorageGet(PROFILES_REGISTRY_KEY);
    if (raw) {
      const parsed = sanitizeRegistry(JSON.parse(raw));
      if (parsed) {
        return parsed;
      }
    }
  } catch {
    // Fall through to first-time bootstrap
  }

  const now = Date.now();
  const initialId = 'profile_1';
  const metrics = readLiveMetrics(1);
  // Ensure avatar emblem is saved into initial daily profile if missing
  const daily = loadDailyAndProfileState();
  if (!daily.profile.avatarEmblemId && metrics.avatarEmblemId) {
    saveDailyAndProfileState({
      ...daily,
      profile: {
        ...daily.profile,
        avatarEmblemId: metrics.avatarEmblemId,
      },
    });
  }

  const initialMeta: BrowserProfileMeta = {
    id: initialId,
    ...metrics,
    friendIds: [],
    createdAt: now,
    updatedAt: now,
  };

  saveSlotSnapshot(initialId, captureCurrentLiveSlot());
  const reg: ProfilesRegistryState = {
    version: 1,
    activeProfileId: initialId,
    profiles: [initialMeta],
  };
  saveRegistry(reg);
  return reg;
}

export function syncActiveProfileSnapshot(
  overrides?: ProfileLiveOverrides
): ProfilesRegistryState {
  const reg = ensureProfilesInitialized();
  const idx = reg.profiles.findIndex((p) => p.id === reg.activeProfileId);
  const targetIdx = idx >= 0 ? idx : 0;
  const activeProfile = reg.profiles[targetIdx];

  const liveMetrics = readLiveMetrics(targetIdx + 1, overrides);
  const updatedMeta: BrowserProfileMeta = {
    ...activeProfile,
    ...liveMetrics,
    updatedAt: Date.now(),
  };

  const nextProfiles = [...reg.profiles];
  nextProfiles[targetIdx] = updatedMeta;

  const nextReg: ProfilesRegistryState = {
    ...reg,
    activeProfileId: activeProfile.id,
    profiles: nextProfiles,
  };

  saveSlotSnapshot(activeProfile.id, captureCurrentLiveSlot());
  saveRegistry(nextReg);
  return nextReg;
}

export function listBrowserProfiles(
  overrides?: ProfileLiveOverrides
): ProfilesRegistryState {
  return syncActiveProfileSnapshot(overrides);
}

export function createBrowserProfile(params: {
  name: string;
  unitName?: string;
  district?: string;
  avatarEmblemId?: string;
}): { ok: boolean; profile?: BrowserProfileMeta; error?: string } {
  const cleanName = sanitizePlayerText(params.name, 60);
  const cleanUnit = sanitizePlayerText(params.unitName || '', 60);
  if (cleanName.length < 2) {
    return {
      ok: false,
      error: 'പ്രൊഫൈൽ പേര് കുറഞ്ഞത് 2 അക്ഷരമെങ്കിലും വേണം.',
    };
  }

  // Save current active profile before switching workspace
  const reg = syncActiveProfileSnapshot();
  if (reg.profiles.length >= 12) {
    return {
      ok: false,
      error: 'ഒരു ബ്രൗസറിൽ പരമാവധി 12 പ്രൊഫൈലുകൾ വരെ ചേർക്കാം.',
    };
  }

  const newId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const chosenEmblem = sanitizeAvatarEmblemId(
    params.avatarEmblemId || generateRandomProceduralAvatarId()
  );

  // Switch live storage cleanly to fresh profile data
  clearLivePerProfileKeys();
  const freshDaily = createFreshDailyForProfile({
    name: cleanName,
    unitName: cleanUnit,
    district: params.district?.trim() || '',
    avatarEmblemId: chosenEmblem,
  });
  saveDailyAndProfileState(freshDaily);
  saveGameState(createEmptySavedGameState());
  saveCompletedLessonIds([]);

  const now = Date.now();
  const newMeta: BrowserProfileMeta = {
    id: newId,
    name: cleanName,
    unitName: cleanUnit,
    district: params.district?.trim() || '',
    avatarEmblemId: chosenEmblem,
    xp: 0,
    completedLessonsCount: 0,
    quizzesAnswered: 0,
    quizzesCorrect: 0,
    badgesCount: 0,
    streakDays: 0,
    friendIds: [],
    createdAt: now,
    updatedAt: now,
  };

  saveSlotSnapshot(newId, captureCurrentLiveSlot());
  const nextReg: ProfilesRegistryState = {
    version: 1,
    activeProfileId: newId,
    profiles: [...reg.profiles, newMeta],
  };
  saveRegistry(nextReg);

  return { ok: true, profile: newMeta };
}

export function switchBrowserProfile(targetProfileId: string): {
  ok: boolean;
  profile?: BrowserProfileMeta;
  error?: string;
} {
  const reg = syncActiveProfileSnapshot();
  const target = reg.profiles.find((p) => p.id === targetProfileId);
  if (!target) {
    return { ok: false, error: 'തിരഞ്ഞെടുത്ത പ്രൊഫൈൽ കണ്ടെത്താനായില്ല.' };
  }

  if (reg.activeProfileId === targetProfileId) {
    return { ok: true, profile: target };
  }

  const slot = loadSlotSnapshot(targetProfileId);
  if (slot) {
    applySlotToLiveStorage(slot);
  } else {
    clearLivePerProfileKeys();
    saveDailyAndProfileState(
      createFreshDailyForProfile({
        name: target.name,
        unitName: target.unitName,
        district: target.district,
        avatarEmblemId: target.avatarEmblemId,
      })
    );
    saveGameState(createEmptySavedGameState());
    saveCompletedLessonIds([]);
    saveSlotSnapshot(targetProfileId, captureCurrentLiveSlot());
  }

  saveRegistry({
    ...reg,
    activeProfileId: targetProfileId,
  });

  return { ok: true, profile: target };
}

export function resetBrowserProfile(targetProfileId?: string): {
  ok: boolean;
  wasActive: boolean;
  profileName: string;
} {
  const reg = syncActiveProfileSnapshot();
  const effectiveId = targetProfileId || reg.activeProfileId;
  const idx = reg.profiles.findIndex((p) => p.id === effectiveId);
  if (idx === -1) {
    return { ok: false, wasActive: false, profileName: '' };
  }

  const target = reg.profiles[idx];
  const isActive = reg.activeProfileId === effectiveId;

  const buildCleanSlot = (): Record<string, string> => {
    const cleanDaily = createFreshDailyForProfile({
      name: target.name,
      unitName: target.unitName,
      district: target.district,
      avatarEmblemId: target.avatarEmblemId,
    });
    const cleanGame = createEmptySavedGameState();
    return {
      skssf_guide_daily_v1: JSON.stringify(cleanDaily),
      skssf_guide_progress_v2: JSON.stringify(cleanGame),
      skssf_guide_completed_lessons_v1: JSON.stringify([]),
      skssf_confirmed_lessons_v1: JSON.stringify({}),
    };
  };

  const resetMeta: BrowserProfileMeta = {
    ...target,
    xp: 0,
    completedLessonsCount: 0,
    quizzesAnswered: 0,
    quizzesCorrect: 0,
    badgesCount: 0,
    streakDays: 0,
    updatedAt: Date.now(),
  };

  const nextProfiles = [...reg.profiles];
  nextProfiles[idx] = resetMeta;

  if (isActive) {
    clearLivePerProfileKeys();
    saveDailyAndProfileState(
      createFreshDailyForProfile({
        name: target.name,
        unitName: target.unitName,
        district: target.district,
        avatarEmblemId: target.avatarEmblemId,
      })
    );
    saveGameState(createEmptySavedGameState());
    saveCompletedLessonIds([]);
    saveSlotSnapshot(effectiveId, captureCurrentLiveSlot());
  } else {
    saveSlotSnapshot(effectiveId, buildCleanSlot());
  }

  saveRegistry({
    ...reg,
    profiles: nextProfiles,
  });

  return { ok: true, wasActive: isActive, profileName: target.name };
}

export function deleteBrowserProfile(targetProfileId?: string): {
  ok: boolean;
  deletedName: string;
  switchedToName?: string;
  recreatedFreshDefault: boolean;
} {
  const reg = syncActiveProfileSnapshot();
  const effectiveId = targetProfileId || reg.activeProfileId;
  const target = reg.profiles.find((p) => p.id === effectiveId);
  if (!target) {
    return { ok: false, deletedName: '', recreatedFreshDefault: false };
  }

  safeStorageRemove(slotKey(effectiveId));

  const remaining = reg.profiles
    .filter((p) => p.id !== effectiveId)
    .map((p) => ({
      ...p,
      friendIds: p.friendIds.filter((fId) => fId !== effectiveId),
    }));

  if (remaining.length === 0) {
    // Last profile deleted: initialize a clean default profile
    clearLivePerProfileKeys();
    const freshId = 'profile_1';
    const freshName = 'പ്രൊഫൈൽ 1';
    const freshEmblem = generateRandomProceduralAvatarId();
    saveDailyAndProfileState(
      createFreshDailyForProfile({
        name: freshName,
        unitName: '',
        avatarEmblemId: freshEmblem,
      })
    );
    saveGameState(createEmptySavedGameState());
    saveCompletedLessonIds([]);
    const now = Date.now();
    const freshMeta: BrowserProfileMeta = {
      id: freshId,
      name: freshName,
      unitName: '',
      district: '',
      avatarEmblemId: freshEmblem,
      xp: 0,
      completedLessonsCount: 0,
      quizzesAnswered: 0,
      quizzesCorrect: 0,
      badgesCount: 0,
      streakDays: 0,
      friendIds: [],
      createdAt: now,
      updatedAt: now,
    };
    saveSlotSnapshot(freshId, captureCurrentLiveSlot());
    saveRegistry({
      version: 1,
      activeProfileId: freshId,
      profiles: [freshMeta],
    });
    return {
      ok: true,
      deletedName: target.name,
      recreatedFreshDefault: true,
    };
  }

  const deletedActive = reg.activeProfileId === effectiveId;
  const nextActive = deletedActive
    ? remaining[0]
    : remaining.find((p) => p.id === reg.activeProfileId) || remaining[0];

  if (deletedActive) {
    const slot = loadSlotSnapshot(nextActive.id);
    if (slot) {
      applySlotToLiveStorage(slot);
    } else {
      clearLivePerProfileKeys();
      saveDailyAndProfileState(
        createFreshDailyForProfile({
          name: nextActive.name,
          unitName: nextActive.unitName,
          district: nextActive.district,
          avatarEmblemId: nextActive.avatarEmblemId,
        })
      );
      saveGameState(createEmptySavedGameState());
      saveCompletedLessonIds([]);
    }
  }

  saveRegistry({
    version: 1,
    activeProfileId: nextActive.id,
    profiles: remaining,
  });

  return {
    ok: true,
    deletedName: target.name,
    switchedToName: deletedActive ? nextActive.name : undefined,
    recreatedFreshDefault: false,
  };
}

export function toggleProfileFriendConnection(
  targetProfileId: string,
  connect = true
): ProfilesRegistryState {
  const reg = syncActiveProfileSnapshot();
  const activeIdx = reg.profiles.findIndex((p) => p.id === reg.activeProfileId);
  if (activeIdx === -1 || targetProfileId === reg.activeProfileId) return reg;
  if (!reg.profiles.some((p) => p.id === targetProfileId)) return reg;

  const active = reg.profiles[activeIdx];
  const nextFriendIds = connect
    ? Array.from(new Set([...active.friendIds, targetProfileId]))
    : active.friendIds.filter((id) => id !== targetProfileId);

  const nextProfiles = [...reg.profiles];
  nextProfiles[activeIdx] = {
    ...active,
    friendIds: nextFriendIds,
    updatedAt: Date.now(),
  };

  const nextReg: ProfilesRegistryState = {
    ...reg,
    profiles: nextProfiles,
  };
  saveRegistry(nextReg);
  return nextReg;
}

export function buildMultiProfileLeaderboard(
  reg: ProfilesRegistryState
): {
  leaderboard: ProfileLeaderboardEntry[];
  friendSuggestions: ProfileLeaderboardEntry[];
  connectedFriends: ProfileLeaderboardEntry[];
  frontSuggestion: FrontProfileSuggestion;
} {
  const activeMeta =
    reg.profiles.find((p) => p.id === reg.activeProfileId) || reg.profiles[0];
  const friendSet = new Set(activeMeta?.friendIds || []);

  const sorted = [...reg.profiles].sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    if (b.completedLessonsCount !== a.completedLessonsCount) {
      return b.completedLessonsCount - a.completedLessonsCount;
    }
    if (b.quizzesCorrect !== a.quizzesCorrect) {
      return b.quizzesCorrect - a.quizzesCorrect;
    }
    return a.createdAt - b.createdAt;
  });

  const leaderboard: ProfileLeaderboardEntry[] = sorted.map((p, idx) => ({
    ...p,
    rankPosition: idx + 1,
    accuracyPct:
      p.quizzesAnswered > 0
        ? Math.round((p.quizzesCorrect / p.quizzesAnswered) * 100)
        : 0,
    isActive: p.id === reg.activeProfileId,
    isFriend: friendSet.has(p.id),
  }));

  const others = leaderboard.filter((p) => !p.isActive);
  const friendSuggestions = others.filter((p) => !p.isFriend);
  const connectedFriends = others.filter((p) => p.isFriend);

  let frontSuggestion: FrontProfileSuggestion;
  const activeEntry = leaderboard.find((p) => p.isActive) || leaderboard[0];
  const leader = leaderboard[0];

  if (reg.profiles.length === 1) {
    frontSuggestion = {
      kind: 'add_second_profile',
      headline: 'കൂട്ടുകാരനെയോ കുടുംബാംഗത്തെയോ ചേർക്കാം!',
      detail:
        'ഒരേ ബ്രൗസറിൽ രണ്ടാമത്തെ പ്രൊഫൈൽ കൂടി ചേർത്താൽ നിങ്ങൾ തമ്മിലുള്ള പ്രത്യേക ലീഡർബോർഡും സൗഹൃദ മത്സരവും ആരംഭിക്കാം.',
    };
  } else if (friendSuggestions.length > 0) {
    const suggested = friendSuggestions[0];
    frontSuggestion = {
      kind: 'add_friend_profile',
      targetProfile: suggested,
      headline: `ഫ്രണ്ട് സജഷൻ: ${suggested.name}`,
      detail: `${suggested.name} ഇപ്പോൾ ഈ ബ്രൗസറിലുണ്ട് (${suggested.xp} XP · ${suggested.completedLessonsCount} പാഠങ്ങൾ). കൂട്ടുകാരനായി ചേർത്ത് ലീഡർബോർഡിൽ മത്സരിക്കാം!`,
    };
  } else if (leader && activeEntry && leader.id !== activeEntry.id) {
    const xpGap = Math.max(1, leader.xp - activeEntry.xp + 1);
    frontSuggestion = {
      kind: 'challenge_leader',
      targetProfile: leader,
      xpGap,
      headline: `${leader.name}-നെ മറികടക്കാൻ ${xpGap} XP കൂടി!`,
      detail: `നിലവിൽ #1 സ്ഥാനത്ത് ${leader.name} (${leader.xp} XP) ആണ്. ഒരു പാഠമോ മിനി ഗെയിമോ കളിച്ച് മുന്നേറാം!`,
    };
  } else {
    const runnerUp = leaderboard[1];
    frontSuggestion = {
      kind: 'keep_lead',
      targetProfile: runnerUp,
      headline: `മികച്ചത്! നിങ്ങൾ #1 സ്ഥാനത്താണ് (${activeEntry.xp} XP)`,
      detail: runnerUp
        ? `${runnerUp.name} (${runnerUp.xp} XP) തൊട്ടുപിന്നിലുണ്ട് — കൂടുതൽ പാഠങ്ങൾ പൂർത്തിയാക്കി ലീഡ് നിലനിർത്തൂ!`
        : 'നിങ്ങളുടെ പഠന മുന്നേറ്റം തുടരൂ!',
    };
  }

  return {
    leaderboard,
    friendSuggestions,
    connectedFriends,
    frontSuggestion,
  };
}
