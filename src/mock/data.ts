// Placeholder content until the real library (phase 4) and store (phase 7) land.
export interface MockGame {
  id: string;
  title: string;
  developer: string;
  hours: number;
  lastPlayed: string;
  source: 'steam' | 'custom';
  description: string;
}

export const MOCK_GAMES: MockGame[] = [
  { id: '1', title: 'Neon Drift', developer: 'Lightline Studio', hours: 128, lastPlayed: 'Today', source: 'steam', description: 'Race through a rain-soaked city at night, chaining drifts to stay ahead of rival crews and the clock.' },
  { id: '2', title: 'Hollow Crown', developer: 'Greywood Games', hours: 64, lastPlayed: 'Yesterday', source: 'steam', description: 'Reclaim a fallen kingdom in this sprawling action RPG of cursed knights and forgotten gods.' },
  { id: '3', title: 'Skyforge Tactics', developer: 'Anvil Bay', hours: 41, lastPlayed: '3 days ago', source: 'steam', description: 'Command a fleet of airships in turn-based battles above the clouds.' },
  { id: '4', title: 'Ember Reach', developer: 'Northlight', hours: 22, lastPlayed: 'Last week', source: 'custom', description: 'Survive a volcanic frontier, building shelter and taming the beasts that roam the ash fields.' },
  { id: '5', title: 'Tidebreaker', developer: 'Saltwork', hours: 17, lastPlayed: '2 weeks ago', source: 'steam', description: 'A seafaring adventure across storm-wracked islands full of secrets and sunken treasure.' },
  { id: '6', title: 'Starfall Odyssey', developer: 'Orbit Nine', hours: 9, lastPlayed: 'Last month', source: 'steam', description: 'Explore a living galaxy, trade between stations and uncover what destroyed the old fleet.' },
];

export const MOCK_DEALS = [
  { title: 'Iron Harbor', price: '$9.99', was: '$29.99', off: '-67%' },
  { title: 'Moonlit Rally', price: '$14.99', was: '$19.99', off: '-25%' },
  { title: 'Quiet Signal', price: '$4.99', was: '$14.99', off: '-67%' },
];

export const MOCK_APPS = ['Web Browser', 'Music', 'Videos', 'Files', 'Chat', 'Media Center'];
