// config.js — every number the game runs on: crops, villages, the season.
// One job: constants. Nothing here touches the DOM or the state.

export const SEASON_DAYS = 28;
export const BOXES = 10;
export const ACTIONS_PER_DAY = 6;
export const BARREL_MAX = 12;
export const START_COINS = 12;

// A crop: how long it takes, what its seed costs, what the market pays.
// Sunflower pays less than its wait suggests — it earns its keep by calling
// the bees, and the bees hurry every box next to it.
export const CROPS = {
  cress:     { name: 'Selada Air',  short: 'Cress',     days: 1, seedCost: 1, sell: 2,  color: '#7dc383', fruit: 'tuft' },
  radish:    { name: 'Lobak',       short: 'Radish',    days: 2, seedCost: 2, sell: 4,  color: '#e26d7a', fruit: 'root' },
  lettuce:   { name: 'Selada',      short: 'Lettuce',   days: 3, seedCost: 3, sell: 6,  color: '#8fce6e', fruit: 'head' },
  beans:     { name: 'Buncis',      short: 'Beans',     days: 4, seedCost: 4, sell: 9,  color: '#5da24a', fruit: 'pods' },
  tomato:    { name: 'Tomat',       short: 'Tomato',    days: 5, seedCost: 5, sell: 12, color: '#e0492f', fruit: 'rounds' },
  sunflower: { name: 'Bunga Matahari', short: 'Sunflower', days: 6, seedCost: 4, sell: 10, color: '#f2b705', fruit: 'head-flower', bees: true },
  pumpkin:   { name: 'Labu',        short: 'Pumpkin',   days: 7, seedCost: 6, sell: 18, color: '#ef7d1a', fruit: 'big' },
};
export const CROP_ORDER = ['cress', 'radish', 'lettuce', 'beans', 'tomato', 'sunflower', 'pumpkin'];

// One week, one crop pays double at every market stall. The calendar marks it.
export const FEATURED_BY_WEEK = ['radish', 'beans', 'tomato', 'pumpkin'];

// Six moorings down the cut. Each village keeps three standing orders and a
// favourite crop it quietly pays a coin extra for — the board never says so.
export const VILLAGES = [
  { id: 'willowford',  name: 'Willowford',  fav: 'lettuce',   blurb: 'Desa willow, pasarnya buka tiap pagi.' },
  { id: 'heronry',     name: 'Heronry',     fav: 'cress',     blurb: 'Bebeknya banyak. Kotak bibit gue yang was-was.' },
  { id: 'millbridge',  name: 'Millbridge',  fav: 'beans',     blurb: 'Kincir tua, tukang roti, dan antrean panjang.' },
  { id: 'cattlewash',  name: 'Cattlewash',  fav: 'pumpkin',   blurb: 'Peternak di sini doyan labu buat sup.' },
  { id: 'foxglove',    name: 'Foxglove',    fav: 'tomato',    blurb: 'Kebun bunga liar sampai ke bibir kanal.' },
  { id: 'tinkersend',  name: "Tinker's End", fav: 'sunflower', blurb: 'Ujung kanal. Tukang patri, teh manis, sepi.' },
];

// The rain forecast is honest for three days out, then it guesses.
export const WEATHER = { SUN: 'sun', RAIN: 'rain', CLOUD: 'cloud' };

export const SOIL_MAX = 3;
export const COMPOST_NEEDS = 2; // two harvested crops in the bin make one compost
export const LOCK_TOLL_CROP = 'tomato';
export const LOCK_TOLL_QTY = 2;
