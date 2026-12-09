import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Check,
  Crown,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { ALL_LESSONS } from '../utils/lessonTracker';
import { ProfileAvatarBadge } from '../utils/profileAvatar';
import {
  buildMultiProfileLeaderboard,
  type ProfileLeaderboardEntry,
  type ProfilesRegistryState,
} from '../utils/profileManager';
import { computePlayerRank } from '../utils/rankSystem';
import { sound } from '../utils/sound';

export interface MultiProfileHubPanelProps {
  registry: ProfilesRegistryState;
  mode: 'front' | 'profile_tab' | 'settings';
  onCreateProfile: (params: { name: string; unitName?: string }) => void;
  onSwitchProfile: (profileId: string) => void;
  onResetProfile: (profileId: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onToggleFriend: (profileId: string, connect: boolean) => void;
  onOpenSettingsProfiles?: () => void;
}

const MEDAL_FOR_RANK = (rankPos: number): string => {
  if (rankPos === 1) return '🥇';
  if (rankPos === 2) return '🥈';
  if (rankPos === 3) return '🥉';
  return `#${rankPos}`;
};

export const MultiProfileHubPanel: React.FC<MultiProfileHubPanelProps> = ({
  registry,
  mode,
  onCreateProfile,
  onSwitchProfile,
  onResetProfile,
  onDeleteProfile,
  onToggleFriend,
  onOpenSettingsProfiles,
}) => {
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    kind: 'reset' | 'delete';
  } | null>(null);

