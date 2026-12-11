
/* =====================================================================
   ✋ NAME FIVE
   The team shouts out five things in a category before the clock runs out.
   c = the category (finishes the sentence "Name five…"), e = an emoji for the card,
   a = example answers, shown at the reveal ("Some we thought of").
   Letter rounds ("…starting with B") only pick a letter that at least 3 of the
   examples start with, so add plenty of examples (12+) to get more letter options.
   Keep categories everyday: anyone should be able to get two or three.
   ===================================================================== */
const NAME_FIVE = [
  // ---- Food & drink ----
  {c:"things you'd buy at a servo", e:"⛽", a:["Petrol","Pie","Chips","Ice","Milk","Coffee","Sausage roll","Chocolate","Energy drink","Gas bottle","Bread","Lollies","Newspaper","Car wash","Phone charger","Water"]},
  {c:"pizza toppings", e:"🍕", a:["Pepperoni","Ham","Pineapple","Mushroom","Olives","Cheese","Onion","Capsicum","Anchovies","Bacon","Chicken","Prawns","Salami","Spinach","Basil","Jalapeño","Tomato","Egg"]},
  {c:"things at a Sunday barbie", e:"🍖", a:["Sausages","Snags","Bread","Onions","Tomato sauce","Steak","Salad","Coleslaw","Corn","Prawns","Burgers","Beer","Tongs","Esky","Chops","Potato salad","Halloumi","Chicken skewers"]},
  {c:"breakfast foods", e:"🥞", a:["Toast","Cereal","Eggs","Bacon","Pancakes","Porridge","Yoghurt","Muesli","Croissant","Waffles","Avocado","Vegemite","Hash brown","Smoothie","Fruit","Crumpets","Weet-Bix","Baked beans"]},
  {c:"fruits", e:"🍓", a:["Apple","Banana","Mango","Orange","Pear","Peach","Plum","Grape","Kiwi","Lemon","Lime","Cherry","Watermelon","Pineapple","Strawberry","Blueberry","Papaya","Passionfruit","Apricot","Fig"]},
  {c:"vegetables", e:"🥕", a:["Carrot","Potato","Pumpkin","Broccoli","Cabbage","Cauliflower","Peas","Corn","Onion","Lettuce","Spinach","Beans","Celery","Capsicum","Zucchini","Eggplant","Beetroot","Sweet potato","Kale","Leek"]},
  {c:"ice-cream flavours", e:"🍦", a:["Vanilla","Chocolate","Strawberry","Mint choc chip","Cookies and cream","Rum and raisin","Caramel","Mango","Pistachio","Coconut","Coffee","Hokey pokey","Banana","Lemon","Neapolitan","Bubblegum","Salted caramel","Rocky road"]},
  {c:"things in a lunchbox", e:"🍱", a:["Sandwich","Apple","Muesli bar","Yoghurt","Cheese","Crackers","Juice","Carrot sticks","Banana","Biscuits","Popcorn","Wrap","Sushi","Water bottle","Grapes","Leftovers","Chips","Fruit cup"]},
  {c:"things you'd order at a café", e:"☕", a:["Flat white","Latte","Cappuccino","Long black","Chai","Hot chocolate","Smashed avo","Banana bread","Croissant","Muffin","Toastie","Eggs Benedict","Smoothie","Babycino","Iced coffee","Scone","Big breakfast","Mocha"]},
  {c:"cheeses", e:"🧀", a:["Cheddar","Brie","Camembert","Feta","Mozzarella","Parmesan","Swiss","Gouda","Blue cheese","Ricotta","Halloumi","Edam","Colby","Cream cheese","Mascarpone","Goat's cheese","Bocconcini","Jarlsberg"]},
  {c:"things you can put on toast", e:"🍞", a:["Butter","Vegemite","Jam","Peanut butter","Honey","Avocado","Cheese","Eggs","Nutella","Tomato","Baked beans","Marmalade","Mushrooms","Spaghetti","Banana","Hummus","Ricotta","Salmon"]},
  {c:"chocolate bars", e:"🍫", a:["Mars","Snickers","Twix","Kit Kat","Crunchie","Cherry Ripe","Picnic","Boost","Bounty","Caramello Koala","Freddo","Violet Crumble","Milky Way","Toblerone","Aero","Time Out","Turkish Delight","Polly Waffle"]},
  {c:"Aussie lollies and snacks", e:"🍬", a:["Tim Tams","Fantales","Minties","Freddo","Caramello Koala","Snakes","Redskins","Milkos","Jaffas","Shapes","Twisties","Cheezels","Arnott's Assorted","Clinkers","Chicos","Smith's chips","Fairy bread","Mint Slice"]},
  {c:"herbs or spices", e:"🌿", a:["Basil","Parsley","Coriander","Mint","Rosemary","Thyme","Oregano","Cinnamon","Pepper","Paprika","Cumin","Turmeric","Ginger","Chilli","Garlic","Nutmeg","Dill","Sage","Saffron","Bay leaf"]},
  {c:"pasta shapes", e:"🍝", a:["Spaghetti","Penne","Fusilli","Linguine","Fettuccine","Lasagne","Macaroni","Ravioli","Tortellini","Farfalle","Rigatoni","Gnocchi","Orzo","Pappardelle","Shells","Angel hair","Cannelloni","Spirals"]},
  {c:"cocktails or mocktails", e:"🍹", a:["Mojito","Margarita","Piña colada","Cosmopolitan","Espresso martini","Martini","Daiquiri","Spritz","Negroni","Bloody Mary","Long Island iced tea","Sangria","Shirley Temple","Pimm's","Gin and tonic","Mai tai","Old fashioned","Caipirinha"]},
  {c:"takeaway foods", e:"🥡", a:["Pizza","Burger","Fish and chips","Sushi","Kebab","Dumplings","Fried rice","Pad thai","Curry","Fried chicken","Tacos","Noodles","Pho","Souvlaki","Burrito","Hot chips","Laksa","Ramen"]},
  {c:"things in a fridge", e:"🧊", a:["Milk","Butter","Eggs","Cheese","Yoghurt","Juice","Ham","Tomato sauce","Mayonnaise","Lettuce","Leftovers","Water","Jam","Beer","Carrots","Mustard","Pickles","Cream"]},
  {c:"desserts", e:"🍰", a:["Pavlova","Cheesecake","Tiramisu","Brownie","Ice cream","Apple pie","Sticky date pudding","Crème brûlée","Pancakes","Trifle","Lamington","Mousse","Pudding","Gelato","Banoffee pie","Churros","Tart","Sundae"]},

  // ---- Animals & nature ----
  {c:"Australian animals", e:"🦘", a:["Kangaroo","Koala","Wombat","Emu","Platypus","Echidna","Kookaburra","Quokka","Dingo","Wallaby","Possum","Cassowary","Tasmanian devil","Galah","Cockatoo","Goanna","Crocodile","Bilby","Numbat","Magpie"]},
  {c:"animals at the zoo", e:"🦁", a:["Lion","Tiger","Elephant","Giraffe","Zebra","Monkey","Gorilla","Penguin","Hippo","Rhino","Bear","Meerkat","Flamingo","Kangaroo","Koala","Seal","Cheetah","Orangutan","Snake","Red panda"]},
  {c:"sea creatures", e:"🐠", a:["Shark","Whale","Dolphin","Octopus","Jellyfish","Crab","Starfish","Seahorse","Turtle","Stingray","Squid","Lobster","Clownfish","Seal","Eel","Prawn","Sea urchin","Manta ray","Oyster","Orca"]},
  {c:"birds", e:"🐦", a:["Magpie","Kookaburra","Cockatoo","Galah","Emu","Pelican","Penguin","Seagull","Owl","Eagle","Parrot","Pigeon","Crow","Duck","Swan","Lorikeet","Flamingo","Peacock","Ibis","Robin"]},
  {c:"dog breeds", e:"🐕", a:["Labrador","Poodle","Golden retriever","Beagle","Kelpie","Border collie","Dachshund","Pug","Bulldog","Chihuahua","German shepherd","Husky","Cavoodle","Staffy","Corgi","Greyhound","Boxer","Jack Russell","Rottweiler","Spoodle"]},
  {c:"insects or creepy-crawlies", e:"🐞", a:["Ant","Bee","Butterfly","Spider","Fly","Mosquito","Cockroach","Ladybird","Beetle","Grasshopper","Dragonfly","Moth","Cicada","Wasp","Caterpillar","Cricket","Snail","Worm","Centipede","Firefly"]},
  {c:"things you'd see in a garden", e:"🌻", a:["Flowers","Grass","Trees","Hose","Shed","Gnome","Birdbath","Lawnmower","Roses","Snail","Wheelbarrow","Vegetable patch","Fence","Sprinkler","Bees","Compost bin","Clothesline","Hammock"]},
  {c:"flowers", e:"🌸", a:["Rose","Tulip","Daisy","Sunflower","Lily","Orchid","Lavender","Waratah","Wattle","Daffodil","Carnation","Hibiscus","Jasmine","Frangipani","Poppy","Gerbera","Peony","Magnolia","Iris","Bird of paradise"]},
  {c:"things that are green", e:"🟢", a:["Grass","Frog","Lime","Broccoli","Leaf","Cucumber","Kiwi fruit","Avocado","Peas","Lettuce","Emerald","Traffic light","Shrek","Crocodile","Money","Grasshopper","Pickle","Mint"]},
  {c:"things that are yellow", e:"🟡", a:["Banana","Sun","Lemon","Corn","Taxi","Bee","Duck","Cheese","Butter","Sunflower","School bus","Mustard","Pineapple","Egg yolk","Wattle","Minion","Highlighter","Tennis ball"]},
  {c:"things that are red", e:"🔴", a:["Strawberry","Tomato","Fire truck","Stop sign","Apple","Heart","Rose","Cherry","Ladybird","Lipstick","Chilli","Blood","Postbox","Lobster","Watermelon","Ruby","Brick","Santa suit"]},
  {c:"things that are round", e:"⚪", a:["Ball","Wheel","Coin","Plate","Orange","Clock","Pizza","Moon","Sun","Ring","Button","Doughnut","Bubble","Globe","Cookie","Frisbee","Pancake","Bagel"]},
  {c:"weather words", e:"🌦️", a:["Sunny","Rain","Storm","Wind","Snow","Hail","Fog","Thunder","Lightning","Cloudy","Drizzle","Humid","Frost","Heatwave","Cyclone","Showers","Breezy","Mist"]},

  // ---- Places & travel ----
  {c:"Australian beaches", e:"🏖️", a:["Bondi","Manly","Coogee","Byron Bay","Surfers Paradise","Noosa","Cottesloe","Bells Beach","Whitehaven","Cable Beach","St Kilda","Glenelg","Burleigh","Mooloolaba","Bronte","Wineglass Bay","Torquay","Mission Beach"]},
  {c:"countries in Europe", e:"🇪🇺", a:["France","Germany","Italy","Spain","Portugal","Greece","Ireland","England","Netherlands","Belgium","Switzerland","Austria","Poland","Sweden","Norway","Denmark","Finland","Croatia","Hungary","Iceland"]},
  {c:"countries in Asia", e:"🌏", a:["Japan","China","India","Thailand","Vietnam","Indonesia","Malaysia","Singapore","Korea","Philippines","Cambodia","Nepal","Sri Lanka","Mongolia","Laos","Bangladesh","Pakistan","Myanmar","Bhutan","Taiwan"]},
  {c:"capital cities", e:"🏛️", a:["Canberra","London","Paris","Rome","Tokyo","Beijing","Washington","Ottawa","Wellington","Berlin","Madrid","Dublin","Athens","Bangkok","Cairo","Moscow","Lisbon","Oslo","Seoul","Jakarta"]},
  {c:"Aussie towns or cities", e:"🗺️", a:["Sydney","Melbourne","Brisbane","Perth","Adelaide","Hobart","Darwin","Canberra","Cairns","Townsville","Geelong","Newcastle","Wollongong","Ballarat","Bendigo","Toowoomba","Launceston","Alice Springs","Broome","Wagga Wagga"]},
  {c:"things you pack for a holiday", e:"🧳", a:["Passport","Sunscreen","Swimmers","Toothbrush","Phone charger","Sunglasses","Hat","Thongs","Book","Camera","Clothes","Wallet","Headphones","Towel","Pyjamas","Shoes","Toiletries","Adapter"]},
  {c:"things at the beach", e:"🌊", a:["Sand","Waves","Towel","Umbrella","Surfboard","Sunscreen","Seagulls","Lifeguard","Flags","Shells","Bucket","Spade","Esky","Boogie board","Thongs","Rock pool","Sandcastle","Ice cream"]},
  {c:"things at an airport", e:"✈️", a:["Plane","Suitcase","Passport","Boarding pass","Security","Gate","Pilot","Duty free","Runway","Baggage carousel","Trolley","Café","Departure board","Lounge","Customs","Control tower","Check-in","Travelator"]},
  {c:"famous landmarks", e:"🗼", a:["Eiffel Tower","Opera House","Uluru","Big Ben","Colosseum","Statue of Liberty","Great Wall","Taj Mahal","Pyramids","Harbour Bridge","Golden Gate Bridge","Machu Picchu","Stonehenge","Leaning Tower of Pisa","Christ the Redeemer","Burj Khalifa","Petra","Mount Fuji"]},
  {c:"things you'd see on a road trip", e:"🚗", a:["Servo","Big Banana","Cows","Kangaroos","Road signs","Trucks","Caravans","Roadhouse","Speed camera","Bridge","Toll","Rest stop","Sheep","Motel","Roadworks","Wind farm","Gum trees","Big Pineapple"]},
  {c:"things you'd see camping", e:"⛺", a:["Tent","Campfire","Marshmallows","Sleeping bag","Torch","Esky","Stars","Possums","Mozzies","Camp chair","Billy","Swag","Lantern","Trees","Kookaburra","River","Fishing rod","Toilet block"]},
  {c:"things in a kitchen", e:"🍳", a:["Fridge","Oven","Kettle","Toaster","Sink","Microwave","Pan","Spatula","Knife","Fork","Spoon","Plate","Bowl","Cutting board","Dishwasher","Tea towel","Blender","Fruit bowl"]},
  {c:"things in a bathroom", e:"🛁", a:["Toothbrush","Toothpaste","Soap","Shampoo","Towel","Mirror","Shower","Bath","Toilet paper","Razor","Hairdryer","Bath mat","Sink","Conditioner","Floss","Scales","Comb","Plunger"]},
  {c:"things in a backyard", e:"🏡", a:["Hills Hoist","Trampoline","Barbecue","Shed","Pool","Grass","Fence","Dog","Swing set","Tree","Garden bed","Outdoor setting","Hose","Cubby house","Compost","Sandpit","Lemon tree","Lawnmower"]},
  {c:"things at a supermarket", e:"🛒", a:["Trolley","Basket","Checkout","Bread","Milk","Fruit","Deli","Bakery","Freezer","Self-serve","Catalogue","Shopping bags","Scanner","Specials","Aisles","Cereal","Eggs","Flowers"]},

  // ---- Sport & games ----
  {c:"sports played with a ball", e:"⚽", a:["Football","Soccer","Rugby","AFL","Cricket","Tennis","Basketball","Netball","Golf","Volleyball","Baseball","Hockey","Squash","Table tennis","Bowls","Water polo","Handball","Softball","Lacrosse","Dodgeball"]},
  {c:"Olympic sports", e:"🏅", a:["Swimming","Athletics","Gymnastics","Cycling","Rowing","Diving","Boxing","Fencing","Archery","Sailing","Surfing","Skateboarding","Tennis","Hockey","Judo","Weightlifting","Triathlon","Canoeing","Equestrian","Breakdancing"]},
  {c:"board games or card games", e:"🎲", a:["Monopoly","Scrabble","Chess","Cluedo","Uno","Snap","Poker","Jenga","Twister","Trivial Pursuit","Checkers","Snakes and Ladders","Battleship","Connect Four","Go Fish","Pictionary","Catan","Solitaire","Rummy","Guess Who"]},
  {c:"things you'd see at the footy", e:"🏉", a:["Goalposts","Umpire","Pies","Scoreboard","Siren","Mascot","Scarves","Fans","Cheer squad","Banner","Ball","Boots","Coach","Hot chips","Beer","Stretcher","Trainers","Seats"]},
  {c:"things at a gym", e:"🏋️", a:["Treadmill","Dumbbells","Barbell","Rowing machine","Bike","Mirror","Yoga mat","Kettlebell","Bench","Personal trainer","Water fountain","Lockers","Towel","Skipping rope","Medicine ball","Squat rack","Headphones","Protein shake"]},
  {c:"things you need to play cricket", e:"🏏", a:["Bat","Ball","Stumps","Bails","Pads","Gloves","Helmet","Wicketkeeper","Umpire","Pitch","Bowler","Boundary","Whites","Box","Scoreboard","Sunscreen","Esky","Fielders"]},
  {c:"famous Aussie sportspeople", e:"🇦🇺", a:["Cathy Freeman","Ian Thorpe","Ash Barty","Don Bradman","Sam Kerr","Shane Warne","Ellyse Perry","Ariarne Titmus","Emma McKeon","Patty Mills","Ben Simmons","Adam Goodes","Steve Waugh","Pat Cummins","Lleyton Hewitt","Mark Webber","Daniel Ricciardo","Layne Beachley","Stephanie Gilmore","Kieren Perkins"]},
  {c:"games kids play", e:"🧒", a:["Tiggy","Hide and seek","Hopscotch","Marbles","Elastics","Red rover","Duck duck goose","Simon says","Musical chairs","Handball","Skipping","Statues","Marco Polo","Stuck in the mud","Leapfrog","Hangman","Noughts and crosses","Pass the parcel"]},

  // ---- Screen & music ----
  {c:"Disney or Pixar films", e:"🎬", a:["Frozen","Toy Story","The Lion King","Moana","Finding Nemo","Up","Coco","Encanto","Aladdin","Cars","Ratatouille","Inside Out","Tangled","Monsters, Inc.","Bambi","Cinderella","Zootopia","WALL-E","Mulan","Brave"]},
  {c:"superheroes", e:"🦸", a:["Superman","Batman","Spider-Man","Wonder Woman","Iron Man","Captain America","Thor","Hulk","Black Widow","The Flash","Aquaman","Black Panther","Wolverine","Deadpool","Captain Marvel","Ant-Man","Green Lantern","Hawkeye","Doctor Strange","Robin"]},
  {c:"Aussie TV shows", e:"📺", a:["Neighbours","Home and Away","Bluey","Kath & Kim","MasterChef","The Block","Married at First Sight","Utopia","Offspring","Rake","Wentworth","Play School","Hey Hey It's Saturday","Gruen","Q+A","Australian Survivor","Packed to the Rafters","Summer Heights High","Round the Twist","The Wiggles"]},
  {c:"musical instruments", e:"🎸", a:["Guitar","Piano","Drums","Violin","Trumpet","Flute","Saxophone","Cello","Clarinet","Harp","Ukulele","Bass","Didgeridoo","Banjo","Harmonica","Trombone","Tambourine","Xylophone","Recorder","Keyboard"]},
  {c:"Aussie bands or singers", e:"🎤", a:["AC/DC","INXS","Kylie Minogue","Sia","Midnight Oil","Crowded House","Cold Chisel","Jimmy Barnes","John Farnham","Tame Impala","Keith Urban","Delta Goodrem","5 Seconds of Summer","The Wiggles","Men at Work","Silverchair","Missy Higgins","Paul Kelly","Vance Joy","Troye Sivan"]},
  {c:"cartoon characters", e:"🐭", a:["Mickey Mouse","Bugs Bunny","Homer Simpson","Bluey","SpongeBob","Scooby-Doo","Garfield","Snoopy","Popeye","Tom and Jerry","Peppa Pig","Shrek","Pikachu","Donald Duck","Daffy Duck","Fred Flintstone","Bart Simpson","Patrick Star","Bingo","Winnie the Pooh"]},
  {c:"things you'd see at the movies", e:"🍿", a:["Popcorn","Screen","Tickets","Seats","Trailers","Choc-tops","3D glasses","Soft drink","Ads","Usher","Candy bar","Nachos","Previews","Credits","Exit sign","Cup holder","Ice cream","Slushie"]},
  {c:"famous wizards or witches", e:"🧙", a:["Harry Potter","Hermione","Gandalf","Dumbledore","Merlin","Voldemort","Ron Weasley","Elphaba","Glinda","Sabrina","Snape","Hagrid","Doctor Strange","Mickey (Sorcerer's Apprentice)","Rincewind","Saruman","The Wicked Witch","Maleficent"]},
  {c:"Harry Potter characters", e:"⚡", a:["Harry","Hermione","Ron","Dumbledore","Hagrid","Snape","Voldemort","Draco","Dobby","Sirius","Neville","Luna","Ginny","McGonagall","Lupin","Bellatrix","Fred","George","Hedwig","Cedric"]},

  // ---- Everyday life ----
  {c:"things in a handbag or backpack", e:"👜", a:["Wallet","Phone","Keys","Sunglasses","Lip balm","Tissues","Hand sanitiser","Water bottle","Headphones","Charger","Umbrella","Snacks","Pen","Hairbrush","Book","Mints","Receipts","Hair tie"]},
  {c:"jobs that wear a uniform", e:"👮", a:["Police officer","Nurse","Firefighter","Pilot","Chef","Paramedic","Soldier","Doctor","Flight attendant","Mail carrier","Lifeguard","Referee","Security guard","Tradie","Judge","Scout","Bus driver","Sports player"]},
  {c:"things with wheels", e:"🛞", a:["Car","Bike","Bus","Truck","Train","Skateboard","Scooter","Pram","Trolley","Wheelchair","Wheelbarrow","Tractor","Motorbike","Suitcase","Office chair","Rollerskates","Caravan","Tram"]},
  {c:"things that fly", e:"🪁", a:["Plane","Bird","Helicopter","Kite","Drone","Bee","Butterfly","Rocket","Balloon","Bat","Mosquito","Frisbee","Paper plane","Hot air balloon","Superman","Dragonfly","Glider","Blimp"]},
  {c:"things that are cold", e:"🧊", a:["Ice","Snow","Fridge","Freezer","Ice cream","Iceberg","Antarctica","Igloo","Penguin","Ice block","Slushie","Winter","Frost","Glacier","Cold drink","Ice skating rink","Snowman","Polar bear"]},
  {c:"things that are hot", e:"🔥", a:["Sun","Fire","Oven","Chilli","Coffee","Lava","Kettle","Iron","Sauna","Desert","Stove","Barbecue","Volcano","Hot water bottle","Soup","Candle","Heater","Summer"]},
  {c:"things that are sticky", e:"🍯", a:["Honey","Glue","Tape","Syrup","Toffee","Gum","Jam","Sap","Sticky notes","Band-Aid","Velcro","Peanut butter","Fairy floss","Caramel","Slime","Stickers","Blu Tack","Sticky date pudding"]},
  {c:"things that come in pairs", e:"🧦", a:["Socks","Shoes","Gloves","Earrings","Eyes","Ears","Chopsticks","Thongs","Glasses","Headphones","Twins","Dice","Scissors","Skis","Pants","Wings","Speakers","Contact lenses"]},
  {c:"things you can open", e:"🚪", a:["Door","Window","Book","Box","Jar","Present","Bottle","Fridge","Can","Envelope","Umbrella","Laptop","Gate","Eyes","Mouth","Drawer","Curtains","Bank account"]},
  {c:"things with buttons", e:"🔘", a:["Shirt","Remote","Phone","Lift","Keyboard","Calculator","Microwave","Coat","Doorbell","Game controller","Washing machine","Jacket","Mouse","Car radio","Vending machine","Pedestrian crossing","Camera","Blender"]},
  {c:"things that make a noise", e:"🔔", a:["Alarm clock","Doorbell","Dog","Car horn","Phone","Baby","Thunder","Kettle","Siren","Drum","Rooster","Fireworks","Vacuum","Lawnmower","Smoke alarm","Kookaburra","Microwave","Whistle"]},
  {c:"hobbies", e:"🎨", a:["Reading","Gardening","Painting","Cooking","Fishing","Knitting","Hiking","Photography","Gaming","Running","Surfing","Baking","Dancing","Yoga","Camping","Pottery","Cycling","Puzzles","Singing","Bird watching"]},
  {c:"school subjects", e:"📚", a:["Maths","English","Science","History","Geography","Art","Music","PE","Drama","French","Japanese","Biology","Chemistry","Physics","Economics","Woodwork","Home Ec","Legal Studies","Computing","Health"]},
  {c:"things you'd find in a toolbox", e:"🧰", a:["Hammer","Screwdriver","Spanner","Pliers","Tape measure","Nails","Screws","Drill","Level","Saw","Allen key","Stanley knife","Sandpaper","Glue","Torch","Pencil","Clamp","Duct tape"]},
  {c:"things people collect", e:"🗃️", a:["Stamps","Coins","Shells","Cards","Records","Sneakers","Comics","Magnets","Postcards","Mugs","Lego","Dolls","Stickers","Rocks","Teaspoons","Snow globes","Books","Watches"]},
  {c:"things you do on a weekend", e:"🛋️", a:["Sleep in","Brunch","Netflix","Sport","Gardening","Shopping","Beach","Barbecue","Washing","Hiking","Markets","Movies","Visit family","Cleaning","Gym","Walk the dog","Read","Cook"]},
  {c:"famous Aussies", e:"⭐", a:["Hugh Jackman","Kylie Minogue","Nicole Kidman","Steve Irwin","Chris Hemsworth","Margot Robbie","Cate Blanchett","Cathy Freeman","Russell Crowe","Bindi Irwin","Rebel Wilson","Heath Ledger","Keith Urban","Sia","Ian Thorpe","Don Bradman","John Farnham","Delta Goodrem","Ash Barty","Olivia Newton-John"]},
  {c:"words that rhyme with 'cat'", e:"🐱", a:["Hat","Bat","Mat","Rat","Sat","Fat","Pat","Flat","Chat","Spat","That","Brat","Splat","Vat","Gnat","Format","Combat","Doormat","Acrobat","Habitat"]},
  {c:"words that rhyme with 'day'", e:"☀️", a:["Say","Play","Way","May","Hay","Pay","Ray","Stay","Grey","Tray","Clay","Pray","Bay","Spray","Sway","Okay","Hooray","Display","Away","Holiday"]},
  {c:"things that are tall", e:"🦒", a:["Giraffe","Skyscraper","Tree","Mountain","Ladder","Lighthouse","Tower","Basketball player","Crane","Volcano","Eiffel Tower","Flagpole","Waterfall","Rocket","Sunflower","Totem pole","Burj Khalifa","Stilts"]},
];

