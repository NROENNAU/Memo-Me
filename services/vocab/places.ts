import { VocabEntry } from '../../types/vocab';
import { vocab } from './defineVocab';

// Gebäude, Sehenswürdigkeiten, Stadt und Orte unterwegs.
export const PLACE_VOCAB: VocabEntry[] = [
  vocab('house', ['house', 'home', 'cottage', 'cabin', 'villa', 'residential', 'chalet'], {
    de: ['Haus', 'Das Haus hat einen großen Garten.', 'Vor dem Haus parkt ein rotes Auto.'],
    en: ['house', 'The house has a large garden.', 'A red car is parked in front of the house.'],
    ru: ['дом', 'У дома большой сад.', 'Перед домом стоит красная машина.'],
  }),
  vocab('building', ['building', 'architecture', 'office building', 'apartment building', 'facade', 'infrastructure'], {
    de: ['Gebäude', 'Das Gebäude ist über hundert Jahre alt.', 'In dem Gebäude gibt es zwölf Stockwerke.'],
    en: ['building', 'The building is over a hundred years old.', 'The building has twelve floors.'],
    ru: ['здание', 'Этому зданию больше ста лет.', 'В здании двенадцать этажей.'],
  }),
  vocab('skyscraper', ['skyscraper', 'high rise', 'tower block'], {
    de: ['Wolkenkratzer', 'Der Wolkenkratzer spiegelt die Wolken.', 'Vom Wolkenkratzer aus sieht man die ganze Stadt.'],
    en: ['skyscraper', 'The skyscraper reflects the clouds.', 'You can see the whole city from the skyscraper.'],
    ru: ['небоскрёб', 'В небоскрёбе отражаются облака.', 'С небоскрёба виден весь город.'],
  }),
  vocab('tower', ['tower', 'clock tower', 'bell tower', 'spire'], {
    de: ['Turm', 'Wir steigen die Treppen im Turm hinauf.', 'Der Turm ist schon von weitem zu sehen.'],
    en: ['tower', 'We climb the stairs in the tower.', 'The tower can be seen from far away.'],
    ru: ['башня', 'Мы поднимаемся по лестнице в башне.', 'Башню видно издалека.'],
  }),
  vocab('skyline', ['skyline', 'cityscape'], {
    de: ['Skyline', 'Die Skyline leuchtet in der Nacht.', 'Vom Fluss aus hat man den besten Blick auf die Skyline.'],
    en: ['skyline', 'The skyline lights up at night.', 'The river offers the best view of the skyline.'],
    ru: ['силуэт города', 'Ночью силуэт города сияет огнями.', 'С реки открывается лучший вид на силуэт города.'],
  }),
  vocab('city', ['city', 'downtown', 'urban', 'town', 'metropolis', 'old town'], {
    de: ['Stadt', 'Die Stadt ist am Abend voller Leben.', 'Wir erkunden die Stadt zu Fuß.'],
    en: ['city', 'The city is full of life in the evening.', 'We explore the city on foot.'],
    ru: ['город', 'Вечером город полон жизни.', 'Мы осматриваем город пешком.'],
  }),
  vocab('village', ['village', 'hamlet'], {
    de: ['Dorf', 'Das Dorf liegt am Fuß des Berges.', 'Im Dorf kennt jeder jeden.'],
    en: ['village', 'The village lies at the foot of the mountain.', 'Everyone knows everyone in the village.'],
    ru: ['деревня', 'Деревня лежит у подножия горы.', 'В деревне все друг друга знают.'],
  }),
  vocab('road', ['road', 'street', 'highway', 'asphalt', 'motorway', 'alley', 'sidewalk', 'crosswalk'], {
    de: ['Straße', 'Die Straße war an diesem Morgen fast leer.', 'Schau nach links und rechts, bevor du über die Straße gehst.'],
    en: ['road', 'The road was almost empty that morning.', 'Look left and right before you cross the road.'],
    ru: ['дорога', 'Дорога тем утром была почти пустой.', 'Посмотри налево и направо, прежде чем переходить дорогу.'],
  }),
  vocab('path', ['path', 'trail', 'pathway', 'hiking trail', 'dirt road', 'footpath', 'walkway', 'dirt track'], {
    de: ['Weg', 'Der Weg führt durch den Wald zum See.', 'Auf dem schmalen Weg gehen wir hintereinander.'],
    en: ['path', 'The path leads through the forest to the lake.', 'We walk single file on the narrow path.'],
    ru: ['тропинка', 'Тропинка ведёт через лес к озеру.', 'По узкой тропинке мы идём друг за другом.'],
  }),
  vocab('bridge', ['bridge', 'footbridge', 'suspension bridge', 'viaduct'], {
    de: ['Brücke', 'Die Brücke führt über den Fluss.', 'Von der Brücke aus sehen wir die Boote.'],
    en: ['bridge', 'The bridge leads across the river.', 'From the bridge we can see the boats.'],
    ru: ['мост', 'Мост ведёт через реку.', 'С моста мы видим лодки.'],
  }),
  vocab('stairs', ['stairs', 'staircase', 'steps', 'stairway', 'handrail'], {
    de: ['Treppe', 'Die Treppe führt hinunter zum Strand.', 'Er läuft die Treppe zwei Stufen auf einmal hinauf.'],
    en: ['stairs', 'The stairs lead down to the beach.', 'He runs up the stairs two steps at a time.'],
    ru: ['лестница', 'Лестница ведёт вниз к пляжу.', 'Он взбегает по лестнице через ступеньку.'],
  }),
  vocab('roof', ['roof', 'rooftop', 'tile', 'tiles'], {
    de: ['Dach', 'Auf dem Dach sitzt eine Katze.', 'Das Dach ist mit roten Ziegeln gedeckt.'],
    en: ['roof', 'A cat is sitting on the roof.', 'The roof is covered with red tiles.'],
    ru: ['крыша', 'На крыше сидит кошка.', 'Крыша покрыта красной черепицей.'],
  }),
  vocab('wall', ['wall', 'brick wall', 'brick', 'stone wall', 'graffiti'], {
    de: ['Mauer', 'Die alte Mauer ist mit Efeu bewachsen.', 'Wir sitzen auf der Mauer und essen Eis.'],
    en: ['wall', 'The old wall is covered in ivy.', 'We sit on the wall and eat ice cream.'],
    ru: ['стена', 'Старая стена увита плющом.', 'Мы сидим на стене и едим мороженое.'],
  }),
  vocab('fence', ['fence', 'railing', 'picket fence'], {
    de: ['Zaun', 'Der Zaun ist frisch gestrichen.', 'Das Pferd schaut über den Zaun.'],
    en: ['fence', 'The fence has just been painted.', 'The horse looks over the fence.'],
    ru: ['забор', 'Забор только что покрасили.', 'Лошадь смотрит через забор.'],
  }),
  vocab('gate', ['gate', 'archway', 'arch'], {
    de: ['Tor', 'Das Tor zum Garten steht offen.', 'Hinter dem großen Tor liegt eine Burg.'],
    en: ['gate', 'The garden gate is open.', 'A castle lies behind the big gate.'],
    ru: ['ворота', 'Ворота в сад открыты.', 'За большими воротами стоит замок.'],
  }),
  vocab('door', ['door', 'front door', 'doorway', 'entrance'], {
    de: ['Tür', 'Bitte mach die Tür leise zu.', 'Die Tür ist blau gestrichen.'],
    en: ['door', 'Please close the door quietly.', 'The door is painted blue.'],
    ru: ['дверь', 'Пожалуйста, закрой дверь тихо.', 'Дверь покрашена в синий цвет.'],
  }),
  vocab('window', ['window', 'windowsill', 'shutter', 'shutters'], {
    de: ['Fenster', 'Durch das Fenster sieht man den ganzen Garten.', 'Sie öffnet das Fenster und lässt frische Luft herein.'],
    en: ['window', 'You can see the whole garden through the window.', 'She opens the window and lets in fresh air.'],
    ru: ['окно', 'Через окно виден весь сад.', 'Она открывает окно и впускает свежий воздух.'],
  }),
  vocab('balcony', ['balcony', 'terrace', 'patio'], {
    de: ['Balkon', 'Wir frühstücken auf dem Balkon.', 'Auf dem Balkon stehen viele Blumentöpfe.'],
    en: ['balcony', 'We have breakfast on the balcony.', 'There are many flower pots on the balcony.'],
    ru: ['балкон', 'Мы завтракаем на балконе.', 'На балконе стоит много цветочных горшков.'],
  }),
  vocab('church', ['church', 'chapel', 'cathedral', 'basilica'], {
    de: ['Kirche', 'Die Kirche steht mitten im Dorf.', 'Die Glocken der Kirche läuten am Sonntag.'],
    en: ['church', 'The church stands in the middle of the village.', 'The church bells ring on Sunday.'],
    ru: ['церковь', 'Церковь стоит в центре деревни.', 'По воскресеньям звонят колокола церкви.'],
  }),
  vocab('castle', ['castle', 'fortress', 'fort', 'citadel'], {
    de: ['Burg', 'Die Burg thront hoch über dem Fluss.', 'In der Burg gibt es ein kleines Museum.'],
    en: ['castle', 'The castle towers high above the river.', 'There is a small museum in the castle.'],
    ru: ['замок', 'Замок возвышается высоко над рекой.', 'В замке есть небольшой музей.'],
  }),
  vocab('palace', ['palace', 'mansion'], {
    de: ['Palast', 'Der Palast hat hunderte Zimmer.', 'Vor dem Palast stehen Wachen.'],
    en: ['palace', 'The palace has hundreds of rooms.', 'Guards stand in front of the palace.'],
    ru: ['дворец', 'Во дворце сотни комнат.', 'Перед дворцом стоит стража.'],
  }),
  vocab('temple', ['temple', 'shrine', 'pagoda'], {
    de: ['Tempel', 'Vor dem Tempel ziehen wir die Schuhe aus.', 'Der Tempel ist über tausend Jahre alt.'],
    en: ['temple', 'We take off our shoes in front of the temple.', 'The temple is over a thousand years old.'],
    ru: ['храм', 'Перед храмом мы снимаем обувь.', 'Храму больше тысячи лет.'],
  }),
  vocab('mosque', ['mosque', 'minaret'], {
    de: ['Moschee', 'Die Moschee hat zwei hohe Minarette.', 'Die Kuppel der Moschee glänzt golden.'],
    en: ['mosque', 'The mosque has two tall minarets.', 'The dome of the mosque shines golden.'],
    ru: ['мечеть', 'У мечети два высоких минарета.', 'Купол мечети сияет золотом.'],
  }),
  vocab('monument', ['monument', 'memorial', 'landmark', 'obelisk'], {
    de: ['Denkmal', 'Das Denkmal erinnert an einen berühmten Dichter.', 'Vor dem Denkmal machen viele Touristen Fotos.'],
    en: ['monument', 'The monument commemorates a famous poet.', 'Many tourists take photos in front of the monument.'],
    ru: ['памятник', 'Памятник посвящён знаменитому поэту.', 'Перед памятником многие туристы фотографируются.'],
  }),
  vocab('statue', ['statue', 'sculpture'], {
    de: ['Statue', 'Die Statue steht mitten auf dem Platz.', 'Die Statue ist aus weißem Marmor.'],
    en: ['statue', 'The statue stands in the middle of the square.', 'The statue is made of white marble.'],
    ru: ['статуя', 'Статуя стоит посреди площади.', 'Статуя сделана из белого мрамора.'],
  }),
  vocab('fountain', ['fountain'], {
    de: ['Brunnen', 'Die Kinder spielen am Brunnen.', 'Wir werfen eine Münze in den Brunnen.'],
    en: ['fountain', 'The children are playing at the fountain.', 'We throw a coin into the fountain.'],
    ru: ['фонтан', 'Дети играют у фонтана.', 'Мы бросаем монетку в фонтан.'],
  }),
  vocab('square', ['square', 'plaza', 'town square', 'piazza'], {
    de: ['Platz', 'Auf dem Platz spielt eine Band.', 'Rund um den Platz gibt es viele Cafés.'],
    en: ['square', 'A band is playing on the square.', 'There are many cafés around the square.'],
    ru: ['площадь', 'На площади играет группа.', 'Вокруг площади много кафе.'],
  }),
  vocab('museum', ['museum', 'gallery', 'exhibition'], {
    de: ['Museum', 'Im Museum hängen berühmte Gemälde.', 'Das Museum ist montags geschlossen.'],
    en: ['museum', 'Famous paintings hang in the museum.', 'The museum is closed on Mondays.'],
    ru: ['музей', 'В музее висят знаменитые картины.', 'По понедельникам музей закрыт.'],
  }),
  vocab('ruins', ['ruins', 'ruin', 'archaeological site', 'ancient'], {
    de: ['Ruine', 'Von der alten Burg ist nur eine Ruine übrig.', 'Wir klettern zwischen den Mauern der Ruine herum.'],
    en: ['ruins', 'Only ruins are left of the old castle.', 'We climb around between the walls of the ruins.'],
    ru: ['руины', 'От старого замка остались только руины.', 'Мы лазаем между стенами руин.'],
  }),
  vocab('lighthouse', ['lighthouse', 'beacon'], {
    de: ['Leuchtturm', 'Der Leuchtturm steht am Ende der Mole.', 'Nachts blinkt das Licht des Leuchtturms.'],
    en: ['lighthouse', 'The lighthouse stands at the end of the breakwater.', 'At night the lighthouse’s light flashes.'],
    ru: ['маяк', 'Маяк стоит в конце мола.', 'Ночью мигает свет маяка.'],
  }),
  vocab('harbor', ['harbor', 'harbour', 'port', 'marina'], {
    de: ['Hafen', 'Im Hafen liegen viele Fischerboote.', 'Am Abend spazieren wir durch den Hafen.'],
    en: ['harbor', 'Many fishing boats are in the harbor.', 'In the evening we stroll through the harbor.'],
    ru: ['порт', 'В порту стоит много рыбацких лодок.', 'Вечером мы гуляем по порту.'],
  }),
  vocab('pier', ['pier', 'dock', 'jetty', 'boardwalk', 'wharf'], {
    de: ['Steg', 'Wir sitzen am Ende des Stegs und lassen die Beine baumeln.', 'Das Boot ist am Steg festgebunden.'],
    en: ['pier', 'We sit at the end of the pier, dangling our legs.', 'The boat is tied to the pier.'],
    ru: ['причал', 'Мы сидим на краю причала и болтаем ногами.', 'Лодка привязана к причалу.'],
  }),
  vocab('dam', ['dam'], {
    de: ['Staudamm', 'Der Staudamm hält das Wasser des Sees zurück.', 'Über den Staudamm führt eine Straße.'],
    en: ['dam', 'The dam holds back the water of the lake.', 'A road runs across the dam.'],
    ru: ['плотина', 'Плотина сдерживает воду озера.', 'По плотине проходит дорога.'],
  }),
  vocab('stadium', ['stadium', 'arena'], {
    de: ['Stadion', 'Das Stadion ist bis auf den letzten Platz gefüllt.', 'Vor dem Stadion warten tausende Fans.'],
    en: ['stadium', 'The stadium is filled to the last seat.', 'Thousands of fans are waiting outside the stadium.'],
    ru: ['стадион', 'Стадион заполнен до последнего места.', 'Тысячи болельщиков ждут у стадиона.'],
  }),
  vocab('playground', ['playground', 'swing', 'slide', 'sandbox'], {
    de: ['Spielplatz', 'Die Kinder toben auf dem Spielplatz.', 'Auf dem Spielplatz gibt es eine große Rutsche.'],
    en: ['playground', 'The children are romping on the playground.', 'There is a big slide on the playground.'],
    ru: ['детская площадка', 'Дети резвятся на детской площадке.', 'На детской площадке есть большая горка.'],
  }),
  vocab('market', ['market', 'marketplace', 'bazaar', 'market stall', 'farmers market'], {
    de: ['Markt', 'Auf dem Markt kaufen wir frisches Gemüse.', 'Samstags ist der Markt besonders voll.'],
    en: ['market', 'We buy fresh vegetables at the market.', 'The market is especially busy on Saturdays.'],
    ru: ['рынок', 'На рынке мы покупаем свежие овощи.', 'По субботам на рынке особенно много людей.'],
  }),
  vocab('shop', ['shop', 'store', 'supermarket', 'grocery store', 'boutique', 'shopping', 'shop window'], {
    de: ['Geschäft', 'Das kleine Geschäft verkauft Souvenirs.', 'Das Geschäft öffnet um neun Uhr.'],
    en: ['shop', 'The little shop sells souvenirs.', 'The shop opens at nine o’clock.'],
    ru: ['магазин', 'Маленький магазин продаёт сувениры.', 'Магазин открывается в девять часов.'],
  }),
  vocab('restaurant', ['restaurant', 'bistro', 'diner', 'eatery', 'menu'], {
    de: ['Restaurant', 'Wir haben einen Tisch im Restaurant reserviert.', 'Das Restaurant hat eine schöne Terrasse.'],
    en: ['restaurant', 'We booked a table at the restaurant.', 'The restaurant has a lovely terrace.'],
    ru: ['ресторан', 'Мы забронировали столик в ресторане.', 'У ресторана красивая терраса.'],
  }),
  vocab('cafe', ['cafe', 'coffee shop', 'coffeehouse'], {
    de: ['Café', 'Im Café trinken wir einen Cappuccino.', 'Das kleine Café liegt an der Ecke.'],
    en: ['café', 'We drink a cappuccino at the café.', 'The small café is on the corner.'],
    ru: ['кафе', 'В кафе мы пьём капучино.', 'Маленькое кафе находится на углу.'],
  }),
  vocab('bar', ['bar', 'pub', 'nightclub', 'tavern'], {
    de: ['Bar', 'Am Abend treffen wir uns in einer Bar.', 'Der Barkeeper mixt Cocktails hinter der Bar.'],
    en: ['bar', 'We meet at a bar in the evening.', 'The bartender mixes cocktails behind the bar.'],
    ru: ['бар', 'Вечером мы встречаемся в баре.', 'Бармен смешивает коктейли за стойкой бара.'],
  }),
  vocab('hotel', ['hotel', 'resort', 'hostel', 'motel'], {
    de: ['Hotel', 'Unser Hotel liegt direkt am Strand.', 'Im Hotel gibt es einen großen Pool.'],
    en: ['hotel', 'Our hotel is right on the beach.', 'There is a large pool at the hotel.'],
    ru: ['отель', 'Наш отель находится прямо на пляже.', 'В отеле есть большой бассейн.'],
  }),
  vocab('pool', ['pool', 'swimming pool', 'infinity pool'], {
    de: ['Pool', 'Die Kinder springen in den Pool.', 'Am Pool stehen Liegestühle.'],
    en: ['swimming pool', 'The children jump into the swimming pool.', 'There are deck chairs by the swimming pool.'],
    ru: ['бассейн', 'Дети прыгают в бассейн.', 'У бассейна стоят шезлонги.'],
  }),
  vocab('aquarium', ['aquarium', 'fish tank'], {
    de: ['Aquarium', 'Im Aquarium schwimmen bunte Fische.', 'Das Kind drückt die Nase an die Scheibe des Aquariums.'],
    en: ['aquarium', 'Colorful fish swim in the aquarium.', 'The child presses its nose against the glass of the aquarium.'],
    ru: ['аквариум', 'В аквариуме плавают яркие рыбы.', 'Ребёнок прижимается носом к стеклу аквариума.'],
  }),
  vocab('zoo', ['zoo', 'safari park', 'cage', 'enclosure'], {
    de: ['Zoo', 'Im Zoo schauen wir den Affen zu.', 'Am Wochenende gehen wir mit den Kindern in den Zoo.'],
    en: ['zoo', 'At the zoo we watch the monkeys.', 'At the weekend we take the children to the zoo.'],
    ru: ['зоопарк', 'В зоопарке мы наблюдаем за обезьянами.', 'В выходные мы ведём детей в зоопарк.'],
  }),
  vocab('farm', ['farm', 'ranch', 'farmhouse', 'farmyard'], {
    de: ['Bauernhof', 'Auf dem Bauernhof gibt es Kühe und Hühner.', 'Im Urlaub wohnen wir auf einem Bauernhof.'],
    en: ['farm', 'There are cows and chickens on the farm.', 'On vacation we stay on a farm.'],
    ru: ['ферма', 'На ферме есть коровы и куры.', 'В отпуске мы живём на ферме.'],
  }),
  vocab('barn', ['barn', 'stable', 'hay', 'haystack'], {
    de: ['Scheune', 'In der Scheune lagert das Heu.', 'Die rote Scheune steht am Feldrand.'],
    en: ['barn', 'The hay is stored in the barn.', 'The red barn stands at the edge of the field.'],
    ru: ['амбар', 'В амбаре хранится сено.', 'Красный амбар стоит на краю поля.'],
  }),
  vocab('factory', ['factory', 'industry', 'power plant', 'industrial', 'construction'], {
    de: ['Fabrik', 'In der Fabrik werden Autos gebaut.', 'Aus dem Schornstein der Fabrik steigt Rauch.'],
    en: ['factory', 'Cars are built in the factory.', 'Smoke rises from the factory chimney.'],
    ru: ['завод', 'На заводе собирают машины.', 'Из трубы завода идёт дым.'],
  }),
  vocab('ferris_wheel', ['ferris wheel'], {
    de: ['Riesenrad', 'Oben im Riesenrad haben wir eine tolle Aussicht.', 'Das Riesenrad dreht sich ganz langsam.'],
    en: ['ferris wheel', 'We have a great view from the top of the ferris wheel.', 'The ferris wheel turns very slowly.'],
    ru: ['колесо обозрения', 'С вершины колеса обозрения открывается отличный вид.', 'Колесо обозрения вращается очень медленно.'],
  }),
  vocab('amusement_park', ['amusement park', 'theme park', 'funfair', 'roller coaster', 'carousel'], {
    de: ['Freizeitpark', 'Im Freizeitpark fahren wir Achterbahn.', 'Der Freizeitpark öffnet um neun Uhr.'],
    en: ['amusement park', 'We ride the roller coaster at the amusement park.', 'The amusement park opens at nine o’clock.'],
    ru: ['парк развлечений', 'В парке развлечений мы катаемся на американских горках.', 'Парк развлечений открывается в девять часов.'],
  }),
  vocab('circus', ['circus', 'clown', 'juggling'], {
    de: ['Zirkus', 'Im Zirkus tritt ein lustiger Clown auf.', 'Das Zelt des Zirkus ist rot und gelb gestreift.'],
    en: ['circus', 'A funny clown performs at the circus.', 'The circus tent has red and yellow stripes.'],
    ru: ['цирк', 'В цирке выступает весёлый клоун.', 'Шатёр цирка в красную и жёлтую полоску.'],
  }),
  vocab('tent', ['tent', 'camping tent'], {
    de: ['Zelt', 'Wir bauen das Zelt am See auf.', 'Nachts regnet es aufs Zelt.'],
    en: ['tent', 'We pitch the tent by the lake.', 'At night it rains on the tent.'],
    ru: ['палатка', 'Мы ставим палатку у озера.', 'Ночью дождь стучит по палатке.'],
  }),
  vocab('school', ['school', 'classroom', 'class', 'blackboard', 'whiteboard', 'chalkboard'], {
    de: ['Schule', 'Die Schule beginnt um acht Uhr.', 'Die Kinder laufen gemeinsam zur Schule.'],
    en: ['school', 'School starts at eight o’clock.', 'The children walk to school together.'],
    ru: ['школа', 'Занятия в школе начинаются в восемь часов.', 'Дети вместе идут в школу.'],
  }),
  vocab('airport', ['airport', 'terminal', 'runway', 'airfield'], {
    de: ['Flughafen', 'Am Flughafen ist heute viel los.', 'Wir holen sie am Flughafen ab.'],
    en: ['airport', 'The airport is very busy today.', 'We pick her up at the airport.'],
    ru: ['аэропорт', 'Сегодня в аэропорту много людей.', 'Мы встречаем её в аэропорту.'],
  }),
  vocab('train_station', ['train station', 'railway station', 'platform'], {
    de: ['Bahnhof', 'Der Zug fährt pünktlich in den Bahnhof ein.', 'Am Bahnhof kaufen wir die Fahrkarten.'],
    en: ['train station', 'The train arrives at the station on time.', 'We buy the tickets at the train station.'],
    ru: ['вокзал', 'Поезд прибывает на вокзал вовремя.', 'На вокзале мы покупаем билеты.'],
  }),
];
