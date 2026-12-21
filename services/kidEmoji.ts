// Kinder-Modus: Ordnet Begriffen der Bilderkennung (Apple Vision) ein
// Bildsymbol zu. Die Bilderkennung sagt nur, WAS auf einem Foto ist, nicht WO -
// deshalb zeigt der Kinder-Modus statt Wörtern diese Symbole als Blasen auf
// dem Foto. Begriffe ohne Symbol erscheinen im Kinder-Modus nicht, damit ein
// Kind, das noch nicht lesen kann, nur Dinge sieht, die es auch erkennt.
//
// `word` überschreibt das gesprochene englische Grundwort, wo der Vision-Begriff
// unnatürlich ist (z. B. "sunset_sunrise" -> "sunset"). Mehrere Vision-Begriffe
// dürfen auf dasselbe Wort zeigen.

export interface KidSymbol {
  emoji: string;
  word: string;
}

const RAW: Record<string, string | [string, string]> = {
  // Tiere
  dog: '🐶', puppy: ['🐶', 'puppy'], cat: '🐱', kitten: ['🐱', 'kitten'], bird: '🐦', parrot: '🦜',
  owl: '🦉', duck: '🦆', swan: '🦢', chicken: '🐔', rooster: '🐓', penguin: '🐧', eagle: '🦅',
  horse: '🐴', pony: ['🐴', 'pony'], cow: '🐮', cattle: ['🐮', 'cow'], pig: '🐷', sheep: '🐑',
  goat: '🐐', rabbit: '🐰', bunny: ['🐰', 'rabbit'], mouse: '🐭', hamster: '🐹', squirrel: '🐿️',
  hedgehog: '🦔', fox: '🦊', bear: '🐻', teddy_bear: ['🧸', 'teddy bear'], panda: '🐼', koala: '🐨',
  monkey: '🐒', gorilla: '🦍', lion: '🦁', tiger: '🐯', elephant: '🐘', giraffe: '🦒', zebra: '🦓',
  camel: '🐫', kangaroo: '🦘', deer: '🦌', frog: '🐸', turtle: '🐢', tortoise: ['🐢', 'turtle'],
  snake: '🐍', lizard: '🦎', crocodile: '🐊', dinosaur: '🦖', fish: '🐟', goldfish: ['🐠', 'goldfish'],
  shark: '🦈', dolphin: '🐬', whale: '🐳', octopus: '🐙', crab: '🦀', shrimp: '🦐', jellyfish: '🪼',
  snail: '🐌', butterfly: '🦋', bee: '🐝', ladybug: '🐞', ant: '🐜', spider: '🕷️', insect: ['🐛', 'bug'],
  seal: '🦭', flamingo: '🦩', peacock: '🦚',

  // Natur & Wetter
  tree: '🌳', palm_tree: ['🌴', 'palm tree'], flower: '🌸', rose: '🌹', sunflower: '🌻', tulip: '🌷',
  leaf: '🍃', grass: '🌱', cactus: '🌵', mushroom: '🍄', forest: '🌲', mountain: '⛰️', volcano: '🌋',
  beach: '🏖️', sand: ['🏖️', 'sand'], sea: '🌊', ocean: ['🌊', 'sea'], waves: ['🌊', 'wave'],
  lake: '🏞️', river: '🏞️', waterfall: '💧', island: '🏝️', desert: '🏜️', snow: '❄️', snowman: '☃️',
  ice: '🧊', rain: '🌧️', rainbow: '🌈', cloud: '☁️', clouds: ['☁️', 'cloud'], sky: '🌤️',
  sun: '☀️', sunset_sunrise: ['🌅', 'sunset'], sunset: '🌅', moon: '🌙', star: '⭐', stars: ['⭐', 'star'],
  fire: '🔥', shell: '🐚', seashell: ['🐚', 'shell'], rock: '🪨', stone: ['🪨', 'stone'],

  // Essen & Trinken
  apple: '🍎', banana: '🍌', orange: '🍊', lemon: '🍋', strawberry: '🍓', cherry: '🍒', grape: '🍇',
  grapes: ['🍇', 'grapes'], watermelon: '🍉', pineapple: '🍍', pear: '🍐', peach: '🍑', kiwi: '🥝',
  tomato: '🍅', carrot: '🥕', corn: '🌽', potato: '🥔', broccoli: '🥦', cucumber: '🥒', pepper: '🫑',
  bread: '🍞', croissant: '🥐', pretzel: '🥨', cheese: '🧀', egg: '🥚', pizza: '🍕', burger: '🍔',
  hamburger: ['🍔', 'burger'], sandwich: '🥪', hot_dog: ['🌭', 'hot dog'], french_fries: ['🍟', 'fries'],
  fries: '🍟', pasta: '🍝', spaghetti: ['🍝', 'pasta'], noodles: '🍜', rice: '🍚', soup: '🍲',
  salad: '🥗', sushi: '🍣', cake: '🎂', birthday_cake: ['🎂', 'cake'], cupcake: '🧁', cookie: '🍪',
  cookies: ['🍪', 'cookie'], chocolate: '🍫', candy: '🍬', lollipop: '🍭', ice_cream: ['🍦', 'ice cream'],
  donut: '🍩', pancake: '🥞', pancakes: ['🥞', 'pancake'], waffle: '🧇', honey: '🍯', milk: '🥛',
  coffee: '☕', tea: '🍵', juice: '🧃', water: '💧', popcorn: '🍿',

  // Fahrzeuge
  car: '🚗', automobile: ['🚗', 'car'], taxi: '🚕', bus: '🚌', truck: '🚚', tractor: '🚜',
  fire_truck: ['🚒', 'fire truck'], police_car: ['🚓', 'police car'], ambulance: '🚑',
  bicycle: '🚲', bike: ['🚲', 'bicycle'], motorcycle: '🏍️', scooter: '🛴', skateboard: '🛹',
  train: '🚆', tram: '🚋', airplane: '✈️', aircraft: ['✈️', 'airplane'], helicopter: '🚁',
  rocket: '🚀', boat: '⛵', sailboat: ['⛵', 'sailboat'], ship: '🚢', canoe: '🛶', kayak: ['🛶', 'kayak'],

  // Spielzeug, Spiel & Sport
  ball: '⚽', soccer_ball: ['⚽', 'ball'], football: '⚽', basketball: '🏀', tennis: '🎾', balloon: '🎈',
  balloons: ['🎈', 'balloon'], kite: '🪁', toy: '🧸', doll: '🪆', puzzle: '🧩', blocks: '🧱',
  lego: ['🧱', 'blocks'], swing: '🛝', slide: '🛝', playground: '🛝', sandbox: ['🏖️', 'sandbox'],
  swimming_pool: ['🏊', 'pool'], pool: '🏊', bathtub: '🛁', gift: '🎁', present: ['🎁', 'present'],
  christmas_tree: ['🎄', 'Christmas tree'], candle: '🕯️', fireworks: '🎆', pumpkin: '🎃',
  skiing: ['⛷️', 'skiing'], sled: '🛷', tent: '⛺', camping: ['⛺', 'tent'],

  // Zuhause & Dinge
  house: '🏠', home: ['🏠', 'house'], building: '🏢', castle: '🏰', church: '⛪', bridge: '🌉',
  tower: '🗼', lighthouse: '🗼', fountain: '⛲', door: '🚪', window: '🪟', bed: '🛏️', chair: '🪑',
  sofa: '🛋️', couch: ['🛋️', 'sofa'], table: '🪑', lamp: '💡', clock: '🕰️', mirror: '🪞',
  book: '📖', books: ['📚', 'books'], pencil: '✏️', crayon: '🖍️', scissors: '✂️', key: '🔑',
  umbrella: '☂️', bag: '👜', backpack: '🎒', suitcase: '🧳', hat: '👒', cap: '🧢', shoe: '👟',
  shoes: ['👟', 'shoes'], boot: '🥾', boots: ['🥾', 'boots'], sock: '🧦', socks: ['🧦', 'socks'],
  glasses: '👓', eyeglasses: ['👓', 'glasses'], sunglasses: '🕶️', dress: '👗', shirt: '👕',
  tshirt: ['👕', 'T-shirt'], jacket: '🧥', scarf: '🧣', gloves: '🧤', crown: '👑',
  phone: '📱', cellphone: ['📱', 'phone'], computer: '💻', laptop: '💻', television: '📺',
  tv: ['📺', 'TV'], camera: '📷', guitar: '🎸', piano: '🎹', drum: '🥁', violin: '🎻', trumpet: '🎺',
  cup: '☕', mug: ['☕', 'cup'], plate: '🍽️', fork: '🍴', spoon: '🥄', bottle: '🍼', bowl: '🥣',
  toothbrush: '🪥', soap: '🧼', towel: '🧺', basket: '🧺', flag: '🚩', bell: '🔔',

  // Menschen & Körper (bewusst nur allgemeine Wörter)
  baby: '👶', hand: '✋', foot: '🦶', eye: '👁️', smile: '😊',
};

const SYMBOLS = new Map<string, KidSymbol>();
const BY_WORD = new Map<string, string>();

for (const [label, value] of Object.entries(RAW)) {
  const [emoji, word] = Array.isArray(value) ? value : [value, label.replace(/_/g, ' ')];
  SYMBOLS.set(label, { emoji, word });
  if (!BY_WORD.has(word)) BY_WORD.set(word, emoji);
}

// Symbol für einen Vision-Begriff (z. B. "ice_cream") oder null.
export function symbolForLabel(identifier: string): KidSymbol | null {
  return SYMBOLS.get(identifier.toLowerCase()) ?? null;
}

// Symbol für ein gespeichertes englisches Grundwort (z. B. "ice cream").
export function emojiForWord(wordEn: string): string | null {
  return BY_WORD.get(wordEn.toLowerCase()) ?? SYMBOLS.get(wordEn.toLowerCase().replace(/ /g, '_'))?.emoji ?? null;
}

// Belohnungs-Sticker nach einer geschafften Spielrunde.
export const REWARD_STICKERS = ['🦄', '🐬', '🦖', '🌈', '🚀', '🦋', '🐞', '🍭', '🎈', '🌟', '🐢', '🦁', '🐙', '🍓', '🎠', '🧁'];