  const { leaderboard, friendSuggestions, connectedFriends, frontSuggestion } = useMemo(
    () => buildMultiProfileLeaderboard(registry),
    [registry]
  );

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim();
    if (cleaned.length < 2) {
      sound.playError();
      setFormError('കുറഞ്ഞത് 2 അക്ഷരമുള്ള പേര് നൽകുക.');
      return;
    }
    sound.unlockAudio();
    sound.playSuccess(2);
    setFormError(null);
    onCreateProfile({ name: cleaned, unitName: newUnit.trim() });
    setNewName('');
    setNewUnit('');
    setAddOpen(false);
  };

  const renderFriendSuggestionBlock = () => {
    if (mode === 'settings' && leaderboard.length < 2) return null;

    return (
      <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-700/80 bg-gradient-to-br from-amber-50 via-white to-emerald-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                ഫ്രണ്ട് സജഷൻ (Friend Suggestion)
              </h3>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                ഈ ബ്രൗസറിലെ പ്രൊഫൈലുകളെ കൂട്ടുകാരായി ചേർത്ത് മത്സരിക്കാം
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              setAddOpen((v) => !v);
              setFormError(null);
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5 shrink-0" />
            <span>{addOpen ? 'അടയ്ക്കുക' : '+ പുതിയ പ്രൊഫൈൽ'}</span>
          </button>
        </div>

        {/* Highlighted Smart Front Suggestion */}
        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-amber-200 dark:border-amber-800/70 px-3 py-2.5 space-y-1">
          <p className="text-xs font-black text-emerald-900 dark:text-emerald-200">
            {frontSuggestion.headline}
          </p>
          <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
            {frontSuggestion.detail}
          </p>
        </div>

        {/* Unconnected Browser Profile Suggestions */}
        {friendSuggestions.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-black text-amber-900 dark:text-amber-300">
              നിർദ്ദേശിക്കുന്ന കൂട്ടുകാർ ({friendSuggestions.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {friendSuggestions.map((entry) => {
                const rankSnap = computePlayerRank(entry.xp, entry.completedLessonsCount);
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ProfileAvatarBadge
                        avatarEmblemId={entry.avatarEmblemId}
                        displayName={entry.name}
                        rankTier={rankSnap.current.tier}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-900 dark:text-white truncate">
                          {entry.name}
                        </p>
                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate tabular-nums">
                          {entry.xp} XP · {entry.completedLessonsCount}/{ALL_LESSONS.length} പാഠങ്ങൾ
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sound.unlockAudio();
                        sound.playPop();
                        onToggleFriend(entry.id, true);
                      }}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>കൂട്ടുകാരനാക്കാം</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Connected Study Friends */}
        {connectedFriends.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] font-black text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              കൂട്ടുകാർ:
            </span>
            {connectedFriends.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onToggleFriend(f.id, false);
                }}
                title="കൂട്ടുകാരൻ ലിസ്റ്റിൽ നിന്ന് മാറ്റാൻ തൊടുക"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-[11px] font-black text-emerald-900 dark:text-emerald-200 cursor-pointer"
              >
                <span>🤝 {f.name}</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
                  ({f.xp} XP)
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderAddProfileForm = () => {
    if (!addOpen) return null;
    return (
      <form
        onSubmit={handleSubmitCreate}
        className="rounded-2xl border-2 border-emerald-400 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/40 p-3.5 space-y-2.5"
      >
        <p className="text-xs font-black text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
          <UserPlus className="w-4 h-4 shrink-0" />
          <span>ഈ ബ്രൗസറിൽ പുതിയ പ്രൊഫൈൽ ചേർക്കാം</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label className="block">
            <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              പഠിതാവിന്റെ പേര് *
            </span>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              maxLength={60}
              placeholder="ഉദാ: അബ്ദുല്ല / ഫാത്തിമ"
              className="w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </label>
          <label className="block">
            <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              യൂണിറ്റ് / സ്ഥലം (ഐച്ഛികം)
            </span>
            <input
              type="text"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              maxLength={60}
              placeholder="ഉദാ: തൃശ്ശൂർ യൂണിറ്റ്"
              className="w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </label>
        </div>
        {formError && (
          <p className="text-xs font-black text-rose-700 dark:text-rose-300">{formError}</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="min-h-[40px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>പ്രൊഫൈൽ ചേർത്ത് തുടങ്ങാം</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAddOpen(false);
              setFormError(null);
            }}
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-black cursor-pointer"
          >
            റദ്ദാക്കുക
          </button>
        </div>
      </form>
    );
  };

  const renderLeaderboardRow = (entry: ProfileLeaderboardEntry) => {
    const rankSnap = computePlayerRank(entry.xp, entry.completedLessonsCount);
    const isConfirmingReset =
      confirmAction?.id === entry.id && confirmAction.kind === 'reset';
    const isConfirmingDelete =
      confirmAction?.id === entry.id && confirmAction.kind === 'delete';

    return (
      <div
        key={entry.id}
        className={`rounded-2xl border p-3 transition-colors space-y-2 ${
          entry.isActive
            ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black shrink-0 tabular-nums ${
                entry.rankPosition === 1
                  ? 'bg-amber-400 text-slate-950'
                  : entry.rankPosition === 2
                  ? 'bg-slate-200 text-slate-900'
                  : entry.rankPosition === 3
                  ? 'bg-amber-200 text-amber-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {MEDAL_FOR_RANK(entry.rankPosition)}
            </span>

            <ProfileAvatarBadge
              avatarEmblemId={entry.avatarEmblemId}
              displayName={entry.name}
              rankTier={rankSnap.current.tier}
              size="sm"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                  {entry.name}
                </p>
                {entry.isActive && (
                  <span className="text-[10px] font-black text-emerald-800 dark:text-emerald-300">
                    · സജീവം
                  </span>
                )}
                {entry.isFriend && !entry.isActive && (
                  <span className="text-[10px] font-black text-amber-800 dark:text-amber-300">
                    · 🤝 കൂട്ടുകാരൻ
                  </span>
                )}
              </div>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 truncate tabular-nums">
                {entry.unitName ? `${entry.unitName} · ` : ''}
                {entry.completedLessonsCount}/{ALL_LESSONS.length} പാഠങ്ങൾ
                {entry.quizzesAnswered > 0 ? ` · കൃത്യത ${entry.accuracyPct}%` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-xs font-black text-amber-950 dark:text-amber-200 tabular-nums">
              ⭐ {entry.xp} XP
            </span>

            {!entry.isActive && (
              <button
                type="button"
                onClick={() => {
                  sound.unlockAudio();
                  sound.playPop();
                  onSwitchProfile(entry.id);
                }}
                className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>മാറുക</span>
              </button>
            )}

            {mode === 'settings' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setConfirmAction(
                      isConfirmingReset ? null : { id: entry.id, kind: 'reset' }
                    );
                  }}
                  title="പ്രൊഫൈൽ പുരോഗതി റീസെറ്റ് ചെയ്യുക"
                  aria-label={`${entry.name} റീസെറ്റ്`}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-100 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">റീസെറ്റ്</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setConfirmAction(
                      isConfirmingDelete ? null : { id: entry.id, kind: 'delete' }
                    );
                  }}
                  title="പ്രൊഫൈൽ ഡിലീറ്റ് ചെയ്യുക"
                  aria-label={`${entry.name} ഡിലീറ്റ്`}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">ഡിലീറ്റ്</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Inline Confirmation Strip for Reset or Delete in Settings */}
        {(isConfirmingReset || isConfirmingDelete) && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-black text-rose-900 dark:text-rose-200">
              {isConfirmingReset
                ? `“${entry.name}” പുരോഗതി (XP & പാഠങ്ങൾ) 0 ആക്കി റീസെറ്റ് ചെയ്യണോ?`
                : `“${entry.name}” പ്രൊഫൈൽ സ്ഥിരമായി ഡിലീറ്റ് ചെയ്യണോ?`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sound.unlockAudio();
                  if (isConfirmingReset) {
                    sound.playClick();
                    onResetProfile(entry.id);
                  } else {
                    sound.playError();
                    onDeleteProfile(entry.id);
                  }
                  setConfirmAction(null);
                }}
                className="min-h-[34px] px-3 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-black cursor-pointer"
              >
                {isConfirmingReset ? 'അതെ, റീസെറ്റ്' : 'അതെ, ഡിലീറ്റ്'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="min-h-[34px] px-3 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-black cursor-pointer"
              >
                വേണ്ട
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Front Suggestion & Friend Suggestion Card */}
      {renderFriendSuggestionBlock()}

      {/* Add Profile Inline Form */}
      {renderAddProfileForm()}

      {/* Multi-Profile Leaderboard */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/80 p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              {leaderboard.length > 1 ? (
                <Trophy className="w-4 h-4 text-amber-300" />
              ) : (
                <Users className="w-4 h-4" />
              )}
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>പ്രൊഫൈൽ ലീഡർബോർഡ്</span>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                  · {leaderboard.length} പ്രൊഫൈലുകൾ
                </span>
              </h3>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                ഈ ബ്രൗസറിലെ പ്രൊഫൈലുകൾ തമ്മിലുള്ള XP &amp; പാഠ റാങ്കിംഗ്
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {mode === 'settings' && !addOpen && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setAddOpen(true);
                  setFormError(null);
                }}
                className="min-h-[36px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>പ്രൊഫൈൽ ചേർക്കുക</span>
              </button>
            )}
            {mode !== 'settings' && onOpenSettingsProfiles && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenSettingsProfiles();
                }}
                className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-[11px] font-black cursor-pointer"
              >
                സെറ്റിംഗ്സിൽ നിയന്ത്രിക്കാം
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">{leaderboard.map(renderLeaderboardRow)}</div>

        {leaderboard.length > 0 && leaderboard[0] && (
          <p className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5 pt-0.5">
            <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              നിലവിലെ ടോപ്പ് ലീഡർ: <strong>{leaderboard[0].name}</strong> ({leaderboard[0].xp} XP)
            </span>
          </p>
        )}
      </div>
    </div>
  );
};
