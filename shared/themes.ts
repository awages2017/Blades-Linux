export interface ThemeInfo {
  id: string;          // folder path
  name: string;        // theme folder name
  game: string;        // parent folder, title id removed
  thumbnail: string;   // image URL
  /** Main, games, media, system wallpapers (missing ones fall back to the main image). */
  wallpapers: [string, string, string, string];
}

/** Which wallpaper each blade shows (index into ThemeInfo.wallpapers). */
export const BLADE_WALLPAPER: Record<string, number> = {
  store: 0,
  steam: 0,
  games: 1,
  media: 2,
  system: 3,
};
