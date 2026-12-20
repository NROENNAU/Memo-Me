// Festes, mit der App ausgeliefertes Vokabel-Wörterbuch für das
// Vokabel-Lernspiel: keine Übersetzungs-API, keine laufenden Kosten, keine
// Internetverbindung nötig. Deckt bewusst gängige Alltagsgegenstände ab, die
// die on-device Bildklassifikation (siehe modules/image-classifier) zuverlässig
// erkennt - exotischere Dinge erkennt weder Apples Vision-Framework noch
// Google ML Kit in ihrer eingebauten, kostenlosen Variante gut genug.
import { VocabEntry } from '../types/vocab';

export const VOCAB_ENTRIES: VocabEntry[] = [
  {
    key: 'person',
    aliases: ['person', 'human', 'human face', 'face', 'man', 'woman', 'portrait', 'people'],
    translations: {
      de: { word: 'Person', example: 'Die Person lächelt in die Kamera.' },
      en: { word: 'person', example: 'The person is smiling at the camera.' },
      ru: { word: 'человек', example: 'Человек улыбается в камеру.' },
    },
  },
  {
    key: 'child',
    aliases: ['child', 'kid', 'children', 'boy', 'girl', 'toddler'],
    translations: {
      de: { word: 'Kind', example: 'Das Kind spielt im Garten.' },
      en: { word: 'child', example: 'The child is playing in the garden.' },
      ru: { word: 'ребёнок', example: 'Ребёнок играет в саду.' },
    },
  },
  {
    key: 'baby',
    aliases: ['baby', 'infant'],
    translations: {
      de: { word: 'Baby', example: 'Das Baby schläft friedlich.' },
      en: { word: 'baby', example: 'The baby is sleeping peacefully.' },
      ru: { word: 'младенец', example: 'Младенец мирно спит.' },
    },
  },
  {
    key: 'dog',
    aliases: ['dog', 'puppy', 'golden retriever', 'labrador', 'poodle', 'terrier', 'canine'],
    translations: {
      de: { word: 'Hund', example: 'Der Hund rennt über die Wiese.' },
      en: { word: 'dog', example: 'The dog is running across the field.' },
      ru: { word: 'собака', example: 'Собака бежит по полю.' },
    },
  },
  {
    key: 'cat',
    aliases: ['cat', 'kitten', 'feline'],
    translations: {
      de: { word: 'Katze', example: 'Die Katze schläft auf dem Sofa.' },
      en: { word: 'cat', example: 'The cat is sleeping on the couch.' },
      ru: { word: 'кошка', example: 'Кошка спит на диване.' },
    },
  },
  {
    key: 'bird',
    aliases: ['bird', 'sparrow', 'pigeon', 'seagull', 'parrot'],
    translations: {
      de: { word: 'Vogel', example: 'Der Vogel sitzt auf dem Ast.' },
      en: { word: 'bird', example: 'The bird is sitting on the branch.' },
      ru: { word: 'птица', example: 'Птица сидит на ветке.' },
    },
  },
  {
    key: 'horse',
    aliases: ['horse', 'pony', 'stallion'],
    translations: {
      de: { word: 'Pferd', example: 'Das Pferd steht auf der Weide.' },
      en: { word: 'horse', example: 'The horse is standing in the pasture.' },
      ru: { word: 'лошадь', example: 'Лошадь стоит на пастбище.' },
    },
  },
  {
    key: 'fish',
    aliases: ['fish', 'goldfish'],
    translations: {
      de: { word: 'Fisch', example: 'Der Fisch schwimmt im klaren Wasser.' },
      en: { word: 'fish', example: 'The fish is swimming in the clear water.' },
      ru: { word: 'рыба', example: 'Рыба плавает в чистой воде.' },
    },
  },
  {
    key: 'flower',
    aliases: ['flower', 'rose', 'tulip', 'daisy', 'sunflower', 'blossom', 'petal'],
    translations: {
      de: { word: 'Blume', example: 'Die Blume blüht im Frühling.' },
      en: { word: 'flower', example: 'The flower blooms in spring.' },
      ru: { word: 'цветок', example: 'Цветок цветёт весной.' },
    },
  },
  {
    key: 'tree',
    aliases: ['tree', 'oak', 'pine', 'palm tree', 'plant', 'vegetation', 'shrub', 'bush'],
    translations: {
      de: { word: 'Baum', example: 'Der Baum spendet angenehmen Schatten.' },
      en: { word: 'tree', example: 'The tree provides pleasant shade.' },
      ru: { word: 'дерево', example: 'Дерево даёт приятную тень.' },
    },
  },
  {
    key: 'grass',
    aliases: ['grass', 'lawn', 'meadow'],
    translations: {
      de: { word: 'Gras', example: 'Das Gras ist nach dem Regen noch nass.' },
      en: { word: 'grass', example: 'The grass is still wet after the rain.' },
      ru: { word: 'трава', example: 'Трава ещё мокрая после дождя.' },
    },
  },
  {
    key: 'forest',
    aliases: ['forest', 'woods', 'woodland', 'jungle'],
    translations: {
      de: { word: 'Wald', example: 'Wir sind lange durch den Wald gewandert.' },
      en: { word: 'forest', example: 'We hiked through the forest for a long time.' },
      ru: { word: 'лес', example: 'Мы долго гуляли по лесу.' },
    },
  },
  {
    key: 'mountain',
    aliases: ['mountain', 'hill', 'peak', 'mountain range', 'alps'],
    translations: {
      de: { word: 'Berg', example: 'Der Berg ist mit Schnee bedeckt.' },
      en: { word: 'mountain', example: 'The mountain is covered with snow.' },
      ru: { word: 'гора', example: 'Гора покрыта снегом.' },
    },
  },
  {
    key: 'beach',
    aliases: ['beach', 'shore', 'seaside', 'sand'],
    translations: {
      de: { word: 'Strand', example: 'Wir haben den ganzen Tag am Strand verbracht.' },
      en: { word: 'beach', example: 'We spent the whole day at the beach.' },
      ru: { word: 'пляж', example: 'Мы провели весь день на пляже.' },
    },
  },
  {
    key: 'sea',
    aliases: ['sea', 'ocean', 'wave', 'surf', 'water', 'water body'],
    translations: {
      de: { word: 'Meer', example: 'Das Meer war an diesem Tag ganz ruhig.' },
      en: { word: 'sea', example: 'The sea was very calm that day.' },
      ru: { word: 'море', example: 'Море было очень спокойным в тот день.' },
    },
  },
  {
    key: 'lake',
    aliases: ['lake', 'pond'],
    translations: {
      de: { word: 'See', example: 'Der See liegt ruhig zwischen den Bergen.' },
      en: { word: 'lake', example: 'The lake lies peacefully between the mountains.' },
      ru: { word: 'озеро', example: 'Озеро спокойно лежит между горами.' },
    },
  },
  {
    key: 'river',
    aliases: ['river', 'stream', 'creek'],
    translations: {
      de: { word: 'Fluss', example: 'Der Fluss fließt durch die ganze Stadt.' },
      en: { word: 'river', example: 'The river flows through the whole city.' },
      ru: { word: 'река', example: 'Река протекает через весь город.' },
    },
  },
  {
    key: 'sky',
    aliases: ['sky', 'skyline'],
    translations: {
      de: { word: 'Himmel', example: 'Der Himmel war heute wolkenlos blau.' },
      en: { word: 'sky', example: 'The sky was cloudless and blue today.' },
      ru: { word: 'небо', example: 'Небо сегодня было безоблачно голубым.' },
    },
  },
  {
    key: 'cloud',
    aliases: ['cloud', 'clouds', 'cloudy'],
    translations: {
      de: { word: 'Wolke', example: 'Eine einzelne Wolke zog über den Himmel.' },
      en: { word: 'cloud', example: 'A single cloud drifted across the sky.' },
      ru: { word: 'облако', example: 'Одно облако проплыло по небу.' },
    },
  },
  {
    key: 'sun',
    aliases: ['sun', 'sunset', 'sunrise', 'sunlight'],
    translations: {
      de: { word: 'Sonne', example: 'Die Sonne ging langsam am Horizont unter.' },
      en: { word: 'sun', example: 'The sun slowly set on the horizon.' },
      ru: { word: 'солнце', example: 'Солнце медленно садилось за горизонт.' },
    },
  },
  {
    key: 'snow',
    aliases: ['snow', 'snowy', 'snowfall'],
    translations: {
      de: { word: 'Schnee', example: 'Über Nacht lag frischer Schnee auf den Dächern.' },
      en: { word: 'snow', example: 'Fresh snow covered the roofs overnight.' },
      ru: { word: 'снег', example: 'За ночь крыши покрылись свежим снегом.' },
    },
  },
  {
    key: 'house',
    aliases: ['house', 'home', 'cottage', 'cabin'],
    translations: {
      de: { word: 'Haus', example: 'Das Haus hat einen großen Garten.' },
      en: { word: 'house', example: 'The house has a large garden.' },
      ru: { word: 'дом', example: 'У дома большой сад.' },
    },
  },
  {
    key: 'building',
    aliases: ['building', 'skyscraper', 'architecture', 'tower', 'office building'],
    translations: {
      de: { word: 'Gebäude', example: 'Das Gebäude ist über hundert Jahre alt.' },
      en: { word: 'building', example: 'The building is over a hundred years old.' },
      ru: { word: 'здание', example: 'Этому зданию больше ста лет.' },
    },
  },
  {
    key: 'bridge',
    aliases: ['bridge'],
    translations: {
      de: { word: 'Brücke', example: 'Die Brücke führt über den Fluss.' },
      en: { word: 'bridge', example: 'The bridge leads across the river.' },
      ru: { word: 'мост', example: 'Мост ведёт через реку.' },
    },
  },
  {
    key: 'road',
    aliases: ['road', 'street', 'highway', 'trail', 'path', 'pathway', 'dirt road', 'hiking trail'],
    translations: {
      de: { word: 'Straße', example: 'Die Straße war an diesem Morgen fast leer.' },
      en: { word: 'road', example: 'The road was almost empty that morning.' },
      ru: { word: 'дорога', example: 'Дорога тем утром была почти пустой.' },
    },
  },
  {
    key: 'car',
    aliases: ['car', 'vehicle', 'automobile', 'sedan', 'suv'],
    translations: {
      de: { word: 'Auto', example: 'Das Auto steht vor dem Haus geparkt.' },
      en: { word: 'car', example: 'The car is parked in front of the house.' },
      ru: { word: 'машина', example: 'Машина припаркована перед домом.' },
    },
  },
  {
    key: 'bicycle',
    aliases: ['bicycle', 'bike', 'cycling'],
    translations: {
      de: { word: 'Fahrrad', example: 'Sie fährt jeden Tag mit dem Fahrrad zur Arbeit.' },
      en: { word: 'bicycle', example: 'She rides her bicycle to work every day.' },
      ru: { word: 'велосипед', example: 'Она каждый день ездит на велосипеде на работу.' },
    },
  },
  {
    key: 'boat',
    aliases: ['boat', 'ship', 'sailboat', 'yacht', 'canoe', 'harbor', 'harbour', 'marina', 'dock', 'pier'],
    translations: {
      de: { word: 'Boot', example: 'Das Boot schaukelte sanft auf den Wellen.' },
      en: { word: 'boat', example: 'The boat rocked gently on the waves.' },
      ru: { word: 'лодка', example: 'Лодка тихо покачивалась на волнах.' },
    },
  },
  {
    key: 'airplane',
    aliases: ['airplane', 'plane', 'aircraft', 'jet'],
    translations: {
      de: { word: 'Flugzeug', example: 'Das Flugzeug startete pünktlich um acht Uhr.' },
      en: { word: 'airplane', example: 'The airplane took off at eight o\u2019clock sharp.' },
      ru: { word: 'самолёт', example: 'Самолёт вылетел ровно в восемь часов.' },
    },
  },
  {
    key: 'train',
    aliases: ['train', 'railway', 'locomotive'],
    translations: {
      de: { word: 'Zug', example: 'Der Zug fährt alle zwanzig Minuten ab.' },
      en: { word: 'train', example: 'The train departs every twenty minutes.' },
      ru: { word: 'поезд', example: 'Поезд отправляется каждые двадцать минут.' },
    },
  },
  {
    key: 'food',
    aliases: ['food', 'meal', 'dish', 'cuisine'],
    translations: {
      de: { word: 'Essen', example: 'Das Essen hat allen sehr gut geschmeckt.' },
      en: { word: 'food', example: 'Everyone really enjoyed the food.' },
      ru: { word: 'еда', example: 'Еда всем очень понравилась.' },
    },
  },
  {
    key: 'cake',
    aliases: ['cake', 'birthday cake', 'dessert'],
    translations: {
      de: { word: 'Kuchen', example: 'Zum Geburtstag gab es einen riesigen Kuchen.' },
      en: { word: 'cake', example: 'There was a huge cake for the birthday.' },
      ru: { word: 'торт', example: 'На день рождения был огромный торт.' },
    },
  },
  {
    key: 'bread',
    aliases: ['bread', 'bun', 'baguette'],
    translations: {
      de: { word: 'Brot', example: 'Das Brot schmeckt noch warm am besten.' },
      en: { word: 'bread', example: 'The bread tastes best while still warm.' },
      ru: { word: 'хлеб', example: 'Хлеб вкуснее всего тёплым.' },
    },
  },
  {
    key: 'coffee',
    aliases: ['coffee', 'espresso', 'cappuccino', 'latte'],
    translations: {
      de: { word: 'Kaffee', example: 'Am Morgen trinkt er immer eine Tasse Kaffee.' },
      en: { word: 'coffee', example: 'He always drinks a cup of coffee in the morning.' },
      ru: { word: 'кофе', example: 'Утром он всегда пьёт чашку кофе.' },
    },
  },
  {
    key: 'wine',
    aliases: ['wine', 'wine glass'],
    translations: {
      de: { word: 'Wein', example: 'Zum Essen gab es ein Glas Wein.' },
      en: { word: 'wine', example: 'There was a glass of wine with the meal.' },
      ru: { word: 'вино', example: 'К еде подали бокал вина.' },
    },
  },
  {
    key: 'fruit',
    aliases: ['fruit', 'fruits'],
    translations: {
      de: { word: 'Obst', example: 'Frisches Obst gehört jeden Morgen zum Frühstück.' },
      en: { word: 'fruit', example: 'Fresh fruit is part of breakfast every morning.' },
      ru: { word: 'фрукты', example: 'Свежие фрукты есть на завтраке каждое утро.' },
    },
  },
  {
    key: 'apple',
    aliases: ['apple'],
    translations: {
      de: { word: 'Apfel', example: 'Sie isst jeden Tag einen Apfel.' },
      en: { word: 'apple', example: 'She eats an apple every day.' },
      ru: { word: 'яблоко', example: 'Она ест яблоко каждый день.' },
    },
  },
  {
    key: 'pizza',
    aliases: ['pizza'],
    translations: {
      de: { word: 'Pizza', example: 'Freitags bestellen wir meistens Pizza.' },
      en: { word: 'pizza', example: 'We usually order pizza on Fridays.' },
      ru: { word: 'пицца', example: 'По пятницам мы обычно заказываем пиццу.' },
    },
  },
  {
    key: 'ice_cream',
    aliases: ['ice cream', 'gelato'],
    translations: {
      de: { word: 'Eis', example: 'Im Sommer essen wir fast jeden Tag Eis.' },
      en: { word: 'ice cream', example: 'In summer we eat ice cream almost every day.' },
      ru: { word: 'мороженое', example: 'Летом мы едим мороженое почти каждый день.' },
    },
  },
  {
    key: 'table',
    aliases: ['table', 'desk', 'dining table'],
    translations: {
      de: { word: 'Tisch', example: 'Das Essen steht schon auf dem Tisch.' },
      en: { word: 'table', example: 'The food is already on the table.' },
      ru: { word: 'стол', example: 'Еда уже на столе.' },
    },
  },
  {
    key: 'chair',
    aliases: ['chair', 'seat', 'armchair'],
    translations: {
      de: { word: 'Stuhl', example: 'Der Stuhl steht direkt am Fenster.' },
      en: { word: 'chair', example: 'The chair stands right by the window.' },
      ru: { word: 'стул', example: 'Стул стоит прямо у окна.' },
    },
  },
  {
    key: 'bed',
    aliases: ['bed', 'mattress'],
    translations: {
      de: { word: 'Bett', example: 'Am Wochenende bleiben wir lange im Bett.' },
      en: { word: 'bed', example: 'On weekends we stay in bed for a long time.' },
      ru: { word: 'кровать', example: 'По выходным мы долго остаёмся в кровати.' },
    },
  },
  {
    key: 'window',
    aliases: ['window'],
    translations: {
      de: { word: 'Fenster', example: 'Durch das Fenster sieht man den ganzen Garten.' },
      en: { word: 'window', example: 'You can see the whole garden through the window.' },
      ru: { word: 'окно', example: 'Через окно виден весь сад.' },
    },
  },
  {
    key: 'door',
    aliases: ['door', 'gate'],
    translations: {
      de: { word: 'Tür', example: 'Bitte mach die Tür leise zu.' },
      en: { word: 'door', example: 'Please close the door quietly.' },
      ru: { word: 'дверь', example: 'Пожалуйста, закрой дверь тихо.' },
    },
  },
  {
    key: 'book',
    aliases: ['book', 'notebook', 'novel'],
    translations: {
      de: { word: 'Buch', example: 'Sie liest gerade ein spannendes Buch.' },
      en: { word: 'book', example: 'She is currently reading an exciting book.' },
      ru: { word: 'книга', example: 'Она сейчас читает увлекательную книгу.' },
    },
  },
  {
    key: 'phone',
    aliases: ['phone', 'mobile phone', 'cell phone', 'smartphone'],
    translations: {
      de: { word: 'Handy', example: 'Sein Handy liegt noch auf dem Tisch.' },
      en: { word: 'phone', example: 'His phone is still on the table.' },
      ru: { word: 'телефон', example: 'Его телефон всё ещё на столе.' },
    },
  },
  {
    key: 'camera',
    aliases: ['camera'],
    translations: {
      de: { word: 'Kamera', example: 'Mit dieser Kamera macht er die besten Fotos.' },
      en: { word: 'camera', example: 'He takes the best photos with this camera.' },
      ru: { word: 'камера', example: 'Этой камерой он делает лучшие фотографии.' },
    },
  },
  {
    key: 'clock',
    aliases: ['clock', 'watch'],
    translations: {
      de: { word: 'Uhr', example: 'Die Uhr an der Wand geht fünf Minuten vor.' },
      en: { word: 'clock', example: 'The clock on the wall is five minutes fast.' },
      ru: { word: 'часы', example: 'Часы на стене спешат на пять минут.' },
    },
  },
  {
    key: 'glasses',
    aliases: ['glasses', 'sunglasses', 'eyewear'],
    translations: {
      de: { word: 'Brille', example: 'Ohne seine Brille kann er kaum lesen.' },
      en: { word: 'glasses', example: 'He can barely read without his glasses.' },
      ru: { word: 'очки', example: 'Без очков он почти не может читать.' },
    },
  },
  {
    key: 'hat',
    aliases: ['hat', 'cap'],
    translations: {
      de: { word: 'Hut', example: 'Sie trägt bei Sonne immer einen Hut.' },
      en: { word: 'hat', example: 'She always wears a hat in the sun.' },
      ru: { word: 'шляпа', example: 'В солнечную погоду она всегда носит шляпу.' },
    },
  },
  {
    key: 'shoes',
    aliases: ['shoe', 'shoes', 'sneaker', 'boots', 'footwear'],
    translations: {
      de: { word: 'Schuhe', example: 'Seine neuen Schuhe sind noch etwas eng.' },
      en: { word: 'shoes', example: 'His new shoes are still a bit tight.' },
      ru: { word: 'обувь', example: 'Его новая обувь пока немного жмёт.' },
    },
  },
  {
    key: 'bag',
    aliases: ['bag', 'handbag', 'backpack', 'suitcase'],
    translations: {
      de: { word: 'Tasche', example: 'In ihrer Tasche ist immer alles Wichtige dabei.' },
      en: { word: 'bag', example: 'Everything important is always in her bag.' },
      ru: { word: 'сумка', example: 'В её сумке всегда есть всё самое важное.' },
    },
  },
  {
    key: 'ball',
    aliases: ['ball', 'soccer ball', 'football', 'basketball'],
    translations: {
      de: { word: 'Ball', example: 'Die Kinder spielen mit einem bunten Ball.' },
      en: { word: 'ball', example: 'The children are playing with a colorful ball.' },
      ru: { word: 'мяч', example: 'Дети играют с ярким мячом.' },
    },
  },
  {
    key: 'guitar',
    aliases: ['guitar'],
    translations: {
      de: { word: 'Gitarre', example: 'Er übt jeden Abend eine Stunde Gitarre.' },
      en: { word: 'guitar', example: 'He practices guitar for an hour every evening.' },
      ru: { word: 'гитара', example: 'Каждый вечер он час занимается на гитаре.' },
    },
  },
  {
    key: 'candle',
    aliases: ['candle'],
    translations: {
      de: { word: 'Kerze', example: 'Auf dem Kuchen brannten zehn Kerzen.' },
      en: { word: 'candle', example: 'Ten candles were burning on the cake.' },
      ru: { word: 'свеча', example: 'На торте горело десять свечей.' },
    },
  },
  {
    key: 'flag',
    aliases: ['flag'],
    translations: {
      de: { word: 'Flagge', example: 'Die Flagge weht stolz im Wind.' },
      en: { word: 'flag', example: 'The flag waves proudly in the wind.' },
      ru: { word: 'флаг', example: 'Флаг гордо развевается на ветру.' },
    },
  },
  {
    key: 'smile',
    aliases: ['smile', 'happiness', 'joy'],
    translations: {
      de: { word: 'Lächeln', example: 'Ihr Lächeln steckt alle sofort an.' },
      en: { word: 'smile', example: 'Her smile is instantly contagious.' },
      ru: { word: 'улыбка', example: 'Её улыбка сразу заражает всех.' },
    },
  },
];