/* XMAS_NAME_FIVE: used when Christmas mode is on. */
const XMAS_NAME_FIVE = [
  {c:"things on a Christmas tree", e:"🎄", a:["Star","Angel","Tinsel","Baubles","Lights","Candy canes","Ornaments","Bells","Ribbon","Pine cones","Snowflakes","Garland","Stockings","Popcorn string","Fairy lights","Robins","Beads","Bows"]},
  {c:"Christmas songs", e:"🎶", a:["Jingle Bells","Silent Night","White Christmas","Last Christmas","All I Want for Christmas Is You","Deck the Halls","Feliz Navidad","Frosty the Snowman","Rudolph the Red-Nosed Reindeer","Little Drummer Boy","Six White Boomers","Away in a Manger","Joy to the World","O Holy Night","Mistletoe","Santa Baby","Let It Snow","Jingle Bell Rock"]},
  {c:"Christmas movies", e:"🎬", a:["Home Alone","Elf","Love Actually","The Grinch","The Polar Express","The Holiday","Die Hard","Miracle on 34th Street","Arthur Christmas","Jingle All the Way","The Santa Clause","Frosty the Snowman","Klaus","Bad Santa","It's a Wonderful Life","The Muppet Christmas Carol","Scrooged","Fred Claus"]},
  {c:"things at an Aussie Christmas lunch", e:"🦐", a:["Prawns","Ham","Turkey","Pavlova","Christmas pudding","Bon bons","Paper hats","Cherries","Mangoes","Salads","Trifle","Roast","Oysters","Beer","Custard","Seafood","Stuffing","Cranberry sauce"]},
  {c:"things at the North Pole", e:"🦌", a:["Rudolph","Dasher","Dancer","Prancer","Vixen","Comet","Cupid","Donner","Blitzen","Elves","Mrs Claus","Workshop","Sleigh","Snow","Polar bears","Toys","Presents","Santa"]},
  {c:"popular Christmas presents", e:"🎁", a:["Socks","Chocolate","Books","Perfume","Lego","Board games","Gift cards","Candles","Jewellery","Wine","Headphones","Pyjamas","Phone","Toys","Bike","Video game","Mug","Undies"]},
  {c:"things that are red and white", e:"🍬", a:["Candy cane","Santa suit","Christmas stocking","Mushroom","Peppermint","Barber pole","Lighthouse","Strawberry and cream","Coca-Cola can","Bon bon","Polka dots","Lifeguard flag","Elf hat","Canada flag","Swiss flag","Japan flag","Where's Wally","Target logo"]},
  {c:"things you do on Christmas Day", e:"🎅", a:["Open presents","Eat lunch","Pull bon bons","Swim","Watch movies","Call family","Play cricket","Nap","Church","Go to the beach","Take photos","Wear a paper hat","Play games","Sing carols","Wash up","Barbecue","Read the cards","Eat leftovers"]},
  {c:"things that are sparkly", e:"✨", a:["Tinsel","Glitter","Diamond","Fairy lights","Sequins","Stars","Fireworks","Snow","Disco ball","Crown","Jewellery","Baubles","Tiara","Sparklers","Wrapping paper","Ice","Champagne","Christmas cards"]},
  {c:"Christmas characters", e:"⛄", a:["Santa","Rudolph","Frosty","The Grinch","Elves","Mrs Claus","Scrooge","Tiny Tim","Buddy the Elf","Jack Skellington","Kevin McCallister","The Nutcracker","Jesus","Mary","Joseph","Three Wise Men","Angel","Shepherds"]},
  {c:"things in a Christmas stocking", e:"🧦", a:["Lollies","Chocolate","Candy cane","Socks","Toothbrush","Toy","Yo-yo","Stickers","Lip balm","Orange","Coins","Puzzle","Hair clips","Notebook","Pens","Bubble mix","Bouncy ball","Keyring"]},
  {c:"wintry things (that we don't get at an Aussie Christmas)", e:"❄️", a:["Snow","Sleds","Snowman","Fireplace","Mittens","Scarves","Ice skating","Hot chocolate","Beanies","Icicles","Frost","Snowball fight","Puffer jacket","Skiing","Woolly jumper","Boots","Blizzard","Igloo"]},
  {c:"things inside a bon bon", e:"🎉", a:["Paper hat","Joke","Toy","Snap","Puzzle","Keyring","Mini comb","Ring","Whistle","Spinning top","Dice","Fortune fish","Tape measure","Nail clippers"]},
  {c:"Christmas desserts", e:"🍰", a:["Pavlova","Christmas pudding","Trifle","Fruit mince pies","Gingerbread","Yule log","Christmas cake","Ice cream pudding","Rum balls","Shortbread","Panettone","Candy canes","White Christmas slice","Cherries"]},
  {c:"things you do on Boxing Day", e:"🏏", a:["Watch the cricket","Eat leftovers","Go to the sales","Swim","Nap","Go to the beach","Return presents","Watch the Sydney to Hobart","Play new games","Have a barbie","Visit family","Clean up","Go camping","Read a new book"]},
  {c:"things at Carols by Candlelight", e:"🕯️", a:["Candles","Singers","Picnic rugs","Choir","Orchestra","Santa","Kids","Glow sticks","Fireworks","Crowds","Songbooks","Stage","Big screens","Christmas songs"]},
  {c:"things you need to wrap a present", e:"🎀", a:["Wrapping paper","Sticky tape","Scissors","Ribbon","Bow","Gift tag","Pen","Box","Tissue paper","String","Gift bag","Patience","A flat surface","The present"]},
  {c:"Christmas words starting with S", e:"🛷", a:["Santa","Sleigh","Snow","Stocking","Star","Snowman","Sprouts","Sherry","Shortbread","Sparkle","Silent Night","Scrooge","Sack","Sing"]},
  {c:"things that light up at Christmas", e:"💡", a:["Fairy lights","Christmas tree","Candles","Rudolph's nose","Star","Houses","Shop windows","Fireworks","Glow sticks","Reindeer decorations","Lanterns","Inflatable Santas","Street displays","Sparklers"]},
  {c:"Christmas jobs (real or North Pole)", e:"🧝", a:["Santa","Elf","Reindeer","Shop Santa","Postie","Chef","Toy maker","Carol singer","Shop assistant","Delivery driver","Wrapper","Choir leader","Christmas tree farmer","Lifeguard"]},
  {c:"things at an Aussie beach on Christmas Day", e:"🏖️", a:["Santa hats","Sunscreen","Swimmers","Esky","Cricket bat","Prawns","Umbrella","Towels","Thongs","Inflatable flamingo","Lifesavers","Seagulls","Zinc","Cold drinks"]},
  {c:"things you'd put in a Christmas card", e:"✉️", a:["Merry Christmas","Love from","Names","Family photo","Kisses","Hugs","A newsletter","Glitter","Money","Gift card","Happy New Year","Stickers","Drawings","Season's greetings"]},
  {c:"Christmas smells", e:"👃", a:["Pine tree","Gingerbread","Roast","Cinnamon","Candles","Ham","Pudding","Sunscreen","Mince pies","Mulled wine","Oranges","Chocolate","Cloves","Barbecue"]},
];
