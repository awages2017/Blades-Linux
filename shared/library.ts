export type ArtKind = 'portrait' | 'header' | 'hero' | 'logo' | 'icon';

export interface Game {
  id: string;              // "steam:<appid>" or "custom:<uuid>"
  source: 'steam' | 'custom';
  appId?: string;
  name: string;
  installDir?: string;
  sizeOnDisk?: number;     // bytes
  lastPlayed: number;      // unix seconds, 0 = never
  playtimeMinutes: number;
  updatePending: boolean;
}

export interface GameDetails {
  description: string;
  developer: string;
  publisher: string;
  releaseDate: string;
  genres: string[];
  headerImage: string | null;
}

/** Steam tools that appear as "apps" but aren't games. */
const TOOL_IDS = new Set([
  '228980',  // Steamworks Common Redistributables
  '1070560', // Steam Linux Runtime 1.0 (scout)
  '1391110', // Steam Linux Runtime 2.0 (soldier)
  '1628350', // Steam Linux Runtime 3.0 (sniper)
  '1493710', // Proton Experimental
  '2180100', // Proton Hotfix
  '1826330', // Proton EasyAntiCheat Runtime
  '1161040', // Proton BattlEye Runtime
  '250820',  // SteamVR
  '1007',    // Steam client
]);

export function isSteamTool(appId: string, name: string) {
  return TOOL_IDS.has(appId) || /^(Proton\b|Steam Linux Runtime|Steamworks Common|SteamVR)/i.test(name);
}

/** SteamID64 -> the 32-bit account id used for userdata/<id>. */
export function accountIdFromSteamId(steamId64: string) {
  return (BigInt(steamId64) - 76561197960265728n).toString();
}
