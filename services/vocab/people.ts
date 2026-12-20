import { VocabEntry } from '../../types/vocab';
import { vocab } from './defineVocab';

// Menschen, Körper, Kleidung und Accessoires.
export const PEOPLE_VOCAB: VocabEntry[] = [
  vocab('person', ['person', 'human', 'man', 'woman', 'people', 'adult'], {
    de: ['Person', 'Die Person lächelt in die Kamera.', 'Auf dem Foto ist nur eine Person zu sehen.', 'Jede Person bekommt ein Stück Kuchen.'],
    en: ['person', 'The person is smiling at the camera.', 'Only one person can be seen in the photo.', 'Every person gets a piece of cake.'],
    ru: ['человек', 'Человек улыбается в камеру.', 'На фотографии виден только один человек.', 'Каждый человек получает кусок торта.'],
  }),
  vocab('face', ['face', 'human face', 'portrait', 'head'], {
    de: ['Gesicht', 'Die Sonne scheint ihr ins Gesicht.', 'Er wäscht sich morgens das Gesicht mit kaltem Wasser.'],
    en: ['face', 'The sun is shining on her face.', 'He washes his face with cold water in the morning.'],
    ru: ['лицо', 'Солнце светит ей в лицо.', 'Утром он умывает лицо холодной водой.'],
  }),
  vocab('child', ['child', 'kid', 'children', 'toddler', 'boy', 'girl'], {
    de: ['Kind', 'Das Kind spielt im Garten.', 'Das Kind baut eine Burg aus Sand.'],
    en: ['child', 'The child is playing in the garden.', 'The child is building a castle out of sand.'],
    ru: ['ребёнок', 'Ребёнок играет в саду.', 'Ребёнок строит замок из песка.'],
  }),
  vocab('baby', ['baby', 'infant', 'newborn'], {
    de: ['Baby', 'Das Baby schläft friedlich.', 'Das Baby lacht, wenn die Mutter singt.'],
    en: ['baby', 'The baby is sleeping peacefully.', 'The baby laughs when its mother sings.'],
    ru: ['младенец', 'Младенец мирно спит.', 'Младенец смеётся, когда мама поёт.'],
  }),
  vocab('grandparents', ['grandparent', 'grandparents', 'grandmother', 'grandfather', 'elderly'], {
    de: ['Großeltern', 'Die Großeltern besuchen uns am Sonntag.', 'Die Großeltern erzählen Geschichten von früher.'],
    en: ['grandparents', 'The grandparents are visiting us on Sunday.', 'The grandparents tell stories from the old days.'],
    ru: ['бабушка и дедушка', 'Бабушка и дедушка приезжают к нам в воскресенье.', 'Бабушка и дедушка рассказывают истории о прошлом.'],
  }),
  vocab('crowd', ['crowd', 'audience', 'spectators'], {
    de: ['Menschenmenge', 'Die Menschenmenge wartet vor der Bühne.', 'In der Menschenmenge haben wir uns fast verloren.'],
    en: ['crowd', 'The crowd is waiting in front of the stage.', 'We almost lost each other in the crowd.'],
    ru: ['толпа', 'Толпа ждёт перед сценой.', 'Мы чуть не потеряли друг друга в толпе.'],
  }),
  vocab('team', ['team', 'crew', 'squad'], {
    de: ['Mannschaft', 'Die Mannschaft feiert den Sieg.', 'Unsere Mannschaft trägt rote Trikots.'],
    en: ['team', 'The team is celebrating the victory.', 'Our team wears red jerseys.'],
    ru: ['команда', 'Команда празднует победу.', 'Наша команда играет в красной форме.'],
  }),
  vocab('bride', ['bride', 'veil'], {
    de: ['Braut', 'Die Braut trägt ein langes weißes Kleid.', 'Die Braut wirft den Blumenstrauß.'],
    en: ['bride', 'The bride is wearing a long white dress.', 'The bride throws the bouquet.'],
    ru: ['невеста', 'Невеста в длинном белом платье.', 'Невеста бросает букет.'],
  }),
  vocab('groom', ['groom', 'bridegroom', 'tuxedo'], {
    de: ['Bräutigam', 'Der Bräutigam wartet nervös am Altar.', 'Der Bräutigam hält eine kurze Rede.'],
    en: ['groom', 'The groom is waiting nervously at the altar.', 'The groom gives a short speech.'],
    ru: ['жених', 'Жених нервно ждёт у алтаря.', 'Жених произносит короткую речь.'],
  }),
  vocab('wedding', ['wedding', 'marriage', 'wedding ceremony'], {
    de: ['Hochzeit', 'Die Hochzeit fand im Garten statt.', 'Zur Hochzeit kamen über hundert Gäste.'],
    en: ['wedding', 'The wedding took place in the garden.', 'Over a hundred guests came to the wedding.'],
    ru: ['свадьба', 'Свадьба проходила в саду.', 'На свадьбу пришло больше ста гостей.'],
  }),
  vocab('selfie', ['selfie'], {
    de: ['Selfie', 'Wir machen ein Selfie vor dem Meer.', 'Auf dem Selfie sieht man den ganzen Berg.'],
    en: ['selfie', 'We are taking a selfie in front of the sea.', 'You can see the whole mountain in the selfie.'],
    ru: ['селфи', 'Мы делаем селфи на фоне моря.', 'На селфи видна вся гора.'],
  }),
  vocab('smile', ['smile', 'smiling', 'laugh', 'laughing', 'happiness', 'joy'], {
    de: ['Lächeln', 'Ihr Lächeln steckt alle sofort an.', 'Mit einem Lächeln geht alles leichter.'],
    en: ['smile', 'Her smile is instantly contagious.', 'Everything is easier with a smile.'],
    ru: ['улыбка', 'Её улыбка сразу заражает всех.', 'С улыбкой всё даётся легче.'],
  }),
  vocab('hand', ['hand', 'hands', 'finger', 'fingers'], {
    de: ['Hand', 'Sie hält ein Glas in der Hand.', 'Er winkt mit der Hand zum Abschied.'],
    en: ['hand', 'She is holding a glass in her hand.', 'He waves his hand goodbye.'],
    ru: ['рука', 'Она держит в руке бокал.', 'Он машет рукой на прощание.'],
  }),
  vocab('foot', ['foot', 'feet', 'toe', 'toes', 'barefoot'], {
    de: ['Fuß', 'Der Fuß steckt im warmen Sand.', 'Nach der Wanderung tut mir der Fuß weh.'],
    en: ['foot', 'The foot is buried in the warm sand.', 'My foot hurts after the hike.'],
    ru: ['ступня', 'Ступня утопает в тёплом песке.', 'После похода у меня болит ступня.'],
  }),
  vocab('hair', ['hair', 'hairstyle', 'bangs', 'braid'], {
    de: ['Haare', 'Der Wind weht ihr durch die Haare.', 'Sie hat ihre Haare zu einem Zopf geflochten.'],
    en: ['hair', 'The wind is blowing through her hair.', 'She has braided her hair.'],
    ru: ['волосы', 'Ветер развевает её волосы.', 'Она заплела волосы в косу.'],
  }),
  vocab('beard', ['beard', 'stubble'], {
    de: ['Bart', 'Er trägt einen langen grauen Bart.', 'Im Urlaub lässt er sich einen Bart wachsen.'],
    en: ['beard', 'He has a long grey beard.', 'He grows a beard on vacation.'],
    ru: ['борода', 'У него длинная седая борода.', 'В отпуске он отращивает бороду.'],
  }),
  vocab('moustache', ['moustache', 'mustache'], {
    de: ['Schnurrbart', 'Der Mann hat einen dichten Schnurrbart.', 'Sein Schnurrbart ist an den Enden gezwirbelt.'],
    en: ['moustache', 'The man has a thick moustache.', 'His moustache is twirled at the ends.'],
    ru: ['усы', 'У мужчины густые усы.', 'Его усы закручены на концах.'],
  }),
  vocab('tattoo', ['tattoo'], {
    de: ['Tattoo', 'Sie hat ein kleines Tattoo am Arm.', 'Das Tattoo zeigt eine Rose.'],
    en: ['tattoo', 'She has a small tattoo on her arm.', 'The tattoo shows a rose.'],
    ru: ['татуировка', 'У неё маленькая татуировка на руке.', 'На татуировке изображена роза.'],
  }),
  vocab('ear', ['ear', 'ears'], {
    de: ['Ohr', 'Er hält sich das Handy ans Ohr.', 'Sie flüstert ihm etwas ins Ohr.'],
    en: ['ear', 'He holds the phone to his ear.', 'She whispers something in his ear.'],
    ru: ['ухо', 'Он прикладывает телефон к уху.', 'Она шепчет ему что-то на ухо.'],
  }),
  vocab('mouth', ['mouth', 'lips', 'lipstick'], {
    de: ['Mund', 'Das Kind hat den Mund voller Kuchen.', 'Bitte nicht mit vollem Mund sprechen.'],
    en: ['mouth', 'The child has a mouth full of cake.', 'Please don’t talk with your mouth full.'],
    ru: ['рот', 'У ребёнка рот полон торта.', 'Пожалуйста, не говори с полным ртом.'],
  }),
  vocab('dress', ['dress', 'gown', 'sundress'], {
    de: ['Kleid', 'Sie trägt ein rotes Kleid.', 'Das Kleid flattert im Wind.'],
    en: ['dress', 'She is wearing a red dress.', 'The dress flutters in the wind.'],
    ru: ['платье', 'На ней красное платье.', 'Платье развевается на ветру.'],
  }),
  vocab('shorts', ['shorts'], {
    de: ['kurze Hose', 'Er trägt eine kurze Hose und Sandalen.', 'Bei der Hitze ist eine kurze Hose perfekt.'],
    en: ['shorts', 'He is wearing shorts and sandals.', 'Shorts are perfect in this heat.'],
    ru: ['шорты', 'Он в шортах и сандалиях.', 'В такую жару шорты — идеальный выбор.'],
  }),
  vocab('jeans', ['jeans', 'denim'], {
    de: ['Jeans', 'Sie trägt eine blaue Jeans.', 'Die Jeans hat ein Loch am Knie.'],
    en: ['jeans', 'She is wearing blue jeans.', 'The jeans have a hole at the knee.'],
    ru: ['джинсы', 'Она в синих джинсах.', 'На джинсах дырка на колене.'],
  }),
  vocab('jacket', ['jacket', 'outerwear', 'blazer', 'coat', 'raincoat'], {
    de: ['Jacke', 'Am Abend wird es kühl, nimm eine Jacke mit.', 'Seine Jacke hängt am Haken.'],
    en: ['jacket', 'It gets cool in the evening, take a jacket.', 'His jacket is hanging on the hook.'],
    ru: ['куртка', 'Вечером становится прохладно, возьми куртку.', 'Его куртка висит на крючке.'],
  }),
  vocab('sweater', ['sweater', 'jumper', 'pullover', 'knitwear', 'hoodie'], {
    de: ['Pullover', 'Der Pullover ist warm und weich.', 'Abends zieht sie einen Pullover über.'],
    en: ['sweater', 'The sweater is warm and soft.', 'In the evening she puts on a sweater.'],
    ru: ['свитер', 'Свитер тёплый и мягкий.', 'Вечером она надевает свитер.'],
  }),
  vocab('tshirt', ['t shirt', 'tshirt', 'shirt'], {
    de: ['T-Shirt', 'Er trägt ein weißes T-Shirt.', 'Das T-Shirt ist nach dem Waschen eingelaufen.'],
    en: ['T-shirt', 'He is wearing a white T-shirt.', 'The T-shirt shrank in the wash.'],
    ru: ['футболка', 'На нём белая футболка.', 'Футболка села после стирки.'],
  }),
  vocab('jersey', ['jersey', 'sports jersey'], {
    de: ['Trikot', 'Der Spieler trägt das Trikot mit der Nummer zehn.', 'Die Fans tragen das Trikot ihrer Mannschaft.'],
    en: ['jersey', 'The player is wearing the jersey with number ten.', 'The fans wear their team’s jersey.'],
    ru: ['спортивная форма', 'Игрок в спортивной форме с десятым номером.', 'Болельщики носят спортивную форму своей команды.'],
  }),
  vocab('swimsuit', ['swimwear', 'swimsuit', 'bikini', 'swimming trunks', 'bathing suit'], {
    de: ['Badeanzug', 'Sie trägt einen blauen Badeanzug.', 'Der Badeanzug trocknet in der Sonne.'],
    en: ['swimsuit', 'She is wearing a blue swimsuit.', 'The swimsuit is drying in the sun.'],
    ru: ['купальник', 'На ней синий купальник.', 'Купальник сохнет на солнце.'],
  }),
  vocab('scarf', ['scarf', 'shawl'], {
    de: ['Schal', 'Sie wickelt sich einen dicken Schal um den Hals.', 'Der Schal ist selbst gestrickt.'],
    en: ['scarf', 'She wraps a thick scarf around her neck.', 'The scarf is hand-knitted.'],
    ru: ['шарф', 'Она обматывает шею толстым шарфом.', 'Шарф связан вручную.'],
  }),
  vocab('tie', ['tie', 'necktie', 'bow tie'], {
    de: ['Krawatte', 'Er bindet sich morgens eine blaue Krawatte.', 'Zur Hochzeit trägt er eine Krawatte.'],
    en: ['tie', 'He puts on a blue tie every morning.', 'He wears a tie to the wedding.'],
    ru: ['галстук', 'Утром он надевает синий галстук.', 'На свадьбу он надевает галстук.'],
  }),
  vocab('hat', ['hat', 'sun hat', 'straw hat', 'fedora'], {
    de: ['Hut', 'Sie trägt bei Sonne immer einen Hut.', 'Der Wind hat ihm den Hut vom Kopf geweht.'],
    en: ['hat', 'She always wears a hat in the sun.', 'The wind blew the hat off his head.'],
    ru: ['шляпа', 'В солнечную погоду она всегда носит шляпу.', 'Ветер сорвал с него шляпу.'],
  }),
  vocab('cap', ['cap', 'baseball cap'], {
    de: ['Kappe', 'Er trägt seine Kappe verkehrt herum.', 'Die Kappe schützt vor der Sonne.'],
    en: ['cap', 'He wears his cap backwards.', 'The cap protects against the sun.'],
    ru: ['кепка', 'Он носит кепку козырьком назад.', 'Кепка защищает от солнца.'],
  }),
  vocab('beanie', ['beanie', 'knit cap', 'woolly hat'], {
    de: ['Mütze', 'Im Winter trägt sie eine warme Mütze.', 'Die Mütze hat einen großen Bommel.'],
    en: ['beanie', 'In winter she wears a warm beanie.', 'The beanie has a big pompom.'],
    ru: ['шапка', 'Зимой она носит тёплую шапку.', 'У шапки большой помпон.'],
  }),
  vocab('sunglasses', ['sunglasses', 'shades'], {
    de: ['Sonnenbrille', 'Ohne Sonnenbrille ist es am Strand zu hell.', 'Er hat seine Sonnenbrille ins Haar geschoben.'],
    en: ['sunglasses', 'Without sunglasses it is too bright at the beach.', 'He pushed his sunglasses up into his hair.'],
    ru: ['солнцезащитные очки', 'Без солнцезащитных очков на пляже слишком ярко.', 'Он поднял солнцезащитные очки на волосы.'],
  }),
  vocab('glasses', ['glasses', 'eyewear', 'eyeglasses', 'spectacles'], {
    de: ['Brille', 'Ohne seine Brille kann er kaum lesen.', 'Die Brille liegt neben dem Buch.'],
    en: ['glasses', 'He can barely read without his glasses.', 'The glasses are lying next to the book.'],
    ru: ['очки', 'Без очков он почти не может читать.', 'Очки лежат рядом с книгой.'],
  }),
  vocab('shoes', ['shoe', 'shoes', 'footwear', 'boot', 'boots', 'sandal', 'sandals', 'high heels'], {
    de: ['Schuhe', 'Seine neuen Schuhe sind noch etwas eng.', 'Vor der Tür stehen viele Schuhe.'],
    en: ['shoes', 'His new shoes are still a bit tight.', 'There are lots of shoes in front of the door.'],
    ru: ['обувь', 'Его новая обувь пока немного жмёт.', 'Перед дверью стоит много обуви.'],
  }),
  vocab('sneakers', ['sneaker', 'sneakers', 'running shoe', 'trainers'], {
    de: ['Turnschuhe', 'Zum Laufen zieht sie ihre Turnschuhe an.', 'Die Turnschuhe sind ganz schmutzig.'],
    en: ['sneakers', 'She puts on her sneakers to go running.', 'The sneakers are very dirty.'],
    ru: ['кроссовки', 'Для пробежки она надевает кроссовки.', 'Кроссовки совсем грязные.'],
  }),
  vocab('necklace', ['necklace', 'pendant'], {
    de: ['Halskette', 'Sie trägt eine goldene Halskette.', 'Die Halskette war ein Geschenk ihrer Mutter.'],
    en: ['necklace', 'She is wearing a gold necklace.', 'The necklace was a gift from her mother.'],
    ru: ['ожерелье', 'На ней золотое ожерелье.', 'Это ожерелье ей подарила мама.'],
  }),
  vocab('bracelet', ['bracelet', 'bangle'], {
    de: ['Armband', 'Am Handgelenk trägt sie ein buntes Armband.', 'Das Armband ist aus Perlen gemacht.'],
    en: ['bracelet', 'She wears a colorful bracelet on her wrist.', 'The bracelet is made of beads.'],
    ru: ['браслет', 'На запястье у неё яркий браслет.', 'Браслет сделан из бусин.'],
  }),
  vocab('ring', ['ring', 'wedding ring', 'engagement ring'], {
    de: ['Ring', 'Er steckt ihr einen Ring an den Finger.', 'Der Ring glänzt in der Sonne.'],
    en: ['ring', 'He puts a ring on her finger.', 'The ring sparkles in the sun.'],
    ru: ['кольцо', 'Он надевает ей на палец кольцо.', 'Кольцо блестит на солнце.'],
  }),
  vocab('jewelry', ['jewellery', 'jewelry', 'earring', 'earrings'], {
    de: ['Schmuck', 'Sie bewahrt ihren Schmuck in einer kleinen Kiste auf.', 'Zum Fest trägt sie ihren schönsten Schmuck.'],
    en: ['jewelry', 'She keeps her jewelry in a small box.', 'She wears her finest jewelry to the celebration.'],
    ru: ['украшения', 'Она хранит украшения в маленькой шкатулке.', 'На праздник она надевает свои лучшие украшения.'],
  }),
  vocab('watch', ['watch', 'wristwatch', 'smartwatch'], {
    de: ['Armbanduhr', 'Er schaut auf seine Armbanduhr.', 'Die Armbanduhr ist wasserdicht.'],
    en: ['watch', 'He looks at his watch.', 'The watch is waterproof.'],
    ru: ['наручные часы', 'Он смотрит на наручные часы.', 'Эти наручные часы водонепроницаемые.'],
  }),
  vocab('helmet', ['helmet', 'bicycle helmet', 'crash helmet'], {
    de: ['Helm', 'Beim Radfahren trägt er immer einen Helm.', 'Der Helm hängt am Lenker.'],
    en: ['helmet', 'He always wears a helmet when cycling.', 'The helmet is hanging on the handlebars.'],
    ru: ['шлем', 'Он всегда ездит на велосипеде в шлеме.', 'Шлем висит на руле.'],
  }),
  vocab('backpack', ['backpack', 'rucksack'], {
    de: ['Rucksack', 'Im Rucksack sind Wasser und Proviant.', 'Er trägt einen schweren Rucksack den Berg hinauf.'],
    en: ['backpack', 'There is water and food in the backpack.', 'He carries a heavy backpack up the mountain.'],
    ru: ['рюкзак', 'В рюкзаке вода и еда.', 'Он несёт тяжёлый рюкзак в гору.'],
  }),
  vocab('handbag', ['handbag', 'purse', 'clutch'], {
    de: ['Handtasche', 'Ihre Handtasche passt farblich zu den Schuhen.', 'Sie sucht den Schlüssel in ihrer Handtasche.'],
    en: ['handbag', 'Her handbag matches her shoes.', 'She is looking for the key in her handbag.'],
    ru: ['сумочка', 'Её сумочка подходит по цвету к туфлям.', 'Она ищет ключ в сумочке.'],
  }),
  vocab('suitcase', ['suitcase', 'luggage', 'baggage'], {
    de: ['Koffer', 'Der Koffer ist für den Urlaub schon gepackt.', 'Am Flughafen warten wir auf unseren Koffer.'],
    en: ['suitcase', 'The suitcase is already packed for the vacation.', 'At the airport we are waiting for our suitcase.'],
    ru: ['чемодан', 'Чемодан для отпуска уже собран.', 'В аэропорту мы ждём наш чемодан.'],
  }),
  vocab('bag', ['bag', 'tote bag', 'shopping bag'], {
    de: ['Tasche', 'In ihrer Tasche ist immer alles Wichtige dabei.', 'Er trägt die Tasche über der Schulter.'],
    en: ['bag', 'Everything important is always in her bag.', 'He carries the bag over his shoulder.'],
    ru: ['сумка', 'В её сумке всегда есть всё самое важное.', 'Он несёт сумку на плече.'],
  }),
  vocab('umbrella', ['umbrella'], {
    de: ['Regenschirm', 'Bei Regen nimmt sie immer ihren Regenschirm mit.', 'Unter dem Regenschirm ist Platz für zwei.'],
    en: ['umbrella', 'She always takes her umbrella when it rains.', 'There is room for two under the umbrella.'],
    ru: ['зонт', 'В дождь она всегда берёт с собой зонт.', 'Под зонтом хватит места для двоих.'],
  }),
];
