export interface SteamUser {
  steamId: string;        // SteamID64
  accountName: string;
  personaName: string;    // display name
  mostRecent: boolean;
  timestamp: number;
  avatar: string | null;  // image URL of the cached Steam profile picture
}
