import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Gamepad2, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { sound } from '../utils/sound';
import {
  AnnouncementVehicleActivity,
  MadrasaBoardActivity,
  ViqayaRescueVehicleActivity,
} from './InteractiveMiniGames';
import { OptionalLessonMiniGame, type MiniGameLessonKey } from './OptionalLessonMiniGames';
import { WingsScenarioChallenge } from './WingsScenarioChallenge';
import {
  HigherEducationPathwayGame,
  IfcFamilyClusterGame,
  IsthiqamaManeeshaPuzzleGame,
  MeemMedicalCampGame,
  NationalGlobalCoordGame,
  OfficialSocialDetectiveGame,
  OrganetAuditPuzzleGame,
  SamasthaCellsMatrixGame,
  SathyadharaIsaDeskGame,
  TwalabaConferencePuzzleGame,
} from './NewWingsAndCellsGames';
import { SamasthaMediaStudioGame, SamasthaPortalRouterGame } from './PortalAndMediaGames';

type ArcadeCategory =
  | 'all'
  | 'practical'
  | 'wings'
  | 'vehicles'
  | 'portal';

interface ArcadeGameEntry {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  category: Exclude<ArcadeCategory, 'all'>;
  kind:
    | 'mini_key'
    | 'announcement_vehicle'
    | 'madrasa_board'
    | 'viqaya_rescue'
    | 'wings_scenario'
    | 'twalaba'
    | 'isthiqama'
    | 'meem'
    | 'ifc'
    | 'organet'
    | 'sathyadhara'
    | 'national_global'
    | 'samastha_cells'
    | 'higher_ed'
    | 'official_social'
    | 'portal_router'
    | 'media_studio';
  miniKey?: MiniGameLessonKey;
}

