import { VocabEntry } from '../../types/vocab';
import { vocab } from './defineVocab';

// Freizeit, Sport, Feste und Sportgeräte.
export const ACTIVITY_VOCAB: VocabEntry[] = [
  vocab('vacation', ['vacation', 'holiday', 'travel', 'tourism', 'leisure', 'safari', 'sightseeing'], {
    de: ['Urlaub', 'Im Urlaub schlafen wir jeden Tag lange.', 'Wir planen schon den nächsten Urlaub.'],
    en: ['vacation', 'On vacation we sleep in every day.', 'We are already planning the next vacation.'],
    ru: ['отпуск', 'В отпуске мы каждый день долго спим.', 'Мы уже планируем следующий отпуск.'],
  }),
  vocab('hiking', ['hiking', 'hike', 'hiker', 'trekking', 'backpacking', 'mountaineering'], {
    de: ['Wandern', 'Wandern ist ihr liebstes Hobby.', 'Zum Wandern brauchen wir gute Schuhe.'],
    en: ['hiking', 'Hiking is her favorite hobby.', 'We need good shoes for hiking.'],
    ru: ['поход', 'Походы — её любимое хобби.', 'Для похода нам нужна хорошая обувь.'],
  }),
  vocab('climbing', ['climbing', 'rock climbing', 'bouldering', 'climber'], {
    de: ['Klettern', 'Beim Klettern braucht man starke Arme.', 'Am Wochenende gehen wir in der Halle klettern.'],
    en: ['climbing', 'You need strong arms for climbing.', 'At the weekend we go climbing indoors.'],
    ru: ['скалолазание', 'Для скалолазания нужны сильные руки.', 'По выходным мы занимаемся скалолазанием в зале.'],
  }),
  vocab('camping', ['camping', 'campsite', 'campground'], {
    de: ['Camping', 'Beim Camping schlafen wir unter freiem Himmel.', 'Zum Camping nehmen wir einen Gaskocher mit.'],
    en: ['camping', 'When camping we sleep under the open sky.', 'We take a gas stove with us for camping.'],
    ru: ['кемпинг', 'В кемпинге мы спим под открытым небом.', 'В кемпинг мы берём с собой газовую горелку.'],
  }),
  vocab('swimming', ['swimming', 'swimmer', 'bathing'], {
    de: ['Schwimmen', 'Schwimmen im Meer macht sie glücklich.', 'Nach dem Schwimmen sind wir hungrig.'],
    en: ['swimming', 'Swimming in the sea makes her happy.', 'We are hungry after swimming.'],
    ru: ['плавание', 'Плавание в море делает её счастливой.', 'После плавания мы голодные.'],
  }),
  vocab('snorkeling', ['snorkeling', 'snorkelling', 'snorkel'], {
    de: ['Schnorcheln', 'Beim Schnorcheln sehen wir bunte Fische.', 'Zum Schnorcheln brauchen wir eine Taucherbrille.'],
    en: ['snorkeling', 'We see colorful fish while snorkeling.', 'We need a diving mask for snorkeling.'],
    ru: ['снорклинг', 'Во время снорклинга мы видим ярких рыб.', 'Для снорклинга нам нужна маска.'],
  }),
  vocab('diving', ['scuba diving', 'diving', 'diver', 'underwater', 'shipwreck', 'wetsuit'], {
    de: ['Tauchen', 'Beim Tauchen entdecken wir ein altes Schiffswrack.', 'Tauchen lernt man am besten in ruhigem Wasser.'],
    en: ['diving', 'While diving we discover an old shipwreck.', 'Diving is best learned in calm water.'],
    ru: ['дайвинг', 'Во время дайвинга мы находим старый затонувший корабль.', 'Дайвингу лучше всего учиться в спокойной воде.'],
  }),
  vocab('surfing', ['surfing', 'surfer', 'windsurfing', 'wakeboarding', 'bodyboarding', 'kitesurfing'], {
    de: ['Surfen', 'Beim Surfen fällt er oft ins Wasser.', 'Morgens sind die Wellen zum Surfen am besten.'],
    en: ['surfing', 'He often falls into the water while surfing.', 'The waves are best for surfing in the morning.'],
    ru: ['сёрфинг', 'Занимаясь сёрфингом, он часто падает в воду.', 'Утром волны лучше всего подходят для сёрфинга.'],
  }),
  vocab('sailing', ['sailing', 'regatta'], {
    de: ['Segeln', 'Beim Segeln kommt es auf den Wind an.', 'Am Wochenende gehen wir segeln.'],
    en: ['sailing', 'Sailing depends on the wind.', 'We go sailing at the weekend.'],
    ru: ['парусный спорт', 'В парусном спорте всё зависит от ветра.', 'По выходным мы ходим под парусом.'],
  }),
  vocab('fishing', ['fishing', 'angling', 'fishing rod', 'fisherman'], {
    de: ['Angeln', 'Am See geht er gern angeln.', 'Zum Angeln braucht man viel Geduld.'],
    en: ['fishing', 'He likes to go fishing at the lake.', 'Fishing requires a lot of patience.'],
    ru: ['рыбалка', 'Он любит ходить на рыбалку на озеро.', 'Рыбалка требует большого терпения.'],
  }),
  vocab('skiing', ['skiing', 'skier', 'ski slope', 'ski resort'], {
    de: ['Skifahren', 'Skifahren lernen die Kinder schon früh.', 'Nach dem Skifahren trinken wir heiße Schokolade.'],
    en: ['skiing', 'The children learn skiing early on.', 'After skiing we drink hot chocolate.'],
    ru: ['катание на лыжах', 'Дети рано учатся кататься на лыжах.', 'После катания на лыжах мы пьём горячий шоколад.'],
  }),
  vocab('sled', ['sled', 'sledding', 'sledge', 'toboggan'], {
    de: ['Schlitten', 'Die Kinder fahren mit dem Schlitten den Hügel hinunter.', 'Der Schlitten ist aus Holz.'],
    en: ['sled', 'The children ride the sled down the hill.', 'The sled is made of wood.'],
    ru: ['санки', 'Дети катаются на санках с горки.', 'Санки сделаны из дерева.'],
  }),
  vocab('cycling', ['cycling', 'cyclist', 'biking', 'mountain biking'], {
    de: ['Radfahren', 'Radfahren hält fit.', 'Beim Radfahren genießen wir die Landschaft.'],
    en: ['cycling', 'Cycling keeps you fit.', 'We enjoy the scenery while cycling.'],
    ru: ['велоспорт', 'Велоспорт помогает оставаться в форме.', 'Катаясь на велосипеде, мы любуемся пейзажем.'],
  }),
  vocab('running', ['running', 'jogging', 'runner', 'marathon', 'race'], {
    de: ['Laufen', 'Jeden Morgen geht sie eine Runde laufen.', 'Beim Laufen hört er gern Musik.'],
    en: ['running', 'She goes for a run every morning.', 'He likes listening to music while running.'],
    ru: ['бег', 'Каждое утро она выходит на пробежку.', 'Во время бега он любит слушать музыку.'],
  }),
  vocab('horse_riding', ['horseback riding', 'horse riding', 'equestrian', 'riding', 'rodeo'], {
    de: ['Reiten', 'Reiten lernt sie seit drei Jahren.', 'Beim Reiten trägt man einen Helm.'],
    en: ['horse riding', 'She has been learning horse riding for three years.', 'You wear a helmet when horse riding.'],
    ru: ['верховая езда', 'Она учится верховой езде уже три года.', 'Для верховой езды надевают шлем.'],
  }),
  vocab('yoga', ['yoga', 'meditation'], {
    de: ['Yoga', 'Morgens macht sie Yoga im Garten.', 'Yoga hilft ihm beim Entspannen.'],
    en: ['yoga', 'She does yoga in the garden in the morning.', 'Yoga helps him relax.'],
    ru: ['йога', 'По утрам она занимается йогой в саду.', 'Йога помогает ему расслабиться.'],
  }),
  vocab('cooking', ['cooking', 'chef', 'baking'], {
    de: ['Kochen', 'Kochen macht mit Freunden am meisten Spaß.', 'Beim Kochen probiert er immer wieder die Soße.'],
    en: ['cooking', 'Cooking is most fun with friends.', 'While cooking he keeps tasting the sauce.'],
    ru: ['готовка', 'Готовка с друзьями — самое весёлое занятие.', 'Во время готовки он то и дело пробует соус.'],
  }),
  vocab('sleep', ['sleep', 'sleeping', 'nap'], {
    de: ['Schlafen', 'Nach dem langen Tag freuen wir uns aufs Schlafen.', 'Beim Schlafen schnarcht er leise.'],
    en: ['sleep', 'After the long day we look forward to sleep.', 'He snores softly in his sleep.'],
    ru: ['сон', 'После долгого дня мы мечтаем о сне.', 'Во сне он тихо храпит.'],
  }),
  vocab('dancing', ['dance', 'dancing', 'dancer', 'ballroom', 'ballet'], {
    de: ['Tanzen', 'Tanzen macht ihr großen Spaß.', 'Beim Tanzen vergisst er alles um sich herum.'],
    en: ['dancing', 'She really enjoys dancing.', 'He forgets everything around him when dancing.'],
    ru: ['танцы', 'Ей очень нравятся танцы.', 'Во время танцев он забывает обо всём на свете.'],
  }),
  vocab('party', ['party', 'celebration', 'prom', 'festivity', 'festival'], {
    de: ['Party', 'Auf der Party tanzen alle bis spät in die Nacht.', 'Zur Party bringt jeder etwas zu essen mit.'],
    en: ['party', 'Everyone dances late into the night at the party.', 'Everyone brings something to eat to the party.'],
    ru: ['вечеринка', 'На вечеринке все танцуют до поздней ночи.', 'Каждый приносит на вечеринку что-нибудь поесть.'],
  }),
  vocab('birthday', ['birthday', 'birthday party'], {
    de: ['Geburtstag', 'Heute feiert sie ihren dreißigsten Geburtstag.', 'Zum Geburtstag singen alle ein Lied.'],
    en: ['birthday', 'Today she is celebrating her thirtieth birthday.', 'Everyone sings a song for the birthday.'],
    ru: ['день рождения', 'Сегодня она празднует свой тридцатый день рождения.', 'На день рождения все поют песню.'],
  }),
  vocab('christmas', ['christmas', 'christmas decoration', 'santa claus', 'advent'], {
    de: ['Weihnachten', 'An Weihnachten kommt die ganze Familie zusammen.', 'Zu Weihnachten backen wir Plätzchen.'],
    en: ['Christmas', 'The whole family gets together at Christmas.', 'We bake cookies at Christmas.'],
    ru: ['Рождество', 'На Рождество собирается вся семья.', 'На Рождество мы печём печенье.'],
  }),
  vocab('carnival', ['carnival', 'costume', 'parade', 'mardi gras'], {
    de: ['Karneval', 'Beim Karneval tragen alle bunte Kostüme.', 'Der Umzug zum Karneval zieht durch die Stadt.'],
    en: ['carnival', 'Everyone wears colorful costumes at the carnival.', 'The carnival parade moves through the city.'],
    ru: ['карнавал', 'На карнавале все носят яркие костюмы.', 'Карнавальное шествие проходит по городу.'],
  }),
  vocab('graduation', ['graduation', 'mortarboard', 'commencement'], {
    de: ['Abschlussfeier', 'Bei der Abschlussfeier werfen alle ihre Hüte in die Luft.', 'Die Eltern sind bei der Abschlussfeier sehr stolz.'],
    en: ['graduation', 'At the graduation everyone throws their caps in the air.', 'The parents are very proud at the graduation.'],
    ru: ['выпускной', 'На выпускном все подбрасывают шапочки в воздух.', 'Родители очень гордятся на выпускном.'],
  }),
  vocab('concert', ['concert', 'stage', 'music festival', 'live music', 'pop music'], {
    de: ['Konzert', 'Beim Konzert singen alle mit.', 'Das Konzert beginnt um acht Uhr.'],
    en: ['concert', 'Everyone sings along at the concert.', 'The concert starts at eight o’clock.'],
    ru: ['концерт', 'На концерте все подпевают.', 'Концерт начинается в восемь часов.'],
  }),
  vocab('musician', ['musician', 'singer', 'deejay', 'dj', 'band', 'orchestra'], {
    de: ['Musiker', 'Der Musiker spielt auf der Straße.', 'Der Musiker verbeugt sich vor dem Publikum.'],
    en: ['musician', 'The musician is playing in the street.', 'The musician bows to the audience.'],
    ru: ['музыкант', 'Музыкант играет на улице.', 'Музыкант кланяется публике.'],
  }),
  vocab('soccer', ['soccer', 'football game', 'soccer player'], {
    de: ['Fußball', 'Die Kinder spielen auf der Wiese Fußball.', 'Am Samstag schauen wir Fußball im Stadion.'],
    en: ['soccer', 'The children are playing soccer in the meadow.', 'On Saturday we watch soccer at the stadium.'],
    ru: ['футбол', 'Дети играют в футбол на лугу.', 'В субботу мы смотрим футбол на стадионе.'],
  }),
  vocab('ball', ['ball', 'sports ball', 'soccer ball', 'basketball', 'beach ball', 'volleyball'], {
    de: ['Ball', 'Die Kinder spielen mit einem bunten Ball.', 'Der Hund bringt den Ball zurück.'],
    en: ['ball', 'The children are playing with a colorful ball.', 'The dog brings the ball back.'],
    ru: ['мяч', 'Дети играют с ярким мячом.', 'Собака приносит мяч обратно.'],
  }),
  vocab('frisbee', ['frisbee', 'flying disc'], {
    de: ['Frisbee', 'Die Kinder werfen sich im Park ein Frisbee zu.', 'Der Hund fängt das Frisbee in der Luft.'],
    en: ['frisbee', 'The children throw a frisbee to each other in the park.', 'The dog catches the frisbee in midair.'],
    ru: ['фрисби', 'Дети бросают друг другу фрисби в парке.', 'Собака ловит фрисби в воздухе.'],
  }),
  vocab('skis', ['skis', 'ski'], {
    de: ['Skier', 'Sie schnallt ihre Skier an und fährt los.', 'Die Skier lehnen an der Hütte.'],
    en: ['skis', 'She buckles on her skis and heads off.', 'The skis are leaning against the hut.'],
    ru: ['лыжи', 'Она надевает лыжи и отправляется кататься.', 'Лыжи прислонены к домику.'],
  }),
  vocab('snowboard', ['snowboard', 'snowboarding', 'snowboarder'], {
    de: ['Snowboard', 'Er fährt gekonnt mit dem Snowboard den Hang hinunter.', 'Das Snowboard hat ein buntes Muster.'],
    en: ['snowboard', 'He skillfully rides his snowboard down the slope.', 'The snowboard has a colorful pattern.'],
    ru: ['сноуборд', 'Он умело спускается на сноуборде со склона.', 'У сноуборда яркий рисунок.'],
  }),
  vocab('kite', ['kite'], {
    de: ['Drachen', 'Der Drachen steigt hoch in den windigen Himmel.', 'Der Wind ist heute perfekt für den Drachen.'],
    en: ['kite', 'The kite rises high into the windy sky.', 'The wind is perfect for the kite today.'],
    ru: ['воздушный змей', 'Воздушный змей взлетает высоко в ветреное небо.', 'Сегодня ветер идеален для воздушного змея.'],
  }),
  vocab('baseball_bat', ['baseball bat'], {
    de: ['Baseballschläger', 'Er schwingt den Baseballschläger kräftig.', 'Der Baseballschläger ist aus Holz.'],
    en: ['baseball bat', 'He swings the baseball bat forcefully.', 'The baseball bat is made of wood.'],
    ru: ['бейсбольная бита', 'Он сильно замахивается бейсбольной битой.', 'Бейсбольная бита сделана из дерева.'],
  }),
  vocab('baseball_glove', ['baseball glove'], {
    de: ['Baseballhandschuh', 'Mit dem Baseballhandschuh fängt er den Ball sicher.', 'Der Baseballhandschuh ist aus braunem Leder.'],
    en: ['baseball glove', 'He catches the ball safely with his baseball glove.', 'The baseball glove is made of brown leather.'],
    ru: ['бейсбольная перчатка', 'Бейсбольной перчаткой он уверенно ловит мяч.', 'Бейсбольная перчатка сделана из коричневой кожи.'],
  }),
  vocab('skateboard', ['skateboard', 'skateboarder', 'skateboarding', 'longboard'], {
    de: ['Skateboard', 'Er übt neue Tricks auf seinem Skateboard.', 'Das Skateboard rollt den Hügel hinunter.'],
    en: ['skateboard', 'He practices new tricks on his skateboard.', 'The skateboard rolls down the hill.'],
    ru: ['скейтборд', 'Он отрабатывает новые трюки на скейтборде.', 'Скейтборд катится с холма.'],
  }),
  vocab('surfboard', ['surfboard', 'paddleboard'], {
    de: ['Surfbrett', 'Sie trägt ihr Surfbrett hinunter zum Strand.', 'Das Surfbrett ist länger als sie selbst.'],
    en: ['surfboard', 'She carries her surfboard down to the beach.', 'The surfboard is longer than she is.'],
    ru: ['доска для сёрфинга', 'Она несёт доску для сёрфинга на пляж.', 'Доска для сёрфинга длиннее её самой.'],
  }),
  vocab('tennis_racket', ['tennis racket', 'racket'], {
    de: ['Tennisschläger', 'Mit dem Tennisschläger schlägt sie den Ball übers Netz.', 'Der Tennisschläger liegt neben dem Netz.'],
    en: ['tennis racket', 'She hits the ball over the net with her tennis racket.', 'The tennis racket is lying next to the net.'],
    ru: ['теннисная ракетка', 'Теннисной ракеткой она отбивает мяч через сетку.', 'Теннисная ракетка лежит у сетки.'],
  }),
];
