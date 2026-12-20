import { VocabEntry } from '../../types/vocab';
import { vocab } from './defineVocab';

// Fahrzeuge und Dinge am Straßenrand.
export const TRANSPORT_VOCAB: VocabEntry[] = [
  vocab('car', ['car', 'vehicle', 'automobile', 'sedan', 'suv', 'convertible', 'sports car', 'windshield', 'bumper'], {
    de: ['Auto', 'Das Auto steht vor dem Haus geparkt.', 'Mit dem Auto fahren wir in die Berge.'],
    en: ['car', 'The car is parked in front of the house.', 'We drive to the mountains by car.'],
    ru: ['машина', 'Машина припаркована перед домом.', 'Мы едем в горы на машине.'],
  }),
  vocab('camper_van', ['camper van', 'campervan', 'camper', 'motorhome', 'rv', 'caravan'], {
    de: ['Wohnmobil', 'Mit dem Wohnmobil reisen wir durch Europa.', 'Das Wohnmobil parkt direkt am Strand.'],
    en: ['camper van', 'We travel through Europe in the camper van.', 'The camper van is parked right on the beach.'],
    ru: ['автодом', 'Мы путешествуем по Европе на автодоме.', 'Автодом стоит прямо на пляже.'],
  }),
  vocab('van', ['van', 'minivan', 'minibus'], {
    de: ['Transporter', 'Der Transporter bringt die neuen Möbel.', 'Im Transporter ist Platz für neun Personen.'],
    en: ['van', 'The van delivers the new furniture.', 'There is room for nine people in the van.'],
    ru: ['фургон', 'Фургон привозит новую мебель.', 'В фургоне есть место для девяти человек.'],
  }),
  vocab('taxi', ['taxi', 'cab', 'rickshaw'], {
    de: ['Taxi', 'Wir nehmen ein Taxi zum Hotel.', 'Das gelbe Taxi wartet vor dem Bahnhof.'],
    en: ['taxi', 'We take a taxi to the hotel.', 'The yellow taxi is waiting outside the station.'],
    ru: ['такси', 'Мы едем в отель на такси.', 'Жёлтое такси ждёт у вокзала.'],
  }),
  vocab('motorcycle', ['motorcycle', 'motorbike'], {
    de: ['Motorrad', 'Das Motorrad steht vor der Garage.', 'Er fährt mit dem Motorrad über die Pässe.'],
    en: ['motorcycle', 'The motorcycle is parked in front of the garage.', 'He rides his motorcycle over the mountain passes.'],
    ru: ['мотоцикл', 'Мотоцикл стоит перед гаражом.', 'Он едет на мотоцикле через горные перевалы.'],
  }),
  vocab('scooter', ['scooter', 'moped', 'vespa'], {
    de: ['Roller', 'Mit dem Roller fahren wir durch die engen Gassen.', 'Der Roller ist hellblau.'],
    en: ['scooter', 'We ride the scooter through the narrow alleys.', 'The scooter is light blue.'],
    ru: ['скутер', 'На скутере мы едем по узким улочкам.', 'Скутер светло-голубой.'],
  }),
  vocab('bicycle', ['bicycle', 'bike', 'unicycle', 'tandem'], {
    de: ['Fahrrad', 'Sie fährt jeden Tag mit dem Fahrrad zur Arbeit.', 'Das Fahrrad lehnt an der Wand.'],
    en: ['bicycle', 'She rides her bicycle to work every day.', 'The bicycle is leaning against the wall.'],
    ru: ['велосипед', 'Она каждый день ездит на велосипеде на работу.', 'Велосипед прислонён к стене.'],
  }),
  vocab('bus', ['bus', 'coach', 'school bus', 'double decker'], {
    de: ['Bus', 'Der Bus kommt alle zehn Minuten.', 'Im Bus sind heute kaum Leute.'],
    en: ['bus', 'The bus comes every ten minutes.', 'There are hardly any people on the bus today.'],
    ru: ['автобус', 'Автобус приезжает каждые десять минут.', 'Сегодня в автобусе почти нет людей.'],
  }),
  vocab('truck', ['truck', 'lorry', 'pickup truck'], {
    de: ['Lastwagen', 'Der Lastwagen liefert die Ware pünktlich.', 'Der Lastwagen ist voll beladen.'],
    en: ['truck', 'The truck delivers the goods on time.', 'The truck is fully loaded.'],
    ru: ['грузовик', 'Грузовик доставляет товар вовремя.', 'Грузовик полностью загружен.'],
  }),
  vocab('tractor', ['tractor', 'wheelbarrow'], {
    de: ['Traktor', 'Der Traktor zieht einen Anhänger voller Heu.', 'Der Bauer fährt mit dem Traktor aufs Feld.'],
    en: ['tractor', 'The tractor pulls a trailer full of hay.', 'The farmer drives the tractor into the field.'],
    ru: ['трактор', 'Трактор тянет прицеп с сеном.', 'Фермер едет на тракторе в поле.'],
  }),
  vocab('train', ['train', 'railway', 'locomotive', 'railroad', 'train track'], {
    de: ['Zug', 'Der Zug fährt alle zwanzig Minuten ab.', 'Aus dem Zug sehen wir die Berge vorbeiziehen.'],
    en: ['train', 'The train departs every twenty minutes.', 'From the train we watch the mountains go by.'],
    ru: ['поезд', 'Поезд отправляется каждые двадцать минут.', 'Из окна поезда мы смотрим на проплывающие горы.'],
  }),
  vocab('tram', ['tram', 'streetcar', 'trolley', 'cable car'], {
    de: ['Straßenbahn', 'Die Straßenbahn hält direkt vor dem Haus.', 'Mit der Straßenbahn sind wir in zehn Minuten in der Stadt.'],
    en: ['tram', 'The tram stops right in front of the house.', 'By tram we are in the city in ten minutes.'],
    ru: ['трамвай', 'Трамвай останавливается прямо перед домом.', 'На трамвае мы за десять минут доезжаем до центра.'],
  }),
  vocab('airplane', ['airplane', 'aeroplane', 'plane', 'aircraft', 'jet', 'airliner', 'aviation'], {
    de: ['Flugzeug', 'Das Flugzeug startete pünktlich um acht Uhr.', 'Aus dem Flugzeug sehen wir die Wolken von oben.'],
    en: ['airplane', 'The airplane took off at eight o’clock sharp.', 'From the airplane we see the clouds from above.'],
    ru: ['самолёт', 'Самолёт вылетел ровно в восемь часов.', 'Из самолёта мы видим облака сверху.'],
  }),
  vocab('helicopter', ['helicopter'], {
    de: ['Hubschrauber', 'Der Hubschrauber landet auf dem Dach.', 'Über dem Berg kreist ein Hubschrauber.'],
    en: ['helicopter', 'The helicopter lands on the roof.', 'A helicopter is circling above the mountain.'],
    ru: ['вертолёт', 'Вертолёт садится на крышу.', 'Над горой кружит вертолёт.'],
  }),
  vocab('hot_air_balloon', ['hot air balloon'], {
    de: ['Heißluftballon', 'Der Heißluftballon schwebt über den Feldern.', 'Am frühen Morgen steigt ein Heißluftballon auf.'],
    en: ['hot air balloon', 'The hot air balloon floats over the fields.', 'A hot air balloon rises in the early morning.'],
    ru: ['воздушный шар', 'Воздушный шар парит над полями.', 'Ранним утром поднимается воздушный шар.'],
  }),
  vocab('boat', ['boat', 'yacht', 'motorboat', 'speedboat', 'skiff', 'rowboat', 'dinghy', 'fishing boat'], {
    de: ['Boot', 'Das Boot schaukelte sanft auf den Wellen.', 'Wir mieten ein kleines Boot für den Nachmittag.'],
    en: ['boat', 'The boat rocked gently on the waves.', 'We rent a small boat for the afternoon.'],
    ru: ['лодка', 'Лодка тихо покачивалась на волнах.', 'Мы берём напрокат маленькую лодку на полдня.'],
  }),
  vocab('sailboat', ['sailboat', 'sailing boat', 'sailing ship', 'brig', 'clipper', 'catamaran', 'sail'], {
    de: ['Segelboot', 'Das Segelboot gleitet über den See.', 'Das Segelboot hat ein weißes Segel.'],
    en: ['sailboat', 'The sailboat glides across the lake.', 'The sailboat has a white sail.'],
    ru: ['парусник', 'Парусник скользит по озеру.', 'У парусника белый парус.'],
  }),
  vocab('ship', ['ship', 'cruise ship', 'ferry', 'ocean liner', 'container ship', 'submarine'], {
    de: ['Schiff', 'Das Schiff legt im Hafen an.', 'Vom Deck des Schiffes sehen wir Delfine.'],
    en: ['ship', 'The ship docks in the harbor.', 'From the deck of the ship we see dolphins.'],
    ru: ['корабль', 'Корабль причаливает в порту.', 'С палубы корабля мы видим дельфинов.'],
  }),
  vocab('kayak', ['kayak', 'canoe', 'canoeing', 'kayaking', 'paddle', 'paddling', 'rowing', 'rafting'], {
    de: ['Kajak', 'Mit dem Kajak paddeln wir über den See.', 'Das Kajak ist leicht und schmal.'],
    en: ['kayak', 'We paddle across the lake in the kayak.', 'The kayak is light and narrow.'],
    ru: ['байдарка', 'На байдарке мы плывём по озеру.', 'Байдарка лёгкая и узкая.'],
  }),
  vocab('tire', ['tire', 'tyre', 'wheel'], {
    de: ['Reifen', 'Der Reifen ist platt.', 'Er pumpt den Reifen auf.'],
    en: ['tire', 'The tire is flat.', 'He pumps up the tire.'],
    ru: ['шина', 'Шина спущена.', 'Он накачивает шину.'],
  }),
  vocab('traffic_light', ['traffic light', 'traffic signal'], {
    de: ['Ampel', 'Die Ampel springt gerade auf Grün.', 'Bei Rot bleiben wir an der Ampel stehen.'],
    en: ['traffic light', 'The traffic light just turned green.', 'We stop at the traffic light when it is red.'],
    ru: ['светофор', 'Светофор только что переключился на зелёный.', 'На красный свет мы останавливаемся у светофора.'],
  }),
  vocab('fire_hydrant', ['fire hydrant', 'hydrant'], {
    de: ['Hydrant', 'Der Hydrant steht direkt am Straßenrand.', 'Der Hund schnüffelt am Hydranten.'],
    en: ['fire hydrant', 'The fire hydrant stands right at the roadside.', 'The dog sniffs at the fire hydrant.'],
    ru: ['пожарный гидрант', 'Пожарный гидрант стоит прямо у обочины.', 'Собака обнюхивает пожарный гидрант.'],
  }),
  vocab('stop_sign', ['stop sign'], {
    de: ['Stoppschild', 'An der Kreuzung steht ein Stoppschild.', 'Am Stoppschild muss man immer anhalten.'],
    en: ['stop sign', 'There is a stop sign at the intersection.', 'You must always stop at a stop sign.'],
    ru: ['знак стоп', 'На перекрёстке стоит знак стоп.', 'У знака стоп нужно всегда останавливаться.'],
  }),
  vocab('street_sign', ['street sign', 'road sign', 'signpost', 'sign'], {
    de: ['Schild', 'Das Schild zeigt den Weg zum Strand.', 'Auf dem Schild steht der Name des Dorfes.'],
    en: ['sign', 'The sign shows the way to the beach.', 'The name of the village is on the sign.'],
    ru: ['указатель', 'Указатель показывает дорогу к пляжу.', 'На указателе написано название деревни.'],
  }),
  vocab('parking_meter', ['parking meter'], {
    de: ['Parkuhr', 'Sie wirft eine Münze in die Parkuhr.', 'Die Parkuhr zeigt noch zehn Minuten an.'],
    en: ['parking meter', 'She puts a coin into the parking meter.', 'The parking meter still shows ten minutes.'],
    ru: ['парковочный автомат', 'Она бросает монету в парковочный автомат.', 'Парковочный автомат показывает ещё десять минут.'],
  }),
  vocab('street_lamp', ['street lamp', 'street light', 'lamppost', 'lamp post'], {
    de: ['Straßenlaterne', 'Am Abend gehen die Straßenlaternen an.', 'Unter der Straßenlaterne wartet ein Hund.'],
    en: ['street lamp', 'The street lamps come on in the evening.', 'A dog is waiting under the street lamp.'],
    ru: ['фонарь', 'Вечером зажигаются фонари.', 'Под фонарём ждёт собака.'],
  }),
  vocab('bench', ['bench', 'park bench'], {
    de: ['Bank', 'Sie setzen sich auf die Bank im Park.', 'Auf der Bank füttert ein alter Mann die Tauben.'],
    en: ['bench', 'They sit down on the bench in the park.', 'An old man feeds the pigeons on the bench.'],
    ru: ['скамейка', 'Они садятся на скамейку в парке.', 'На скамейке пожилой мужчина кормит голубей.'],
  }),
  vocab('parasol', ['parasol', 'beach umbrella', 'sun umbrella', 'sunshade'], {
    de: ['Sonnenschirm', 'Unter dem Sonnenschirm ist es angenehm schattig.', 'Der Wind hat den Sonnenschirm umgeweht.'],
    en: ['parasol', 'It is pleasantly shady under the parasol.', 'The wind blew the parasol over.'],
    ru: ['пляжный зонт', 'Под пляжным зонтом приятная тень.', 'Ветер опрокинул пляжный зонт.'],
  }),
  vocab('deck_chair', ['deck chair', 'sun lounger', 'lounge chair', 'beach chair', 'deckchair'], {
    de: ['Liegestuhl', 'Er liest im Liegestuhl ein Buch.', 'Der Liegestuhl steht direkt am Wasser.'],
    en: ['deck chair', 'He reads a book in the deck chair.', 'The deck chair is right by the water.'],
    ru: ['шезлонг', 'Он читает книгу в шезлонге.', 'Шезлонг стоит прямо у воды.'],
  }),
];
