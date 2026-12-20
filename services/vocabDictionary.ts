// Festes, mit der App ausgeliefertes Vokabel-Wörterbuch für das
// Vokabel-Lernspiel: keine Übersetzungs-API, keine laufenden Kosten, keine
// Internetverbindung nötig.
//
// Jeder Eintrag ist entweder:
// - kind: 'thing' - ein klar abgegrenzter Gegenstand, den das echte
//   Objekterkennungsmodell (siehe modules/image-classifier, detectObjects -
//   Apples YOLOv3Tiny auf iOS, TensorFlows COCO-SSD-MobileNetV1 auf
//   Android) mit einer tatsächlichen Begrenzung erkennen kann. Die meisten
//   thing-Einträge und ihre Aliase entsprechen bewusst genau den 80
//   COCO-Klassen dieser beiden Modelle (auf Englisch teils leicht
//   unterschiedlich benannt, z. B. "aeroplane" bei Apple vs. "airplane" bei
//   TensorFlow - deshalb stehen bei Abweichungen beide Schreibweisen als
//   Alias).
// - kind: 'scene' - ein großer Szenenbestandteil ohne harte Kontur (Himmel,
//   Meer, Wald, ...) oder ein Alltagsbegriff, den kein Objekterkennungsmodell
//   kennt. Kommt nur über die Gesamtbild-Klassifikation (wie classifyImage)
//   herein und bekommt bewusst keine Position zugeordnet.
import { VocabEntry } from '../types/vocab';

