import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  Flame,
  Gamepad2,
  Scale,
  Settings,
  Share2,
  Trophy,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { WhatsAppBrandSvg } from './components/WhatsAppBrandSvg';
import { ModalHistoryStackProvider, useRegisterModal } from './utils/modalStack';
import { Z_CLASS } from './utils/zIndexScale';
import type { SettingsHubSection } from './components/SettingsHubModal';
import type { L1Tab } from './components/Level1Story';
import type { L2GameTab } from './components/Level2Ecosystem';
import type { L3Tab } from './components/Level3Organizer';
import type { L4Tab } from './components/Level4Strategy';
import {
  MinimalFlagIconBadge,
} from './components/SpotlightTutorialKit';

const Level1Story = lazy(() =>
  import('./components/Level1Story').then((m) => ({ default: m.Level1Story }))
);
const Level2Ecosystem = lazy(() =>
  import('./components/Level2Ecosystem').then((m) => ({ default: m.Level2Ecosystem }))
);
const Level3Organizer = lazy(() =>
  import('./components/Level3Organizer').then((m) => ({ default: m.Level3Organizer }))
);
const Level4Strategy = lazy(() =>
  import('./components/Level4Strategy').then((m) => ({ default: m.Level4Strategy }))
);
const StoryPrologueTheater = lazy(() =>
  import('./components/StoryIntroAndBoard').then((m) => ({ default: m.StoryPrologueTheater }))
);
const VisualStoryboardArena = lazy(() =>
  import('./components/StoryIntroAndBoard').then((m) => ({ default: m.VisualStoryboardArena }))
);
const SkssfPovJourneyGame = lazy(() =>
  import('./components/SkssfPovJourneyGame').then((m) => ({ default: m.SkssfPovJourneyGame }))
);
const AllLessonsMapPage = lazy(() =>
  import('./components/AllLessonsMapPage').then((m) => ({ default: m.AllLessonsMapPage }))
);
const MiniGamesArcadeHub = lazy(() =>
  import('./components/MiniGamesArcadeHub').then((m) => ({ default: m.MiniGamesArcadeHub }))
);
const ClassicProfileView = lazy(() =>
  import('./components/ClassicProfileView').then((m) => ({ default: m.ClassicProfileView }))
);
const ShareableBadgeStudio = lazy(() =>
  import('./components/ShareableBadgeStudio').then((m) => ({ default: m.ShareableBadgeStudio }))
);
const OfficialResourceHubModal = lazy(() =>
  import('./components/OfficialResourceHubModal').then((m) => ({
    default: m.OfficialResourceHubModal,
  }))
);
const DailyChallengeModal = lazy(() =>
  import('./components/DailyChallengeModal').then((m) => ({
    default: m.DailyChallengeModal,
  }))
);
const LevelBossChallengeModal = lazy(() =>
  import('./components/GrandFinaleAndBossModals').then((m) => ({
    default: m.LevelBossChallengeModal,
  }))
);
const GrandFinaleVaultModal = lazy(() =>
  import('./components/GrandFinaleAndBossModals').then((m) => ({
    default: m.GrandFinaleVaultModal,
  }))
);
const SettingsHubModal = lazy(() =>
  import('./components/SettingsHubModal').then((m) => ({
    default: m.SettingsHubModal,
  }))
);
import {
  EcosystemProvider,
  useEcosystem,
} from './utils/ecosystemStore';
import { computePlayerRank } from './utils/rankSystem';
import { detectBrowserInstallEnvironment } from './utils/communityPeersEngine';
import { ProfileAvatarBadge } from './utils/profileAvatar';
import { emitXpRewardBurst } from './components/CoinRewardAnimator';
import { getTodaySpecialGame } from './components/DailyChallengeModal';
import {
  AudioLoadingFloatBadge,
  EasterEggItem,
  StoryNarrationStrip,
  SurpriseGiftChestModal,
} from './components/GameEffects';
import { SupportDeveloperModal } from './components/SupportDeveloperModal';
import { LegalPrivacyModal } from './components/LegalPrivacyModal';
import {
  ALL_LESSONS,
  getAllUnseenLessons,
  loadCompletedLessonIds,
  saveCompletedLessonIds,
} from './utils/lessonTracker';
import {
  clearAllAppStorage,
  clearSavedGameState,
  DailyAndProfileState,
  loadDailyAndProfileState,
  loadSavedGameState,
  QuizAnswerMap,
  recordGenuineDailyActivity,
  saveDailyAndProfileState,
  saveGameState,
  UnitProfile,
} from './utils/gameStorage';
import { useOnlineStatus, usePWAInstall } from './utils/usePWAInstall';
import { sound } from './utils/sound';
import { narrator } from './utils/narrator';
import { GameLivesProvider } from './utils/gameLivesContext';
import {
  LessonFlowProvider,
  useLessonFlow,
} from './utils/lessonFlowContext';
import { GuideGameAboutModal, GuideGameBrandLogo } from './components/GameLivesHud';
import { LessonStorylineCard } from './data/lessonStorylines';
import {
  copyAppShareLink,
  copyLessonShareLink,
  getAppShareUrl,
  getLessonShareUrl,
  getWhatsAppShareHref,
  isLocalFileProtocol,
  LOCAL_FILE_SHARE_NOTICE_ML,
  resolveLessonFromUrl,
  syncLessonUrl,
} from './utils/shareLink';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { displayPrefs } from './utils/displayPrefs';
import { MultiProfileHubPanel } from './components/MultiProfileHubPanel';
import {
  createBrowserProfile,
  deleteBrowserProfile,
  ensureProfilesInitialized,
  resetBrowserProfile,
  switchBrowserProfile,
  syncActiveProfileSnapshot,
  toggleProfileFriendConnection,
  type ProfilesRegistryState,
} from './utils/profileManager';

const StageLoadingFallback: React.FC = () => (
  <div className="rounded-3xl border border-emerald-200 bg-white p-8 sm:p-10 text-center shadow-2xs space-y-3">
    <div className="w-9 h-9 rounded-full border-3 border-emerald-200 border-t-emerald-700 animate-spin mx-auto" />
    <p className="text-xs sm:text-sm font-extrabold text-emerald-950">
      പാഠവും ഗെയിമും തയ്യാറാക്കുന്നു...
    </p>
  </div>
);

type LevelNumber = 1 | 2 | 3 | 4;
type AppStage = 'prologue' | 'storyboard' | 'world' | 'pov';

const LEVEL_META: { id: LevelNumber; short: string; full: string; introSpeech: string }[] = [
  {
    id: 1,
    short: '⛵ 1. യൂണിറ്റ് തലം',
    full: 'ഘട്ടം 1 · യൂണിറ്റ് തലം — ചരിത്ര വേരുകളും ഔദ്യോഗിക പതാകകളും',
    introSpeech:
      'യൂണിറ്റ് തലത്തിലേക്ക് സ്വാഗതം! ചരിത്ര യാത്രയിലെ 5 വ്യത്യസ്ത ഗെയിമുകളിലൂടെ സമസ്തയുടെ പാരമ്പര്യവും ഔദ്യോഗിക പതാകകളും പഠിക്കാം!',
  },
  {
    id: 2,
    short: '🏛️ 2. ക്ലസ്റ്റർ & മേഖല',
    full: 'ഘട്ടം 2 · ക്ലസ്റ്റർ & മേഖലാ തലം — യൂണിറ്റ്–കമ്മിറ്റി രൂപീകരണവും 17 വിങ്ങുകളും',
    introSpeech:
      'ക്ലസ്റ്റർ, മേഖലാ തലത്തിലേക്ക് സ്വാഗതം! ഇവിടെ യൂണിറ്റ് എങ്ങനെ കൊണ്ടുനടക്കണം, കമ്മിറ്റിയിലെ സ്ഥാനങ്ങൾ എന്തെല്ലാം, 17 വിങ്ങുകളുടെ ദൗത്യങ്ങൾ എന്തെല്ലാം എന്ന് പരിചയപ്പെടാം!',
  },
  {
    id: 3,
    short: '🎈 3. ജില്ലാ തലം',
    full: 'ഘട്ടം 3 · ജില്ലാ തലം — ആദർശ കവചം, ജ്ഞാനച്ചുരുൾ, ഓഫീസ് ഡെസ്ക് & ന്യൂസ്‌റൂം',
    introSpeech:
      'ജില്ലാ തലത്തിലേക്ക് സ്വാഗതം! നല്ല ഗുണങ്ങൾ പിടിച്ചെടുക്കാം, ഒരു യൂണിറ്റ് ഓഫീസ് ഡെസ്കിലെ ഉത്തരവാദിത്തങ്ങളും ന്യൂസ്‌റൂം കലയും പഠിക്കാം!',
  },
  {
    id: 4,
    short: '🗼 4. സ്റ്റേറ്റ് & ഗ്ലോബൽ',
    full: 'ഘട്ടം 4 · സ്റ്റേറ്റ് & ഗ്ലോബൽ തലം — ശാഖ മുതൽ SIC വരെ, സൈബർ ഷീൽഡ് & സാക്ഷ്യപത്രം',
    introSpeech:
      'സ്റ്റേറ്റ് & ഗ്ലോബൽ തലത്തിലേക്ക് സ്വാഗതം! ശാഖ മുതൽ ഗ്ലോബൽ വരെയുള്ള ഘടന കയറി നിങ്ങളുടെ പേരിലുള്ള SKSSF ഗൈഡ് സാക്ഷ്യപത്രം സ്വന്തമാക്കൂ!',
  },
];

function getInitialTabForLesson<T extends string>(
  lessonId: string | undefined,
  stage: AppStage,
  level?: LevelNumber
): T | undefined {
  if (!lessonId) return undefined;
  const match = ALL_LESSONS.find((l) => l.id === lessonId);
  if (!match || match.stage !== stage) return undefined;
  if (level && match.level !== level) return undefined;
  return match.tab as T | undefined;
}

