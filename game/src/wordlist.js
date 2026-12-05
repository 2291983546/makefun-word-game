// wordlist.js — the wordbook FORGE plays with.
//
// One job: the dictionary of playable words, and the weight of a letter.
// A letter weighs its place in the alphabet: A = 1, B = 2, ... Z = 26.
// A word's weight is the sum of its letters' weights. Every word here is a
// common English word, 3 to 6 letters long, so a round can always be solved
// from the letters of one of these words.

/** Weight of one letter: A = 1 through Z = 26. */
export function letterWeight(letter) {
  const code = letter.toUpperCase().charCodeAt(0);
  if (code < 65 || code > 90) return 0;
  return code - 64;
}

/** Weight of a whole word: the sum of its letters' weights. */
export function wordWeight(word) {
  let total = 0;
  for (const letter of word) total += letterWeight(letter);
  return total;
}

/** True when the word is in the wordbook (case-insensitive). */
export function isRealWord(word) {
  return WORDS_SET.has(word.toUpperCase());
}

// Curated by hand: everyday words a player can actually think of.
// Kept to 3-6 letters so every round stays short and readable.
export const WORDS = [
  // 3 letters
  'CAT', 'DOG', 'SUN', 'RUN', 'HOP', 'PEN', 'CUP', 'TOP', 'BED', 'RED',
  'FOX', 'EGG', 'ICE', 'ANT', 'BEE', 'OWL', 'PIG', 'COW', 'BUS', 'KEY',
  'MAP', 'JAR', 'GUM', 'NUT', 'LOG', 'MUD', 'SKY', 'JOY', 'FUN', 'WIN',
  'ZIP', 'HAT', 'BAG', 'BOX', 'CAR', 'FAN', 'GAS', 'HEN', 'JAM', 'KID',
  'LIP', 'MAN', 'NET', 'OAK', 'PIE', 'RAT', 'SEA', 'TEA', 'VAN', 'WET',
  'YAK', 'ZOO', 'ARM', 'EAR', 'EYE', 'ASH',
  // 4 letters
  'BOOK', 'WORD', 'GAME', 'PLAY', 'JUMP', 'SING', 'FISH', 'BIRD', 'TREE',
  'STAR', 'MOON', 'FIRE', 'RAIN', 'SNOW', 'WIND', 'GOLD', 'HERO', 'KING',
  'LOVE', 'TIME', 'WORK', 'HOME', 'ROAD', 'BALL', 'BEAR', 'CAKE', 'DOOR',
  'EAST', 'FROG', 'GIRL', 'HAND', 'IRON', 'JAZZ', 'KITE', 'LION', 'MILK',
  'NOSE', 'OPEN', 'PARK', 'QUEEN', 'RICE', 'SOCK', 'TENT', 'UNIT', 'VASE',
  'WOLF', 'YARN', 'ZERO', 'BLUE', 'COOL', 'DARK', 'FAST', 'GLAD', 'HARD',
  'SOFT', 'KIND', 'LAZY', 'MILD', 'NEAT', 'PALE', 'QUIT',  // 5 letters
  'APPLE', 'RIVER', 'OCEAN', 'MOUNT', 'PIANO', 'TIGER', 'EAGLE', 'SNAKE',
  'HORSE', 'MOUSE', 'BREAD', 'SUGAR', 'HONEY', 'LEMON', 'GRAPE', 'PEACH',
  'CHAIR', 'TABLE', 'LIGHT', 'NIGHT', 'MERRY',
  'DREAM', 'SMILE', 'BRAVE', 'CLOUD', 'STORM', 'BEACH', 'FRESH',
  'MAGIC', 'MUSIC', 'DANCE', 'HEART', 'STONE', 'WATER', 'EARTH', 'FLAME',
  'GHOST', 'ROBOT', 'CANDY', 'PIZZA', 'TRAIN', 'PLANE', 'BERRY',
  'CROWN', 'SWORD', 'SHINE', 'ARROW', 'SPARK', 'FROST', 'BLOOM',
  // 6 letters
  'PLANET', 'GARDEN', 'CASTLE', 'DRAGON', 'WIZARD', 'KNIGHT', 'PIRATE',
  'ROCKET', 'BANANA', 'ORANGE', 'PURPLE', 'SILVER', 'GOLDEN', 'BRIDGE',
  'BOTTLE', 'CANDLE', 'MIRROR', 'POCKET', 'RABBIT', 'TURTLE', 'MONKEY',
  'FLOWER', 'SUMMER', 'WINTER', 'SPRING', 'AUTUMN', 'HIDDEN', 'LETTER',
  'NUMBER', 'PUZZLE', 'JUNGLE', 'DESERT', 'ISLAND', 'VOYAGE',
  'FALCON', 'DANGER', 'COFFEE', 'COOKIE', 'MARKET', 'SCHOOL',
  'FROZEN', 'FAMILY', 'TRAVEL', 'BRIGHT', 'GENTLE', 'SIMPLE',
];

const WORDS_SET = new Set(WORDS);