const ARCADE_GAMES: ArcadeGameEntry[] = [
  // Practical POV & Hands-on
  {
    id: 'arcade_pov_1',
    title: 'ഇസ്‌ലാമിക ലൈബ്രറി അദബ്',
    desc: 'വിശുദ്ധ ഖുർആൻ, ഹദീസ്, ഫിഖ്ഹ്, ചരിത്ര കിതാബുകൾ അദബോടെ അലമാരയിൽ ക്രമീകരിക്കാം.',
    emoji: '📚',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'pov_1',
  },
  {
    id: 'arcade_pov_2',
    title: 'മജ്‌ലിസുന്നൂർ അജണ്ട & നോട്ടീസ്',
    desc: 'പരിപാടിയുടെ ക്രമവും ക്ഷണപത്രവും ശരിയായി തയ്യാറാക്കാം.',
    emoji: '📜',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'pov_2',
  },
  {
    id: 'arcade_pov_3',
    title: 'സമ്മേളന ചുമരിലെഴുത്ത് സ്റ്റുഡിയോ',
    desc: 'ചേരുന്ന നിറം തിരഞ്ഞെടുത്ത് ചുമരിൽ സുന്ദരമായി വരച്ച് പെയിന്റ് ചെയ്യാം.',
    emoji: '🖌️',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'pov_3',
  },
  {
    id: 'arcade_pov_4',
    title: 'സമ്മേളന സ്റ്റേജ് നിർമ്മാണം',
    desc: 'തറ മുതൽ പ്രസംഗപീഠം വരെ 7 ഘട്ടങ്ങളിലായി സുരക്ഷിതമായി വേദി ഒരുക്കാം.',
    emoji: '🏗️',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'pov_4',
  },
  {
    id: 'arcade_pov_6',
    title: 'വരവ്–ചെലവ് & ചീരണി വിതരണം',
    desc: 'കൃത്യമായ കണക്ക് തയ്യാറാക്കി പരിപാടിക്ക് ശേഷം ചീരണി വിതരണം ചെയ്യാം.',
    emoji: '💰',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'pov_6',
  },
  {
    id: 'arcade_pov_7',
    title: 'വിഖായ സ്റ്റേഡിയം ശുചീകരണം',
    desc: 'പരിപാടിക്ക് ശേഷം മാലിന്യങ്ങൾ വേർതിരിച്ച് ശേഖരിച്ച് ഗ്രൗണ്ട് വൃത്തിയാക്കാം.',
    emoji: '🏟️',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'pov_7',
  },
  {
    id: 'arcade_pov_8',
    title: 'പരിപാടി അവലോകന റിപ്പോർട്ട്',
    desc: 'മിനിറ്റ്സും അവലോകന റിപ്പോർട്ടും പൂർണ്ണമാക്കി സമർപ്പിക്കാം.',
    emoji: '📋',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'pov_8',
  },
  {
    id: 'arcade_p1_paint',
    title: 'സ്വാഗത കമാനം പെയിന്റിംഗ്',
    desc: 'സമ്മേളന നഗരിയിലേക്കുള്ള സ്വാഗത കമാനം നിറങ്ങൾ നൽകി അലങ്കരിക്കാം.',
    emoji: '🎨',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'p1',
  },
  {
    id: 'arcade_p3_madrasa_scratch',
    title: 'SKIMVB മദ്രസ ബോർഡ് സ്ക്രാച്ച് & ക്ലീൻ',
    desc: 'ചരിത്ര ഫലകത്തിലെ പൊടി ഉരച്ചുകളഞ്ഞ് വിവരങ്ങൾ തെളിയിക്കാം.',
    emoji: '🧽',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'p3',
  },
  {
    id: 'arcade_madrasa_board',
    title: 'മദ്രസാ വിദ്യാഭ്യാസ ബോർഡ് ക്രമീകരണം',
    desc: 'SKIMVB, അൽബിർ, SNEC ഫലകങ്ങൾ കൃത്യമായ സ്ലോട്ടുകളിൽ വെക്കാം.',
    emoji: '🏫',
    category: 'practical',
    kind: 'madrasa_board',
  },
  {
    id: 'arcade_l2_vault_crop',
    title: 'പ്രവർത്തന റിപ്പോർട്ട് ഫോട്ടോ സ്റ്റുഡിയോ',
    desc: 'പ്രവർത്തന ഫോട്ടോകൾ ശരിയായി ക്രോപ്പ് ചെയ്ത് ആൽബത്തിൽ ചേർക്കാം.',
    emoji: '📷',
    category: 'practical',
    kind: 'mini_key',
    miniKey: 'l2_vault',
  },

  // Vehicles, Journey, Heritage & Arts
  {
    id: 'arcade_announcement_jeep',
    title: 'SKSSF പ്രചാരണ വാഹനം സജ്ജമാക്കാം',
    desc: 'പതാകയും സ്പീക്കറും ബാനറും മൈക്കും ജീപ്പിൽ ഘടിപ്പിച്ച് യാത്ര തുടങ്ങാം.',
    emoji: '🚐',
    category: 'vehicles',
    kind: 'announcement_vehicle',
  },
  {
    id: 'arcade_viqaya_rescue',
    title: 'വിഖായ എമർജൻസി റെസ്ക്യൂ ഡ്രൈവ്',
    desc: 'സ്റ്റിയറിംഗും ബ്രേക്കും നിയന്ത്രിച്ച് ആംബുലൻസ് ലക്ഷ്യസ്ഥാനത്ത് എത്തിക്കാം.',
    emoji: '🚑',
    category: 'vehicles',
    kind: 'viqaya_rescue',
  },
  {
    id: 'arcade_p4_ship',
    title: 'ചരിത്ര കപ്പൽ യാത്ര (1926)',
    desc: 'കേരള മുസ്‌ലിം നവോത്ഥാന തീരത്തേക്ക് പായ്‌ക്കപ്പൽ നയിക്കാം.',
    emoji: '⛵',
    category: 'vehicles',
    kind: 'mini_key',
    miniKey: 'p4',
  },
  {
    id: 'arcade_sb_ch2_tagore',
    title: '1989 ടാഗോർ ഹാൾ പ്രവേശന ഗേറ്റ്',
    desc: 'SKSSF രൂപീകരണ സമ്മേളനത്തിലേക്കുള്ള പ്രതിനിധി പാസുകൾ പരിശോധിക്കാം.',
    emoji: '🎟️',
    category: 'vehicles',
    kind: 'mini_key',
    miniKey: 'sb_ch2',
  },
  {
    id: 'arcade_l1_flag_hoist',
    title: 'പതാക ഉയർത്തലും ട്രോഫി പാക്കിംഗും',
    desc: 'കാറ്റ് ശ്രദ്ധിച്ച് കൊടിമരത്തിൽ പതാക ഉയർത്തലും സമ്മാന പാക്കിംഗും നടത്താം.',
    emoji: '🏆',
    category: 'vehicles',
    kind: 'mini_key',
    miniKey: 'l1_cosmic',
  },
  {
    id: 'arcade_l2_dawa_balloon',
    title: 'ഇബാദ് & അൽബിർ ബലൂൺ ആർക്കേഡ്',
    desc: 'ശരിയായ വിജ്ഞാന ബലൂണുകൾ തിരഞ്ഞെടുത്ത് പോയിന്റ് നേടാം.',
    emoji: '🎈',
    category: 'vehicles',
    kind: 'mini_key',
    miniKey: 'l2_dawa_age',
  },
  {
    id: 'arcade_l4_sargalayam',
    title: 'സർഗലയ കലാമേള സ്റ്റേജ് ഡയറക്ടർ',
    desc: 'മാപ്പിളപ്പാട്ടും പ്രസംഗവും കലാമേള വേദിയിൽ ഭംഗിയായി ഏകോപിപ്പിക്കാം.',
    emoji: '🎭',
    category: 'vehicles',
    kind: 'mini_key',
    miniKey: 'l4_sargalayam',
  },
  {
    id: 'arcade_l4_green_campus',
    title: 'ഗ്രീൻ ക്യാമ്പസ് വേസ്റ്റ് സോർട്ടിംഗ്',
    desc: 'പ്ലാസ്റ്റിക്കും ജൈവമാലിന്യവും വേർതിരിച്ച് ക്യാമ്പസ് ഹരിതാഭമാക്കാം.',
    emoji: '♻️',
    category: 'vehicles',
    kind: 'mini_key',
    miniKey: 'l4_green_earth',
  },

  // Wings & Organizational Skills
  {
    id: 'arcade_wings_scenario',
    title: '17 ഉപസമിതി സാഹചര്യ ചലഞ്ച്',
    desc: 'ഓരോ സാഹചര്യത്തിനും നേതൃത്വം നൽകേണ്ട SKSSF വിംഗ് ഏതെന്ന് കണ്ടെത്താം.',
    emoji: '🧭',
    category: 'wings',
    kind: 'wings_scenario',
  },
  {
    id: 'arcade_l2_tiers',
    title: 'ഓർഗനെറ്റ് സംഘടനാ ചെയിൻ',
    desc: 'ശാഖ മുതൽ സംസ്ഥാനം വരെയുള്ള ഘടകങ്ങൾ ക്രമത്തിൽ ബന്ധിപ്പിക്കാം.',
    emoji: '🏛️',
    category: 'wings',
    kind: 'mini_key',
    miniKey: 'l2_tiers',
  },
  {
    id: 'arcade_l2_centres',
    title: 'പള്ളി & മഹല്ല് ശുചീകരണം',
    desc: 'മഹല്ല് ശുചീകരണ യജ്ഞത്തിലൂടെ പരിസരം വൃത്തിയാക്കാം.',
    emoji: '🕌',
    category: 'wings',
    kind: 'mini_key',
    miniKey: 'l2_centres',
  },
  {
    id: 'arcade_l3_scrolls',
    title: 'സഹചാരി ഫുഡ് പാക്ക് വിതരണം',
    desc: 'റിലീഫ് ഭക്ഷ്യകിറ്റുകൾ കൃത്യമായ വീടുകളിൽ എത്തിക്കാം.',
    emoji: '🍱',
    category: 'wings',
    kind: 'mini_key',
    miniKey: 'l3_scrolls',
  },
  {
    id: 'arcade_l4_trend',
    title: 'ട്രെൻഡ് കരിയർ കോമ്പസ്',
    desc: 'ഉന്നത വിദ്യാഭ്യാസത്തിനും കരിയർ വഴികൾക്കും ശരിയായ ദിശ നൽകാം.',
    emoji: '🎓',
    category: 'wings',
    kind: 'mini_key',
    miniKey: 'l4_trend_career',
  },
  {
    id: 'arcade_twalaba',
    title: 'ത്വലബ വിംഗ് അക്കാദമിക് പസിൽ',
    desc: 'ദർസ് & അറബിക് കോളേജ് വിദ്യാർത്ഥി ദൗത്യങ്ങൾ ക്രമീകരിക്കാം.',
    emoji: '📖',
    category: 'wings',
    kind: 'twalaba',
  },
  {
    id: 'arcade_isthiqama',
    title: 'ഇസ്തിഖാമ ആദർശ പ്രതിരോധം',
    desc: 'അഹ്ലുസ്സുന്നത്തി വൽ ജമാഅത്തിന്റെ ആദർശ ചോദ്യങ്ങൾക്ക് ഉത്തരം നൽകാം.',
    emoji: '🛡️',
    category: 'wings',
    kind: 'isthiqama',
  },
  {
    id: 'arcade_meem',
    title: 'മീം (MEEM) മെഡിക്കൽ ക്യാമ്പ്',
    desc: 'ഡോക്ടർമാരുടെ നേതൃത്വത്തിൽ ആരോഗ്യ ക്യാമ്പ് സംഘടിപ്പിക്കാം.',
    emoji: '🩺',
    category: 'wings',
    kind: 'meem',
  },
  {
    id: 'arcade_ifc',
    title: 'IFC ഫാമിലി കൗൺസിലിംഗ് ക്ലസ്റ്റർ',
    desc: 'കുടുംബ ശാക്തീകരണ കേസുകൾക്ക് ശരിയായ മാർഗ്ഗനിർദ്ദേശം നൽകാം.',
    emoji: '🏡',
    category: 'wings',
    kind: 'ifc',
  },
  {
    id: 'arcade_organet',
    title: 'ഓർഗനെറ്റ് ഓഡിറ്റ് & യൂണിറ്റ് ക്രമം',
    desc: 'യൂണിറ്റ് രജിസ്ട്രേഷനും ഓഡിറ്റിംഗ് രേഖകളും കൃത്യമാക്കാം.',
    emoji: '🗂️',
    category: 'wings',
    kind: 'organet',
  },
  {
    id: 'arcade_higher_ed',
    title: 'ഉന്നത വിദ്യാഭ്യാസ പാത (SNEC / Wafy)',
    desc: 'സമസ്തയുടെ വിവിധ അക്കാദമിക് പാതകൾ വിദ്യാർത്ഥികൾക്കായി തിരഞ്ഞെടുക്കാം.',
    emoji: '🏛️',
    category: 'wings',
    kind: 'higher_ed',
  },

  // Digital, Media & Portals
  {
    id: 'arcade_cycon_feed',
    title: 'സൈബർ വിംഗ് (സൈകോൺ) ഫീഡ് മോഡറേറ്റർ',
    desc: 'സത്യം പബ്ലിഷ് ചെയ്യാം, വ്യാജ വാർത്തകൾ ബ്ലോക്ക് ചെയ്യാം!',
    emoji: '📱',
    category: 'portal',
    kind: 'mini_key',
    miniKey: 'storyboard',
  },
  {
    id: 'arcade_portal_router',
    title: 'സമസ്ത ഔദ്യോഗിക പോർട്ടൽ റൂട്ടർ',
    desc: 'ഓരോ ആവശ്യത്തിനും ശരിയായ സമസ്ത വെബ് പോർട്ടൽ തിരഞ്ഞെടുക്കാം.',
    emoji: '🌐',
    category: 'portal',
    kind: 'portal_router',
  },
  {
    id: 'arcade_media_studio',
    title: 'സമസ്ത & സത്യധാര മീഡിയ സ്റ്റുഡിയോ',
    desc: 'വായനക്കാർക്കും പ്രേക്ഷകർക്കും ശരിയായ ഔദ്യോഗിക മാധ്യമം കണക്ട് ചെയ്യാം.',
    emoji: '📺',
    category: 'portal',
    kind: 'media_studio',
  },
  {
    id: 'arcade_sathyadhara',
    title: 'സത്യധാര & ഇസ പബ്ലിക്കേഷൻ ഡെസ്ക്',
    desc: 'പ്രസിദ്ധീകരണങ്ങളും ബുക്ക് ഫെയറും ഏകോപിപ്പിക്കാം.',
    emoji: '📰',
    category: 'portal',
    kind: 'sathyadhara',
  },
  {
    id: 'arcade_official_social',
    title: 'ഔദ്യോഗിക സോഷ്യൽ മീഡിയ ഡിറ്റക്ടീവ്',
    desc: 'വ്യാജ പേജുകളിൽ നിന്ന് യഥാർത്ഥ ഔദ്യോഗിക ഹാൻഡിലുകൾ വേർതിരിക്കാം.',
    emoji: '🔍',
    category: 'portal',
    kind: 'official_social',
  },
  {
    id: 'arcade_national_global',
    title: 'നാഷണൽ & ഗ്ലോബൽ (SIC) കോർഡിനേഷൻ',
    desc: 'കേരളം കടന്നുള്ള പ്രവാസി & ദേശീയ ഘടകങ്ങളെ ബന്ധിപ്പിക്കാം.',
    emoji: '✈️',
    category: 'portal',
    kind: 'national_global',
  },
  {
    id: 'arcade_samastha_cells',
    title: 'സമസ്ത & SKSSF സെല്ലുകൾ മാട്രിക്സ്',
    desc: 'പ്രത്യേക സെല്ലുകളുടെയും സമിതികളുടെയും പ്രവർത്തനങ്ങൾ ബന്ധിപ്പിക്കാം.',
    emoji: '⚡',
    category: 'portal',
    kind: 'samastha_cells',
  },
];

