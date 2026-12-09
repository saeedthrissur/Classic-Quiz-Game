import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Edit3,
  Globe,
  Info,
  RotateCcw,
  Scale,
  Settings,
  Trash2,
  Trophy,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { DailyAndProfileState, UnitProfile } from '../utils/gameStorage';
import { computePlayerRank, RankProgressBar } from '../utils/rankSystem';
import { ProfileAvatarBadge } from '../utils/profileAvatar';
import { type ProfilesRegistryState } from '../utils/profileManager';
import { MultiProfileHubPanel } from './MultiProfileHubPanel';

export interface ClassicProfileViewProps {
  xp: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  quizzesAnswered: number;
  quizzesCorrect: number;
  badges: string[];
  eggsCount: number;
  dailyState: DailyAndProfileState;
  profileRegistry: ProfilesRegistryState;
  onCreateProfile: (params: { name: string; unitName?: string }) => void;
  onSwitchProfile: (profileId: string) => void;
  onResetProfile: (profileId: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onToggleFriend: (profileId: string, connect: boolean) => void;
  onOpenProfileSettings: () => void;
  onUpdateUnitProfile: (patch: Partial<UnitProfile>) => void;
  onOpenBadgeStudio: () => void;
  onOpenCertificateLesson: () => void;
  onOpenResourceHub: () => void;
  onOpenGrandFinale: () => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
  onOpenLegal: () => void;
  onStartNewAttempt: () => void;
  onResetAllData: () => void;
}

export const ClassicProfileView: React.FC<ClassicProfileViewProps> = ({
  xp,
  completedLessonsCount,
  totalLessonsCount,
  quizzesAnswered,
  quizzesCorrect,
  badges,
  eggsCount,
  dailyState,
  profileRegistry,
  onCreateProfile,
  onSwitchProfile,
  onResetProfile,
  onDeleteProfile,
  onToggleFriend,
  onOpenProfileSettings,
  onUpdateUnitProfile,
  onOpenBadgeStudio,
  onOpenCertificateLesson,
  onOpenResourceHub,
  onOpenGrandFinale,
  onOpenSettings,
  onOpenAbout,
  onOpenLegal,
  onStartNewAttempt,
  onResetAllData,
}) => {
  const rankSnap = computePlayerRank(xp, completedLessonsCount);
  const progressPct = Math.round(
    (completedLessonsCount / Math.max(1, totalLessonsCount)) * 100
  );
  const quizAccuracy =
    quizzesAnswered > 0 ? Math.round((quizzesCorrect / quizzesAnswered) * 100) : 0;

  const currentName = (
    dailyState.profile.lockedCertificateName ||
    dailyState.profile.playerName ||
    ''
  ).trim();
  const currentPlace = (
    dailyState.profile.unitName ||
    dailyState.profile.district ||
    ''
  ).trim();

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(currentName);
  const [placeInput, setPlaceInput] = useState(currentPlace);
  const [savedMsg, setSavedMsg] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    sound.unlockAudio();
    sound.playSuccess(2);
    onUpdateUnitProfile({
      playerName: nameInput.trim().slice(0, 60),
      unitName: placeInput.trim().slice(0, 60),
    });
    setEditing(false);
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2400);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Top Profile Card */}
      <div className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ProfileAvatarBadge
              avatarEmblemId={dailyState.profile.avatarEmblemId}
              displayName={currentName || 'പഠിതാവ്'}
              rankTier={rankSnap.current.tier}
              size="lg"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-black text-amber-300">
                {rankSnap.fullLabelMl}
              </p>
              <h2 className="text-lg sm:text-xl font-black text-white truncate">
                {currentName || 'SKSSF പഠിതാവ്'}
              </h2>
              <p className="text-xs font-semibold text-emerald-100 truncate">
                {currentPlace || 'യൂണിറ്റ് / സ്ഥലം ചേർക്കാം'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              setNameInput(currentName);
              setPlaceInput(currentPlace);
              setEditing((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-black cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{editing ? 'റദ്ദാക്കുക' : 'പേര് മാറ്റാം'}</span>
          </button>
        </div>

        {savedMsg && (
          <div className="rounded-xl bg-emerald-500/25 border border-emerald-300/60 px-3 py-2 text-xs font-black text-emerald-100 inline-flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            <span>പ്രൊഫൈൽ വിവരങ്ങൾ സേവ് ചെയ്തു!</span>
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl bg-white/10 border border-white/20 p-3.5 space-y-2.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="block">
                <span className="block text-[11px] font-bold text-amber-200 mb-1">
                  നിങ്ങളുടെ പേര്
                </span>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={60}
                  placeholder="ഉദാ: മുഹമ്മദ് റാഷിദ്"
                  className="w-full rounded-xl bg-white text-slate-900 px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </label>
              <label className="block">
                <span className="block text-[11px] font-bold text-amber-200 mb-1">
                  യൂണിറ്റ് / സ്ഥലം
                </span>
                <input
                  type="text"
                  value={placeInput}
                  onChange={(e) => setPlaceInput(e.target.value)}
                  maxLength={60}
                  placeholder="ഉദാ: കോഴിക്കോട് / തിരൂർ യൂണിറ്റ്"
                  className="w-full rounded-xl bg-white text-slate-900 px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </label>
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
            >
              സേവ് ചെയ്യാം
            </button>
          </form>
        )}

        <RankProgressBar xp={xp} completedLessons={completedLessonsCount} />

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <div className="rounded-2xl bg-white/10 border border-white/15 p-2.5 text-center">
            <p className="text-[11px] font-bold text-emerald-200">ആകെ XP</p>
            <p className="text-base sm:text-lg font-black text-amber-300 tabular-nums">{xp}</p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-2.5 text-center">
            <p className="text-[11px] font-bold text-emerald-200">പാഠങ്ങൾ</p>
            <p className="text-base sm:text-lg font-black text-white tabular-nums">
              {completedLessonsCount}/{totalLessonsCount} ({progressPct}%)
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-2.5 text-center">
            <p className="text-[11px] font-bold text-emerald-200">ക്വിസ് കൃത്യത</p>
            <p className="text-base sm:text-lg font-black text-white tabular-nums">
              {quizzesAnswered > 0 ? `${quizAccuracy}%` : '—'}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-2.5 text-center">
            <p className="text-[11px] font-bold text-emerald-200">ബാഡ്ജുകൾ</p>
            <p className="text-base sm:text-lg font-black text-white tabular-nums">
              {badges.length} · 🥚{eggsCount}
            </p>
          </div>
        </div>
      </div>

      {/* Multi-Profile Leaderboard & Friend Suggestions */}
      <MultiProfileHubPanel
        registry={profileRegistry}
        mode="profile_tab"
        onCreateProfile={onCreateProfile}
        onSwitchProfile={onSwitchProfile}
        onResetProfile={onResetProfile}
        onDeleteProfile={onDeleteProfile}
        onToggleFriend={onToggleFriend}
        onOpenSettingsProfiles={onOpenProfileSettings}
      />

      {/* Primary Classic Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            sound.unlockAudio();
            sound.playPop();
            onOpenCertificateLesson();
          }}
          className="rounded-2xl border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 dark:bg-slate-900 dark:border-amber-700 p-4 text-left flex items-center gap-3 cursor-pointer transition-colors"
        >
          <span className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6" />
          </span>
          <div>
            <p className="text-sm font-black text-slate-900 dark:text-white">
              സർട്ടിഫിക്കറ്റ് സ്റ്റുഡിയോ
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              നിങ്ങളുടെ പേരിലുള്ള SKSSF ഗൈഡ് സാക്ഷ്യപത്രം തയ്യാറാക്കാം
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.unlockAudio();
            sound.playPop();
            onOpenBadgeStudio();
          }}
          className="rounded-2xl border-2 border-emerald-200 bg-white hover:bg-emerald-50 dark:bg-slate-900 dark:border-slate-800 p-4 text-left flex items-center gap-3 cursor-pointer transition-colors"
        >
          <span className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </span>
          <div>
            <p className="text-sm font-black text-slate-900 dark:text-white">
              ഫോട്ടോ ബാഡ്ജ് &amp; DP ഫ്രെയിം
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              നിങ്ങളുടെ നേട്ടങ്ങളുടെ ഫോട്ടോ ബാഡ്ജ് ഡൗൺലോഡ് ചെയ്യാം
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.unlockAudio();
            sound.playClick();
            onOpenGrandFinale();
          }}
          className="rounded-2xl border-2 border-slate-200 bg-white hover:bg-emerald-50 dark:bg-slate-900 dark:border-slate-800 p-4 text-left flex items-center gap-3 cursor-pointer transition-colors"
        >
          <span className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-black text-slate-900 dark:text-white">
              റാപ്പിഡ് ക്വിസ് 62
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              എല്ലാ 62 പാഠങ്ങളിലും നിന്നുള്ള അറിവ് പരിശോധിക്കാം
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.unlockAudio();
            sound.playClick();
            onOpenResourceHub();
          }}
          className="rounded-2xl border-2 border-slate-200 bg-white hover:bg-emerald-50 dark:bg-slate-900 dark:border-slate-800 p-4 text-left flex items-center gap-3 cursor-pointer transition-colors"
        >
          <span className="w-11 h-11 rounded-2xl bg-teal-700 text-white flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-black text-slate-900 dark:text-white">
              ഔദ്യോഗിക ലിങ്കുകൾ
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              സമസ്ത, SKSSF, SKIMVB ഔദ്യോഗിക പോർട്ടലുകൾ
            </p>
          </div>
        </button>
      </div>

      {/* Earned Badges List */}
      {badges.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
          <h3 className="text-xs font-black text-slate-700 dark:text-slate-300">
            നേടിയ ബാഡ്ജുകൾ ({badges.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {badges.map((b) => (
              <span
                key={b}
                className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-bold"
              >
                🏅 {b}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Settings, Info & Reset */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              onOpenSettings();
            }}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>ശബ്ദവും ഡിസ്പ്ലേയും</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              onOpenAbout();
            }}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Info className="w-4 h-4" />
            <span>ഗെയിമിനെക്കുറിച്ച്</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              onOpenLegal();
            }}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            <span>സ്വകാര്യത &amp; നിബന്ധനകൾ</span>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              onStartNewAttempt();
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>പുതിയ റൺ തുടങ്ങാം</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setConfirmReset(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>ഡാറ്റ റീസെറ്റ് ചെയ്യാം</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rose-800">ഉറപ്പാണോ?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetAllData();
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
              >
                അതെ, റീസെറ്റ്
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-black cursor-pointer"
              >
                വേണ്ട
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
