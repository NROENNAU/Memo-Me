import { VocabEntry } from '../../types/vocab';
import { vocab } from './defineVocab';

// Räume, Möbel, Haushalt, Geschirr und Elektronik.
export const HOME_VOCAB: VocabEntry[] = [
  vocab('kitchen', ['kitchen', 'countertop', 'kitchen counter', 'cookware', 'cookware and bakeware', 'pot', 'pan'], {
    de: ['Küche', 'In der Küche duftet es nach frischem Brot.', 'Wir kochen gemeinsam in der Küche.'],
    en: ['kitchen', 'The kitchen smells of fresh bread.', 'We cook together in the kitchen.'],
    ru: ['кухня', 'На кухне пахнет свежим хлебом.', 'Мы вместе готовим на кухне.'],
  }),
  vocab('bedroom', ['bedroom', 'nightstand', 'bedside table'], {
    de: ['Schlafzimmer', 'Das Schlafzimmer hat ein großes Fenster.', 'Im Schlafzimmer ist es ruhig und dunkel.'],
    en: ['bedroom', 'The bedroom has a big window.', 'It is quiet and dark in the bedroom.'],
    ru: ['спальня', 'В спальне большое окно.', 'В спальне тихо и темно.'],
  }),
  vocab('bathroom', ['bathroom', 'shower', 'bathtub', 'bath'], {
    de: ['Badezimmer', 'Das Badezimmer ist hell gefliest.', 'Morgens ist das Badezimmer immer besetzt.'],
    en: ['bathroom', 'The bathroom has light tiles.', 'The bathroom is always occupied in the morning.'],
    ru: ['ванная', 'В ванной светлая плитка.', 'Утром ванная всегда занята.'],
  }),
  vocab('living_room', ['living room', 'lounge', 'interior', 'interior design'], {
    de: ['Wohnzimmer', 'Im Wohnzimmer steht ein großes Sofa.', 'Abends spielen wir im Wohnzimmer Karten.'],
    en: ['living room', 'There is a big couch in the living room.', 'In the evening we play cards in the living room.'],
    ru: ['гостиная', 'В гостиной стоит большой диван.', 'Вечером мы играем в карты в гостиной.'],
  }),
  vocab('table', ['table', 'dining table', 'diningtable', 'coffee table', 'picnic table'], {
    de: ['Tisch', 'Das Essen steht schon auf dem Tisch.', 'Wir sitzen alle zusammen am Tisch.'],
    en: ['table', 'The food is already on the table.', 'We are all sitting together at the table.'],
    ru: ['стол', 'Еда уже на столе.', 'Мы все вместе сидим за столом.'],
  }),
  vocab('desk', ['desk', 'writing desk', 'workspace', 'office'], {
    de: ['Schreibtisch', 'Auf dem Schreibtisch liegen viele Papiere.', 'Sie arbeitet jeden Tag am Schreibtisch.'],
    en: ['desk', 'There are lots of papers on the desk.', 'She works at the desk every day.'],
    ru: ['письменный стол', 'На письменном столе лежит много бумаг.', 'Она каждый день работает за письменным столом.'],
  }),
  vocab('chair', ['chair', 'seat', 'stool', 'chairs'], {
    de: ['Stuhl', 'Der Stuhl steht direkt am Fenster.', 'Er stellt sich auf einen Stuhl, um die Glühbirne zu wechseln.'],
    en: ['chair', 'The chair stands right by the window.', 'He stands on a chair to change the light bulb.'],
    ru: ['стул', 'Стул стоит прямо у окна.', 'Он встаёт на стул, чтобы поменять лампочку.'],
  }),
  vocab('armchair', ['armchair', 'recliner', 'armrest'], {
    de: ['Sessel', 'Opa sitzt gemütlich im Sessel.', 'Der Sessel steht neben dem Kamin.'],
    en: ['armchair', 'Grandpa sits comfortably in the armchair.', 'The armchair is next to the fireplace.'],
    ru: ['кресло', 'Дедушка уютно сидит в кресле.', 'Кресло стоит рядом с камином.'],
  }),
  vocab('couch', ['couch', 'sofa', 'loveseat'], {
    de: ['Sofa', 'Am Abend entspannt sie sich auf dem Sofa.', 'Auf dem Sofa liegen viele Kissen.'],
    en: ['couch', 'In the evening she relaxes on the couch.', 'There are lots of cushions on the couch.'],
    ru: ['диван', 'Вечером она отдыхает на диване.', 'На диване лежит много подушек.'],
  }),
  vocab('bed', ['bed', 'mattress', 'bunk bed', 'bedding', 'bed sheet'], {
    de: ['Bett', 'Am Wochenende bleiben wir lange im Bett.', 'Das Bett ist frisch bezogen.'],
    en: ['bed', 'On weekends we stay in bed for a long time.', 'The bed has fresh sheets.'],
    ru: ['кровать', 'По выходным мы долго остаёмся в кровати.', 'На кровати свежее бельё.'],
  }),
  vocab('pillow', ['pillow', 'cushion', 'pillows'], {
    de: ['Kissen', 'Das Kissen ist weich und flauschig.', 'Sie legt sich ein Kissen in den Rücken.'],
    en: ['pillow', 'The pillow is soft and fluffy.', 'She puts a pillow behind her back.'],
    ru: ['подушка', 'Подушка мягкая и пушистая.', 'Она подкладывает подушку под спину.'],
  }),
  vocab('blanket', ['blanket', 'quilt', 'duvet', 'quilting'], {
    de: ['Decke', 'Abends kuscheln wir uns in eine warme Decke.', 'Die Decke liegt auf dem Sofa.'],
    en: ['blanket', 'In the evening we snuggle up in a warm blanket.', 'The blanket is on the couch.'],
    ru: ['плед', 'Вечером мы укутываемся в тёплый плед.', 'Плед лежит на диване.'],
  }),
  vocab('curtain', ['curtain', 'curtains', 'drapes', 'blinds'], {
    de: ['Vorhang', 'Der Vorhang bewegt sich im Wind.', 'Morgens zieht sie den Vorhang auf.'],
    en: ['curtain', 'The curtain moves in the wind.', 'In the morning she opens the curtain.'],
    ru: ['штора', 'Штора колышется на ветру.', 'Утром она открывает штору.'],
  }),
  vocab('shelf', ['shelf', 'shelves', 'bookshelf', 'bookcase', 'shelving', 'cabinetry', 'cupboard', 'cabinet'], {
    de: ['Regal', 'Im Regal stehen viele Bücher.', 'Er baut ein neues Regal auf.'],
    en: ['shelf', 'There are many books on the shelf.', 'He is putting up a new shelf.'],
    ru: ['полка', 'На полке стоит много книг.', 'Он вешает новую полку.'],
  }),
  vocab('drawer', ['drawer', 'dresser', 'chest of drawers'], {
    de: ['Schublade', 'Die Löffel liegen in der Schublade.', 'Die Schublade klemmt ein bisschen.'],
    en: ['drawer', 'The spoons are in the drawer.', 'The drawer sticks a little.'],
    ru: ['ящик', 'Ложки лежат в ящике.', 'Ящик немного заедает.'],
  }),
  vocab('lamp', ['lamp', 'lampshade', 'table lamp', 'floor lamp', 'chandelier', 'light fixture', 'lantern', 'light bulb'], {
    de: ['Lampe', 'Die Lampe auf dem Nachttisch ist noch an.', 'Die Lampe wirft ein warmes Licht.'],
    en: ['lamp', 'The lamp on the nightstand is still on.', 'The lamp casts a warm light.'],
    ru: ['лампа', 'Лампа на тумбочке всё ещё горит.', 'Лампа даёт тёплый свет.'],
  }),
  vocab('candle', ['candle', 'candles', 'candlelight', 'tealight'], {
    de: ['Kerze', 'Auf dem Kuchen brannten zehn Kerzen.', 'Die Kerze verbreitet einen angenehmen Duft.'],
    en: ['candle', 'Ten candles were burning on the cake.', 'The candle gives off a pleasant scent.'],
    ru: ['свеча', 'На торте горело десять свечей.', 'Свеча распространяет приятный аромат.'],
  }),
  vocab('vase', ['vase'], {
    de: ['Vase', 'Frische Blumen stehen in der Vase.', 'Die Vase ist aus blauem Glas.'],
    en: ['vase', 'Fresh flowers stand in the vase.', 'The vase is made of blue glass.'],
    ru: ['ваза', 'Свежие цветы стоят в вазе.', 'Ваза сделана из синего стекла.'],
  }),
  vocab('potted_plant', ['potted plant', 'pottedplant', 'houseplant', 'flowerpot', 'planter'], {
    de: ['Topfpflanze', 'Die Topfpflanze steht am hellen Fenster.', 'Die Topfpflanze muss einmal pro Woche gegossen werden.'],
    en: ['potted plant', 'The potted plant stands by the bright window.', 'The potted plant needs watering once a week.'],
    ru: ['комнатное растение', 'Комнатное растение стоит у светлого окна.', 'Комнатное растение нужно поливать раз в неделю.'],
  }),
  vocab('mirror', ['mirror'], {
    de: ['Spiegel', 'Sie schaut in den Spiegel.', 'Der Spiegel hängt im Flur.'],
    en: ['mirror', 'She looks in the mirror.', 'The mirror hangs in the hallway.'],
    ru: ['зеркало', 'Она смотрит в зеркало.', 'Зеркало висит в прихожей.'],
  }),
  vocab('carpet', ['carpet', 'rug', 'doormat'], {
    de: ['Teppich', 'Der Teppich ist weich unter den Füßen.', 'Die Katze liegt auf dem Teppich.'],
    en: ['carpet', 'The carpet is soft underfoot.', 'The cat is lying on the carpet.'],
    ru: ['ковёр', 'Ковёр мягкий под ногами.', 'Кошка лежит на ковре.'],
  }),
  vocab('painting', ['painting', 'poster', 'picture frame', 'artwork', 'art', 'watercolor paint', 'drawing', 'mural'], {
    de: ['Bild', 'An der Wand hängt ein großes Bild.', 'Das Bild zeigt eine Landschaft am Meer.'],
    en: ['painting', 'A large painting hangs on the wall.', 'The painting shows a landscape by the sea.'],
    ru: ['картина', 'На стене висит большая картина.', 'На картине изображён морской пейзаж.'],
  }),
  vocab('clock', ['clock', 'wall clock', 'alarm clock'], {
    de: ['Uhr', 'Die Uhr an der Wand geht fünf Minuten vor.', 'Die Uhr am Bahnhof zeigt genau zwölf.'],
    en: ['clock', 'The clock on the wall is five minutes fast.', 'The station clock shows exactly twelve.'],
    ru: ['часы', 'Часы на стене спешат на пять минут.', 'Часы на вокзале показывают ровно двенадцать.'],
  }),
  vocab('fireplace', ['fireplace', 'hearth', 'wood stove'], {
    de: ['Kamin', 'Im Kamin knistert ein Feuer.', 'Vor dem Kamin ist es schön warm.'],
    en: ['fireplace', 'A fire crackles in the fireplace.', 'It is nice and warm in front of the fireplace.'],
    ru: ['камин', 'В камине потрескивает огонь.', 'Перед камином тепло и уютно.'],
  }),
  vocab('towel', ['towel', 'beach towel', 'bath towel'], {
    de: ['Handtuch', 'Das Handtuch liegt am Strand in der Sonne.', 'Nach dem Duschen nimmt er ein frisches Handtuch.'],
    en: ['towel', 'The towel is lying in the sun on the beach.', 'After showering he takes a fresh towel.'],
    ru: ['полотенце', 'Полотенце лежит на солнце на пляже.', 'После душа он берёт свежее полотенце.'],
  }),
  vocab('key', ['key', 'keys', 'keychain'], {
    de: ['Schlüssel', 'Der Schlüssel steckt noch in der Tür.', 'Ich kann meinen Schlüssel nicht finden.'],
    en: ['key', 'The key is still in the door.', 'I can’t find my key.'],
    ru: ['ключ', 'Ключ всё ещё в двери.', 'Я не могу найти свой ключ.'],
  }),
  vocab('sink', ['sink', 'washbasin', 'faucet', 'tap'], {
    de: ['Spüle', 'Das schmutzige Geschirr stapelt sich in der Spüle.', 'Er wäscht das Obst in der Spüle.'],
    en: ['sink', 'The dirty dishes are piling up in the sink.', 'He washes the fruit in the sink.'],
    ru: ['раковина', 'Грязная посуда скапливается в раковине.', 'Он моет фрукты в раковине.'],
  }),
  vocab('toilet', ['toilet', 'restroom'], {
    de: ['Toilette', 'Die Toilette befindet sich am Ende des Flurs.', 'Entschuldigung, wo ist hier die Toilette?'],
    en: ['toilet', 'The toilet is located at the end of the hallway.', 'Excuse me, where is the toilet?'],
    ru: ['туалет', 'Туалет находится в конце коридора.', 'Извините, где здесь туалет?'],
  }),
  vocab('refrigerator', ['refrigerator', 'fridge'], {
    de: ['Kühlschrank', 'Die Milch steht im Kühlschrank.', 'Am Kühlschrank hängen viele Fotos.'],
    en: ['refrigerator', 'The milk is in the refrigerator.', 'Lots of photos are stuck on the refrigerator.'],
    ru: ['холодильник', 'Молоко стоит в холодильнике.', 'На холодильнике висит много фотографий.'],
  }),
  vocab('oven', ['oven', 'stove', 'cooker'], {
    de: ['Backofen', 'Der Kuchen backt eine Stunde im Backofen.', 'Der Backofen ist schon vorgeheizt.'],
    en: ['oven', 'The cake bakes for an hour in the oven.', 'The oven is already preheated.'],
    ru: ['духовка', 'Пирог печётся час в духовке.', 'Духовка уже разогрета.'],
  }),
  vocab('microwave', ['microwave', 'microwave oven'], {
    de: ['Mikrowelle', 'Das Essen wird kurz in der Mikrowelle erwärmt.', 'Das Popcorn platzt in der Mikrowelle.'],
    en: ['microwave', 'The food is quickly warmed up in the microwave.', 'The popcorn is popping in the microwave.'],
    ru: ['микроволновка', 'Еду быстро разогревают в микроволновке.', 'Попкорн лопается в микроволновке.'],
  }),
  vocab('toaster', ['toaster'], {
    de: ['Toaster', 'Der Toast springt frisch aus dem Toaster.', 'Der Toaster steht neben der Kaffeemaschine.'],
    en: ['toaster', 'The toast pops freshly out of the toaster.', 'The toaster is next to the coffee machine.'],
    ru: ['тостер', 'Тост выскакивает свежим из тостера.', 'Тостер стоит рядом с кофеваркой.'],
  }),
  vocab('plate', ['plate', 'tableware', 'porcelain', 'saucer', 'dinnerware', 'dishware'], {
    de: ['Teller', 'Auf dem Teller liegt ein Stück Kuchen.', 'Nach dem Essen stellt er den Teller in die Spüle.'],
    en: ['plate', 'There is a piece of cake on the plate.', 'After the meal he puts the plate in the sink.'],
    ru: ['тарелка', 'На тарелке лежит кусок торта.', 'После еды он ставит тарелку в раковину.'],
  }),
  vocab('cup', ['cup', 'mug', 'teacup', 'coffee cup'], {
    de: ['Tasse', 'Die Tasse ist noch bis zum Rand gefüllt.', 'Sie wärmt sich die Hände an der Tasse.'],
    en: ['cup', 'The cup is still filled to the brim.', 'She warms her hands on the cup.'],
    ru: ['чашка', 'Чашка всё ещё наполнена до краёв.', 'Она греет руки о чашку.'],
  }),
  vocab('glass', ['drinking glass', 'tumbler', 'water glass'], {
    de: ['Glas', 'Er trinkt ein Glas Wasser.', 'Das Glas ist leer.'],
    en: ['glass', 'He drinks a glass of water.', 'The glass is empty.'],
    ru: ['стакан', 'Он пьёт стакан воды.', 'Стакан пустой.'],
  }),
  vocab('wine_glass', ['wine glass', 'champagne glass', 'stemware'], {
    de: ['Weinglas', 'Das Weinglas steht randvoll auf dem Tisch.', 'Wir stoßen mit den Weingläsern an.'],
    en: ['wine glass', 'The wine glass stands full on the table.', 'We clink our wine glasses.'],
    ru: ['бокал', 'Бокал стоит полным на столе.', 'Мы чокаемся бокалами.'],
  }),
  vocab('bottle', ['bottle', 'water bottle', 'plastic bottle'], {
    de: ['Flasche', 'Die Flasche steht offen auf dem Tisch.', 'Er füllt die Flasche am Brunnen auf.'],
    en: ['bottle', 'The bottle stands open on the table.', 'He refills the bottle at the fountain.'],
    ru: ['бутылка', 'Бутылка стоит открытой на столе.', 'Он наполняет бутылку у фонтана.'],
  }),
  vocab('bowl', ['bowl', 'mixing bowl'], {
    de: ['Schüssel', 'Die Suppe dampft in der Schüssel.', 'In der Schüssel liegt frisches Obst.'],
    en: ['bowl', 'The soup is steaming in the bowl.', 'There is fresh fruit in the bowl.'],
    ru: ['миска', 'Суп дымится в миске.', 'В миске лежат свежие фрукты.'],
  }),
  vocab('fork', ['fork'], {
    de: ['Gabel', 'Er nimmt die Gabel und beginnt zu essen.', 'Die Gabel liegt links neben dem Teller.'],
    en: ['fork', 'He picks up the fork and starts eating.', 'The fork lies to the left of the plate.'],
    ru: ['вилка', 'Он берёт вилку и начинает есть.', 'Вилка лежит слева от тарелки.'],
  }),
  vocab('knife', ['knife'], {
    de: ['Messer', 'Mit dem Messer schneidet sie das Brot.', 'Das Messer ist sehr scharf.'],
    en: ['knife', 'She cuts the bread with the knife.', 'The knife is very sharp.'],
    ru: ['нож', 'Ножом она режет хлеб.', 'Нож очень острый.'],
  }),
  vocab('spoon', ['spoon', 'teaspoon'], {
    de: ['Löffel', 'Er rührt den Kaffee mit dem Löffel um.', 'Das Kind isst die Suppe mit einem großen Löffel.'],
    en: ['spoon', 'He stirs the coffee with the spoon.', 'The child eats the soup with a big spoon.'],
    ru: ['ложка', 'Он размешивает кофе ложкой.', 'Ребёнок ест суп большой ложкой.'],
  }),
  vocab('cutlery', ['cutlery', 'silverware', 'flatware', 'chopsticks'], {
    de: ['Besteck', 'Das Besteck liegt ordentlich neben dem Teller.', 'Nach dem Essen spülen wir das Besteck.'],
    en: ['cutlery', 'The cutlery lies neatly next to the plate.', 'After the meal we wash the cutlery.'],
    ru: ['столовые приборы', 'Столовые приборы аккуратно лежат рядом с тарелкой.', 'После еды мы моем столовые приборы.'],
  }),
  vocab('tablecloth', ['tablecloth', 'placemat', 'doily', 'table linen', 'napkin'], {
    de: ['Tischdecke', 'Die Tischdecke ist weiß mit roten Streifen.', 'Zum Fest legen wir eine schöne Tischdecke auf.'],
    en: ['tablecloth', 'The tablecloth is white with red stripes.', 'We put a nice tablecloth on for the celebration.'],
    ru: ['скатерть', 'Скатерть белая с красными полосками.', 'На праздник мы стелем красивую скатерть.'],
  }),
  vocab('tv', ['tv', 'tvmonitor', 'tv monitor', 'television'], {
    de: ['Fernseher', 'Der Fernseher hängt an der Wand.', 'Am Abend läuft im Fernseher ein Fußballspiel.'],
    en: ['TV', 'The TV hangs on the wall.', 'A football match is on TV in the evening.'],
    ru: ['телевизор', 'Телевизор висит на стене.', 'Вечером по телевизору идёт футбольный матч.'],
  }),
  vocab('laptop', ['laptop', 'notebook computer'], {
    de: ['Laptop', 'Er tippt konzentriert auf seinem Laptop.', 'Der Laptop liegt aufgeklappt auf dem Tisch.'],
    en: ['laptop', 'He types intently on his laptop.', 'The laptop is open on the table.'],
    ru: ['ноутбук', 'Он сосредоточенно печатает на ноутбуке.', 'Ноутбук лежит открытым на столе.'],
  }),
  vocab('computer', ['computer', 'desktop computer', 'monitor', 'computer monitor', 'screen'], {
    de: ['Computer', 'Am Computer bearbeitet sie ihre Fotos.', 'Der Computer braucht ein Update.'],
    en: ['computer', 'She edits her photos on the computer.', 'The computer needs an update.'],
    ru: ['компьютер', 'На компьютере она обрабатывает свои фотографии.', 'Компьютеру нужно обновление.'],
  }),
  vocab('computer_mouse', ['mouse', 'computer mouse'], {
    de: ['Computermaus', 'Die Computermaus liegt neben der Tastatur.', 'Die Computermaus funktioniert ohne Kabel.'],
    en: ['mouse', 'The mouse lies next to the keyboard.', 'The mouse works without a cable.'],
    ru: ['компьютерная мышь', 'Компьютерная мышь лежит рядом с клавиатурой.', 'Компьютерная мышь работает без провода.'],
  }),
  vocab('keyboard', ['keyboard', 'computer keyboard'], {
    de: ['Tastatur', 'Seine Finger fliegen über die Tastatur.', 'Auf der Tastatur fehlt eine Taste.'],
    en: ['keyboard', 'His fingers fly across the keyboard.', 'A key is missing from the keyboard.'],
    ru: ['клавиатура', 'Его пальцы быстро бегают по клавиатуре.', 'На клавиатуре не хватает одной клавиши.'],
  }),
  vocab('remote', ['remote', 'remote control'], {
    de: ['Fernbedienung', 'Die Fernbedienung liegt auf dem Sofatisch.', 'Wer hat schon wieder die Fernbedienung versteckt?'],
    en: ['remote', 'The remote lies on the coffee table.', 'Who has hidden the remote again?'],
    ru: ['пульт', 'Пульт лежит на журнальном столике.', 'Кто опять спрятал пульт?'],
  }),
  vocab('phone', ['phone', 'mobile phone', 'cell phone', 'smartphone', 'telephone'], {
    de: ['Handy', 'Sein Handy liegt noch auf dem Tisch.', 'Sie macht mit dem Handy ein Foto vom Sonnenuntergang.'],
    en: ['phone', 'His phone is still on the table.', 'She takes a photo of the sunset with her phone.'],
    ru: ['телефон', 'Его телефон всё ещё на столе.', 'Она фотографирует закат на телефон.'],
  }),
  vocab('camera', ['camera', 'camera lens', 'tripod'], {
    de: ['Kamera', 'Mit dieser Kamera macht er die besten Fotos.', 'Die Kamera hängt um seinen Hals.'],
    en: ['camera', 'He takes the best photos with this camera.', 'The camera hangs around his neck.'],
    ru: ['камера', 'Этой камерой он делает лучшие фотографии.', 'Камера висит у него на шее.'],
  }),
  vocab('headphones', ['headphones', 'earphones', 'headset', 'earbuds'], {
    de: ['Kopfhörer', 'Mit Kopfhörern hört sie Musik im Zug.', 'Die Kopfhörer liegen auf dem Schreibtisch.'],
    en: ['headphones', 'She listens to music on the train with headphones.', 'The headphones are on the desk.'],
    ru: ['наушники', 'В поезде она слушает музыку в наушниках.', 'Наушники лежат на письменном столе.'],
  }),
  vocab('book', ['book', 'books', 'novel', 'comics'], {
    de: ['Buch', 'Sie liest gerade ein spannendes Buch.', 'Das Buch liegt aufgeschlagen auf dem Bett.'],
    en: ['book', 'She is currently reading an exciting book.', 'The book lies open on the bed.'],
    ru: ['книга', 'Она сейчас читает увлекательную книгу.', 'Книга лежит открытой на кровати.'],
  }),
  vocab('newspaper', ['newspaper', 'magazine'], {
    de: ['Zeitung', 'Beim Frühstück liest er die Zeitung.', 'Die Zeitung liegt auf dem Küchentisch.'],
    en: ['newspaper', 'He reads the newspaper at breakfast.', 'The newspaper is on the kitchen table.'],
    ru: ['газета', 'За завтраком он читает газету.', 'Газета лежит на кухонном столе.'],
  }),
  vocab('map', ['map', 'atlas'], {
    de: ['Landkarte', 'Wir suchen den Weg auf der Landkarte.', 'Die Landkarte hängt an der Wand.'],
    en: ['map', 'We look for the way on the map.', 'The map hangs on the wall.'],
    ru: ['карта', 'Мы ищем дорогу на карте.', 'Карта висит на стене.'],
  }),
  vocab('passport', ['passport'], {
    de: ['Reisepass', 'Vergiss deinen Reisepass nicht!', 'Am Flughafen zeigen wir unseren Reisepass.'],
    en: ['passport', 'Don’t forget your passport!', 'We show our passports at the airport.'],
    ru: ['паспорт', 'Не забудь свой паспорт!', 'В аэропорту мы показываем паспорта.'],
  }),
  vocab('money', ['money', 'cash', 'banknote', 'coin', 'coins', 'wallet'], {
    de: ['Geld', 'Er zählt das Geld in seiner Geldbörse.', 'Mit dem Geld kaufen wir Eis.'],
    en: ['money', 'He counts the money in his wallet.', 'We buy ice cream with the money.'],
    ru: ['деньги', 'Он пересчитывает деньги в кошельке.', 'На эти деньги мы покупаем мороженое.'],
  }),
  vocab('scissors', ['scissors'], {
    de: ['Schere', 'Mit der Schere schneidet sie das Papier zurecht.', 'Die Schere liegt in der Schublade.'],
    en: ['scissors', 'She cuts the paper to size with the scissors.', 'The scissors are in the drawer.'],
    ru: ['ножницы', 'Ножницами она подрезает бумагу.', 'Ножницы лежат в ящике.'],
  }),
  vocab('hair_drier', ['hair drier', 'hair dryer', 'blow dryer'], {
    de: ['Föhn', 'Sie trocknet ihre Haare mit dem Föhn.', 'Der Föhn ist sehr laut.'],
    en: ['hair dryer', 'She dries her hair with the hair dryer.', 'The hair dryer is very loud.'],
    ru: ['фен', 'Она сушит волосы феном.', 'Фен очень громкий.'],
  }),
  vocab('toothbrush', ['toothbrush'], {
    de: ['Zahnbürste', 'Die Zahnbürste liegt neben dem Waschbecken.', 'Die Zahnbürste ist ganz neu.'],
    en: ['toothbrush', 'The toothbrush lies next to the sink.', 'The toothbrush is brand new.'],
    ru: ['зубная щётка', 'Зубная щётка лежит рядом с раковиной.', 'Зубная щётка совсем новая.'],
  }),
  vocab('teddy_bear', ['teddy bear', 'stuffed toy', 'plush', 'stuffed animal'], {
    de: ['Teddybär', 'Das Kind schläft mit seinem Teddybären ein.', 'Der Teddybär hat ein Ohr verloren.'],
    en: ['teddy bear', 'The child falls asleep with its teddy bear.', 'The teddy bear has lost an ear.'],
    ru: ['плюшевый мишка', 'Ребёнок засыпает со своим плюшевым мишкой.', 'Плюшевый мишка потерял ухо.'],
  }),
  vocab('toy', ['toy', 'toys', 'lego', 'miniature', 'doll'], {
    de: ['Spielzeug', 'Das Spielzeug liegt auf dem Boden.', 'Zum Geburtstag bekommt er ein neues Spielzeug.'],
    en: ['toy', 'The toy is lying on the floor.', 'He gets a new toy for his birthday.'],
    ru: ['игрушка', 'Игрушка лежит на полу.', 'На день рождения он получает новую игрушку.'],
  }),
  vocab('balloon', ['balloon', 'balloons'], {
    de: ['Luftballon', 'Der rote Luftballon steigt in den Himmel.', 'Das Kind hält einen Luftballon in der Hand.'],
    en: ['balloon', 'The red balloon rises into the sky.', 'The child is holding a balloon.'],
    ru: ['воздушный шарик', 'Красный воздушный шарик поднимается в небо.', 'Ребёнок держит в руке воздушный шарик.'],
  }),
  vocab('gift', ['gift', 'present', 'gift wrapping'], {
    de: ['Geschenk', 'Das Geschenk ist in buntes Papier verpackt.', 'Sie packt ihr Geschenk aus.'],
    en: ['gift', 'The gift is wrapped in colorful paper.', 'She unwraps her gift.'],
    ru: ['подарок', 'Подарок завёрнут в яркую бумагу.', 'Она разворачивает свой подарок.'],
  }),
  vocab('flag', ['flag', 'banner'], {
    de: ['Flagge', 'Die Flagge weht stolz im Wind.', 'Auf dem Turm hängt eine große Flagge.'],
    en: ['flag', 'The flag waves proudly in the wind.', 'A large flag hangs on the tower.'],
    ru: ['флаг', 'Флаг гордо развевается на ветру.', 'На башне висит большой флаг.'],
  }),
  vocab('christmas_tree', ['christmas tree'], {
    de: ['Weihnachtsbaum', 'Der Weihnachtsbaum ist bunt geschmückt.', 'Unter dem Weihnachtsbaum liegen die Geschenke.'],
    en: ['Christmas tree', 'The Christmas tree is colorfully decorated.', 'The presents are under the Christmas tree.'],
    ru: ['ёлка', 'Ёлка нарядно украшена.', 'Под ёлкой лежат подарки.'],
  }),
  vocab('fireworks', ['fireworks', 'firework', 'sparkler'], {
    de: ['Feuerwerk', 'Um Mitternacht beginnt das Feuerwerk.', 'Das Feuerwerk spiegelt sich im Wasser.'],
    en: ['fireworks', 'The fireworks start at midnight.', 'The fireworks are reflected in the water.'],
    ru: ['фейерверк', 'В полночь начинается фейерверк.', 'Фейерверк отражается в воде.'],
  }),
  vocab('guitar', ['guitar', 'acoustic guitar', 'electric guitar', 'ukulele'], {
    de: ['Gitarre', 'Er übt jeden Abend eine Stunde Gitarre.', 'Am Lagerfeuer spielt sie Gitarre.'],
    en: ['guitar', 'He practices guitar for an hour every evening.', 'She plays guitar by the campfire.'],
    ru: ['гитара', 'Каждый вечер он час занимается на гитаре.', 'У костра она играет на гитаре.'],
  }),
  vocab('piano', ['piano', 'grand piano'], {
    de: ['Klavier', 'Sie spielt seit ihrer Kindheit Klavier.', 'Das Klavier steht im Wohnzimmer.'],
    en: ['piano', 'She has played the piano since childhood.', 'The piano is in the living room.'],
    ru: ['пианино', 'Она играет на пианино с детства.', 'Пианино стоит в гостиной.'],
  }),
  vocab('drum', ['drum', 'drums', 'drum kit'], {
    de: ['Trommel', 'Das Kind schlägt laut auf die Trommel.', 'Der Rhythmus der Trommel ist ansteckend.'],
    en: ['drum', 'The child beats loudly on the drum.', 'The rhythm of the drum is infectious.'],
    ru: ['барабан', 'Ребёнок громко стучит в барабан.', 'Ритм барабана заразителен.'],
  }),
  vocab('violin', ['violin', 'fiddle', 'cello'], {
    de: ['Geige', 'Er spielt Geige im Orchester.', 'Die Geige klingt warm und weich.'],
    en: ['violin', 'He plays the violin in the orchestra.', 'The violin sounds warm and soft.'],
    ru: ['скрипка', 'Он играет на скрипке в оркестре.', 'Скрипка звучит тепло и мягко.'],
  }),
];