const CATEGORY_TABS: { id: ArcadeCategory; label: string }[] = [
  { id: 'all', label: 'എല്ലാം' },
  { id: 'practical', label: 'പ്രായോഗികം' },
  { id: 'vehicles', label: 'വാഹനം & യാത്ര' },
  { id: 'wings', label: 'വിങ്ങുകൾ' },
  { id: 'portal', label: 'പോർട്ടൽ & മീഡിയ' },
];

export interface MiniGamesArcadeHubProps {
  xp: number;
  awardedActions: Record<string, boolean>;
  onAwardXp: (amount: number, actionId: string) => void;
  onOpenSpecialGames: () => void;
  onOpenBossChallenge: (level: number) => void;
  onOpenRapidQuiz: () => void;
  onUnlockBadge?: (badge: string) => void;
  onOpenBadgeStudio?: (presetBadgeId: string) => void;
}

export const MiniGamesArcadeHub: React.FC<MiniGamesArcadeHubProps> = ({
  awardedActions,
  onAwardXp,
  onOpenSpecialGames,
  onOpenBossChallenge,
  onOpenRapidQuiz,
  onUnlockBadge,
  onOpenBadgeStudio,
}) => {
  const [category, setCategory] = useState<ArcadeCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sessionDoneIds, setSessionDoneIds] = useState<Record<string, boolean>>({});
  const [replayCounter, setReplayCounter] = useState(0);

  const selectedGame = useMemo(
    () => ARCADE_GAMES.find((g) => g.id === selectedId) || null,
    [selectedId]
  );

  const filteredGames = useMemo(
    () =>
      category === 'all'
        ? ARCADE_GAMES
        : ARCADE_GAMES.filter((g) => g.category === category),
    [category]
  );

  const markArcadeDone = (gameId: string) => {
    setSessionDoneIds((prev) => ({ ...prev, [gameId]: true }));
    onAwardXp(20, `arcade_win_${gameId}`);
  };

  if (selectedGame) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl border border-emerald-200 bg-white dark:bg-slate-900 dark:border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              setSelectedId(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-black cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>ഗെയിം ലിസ്റ്റിലേക്ക്</span>
          </button>

          <div className="min-w-0 flex-1 text-center sm:text-left px-1">
            <p className="text-xs sm:text-sm font-black text-emerald-950 dark:text-emerald-200 truncate">
              {selectedGame.emoji} {selectedGame.title}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              setReplayCounter((c) => c + 1);
            }}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>റീസ്റ്റാർട്ട്</span>
          </button>
        </div>

        <div key={`${selectedGame.id}_${replayCounter}`}>
          {selectedGame.kind === 'mini_key' && selectedGame.miniKey && (
            <OptionalLessonMiniGame
              lessonKey={selectedGame.miniKey}
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'announcement_vehicle' && (
            <AnnouncementVehicleActivity
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              onOpenBadgeStudio={onOpenBadgeStudio}
            />
          )}
          {selectedGame.kind === 'madrasa_board' && (
            <MadrasaBoardActivity
              onAwardXp={onAwardXp}
              onUnlockBadge={onUnlockBadge}
              onOpenBadgeStudio={onOpenBadgeStudio}
              onComplete={() => markArcadeDone(selectedGame.id)}
            />
          )}
          {selectedGame.kind === 'viqaya_rescue' && (
            <ViqayaRescueVehicleActivity
              onAwardXp={onAwardXp}
              onUnlockBadge={onUnlockBadge}
              onOpenBadgeStudio={onOpenBadgeStudio}
              onComplete={() => markArcadeDone(selectedGame.id)}
            />
          )}
          {selectedGame.kind === 'wings_scenario' && (
            <WingsScenarioChallenge onAwardXp={onAwardXp} />
          )}
          {selectedGame.kind === 'twalaba' && (
            <TwalabaConferencePuzzleGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'isthiqama' && (
            <IsthiqamaManeeshaPuzzleGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'meem' && (
            <MeemMedicalCampGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'ifc' && (
            <IfcFamilyClusterGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'organet' && (
            <OrganetAuditPuzzleGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'sathyadhara' && (
            <SathyadharaIsaDeskGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'national_global' && (
            <NationalGlobalCoordGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'samastha_cells' && (
            <SamasthaCellsMatrixGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'higher_ed' && (
            <HigherEducationPathwayGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'official_social' && (
            <OfficialSocialDetectiveGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'portal_router' && (
            <SamasthaPortalRouterGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
          {selectedGame.kind === 'media_studio' && (
            <SamasthaMediaStudioGame
              onAwardXp={onAwardXp}
              onComplete={() => markArcadeDone(selectedGame.id)}
              isCompleted={false}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Classic Arcade Hero */}
      <div className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Gamepad2 className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-xl font-black text-white leading-tight">
                മിനി ഗെയിം ആർക്കേഡ് ({ARCADE_GAMES.length}+ ഗെയിമുകൾ)
              </h2>
              <p className="text-xs font-semibold text-emerald-100">
                സമയപരിധിയോ ലോക്കുകളോ ഇല്ല — ഏത് ഗെയിമും എപ്പോൾ വേണമെങ്കിലും കളിക്കാം!
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/20 text-amber-300 text-xs font-black">
            ∞ Free Play
          </span>
        </div>

        {/* Special Challenges, Rapid Quiz & Boss Challenges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              onOpenSpecialGames();
            }}
            className="rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-3.5 py-2.5 text-left flex items-center justify-between gap-2 shadow-xs cursor-pointer transition-colors"
          >
            <div>
              <p className="text-xs sm:text-sm font-black">⭐ 7 സ്പെഷ്യൽ ഗെയിമുകൾ</p>
              <p className="text-[11px] font-bold text-slate-800">
                അക്ഷരപ്പലക, വേഡ് സെർച്ച്, മെമ്മറി & കൂടുതൽ
              </p>
            </div>
            <Sparkles className="w-5 h-5 shrink-0 text-amber-900" />
          </button>

          <button
            type="button"
            onClick={() => {
              sound.unlockAudio();
              sound.playClick();
              onOpenRapidQuiz();
            }}
            className="rounded-2xl bg-white/15 hover:bg-white/25 border border-emerald-300/40 text-white px-3.5 py-2.5 text-left flex items-center justify-between gap-2 cursor-pointer transition-colors"
          >
            <div>
              <p className="text-xs sm:text-sm font-black text-amber-300">⚡ റാപ്പിഡ് ക്വിസ് 62</p>
              <p className="text-[11px] font-semibold text-emerald-100">
                62 പാഠങ്ങളിൽ നിന്നുള്ള മെഗാ ചലഞ്ച്
              </p>
            </div>
            <Trophy className="w-5 h-5 shrink-0 text-amber-300" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] font-extrabold text-emerald-200 mr-1">ബോസ് ചലഞ്ചുകൾ:</span>
          {[1, 2, 3, 4].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                sound.unlockAudio();
                sound.playClick();
                onOpenBossChallenge(lvl);
              }}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-amber-400 hover:text-slate-950 border border-white/20 text-xs font-black transition-colors cursor-pointer"
            >
              👑 ലെവൽ {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sound.unlockAudio();
                sound.playClick();
                setCategory(tab.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-emerald-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredGames.map((game) => {
          const isDone =
            Boolean(sessionDoneIds[game.id]) ||
            Boolean(awardedActions[`arcade_win_${game.id}`]);
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => {
                sound.unlockAudio();
                sound.playPop();
                setReplayCounter((c) => c + 1);
                setSelectedId(game.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group text-left rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-400 bg-white dark:bg-slate-900 p-3.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-xl shrink-0">
                    {game.emoji}
                  </span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-black">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>കളിച്ചു</span>
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-emerald-800 leading-snug">
                  {game.title}
                </h3>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {game.desc}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-black text-emerald-700 dark:text-emerald-300">
                <span>{isDone ? 'വീണ്ടും കളിക്കാം' : 'ഇപ്പോൾ കളിക്കാം'}</span>
                <span>▶</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
