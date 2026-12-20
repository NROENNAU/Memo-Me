import { VocabEntry } from '../../types/vocab';
import { vocab } from './defineVocab';

// Mahlzeiten, Gerichte, Obst, Gemüse und Getränke.
export const FOOD_VOCAB: VocabEntry[] = [
  vocab('food', ['food', 'meal', 'dish', 'cuisine', 'fast food', 'bento', 'snack'], {
    de: ['Essen', 'Das Essen hat allen sehr gut geschmeckt.', 'Das Essen ist gleich fertig.'],
    en: ['food', 'Everyone really enjoyed the food.', 'The food will be ready soon.'],
    ru: ['еда', 'Еда всем очень понравилась.', 'Еда почти готова.'],
  }),
  vocab('breakfast', ['breakfast', 'brunch'], {
    de: ['Frühstück', 'Zum Frühstück gibt es Brötchen und Kaffee.', 'Das Frühstück auf der Terrasse ist das Beste am Urlaub.'],
    en: ['breakfast', 'There are rolls and coffee for breakfast.', 'Breakfast on the terrace is the best part of the vacation.'],
    ru: ['завтрак', 'На завтрак булочки и кофе.', 'Завтрак на террасе — лучшее в отпуске.'],
  }),
  vocab('lunch', ['lunch', 'luncheon'], {
    de: ['Mittagessen', 'Zum Mittagessen gibt es Nudeln.', 'Nach dem Mittagessen machen wir einen Spaziergang.'],
    en: ['lunch', 'We are having pasta for lunch.', 'After lunch we go for a walk.'],
    ru: ['обед', 'На обед у нас макароны.', 'После обеда мы идём гулять.'],
  }),
  vocab('dinner', ['dinner', 'supper'], {
    de: ['Abendessen', 'Das Abendessen steht um sieben auf dem Tisch.', 'Zum Abendessen sind Freunde eingeladen.'],
    en: ['dinner', 'Dinner is on the table at seven.', 'Friends are invited to dinner.'],
    ru: ['ужин', 'Ужин подают в семь.', 'На ужин приглашены друзья.'],
  }),
  vocab('picnic', ['picnic', 'picnic basket'], {
    de: ['Picknick', 'Wir machen ein Picknick auf der Wiese.', 'Für das Picknick packen wir einen Korb.'],
    en: ['picnic', 'We have a picnic in the meadow.', 'We pack a basket for the picnic.'],
    ru: ['пикник', 'Мы устраиваем пикник на лугу.', 'Для пикника мы собираем корзину.'],
  }),
  vocab('barbecue', ['barbecue', 'bbq', 'grill', 'grilling'], {
    de: ['Grillen', 'Am Wochenende treffen wir uns zum Grillen.', 'Beim Grillen steht Papa immer am Rost.'],
    en: ['barbecue', 'We meet for a barbecue at the weekend.', 'Dad always stands at the grill at a barbecue.'],
    ru: ['барбекю', 'В выходные мы собираемся на барбекю.', 'На барбекю папа всегда стоит у гриля.'],
  }),
  vocab('cake', ['cake', 'birthday cake', 'wedding cake', 'icing', 'cupcake'], {
    de: ['Kuchen', 'Zum Geburtstag gab es einen riesigen Kuchen.', 'Der Kuchen ist noch warm aus dem Ofen.'],
    en: ['cake', 'There was a huge cake for the birthday.', 'The cake is still warm from the oven.'],
    ru: ['торт', 'На день рождения был огромный торт.', 'Торт ещё тёплый, только из духовки.'],
  }),
  vocab('pie', ['pie', 'tart', 'pasteles'], {
    de: ['Obstkuchen', 'Der Obstkuchen ist mit Äpfeln belegt.', 'Zum Kaffee gibt es ein Stück Obstkuchen.'],
    en: ['pie', 'The pie is filled with apples.', 'There is a piece of pie with the coffee.'],
    ru: ['пирог', 'Это пирог с яблоками.', 'К кофе подают кусок пирога.'],
  }),
  vocab('dessert', ['dessert', 'pudding', 'sweets', 'pastry', 'confectionery'], {
    de: ['Nachtisch', 'Als Nachtisch gibt es Schokoladenpudding.', 'Für den Nachtisch ist immer noch Platz.'],
    en: ['dessert', 'There is chocolate pudding for dessert.', 'There is always room for dessert.'],
    ru: ['десерт', 'На десерт шоколадный пудинг.', 'Для десерта всегда найдётся место.'],
  }),
  vocab('cookie', ['cookie', 'cookies', 'biscuit'], {
    de: ['Keks', 'Zum Tee gibt es einen Keks.', 'Der Keks ist mit Schokolade überzogen.'],
    en: ['cookie', 'There is a cookie with the tea.', 'The cookie is covered in chocolate.'],
    ru: ['печенье', 'К чаю подают печенье.', 'Печенье покрыто шоколадом.'],
  }),
  vocab('chocolate', ['chocolate'], {
    de: ['Schokolade', 'Die Schokolade schmilzt in der Sonne.', 'Sie gönnt sich ein Stück Schokolade.'],
    en: ['chocolate', 'The chocolate is melting in the sun.', 'She treats herself to a piece of chocolate.'],
    ru: ['шоколад', 'Шоколад тает на солнце.', 'Она позволяет себе кусочек шоколада.'],
  }),
  vocab('ice_cream', ['ice cream', 'gelato', 'sorbet', 'ice cream cone', 'frozen dessert'], {
    de: ['Eis', 'Im Sommer essen wir fast jeden Tag Eis.', 'Das Eis tropft schon von der Waffel.'],
    en: ['ice cream', 'In summer we eat ice cream almost every day.', 'The ice cream is already dripping from the cone.'],
    ru: ['мороженое', 'Летом мы едим мороженое почти каждый день.', 'Мороженое уже капает с рожка.'],
  }),
  vocab('donut', ['donut', 'doughnut'], {
    de: ['Donut', 'Der Donut ist mit rosa Zuckerguss überzogen.', 'Zum Kaffee holt er sich einen Donut.'],
    en: ['donut', 'The donut is covered with pink icing.', 'He gets a donut to go with his coffee.'],
    ru: ['пончик', 'Пончик покрыт розовой глазурью.', 'К кофе он берёт пончик.'],
  }),
  vocab('bread', ['bread', 'bun', 'baguette', 'loaf', 'bread roll', 'croissant', 'bakery'], {
    de: ['Brot', 'Das Brot schmeckt noch warm am besten.', 'Beim Bäcker kaufen wir ein frisches Brot.'],
    en: ['bread', 'The bread tastes best while still warm.', 'We buy a fresh loaf of bread at the bakery.'],
    ru: ['хлеб', 'Хлеб вкуснее всего тёплым.', 'В пекарне мы покупаем свежий хлеб.'],
  }),
  vocab('sandwich', ['sandwich', 'toast'], {
    de: ['Sandwich', 'Er packt sich ein Sandwich für die Mittagspause ein.', 'Das Sandwich ist mit Käse und Tomaten belegt.'],
    en: ['sandwich', 'He packs a sandwich for his lunch break.', 'The sandwich is filled with cheese and tomatoes.'],
    ru: ['сэндвич', 'Он берёт с собой сэндвич на обеденный перерыв.', 'В сэндвиче сыр и помидоры.'],
  }),
  vocab('hot_dog', ['hot dog', 'sausage'], {
    de: ['Hotdog', 'Am Imbissstand kauft er sich einen Hotdog.', 'Auf dem Hotdog sind Senf und Ketchup.'],
    en: ['hot dog', 'He buys a hot dog at the snack stand.', 'There is mustard and ketchup on the hot dog.'],
    ru: ['хот-дог', 'В киоске он покупает хот-дог.', 'На хот-доге горчица и кетчуп.'],
  }),
  vocab('burger', ['burger', 'hamburger', 'cheeseburger'], {
    de: ['Burger', 'Der Burger ist riesig und saftig.', 'Zum Burger gibt es Pommes.'],
    en: ['burger', 'The burger is huge and juicy.', 'The burger comes with fries.'],
    ru: ['бургер', 'Бургер огромный и сочный.', 'К бургеру подают картошку фри.'],
  }),
  vocab('fries', ['french fries', 'fries', 'chips'], {
    de: ['Pommes', 'Die Pommes sind knusprig und heiß.', 'Die Kinder teilen sich eine Portion Pommes.'],
    en: ['fries', 'The fries are crispy and hot.', 'The children share a portion of fries.'],
    ru: ['картошка фри', 'Картошка фри хрустящая и горячая.', 'Дети делят порцию картошки фри.'],
  }),
  vocab('pizza', ['pizza'], {
    de: ['Pizza', 'Freitags bestellen wir meistens Pizza.', 'Die Pizza kommt heiß aus dem Steinofen.'],
    en: ['pizza', 'We usually order pizza on Fridays.', 'The pizza comes hot out of the stone oven.'],
    ru: ['пицца', 'По пятницам мы обычно заказываем пиццу.', 'Пицца выходит горячей из каменной печи.'],
  }),
  vocab('pasta', ['pasta', 'spaghetti', 'noodles', 'noodle', 'couscous'], {
    de: ['Nudeln', 'Die Nudeln kochen im großen Topf.', 'Zum Abendessen gibt es Nudeln mit Tomatensoße.'],
    en: ['pasta', 'The pasta is cooking in a big pot.', 'We are having pasta with tomato sauce for dinner.'],
    ru: ['макароны', 'Макароны варятся в большой кастрюле.', 'На ужин макароны с томатным соусом.'],
  }),
  vocab('soup', ['soup', 'pho', 'broth', 'stew'], {
    de: ['Suppe', 'Die Suppe ist heiß, pass auf!', 'Im Winter wärmt eine Suppe von innen.'],
    en: ['soup', 'The soup is hot, be careful!', 'In winter a soup warms you up from the inside.'],
    ru: ['суп', 'Суп горячий, осторожно!', 'Зимой суп согревает изнутри.'],
  }),
  vocab('salad', ['salad', 'lettuce'], {
    de: ['Salat', 'Der Salat ist frisch aus dem Garten.', 'Zum Grillen machen wir einen großen Salat.'],
    en: ['salad', 'The salad is fresh from the garden.', 'We make a big salad for the barbecue.'],
    ru: ['салат', 'Салат только что с грядки.', 'К барбекю мы делаем большой салат.'],
  }),
  vocab('sushi', ['sushi', 'sashimi'], {
    de: ['Sushi', 'Das Sushi ist kunstvoll angerichtet.', 'Wir essen Sushi mit Stäbchen.'],
    en: ['sushi', 'The sushi is beautifully arranged.', 'We eat sushi with chopsticks.'],
    ru: ['суши', 'Суши красиво разложены.', 'Мы едим суши палочками.'],
  }),
  vocab('cheese', ['cheese'], {
    de: ['Käse', 'Der Käse kommt aus der Schweiz.', 'Zum Wein gibt es Käse.'],
    en: ['cheese', 'The cheese comes from Switzerland.', 'There is cheese with the wine.'],
    ru: ['сыр', 'Сыр из Швейцарии.', 'К вину подают сыр.'],
  }),
  vocab('egg', ['egg', 'eggs', 'fried egg', 'boiled egg', 'omelette'], {
    de: ['Ei', 'Zum Frühstück gibt es ein gekochtes Ei.', 'Das Ei ist noch warm.'],
    en: ['egg', 'There is a boiled egg for breakfast.', 'The egg is still warm.'],
    ru: ['яйцо', 'На завтрак варёное яйцо.', 'Яйцо ещё тёплое.'],
  }),
  vocab('meat', ['meat', 'steak', 'beef', 'pork', 'roast'], {
    de: ['Fleisch', 'Das Fleisch brutzelt auf dem Grill.', 'Er isst kein Fleisch.'],
    en: ['meat', 'The meat is sizzling on the grill.', 'He doesn’t eat meat.'],
    ru: ['мясо', 'Мясо шкворчит на гриле.', 'Он не ест мяса.'],
  }),
  vocab('seafood', ['seafood', 'shrimp', 'prawn', 'mussel', 'oyster', 'paella'], {
    de: ['Meeresfrüchte', 'Am Hafen essen wir frische Meeresfrüchte.', 'Die Paella ist voller Meeresfrüchte.'],
    en: ['seafood', 'We eat fresh seafood at the harbor.', 'The paella is full of seafood.'],
    ru: ['морепродукты', 'В порту мы едим свежие морепродукты.', 'Паэлья полна морепродуктов.'],
  }),
  vocab('fruit', ['fruit', 'fruits', 'berry', 'berries'], {
    de: ['Obst', 'Frisches Obst gehört jeden Morgen zum Frühstück.', 'Auf dem Markt ist das Obst besonders günstig.'],
    en: ['fruit', 'Fresh fruit is part of breakfast every morning.', 'The fruit is especially cheap at the market.'],
    ru: ['фрукты', 'Свежие фрукты есть на завтраке каждое утро.', 'На рынке фрукты особенно дешёвые.'],
  }),
  vocab('vegetables', ['vegetable', 'vegetables', 'veggie', 'produce'], {
    de: ['Gemüse', 'Das Gemüse kommt direkt vom Bauernhof.', 'Kinder sollen viel Gemüse essen.'],
    en: ['vegetables', 'The vegetables come straight from the farm.', 'Children should eat lots of vegetables.'],
    ru: ['овощи', 'Овощи привезли прямо с фермы.', 'Детям нужно есть много овощей.'],
  }),
  vocab('apple', ['apple', 'apples'], {
    de: ['Apfel', 'Sie isst jeden Tag einen Apfel.', 'Der Apfel ist rot und knackig.'],
    en: ['apple', 'She eats an apple every day.', 'The apple is red and crunchy.'],
    ru: ['яблоко', 'Она ест яблоко каждый день.', 'Яблоко красное и хрустящее.'],
  }),
  vocab('banana', ['banana', 'bananas'], {
    de: ['Banane', 'Sie schält eine reife Banane.', 'Die Banane ist noch etwas grün.'],
    en: ['banana', 'She peels a ripe banana.', 'The banana is still a bit green.'],
    ru: ['банан', 'Она чистит спелый банан.', 'Банан ещё немного зелёный.'],
  }),
  vocab('orange', ['orange', 'oranges', 'mandarin', 'clementine', 'tangerine'], {
    de: ['Orange', 'Die Orange schmeckt herrlich saftig.', 'Er presst eine Orange zu Saft aus.'],
    en: ['orange', 'The orange tastes wonderfully juicy.', 'He squeezes an orange into juice.'],
    ru: ['апельсин', 'Апельсин на вкус восхитительно сочный.', 'Он выжимает сок из апельсина.'],
  }),
  vocab('lemon', ['lemon', 'lime', 'citrus'], {
    de: ['Zitrone', 'Die Zitrone ist sehr sauer.', 'In den Tee kommt eine Scheibe Zitrone.'],
    en: ['lemon', 'The lemon is very sour.', 'A slice of lemon goes into the tea.'],
    ru: ['лимон', 'Лимон очень кислый.', 'В чай кладут ломтик лимона.'],
  }),
  vocab('strawberry', ['strawberry', 'strawberries'], {
    de: ['Erdbeere', 'Die Erdbeere ist süß und saftig.', 'Im Juni pflücken wir die erste Erdbeere.'],
    en: ['strawberry', 'The strawberry is sweet and juicy.', 'In June we pick the first strawberry.'],
    ru: ['клубника', 'Клубника сладкая и сочная.', 'В июне мы собираем первую клубнику.'],
  }),
  vocab('grape', ['grape', 'grapes'], {
    de: ['Traube', 'Die Traube hängt reif am Weinstock.', 'Sie nascht eine Traube nach der anderen.'],
    en: ['grape', 'The grape hangs ripe on the vine.', 'She snacks on one grape after another.'],
    ru: ['виноград', 'Виноград висит спелым на лозе.', 'Она ест одну виноградину за другой.'],
  }),
  vocab('watermelon', ['watermelon', 'melon'], {
    de: ['Wassermelone', 'Die Wassermelone ist innen knallrot.', 'Am Strand teilen wir eine Wassermelone.'],
    en: ['watermelon', 'The watermelon is bright red inside.', 'We share a watermelon at the beach.'],
    ru: ['арбуз', 'Арбуз внутри ярко-красный.', 'На пляже мы делим арбуз.'],
  }),
  vocab('pineapple', ['pineapple'], {
    de: ['Ananas', 'Die Ananas duftet süß.', 'Er schneidet die Ananas in Stücke.'],
    en: ['pineapple', 'The pineapple smells sweet.', 'He cuts the pineapple into pieces.'],
    ru: ['ананас', 'Ананас сладко пахнет.', 'Он режет ананас на кусочки.'],
  }),
  vocab('tomato', ['tomato', 'tomatoes', 'cherry tomato'], {
    de: ['Tomate', 'Die Tomate ist reif und rot.', 'Im Salat ist eine frische Tomate.'],
    en: ['tomato', 'The tomato is ripe and red.', 'There is a fresh tomato in the salad.'],
    ru: ['помидор', 'Помидор спелый и красный.', 'В салате свежий помидор.'],
  }),
  vocab('broccoli', ['broccoli'], {
    de: ['Brokkoli', 'Zum Abendessen gibt es gedünsteten Brokkoli.', 'Brokkoli sieht aus wie ein kleiner Baum.'],
    en: ['broccoli', 'Steamed broccoli is served for dinner.', 'Broccoli looks like a little tree.'],
    ru: ['брокколи', 'На ужин подают тушёную брокколи.', 'Брокколи похожа на маленькое дерево.'],
  }),
  vocab('carrot', ['carrot', 'carrots'], {
    de: ['Karotte', 'Das Kaninchen knabbert an einer Karotte.', 'Die Karotte ist frisch aus der Erde.'],
    en: ['carrot', 'The rabbit nibbles on a carrot.', 'The carrot is fresh from the ground.'],
    ru: ['морковь', 'Кролик грызёт морковь.', 'Морковь только что из земли.'],
  }),
  vocab('coffee', ['coffee', 'espresso', 'cappuccino', 'latte'], {
    de: ['Kaffee', 'Am Morgen trinkt er immer eine Tasse Kaffee.', 'Der Kaffee duftet durch die ganze Wohnung.'],
    en: ['coffee', 'He always drinks a cup of coffee in the morning.', 'The smell of coffee fills the whole apartment.'],
    ru: ['кофе', 'Утром он всегда пьёт чашку кофе.', 'Аромат кофе разносится по всей квартире.'],
  }),
  vocab('tea', ['tea', 'green tea', 'herbal tea', 'teapot'], {
    de: ['Tee', 'Am Nachmittag trinken wir Tee.', 'Der Tee ist noch zu heiß.'],
    en: ['tea', 'We drink tea in the afternoon.', 'The tea is still too hot.'],
    ru: ['чай', 'Днём мы пьём чай.', 'Чай ещё слишком горячий.'],
  }),
  vocab('juice', ['juice', 'orange juice', 'smoothie'], {
    de: ['Saft', 'Zum Frühstück trinkt sie frischen Saft.', 'Der Saft ist aus Orangen gepresst.'],
    en: ['juice', 'She drinks fresh juice at breakfast.', 'The juice is squeezed from oranges.'],
    ru: ['сок', 'На завтрак она пьёт свежий сок.', 'Сок выжат из апельсинов.'],
  }),
  vocab('lemonade', ['lemonade', 'cola', 'soda', 'soft drink'], {
    de: ['Limonade', 'Die Kinder trinken eiskalte Limonade.', 'Die Limonade sprudelt im Glas.'],
    en: ['lemonade', 'The children drink ice-cold lemonade.', 'The lemonade fizzes in the glass.'],
    ru: ['лимонад', 'Дети пьют ледяной лимонад.', 'Лимонад шипит в стакане.'],
  }),
  vocab('wine', ['wine', 'red wine', 'white wine', 'rose wine'], {
    de: ['Wein', 'Zum Essen gab es ein Glas Wein.', 'Der Wein kommt aus Italien.'],
    en: ['wine', 'There was a glass of wine with the meal.', 'The wine comes from Italy.'],
    ru: ['вино', 'К еде подали бокал вина.', 'Вино из Италии.'],
  }),
  vocab('beer', ['beer', 'lager', 'pint'], {
    de: ['Bier', 'Nach der Wanderung trinken wir ein kühles Bier.', 'Das Bier hat eine dicke Schaumkrone.'],
    en: ['beer', 'After the hike we drink a cold beer.', 'The beer has a thick head of foam.'],
    ru: ['пиво', 'После похода мы пьём холодное пиво.', 'У пива густая пена.'],
  }),
  vocab('cocktail', ['cocktail', 'cocktails', 'mixed drink', 'margarita', 'mojito'], {
    de: ['Cocktail', 'Am Strand bestellen wir einen bunten Cocktail.', 'Im Cocktail schwimmt ein Stück Ananas.'],
    en: ['cocktail', 'We order a colorful cocktail at the beach.', 'A piece of pineapple floats in the cocktail.'],
    ru: ['коктейль', 'На пляже мы заказываем яркий коктейль.', 'В коктейле плавает кусочек ананаса.'],
  }),
];