export const VOCAB_ENTRIES: VocabEntry[] = [
  {
    key: 'person',
    kind: 'thing',
    aliases: ['person', 'human', 'human face', 'face', 'man', 'woman', 'portrait', 'people'],
    translations: {
      de: { word: 'Person', example: 'Die Person lächelt in die Kamera.' },
      en: { word: 'person', example: 'The person is smiling at the camera.' },
      ru: { word: 'человек', example: 'Человек улыбается в камеру.' },
    },
  },
  {
    key: 'child',
    kind: 'scene',
    aliases: ['child', 'kid', 'children', 'boy', 'girl', 'toddler'],
    translations: {
      de: { word: 'Kind', example: 'Das Kind spielt im Garten.' },
      en: { word: 'child', example: 'The child is playing in the garden.' },
      ru: { word: 'ребёнок', example: 'Ребёнок играет в саду.' },
    },
  },
  {
    key: 'baby',
    kind: 'scene',
    aliases: ['baby', 'infant'],
    translations: {
      de: { word: 'Baby', example: 'Das Baby schläft friedlich.' },
      en: { word: 'baby', example: 'The baby is sleeping peacefully.' },
      ru: { word: 'младенец', example: 'Младенец мирно спит.' },
    },
  },
  {
    key: 'dog',
    kind: 'thing',
    aliases: ['dog', 'puppy', 'golden retriever', 'labrador', 'poodle', 'terrier', 'canine'],
    translations: {
      de: { word: 'Hund', example: 'Der Hund rennt über die Wiese.' },
      en: { word: 'dog', example: 'The dog is running across the field.' },
      ru: { word: 'собака', example: 'Собака бежит по полю.' },
    },
  },
  {
    key: 'cat',
    kind: 'thing',
    aliases: ['cat', 'kitten', 'feline'],
    translations: {
      de: { word: 'Katze', example: 'Die Katze schläft auf dem Sofa.' },
      en: { word: 'cat', example: 'The cat is sleeping on the couch.' },
      ru: { word: 'кошка', example: 'Кошка спит на диване.' },
    },
  },
  {
    key: 'bird',
    kind: 'thing',
    aliases: ['bird', 'sparrow', 'pigeon', 'seagull', 'parrot'],
    translations: {
      de: { word: 'Vogel', example: 'Der Vogel sitzt auf dem Ast.' },
      en: { word: 'bird', example: 'The bird is sitting on the branch.' },
      ru: { word: 'птица', example: 'Птица сидит на ветке.' },
    },
  },
  {
    key: 'horse',
    kind: 'thing',
    aliases: ['horse', 'pony', 'stallion'],
    translations: {
      de: { word: 'Pferd', example: 'Das Pferd steht auf der Weide.' },
      en: { word: 'horse', example: 'The horse is standing in the pasture.' },
      ru: { word: 'лошадь', example: 'Лошадь стоит на пастбище.' },
    },
  },
  {
    key: 'fish',
    kind: 'scene',
    aliases: ['fish', 'goldfish'],
    translations: {
      de: { word: 'Fisch', example: 'Der Fisch schwimmt im klaren Wasser.' },
      en: { word: 'fish', example: 'The fish is swimming in the clear water.' },
      ru: { word: 'рыба', example: 'Рыба плавает в чистой воде.' },
    },
  },
  {
    key: 'flower',
    kind: 'scene',
    aliases: ['flower', 'rose', 'tulip', 'daisy', 'sunflower', 'blossom', 'petal'],
    translations: {
      de: { word: 'Blume', example: 'Die Blume blüht im Frühling.' },
      en: { word: 'flower', example: 'The flower blooms in spring.' },
      ru: { word: 'цветок', example: 'Цветок цветёт весной.' },
    },
  },
  {
    key: 'tree',
    kind: 'scene',
    aliases: ['tree', 'oak', 'pine', 'palm tree', 'plant', 'vegetation', 'shrub', 'bush'],
    translations: {
      de: { word: 'Baum', example: 'Der Baum spendet angenehmen Schatten.' },
      en: { word: 'tree', example: 'The tree provides pleasant shade.' },
      ru: { word: 'дерево', example: 'Дерево даёт приятную тень.' },
    },
  },
  {
    key: 'grass',
    kind: 'scene',
    aliases: ['grass', 'lawn', 'meadow'],
    translations: {
      de: { word: 'Gras', example: 'Das Gras ist nach dem Regen noch nass.' },
      en: { word: 'grass', example: 'The grass is still wet after the rain.' },
      ru: { word: 'трава', example: 'Трава ещё мокрая после дождя.' },
    },
  },
  {
    key: 'forest',
    kind: 'scene',
    aliases: ['forest', 'woods', 'woodland', 'jungle'],
    translations: {
      de: { word: 'Wald', example: 'Wir sind lange durch den Wald gewandert.' },
      en: { word: 'forest', example: 'We hiked through the forest for a long time.' },
      ru: { word: 'лес', example: 'Мы долго гуляли по лесу.' },
    },
  },
  {
    key: 'mountain',
    kind: 'scene',
    aliases: ['mountain', 'hill', 'peak', 'mountain range', 'alps'],
    translations: {
      de: { word: 'Berg', example: 'Der Berg ist mit Schnee bedeckt.' },
      en: { word: 'mountain', example: 'The mountain is covered with snow.' },
      ru: { word: 'гора', example: 'Гора покрыта снегом.' },
    },
  },
  {
    key: 'beach',
    kind: 'scene',
    aliases: ['beach', 'shore', 'seaside', 'sand'],
    translations: {
      de: { word: 'Strand', example: 'Wir haben den ganzen Tag am Strand verbracht.' },
      en: { word: 'beach', example: 'We spent the whole day at the beach.' },
      ru: { word: 'пляж', example: 'Мы провели весь день на пляже.' },
    },
  },
  {
    key: 'sea',
    kind: 'scene',
    aliases: ['sea', 'ocean', 'wave', 'surf', 'water', 'water body'],
    translations: {
      de: { word: 'Meer', example: 'Das Meer war an diesem Tag ganz ruhig.' },
      en: { word: 'sea', example: 'The sea was very calm that day.' },
      ru: { word: 'море', example: 'Море было очень спокойным в тот день.' },
    },
  },
  {
    key: 'lake',
    kind: 'scene',
    aliases: ['lake', 'pond'],
    translations: {
      de: { word: 'See', example: 'Der See liegt ruhig zwischen den Bergen.' },
      en: { word: 'lake', example: 'The lake lies peacefully between the mountains.' },
      ru: { word: 'озеро', example: 'Озеро спокойно лежит между горами.' },
    },
  },
  {
    key: 'river',
    kind: 'scene',
    aliases: ['river', 'stream', 'creek'],
    translations: {
      de: { word: 'Fluss', example: 'Der Fluss fließt durch die ganze Stadt.' },
      en: { word: 'river', example: 'The river flows through the whole city.' },
      ru: { word: 'река', example: 'Река протекает через весь город.' },
    },
  },
  {
    key: 'sky',
    kind: 'scene',
    aliases: ['sky', 'skyline'],
    translations: {
      de: { word: 'Himmel', example: 'Der Himmel war heute wolkenlos blau.' },
      en: { word: 'sky', example: 'The sky was cloudless and blue today.' },
      ru: { word: 'небо', example: 'Небо сегодня было безоблачно голубым.' },
    },
  },
  {
    key: 'cloud',
    kind: 'scene',
    aliases: ['cloud', 'clouds', 'cloudy'],
    translations: {
      de: { word: 'Wolke', example: 'Eine einzelne Wolke zog über den Himmel.' },
      en: { word: 'cloud', example: 'A single cloud drifted across the sky.' },
      ru: { word: 'облако', example: 'Одно облако проплыло по небу.' },
    },
  },
  {
    key: 'sun',
    kind: 'scene',
    aliases: ['sun', 'sunset', 'sunrise', 'sunlight'],
    translations: {
      de: { word: 'Sonne', example: 'Die Sonne ging langsam am Horizont unter.' },
      en: { word: 'sun', example: 'The sun slowly set on the horizon.' },
      ru: { word: 'солнце', example: 'Солнце медленно садилось за горизонт.' },
    },
  },
  {
    key: 'snow',
    kind: 'scene',
    aliases: ['snow', 'snowy', 'snowfall'],
    translations: {
      de: { word: 'Schnee', example: 'Über Nacht lag frischer Schnee auf den Dächern.' },
      en: { word: 'snow', example: 'Fresh snow covered the roofs overnight.' },
      ru: { word: 'снег', example: 'За ночь крыши покрылись свежим снегом.' },
    },
  },
  {
    key: 'house',
    kind: 'scene',
    aliases: ['house', 'home', 'cottage', 'cabin'],
    translations: {
      de: { word: 'Haus', example: 'Das Haus hat einen großen Garten.' },
      en: { word: 'house', example: 'The house has a large garden.' },
      ru: { word: 'дом', example: 'У дома большой сад.' },
    },
  },
  {
    key: 'building',
    kind: 'scene',
    aliases: ['building', 'skyscraper', 'architecture', 'tower', 'office building'],
    translations: {
      de: { word: 'Gebäude', example: 'Das Gebäude ist über hundert Jahre alt.' },
      en: { word: 'building', example: 'The building is over a hundred years old.' },
      ru: { word: 'здание', example: 'Этому зданию больше ста лет.' },
    },
  },
  {
    key: 'bridge',
    kind: 'scene',
    aliases: ['bridge'],
    translations: {
      de: { word: 'Brücke', example: 'Die Brücke führt über den Fluss.' },
      en: { word: 'bridge', example: 'The bridge leads across the river.' },
      ru: { word: 'мост', example: 'Мост ведёт через реку.' },
    },
  },
  {
    key: 'road',
    kind: 'scene',
    aliases: ['road', 'street', 'highway', 'trail', 'path', 'pathway', 'dirt road', 'hiking trail'],
    translations: {
      de: { word: 'Straße', example: 'Die Straße war an diesem Morgen fast leer.' },
      en: { word: 'road', example: 'The road was almost empty that morning.' },
      ru: { word: 'дорога', example: 'Дорога тем утром была почти пустой.' },
    },
  },
  {
    key: 'car',
    kind: 'thing',
    aliases: ['car', 'vehicle', 'automobile', 'sedan', 'suv'],
    translations: {
      de: { word: 'Auto', example: 'Das Auto steht vor dem Haus geparkt.' },
      en: { word: 'car', example: 'The car is parked in front of the house.' },
      ru: { word: 'машина', example: 'Машина припаркована перед домом.' },
    },
  },
  {
    key: 'bicycle',
    kind: 'thing',
    aliases: ['bicycle', 'bike', 'cycling'],
    translations: {
      de: { word: 'Fahrrad', example: 'Sie fährt jeden Tag mit dem Fahrrad zur Arbeit.' },
      en: { word: 'bicycle', example: 'She rides her bicycle to work every day.' },
      ru: { word: 'велосипед', example: 'Она каждый день ездит на велосипеде на работу.' },
    },
  },
  {
    key: 'boat',
    kind: 'thing',
    aliases: ['boat', 'ship', 'sailboat', 'yacht', 'canoe', 'harbor', 'harbour', 'marina', 'dock', 'pier'],
    translations: {
      de: { word: 'Boot', example: 'Das Boot schaukelte sanft auf den Wellen.' },
      en: { word: 'boat', example: 'The boat rocked gently on the waves.' },
      ru: { word: 'лодка', example: 'Лодка тихо покачивалась на волнах.' },
    },
  },
  {
    key: 'airplane',
    kind: 'thing',
    aliases: ['airplane', 'aeroplane', 'plane', 'aircraft', 'jet'],
    translations: {
      de: { word: 'Flugzeug', example: 'Das Flugzeug startete pünktlich um acht Uhr.' },
      en: { word: 'airplane', example: 'The airplane took off at eight o\u2019clock sharp.' },
      ru: { word: 'самолёт', example: 'Самолёт вылетел ровно в восемь часов.' },
    },
  },
  {
    key: 'train',
    kind: 'thing',
    aliases: ['train', 'railway', 'locomotive'],
    translations: {
      de: { word: 'Zug', example: 'Der Zug fährt alle zwanzig Minuten ab.' },
      en: { word: 'train', example: 'The train departs every twenty minutes.' },
      ru: { word: 'поезд', example: 'Поезд отправляется каждые двадцать минут.' },
    },
  },
  {
    key: 'food',
    kind: 'scene',
    aliases: ['food', 'meal', 'dish', 'cuisine'],
    translations: {
      de: { word: 'Essen', example: 'Das Essen hat allen sehr gut geschmeckt.' },
      en: { word: 'food', example: 'Everyone really enjoyed the food.' },
      ru: { word: 'еда', example: 'Еда всем очень понравилась.' },
    },
  },
  {
    key: 'cake',
    kind: 'thing',
    aliases: ['cake', 'birthday cake', 'dessert'],
    translations: {
      de: { word: 'Kuchen', example: 'Zum Geburtstag gab es einen riesigen Kuchen.' },
      en: { word: 'cake', example: 'There was a huge cake for the birthday.' },
      ru: { word: 'торт', example: 'На день рождения был огромный торт.' },
    },
  },
  {
    key: 'bread',
    kind: 'scene',
    aliases: ['bread', 'bun', 'baguette'],
    translations: {
      de: { word: 'Brot', example: 'Das Brot schmeckt noch warm am besten.' },
      en: { word: 'bread', example: 'The bread tastes best while still warm.' },
      ru: { word: 'хлеб', example: 'Хлеб вкуснее всего тёплым.' },
    },
  },
  {
    key: 'coffee',
    kind: 'scene',
    aliases: ['coffee', 'espresso', 'cappuccino', 'latte'],
    translations: {
      de: { word: 'Kaffee', example: 'Am Morgen trinkt er immer eine Tasse Kaffee.' },
      en: { word: 'coffee', example: 'He always drinks a cup of coffee in the morning.' },
      ru: { word: 'кофе', example: 'Утром он всегда пьёт чашку кофе.' },
    },
  },
  {
    key: 'wine',
    kind: 'scene',
    aliases: ['wine'],
    translations: {
      de: { word: 'Wein', example: 'Zum Essen gab es ein Glas Wein.' },
      en: { word: 'wine', example: 'There was a glass of wine with the meal.' },
      ru: { word: 'вино', example: 'К еде подали бокал вина.' },
    },
  },
  {
    key: 'fruit',
    kind: 'scene',
    aliases: ['fruit', 'fruits'],
    translations: {
      de: { word: 'Obst', example: 'Frisches Obst gehört jeden Morgen zum Frühstück.' },
      en: { word: 'fruit', example: 'Fresh fruit is part of breakfast every morning.' },
      ru: { word: 'фрукты', example: 'Свежие фрукты есть на завтраке каждое утро.' },
    },
  },
  {
    key: 'apple',
    kind: 'thing',
    aliases: ['apple'],
    translations: {
      de: { word: 'Apfel', example: 'Sie isst jeden Tag einen Apfel.' },
      en: { word: 'apple', example: 'She eats an apple every day.' },
      ru: { word: 'яблоко', example: 'Она ест яблоко каждый день.' },
    },
  },
  {
    key: 'pizza',
    kind: 'thing',
    aliases: ['pizza'],
    translations: {
      de: { word: 'Pizza', example: 'Freitags bestellen wir meistens Pizza.' },
      en: { word: 'pizza', example: 'We usually order pizza on Fridays.' },
      ru: { word: 'пицца', example: 'По пятницам мы обычно заказываем пиццу.' },
    },
  },
  {
    key: 'ice_cream',
    kind: 'scene',
    aliases: ['ice cream', 'gelato'],
    translations: {
      de: { word: 'Eis', example: 'Im Sommer essen wir fast jeden Tag Eis.' },
      en: { word: 'ice cream', example: 'In summer we eat ice cream almost every day.' },
      ru: { word: 'мороженое', example: 'Летом мы едим мороженое почти каждый день.' },
    },
  },
  {
    key: 'table',
    kind: 'thing',
    aliases: ['table', 'desk', 'dining table', 'diningtable'],
    translations: {
      de: { word: 'Tisch', example: 'Das Essen steht schon auf dem Tisch.' },
      en: { word: 'table', example: 'The food is already on the table.' },
      ru: { word: 'стол', example: 'Еда уже на столе.' },
    },
  },
  {
    key: 'chair',
    kind: 'thing',
    aliases: ['chair', 'seat', 'armchair'],
    translations: {
      de: { word: 'Stuhl', example: 'Der Stuhl steht direkt am Fenster.' },
      en: { word: 'chair', example: 'The chair stands right by the window.' },
      ru: { word: 'стул', example: 'Стул стоит прямо у окна.' },
    },
  },
  {
    key: 'bed',
    kind: 'thing',
    aliases: ['bed', 'mattress'],
    translations: {
      de: { word: 'Bett', example: 'Am Wochenende bleiben wir lange im Bett.' },
      en: { word: 'bed', example: 'On weekends we stay in bed for a long time.' },
      ru: { word: 'кровать', example: 'По выходным мы долго остаёмся в кровати.' },
    },
  },
  {
    key: 'window',
    kind: 'scene',
    aliases: ['window'],
    translations: {
      de: { word: 'Fenster', example: 'Durch das Fenster sieht man den ganzen Garten.' },
      en: { word: 'window', example: 'You can see the whole garden through the window.' },
      ru: { word: 'окно', example: 'Через окно виден весь сад.' },
    },
  },
  {
    key: 'door',
    kind: 'scene',
    aliases: ['door', 'gate'],
    translations: {
      de: { word: 'Tür', example: 'Bitte mach die Tür leise zu.' },
      en: { word: 'door', example: 'Please close the door quietly.' },
      ru: { word: 'дверь', example: 'Пожалуйста, закрой дверь тихо.' },
    },
  },
  {
    key: 'book',
    kind: 'thing',
    aliases: ['book', 'notebook', 'novel'],
    translations: {
      de: { word: 'Buch', example: 'Sie liest gerade ein spannendes Buch.' },
      en: { word: 'book', example: 'She is currently reading an exciting book.' },
      ru: { word: 'книга', example: 'Она сейчас читает увлекательную книгу.' },
    },
  },
  {
    key: 'phone',
    kind: 'thing',
    aliases: ['phone', 'mobile phone', 'cell phone', 'smartphone'],
    translations: {
      de: { word: 'Handy', example: 'Sein Handy liegt noch auf dem Tisch.' },
      en: { word: 'phone', example: 'His phone is still on the table.' },
      ru: { word: 'телефон', example: 'Его телефон всё ещё на столе.' },
    },
  },
  {
    key: 'camera',
    kind: 'scene',
    aliases: ['camera'],
    translations: {
      de: { word: 'Kamera', example: 'Mit dieser Kamera macht er die besten Fotos.' },
      en: { word: 'camera', example: 'He takes the best photos with this camera.' },
      ru: { word: 'камера', example: 'Этой камерой он делает лучшие фотографии.' },
    },
  },
  {
    key: 'clock',
    kind: 'thing',
    aliases: ['clock', 'watch'],
    translations: {
      de: { word: 'Uhr', example: 'Die Uhr an der Wand geht fünf Minuten vor.' },
      en: { word: 'clock', example: 'The clock on the wall is five minutes fast.' },
      ru: { word: 'часы', example: 'Часы на стене спешат на пять минут.' },
    },
  },
  {
    key: 'glasses',
    kind: 'scene',
    aliases: ['glasses', 'sunglasses', 'eyewear'],
    translations: {
      de: { word: 'Brille', example: 'Ohne seine Brille kann er kaum lesen.' },
      en: { word: 'glasses', example: 'He can barely read without his glasses.' },
      ru: { word: 'очки', example: 'Без очков он почти не может читать.' },
    },
  },
  {
    key: 'hat',
    kind: 'scene',
    aliases: ['hat', 'cap'],
    translations: {
      de: { word: 'Hut', example: 'Sie trägt bei Sonne immer einen Hut.' },
      en: { word: 'hat', example: 'She always wears a hat in the sun.' },
      ru: { word: 'шляпа', example: 'В солнечную погоду она всегда носит шляпу.' },
    },
  },
  {
    key: 'shoes',
    kind: 'scene',
    aliases: ['shoe', 'shoes', 'sneaker', 'boots', 'footwear'],
    translations: {
      de: { word: 'Schuhe', example: 'Seine neuen Schuhe sind noch etwas eng.' },
      en: { word: 'shoes', example: 'His new shoes are still a bit tight.' },
      ru: { word: 'обувь', example: 'Его новая обувь пока немного жмёт.' },
    },
  },
  {
    key: 'bag',
    kind: 'thing',
    aliases: ['bag', 'handbag', 'backpack', 'suitcase'],
    translations: {
      de: { word: 'Tasche', example: 'In ihrer Tasche ist immer alles Wichtige dabei.' },
      en: { word: 'bag', example: 'Everything important is always in her bag.' },
      ru: { word: 'сумка', example: 'В её сумке всегда есть всё самое важное.' },
    },
  },
  {
    key: 'ball',
    kind: 'thing',
    aliases: ['ball', 'soccer ball', 'football', 'basketball', 'sports ball'],
    translations: {
      de: { word: 'Ball', example: 'Die Kinder spielen mit einem bunten Ball.' },
      en: { word: 'ball', example: 'The children are playing with a colorful ball.' },
      ru: { word: 'мяч', example: 'Дети играют с ярким мячом.' },
    },
  },
  {
    key: 'guitar',
    kind: 'scene',
    aliases: ['guitar'],
    translations: {
      de: { word: 'Gitarre', example: 'Er übt jeden Abend eine Stunde Gitarre.' },
      en: { word: 'guitar', example: 'He practices guitar for an hour every evening.' },
      ru: { word: 'гитара', example: 'Каждый вечер он час занимается на гитаре.' },
    },
  },
  {
    key: 'candle',
    kind: 'scene',
    aliases: ['candle'],
    translations: {
      de: { word: 'Kerze', example: 'Auf dem Kuchen brannten zehn Kerzen.' },
      en: { word: 'candle', example: 'Ten candles were burning on the cake.' },
      ru: { word: 'свеча', example: 'На торте горело десять свечей.' },
    },
  },
  {
    key: 'flag',
    kind: 'scene',
    aliases: ['flag'],
    translations: {
      de: { word: 'Flagge', example: 'Die Flagge weht stolz im Wind.' },
      en: { word: 'flag', example: 'The flag waves proudly in the wind.' },
      ru: { word: 'флаг', example: 'Флаг гордо развевается на ветру.' },
    },
  },
  {
    key: 'smile',
    kind: 'scene',
    aliases: ['smile', 'happiness', 'joy'],
    translations: {
      de: { word: 'Lächeln', example: 'Ihr Lächeln steckt alle sofort an.' },
      en: { word: 'smile', example: 'Her smile is instantly contagious.' },
      ru: { word: 'улыбка', example: 'Её улыбка сразу заражает всех.' },
    },
  },

  // --- Zusätzliche COCO-"thing"-Kategorien (echtes Erkennungsmodell) ---
  {
    key: 'motorcycle',
    kind: 'thing',
    aliases: ['motorcycle', 'motorbike'],
    translations: {
      de: { word: 'Motorrad', example: 'Das Motorrad steht vor der Garage.' },
      en: { word: 'motorcycle', example: 'The motorcycle is parked in front of the garage.' },
      ru: { word: 'мотоцикл', example: 'Мотоцикл стоит перед гаражом.' },
    },
  },
  {
    key: 'bus',
    kind: 'thing',
    aliases: ['bus'],
    translations: {
      de: { word: 'Bus', example: 'Der Bus kommt alle zehn Minuten.' },
      en: { word: 'bus', example: 'The bus comes every ten minutes.' },
      ru: { word: 'автобус', example: 'Автобус приезжает каждые десять минут.' },
    },
  },
  {
    key: 'truck',
    kind: 'thing',
    aliases: ['truck'],
    translations: {
      de: { word: 'Lastwagen', example: 'Der Lastwagen liefert die Ware pünktlich.' },
      en: { word: 'truck', example: 'The truck delivers the goods on time.' },
      ru: { word: 'грузовик', example: 'Грузовик доставляет товар вовремя.' },
    },
  },
  {
    key: 'traffic_light',
    kind: 'thing',
    aliases: ['traffic light'],
    translations: {
      de: { word: 'Ampel', example: 'Die Ampel springt gerade auf Grün.' },
      en: { word: 'traffic light', example: 'The traffic light just turned green.' },
      ru: { word: 'светофор', example: 'Светофор только что переключился на зелёный.' },
    },
  },
  {
    key: 'fire_hydrant',
    kind: 'thing',
    aliases: ['fire hydrant'],
    translations: {
      de: { word: 'Hydrant', example: 'Der Hydrant steht direkt am Straßenrand.' },
      en: { word: 'fire hydrant', example: 'The fire hydrant stands right at the roadside.' },
      ru: { word: 'пожарный гидрант', example: 'Пожарный гидрант стоит прямо у обочины.' },
    },
  },
  {
    key: 'stop_sign',
    kind: 'thing',
    aliases: ['stop sign'],
    translations: {
      de: { word: 'Stoppschild', example: 'An der Kreuzung steht ein Stoppschild.' },
      en: { word: 'stop sign', example: 'There is a stop sign at the intersection.' },
      ru: { word: 'знак стоп', example: 'На перекрёстке стоит знак стоп.' },
    },
  },
  {
    key: 'parking_meter',
    kind: 'thing',
    aliases: ['parking meter'],
    translations: {
      de: { word: 'Parkuhr', example: 'Sie wirft eine Münze in die Parkuhr.' },
      en: { word: 'parking meter', example: 'She puts a coin into the parking meter.' },
      ru: { word: 'парковочный автомат', example: 'Она бросает монету в парковочный автомат.' },
    },
  },
  {
    key: 'bench',
    kind: 'thing',
    aliases: ['bench'],
    translations: {
      de: { word: 'Bank', example: 'Sie setzen sich auf die Bank im Park.' },
      en: { word: 'bench', example: 'They sit down on the bench in the park.' },
      ru: { word: 'скамейка', example: 'Они садятся на скамейку в парке.' },
    },
  },
  {
    key: 'sheep',
    kind: 'thing',
    aliases: ['sheep'],
    translations: {
      de: { word: 'Schaf', example: 'Das Schaf grast auf der grünen Weide.' },
      en: { word: 'sheep', example: 'The sheep grazes on the green pasture.' },
      ru: { word: 'овца', example: 'Овца пасётся на зелёном пастбище.' },
    },
  },
  {
    key: 'cow',
    kind: 'thing',
    aliases: ['cow'],
    translations: {
      de: { word: 'Kuh', example: 'Die Kuh steht gemütlich auf der Weide.' },
      en: { word: 'cow', example: 'The cow stands calmly in the pasture.' },
      ru: { word: 'корова', example: 'Корова спокойно стоит на пастбище.' },
    },
  },
  {
    key: 'elephant',
    kind: 'thing',
    aliases: ['elephant'],
    translations: {
      de: { word: 'Elefant', example: 'Der Elefant badet im Fluss.' },
      en: { word: 'elephant', example: 'The elephant bathes in the river.' },
      ru: { word: 'слон', example: 'Слон купается в реке.' },
    },
  },
  {
    key: 'teddy_bear',
    kind: 'thing',
    aliases: ['teddy bear'],
    translations: {
      de: { word: 'Teddybär', example: 'Das Kind schläft mit seinem Teddybären ein.' },
      en: { word: 'teddy bear', example: 'The child falls asleep with its teddy bear.' },
      ru: { word: 'плюшевый мишка', example: 'Ребёнок засыпает со своим плюшевым мишкой.' },
    },
  },
  {
    key: 'bear',
    kind: 'thing',
    aliases: ['bear'],
    translations: {
      de: { word: 'Bär', example: 'Der Bär sucht am Flussufer nach Fischen.' },
      en: { word: 'bear', example: 'The bear searches for fish along the riverbank.' },
      ru: { word: 'медведь', example: 'Медведь ищет рыбу на берегу реки.' },
    },
  },
  {
    key: 'zebra',
    kind: 'thing',
    aliases: ['zebra'],
    translations: {
      de: { word: 'Zebra', example: 'Das Zebra läuft mit der Herde über die Savanne.' },
      en: { word: 'zebra', example: 'The zebra runs across the savanna with the herd.' },
      ru: { word: 'зебра', example: 'Зебра бежит по саванне вместе со стадом.' },
    },
  },
  {
    key: 'giraffe',
    kind: 'thing',
    aliases: ['giraffe'],
    translations: {
      de: { word: 'Giraffe', example: 'Die Giraffe frisst die Blätter vom hohen Baum.' },
      en: { word: 'giraffe', example: 'The giraffe eats leaves from the tall tree.' },
      ru: { word: 'жираф', example: 'Жираф ест листья с высокого дерева.' },
    },
  },
  {
    key: 'umbrella',
    kind: 'thing',
    aliases: ['umbrella'],
    translations: {
      de: { word: 'Regenschirm', example: 'Bei Regen nimmt sie immer ihren Regenschirm mit.' },
      en: { word: 'umbrella', example: 'She always takes her umbrella when it rains.' },
      ru: { word: 'зонт', example: 'В дождь она всегда берёт с собой зонт.' },
    },
  },
  {
    key: 'tie',
    kind: 'thing',
    aliases: ['tie', 'necktie'],
    translations: {
      de: { word: 'Krawatte', example: 'Er bindet sich morgens eine blaue Krawatte.' },
      en: { word: 'tie', example: 'He ties a blue tie every morning.' },
      ru: { word: 'галстук', example: 'Утром он надевает синий галстук.' },
    },
  },
  {
    key: 'frisbee',
    kind: 'thing',
    aliases: ['frisbee'],
    translations: {
      de: { word: 'Frisbee', example: 'Die Kinder werfen sich im Park ein Frisbee zu.' },
      en: { word: 'frisbee', example: 'The children throw a frisbee to each other in the park.' },
      ru: { word: 'фрисби', example: 'Дети бросают друг другу фрисби в парке.' },
    },
  },
  {
    key: 'skis',
    kind: 'thing',
    aliases: ['skis', 'ski'],
    translations: {
      de: { word: 'Skier', example: 'Sie schnallt ihre Skier an und fährt los.' },
      en: { word: 'skis', example: 'She buckles on her skis and heads off.' },
      ru: { word: 'лыжи', example: 'Она надевает лыжи и отправляется кататься.' },
    },
  },
  {
    key: 'snowboard',
    kind: 'thing',
    aliases: ['snowboard'],
    translations: {
      de: { word: 'Snowboard', example: 'Er fährt gekonnt mit dem Snowboard den Hang hinunter.' },
      en: { word: 'snowboard', example: 'He skillfully rides his snowboard down the slope.' },
      ru: { word: 'сноуборд', example: 'Он умело спускается на сноуборде со склона.' },
    },
  },
  {
    key: 'kite',
    kind: 'thing',
    aliases: ['kite'],
    translations: {
      de: { word: 'Drachen', example: 'Der Drachen steigt hoch in den windigen Himmel.' },
      en: { word: 'kite', example: 'The kite rises high into the windy sky.' },
      ru: { word: 'воздушный змей', example: 'Воздушный змей взлетает высоко в ветреное небо.' },
    },
  },
  {
    key: 'baseball_bat',
    kind: 'thing',
    aliases: ['baseball bat'],
    translations: {
      de: { word: 'Baseballschläger', example: 'Er schwingt den Baseballschläger kräftig.' },
      en: { word: 'baseball bat', example: 'He swings the baseball bat forcefully.' },
      ru: { word: 'бейсбольная бита', example: 'Он сильно замахивается бейсбольной битой.' },
    },
  },
  {
    key: 'baseball_glove',
    kind: 'thing',
    aliases: ['baseball glove'],
    translations: {
      de: { word: 'Baseballhandschuh', example: 'Mit dem Baseballhandschuh fängt er den Ball sicher.' },
      en: { word: 'baseball glove', example: 'He catches the ball safely with his baseball glove.' },
      ru: { word: 'бейсбольная перчатка', example: 'Бейсбольной перчаткой он уверенно ловит мяч.' },
    },
  },
  {
    key: 'skateboard',
    kind: 'thing',
    aliases: ['skateboard'],
    translations: {
      de: { word: 'Skateboard', example: 'Er übt neue Tricks auf seinem Skateboard.' },
      en: { word: 'skateboard', example: 'He practices new tricks on his skateboard.' },
      ru: { word: 'скейтборд', example: 'Он отрабатывает новые трюки на скейтборде.' },
    },
  },
  {
    key: 'surfboard',
    kind: 'thing',
    aliases: ['surfboard'],
    translations: {
      de: { word: 'Surfbrett', example: 'Sie trägt ihr Surfbrett hinunter zum Strand.' },
      en: { word: 'surfboard', example: 'She carries her surfboard down to the beach.' },
      ru: { word: 'доска для сёрфинга', example: 'Она несёт доску для сёрфинга на пляж.' },
    },
  },
  {
    key: 'tennis_racket',
    kind: 'thing',
    aliases: ['tennis racket'],
    translations: {
      de: { word: 'Tennisschläger', example: 'Mit dem Tennisschläger schlägt sie den Ball übers Netz.' },
      en: { word: 'tennis racket', example: 'She hits the ball over the net with her tennis racket.' },
      ru: { word: 'теннисная ракетка', example: 'Теннисной ракеткой она отбивает мяч через сетку.' },
    },
  },
  {
    key: 'bottle',
    kind: 'thing',
    aliases: ['bottle'],
    translations: {
      de: { word: 'Flasche', example: 'Die Flasche steht offen auf dem Tisch.' },
      en: { word: 'bottle', example: 'The bottle stands open on the table.' },
      ru: { word: 'бутылка', example: 'Бутылка стоит открытой на столе.' },
    },
  },
  {
    key: 'wine_glass',
    kind: 'thing',
    aliases: ['wine glass'],
    translations: {
      de: { word: 'Weinglas', example: 'Das Weinglas steht randvoll auf dem Tisch.' },
      en: { word: 'wine glass', example: 'The wine glass stands full on the table.' },
      ru: { word: 'бокал вина', example: 'Бокал вина стоит полным на столе.' },
    },
  },
  {
    key: 'cup',
    kind: 'thing',
    aliases: ['cup', 'mug'],
    translations: {
      de: { word: 'Tasse', example: 'Die Tasse ist noch bis zum Rand gefüllt.' },
      en: { word: 'cup', example: 'The cup is still filled to the brim.' },
      ru: { word: 'чашка', example: 'Чашка всё ещё наполнена до краёв.' },
    },
  },
  {
    key: 'fork',
    kind: 'thing',
    aliases: ['fork'],
    translations: {
      de: { word: 'Gabel', example: 'Er nimmt die Gabel und beginnt zu essen.' },
      en: { word: 'fork', example: 'He picks up the fork and starts eating.' },
      ru: { word: 'вилка', example: 'Он берёт вилку и начинает есть.' },
    },
  },
  {
    key: 'knife',
    kind: 'thing',
    aliases: ['knife'],
    translations: {
      de: { word: 'Messer', example: 'Mit dem Messer schneidet sie das Brot.' },
      en: { word: 'knife', example: 'She cuts the bread with the knife.' },
      ru: { word: 'нож', example: 'Ножом она режет хлеб.' },
    },
  },
  {
    key: 'spoon',
    kind: 'thing',
    aliases: ['spoon'],
    translations: {
      de: { word: 'Löffel', example: 'Er rührt den Kaffee mit dem Löffel um.' },
      en: { word: 'spoon', example: 'He stirs the coffee with the spoon.' },
      ru: { word: 'ложка', example: 'Он размешивает кофе ложкой.' },
    },
  },
  {
    key: 'bowl',
    kind: 'thing',
    aliases: ['bowl'],
    translations: {
      de: { word: 'Schüssel', example: 'Die Suppe dampft in der Schüssel.' },
      en: { word: 'bowl', example: 'The soup is steaming in the bowl.' },
      ru: { word: 'миска', example: 'Суп дымится в миске.' },
    },
  },
  {
    key: 'banana',
    kind: 'thing',
    aliases: ['banana'],
    translations: {
      de: { word: 'Banane', example: 'Sie schält eine reife Banane.' },
      en: { word: 'banana', example: 'She peels a ripe banana.' },
      ru: { word: 'банан', example: 'Она чистит спелый банан.' },
    },
  },
  {
    key: 'sandwich',
    kind: 'thing',
    aliases: ['sandwich'],
    translations: {
      de: { word: 'Sandwich', example: 'Er packt sich ein Sandwich für die Mittagspause ein.' },
      en: { word: 'sandwich', example: 'He packs a sandwich for his lunch break.' },
      ru: { word: 'сэндвич', example: 'Он берёт с собой сэндвич на обеденный перерыв.' },
    },
  },
  {
    key: 'orange',
    kind: 'thing',
    aliases: ['orange'],
    translations: {
      de: { word: 'Orange', example: 'Die Orange schmeckt herrlich saftig.' },
      en: { word: 'orange', example: 'The orange tastes wonderfully juicy.' },
      ru: { word: 'апельсин', example: 'Апельсин на вкус восхитительно сочный.' },
    },
  },
  {
    key: 'broccoli',
    kind: 'thing',
    aliases: ['broccoli'],
    translations: {
      de: { word: 'Brokkoli', example: 'Zum Abendessen gibt es gedünsteten Brokkoli.' },
      en: { word: 'broccoli', example: 'Steamed broccoli is served for dinner.' },
      ru: { word: 'брокколи', example: 'На ужин подают тушёную брокколи.' },
    },
  },
  {
    key: 'carrot',
    kind: 'thing',
    aliases: ['carrot'],
    translations: {
      de: { word: 'Karotte', example: 'Das Kaninchen knabbert an einer Karotte.' },
      en: { word: 'carrot', example: 'The rabbit nibbles on a carrot.' },
      ru: { word: 'морковь', example: 'Кролик грызёт морковь.' },
    },
  },
  {
    key: 'hot_dog',
    kind: 'thing',
    aliases: ['hot dog'],
    translations: {
      de: { word: 'Hotdog', example: 'Am Imbissstand kauft er sich einen Hotdog.' },
      en: { word: 'hot dog', example: 'He buys a hot dog at the snack stand.' },
      ru: { word: 'хот-дог', example: 'В киоске он покупает хот-дог.' },
    },
  },
  {
    key: 'donut',
    kind: 'thing',
    aliases: ['donut', 'doughnut'],
    translations: {
      de: { word: 'Donut', example: 'Der Donut ist mit rosa Zuckerguss überzogen.' },
      en: { word: 'donut', example: 'The donut is covered with pink icing.' },
      ru: { word: 'пончик', example: 'Пончик покрыт розовой глазурью.' },
    },
  },
  {
    key: 'couch',
    kind: 'thing',
    aliases: ['couch', 'sofa'],
    translations: {
      de: { word: 'Sofa', example: 'Am Abend entspannt sie sich auf dem Sofa.' },
      en: { word: 'couch', example: 'In the evening she relaxes on the couch.' },
      ru: { word: 'диван', example: 'Вечером она отдыхает на диване.' },
    },
  },
  {
    key: 'potted_plant',
    kind: 'thing',
    aliases: ['potted plant', 'pottedplant'],
    translations: {
      de: { word: 'Topfpflanze', example: 'Die Topfpflanze steht am hellen Fenster.' },
      en: { word: 'potted plant', example: 'The potted plant stands by the bright window.' },
      ru: { word: 'комнатное растение', example: 'Комнатное растение стоит у светлого окна.' },
    },
  },
  {
    key: 'toilet',
    kind: 'thing',
    aliases: ['toilet'],
    translations: {
      de: { word: 'Toilette', example: 'Die Toilette befindet sich am Ende des Flurs.' },
      en: { word: 'toilet', example: 'The toilet is located at the end of the hallway.' },
      ru: { word: 'туалет', example: 'Туалет находится в конце коридора.' },
    },
  },
  {
    key: 'tv',
    kind: 'thing',
    aliases: ['tv', 'tvmonitor', 'television'],
    translations: {
      de: { word: 'Fernseher', example: 'Der Fernseher hängt an der Wand.' },
      en: { word: 'TV', example: 'The TV hangs on the wall.' },
      ru: { word: 'телевизор', example: 'Телевизор висит на стене.' },
    },
  },
  {
    key: 'laptop',
    kind: 'thing',
    aliases: ['laptop'],
    translations: {
      de: { word: 'Laptop', example: 'Er tippt konzentriert auf seinem Laptop.' },
      en: { word: 'laptop', example: 'He types intently on his laptop.' },
      ru: { word: 'ноутбук', example: 'Он сосредоточенно печатает на ноутбуке.' },
    },
  },
  {
    key: 'computer_mouse',
    kind: 'thing',
    aliases: ['mouse', 'computer mouse'],
    translations: {
      de: { word: 'Computermaus', example: 'Die Computermaus liegt neben der Tastatur.' },
      en: { word: 'mouse', example: 'The mouse lies next to the keyboard.' },
      ru: { word: 'компьютерная мышь', example: 'Компьютерная мышь лежит рядом с клавиатурой.' },
    },
  },
  {
    key: 'remote',
    kind: 'thing',
    aliases: ['remote', 'remote control'],
    translations: {
      de: { word: 'Fernbedienung', example: 'Die Fernbedienung liegt auf dem Sofatisch.' },
      en: { word: 'remote', example: 'The remote lies on the coffee table.' },
      ru: { word: 'пульт', example: 'Пульт лежит на журнальном столике.' },
    },
  },
  {
    key: 'keyboard',
    kind: 'thing',
    aliases: ['keyboard'],
    translations: {
      de: { word: 'Tastatur', example: 'Seine Finger fliegen über die Tastatur.' },
      en: { word: 'keyboard', example: 'His fingers fly across the keyboard.' },
      ru: { word: 'клавиатура', example: 'Его пальцы быстро бегают по клавиатуре.' },
    },
  },
  {
    key: 'microwave',
    kind: 'thing',
    aliases: ['microwave'],
    translations: {
      de: { word: 'Mikrowelle', example: 'Das Essen wird kurz in der Mikrowelle erwärmt.' },
      en: { word: 'microwave', example: 'The food is quickly warmed up in the microwave.' },
      ru: { word: 'микроволновка', example: 'Еду быстро разогревают в микроволновке.' },
    },
  },
  {
    key: 'oven',
    kind: 'thing',
    aliases: ['oven'],
    translations: {
      de: { word: 'Backofen', example: 'Der Kuchen backt eine Stunde im Backofen.' },
      en: { word: 'oven', example: 'The cake bakes for an hour in the oven.' },
      ru: { word: 'духовка', example: 'Пирог печётся час в духовке.' },
    },
  },
  {
    key: 'toaster',
    kind: 'thing',
    aliases: ['toaster'],
    translations: {
      de: { word: 'Toaster', example: 'Der Toast springt frisch aus dem Toaster.' },
      en: { word: 'toaster', example: 'The toast pops freshly out of the toaster.' },
      ru: { word: 'тостер', example: 'Тост выскакивает свежим из тостера.' },
    },
  },
  {
    key: 'sink',
    kind: 'thing',
    aliases: ['sink'],
    translations: {
      de: { word: 'Spüle', example: 'Das schmutzige Geschirr stapelt sich in der Spüle.' },
      en: { word: 'sink', example: 'The dirty dishes are piling up in the sink.' },
      ru: { word: 'раковина', example: 'Грязная посуда скапливается в раковине.' },
    },
  },
  {
    key: 'refrigerator',
    kind: 'thing',
    aliases: ['refrigerator', 'fridge'],
    translations: {
      de: { word: 'Kühlschrank', example: 'Die Milch steht im Kühlschrank.' },
      en: { word: 'refrigerator', example: 'The milk is in the refrigerator.' },
      ru: { word: 'холодильник', example: 'Молоко стоит в холодильнике.' },
    },
  },
  {
    key: 'vase',
    kind: 'thing',
    aliases: ['vase'],
    translations: {
      de: { word: 'Vase', example: 'Frische Blumen stehen in der Vase.' },
      en: { word: 'vase', example: 'Fresh flowers stand in the vase.' },
      ru: { word: 'ваза', example: 'Свежие цветы стоят в вазе.' },
    },
  },
  {
    key: 'scissors',
    kind: 'thing',
    aliases: ['scissors'],
    translations: {
      de: { word: 'Schere', example: 'Mit der Schere schneidet sie das Papier zurecht.' },
      en: { word: 'scissors', example: 'She cuts the paper to size with the scissors.' },
      ru: { word: 'ножницы', example: 'Ножницами она подрезает бумагу.' },
    },
  },
  {
    key: 'hair_drier',
    kind: 'thing',
    aliases: ['hair drier', 'hair dryer'],
    translations: {
      de: { word: 'Föhn', example: 'Sie trocknet ihre Haare mit dem Föhn.' },
      en: { word: 'hair dryer', example: 'She dries her hair with the hair dryer.' },
      ru: { word: 'фен', example: 'Она сушит волосы феном.' },
    },
  },
  {
    key: 'toothbrush',
    kind: 'thing',
    aliases: ['toothbrush'],
    translations: {
      de: { word: 'Zahnbürste', example: 'Die Zahnbürste liegt neben dem Waschbecken.' },
      en: { word: 'toothbrush', example: 'The toothbrush lies next to the sink.' },
      ru: { word: 'зубная щётка', example: 'Зубная щётка лежит рядом с раковиной.' },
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
// Vision oder "dog" von ML Kit/TensorFlow) einem Vokabel-Eintrag zu - oder
// gibt null zurück, wenn das Label zu keinem der gelisteten Begriffe passt.
// Einwortige Aliase werden nur bei exakter Wort-Übereinstimmung erkannt, um
// Fehltreffer wie "cartoon" -> "car" zu vermeiden; mehrteilige Aliase (z. B.
// "ice cream") dürfen als zusammenhängende Wortfolge vorkommen. Gewinner ist
// der LÄNGSTE passende Alias über alle Einträge hinweg (nicht einfach der
// erste Treffer in Listenreihenfolge) - sonst würde z. B. "hot dog" fälschlich
// schon über den kurzen, einwortigen Alias "dog" vom dog-Eintrag greifen,
// statt über den spezifischeren, längeren Alias "hot dog" vom passenden
// hot_dog-Eintrag.
export function matchVocabEntry(rawIdentifier: string): VocabEntry | null {
  const tokens = tokenize(rawIdentifier);
  if (tokens.length === 0) return null;
  const normalizedIdentifier = normalize(rawIdentifier);

  let bestMatch: VocabEntry | null = null;
  let bestAliasLength = -1;

  for (const entry of VOCAB_ENTRIES) {
    for (const alias of entry.aliases) {
      const aliasTokens = tokenize(alias);
      if (aliasTokens.length === 0) continue;

      const isMatch =
        aliasTokens.length <= 1
          ? tokens.includes(aliasTokens[0])
          : normalizedIdentifier.includes(normalize(alias));

      if (isMatch && alias.length > bestAliasLength) {
        bestMatch = entry;
        bestAliasLength = alias.length;
      }
    }
  }

  return bestMatch;
}
