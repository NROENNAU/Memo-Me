import { VocabEntry } from '../../types/vocab';
import { vocab } from './defineVocab';

// Himmel und Wetter, Landschaft, Gewässer und Pflanzen.
export const NATURE_VOCAB: VocabEntry[] = [
  vocab('sky', ['sky', 'blue sky', 'clear sky'], {
    de: ['Himmel', 'Der Himmel war heute wolkenlos blau.', 'Am Abend färbt sich der Himmel orange.', 'Über uns zieht ein Flugzeug über den Himmel.'],
    en: ['sky', 'The sky was cloudless and blue today.', 'In the evening the sky turns orange.', 'A plane is crossing the sky above us.'],
    ru: ['небо', 'Небо сегодня было безоблачно голубым.', 'Вечером небо становится оранжевым.', 'Над нами по небу пролетает самолёт.'],
  }),
  vocab('cloud', ['cloud', 'clouds', 'cloudy', 'overcast', 'cumulus'], {
    de: ['Wolke', 'Eine einzelne Wolke zog über den Himmel.', 'Die Wolke sieht aus wie ein Schaf.'],
    en: ['cloud', 'A single cloud drifted across the sky.', 'The cloud looks like a sheep.'],
    ru: ['облако', 'Одно облако проплыло по небу.', 'Облако похоже на овечку.'],
  }),
  vocab('sun', ['sun', 'sunlight', 'sunshine', 'sunny', 'sunbeam'], {
    de: ['Sonne', 'Die Sonne scheint warm auf die Terrasse.', 'Am Mittag steht die Sonne hoch am Himmel.'],
    en: ['sun', 'The sun shines warmly on the terrace.', 'At noon the sun is high in the sky.'],
    ru: ['солнце', 'Солнце тепло светит на террасу.', 'В полдень солнце стоит высоко в небе.'],
  }),
  vocab('sunset', ['sunset', 'sunset sunrise', 'dusk', 'twilight', 'afterglow'], {
    de: ['Sonnenuntergang', 'Den Sonnenuntergang schauen wir uns am Strand an.', 'Nach dem Sonnenuntergang wird es schnell kühl.'],
    en: ['sunset', 'We watch the sunset at the beach.', 'After sunset it quickly gets cool.'],
    ru: ['закат', 'Мы смотрим на закат на пляже.', 'После заката быстро становится прохладно.'],
  }),
  vocab('sunrise', ['sunrise', 'dawn', 'daybreak'], {
    de: ['Sonnenaufgang', 'Für den Sonnenaufgang sind wir um fünf Uhr aufgestanden.', 'Der Sonnenaufgang taucht die Berge in rosa Licht.'],
    en: ['sunrise', 'We got up at five o’clock for the sunrise.', 'The sunrise bathes the mountains in pink light.'],
    ru: ['рассвет', 'Ради рассвета мы встали в пять утра.', 'Рассвет заливает горы розовым светом.'],
  }),
  vocab('moon', ['moon', 'full moon', 'crescent', 'moonlight'], {
    de: ['Mond', 'Der Mond leuchtet hell über dem Meer.', 'Der Mond spiegelt sich im See.'],
    en: ['moon', 'The moon is shining brightly over the sea.', 'The moon is reflected in the lake.'],
    ru: ['луна', 'Луна ярко светит над морем.', 'Луна отражается в озере.'],
  }),
  vocab('star', ['star', 'stars', 'starry sky', 'night sky', 'milky way', 'nebula', 'comet'], {
    de: ['Stern', 'Am Himmel leuchtet ein heller Stern.', 'Ein Stern funkelt über dem Haus.'],
    en: ['star', 'A bright star is shining in the sky.', 'A star is twinkling above the house.'],
    ru: ['звезда', 'На небе сияет яркая звезда.', 'Над домом мерцает звезда.'],
  }),
  vocab('aurora', ['aurora', 'northern lights', 'aurora borealis'], {
    de: ['Polarlicht', 'Das Polarlicht tanzt grün über den Himmel.', 'Einmal im Leben wollen wir ein Polarlicht sehen.'],
    en: ['northern lights', 'The northern lights dance green across the sky.', 'Once in our lives we want to see the northern lights.'],
    ru: ['северное сияние', 'Зелёное северное сияние танцует в небе.', 'Хоть раз в жизни мы хотим увидеть северное сияние.'],
  }),
  vocab('rainbow', ['rainbow'], {
    de: ['Regenbogen', 'Nach dem Regen erscheint ein Regenbogen.', 'Der Regenbogen spannt sich über das ganze Tal.'],
    en: ['rainbow', 'A rainbow appears after the rain.', 'The rainbow stretches across the whole valley.'],
    ru: ['радуга', 'После дождя появляется радуга.', 'Радуга раскинулась над всей долиной.'],
  }),
  vocab('lightning', ['lightning', 'lightning bolt'], {
    de: ['Blitz', 'Ein Blitz erhellt den dunklen Himmel.', 'Nach dem Blitz kommt der Donner.'],
    en: ['lightning', 'A flash of lightning lights up the dark sky.', 'Thunder follows the lightning.'],
    ru: ['молния', 'Молния освещает тёмное небо.', 'После молнии гремит гром.'],
  }),
  vocab('storm', ['storm', 'thunderstorm', 'stormy'], {
    de: ['Gewitter', 'Am Nachmittag zieht ein Gewitter auf.', 'Während des Gewitters bleiben wir im Haus.'],
    en: ['storm', 'A storm is gathering in the afternoon.', 'We stay inside during the storm.'],
    ru: ['гроза', 'Днём надвигается гроза.', 'Во время грозы мы остаёмся дома.'],
  }),
  vocab('rain', ['rain', 'raindrop', 'rainy', 'drizzle'], {
    de: ['Regen', 'Der Regen prasselt aufs Dach.', 'Nach dem Regen riecht die Luft ganz frisch.'],
    en: ['rain', 'The rain is pattering on the roof.', 'After the rain the air smells very fresh.'],
    ru: ['дождь', 'Дождь стучит по крыше.', 'После дождя воздух пахнет свежестью.'],
  }),
  vocab('fog', ['fog', 'mist', 'haze', 'foggy', 'misty'], {
    de: ['Nebel', 'Am Morgen liegt dichter Nebel über dem Tal.', 'Im Nebel sieht man kaum die Straße.'],
    en: ['fog', 'In the morning, thick fog lies over the valley.', 'You can hardly see the road in the fog.'],
    ru: ['туман', 'Утром над долиной стоит густой туман.', 'В тумане почти не видно дороги.'],
  }),
  vocab('snow', ['snow', 'snowy', 'snowfall', 'snowflake', 'winter'], {
    de: ['Schnee', 'Über Nacht lag frischer Schnee auf den Dächern.', 'Im Schnee sieht man die Spuren eines Fuchses.'],
    en: ['snow', 'Fresh snow covered the roofs overnight.', 'You can see a fox’s tracks in the snow.'],
    ru: ['снег', 'За ночь крыши покрылись свежим снегом.', 'На снегу видны следы лисы.'],
  }),
  vocab('icicle', ['icicle'], {
    de: ['Eiszapfen', 'Ein langer Eiszapfen hängt vom Dach.', 'Der Eiszapfen glitzert in der Sonne.'],
    en: ['icicle', 'A long icicle is hanging from the roof.', 'The icicle glitters in the sun.'],
    ru: ['сосулька', 'С крыши свисает длинная сосулька.', 'Сосулька блестит на солнце.'],
  }),
  vocab('campfire', ['campfire', 'bonfire', 'fire', 'flame', 'flames'], {
    de: ['Lagerfeuer', 'Wir sitzen abends am Lagerfeuer.', 'Über dem Lagerfeuer rösten wir Marshmallows.'],
    en: ['campfire', 'We sit by the campfire in the evening.', 'We roast marshmallows over the campfire.'],
    ru: ['костёр', 'Вечером мы сидим у костра.', 'Мы жарим маршмеллоу на костре.'],
  }),
  vocab('mountain', ['mountain', 'mountains', 'peak', 'summit', 'mountain range', 'alps', 'himalayan', 'massif', 'highland'], {
    de: ['Berg', 'Der Berg ist mit Schnee bedeckt.', 'Wir sind bis auf den Gipfel des Berges gestiegen.', 'Hinter dem Dorf erhebt sich ein hoher Berg.'],
    en: ['mountain', 'The mountain is covered with snow.', 'We climbed to the top of the mountain.', 'A high mountain rises behind the village.'],
    ru: ['гора', 'Гора покрыта снегом.', 'Мы поднялись на вершину горы.', 'За деревней возвышается высокая гора.'],
  }),
  vocab('hill', ['hill', 'hills', 'hillside', 'slope'], {
    de: ['Hügel', 'Auf dem Hügel steht eine alte Kirche.', 'Wir rollen den Hügel hinunter.'],
    en: ['hill', 'An old church stands on the hill.', 'We roll down the hill.'],
    ru: ['холм', 'На холме стоит старая церковь.', 'Мы скатываемся с холма.'],
  }),
  vocab('valley', ['valley'], {
    de: ['Tal', 'Im Tal liegt ein kleines Dorf.', 'Von oben sieht man das ganze Tal.'],
    en: ['valley', 'A small village lies in the valley.', 'From above you can see the whole valley.'],
    ru: ['долина', 'В долине лежит маленькая деревня.', 'Сверху видна вся долина.'],
  }),
  vocab('cliff', ['cliff', 'cliffs', 'bluff', 'promontory'], {
    de: ['Klippe', 'Die Wellen schlagen gegen die Klippe.', 'Von der Klippe hat man einen weiten Blick aufs Meer.'],
    en: ['cliff', 'The waves crash against the cliff.', 'From the cliff there is a wide view of the sea.'],
    ru: ['утёс', 'Волны разбиваются об утёс.', 'С утёса открывается широкий вид на море.'],
  }),
  vocab('rock', ['rock', 'rocks', 'boulder', 'stone', 'stones', 'rock formation', 'pebble'], {
    de: ['Felsen', 'Wir machen auf einem großen Felsen eine Pause.', 'Der Felsen ist von der Sonne ganz warm.'],
    en: ['rock', 'We take a break on a big rock.', 'The rock is quite warm from the sun.'],
    ru: ['камень', 'Мы отдыхаем на большом камне.', 'Камень совсем тёплый от солнца.'],
  }),
  vocab('cave', ['cave', 'caving', 'grotto', 'cavern'], {
    de: ['Höhle', 'Die Höhle ist kühl und dunkel.', 'Mit Taschenlampen erkunden wir die Höhle.'],
    en: ['cave', 'The cave is cool and dark.', 'We explore the cave with flashlights.'],
    ru: ['пещера', 'В пещере прохладно и темно.', 'Мы исследуем пещеру с фонариками.'],
  }),
  vocab('canyon', ['canyon', 'gorge', 'ravine'], {
    de: ['Schlucht', 'Ein Fluss hat die tiefe Schlucht geformt.', 'Der Weg führt am Rand der Schlucht entlang.'],
    en: ['canyon', 'A river carved out the deep canyon.', 'The path runs along the edge of the canyon.'],
    ru: ['каньон', 'Глубокий каньон образовала река.', 'Тропа идёт по краю каньона.'],
  }),
  vocab('desert', ['desert', 'sahara', 'arid'], {
    de: ['Wüste', 'In der Wüste ist es tagsüber sehr heiß.', 'Die Wüste erstreckt sich bis zum Horizont.'],
    en: ['desert', 'It is very hot in the desert during the day.', 'The desert stretches to the horizon.'],
    ru: ['пустыня', 'Днём в пустыне очень жарко.', 'Пустыня простирается до горизонта.'],
  }),
  vocab('dune', ['dune', 'dunes', 'sand dune'], {
    de: ['Düne', 'Wir laufen barfuß über die Düne.', 'Hinter der Düne beginnt der Strand.'],
    en: ['dune', 'We walk barefoot over the dune.', 'The beach begins behind the dune.'],
    ru: ['дюна', 'Мы идём босиком по дюне.', 'За дюной начинается пляж.'],
  }),
  vocab('sand', ['sand', 'sandy'], {
    de: ['Sand', 'Der Sand ist heiß unter den Füßen.', 'Die Kinder graben ein Loch in den Sand.'],
    en: ['sand', 'The sand is hot under our feet.', 'The children are digging a hole in the sand.'],
    ru: ['песок', 'Песок горячий под ногами.', 'Дети роют яму в песке.'],
  }),
  vocab('volcano', ['volcano', 'crater', 'lava'], {
    de: ['Vulkan', 'Aus dem Vulkan steigt Rauch auf.', 'Wir wandern bis zum Krater des Vulkans.'],
    en: ['volcano', 'Smoke is rising from the volcano.', 'We hike up to the volcano’s crater.'],
    ru: ['вулкан', 'Из вулкана поднимается дым.', 'Мы поднимаемся к кратеру вулкана.'],
  }),
  vocab('glacier', ['glacier', 'ice field'], {
    de: ['Gletscher', 'Der Gletscher reicht bis ins Tal.', 'Der Gletscher wird jedes Jahr kleiner.'],
    en: ['glacier', 'The glacier reaches down into the valley.', 'The glacier gets smaller every year.'],
    ru: ['ледник', 'Ледник спускается в долину.', 'Ледник с каждым годом становится меньше.'],
  }),
  vocab('iceberg', ['iceberg'], {
    de: ['Eisberg', 'Ein Eisberg treibt im kalten Meer.', 'Nur die Spitze des Eisbergs ist zu sehen.'],
    en: ['iceberg', 'An iceberg is drifting in the cold sea.', 'Only the tip of the iceberg is visible.'],
    ru: ['айсберг', 'В холодном море дрейфует айсберг.', 'Видна только верхушка айсберга.'],
  }),
  vocab('island', ['island', 'islet', 'archipelago', 'atoll'], {
    de: ['Insel', 'Mit dem Boot fahren wir zur Insel.', 'Die kleine Insel hat nur einen Strand.'],
    en: ['island', 'We take the boat to the island.', 'The small island has only one beach.'],
    ru: ['остров', 'Мы плывём на лодке к острову.', 'На маленьком острове только один пляж.'],
  }),
  vocab('coast', ['coast', 'coastline', 'shore', 'seashore', 'shoreline', 'coastal'], {
    de: ['Küste', 'Wir fahren mit dem Auto die Küste entlang.', 'An der Küste weht immer ein frischer Wind.'],
    en: ['coast', 'We drive along the coast.', 'There is always a fresh breeze on the coast.'],
    ru: ['побережье', 'Мы едем на машине вдоль побережья.', 'На побережье всегда дует свежий ветер.'],
  }),
  vocab('beach', ['beach', 'seaside', 'sandy beach'], {
    de: ['Strand', 'Wir haben den ganzen Tag am Strand verbracht.', 'Am Strand liegen bunte Handtücher.', 'Morgens ist der Strand noch fast leer.'],
    en: ['beach', 'We spent the whole day at the beach.', 'Colorful towels are lying on the beach.', 'In the morning the beach is still almost empty.'],
    ru: ['пляж', 'Мы провели весь день на пляже.', 'На пляже лежат яркие полотенца.', 'Утром пляж ещё почти пустой.'],
  }),
  vocab('bay', ['bay', 'cove', 'lagoon', 'inlet', 'fjord'], {
    de: ['Bucht', 'Das Boot ankert in einer ruhigen Bucht.', 'Die Bucht hat türkisfarbenes Wasser.'],
    en: ['bay', 'The boat is anchored in a quiet bay.', 'The bay has turquoise water.'],
    ru: ['бухта', 'Лодка стоит на якоре в тихой бухте.', 'В бухте бирюзовая вода.'],
  }),
  vocab('sea', ['sea', 'ocean', 'seascape', 'open sea'], {
    de: ['Meer', 'Das Meer war an diesem Tag ganz ruhig.', 'Vom Balkon aus sieht man das Meer.', 'Das Meer glitzert in der Abendsonne.'],
    en: ['sea', 'The sea was very calm that day.', 'You can see the sea from the balcony.', 'The sea glitters in the evening sun.'],
    ru: ['море', 'Море было очень спокойным в тот день.', 'С балкона видно море.', 'Море блестит в лучах вечернего солнца.'],
  }),
  vocab('wave', ['wave', 'waves', 'surf', 'breaker'], {
    de: ['Welle', 'Die Welle bricht sich am Strand.', 'Die Kinder springen über jede Welle.'],
    en: ['wave', 'The wave breaks on the beach.', 'The children jump over every wave.'],
    ru: ['волна', 'Волна разбивается о берег.', 'Дети перепрыгивают через каждую волну.'],
  }),
  vocab('water', ['water', 'water body', 'body of water', 'waterscape'], {
    de: ['Wasser', 'Das Wasser ist so klar, dass man den Boden sieht.', 'Im Sommer ist das Wasser angenehm warm.'],
    en: ['water', 'The water is so clear you can see the bottom.', 'In summer the water is pleasantly warm.'],
    ru: ['вода', 'Вода такая прозрачная, что видно дно.', 'Летом вода приятно тёплая.'],
  }),
  vocab('reef', ['reef', 'coral reef', 'coral'], {
    de: ['Riff', 'Beim Schnorcheln sehen wir ein buntes Riff.', 'Im Riff leben viele kleine Fische.'],
    en: ['reef', 'While snorkeling we see a colorful reef.', 'Many small fish live in the reef.'],
    ru: ['риф', 'Во время снорклинга мы видим яркий риф.', 'В рифе живёт много маленьких рыб.'],
  }),
  vocab('lake', ['lake', 'reservoir', 'lakeside'], {
    de: ['See', 'Der See liegt ruhig zwischen den Bergen.', 'Im Sommer schwimmen wir jeden Tag im See.'],
    en: ['lake', 'The lake lies peacefully between the mountains.', 'In summer we swim in the lake every day.'],
    ru: ['озеро', 'Озеро спокойно лежит между горами.', 'Летом мы каждый день купаемся в озере.'],
  }),
  vocab('pond', ['pond', 'water lily', 'lily pad'], {
    de: ['Teich', 'Im Teich schwimmen Goldfische.', 'Am Teich blühen Seerosen.'],
    en: ['pond', 'Goldfish are swimming in the pond.', 'Water lilies are blooming at the pond.'],
    ru: ['пруд', 'В пруду плавают золотые рыбки.', 'У пруда цветут кувшинки.'],
  }),
  vocab('river', ['river', 'riverbank', 'riverside'], {
    de: ['Fluss', 'Der Fluss fließt durch die ganze Stadt.', 'Am Fluss machen wir ein Picknick.'],
    en: ['river', 'The river flows through the whole city.', 'We have a picnic by the river.'],
    ru: ['река', 'Река протекает через весь город.', 'Мы устраиваем пикник у реки.'],
  }),
  vocab('stream', ['stream', 'creek', 'brook'], {
    de: ['Bach', 'Der Bach plätschert durch den Wald.', 'Wir kühlen unsere Füße im Bach.'],
    en: ['stream', 'The stream babbles through the forest.', 'We cool our feet in the stream.'],
    ru: ['ручей', 'Ручей журчит в лесу.', 'Мы охлаждаем ноги в ручье.'],
  }),
  vocab('waterfall', ['waterfall', 'cascade'], {
    de: ['Wasserfall', 'Der Wasserfall stürzt tief hinab.', 'Am Wasserfall ist die Luft ganz feucht.'],
    en: ['waterfall', 'The waterfall plunges deep down.', 'The air is very damp at the waterfall.'],
    ru: ['водопад', 'Водопад низвергается с большой высоты.', 'У водопада воздух очень влажный.'],
  }),
  vocab('swamp', ['swamp', 'marsh', 'wetland', 'bog'], {
    de: ['Sumpf', 'Im Sumpf quaken die Frösche.', 'Der Holzsteg führt durch den Sumpf.'],
    en: ['swamp', 'Frogs are croaking in the swamp.', 'The wooden walkway leads through the swamp.'],
    ru: ['болото', 'В болоте квакают лягушки.', 'Деревянный настил ведёт через болото.'],
  }),
  vocab('field', ['field', 'prairie', 'farmland', 'crop', 'wheat', 'wheat field', 'agriculture'], {
    de: ['Feld', 'Auf dem Feld wächst goldener Weizen.', 'Der Traktor fährt über das Feld.'],
    en: ['field', 'Golden wheat is growing in the field.', 'The tractor drives across the field.'],
    ru: ['поле', 'В поле растёт золотая пшеница.', 'Трактор едет по полю.'],
  }),
  vocab('meadow', ['meadow', 'pasture', 'grassland'], {
    de: ['Wiese', 'Auf der Wiese blühen viele Blumen.', 'Die Kühe grasen auf der Wiese.'],
    en: ['meadow', 'Many flowers are blooming in the meadow.', 'The cows are grazing in the meadow.'],
    ru: ['луг', 'На лугу цветёт много цветов.', 'Коровы пасутся на лугу.'],
  }),
  vocab('grass', ['grass', 'lawn', 'turf'], {
    de: ['Gras', 'Das Gras ist nach dem Regen noch nass.', 'Wir sitzen barfuß im Gras.', 'Das Gras muss dringend gemäht werden.'],
    en: ['grass', 'The grass is still wet after the rain.', 'We are sitting barefoot in the grass.', 'The grass urgently needs mowing.'],
    ru: ['трава', 'Трава ещё мокрая после дождя.', 'Мы сидим босиком на траве.', 'Траву срочно пора косить.'],
  }),
  vocab('forest', ['forest', 'woods', 'woodland', 'coniferous forest', 'grove'], {
    de: ['Wald', 'Wir sind lange durch den Wald gewandert.', 'Im Wald ist es angenehm kühl.', 'Hinter dem Haus beginnt ein dichter Wald.'],
    en: ['forest', 'We hiked through the forest for a long time.', 'It is pleasantly cool in the forest.', 'A dense forest begins behind the house.'],
    ru: ['лес', 'Мы долго гуляли по лесу.', 'В лесу приятно прохладно.', 'За домом начинается густой лес.'],
  }),
  vocab('jungle', ['jungle', 'rainforest', 'tropical forest'], {
    de: ['Dschungel', 'Im Dschungel hört man überall Vögel.', 'Der Pfad führt tief in den Dschungel.'],
    en: ['jungle', 'You can hear birds everywhere in the jungle.', 'The trail leads deep into the jungle.'],
    ru: ['джунгли', 'В джунглях повсюду слышны птицы.', 'Тропа ведёт вглубь джунглей.'],
  }),
  vocab('tree', ['tree', 'trees', 'oak', 'pine', 'birch', 'maple', 'fir', 'conifer', 'willow', 'deciduous tree'], {
    de: ['Baum', 'Der Baum spendet angenehmen Schatten.', 'Im Herbst verliert der Baum seine Blätter.', 'Die Kinder klettern auf den alten Baum.'],
    en: ['tree', 'The tree provides pleasant shade.', 'In autumn the tree loses its leaves.', 'The children are climbing the old tree.'],
    ru: ['дерево', 'Дерево даёт приятную тень.', 'Осенью дерево сбрасывает листья.', 'Дети лазают по старому дереву.'],
  }),
  vocab('palm_tree', ['palm tree', 'palm', 'coconut tree'], {
    de: ['Palme', 'Unter der Palme liegen wir im Schatten.', 'Die Palme wiegt sich im Wind.'],
    en: ['palm tree', 'We lie in the shade under the palm tree.', 'The palm tree sways in the wind.'],
    ru: ['пальма', 'Мы лежим в тени под пальмой.', 'Пальма качается на ветру.'],
  }),
  vocab('bush', ['bush', 'shrub', 'hedge', 'shrubbery'], {
    de: ['Busch', 'Hinter dem Busch versteckt sich ein Hase.', 'Der Busch ist voller roter Beeren.'],
    en: ['bush', 'A hare is hiding behind the bush.', 'The bush is full of red berries.'],
    ru: ['куст', 'За кустом прячется заяц.', 'Куст усыпан красными ягодами.'],
  }),
  vocab('plant', ['plant', 'plants', 'vegetation', 'flora', 'greenery', 'foliage', 'fern', 'ivy'], {
    de: ['Pflanze', 'Die Pflanze braucht viel Licht.', 'Die Pflanze wächst am Wegrand.'],
    en: ['plant', 'The plant needs a lot of light.', 'The plant is growing by the side of the path.'],
    ru: ['растение', 'Растению нужно много света.', 'Растение растёт у края тропинки.'],
  }),
  vocab('leaf', ['leaf', 'leaves', 'autumn leaves'], {
    de: ['Blatt', 'Ein gelbes Blatt fällt vom Baum.', 'Auf dem Blatt glänzen Regentropfen.'],
    en: ['leaf', 'A yellow leaf falls from the tree.', 'Raindrops glisten on the leaf.'],
    ru: ['лист', 'С дерева падает жёлтый лист.', 'На листе блестят капли дождя.'],
  }),
  vocab('branch', ['branch', 'twig', 'bough'], {
    de: ['Ast', 'Der Ast biegt sich unter dem Schnee.', 'Auf dem Ast sitzen zwei Vögel.'],
    en: ['branch', 'The branch is bending under the snow.', 'Two birds are sitting on the branch.'],
    ru: ['ветка', 'Ветка гнётся под снегом.', 'На ветке сидят две птицы.'],
  }),
  vocab('cactus', ['cactus', 'succulent'], {
    de: ['Kaktus', 'Der Kaktus steht auf der Fensterbank.', 'Der Kaktus hat spitze Stacheln.'],
    en: ['cactus', 'The cactus is on the windowsill.', 'The cactus has sharp spines.'],
    ru: ['кактус', 'Кактус стоит на подоконнике.', 'У кактуса острые колючки.'],
  }),
  vocab('mushroom', ['mushroom', 'fungus', 'toadstool'], {
    de: ['Pilz', 'Im Wald finden wir einen großen Pilz.', 'Diesen Pilz darf man nicht essen.'],
    en: ['mushroom', 'We find a big mushroom in the forest.', 'You must not eat this mushroom.'],
    ru: ['гриб', 'В лесу мы находим большой гриб.', 'Этот гриб нельзя есть.'],
  }),
  vocab('flower', ['flower', 'flowers', 'blossom', 'bloom', 'petal', 'wildflower', 'flowering plant', 'daisy', 'lavender', 'orchid'], {
    de: ['Blume', 'Die Blume blüht im Frühling.', 'Er schenkt ihr eine rote Blume.', 'Die Biene sitzt auf der Blume.'],
    en: ['flower', 'The flower blooms in spring.', 'He gives her a red flower.', 'The bee is sitting on the flower.'],
    ru: ['цветок', 'Цветок цветёт весной.', 'Он дарит ей красный цветок.', 'Пчела сидит на цветке.'],
  }),
  vocab('rose', ['rose', 'roses'], {
    de: ['Rose', 'Die Rose duftet herrlich.', 'Die Rose hat scharfe Dornen.'],
    en: ['rose', 'The rose smells wonderful.', 'The rose has sharp thorns.'],
    ru: ['роза', 'Роза чудесно пахнет.', 'У розы острые шипы.'],
  }),
  vocab('tulip', ['tulip', 'tulips'], {
    de: ['Tulpe', 'Im Frühling blüht die erste Tulpe.', 'Die gelbe Tulpe steht in einer Vase.'],
    en: ['tulip', 'The first tulip blooms in spring.', 'The yellow tulip is standing in a vase.'],
    ru: ['тюльпан', 'Весной расцветает первый тюльпан.', 'Жёлтый тюльпан стоит в вазе.'],
  }),
  vocab('sunflower', ['sunflower', 'sunflowers'], {
    de: ['Sonnenblume', 'Die Sonnenblume dreht sich zur Sonne.', 'Die Sonnenblume ist größer als das Kind.'],
    en: ['sunflower', 'The sunflower turns toward the sun.', 'The sunflower is taller than the child.'],
    ru: ['подсолнух', 'Подсолнух поворачивается к солнцу.', 'Подсолнух выше ребёнка.'],
  }),
  vocab('bouquet', ['bouquet', 'flower arrangement', 'floral arrangement', 'centrepiece', 'centerpiece', 'wreath'], {
    de: ['Blumenstrauß', 'Sie bekommt einen bunten Blumenstrauß.', 'Der Blumenstrauß steht auf dem Tisch.'],
    en: ['bouquet', 'She receives a colorful bouquet.', 'The bouquet is on the table.'],
    ru: ['букет', 'Ей дарят яркий букет.', 'Букет стоит на столе.'],
  }),
  vocab('garden', ['garden', 'backyard', 'yard', 'flower bed'], {
    de: ['Garten', 'Im Garten wachsen Tomaten und Kräuter.', 'Am Wochenende arbeiten wir im Garten.'],
    en: ['garden', 'Tomatoes and herbs grow in the garden.', 'We work in the garden at the weekend.'],
    ru: ['сад', 'В саду растут помидоры и травы.', 'По выходным мы работаем в саду.'],
  }),
  vocab('park', ['park', 'public park'], {
    de: ['Park', 'Im Park joggen viele Leute.', 'Sonntags gehen wir im Park spazieren.'],
    en: ['park', 'Many people are jogging in the park.', 'On Sundays we go for a walk in the park.'],
    ru: ['парк', 'В парке бегает много людей.', 'По воскресеньям мы гуляем в парке.'],
  }),
  vocab('vineyard', ['vineyard', 'winery', 'grapevine'], {
    de: ['Weinberg', 'Der Weinberg zieht sich den Hang hinauf.', 'Im Herbst wird im Weinberg geerntet.'],
    en: ['vineyard', 'The vineyard stretches up the slope.', 'In autumn the vineyard is harvested.'],
    ru: ['виноградник', 'Виноградник тянется вверх по склону.', 'Осенью на винограднике собирают урожай.'],
  }),
];
