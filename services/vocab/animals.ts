import { VocabEntry } from '../../types/vocab';
import { vocab } from './defineVocab';

// Haustiere, Nutztiere, Wildtiere, Meerestiere und Insekten.
export const ANIMAL_VOCAB: VocabEntry[] = [
  vocab('dog', ['dog', 'canine', 'golden retriever', 'labrador', 'poodle', 'terrier', 'dalmatian', 'basset hound', 'sheepdog', 'shetland sheepdog', 'cairn terrier', 'shikoku'], {
    de: ['Hund', 'Der Hund rennt über die Wiese.', 'Der Hund wartet geduldig vor der Tür.'],
    en: ['dog', 'The dog is running across the field.', 'The dog is waiting patiently at the door.'],
    ru: ['собака', 'Собака бежит по полю.', 'Собака терпеливо ждёт у двери.'],
  }),
  vocab('puppy', ['puppy', 'puppies'], {
    de: ['Welpe', 'Der Welpe spielt mit einem alten Schuh.', 'Der kleine Welpe schläft in seinem Korb.'],
    en: ['puppy', 'The puppy is playing with an old shoe.', 'The little puppy is sleeping in its basket.'],
    ru: ['щенок', 'Щенок играет со старым ботинком.', 'Маленький щенок спит в своей корзинке.'],
  }),
  vocab('cat', ['cat', 'feline', 'ragdoll', 'sphynx', 'pixie bob', 'tabby'], {
    de: ['Katze', 'Die Katze schläft auf dem Sofa.', 'Die Katze beobachtet die Vögel am Fenster.'],
    en: ['cat', 'The cat is sleeping on the couch.', 'The cat is watching the birds at the window.'],
    ru: ['кошка', 'Кошка спит на диване.', 'Кошка наблюдает за птицами у окна.'],
  }),
  vocab('kitten', ['kitten', 'kittens'], {
    de: ['Kätzchen', 'Das Kätzchen jagt einem Wollknäuel hinterher.', 'Das Kätzchen trinkt Milch aus einer Schale.'],
    en: ['kitten', 'The kitten is chasing a ball of yarn.', 'The kitten is drinking milk from a dish.'],
    ru: ['котёнок', 'Котёнок гоняется за клубком шерсти.', 'Котёнок пьёт молоко из блюдца.'],
  }),
  vocab('pet', ['pet'], {
    de: ['Haustier', 'Unser Haustier gehört zur Familie.', 'Viele Kinder wünschen sich ein Haustier.'],
    en: ['pet', 'Our pet is part of the family.', 'Many children wish for a pet.'],
    ru: ['домашнее животное', 'Наше домашнее животное — член семьи.', 'Многие дети мечтают о домашнем животном.'],
  }),
  vocab('hamster', ['hamster', 'gerbil', 'guinea pig'], {
    de: ['Hamster', 'Der Hamster stopft sich die Backen voll.', 'Nachts läuft der Hamster in seinem Rad.'],
    en: ['hamster', 'The hamster is stuffing its cheeks.', 'At night the hamster runs in its wheel.'],
    ru: ['хомяк', 'Хомяк набивает щёки.', 'Ночью хомяк бегает в своём колесе.'],
  }),
  vocab('rabbit', ['rabbit', 'bunny', 'hare'], {
    de: ['Kaninchen', 'Das Kaninchen knabbert an einem Salatblatt.', 'Das Kaninchen hoppelt durch den Garten.'],
    en: ['rabbit', 'The rabbit is nibbling a lettuce leaf.', 'The rabbit hops through the garden.'],
    ru: ['кролик', 'Кролик грызёт лист салата.', 'Кролик прыгает по саду.'],
  }),
  vocab('bird', ['bird', 'sparrow', 'songbird', 'robin', 'finch'], {
    de: ['Vogel', 'Der Vogel sitzt auf dem Ast.', 'Am Morgen singt ein Vogel vor dem Fenster.'],
    en: ['bird', 'The bird is sitting on the branch.', 'In the morning a bird sings outside the window.'],
    ru: ['птица', 'Птица сидит на ветке.', 'Утром за окном поёт птица.'],
  }),
  vocab('seagull', ['seagull', 'gull'], {
    de: ['Möwe', 'Die Möwe kreist über dem Hafen.', 'Eine Möwe hat mir das Brötchen geklaut.'],
    en: ['seagull', 'The seagull is circling above the harbor.', 'A seagull stole my bread roll.'],
    ru: ['чайка', 'Чайка кружит над портом.', 'Чайка украла у меня булочку.'],
  }),
  vocab('pigeon', ['pigeon', 'dove'], {
    de: ['Taube', 'Die Taube pickt Krümel vom Boden.', 'Eine weiße Taube sitzt auf dem Dach.'],
    en: ['pigeon', 'The pigeon is pecking crumbs from the ground.', 'A white pigeon is sitting on the roof.'],
    ru: ['голубь', 'Голубь клюёт крошки с земли.', 'Белый голубь сидит на крыше.'],
  }),
  vocab('parrot', ['parrot', 'macaw', 'cockatoo', 'budgie'], {
    de: ['Papagei', 'Der Papagei kann ein paar Wörter sprechen.', 'Der bunte Papagei sitzt auf ihrer Schulter.'],
    en: ['parrot', 'The parrot can say a few words.', 'The colorful parrot is sitting on her shoulder.'],
    ru: ['попугай', 'Попугай умеет говорить несколько слов.', 'Яркий попугай сидит у неё на плече.'],
  }),
  vocab('duck', ['duck', 'duckling', 'waterfowl', 'mallard'], {
    de: ['Ente', 'Die Ente schwimmt mit ihren Küken über den Teich.', 'Die Kinder füttern die Ente am See.'],
    en: ['duck', 'The duck swims across the pond with its ducklings.', 'The children are feeding the duck at the lake.'],
    ru: ['утка', 'Утка плывёт по пруду с утятами.', 'Дети кормят утку у озера.'],
  }),
  vocab('swan', ['swan'], {
    de: ['Schwan', 'Der Schwan gleitet elegant über das Wasser.', 'Ein weißer Schwan putzt seine Federn.'],
    en: ['swan', 'The swan glides elegantly across the water.', 'A white swan is cleaning its feathers.'],
    ru: ['лебедь', 'Лебедь грациозно скользит по воде.', 'Белый лебедь чистит перья.'],
  }),
  vocab('chicken', ['chicken', 'hen', 'rooster', 'poultry'], {
    de: ['Huhn', 'Das Huhn pickt Körner im Hof.', 'Jeden Morgen legt das Huhn ein Ei.'],
    en: ['chicken', 'The chicken is pecking grain in the yard.', 'The chicken lays an egg every morning.'],
    ru: ['курица', 'Курица клюёт зерно во дворе.', 'Каждое утро курица несёт яйцо.'],
  }),
  vocab('penguin', ['penguin'], {
    de: ['Pinguin', 'Der Pinguin watschelt über das Eis.', 'Der Pinguin springt kopfüber ins Wasser.'],
    en: ['penguin', 'The penguin waddles across the ice.', 'The penguin jumps headfirst into the water.'],
    ru: ['пингвин', 'Пингвин ковыляет по льду.', 'Пингвин прыгает в воду головой вперёд.'],
  }),
  vocab('horse', ['horse', 'pony', 'stallion', 'foal', 'bridle', 'rein'], {
    de: ['Pferd', 'Das Pferd steht auf der Weide.', 'Sie reitet jeden Samstag auf ihrem Pferd.'],
    en: ['horse', 'The horse is standing in the pasture.', 'She rides her horse every Saturday.'],
    ru: ['лошадь', 'Лошадь стоит на пастбище.', 'Каждую субботу она катается на своей лошади.'],
  }),
  vocab('cow', ['cow', 'cattle', 'calf', 'dairy cow'], {
    de: ['Kuh', 'Die Kuh steht gemütlich auf der Weide.', 'Die Kuh trägt eine Glocke um den Hals.'],
    en: ['cow', 'The cow stands calmly in the pasture.', 'The cow wears a bell around its neck.'],
    ru: ['корова', 'Корова спокойно стоит на пастбище.', 'У коровы на шее колокольчик.'],
  }),
  vocab('bull', ['bull', 'ox', 'bullfighting'], {
    de: ['Stier', 'Der Stier schaut uns misstrauisch an.', 'Der Stier hat große, spitze Hörner.'],
    en: ['bull', 'The bull is looking at us suspiciously.', 'The bull has big, pointed horns.'],
    ru: ['бык', 'Бык подозрительно смотрит на нас.', 'У быка большие острые рога.'],
  }),
  vocab('sheep', ['sheep', 'lamb', 'ram'], {
    de: ['Schaf', 'Das Schaf grast auf der grünen Weide.', 'Im Frühling wird das Schaf geschoren.'],
    en: ['sheep', 'The sheep grazes on the green pasture.', 'The sheep is sheared in spring.'],
    ru: ['овца', 'Овца пасётся на зелёном пастбище.', 'Весной овцу стригут.'],
  }),
  vocab('goat', ['goat', 'ibex'], {
    de: ['Ziege', 'Die Ziege klettert geschickt über die Felsen.', 'Die Ziege frisst sogar Papier.'],
    en: ['goat', 'The goat climbs skillfully over the rocks.', 'The goat even eats paper.'],
    ru: ['коза', 'Коза ловко карабкается по скалам.', 'Коза ест даже бумагу.'],
  }),
  vocab('pig', ['pig', 'piglet', 'hog'], {
    de: ['Schwein', 'Das Schwein wälzt sich im Schlamm.', 'Auf dem Bauernhof gibt es ein rosa Schwein.'],
    en: ['pig', 'The pig is rolling in the mud.', 'There is a pink pig on the farm.'],
    ru: ['свинья', 'Свинья валяется в грязи.', 'На ферме есть розовая свинья.'],
  }),
  vocab('donkey', ['donkey', 'mule'], {
    de: ['Esel', 'Der Esel trägt das Gepäck den Berg hinauf.', 'Der Esel will heute einfach nicht weitergehen.'],
    en: ['donkey', 'The donkey carries the luggage up the mountain.', 'The donkey simply refuses to keep going today.'],
    ru: ['осёл', 'Осёл несёт багаж в гору.', 'Осёл сегодня просто не хочет идти дальше.'],
  }),
  vocab('herd', ['herd', 'flock'], {
    de: ['Herde', 'Die Herde zieht über die Ebene.', 'Der Hirte treibt die Herde nach Hause.'],
    en: ['herd', 'The herd is moving across the plain.', 'The shepherd drives the herd home.'],
    ru: ['стадо', 'Стадо движется по равнине.', 'Пастух гонит стадо домой.'],
  }),
  vocab('squirrel', ['squirrel', 'chipmunk'], {
    de: ['Eichhörnchen', 'Das Eichhörnchen versteckt eine Nuss.', 'Das Eichhörnchen springt von Baum zu Baum.'],
    en: ['squirrel', 'The squirrel is hiding a nut.', 'The squirrel jumps from tree to tree.'],
    ru: ['белка', 'Белка прячет орех.', 'Белка прыгает с дерева на дерево.'],
  }),
  vocab('deer', ['deer', 'stag', 'roe deer', 'reindeer', 'elk', 'moose'], {
    de: ['Hirsch', 'Am Waldrand steht ein Hirsch.', 'Der Hirsch hat ein großes Geweih.'],
    en: ['deer', 'A deer is standing at the edge of the forest.', 'The deer has large antlers.'],
    ru: ['олень', 'На опушке леса стоит олень.', 'У оленя большие рога.'],
  }),
  vocab('fox', ['fox'], {
    de: ['Fuchs', 'Der Fuchs schleicht durch das hohe Gras.', 'Der Fuchs hat einen buschigen Schwanz.'],
    en: ['fox', 'The fox is creeping through the tall grass.', 'The fox has a bushy tail.'],
    ru: ['лиса', 'Лиса крадётся в высокой траве.', 'У лисы пушистый хвост.'],
  }),
  vocab('bear', ['bear', 'brown bear', 'polar bear'], {
    de: ['Bär', 'Der Bär sucht am Flussufer nach Fischen.', 'Im Winter schläft der Bär in seiner Höhle.'],
    en: ['bear', 'The bear searches for fish along the riverbank.', 'In winter the bear sleeps in its den.'],
    ru: ['медведь', 'Медведь ищет рыбу на берегу реки.', 'Зимой медведь спит в берлоге.'],
  }),
  vocab('elephant', ['elephant'], {
    de: ['Elefant', 'Der Elefant badet im Fluss.', 'Der Elefant spritzt sich mit dem Rüssel Wasser auf den Rücken.'],
    en: ['elephant', 'The elephant bathes in the river.', 'The elephant sprays water on its back with its trunk.'],
    ru: ['слон', 'Слон купается в реке.', 'Слон поливает спину водой из хобота.'],
  }),
  vocab('zebra', ['zebra'], {
    de: ['Zebra', 'Das Zebra läuft mit der Herde über die Savanne.', 'Jedes Zebra hat ein eigenes Streifenmuster.'],
    en: ['zebra', 'The zebra runs across the savanna with the herd.', 'Every zebra has its own stripe pattern.'],
    ru: ['зебра', 'Зебра бежит по саванне вместе со стадом.', 'У каждой зебры свой узор из полосок.'],
  }),
  vocab('giraffe', ['giraffe'], {
    de: ['Giraffe', 'Die Giraffe frisst die Blätter vom hohen Baum.', 'Die Giraffe ist das größte Tier im Zoo.'],
    en: ['giraffe', 'The giraffe eats leaves from the tall tree.', 'The giraffe is the tallest animal in the zoo.'],
    ru: ['жираф', 'Жираф ест листья с высокого дерева.', 'Жираф — самое высокое животное в зоопарке.'],
  }),
  vocab('lion', ['lion', 'lioness'], {
    de: ['Löwe', 'Der Löwe liegt faul im Schatten.', 'Der Löwe hat eine prächtige Mähne.'],
    en: ['lion', 'The lion is lying lazily in the shade.', 'The lion has a magnificent mane.'],
    ru: ['лев', 'Лев лениво лежит в тени.', 'У льва великолепная грива.'],
  }),
  vocab('tiger', ['tiger'], {
    de: ['Tiger', 'Der Tiger schleicht leise durch den Dschungel.', 'Der Tiger hat orange und schwarze Streifen.'],
    en: ['tiger', 'The tiger creeps quietly through the jungle.', 'The tiger has orange and black stripes.'],
    ru: ['тигр', 'Тигр тихо крадётся по джунглям.', 'У тигра оранжевые и чёрные полосы.'],
  }),
  vocab('monkey', ['monkey', 'ape', 'primate', 'gorilla', 'chimpanzee'], {
    de: ['Affe', 'Der Affe schwingt sich von Ast zu Ast.', 'Der Affe schält geschickt eine Banane.'],
    en: ['monkey', 'The monkey swings from branch to branch.', 'The monkey skillfully peels a banana.'],
    ru: ['обезьяна', 'Обезьяна перепрыгивает с ветки на ветку.', 'Обезьяна ловко чистит банан.'],
  }),
  vocab('camel', ['camel', 'dromedary'], {
    de: ['Kamel', 'Das Kamel trägt uns durch die Wüste.', 'Das Kamel kann lange ohne Wasser auskommen.'],
    en: ['camel', 'The camel carries us through the desert.', 'The camel can go a long time without water.'],
    ru: ['верблюд', 'Верблюд везёт нас через пустыню.', 'Верблюд может долго обходиться без воды.'],
  }),
  vocab('crocodile', ['crocodile', 'alligator'], {
    de: ['Krokodil', 'Das Krokodil liegt regungslos am Ufer.', 'Das Krokodil hat sehr scharfe Zähne.'],
    en: ['crocodile', 'The crocodile lies motionless on the bank.', 'The crocodile has very sharp teeth.'],
    ru: ['крокодил', 'Крокодил неподвижно лежит на берегу.', 'У крокодила очень острые зубы.'],
  }),
  vocab('turtle', ['turtle', 'tortoise', 'sea turtle'], {
    de: ['Schildkröte', 'Die Schildkröte schwimmt langsam durchs Meer.', 'Die Schildkröte zieht den Kopf in den Panzer.'],
    en: ['turtle', 'The turtle swims slowly through the sea.', 'The turtle pulls its head into its shell.'],
    ru: ['черепаха', 'Черепаха медленно плывёт в море.', 'Черепаха втягивает голову в панцирь.'],
  }),
  vocab('lizard', ['lizard', 'gecko', 'iguana', 'reptile'], {
    de: ['Eidechse', 'Die Eidechse sonnt sich auf dem warmen Stein.', 'Die Eidechse verschwindet blitzschnell in einer Ritze.'],
    en: ['lizard', 'The lizard is sunbathing on the warm stone.', 'The lizard disappears into a crack in a flash.'],
    ru: ['ящерица', 'Ящерица греется на тёплом камне.', 'Ящерица мгновенно исчезает в щели.'],
  }),
  vocab('snake', ['snake', 'serpent', 'python'], {
    de: ['Schlange', 'Die Schlange gleitet lautlos durchs Gras.', 'Die Schlange liegt zusammengerollt in der Sonne.'],
    en: ['snake', 'The snake glides silently through the grass.', 'The snake is lying coiled up in the sun.'],
    ru: ['змея', 'Змея бесшумно скользит в траве.', 'Змея лежит, свернувшись, на солнце.'],
  }),
  vocab('frog', ['frog', 'toad'], {
    de: ['Frosch', 'Der Frosch sitzt auf einem Seerosenblatt.', 'Am Abend quakt der Frosch im Teich.'],
    en: ['frog', 'The frog is sitting on a lily pad.', 'In the evening the frog croaks in the pond.'],
    ru: ['лягушка', 'Лягушка сидит на листе кувшинки.', 'Вечером лягушка квакает в пруду.'],
  }),
  vocab('fish', ['fish', 'goldfish', 'pomacentridae', 'clownfish', 'trout'], {
    de: ['Fisch', 'Der Fisch schwimmt im klaren Wasser.', 'Er hat heute einen großen Fisch gefangen.'],
    en: ['fish', 'The fish is swimming in the clear water.', 'He caught a big fish today.'],
    ru: ['рыба', 'Рыба плавает в чистой воде.', 'Сегодня он поймал большую рыбу.'],
  }),
  vocab('dolphin', ['dolphin'], {
    de: ['Delfin', 'Der Delfin springt neben dem Boot aus dem Wasser.', 'Der Delfin schwimmt sehr schnell.'],
    en: ['dolphin', 'The dolphin jumps out of the water next to the boat.', 'The dolphin swims very fast.'],
    ru: ['дельфин', 'Дельфин выпрыгивает из воды рядом с лодкой.', 'Дельфин плавает очень быстро.'],
  }),
  vocab('whale', ['whale', 'orca'], {
    de: ['Wal', 'In der Ferne taucht ein Wal auf.', 'Der Wal ist größer als unser Boot.'],
    en: ['whale', 'A whale surfaces in the distance.', 'The whale is bigger than our boat.'],
    ru: ['кит', 'Вдалеке всплывает кит.', 'Кит больше нашей лодки.'],
  }),
  vocab('seal', ['seal', 'sea lion', 'walrus'], {
    de: ['Robbe', 'Die Robbe liegt faul auf dem Felsen.', 'Die Robbe taucht nach Fischen.'],
    en: ['seal', 'The seal is lying lazily on the rock.', 'The seal dives for fish.'],
    ru: ['тюлень', 'Тюлень лениво лежит на скале.', 'Тюлень ныряет за рыбой.'],
  }),
  vocab('crab', ['crab', 'lobster'], {
    de: ['Krabbe', 'Die Krabbe läuft seitwärts über den Sand.', 'Unter dem Stein versteckt sich eine Krabbe.'],
    en: ['crab', 'The crab walks sideways across the sand.', 'A crab is hiding under the stone.'],
    ru: ['краб', 'Краб бежит боком по песку.', 'Под камнем прячется краб.'],
  }),
  vocab('jellyfish', ['jellyfish'], {
    de: ['Qualle', 'Im Wasser treibt eine Qualle.', 'Vorsicht, die Qualle kann brennen!'],
    en: ['jellyfish', 'A jellyfish is drifting in the water.', 'Careful, the jellyfish can sting!'],
    ru: ['медуза', 'В воде плавает медуза.', 'Осторожно, медуза может обжечь!'],
  }),
  vocab('shell', ['shell', 'seashell', 'scallop', 'conch'], {
    de: ['Muschel', 'Sie findet eine schöne Muschel im Sand.', 'Hält man die Muschel ans Ohr, hört man das Meer.'],
    en: ['shell', 'She finds a beautiful shell in the sand.', 'If you hold the shell to your ear, you can hear the sea.'],
    ru: ['ракушка', 'Она находит в песке красивую ракушку.', 'Если приложить ракушку к уху, слышно море.'],
  }),
  vocab('butterfly', ['butterfly', 'moth'], {
    de: ['Schmetterling', 'Der Schmetterling sitzt auf einer Blüte.', 'Der Schmetterling hat bunte Flügel.'],
    en: ['butterfly', 'The butterfly is sitting on a blossom.', 'The butterfly has colorful wings.'],
    ru: ['бабочка', 'Бабочка сидит на цветке.', 'У бабочки яркие крылья.'],
  }),
  vocab('bee', ['bee', 'bumblebee', 'honeybee', 'wasp'], {
    de: ['Biene', 'Die Biene sammelt Nektar.', 'Die Biene summt um die Blumen herum.'],
    en: ['bee', 'The bee is collecting nectar.', 'The bee is buzzing around the flowers.'],
    ru: ['пчела', 'Пчела собирает нектар.', 'Пчела жужжит вокруг цветов.'],
  }),
  vocab('ladybug', ['ladybug', 'ladybird'], {
    de: ['Marienkäfer', 'Ein Marienkäfer sitzt auf meiner Hand.', 'Der Marienkäfer hat sieben Punkte.'],
    en: ['ladybug', 'A ladybug is sitting on my hand.', 'The ladybug has seven spots.'],
    ru: ['божья коровка', 'У меня на руке сидит божья коровка.', 'У божьей коровки семь точек.'],
  }),
  vocab('insect', ['insect', 'bug', 'beetle', 'larva', 'dragonfly', 'ant'], {
    de: ['Insekt', 'Ein kleines Insekt krabbelt über das Blatt.', 'Das Insekt hat sechs Beine.'],
    en: ['insect', 'A small insect is crawling across the leaf.', 'The insect has six legs.'],
    ru: ['насекомое', 'Маленькое насекомое ползёт по листу.', 'У насекомого шесть ног.'],
  }),
  vocab('spider', ['spider', 'spider web', 'cobweb'], {
    de: ['Spinne', 'Die Spinne webt ein feines Netz.', 'In der Ecke sitzt eine kleine Spinne.'],
    en: ['spider', 'The spider is weaving a fine web.', 'A small spider is sitting in the corner.'],
    ru: ['паук', 'Паук плетёт тонкую паутину.', 'В углу сидит маленький паук.'],
  }),
  vocab('snail', ['snail', 'slug'], {
    de: ['Schnecke', 'Die Schnecke kriecht langsam über den Weg.', 'Nach dem Regen kommt die Schnecke heraus.'],
    en: ['snail', 'The snail is crawling slowly across the path.', 'The snail comes out after the rain.'],
    ru: ['улитка', 'Улитка медленно ползёт по дорожке.', 'После дождя улитка выползает наружу.'],
  }),
  vocab('dinosaur', ['dinosaur'], {
    de: ['Dinosaurier', 'Im Museum steht das Skelett eines Dinosauriers.', 'Das Kind spielt mit einem Dinosaurier aus Plastik.'],
    en: ['dinosaur', 'A dinosaur skeleton stands in the museum.', 'The child is playing with a plastic dinosaur.'],
    ru: ['динозавр', 'В музее стоит скелет динозавра.', 'Ребёнок играет с пластиковым динозавром.'],
  }),
];