interface WelcomeIntroScreenProps {
  xp: number;
  completedCount: number;
  totalLessons: number;
  activeLessonTitle?: string;
  streakDays: number;
  todaySpecialGameDone: boolean;
  profileRegistry: ProfilesRegistryState;
  onCreateProfile: (params: { name: string; unitName?: string }) => void;
  onSwitchProfile: (profileId: string) => void;
  onResetProfile: (profileId: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onToggleFriend: (profileId: string, connect: boolean) => void;
  onOpenProfileSettings: () => void;
  onStartJourney: () => void;
  onOpenAllLessons: () => void;
  onOpenArcade: () => void;
  onOpenBadgeStudio: () => void;
  onOpenDailyChallenge: () => void;
  onOpenSupport: () => void;
}

const WelcomeIntroScreen: React.FC<WelcomeIntroScreenProps> = ({
  xp,
  completedCount,
  totalLessons,
  activeLessonTitle,
  streakDays,
  todaySpecialGameDone,
  profileRegistry,
  onCreateProfile,
  onSwitchProfile,
  onResetProfile,
  onDeleteProfile,
  onToggleFriend,
  onOpenProfileSettings,
  onStartJourney,
  onOpenAllLessons,
  onOpenArcade,
  onOpenBadgeStudio,
  onOpenDailyChallenge,
  onOpenSupport,
}) => {
  const hasSavedProgress = xp > 0 || completedCount > 0;
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [localFileNotice, setLocalFileNotice] = useState(false);
  const todaySpecial = getTodaySpecialGame();
  const progressPct = Math.round((completedCount / Math.max(1, totalLessons)) * 100);

  const handleQuickShare = async () => {
    sound.unlockAudio();
    sound.playClick();
    if (isLocalFileProtocol()) {
      setLocalFileNotice(true);
      return;
    }
    const shareUrl = getAppShareUrl();
    const shareText = `SKSSF ഗൈഡ് ഗെയിം — ${ALL_LESSONS.length} പാഠങ്ങളും മിനി-ഗെയിമുകളും കളിച്ച് വിജ്ഞാനം നേടാം!`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'SKSSF ഗൈഡ് ഗെയിം',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled
      }
    }
    const ok = await copyAppShareLink();
    if (ok) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2600);
    }
  };

  return (
    <section className="max-w-3xl mx-auto py-2 sm:py-5">
      <div className="rounded-3xl border-2 border-emerald-300 bg-white shadow-md overflow-hidden">
        {/* Classic Hero Banner */}
        <div className="relative bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 px-5 sm:px-7 py-5 sm:py-7 text-white border-b-4 border-amber-400 overflow-hidden">
          {!heroImgFailed && (
            <img
              src="./assets/og-guide-game.jpg"
              alt="SKSSF ഗൈഡ് ഗെയിം"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-emerald-950/92 via-emerald-950/84 to-slate-950/78"
          />
          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black tracking-wide shadow-xs">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>SKSSF ഗൈഡ് ഗെയിം · ക്ലാസിക്</span>
              </span>
              <span className="text-[11px] font-extrabold text-emerald-200 tracking-wide">
                വിജ്ഞാനം · വിനയം · സേവനം
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <GuideGameBrandLogo size="lg" className="ring-2 ring-white/40 shrink-0" />
              <div className="min-w-0">
                <h1
                  className="text-xl sm:text-3xl font-black leading-snug text-white"
                  style={{ textWrap: 'balance' }}
                >
                  കളിച്ചു പഠിക്കാം — വിജ്ഞാന യാത്ര!
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-emerald-100/95 font-bold leading-snug">
                  സമയപരിധിയോ ലോക്കുകളോ ഇല്ല! 62 പാഠങ്ങളും 35+ മിനി ഗെയിമുകളും സ്വന്തം വേഗത്തിൽ കളിച്ചു പഠിക്കാം.
                </p>
              </div>
            </div>

            {/* Clean Classic Progress Stats */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white/10 border border-emerald-300/40 px-2.5 py-2 flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-300/50 flex items-center justify-center text-sm shrink-0">
                  ⭐
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-amber-200 leading-none">ആകെ XP</p>
                  <p className="text-sm sm:text-base font-black text-white tabular-nums mt-0.5">
                    {xp}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white/10 border border-emerald-300/40 px-2.5 py-2 flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/30 border border-emerald-300/60 flex items-center justify-center text-sm shrink-0">
                  📚
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-emerald-200 leading-none">പാഠങ്ങൾ</p>
                  <p className="text-sm sm:text-base font-black text-white tabular-nums mt-0.5">
                    {completedCount}/{totalLessons}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white/10 border border-emerald-300/40 px-2.5 py-2 flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-300/50 flex items-center justify-center text-sm shrink-0">
                  ∞
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-sky-200 leading-none">മോഡ്</p>
                  <p className="text-xs sm:text-sm font-black text-white mt-0.5">
                    ഫ്രീ പ്ലേ
                  </p>
                </div>
              </div>
            </div>

            {/* Route Progress Bar */}
            <div className="rounded-2xl bg-slate-950/75 border border-emerald-400/60 px-3 py-2.5 space-y-2 shadow-inner">
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] sm:text-[11px] font-black shrink-0">
                  <MinimalFlagIconBadge size="xs" />
                  <span>തുടക്കം</span>
                </span>
                <div className="flex-1 flex items-center gap-1 px-1">
                  <div className="h-2 flex-1 rounded-full bg-slate-800 overflow-hidden border border-emerald-500/40">
                    <div
                      style={{ width: `${Math.max(8, progressPct)}%` }}
                      className="h-full bg-gradient-to-r from-emerald-400 via-amber-300 to-amber-400 rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] sm:text-[11px] font-black shrink-0">
                  🏁 {completedCount}/{totalLessons}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Game Actions */}
        <div className="p-4 sm:p-5 space-y-3.5">
          {hasSavedProgress && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-emerald-950 tabular-nums">
              <span>
                🎯 അടുത്ത പാഠം: {activeLessonTitle || `പാഠം ${completedCount + 1}`}
              </span>
              <span className="text-emerald-700">{xp} XP · {progressPct}%</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onStartJourney}
              className="sm:col-span-2 w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-gradient-to-b from-emerald-600 via-emerald-700 to-emerald-800 hover:from-emerald-500 hover:to-emerald-700 active:scale-[0.99] text-white font-black text-base sm:text-lg shadow-md border-b-4 border-emerald-950 ring-2 ring-amber-300/60 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>
                {hasSavedProgress
                  ? '📖 പഠനം തുടരാം'
                  : '📖 വിജ്ഞാന യാത്ര തുടങ്ങാം'}
              </span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenAllLessons}
              className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-400 text-amber-950 font-black text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span aria-hidden="true">🗺️</span>
              <span>എല്ലാ പാഠങ്ങളും ({totalLessons})</span>
            </button>

            <button
              type="button"
              onClick={onOpenArcade}
              className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-950 font-black text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>മിനി ഗെയിമുകൾ കളിക്കാം</span>
            </button>
          </div>

          {/* Bonus Special Games Strip */}
          <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50/60 to-white px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-black text-slate-900 leading-snug">
                  ⭐ 7 സ്പെഷ്യൽ ഗെയിമുകൾ · {todaySpecial.emoji} {todaySpecial.title}
                </p>
                <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                  {todaySpecialGameDone
                    ? `✅ ${streakDays} ദിവസം സ്ട്രീക്ക് · വീണ്ടും കളിക്കാം!`
                    : 'അക്ഷരപ്പലക, വേഡ് സെർച്ച് & സ്പെഷ്യൽ ഗെയിമുകൾ കളിക്കാം!'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenDailyChallenge}
              className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shrink-0 cursor-pointer transition-colors"
            >
              ബോണസ് കളിക്കാം
            </button>
          </div>

          {localFileNotice && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-950 leading-snug">
              {LOCAL_FILE_SHARE_NOTICE_ML}
            </div>
          )}

          {/* Dedicated Front Multi-Profile Leaderboard & Friend Suggestions */}
          <div className="pt-1">
            <MultiProfileHubPanel
              registry={profileRegistry}
              mode="front"
              onCreateProfile={onCreateProfile}
              onSwitchProfile={onSwitchProfile}
              onResetProfile={onResetProfile}
              onDeleteProfile={onDeleteProfile}
              onToggleFriend={onToggleFriend}
              onOpenSettingsProfiles={onOpenProfileSettings}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-bold text-slate-600">
            <span>✨ 17 വിങ്ങുകൾ · 🏆 സാക്ഷ്യപത്രം</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={onOpenBadgeStudio}
                className="text-amber-700 hover:text-amber-900 underline underline-offset-4 font-extrabold cursor-pointer"
              >
                ഫോട്ടോ ബാഡ്ജ്
              </button>
              <button
                type="button"
                onClick={handleQuickShare}
                className="inline-flex items-center gap-1 text-slate-700 hover:text-emerald-900 underline underline-offset-4 font-extrabold cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{shareCopied ? 'ലിങ്ക് കോപ്പി ചെയ്തു!' : 'ലിങ്ക് ഷെയർ ചെയ്യാം'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenSupport}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 font-extrabold transition-colors cursor-pointer"
              >
                <span>🎁 ഒരു ഹദിയ നൽകാം</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface LessonWorkspaceFrameProps {
  completedCount: number;
  totalLessons: number;
  children: React.ReactNode;
}

