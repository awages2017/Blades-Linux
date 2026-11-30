// Placeholder content until the real library (phase 4) and store (phase 7) land.
export interface MockGame { id: string; title: string; hours: number; lastPlayed: string; source: 'steam' | 'custom' }

export const MOCK_GAMES: MockGame[] = [
  { id: '1', title: 'Neon Drift', hours: 128, lastPlayed: 'Today', source: 'steam' },
  { id: '2', title: 'Hollow Crown', hours: 64, lastPlayed: 'Yesterday', source: 'steam' },
  { id: '3', title: 'Skyforge Tactics', hours: 41, lastPlayed: '3 days ago', source: 'steam' },
  { id: '4', title: 'Ember Reach', hours: 22, lastPlayed: 'Last week', source: 'custom' },
  { id: '5', title: 'Tidebreaker', hours: 17, lastPlayed: '2 weeks ago', source: 'steam' },
  { id: '6', title: 'Starfall Odyssey', hours: 9, lastPlayed: 'Last month', source: 'steam' },
];

export const MOCK_DEALS = [
  { title: 'Iron Harbor', price: '$9.99', was: '$29.99', off: '-67%' },
  { title: 'Moonlit Rally', price: '$14.99', was: '$19.99', off: '-25%' },
  { title: 'Quiet Signal', price: '$4.99', was: '$14.99', off: '-67%' },
];

export const MOCK_APPS = ['Web Browser', 'Music', 'Videos', 'Files', 'Chat', 'Media Center'];