function normalize(text: string): string {
  return text.toLowerCase().trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/[^a-zа-яё]+/i)
    .filter(Boolean);
}

// Ordnet ein rohes Bilderkennungs-Label (z. B. "Golden Retriever" von Apple
// Vision oder "Dog" von ML Kit) einem Vokabel-Eintrag zu - oder gibt null
// zurück, wenn das Label zu keinem der gelisteten Alltagsgegenstände passt.
// Einwortige Aliase (die meisten) werden nur bei exakter Wort-Übereinstimmung
// erkannt, um Fehltreffer wie "cartoon" -> "car" zu vermeiden; mehrteilige
// Aliase (z. B. "ice cream") dürfen als zusammenhängende Wortfolge vorkommen.
export function matchVocabEntry(rawIdentifier: string): VocabEntry | null {
  const tokens = tokenize(rawIdentifier);
  if (tokens.length === 0) return null;
  const normalizedIdentifier = normalize(rawIdentifier);

  for (const entry of VOCAB_ENTRIES) {
    const isMatch = entry.aliases.some((alias) => {
      const aliasTokens = tokenize(alias);
      if (aliasTokens.length <= 1) {
        return tokens.includes(aliasTokens[0]);
      }
      return normalizedIdentifier.includes(normalize(alias));
    });
    if (isMatch) return entry;
  }
  return null;
}