const LessonWorkspaceFrame: React.FC<LessonWorkspaceFrameProps> = ({
  completedCount,
  totalLessons,
  children,
}) => {
  const {
    activeLessonId,
    lessonViewStep,
    goToPlayStep,
    goToStudyStep,
    hasGameOnPage,
    isGameDone,
  } = useLessonFlow();
  const currentGameDone = isGameDone(activeLessonId);
  const [lessonCopied, setLessonCopied] = useState(false);
  const [shareBoxOpen, setShareBoxOpen] = useState(false);
  const lessonIdx = ALL_LESSONS.findIndex((l) => l.id === activeLessonId);
  const activeLesson = lessonIdx >= 0 ? ALL_LESSONS[lessonIdx] : null;
  const progressPct = Math.round((completedCount / Math.max(1, totalLessons)) * 100);
  const lessonShareUrl = activeLesson ? getLessonShareUrl(activeLesson.id) : '';

  useEffect(() => {
    setShareBoxOpen(false);
    setLessonCopied(false);
  }, [activeLessonId]);

  const handleCopyLessonLink = async () => {
    if (!activeLesson) return;
    sound.unlockAudio();
    const ok = await copyLessonShareLink(activeLesson.id);
    if (ok) {
      sound.playSuccess(2);
      setLessonCopied(true);
      window.setTimeout(() => setLessonCopied(false), 2400);
    }
  };

  const handleNativeShareLesson = async () => {
    if (!activeLesson || isLocalFileProtocol()) return;
    const url = getLessonShareUrl(activeLesson.id);
    const shareText = `പാഠം ${lessonIdx + 1}: ${activeLesson.title} — SKSSF ഗൈഡ് ഗെയിമിൽ കളിച്ചു പഠിക്കൂ!`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `SKSSF ഗൈഡ് ഗെയിം — ${activeLesson.title}`,
          text: shareText,
          url,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyLessonLink();
  };

  return (
    <div className="space-y-4">
      {activeLesson && (
        <div className="relative isolate rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-2xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1 flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 tabular-nums min-w-0">
                <span className="font-extrabold text-emerald-700 shrink-0">
                  പാഠം {lessonIdx + 1}/{totalLessons}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{activeLesson.title}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.unlockAudio();
                  sound.playClick();
                  setShareBoxOpen((v) => !v);
                }}
                aria-label="ഈ പാഠത്തിന്റെ ലിങ്ക് ഷെയർ ചെയ്യാം"
                aria-expanded={shareBoxOpen}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-extrabold transition-colors shrink-0 cursor-pointer ${
                  shareBoxOpen
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 text-slate-600 hover:text-emerald-800'
                }`}
              >
                <Share2 className="w-3 h-3" />
                <span className="hidden sm:inline">ഷെയർ</span>
              </button>
            </div>

            {hasGameOnPage && (
              <div
                className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 border border-slate-200 shrink-0"
                role="tablist"
                aria-label="പാഠത്തിന്റെ ഘട്ടങ്ങൾ"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={lessonViewStep === 'play'}
                  onClick={() => {
                    sound.unlockAudio();
                    sound.playClick();
                    goToPlayStep();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lessonViewStep === 'play'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1. ഗെയിം
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={lessonViewStep === 'study'}
                  onClick={() => {
                    sound.unlockAudio();
                    sound.playClick();
                    goToStudyStep();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lessonViewStep === 'study'
                      ? 'bg-amber-400 text-slate-950 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  2. പാഠം + ക്വിസ്
                </button>
              </div>
            )}
          </div>

          {shareBoxOpen && lessonShareUrl && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              {isLocalFileProtocol() && (
                <p className="text-[11px] font-bold text-amber-950 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 leading-snug">
                  {LOCAL_FILE_SHARE_NOTICE_ML}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={lessonShareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="പാഠത്തിന്റെ ഡയറക്ട് ലിങ്ക്"
                  className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-700"
                />
                <button
                  type="button"
                  onClick={handleCopyLessonLink}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer whitespace-nowrap"
                >
                  {lessonCopied ? '✓ കോപ്പി ചെയ്തു' : '📋 കോപ്പി'}
                </button>
                {!isLocalFileProtocol() &&
                  typeof navigator !== 'undefined' &&
                  typeof navigator.share === 'function' && (
                    <button
                      type="button"
                      onClick={handleNativeShareLesson}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-black cursor-pointer whitespace-nowrap"
                    >
                      📤 ഷെയർ
                    </button>
                  )}
                <a
                  href={getWhatsAppShareHref(
                    `പാഠം ${lessonIdx + 1}: ${activeLesson.title} — SKSSF ഗൈഡ് ഗെയിമിൽ പഠിക്കൂ!`,
                    lessonShareUrl
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 text-[11px] font-black inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <WhatsAppBrandSvg variant="glyph" className="w-3.5 h-3.5 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          )}

          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              style={{
                width: `${Math.max(progressPct, Math.round(((lessonIdx + 1) / Math.max(1, totalLessons)) * 100) * 0.25)}%`,
              }}
              className="h-full bg-gradient-to-r from-emerald-600 to-amber-400 transition-all duration-300"
            />
          </div>
        </div>
      )}

      {lessonViewStep === 'play' && hasGameOnPage && (
        <LessonStorylineCard lessonId={activeLessonId} />
      )}

      {children}

      {lessonViewStep === 'play' && hasGameOnPage && (
        <div className="rounded-2xl border-2 border-emerald-200 bg-white shadow-2xs px-4 py-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <p className="text-xs font-bold text-slate-700 text-center sm:text-left">
              {currentGameDone
                ? 'ഗെയിം പൂർത്തിയായി! ഇനി പാഠവും ക്വിസ്സും തുറന്ന് മുന്നോട്ട് പോകാം.'
                : 'ഗെയിം കളിച്ചും അല്ലെങ്കിൽ നേരിട്ടും പാഠത്തിലേക്ക് പോകാം.'}
            </p>
            <button
              type="button"
              onClick={() => {
                sound.unlockAudio();
                sound.playClick();
                goToStudyStep();
              }}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-500 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shrink-0"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>പാഠത്തിലേക്ക് പോകാം · ക്വിസ്</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface AppInnerProps {
  initialToast?: string;
  initialBottomTab?: 'lessons' | 'arcade' | 'profile';
  initialShowIntro?: boolean;
  onProfileSessionReload: (opts?: {
    toast?: string;
    tab?: 'lessons' | 'arcade' | 'profile';
    showIntro?: boolean;
  }) => void;
}

function AppInner({
  initialToast,
  initialBottomTab,
  initialShowIntro,
  onProfileSessionReload,
}: AppInnerProps) {
  const {
    state: ecoState,
    deleteProfileAndResetEcosystem,
    syncRestoredBackupLock,
  } = useEcosystem();
  const [profileRegistry, setProfileRegistry] = useState<ProfilesRegistryState>(() =>
    ensureProfilesInitialized()
  );
  const [savedInit] = useState(() => loadSavedGameState());
  const [initialDeepLink] = useState(() => resolveLessonFromUrl(ALL_LESSONS));
  const [initialCompleted] = useState<string[]>(() =>
    savedInit?.completedLessonIds?.length ? savedInit.completedLessonIds : loadCompletedLessonIds()
  );

  const [stage, setStage] = useState<AppStage>(
    () => initialDeepLink?.stage ?? savedInit?.stage ?? 'prologue'
  );
  const [currentLevel, setCurrentLevel] = useState<LevelNumber>(
    () => initialDeepLink?.level ?? savedInit?.currentLevel ?? 1
  );
  const [unlockedLevels, setUnlockedLevels] = useState<LevelNumber[]>([1, 2, 3, 4]);
  const [completedLevels, setCompletedLevels] = useState<LevelNumber[]>(() =>
    savedInit?.completedLevels?.length
      ? (savedInit.completedLevels.filter((n) => n >= 1 && n <= 4) as LevelNumber[])
      : []
  );
  const [xp, setXp] = useState<number>(() => savedInit?.xp ?? 0);
  const [awardedActions, setAwardedActions] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    savedInit?.awardedActions?.forEach((k) => {
      map[k] = true;
    });
    return map;
  });
  const [badges, setBadges] = useState<string[]>(() => savedInit?.badges ?? []);
  const [muted, setMuted] = useState<boolean>(() => sound.getSnapshot().muted);
  const [ambiencePlaying, setAmbiencePlaying] = useState<boolean>(
    () => sound.getSnapshot().ambiencePlaying
  );
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [aboutModalOpen, setAboutModalOpen] = useState<boolean>(false);
  const [dailyModalOpen, setDailyModalOpen] = useState<boolean>(false);
  const [badgeStudioOpen, setBadgeStudioOpen] = useState<boolean>(false);
  const [badgeStudioPreset, setBadgeStudioPreset] = useState<string>('starter_member');
  const [collectedEggs, setCollectedEggs] = useState<string[]>(
    () => savedInit?.collectedEggs ?? []
  );
  const [giftChestOpen, setGiftChestOpen] = useState<boolean>(false);
  const [celebrationEgg, setCelebrationEgg] = useState<EasterEggItem | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswerMap>(
    () => savedInit?.quizAnswers ?? {}
  );
  const [runNumber, setRunNumber] = useState<number>(() => savedInit?.runNumber ?? 1);
  const [dailyState, setDailyState] = useState<DailyAndProfileState>(() => loadDailyAndProfileState());
  const [attemptKey, setAttemptKey] = useState<number>(0);
  const [lessonJumpSeq, setLessonJumpSeq] = useState<number>(0);

  const [showIntro, setShowIntro] = useState<boolean>(() =>
    initialShowIntro !== undefined ? initialShowIntro : !initialDeepLink
  );
  const devUnlocked = false;
  const isPreviewMode = false;
  const [lessonsMapOpen, setLessonsMapOpen] = useState<boolean>(false);
  const [resourceHubOpen, setResourceHubOpen] = useState<boolean>(false);
  const [supportModalOpen, setSupportModalOpen] = useState<boolean>(false);
  const [legalModalOpen, setLegalModalOpen] = useState<boolean>(false);
  const [footerIosHint, setFooterIosHint] = useState<boolean>(false);
  const [bossLevel, setBossLevel] = useState<number | null>(null);
  const [grandFinaleOpen, setGrandFinaleOpen] = useState<boolean>(false);
  const [activeBottomTab, setActiveBottomTab] = useState<'lessons' | 'arcade' | 'profile'>(
    () => initialBottomTab ?? 'lessons'
  );
  const [settingsInitialSection, setSettingsInitialSection] = useState<SettingsHubSection>('all');
  const [ecoToast, setEcoToast] = useState<string | null>(() => initialToast ?? null);

  const showEcoToast = useCallback((msg: string) => {
    setEcoToast(msg);
  }, []);

  useEffect(() => {
    if (!ecoToast) return;
    const t = window.setTimeout(() => setEcoToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [ecoToast]);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const isAnyModalOpen =
    settingsOpen ||
    dailyModalOpen ||
    badgeStudioOpen ||
    giftChestOpen ||
    supportModalOpen ||
    aboutModalOpen ||
    resourceHubOpen ||
    legalModalOpen ||
    bossLevel !== null ||
    grandFinaleOpen;

  useEffect(() => {
    if (typeof document === 'undefined' || !isAnyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isAnyModalOpen]);

  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => initialCompleted);
  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => initialDeepLink?.id ?? savedInit?.activeLessonId ?? 'prologue_curiosity'
  );
  const [prologueInitialLessonId, setPrologueInitialLessonId] = useState<string | undefined>(() =>
    initialDeepLink?.stage === 'prologue'
      ? initialDeepLink.id
      : savedInit?.stage === 'prologue'
      ? savedInit?.activeLessonId
      : undefined
  );
  const [storyboardInitialTab, setStoryboardInitialTab] = useState<string | undefined>(() =>
    initialDeepLink?.stage === 'storyboard'
      ? initialDeepLink.tab
      : getInitialTabForLesson<string>(savedInit?.activeLessonId, 'storyboard')
  );
  const [povInitialTab, setPovInitialTab] = useState<string | undefined>(() =>
    initialDeepLink?.stage === 'pov'
      ? initialDeepLink.tab ?? initialDeepLink.id
      : getInitialTabForLesson<string>(savedInit?.activeLessonId, 'pov')
  );
  const [l1InitialTab, setL1InitialTab] = useState<L1Tab | undefined>(() =>
    initialDeepLink?.stage === 'world' && initialDeepLink.level === 1
      ? (initialDeepLink.tab as L1Tab)
      : getInitialTabForLesson<L1Tab>(savedInit?.activeLessonId, 'world', 1)
  );
  const [l2InitialTab, setL2InitialTab] = useState<L2GameTab | undefined>(() =>
    initialDeepLink?.stage === 'world' && initialDeepLink.level === 2
      ? (initialDeepLink.tab as L2GameTab)
      : getInitialTabForLesson<L2GameTab>(savedInit?.activeLessonId, 'world', 2)
  );
  const [l3InitialTab, setL3InitialTab] = useState<L3Tab | undefined>(() =>
    initialDeepLink?.stage === 'world' && initialDeepLink.level === 3
      ? (initialDeepLink.tab as L3Tab)
      : getInitialTabForLesson<L3Tab>(savedInit?.activeLessonId, 'world', 3)
  );
  const [l4InitialTab, setL4InitialTab] = useState<L4Tab | undefined>(() =>
    initialDeepLink?.stage === 'world' && initialDeepLink.level === 4
      ? (initialDeepLink.tab as L4Tab)
      : getInitialTabForLesson<L4Tab>(savedInit?.activeLessonId, 'world', 4)
  );

  useEffect(() => {
    saveCompletedLessonIds(completedLessonIds);
  }, [completedLessonIds]);

  useEffect(() => {
    saveGameState({
      version: 2,
      stage,
      currentLevel,
      activeLessonId,
      xp,
      awardedActions: Object.keys(awardedActions).filter((k) => awardedActions[k]),
      badges,
      unlockedLevels,
      completedLevels,
      completedLessonIds,
      collectedEggs,
      quizAnswers,
      lives: 3,
      runNumber,
      savedAt: Date.now(),
    });
  }, [
    stage,
    currentLevel,
    activeLessonId,
    xp,
    awardedActions,
    badges,
    unlockedLevels,
    completedLevels,
    completedLessonIds,
    collectedEggs,
    quizAnswers,
    runNumber,
  ]);

  useEffect(() => {
    saveDailyAndProfileState(dailyState);
  }, [dailyState]);

  const handleMarkLessonCompleted = useCallback((lessonId: string) => {
    setCompletedLessonIds((prev) => {
      if (prev.includes(lessonId)) return prev;
      setDailyState((d) =>
        recordGenuineDailyActivity({
          ...d,
          todayLessonsCount: d.todayLessonsCount + 1,
        })
      );
      return [...prev, lessonId];
    });
  }, []);

  const allUnseenLessons = useMemo(
    () => getAllUnseenLessons(completedLessonIds),
    [completedLessonIds]
  );

  const canonicalCompletedCount = useMemo(
    () => completedLessonIds.filter((id) => ALL_LESSONS.some((l) => l.id === id)).length,
    [completedLessonIds]
  );

  const activeLessonTitle = useMemo(
    () => ALL_LESSONS.find((l) => l.id === activeLessonId)?.title,
    [activeLessonId]
  );

  const [activeMilestone, setActiveMilestone] = useState<number | null>(null);
  const [milestoneShareCopied, setMilestoneShareCopied] = useState(false);

  const STAGE_MILESTONE_LABELS: Record<number, { title: string; badgePreset: string }> = {
    6: { title: 'ആമുഖ ഘട്ടം പൂർത്തിയാക്കി!', badgePreset: 'starter_member' },
    18: { title: 'പ്രായോഗിക യാത്ര പൂർത്തിയാക്കി!', badgePreset: 'jeep_starter' },
    26: { title: 'യൂണിറ്റ് തലം പൂർത്തിയാക്കി!', badgePreset: 'flag_keeper' },
    35: { title: 'ക്ലസ്റ്റർ & മേഖലാ തലം പൂർത്തിയാക്കി!', badgePreset: 'madrasa_guardian' },
    40: { title: 'ജില്ലാ തലം പൂർത്തിയാക്കി!', badgePreset: 'viqaya_hero' },
    [ALL_LESSONS.length]: {
      title: `എല്ലാ ${ALL_LESSONS.length} പാഠങ്ങളും പൂർത്തിയാക്കി!`,
      badgePreset: 'master_guide',
    },
  };

  useEffect(() => {
    const milestones = [6, 18, 26, 35, 40, ALL_LESSONS.length];
    const reached = milestones.filter((m) => canonicalCompletedCount >= m).pop();
    if (!reached) return;
    try {
      const raw = localStorage.getItem('skssf_milestones_seen_v1');
      const seen: number[] = raw ? JSON.parse(raw) : [];
      if (!seen.includes(reached)) {
        const next = [...seen, reached];
        localStorage.setItem('skssf_milestones_seen_v1', JSON.stringify(next));
        setActiveMilestone(reached);
        sound.playSuccess(3);
      }
    } catch {
      // Ignore storage errors
    }
  }, [canonicalCompletedCount]);

  const quizStats = useMemo(() => {
    const entries = Object.values(quizAnswers);
    return {
      answered: entries.length,
      correct: entries.filter((e) => e.isCorrect).length,
    };
  }, [quizAnswers]);

  const activePlayerName = (
    dailyState.profile.lockedCertificateName ||
    dailyState.profile.playerName ||
    ecoState.identity.displayName ||
    ''
  ).trim();

  useEffect(() => {
    const updated = syncActiveProfileSnapshot({
      xp,
      completedLessonsCount: canonicalCompletedCount,
      quizzesAnswered: quizStats.answered,
      quizzesCorrect: quizStats.correct,
      badgesCount: badges.length,
      streakDays: dailyState.streakDays,
      ...(activePlayerName ? { name: activePlayerName } : {}),
      unitName: dailyState.profile.unitName || '',
      district: dailyState.profile.district || '',
      avatarEmblemId: dailyState.profile.avatarEmblemId,
    });
    setProfileRegistry(updated);
  }, [
    xp,
    canonicalCompletedCount,
    quizStats.answered,
    quizStats.correct,
    badges.length,
    dailyState.streakDays,
    dailyState.profile.unitName,
    dailyState.profile.district,
    dailyState.profile.avatarEmblemId,
    activePlayerName,
  ]);

  const handleCreateProfile = useCallback(
    (params: { name: string; unitName?: string }) => {
      const res = createBrowserProfile(params);
      if (!res.ok || !res.profile) {
        showEcoToast(res.error || 'പ്രൊഫൈൽ ചേർക്കാൻ കഴിഞ്ഞില്ല.');
        return;
      }
      setSettingsOpen(false);
      onProfileSessionReload({
        toast: `✅ പുതിയ പ്രൊഫൈൽ “${res.profile.name}” ചേർത്തു!`,
        tab: 'lessons',
        showIntro: true,
      });
    },
    [onProfileSessionReload, showEcoToast]
  );

  const handleSwitchProfile = useCallback(
    (profileId: string) => {
      const res = switchBrowserProfile(profileId);
      if (!res.ok || !res.profile) {
        showEcoToast(res.error || 'പ്രൊഫൈലിലേക്ക് മാറാൻ കഴിഞ്ഞില്ല.');
        return;
      }
      setSettingsOpen(false);
      onProfileSessionReload({
        toast: `🔄 “${res.profile.name}” പ്രൊഫൈലിലേക്ക് മാറി!`,
        tab: activeBottomTab,
        showIntro: activeBottomTab === 'lessons',
      });
    },
    [activeBottomTab, onProfileSessionReload, showEcoToast]
  );

  const handleResetProfile = useCallback(
    (profileId: string) => {
      const res = resetBrowserProfile(profileId);
      if (!res.ok) return;
      if (res.wasActive) {
        setSettingsOpen(false);
        onProfileSessionReload({
          toast: `🔄 “${res.profileName}” പ്രൊഫൈൽ പുരോഗതി റീസെറ്റ് ചെയ്തു!`,
          tab: activeBottomTab,
          showIntro: true,
        });
      } else {
        setProfileRegistry(syncActiveProfileSnapshot());
        showEcoToast(`🔄 “${res.profileName}” പ്രൊഫൈൽ പുരോഗതി റീസെറ്റ് ചെയ്തു!`);
      }
    },
    [activeBottomTab, onProfileSessionReload, showEcoToast]
  );

  const handleDeleteProfile = useCallback(
    (profileId: string) => {
      const wasActive = profileId === profileRegistry.activeProfileId;
      const res = deleteBrowserProfile(profileId);
      if (!res.ok) return;
      if (wasActive || res.recreatedFreshDefault) {
        setSettingsOpen(false);
        const msg = res.switchedToName
          ? `🗑️ “${res.deletedName}” ഡിലീറ്റ് ചെയ്തു · “${res.switchedToName}” സജീവമാക്കി.`
          : `🗑️ “${res.deletedName}” ഡിലീറ്റ് ചെയ്തു.`;
        onProfileSessionReload({
          toast: msg,
          tab: 'lessons',
          showIntro: true,
        });
      } else {
        setProfileRegistry(syncActiveProfileSnapshot());
        showEcoToast(`🗑️ “${res.deletedName}” പ്രൊഫൈൽ ഡിലീറ്റ് ചെയ്തു.`);
      }
    },
    [onProfileSessionReload, profileRegistry.activeProfileId, showEcoToast]
  );

  const handleToggleProfileFriend = useCallback(
    (targetProfileId: string, connect: boolean) => {
      const nextReg = toggleProfileFriendConnection(targetProfileId, connect);
      setProfileRegistry(nextReg);
      const target = nextReg.profiles.find((p) => p.id === targetProfileId);
      if (target) {
        showEcoToast(
          connect
            ? `🤝 ${target.name}-നെ കൂട്ടുകാരനായി ചേർത്തു!`
            : `${target.name}-നെ കൂട്ടുകാർ ലിസ്റ്റിൽ നിന്ന് മാറ്റി.`
        );
      }
    },
    [showEcoToast]
  );

  const storyboardUnlocked = true;
  const povUnlocked = true;
  const world1Unlocked = true;

  const handleJumpToLesson = useCallback((lessonId: string) => {
    const target = ALL_LESSONS.find((l) => l.id === lessonId);
    if (!target) return;
    sound.unlockAudio();
    sound.playClick();

    if (target.stage === 'prologue') {
      setPrologueInitialLessonId(target.id);
      setStage('prologue');
    } else if (target.stage === 'storyboard') {
      setStoryboardInitialTab(target.tab);
      setStage('storyboard');
    } else if (target.stage === 'pov') {
      setPovInitialTab(target.tab ?? target.id);
      setStage('pov');
    } else if (target.stage === 'world' && target.level) {
      const lvl = target.level;
      if (lvl === 1 && target.tab) setL1InitialTab(target.tab as L1Tab);
      if (lvl === 2 && target.tab) setL2InitialTab(target.tab as L2GameTab);
      if (lvl === 3 && target.tab) setL3InitialTab(target.tab as L3Tab);
      if (lvl === 4 && target.tab) setL4InitialTab(target.tab as L4Tab);
      setStage('world');
      setCurrentLevel(lvl);
    }
    setActiveLessonId(target.id);
    setLessonJumpSeq((s) => s + 1);
    setActiveBottomTab('lessons');
    setShowIntro(false);
    setLessonsMapOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    syncLessonUrl(showIntro ? null : activeLessonId);
  }, [showIntro, activeLessonId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const rafId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [showIntro, lessonsMapOpen, stage, currentLevel, activeLessonId, activeBottomTab]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleLocationChange = () => {
      const target = resolveLessonFromUrl(ALL_LESSONS);
      if (target && target.id !== activeLessonId) {
        handleJumpToLesson(target.id);
      }
    };
    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, [activeLessonId, handleJumpToLesson]);

  useEffect(() => {
    if (!showIntro) return;
    const timer = window.setTimeout(() => {
      if (stage === 'prologue' || stage === 'storyboard') {
        void import('./components/StoryIntroAndBoard');
      } else if (stage === 'pov') {
        void import('./components/SkssfPovJourneyGame');
      } else if (currentLevel === 1) {
        void import('./components/Level1Story');
      } else if (currentLevel === 2) {
        void import('./components/Level2Ecosystem');
      } else if (currentLevel === 3) {
        void import('./components/Level3Organizer');
      } else {
        void import('./components/Level4Strategy');
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [showIntro, stage, currentLevel]);

  const computedPlayerRank = useMemo(
    () => computePlayerRank(xp, canonicalCompletedCount),
    [xp, canonicalCompletedCount]
  );
  const currentRank = computedPlayerRank.current.titleMl;

  const awardedActionsRef = React.useRef<Record<string, boolean>>(awardedActions);
  useEffect(() => {
    awardedActionsRef.current = awardedActions;
  }, [awardedActions]);

  const handleAwardXp = useCallback((amount: number, actionId: string) => {
    if (amount <= 0) return;
    if (awardedActionsRef.current[actionId]) return;
    awardedActionsRef.current = { ...awardedActionsRef.current, [actionId]: true };
    setAwardedActions((prev) => (prev[actionId] ? prev : { ...prev, [actionId]: true }));
    setXp((curr) => curr + amount);
    emitXpRewardBurst(amount);
  }, []);

  const handleQuizAnswered = useCallback(
    (lessonId: string, selectedIdx: number, isCorrect: boolean) => {
      let isFirstTimeAnswer = false;
      setQuizAnswers((prev) => {
        if (prev[lessonId]) return prev;
        isFirstTimeAnswer = true;
        return {
          ...prev,
          [lessonId]: {
            selectedIdx,
            isCorrect,
            answeredAt: Date.now(),
          },
        };
      });

      if (isCorrect) {
        handleAwardXp(15, `quiz_${lessonId}`);
        if (isFirstTimeAnswer) {
          setDailyState((d) =>
            recordGenuineDailyActivity({
              ...d,
              todayQuizzesCorrect: d.todayQuizzesCorrect + 1,
            })
          );
        }
      }
    },
    [handleAwardXp]
  );

  const handleUnlockBadge = (badge: string) => {
    setBadges((prev) => (prev.includes(badge) ? prev : [...prev, badge]));
  };

  const handleClaimEasterEgg = (egg: EasterEggItem) => {
    sound.unlockAudio();
    sound.playUnlock();
    if (!collectedEggs.includes(egg.id)) {
      setCollectedEggs((prev) => [...prev, egg.id]);
      handleAwardXp(25, `easter_${egg.id}`);
      handleUnlockBadge(egg.badge);
    }
    setCelebrationEgg(egg);
    setGiftChestOpen(true);
    narrator.speak(egg.speech, `${egg.emoji} ${egg.title}`);
  };

  const handleCompleteLevel = (level: LevelNumber) => {
    setCompletedLevels((prev) => (prev.includes(level) ? prev : [...prev, level]));
    if (level < 4) {
      const next = (level + 1) as LevelNumber;
      setStage('world');
      setCurrentLevel(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSwitchLevel = (lvlId: LevelNumber) => {
    sound.unlockAudio();
    sound.playClick();
    setLessonsMapOpen(false);
    setStage('world');
    setCurrentLevel(lvlId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartNewAttempt = () => {
    clearSavedGameState();
    saveCompletedLessonIds([]);
    setRunNumber((n) => n + 1);
    setStage('prologue');
    setCurrentLevel(1);
    setUnlockedLevels([1, 2, 3, 4]);
    setCompletedLevels([]);
    setXp(0);
    setAwardedActions({});
    setBadges([]);
    setCollectedEggs([]);
    setCompletedLessonIds([]);
    setQuizAnswers({});
    setActiveLessonId('prologue_curiosity');
    setPrologueInitialLessonId('prologue_curiosity');
    setStoryboardInitialTab(undefined);
    setPovInitialTab(undefined);
    setL1InitialTab(undefined);
    setL2InitialTab(undefined);
    setL3InitialTab(undefined);
    setL4InitialTab(undefined);
    setLessonsMapOpen(false);
    setActiveBottomTab('lessons');
    setShowIntro(false);
    setActiveMilestone(null);
    try {
      localStorage.removeItem('skssf_milestones_seen_v1');
    } catch {
      // Ignore
    }
    setAttemptKey((k) => k + 1);
    showEcoToast('🔄 പുതിയ പഠന ശ്രമം ആരംഭിച്ചു!');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearAllSavedData = async () => {
    clearAllAppStorage();
    deleteProfileAndResetEcosystem();
    displayPrefs.resetToDefaults();
    sound.resetToDefaults();
    await narrator.clearVoiceCache();
    setRunNumber(1);
    setDailyState(loadDailyAndProfileState());
    setStage('prologue');
    setCurrentLevel(1);
    setUnlockedLevels([1, 2, 3, 4]);
    setCompletedLevels([]);
    setXp(0);
    setAwardedActions({});
    setBadges([]);
    setCollectedEggs([]);
    setCompletedLessonIds([]);
    setQuizAnswers({});
    setActiveLessonId('prologue_curiosity');
    setPrologueInitialLessonId('prologue_curiosity');
    setStoryboardInitialTab(undefined);
    setPovInitialTab(undefined);
    setL1InitialTab(undefined);
    setL2InitialTab(undefined);
    setL3InitialTab(undefined);
    setL4InitialTab(undefined);
    setLessonsMapOpen(false);
    setActiveBottomTab('lessons');
    setShowIntro(true);
    setAttemptKey((k) => k + 1);
    showEcoToast('🗑️ എല്ലാ വിവരങ്ങളും പുതുക്കി.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClaimDailyMission = useCallback(
    (missionId: string, rewardXp: number) => {
      if (dailyState.claimedMissionsToday.includes(missionId)) return;
      handleAwardXp(rewardXp, `daily_${dailyState.todayDate}_${missionId}`);
      setDailyState((prev) => {
        if (prev.claimedMissionsToday.includes(missionId)) return prev;
        return {
          ...prev,
          claimedMissionsToday: [...prev.claimedMissionsToday, missionId],
        };
      });
    },
    [dailyState.claimedMissionsToday, dailyState.todayDate, handleAwardXp]
  );

  const handleCompleteDailySpecialGame = useCallback(
    (gameScore: number, _maxScore: number, isTodayOfficial: boolean) => {
      const alreadyDoneToday = Boolean(
        dailyState.todaySpecialGameDone ||
          dailyState.completedDailyGameDates?.includes(dailyState.todayDate)
      );
      if (isTodayOfficial && !alreadyDoneToday) {
        handleAwardXp(35, `daily_special_game_${dailyState.todayDate}`);
      }
      setDailyState((prev) => {
        const bestScore = Math.max(prev.dailyGameBestScore ?? 0, gameScore);
        if (!isTodayOfficial) {
          return { ...prev, dailyGameBestScore: bestScore };
        }
        const nextCompletedDates = prev.completedDailyGameDates?.includes(prev.todayDate)
          ? prev.completedDailyGameDates
          : [...(prev.completedDailyGameDates || []), prev.todayDate].slice(-60);
        return recordGenuineDailyActivity({
          ...prev,
          todaySpecialGameDone: true,
          completedDailyGameDates: nextCompletedDates,
          dailyGameBestScore: bestScore,
        });
      });
    },
    [
      dailyState.completedDailyGameDates,
      dailyState.todayDate,
      dailyState.todaySpecialGameDone,
      handleAwardXp,
    ]
  );

  const handleUpdateUnitProfile = useCallback((patch: Partial<UnitProfile>) => {
    setDailyState((prev) => {
      const nextAvatarEmblem =
        patch.avatarEmblemId !== undefined ? patch.avatarEmblemId : prev.profile.avatarEmblemId;
      const nextPrivacy =
        patch.privacy !== undefined
          ? { ...(prev.profile.privacy || {}), ...patch.privacy }
          : prev.profile.privacy;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          playerName:
            patch.playerName !== undefined
              ? patch.playerName.slice(0, 60)
              : prev.profile.playerName,
          unitName:
            patch.unitName !== undefined ? patch.unitName.slice(0, 60) : prev.profile.unitName,
          mekhalaName:
            patch.mekhalaName !== undefined
              ? patch.mekhalaName.slice(0, 60)
              : prev.profile.mekhalaName,
          ...(patch.country !== undefined
            ? { country: patch.country.slice(0, 40) }
            : prev.profile.country
            ? { country: prev.profile.country }
            : {}),
          ...(patch.state !== undefined
            ? { state: patch.state.slice(0, 40) }
            : prev.profile.state
            ? { state: prev.profile.state }
            : {}),
          ...(patch.district !== undefined
            ? { district: patch.district.slice(0, 45) }
            : prev.profile.district
            ? { district: prev.profile.district }
            : {}),
          avatarDataUrl: undefined,
          ...(nextAvatarEmblem ? { avatarEmblemId: nextAvatarEmblem } : {}),
          ...(nextPrivacy ? { privacy: nextPrivacy } : {}),
        },
      };
    });
  }, []);

  const handleRestoreFromBackup = useCallback(() => {
    syncRestoredBackupLock();
    const restored = loadSavedGameState();
    setDailyState(loadDailyAndProfileState());
    if (restored) {
      const targetLesson = ALL_LESSONS.find((l) => l.id === restored.activeLessonId);
      if (targetLesson) {
        if (targetLesson.stage === 'prologue') {
          setPrologueInitialLessonId(targetLesson.id);
        } else if (targetLesson.stage === 'storyboard') {
          setStoryboardInitialTab(targetLesson.tab);
        } else if (targetLesson.stage === 'pov') {
          setPovInitialTab(targetLesson.tab ?? targetLesson.id);
        } else if (targetLesson.stage === 'world' && targetLesson.level && targetLesson.tab) {
          if (targetLesson.level === 1) setL1InitialTab(targetLesson.tab as L1Tab);
          if (targetLesson.level === 2) setL2InitialTab(targetLesson.tab as L2GameTab);
          if (targetLesson.level === 3) setL3InitialTab(targetLesson.tab as L3Tab);
          if (targetLesson.level === 4) setL4InitialTab(targetLesson.tab as L4Tab);
        }
      }
      setStage(restored.stage);
      setCurrentLevel(restored.currentLevel);
      setActiveLessonId(restored.activeLessonId);
      setXp(restored.xp);
      const actionMap: Record<string, boolean> = {};
      restored.awardedActions.forEach((a) => {
        actionMap[a] = true;
      });
      setAwardedActions(actionMap);
      setBadges(restored.badges);
      setUnlockedLevels([1, 2, 3, 4]);
      setCompletedLevels(restored.completedLevels as LevelNumber[]);
      setCompletedLessonIds(restored.completedLessonIds);
      setCollectedEggs(restored.collectedEggs);
      setQuizAnswers(restored.quizAnswers);
      setRunNumber(restored.runNumber);
      setShowIntro(false);
      setLessonJumpSeq((s) => s + 1);
      setAttemptKey((k) => k + 1);
    }
  }, [syncRestoredBackupLock]);

  const effectivePlayerName = (
    dailyState.profile.lockedCertificateName ||
    dailyState.profile.playerName ||
    ecoState.identity.displayName ||
    ''
  ).trim();

  useEffect(() => {
    return sound.subscribe((snap) => {
      setMuted(snap.muted);
      setAmbiencePlaying(snap.ambiencePlaying);
    });
  }, []);

  useEffect(() => {
    if (stage === 'prologue' || (stage === 'world' && currentLevel === 1)) {
      sound.setAmbienceScene('harbor');
    } else if (stage === 'world' && currentLevel === 2) {
      sound.setAmbienceScene('conference');
    } else if (stage === 'world' && currentLevel === 3) {
      sound.setAmbienceScene('study');
    } else {
      sound.setAmbienceScene('heritage');
    }
  }, [stage, currentLevel]);

  const handleStartAdventure = () => {
    sound.unlockAudio();
    sound.playShipCreak();
    setStage('world');
    setCurrentLevel(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStoryboard = () => {
    sound.unlockAudio();
    setStage('storyboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    sound.setMuted(nextMuted);
    if (nextMuted) {
      setAmbiencePlaying(false);
      narrator.stop();
    } else {
      sound.unlockAudio();
      sound.playClick();
    }
  };

  const toggleAmbience = () => {
    if (muted) {
      setMuted(false);
      sound.setMuted(false);
    }
    sound.unlockAudio();
    const playing = sound.toggleAmbience();
    setAmbiencePlaying(playing);
  };

  const [touchedNavLabel, setTouchedNavLabel] = useState<string | null>(null);

  const quizDoneMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    Object.keys(quizAnswers).forEach((k) => {
      if (quizAnswers[k]) map[k] = true;
    });
    return map;
  }, [quizAnswers]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeLessonId, stage, currentLevel]);

  useRegisterModal('settings', settingsOpen, () => setSettingsOpen(false));
  useRegisterModal('about', aboutModalOpen, () => setAboutModalOpen(false));
  useRegisterModal('daily-challenge', dailyModalOpen, () => setDailyModalOpen(false));
  useRegisterModal('badge-studio', badgeStudioOpen, () => setBadgeStudioOpen(false));
  useRegisterModal('official-resources', resourceHubOpen, () => setResourceHubOpen(false));
  useRegisterModal('grand-finale', grandFinaleOpen, () => setGrandFinaleOpen(false));
  useRegisterModal('support', supportModalOpen, () => setSupportModalOpen(false));
  useRegisterModal('privacy', legalModalOpen, () => setLegalModalOpen(false));

  return (
    <GameLivesProvider lives={3} maxLives={3} lastBreakEvent={null}>
    <LessonFlowProvider
      activeLessonId={activeLessonId}
      quizDoneLessons={quizDoneMap}
      devUnlocked={devUnlocked}
      resetSignal={attemptKey}
      onOpenAllLessons={() => {
        setActiveBottomTab('lessons');
        setShowIntro(false);
        setLessonsMapOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    >
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Classic Top Header */}
      <header
        className={`sticky top-0 ${Z_CLASS.STICKY_HEADER} bg-white/95 dark:bg-slate-900/95 backdrop-blur-md [transform:translateZ(0)] border-b border-slate-200 dark:border-slate-800 shadow-2xs`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex flex-nowrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              setActiveBottomTab('lessons');
              setLessonsMapOpen(false);
              setShowIntro(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="ഹോം പേജിലേക്ക് പോകുക"
            title="SKSSF ഗൈഡ് ഗെയിം"
            className="inline-flex items-center gap-2 text-left shrink-0 min-h-[44px] pr-2 rounded-xl hover:bg-emerald-50/70 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <GuideGameBrandLogo size="sm" />
          </button>

          <div className="flex flex-nowrap items-center justify-end gap-1.5 sm:gap-2 shrink-0">
            <span className="hidden xs:inline-flex items-center gap-1 px-2.5 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] sm:text-xs font-black text-emerald-900 dark:text-emerald-200 tabular-nums">
              {canonicalCompletedCount}/{ALL_LESSONS.length} · {xp} XP
            </span>

            <button
              type="button"
              onClick={() => {
                sound.unlockAudio();
                sound.playClick();
                setActiveBottomTab('lessons');
                setShowIntro(false);
                setLessonsMapOpen((v) => !v);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="എല്ലാ പാഠങ്ങളുടെയും പട്ടിക"
              title="എല്ലാ പാഠങ്ങളും"
              className={`inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl border text-base shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                activeBottomTab === 'lessons' && lessonsMapOpen
                  ? 'bg-emerald-700 border-emerald-800 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-emerald-50'
              }`}
            >
              🗺️
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? 'ശബ്ദം ഓൺ ചെയ്യുക' : 'ശബ്ദം മ്യൂട്ട് ചെയ്യുക'}
              title={muted ? 'ശബ്ദം ഓൺ' : 'ശബ്ദം മ്യൂട്ട്'}
              className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 hover:bg-emerald-50 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {muted ? (
                <VolumeX className="w-5 h-5 text-slate-500" />
              ) : (
                <Volume2 className="w-5 h-5 text-emerald-800 dark:text-emerald-300" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sound.unlockAudio();
                sound.playClick();
                setSettingsInitialSection('all');
                setSettingsOpen(true);
              }}
              aria-label="സെറ്റിംഗ്സ്"
              title="സെറ്റിംഗ്സ്"
              className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Offline Mode Indicator Banner */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="bg-amber-50 border-b border-amber-300 px-3 py-1.5 text-center text-[11px] sm:text-xs font-extrabold text-amber-950 flex items-center justify-center gap-1.5"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span>ഓഫ്‌ലൈൻ മോഡ് — സേവ് ചെയ്ത പാഠങ്ങളും ഗെയിമുകളും ഇന്റർനെറ്റില്ലാതെ തുടരാം</span>
        </div>
      )}

      {/* Non-blocking Floating Top-Right Audio Loader */}
      <AudioLoadingFloatBadge />

      {/* Main Game Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-24 sm:pb-24">
        {ecoToast && (
          <div className="mb-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-extrabold text-emerald-950 shadow-xs">
            <span>{ecoToast}</span>
            <button
              type="button"
              onClick={() => setEcoToast(null)}
              aria-label="അടയ്ക്കുക"
              className="p-1 rounded-lg hover:bg-emerald-100 text-emerald-800 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeBottomTab === 'arcade' ? (
          <AppErrorBoundary onReset={() => setActiveBottomTab('lessons')}>
            <Suspense fallback={<StageLoadingFallback />}>
              <MiniGamesArcadeHub
                xp={xp}
                awardedActions={awardedActions}
                onAwardXp={handleAwardXp}
                onOpenSpecialGames={() => setDailyModalOpen(true)}
                onOpenBossChallenge={(lvl) => setBossLevel(lvl)}
                onOpenRapidQuiz={() => setGrandFinaleOpen(true)}
                onUnlockBadge={handleUnlockBadge}
                onOpenBadgeStudio={(preset) => {
                  setBadgeStudioPreset(preset);
                  setBadgeStudioOpen(true);
                }}
              />
            </Suspense>
          </AppErrorBoundary>
        ) : activeBottomTab === 'profile' ? (
          <AppErrorBoundary onReset={() => setActiveBottomTab('lessons')}>
            <Suspense fallback={<StageLoadingFallback />}>
              <ClassicProfileView
                xp={xp}
                completedLessonsCount={canonicalCompletedCount}
                totalLessonsCount={ALL_LESSONS.length}
                quizzesAnswered={quizStats.answered}
                quizzesCorrect={quizStats.correct}
                badges={badges}
                eggsCount={collectedEggs.length}
                dailyState={dailyState}
                profileRegistry={profileRegistry}
                onCreateProfile={handleCreateProfile}
                onSwitchProfile={handleSwitchProfile}
                onResetProfile={handleResetProfile}
                onDeleteProfile={handleDeleteProfile}
                onToggleFriend={handleToggleProfileFriend}
                onOpenProfileSettings={() => {
                  setSettingsInitialSection('profile');
                  setSettingsOpen(true);
                }}
                onUpdateUnitProfile={handleUpdateUnitProfile}
                onOpenBadgeStudio={() => {
                  setBadgeStudioPreset('starter_member');
                  setBadgeStudioOpen(true);
                }}
                onOpenCertificateLesson={() => {
                  setActiveBottomTab('lessons');
                  setLessonsMapOpen(false);
                  setShowIntro(false);
                  handleJumpToLesson('l4_certificate_done');
                }}
                onOpenResourceHub={() => setResourceHubOpen(true)}
                onOpenGrandFinale={() => setGrandFinaleOpen(true)}
                onOpenSettings={() => {
                  setSettingsInitialSection('all');
                  setSettingsOpen(true);
                }}
                onOpenAbout={() => setAboutModalOpen(true)}
                onOpenLegal={() => setLegalModalOpen(true)}
                onStartNewAttempt={handleStartNewAttempt}
                onResetAllData={() => handleResetProfile(profileRegistry.activeProfileId)}
              />
            </Suspense>
          </AppErrorBoundary>
        ) : lessonsMapOpen ? (
          <AppErrorBoundary onReset={() => setLessonsMapOpen(false)}>
            <Suspense fallback={<StageLoadingFallback />}>
              <AllLessonsMapPage
                activeLessonId={activeLessonId}
                completedLessonIds={completedLessonIds}
                devUnlocked={devUnlocked}
                onSetDevUnlocked={() => {}}
                onSelectLesson={handleJumpToLesson}
                onClose={() => setLessonsMapOpen(false)}
                onOpenBossChallenge={(lvl) => setBossLevel(lvl)}
                onOpenGrandFinale={() => setGrandFinaleOpen(true)}
                onEcoToast={showEcoToast}
              />
            </Suspense>
          </AppErrorBoundary>
        ) : showIntro ? (
          <WelcomeIntroScreen
            xp={xp}
            completedCount={canonicalCompletedCount}
            totalLessons={ALL_LESSONS.length}
            activeLessonTitle={activeLessonTitle}
            streakDays={dailyState.streakDays}
            todaySpecialGameDone={Boolean(dailyState.todaySpecialGameDone)}
            profileRegistry={profileRegistry}
            onCreateProfile={handleCreateProfile}
            onSwitchProfile={handleSwitchProfile}
            onResetProfile={handleResetProfile}
            onDeleteProfile={handleDeleteProfile}
            onToggleFriend={handleToggleProfileFriend}
            onOpenProfileSettings={() => {
              setSettingsInitialSection('profile');
              setSettingsOpen(true);
            }}
            onStartJourney={() => {
              sound.unlockAudio();
              sound.playClick();
              setShowIntro(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAllLessons={() => {
              sound.unlockAudio();
              sound.playClick();
              setShowIntro(false);
              setLessonsMapOpen(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenArcade={() => {
              sound.unlockAudio();
              sound.playClick();
              setActiveBottomTab('arcade');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenBadgeStudio={() => {
              sound.unlockAudio();
              sound.playPop();
              setBadgeStudioPreset('starter_member');
              setBadgeStudioOpen(true);
            }}
            onOpenDailyChallenge={() => {
              sound.unlockAudio();
              sound.playPop();
              setDailyModalOpen(true);
            }}
            onOpenSupport={() => {
              sound.unlockAudio();
              sound.playClick();
              setSupportModalOpen(true);
            }}
          />
        ) : (
          <>
            {activeMilestone && (() => {
              const meta = STAGE_MILESTONE_LABELS[activeMilestone] ?? {
                title: `${activeMilestone} പാഠങ്ങൾ പൂർത്തിയാക്കി!`,
                badgePreset: 'starter_member',
              };
              const shareText = `🏆 SKSSF ഗൈഡ് ഗെയിമിൽ ഞാൻ "${meta.title}" (${activeMilestone}/${ALL_LESSONS.length} പാഠങ്ങൾ · ${xp} XP · ${currentRank})! നിങ്ങളും കളിച്ചു പഠിക്കൂ →`;
              const whatsappHref = getWhatsAppShareHref(shareText, getAppShareUrl());
              return (
                <div className="mb-3 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 text-white p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                      <Trophy className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-amber-300 leading-snug break-words">
                        അഭിനന്ദനങ്ങൾ! {meta.title} ({activeMilestone}/{ALL_LESSONS.length})
                      </p>
                      <p className="text-xs text-emerald-50 font-medium leading-snug mt-0.5 break-words">
                        നിങ്ങളുടെ നേട്ടം ({xp} XP · {currentRank}) വാട്സ്ആപ്പിൽ ഷെയർ ചെയ്യാം അല്ലെങ്കിൽ ഫോട്ടോ ബാഡ്ജ് നിർമ്മിക്കാം.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0 w-full sm:w-auto justify-end">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => sound.playPop()}
                      className="px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <WhatsAppBrandSvg variant="glyph" className="w-4 h-4 shrink-0" />
                      <span>WhatsApp ഷെയർ</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        sound.unlockAudio();
                        sound.playPop();
                        setBadgeStudioPreset(meta.badgePreset);
                        setBadgeStudioOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                    >
                      ഫോട്ടോ ബാഡ്ജ്
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        sound.playClick();
                        const ok = await copyAppShareLink();
                        if (ok) {
                          setMilestoneShareCopied(true);
                          window.setTimeout(() => setMilestoneShareCopied(false), 2200);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold cursor-pointer"
                    >
                      {milestoneShareCopied ? 'കോപ്പി ചെയ്തു!' : 'ലിങ്ക്'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMilestone(null)}
                      aria-label="അടയ്ക്കുക"
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })()}

            <LessonWorkspaceFrame
              completedCount={canonicalCompletedCount}
              totalLessons={ALL_LESSONS.length}
            >
            <AppErrorBoundary onReset={() => setAttemptKey((k) => k + 1)}>
            <Suspense fallback={<StageLoadingFallback />}>
            {stage === 'prologue' && (
              <StoryPrologueTheater
                key={`prologue_${attemptKey}_${lessonJumpSeq}`}
                xp={xp}
                badgesCount={badges.length}
                onStartAdventure={handleStartAdventure}
                onOpenStoryboard={handleOpenStoryboard}
                onOpenBadgeStudio={(presetId) => {
                  setBadgeStudioPreset(presetId);
                  setBadgeStudioOpen(true);
                }}
                onAwardXp={handleAwardXp}
                awardedActions={awardedActions}
                collectedEggs={collectedEggs}
                onClaimEasterEgg={handleClaimEasterEgg}
                initialLessonId={prologueInitialLessonId}
                devUnlocked={devUnlocked}
                onActiveLessonChange={setActiveLessonId}
                onMarkLessonCompleted={handleMarkLessonCompleted}
                completedLessonIds={completedLessonIds}
                quizAnswers={quizAnswers}
                onQuizAnswered={handleQuizAnswered}
              />
            )}

            {stage === 'pov' && (
              <SkssfPovJourneyGame
                key={`pov_${attemptKey}_${lessonJumpSeq}`}
                initialTab={povInitialTab}
                devUnlocked={devUnlocked}
                onAwardXp={handleAwardXp}
                awardedActions={awardedActions}
                completedLessonIds={completedLessonIds}
                onUnlockBadge={handleUnlockBadge}
                onOpenBadgeStudio={(presetId) => {
                  setBadgeStudioPreset(presetId);
                  setBadgeStudioOpen(true);
                }}
                onActiveLessonChange={setActiveLessonId}
                onMarkLessonCompleted={handleMarkLessonCompleted}
                quizAnswers={quizAnswers}
                onQuizAnswered={handleQuizAnswered}
                onCompletePovStage={() => {
                  handleMarkLessonCompleted('pov_journey');
                  handleStartAdventure();
                }}
              />
            )}

            {stage === 'storyboard' && (
              <VisualStoryboardArena
                key={`storyboard_${attemptKey}_${lessonJumpSeq}`}
                initialTab={storyboardInitialTab}
                devUnlocked={devUnlocked}
                onAwardXp={handleAwardXp}
                onUnlockBadge={handleUnlockBadge}
                onGoToMission1={() => {
                  handleMarkLessonCompleted('storyboard');
                  setStage('pov');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                collectedEggs={collectedEggs}
                onClaimEasterEgg={handleClaimEasterEgg}
                onActiveLessonChange={setActiveLessonId}
                onMarkLessonCompleted={handleMarkLessonCompleted}
                completedLessonIds={completedLessonIds}
                quizAnswers={quizAnswers}
                onQuizAnswered={handleQuizAnswered}
              />
            )}

            {stage === 'world' && (
              <>
                {currentLevel === 1 && (
                  <Level1Story
                    key={`l1_${attemptKey}_${lessonJumpSeq}`}
                    isCompleted={completedLevels.includes(1)}
                    onAwardXp={handleAwardXp}
                    onUnlockBadge={handleUnlockBadge}
                    onCompleteLevel={() => handleCompleteLevel(1)}
                    collectedEggs={collectedEggs}
                    onClaimEasterEgg={handleClaimEasterEgg}
                    initialTab={l1InitialTab}
                    devUnlocked={devUnlocked}
                    onActiveLessonChange={setActiveLessonId}
                    onMarkLessonCompleted={handleMarkLessonCompleted}
                    completedLessonIds={completedLessonIds}
                    quizAnswers={quizAnswers}
                    onQuizAnswered={handleQuizAnswered}
                  />
                )}

                {currentLevel === 2 && (
                  <Level2Ecosystem
                    key={`l2_${attemptKey}_${lessonJumpSeq}`}
                    isCompleted={completedLevels.includes(2)}
                    onAwardXp={handleAwardXp}
                    onUnlockBadge={handleUnlockBadge}
                    onCompleteLevel={() => handleCompleteLevel(2)}
                    collectedEggs={collectedEggs}
                    onClaimEasterEgg={handleClaimEasterEgg}
                    initialTab={l2InitialTab}
                    devUnlocked={devUnlocked}
                    onActiveLessonChange={setActiveLessonId}
                    onMarkLessonCompleted={handleMarkLessonCompleted}
                    completedLessonIds={completedLessonIds}
                    quizAnswers={quizAnswers}
                    onQuizAnswered={handleQuizAnswered}
                    onOpenBadgeStudio={(presetId) => {
                      setBadgeStudioPreset(presetId);
                      setBadgeStudioOpen(true);
                    }}
                  />
                )}

                {currentLevel === 3 && (
                  <Level3Organizer
                    key={`l3_${attemptKey}_${lessonJumpSeq}`}
                    isCompleted={completedLevels.includes(3)}
                    onAwardXp={handleAwardXp}
                    onUnlockBadge={handleUnlockBadge}
                    onCompleteLevel={() => handleCompleteLevel(3)}
                    collectedEggs={collectedEggs}
                    onClaimEasterEgg={handleClaimEasterEgg}
                    initialTab={l3InitialTab}
                    devUnlocked={devUnlocked}
                    onActiveLessonChange={setActiveLessonId}
                    onMarkLessonCompleted={handleMarkLessonCompleted}
                    completedLessonIds={completedLessonIds}
                    quizAnswers={quizAnswers}
                    onQuizAnswered={handleQuizAnswered}
                  />
                )}

                {currentLevel === 4 && (
                  <Level4Strategy
                    key={`l4_${attemptKey}_${lessonJumpSeq}`}
                    xp={xp}
                    rank={currentRank}
                    badges={badges}
                    isCompleted={completedLevels.includes(4)}
                    onAwardXp={handleAwardXp}
                    onUnlockBadge={handleUnlockBadge}
                    onCompleteLevel={() => handleCompleteLevel(4)}
                    collectedEggs={collectedEggs}
                    onClaimEasterEgg={handleClaimEasterEgg}
                    initialTab={l4InitialTab}
                    devUnlocked={devUnlocked}
                    unseenLessons={allUnseenLessons}
                    onJumpToLesson={handleJumpToLesson}
                    onActiveLessonChange={setActiveLessonId}
                    onMarkLessonCompleted={handleMarkLessonCompleted}
                    completedLessonIds={completedLessonIds}
                    quizAnswers={quizAnswers}
                    onQuizAnswered={handleQuizAnswered}
                    onOpenBadgeStudio={(presetId) => {
                      setBadgeStudioPreset(presetId);
                      setBadgeStudioOpen(true);
                    }}
                    onOpenSupport={() => setSupportModalOpen(true)}
                    onOpenGrandFinale={() => setGrandFinaleOpen(true)}
                  />
                )}
              </>
            )}
            </Suspense>
            </AppErrorBoundary>
            </LessonWorkspaceFrame>

            <StoryNarrationStrip
              ambiencePlaying={ambiencePlaying}
              ambienceLabel={sound.getSceneLabel()}
              onToggleAmbience={toggleAmbience}
            />

            <nav
              aria-label="സംഘടനാ ഘട്ടങ്ങൾ"
              className="mt-3 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xs space-y-2"
            >
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.unlockAudio();
                    sound.playClick();
                    setLessonsMapOpen(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label="എല്ലാ പാഠങ്ങളുടെയും പട്ടിക കാണാം"
                  className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-amber-300 text-xs sm:text-sm font-extrabold shadow-xs transition-all tabular-nums cursor-pointer"
                >
                  <span>🗺️</span>
                  <span>
                    പാഠങ്ങൾ ({canonicalCompletedCount}/{ALL_LESSONS.length})
                  </span>
                </button>

                <button
                  type="button"
                  aria-label="ആമുഖം"
                  title="ആമുഖം"
                  onClick={() => {
                    sound.unlockAudio();
                    sound.playClick();
                    setTouchedNavLabel('🚐 ആമുഖം');
                    setStage('prologue');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all cursor-pointer ${
                    stage === 'prologue'
                      ? 'bg-emerald-700 text-white shadow-sm scale-105'
                      : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  <Compass className="w-5 h-5" />
                </button>

                {storyboardUnlocked && (
                  <button
                    type="button"
                    aria-label="സാഹചര്യങ്ങൾ"
                    title="സാഹചര്യങ്ങൾ"
                    onClick={() => {
                      sound.unlockAudio();
                      sound.playClick();
                      setTouchedNavLabel('📖 സാഹചര്യ ബോർഡ്');
                      setStage('storyboard');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all relative cursor-pointer ${
                      stage === 'storyboard'
                        ? 'bg-amber-400 text-slate-950 shadow-sm scale-105'
                        : 'bg-slate-100 text-slate-700 hover:bg-amber-50'
                    }`}
                  >
                    <BookOpen className="w-5 h-5" />
                    {completedLessonIds.includes('storyboard') && stage !== 'storyboard' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 absolute -top-1 -right-1 bg-white rounded-full" />
                    )}
                  </button>
                )}

                {povUnlocked && (
                  <button
                    type="button"
                    aria-label="POV യാത്ര"
                    title="POV യാത്ര"
                    onClick={() => {
                      sound.unlockAudio();
                      sound.playClick();
                      setTouchedNavLabel('🧭 POV യാത്ര');
                      setStage('pov');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all relative cursor-pointer ${
                      stage === 'pov'
                        ? 'bg-emerald-700 text-white shadow-sm scale-105'
                        : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    }`}
                  >
                    <span>🧭</span>
                    {completedLessonIds.includes('pov_journey') && stage !== 'pov' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 absolute -top-1 -right-1 bg-white rounded-full" />
                    )}
                  </button>
                )}

                {world1Unlocked &&
                  LEVEL_META.map((lvl) => {
                    const completed = completedLevels.includes(lvl.id);
                    const active = stage === 'world' && currentLevel === lvl.id;
                    const lvlEmoji = lvl.id === 1 ? '⛵' : lvl.id === 2 ? '🏛️' : lvl.id === 3 ? '🎈' : '🗼';
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        aria-label={lvl.full}
                        title={lvl.short}
                        onClick={() => {
                          setTouchedNavLabel(lvl.short);
                          handleSwitchLevel(lvl.id);
                        }}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all relative cursor-pointer ${
                          active
                            ? 'bg-emerald-700 text-white shadow-sm scale-105'
                            : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                        }`}
                      >
                        <span>{lvlEmoji}</span>
                        <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900 text-amber-300 text-[9px] font-extrabold flex items-center justify-center">
                          {lvl.id}
                        </span>
                        {completed && !active && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 absolute -top-1 -right-1 bg-white rounded-full" />
                        )}
                      </button>
                    );
                  })}
              </div>

              {touchedNavLabel && (
                <div className="flex items-center justify-between gap-2 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-950">
                  <span>{touchedNavLabel}</span>
                  <button
                    type="button"
                    onClick={() => setTouchedNavLabel(null)}
                    className="text-emerald-700 px-1 cursor-pointer"
                    aria-label="അടയ്ക്കുക"
                  >
                    ✕
                  </button>
                </div>
              )}
            </nav>
          </>
        )}
      </main>

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsHubModal
            isOpen={settingsOpen}
            initialSection={settingsInitialSection}
            onClose={() => setSettingsOpen(false)}
            xp={xp}
            completedLessonsCount={canonicalCompletedCount}
            dailyState={dailyState}
            onUpdateUnitProfile={handleUpdateUnitProfile}
            onOpenLegalInfo={() => setLegalModalOpen(true)}
            onRestoredBackup={handleRestoreFromBackup}
            onDeleteAllProfileData={() => handleDeleteProfile(profileRegistry.activeProfileId)}
            profileRegistry={profileRegistry}
            onCreateProfile={handleCreateProfile}
            onSwitchProfile={handleSwitchProfile}
            onResetProfile={handleResetProfile}
            onDeleteProfile={handleDeleteProfile}
            onToggleFriend={handleToggleProfileFriend}
            onToast={showEcoToast}
          />
        </Suspense>
      )}

      {dailyModalOpen && (
        <Suspense fallback={null}>
          <DailyChallengeModal
            isOpen={dailyModalOpen}
            onClose={() => setDailyModalOpen(false)}
            dailyState={dailyState}
            onCompleteSpecialGame={handleCompleteDailySpecialGame}
            onClaimMission={handleClaimDailyMission}
          />
        </Suspense>
      )}

      {badgeStudioOpen && (
        <Suspense fallback={null}>
          <ShareableBadgeStudio
            isOpen={badgeStudioOpen}
            onClose={() => setBadgeStudioOpen(false)}
            xp={xp}
            rank={currentRank}
            streakDays={dailyState.streakDays}
            initialBadgeId={badgeStudioPreset}
            completedLessonIds={completedLessonIds}
            completedLevels={completedLevels}
            awardedActions={awardedActions}
            profile={dailyState.profile}
            onUpdateUnitProfile={handleUpdateUnitProfile}
            onOpenSupport={() => setSupportModalOpen(true)}
          />
        </Suspense>
      )}

      <SurpriseGiftChestModal
        isOpen={giftChestOpen}
        onClose={() => setGiftChestOpen(false)}
        collectedEggIds={collectedEggs}
        activeCelebrationEgg={celebrationEgg}
      />

      <SupportDeveloperModal
        isOpen={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
      />

      <LegalPrivacyModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
      />

      <GuideGameAboutModal
        open={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
        onGoHome={() => {
          setActiveBottomTab('lessons');
          setLessonsMapOpen(false);
          setShowIntro(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAllLessons={() => {
          setActiveBottomTab('lessons');
          setShowIntro(false);
          setLessonsMapOpen(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenResourceHub={() => setResourceHubOpen(true)}
        onOpenSupport={() => setSupportModalOpen(true)}
        completedCount={canonicalCompletedCount}
        totalLessons={ALL_LESSONS.length}
        xp={xp}
      />

      {resourceHubOpen && (
        <Suspense fallback={null}>
          <OfficialResourceHubModal
            isOpen={resourceHubOpen}
            onClose={() => setResourceHubOpen(false)}
            onAwardXp={handleAwardXp}
          />
        </Suspense>
      )}

      {bossLevel !== null && (
        <Suspense fallback={null}>
          <LevelBossChallengeModal level={bossLevel} onClose={() => setBossLevel(null)} />
        </Suspense>
      )}

      {grandFinaleOpen && (
        <Suspense fallback={null}>
          <GrandFinaleVaultModal
            isOpen={grandFinaleOpen}
            onClose={() => setGrandFinaleOpen(false)}
            xp={xp}
            rank={currentRank}
            completedCount={canonicalCompletedCount}
            devUnlocked={devUnlocked}
          />
        </Suspense>
      )}

      <footer className="border-t border-slate-200 bg-white pt-4 pb-24 sm:pb-24 px-4 sm:px-6 text-center text-xs text-slate-500 space-y-2">
        <p className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5">
          <span>SKSSF ഗൈഡ് ഗെയിം · ക്ലാസിക് · “വിജ്ഞാനം, വിനയം, സേവനം”</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              setLegalModalOpen(true);
            }}
            className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-bold underline underline-offset-4 transition-colors cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>സ്വകാര്യത &amp; നിബന്ധനകൾ</span>
          </button>
          {!isInstalled && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={async () => {
                  sound.unlockAudio();
                  sound.playPop();
                  if (isInstallable) {
                    await install();
                  } else {
                    setFooterIosHint((v) => !v);
                  }
                }}
                className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-extrabold underline underline-offset-4 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>ആപ്പ് ഇൻസ്റ്റാൾ</span>
              </button>
            </>
          )}
          {!(showIntro && !lessonsMapOpen && activeBottomTab === 'lessons') && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  sound.unlockAudio();
                  sound.playClick();
                  setSupportModalOpen(true);
                }}
                className="text-amber-800 hover:text-emerald-900 font-bold underline underline-offset-4 transition-colors cursor-pointer"
              >
                🎁 ഒരു ഹദിയ നൽകാം
              </button>
            </>
          )}
        </p>
        {footerIosHint && !isInstallable && !isInstalled && (
          <p className="max-w-md mx-auto text-[11px] font-bold text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 leading-relaxed">
            {detectBrowserInstallEnvironment() === 'ios_safari' ? (
              <>
                iPhone Safari-ൽ താഴെയുള്ള <strong>Share</strong> ബട്ടൺ അമർത്തി{' '}
                <strong>“Add to Home Screen”</strong> തിരഞ്ഞെടുത്താൽ ഓഫ്‌ലൈൻ ആപ്പായി ഇൻസ്റ്റാൾ ആകും.
              </>
            ) : (
              <>
                Chrome ബ്രൗസറിന്റെ മുകളിലെ <strong>മെനു (⋮)</strong> തുറന്ന്{' '}
                <strong>“ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക”</strong> തിരഞ്ഞെടുത്താൽ ഓഫ്‌ലൈൻ ആപ്പായി ഇൻസ്റ്റാൾ ആകും.
              </>
            )}
          </p>
        )}
      </footer>

      {/* CLEAN 3-TAB CLASSIC BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="പ്രധാന നാവിഗേഷൻ"
        className={`fixed bottom-0 left-0 right-0 ${Z_CLASS.BOTTOM_NAV} bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_18px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom)]`}
      >
        <div className="max-w-xl mx-auto grid grid-cols-3 h-16 px-2">
          {(
            [
              {
                id: 'lessons' as const,
                label: 'പാഠങ്ങൾ',
                Icon: BookOpen,
              },
              {
                id: 'arcade' as const,
                label: 'മിനി ഗെയിമുകൾ',
                Icon: Gamepad2,
              },
              {
                id: 'profile' as const,
                label: 'പ്രൊഫൈൽ',
                Icon: null,
              },
            ] as const
          ).map((item) => {
            const active = activeBottomTab === item.id;
            const TabIcon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sound.unlockAudio();
                  sound.playClick();
                  if (item.id === 'lessons' && activeBottomTab === 'lessons' && lessonsMapOpen) {
                    setLessonsMapOpen(false);
                  }
                  setActiveBottomTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl mx-1 my-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  active
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-black'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-emerald-700"
                  />
                )}
                <span className="relative inline-flex items-center justify-center">
                  {item.id === 'profile' ? (
                    <ProfileAvatarBadge
                      avatarEmblemId={dailyState.profile.avatarEmblemId}
                      displayName={effectivePlayerName || 'പഠിതാവ്'}
                      rankTier={computedPlayerRank.current.tier}
                      size="xs"
                    />
                  ) : (
                    TabIcon && <TabIcon className="w-5 h-5" />
                  )}
                </span>
                <span className="text-[11px] leading-tight truncate max-w-full px-1">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
    </LessonFlowProvider>
    </GameLivesProvider>
  );
}

export default function App() {
  const [profileSessionSeq, setProfileSessionSeq] = useState(0);
  const [sessionOptions, setSessionOptions] = useState<{
    toast?: string;
    tab?: 'lessons' | 'arcade' | 'profile';
    showIntro?: boolean;
  }>({});

  const handleProfileSessionReload = useCallback(
    (opts?: { toast?: string; tab?: 'lessons' | 'arcade' | 'profile'; showIntro?: boolean }) => {
      setSessionOptions(opts || {});
      setProfileSessionSeq((n) => n + 1);
    },
    []
  );

  return (
    <MotionConfig reducedMotion="user">
      <ModalHistoryStackProvider>
        <EcosystemProvider key={`eco_${profileSessionSeq}`}>
          <AppInner
            key={`app_${profileSessionSeq}`}
            initialToast={sessionOptions.toast}
            initialBottomTab={sessionOptions.tab}
            initialShowIntro={sessionOptions.showIntro}
            onProfileSessionReload={handleProfileSessionReload}
          />
        </EcosystemProvider>
      </ModalHistoryStackProvider>
    </MotionConfig>
  );
}
