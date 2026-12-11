
/* =====================================================================
   🔎 SPOT THE DIFFERENCE: scene parts
   Every round builds a fresh scene: the backdrop and its drawn parts (sun, fence,
   clock, umbrella…) live in src/games/spot.js; the emoji props placed on top live here.
   Each scene lists its zones (where things can go: sky, sea, sand…) and what can
   appear there:  [emoji, name, size, flags]
     size  = rough size in the 400×300 scene (22 small … 50 big)
     flags = "f" if it clearly faces one way (so flipping it is a fair difference)
   Only emoji from 2019 or earlier are used so they show on older Windows laptops.
   ===================================================================== */
const SPOT_SCENES = [
  { id: "beach", name: "🏖️ Day at the beach", zones: {
    sky:  [["🐦","bird",24,"f"],["🎈","balloon",28],["✈️","plane",28,"f"],["🦅","eagle",28,"f"],["🪁","kite",32,"f"]],
    sea:  [["⛵","sailboat",34,"f"],["🚤","speedboat",30,"f"],["🏄","surfer",32,"f"],["🐬","dolphin",30,"f"],["🐳","whale",34,"f"],["🛶","canoe",30,"f"]],
    sand: [["🏐","volleyball",26],["🦀","crab",26],["🐚","shell",24,"f"],["🍉","watermelon",28,"f"],["🍦","ice cream",28],["🕶️","sunglasses",26],
           ["🧴","sunscreen",26],["🐕","dog",32,"f"],["🥥","coconut",24],["🌴","palm tree",50,"f"],["🏰","sandcastle",38],["🎾","tennis ball",22],
           ["🥤","drink",26],["📻","radio",28],["🧺","basket",28],["🐢","turtle",28,"f"],["👒","sun hat",28],["⚽","soccer ball",26],["🍹","cocktail",26,"f"]],
  }},
  { id: "backyard", name: "🌭 Backyard barbie", zones: {
    sky:   [["🐦","bird",22,"f"],["🦋","butterfly",22],["🎈","balloon",26],["🐝","bee",22,"f"],["✈️","plane",24,"f"]],
    grass: [["🐕","dog",34,"f"],["🐈","cat",30,"f"],["⚽","soccer ball",26],["🌻","sunflower",34],["🌳","tree",48],["🍔","burger",28],["🌭","hot dog",28,"f"],
            ["🥩","steak",26,"f"],["🍉","watermelon",28,"f"],["🧢","cap",26,"f"],["🎾","tennis ball",22],["🧺","basket",28],["🪑","chair",32,"f"],
            ["🍺","beer",26,"f"],["🥤","drink",26],["🦆","duck",28,"f"],["🐌","snail",22,"f"],["🌷","tulip",26],["🎸","guitar",32,"f"],["🛴","scooter",30,"f"]],
  }},
  { id: "kitchen", name: "🍳 Busy kitchen", zones: {
    shelf: [["🍯","honey",26],["🥫","tin",26],["🧂","salt",24],["🍶","bottle",26],["🥛","milk",26],["🍪","biscuit",24],["🌵","cactus",28],["☕","mug",26,"f"],["📚","books",30,"f"],["⏳","timer",26]],
    bench: [["🍎","apple",26],["🍌","banana",28,"f"],["🥖","bread",34,"f"],["🧀","cheese",28,"f"],["🍳","frying pan",32,"f"],["🥕","carrot",28,"f"],["🍅","tomato",26],
            ["🍋","lemon",24,"f"],["🥚","egg",22],["🧁","cupcake",26],["🍩","doughnut",26],["🍕","pizza",30,"f"],["🥑","avocado",26],["🍇","grapes",28],
            ["🍐","pear",26],["🍊","orange",26],["🎂","cake",32],["🥐","croissant",28,"f"],["🍞","bread loaf",28],["🥗","salad",28]],
  }},
  { id: "park", name: "🧺 Picnic in the park", zones: {
    sky:   [["🐦","bird",22,"f"],["🪁","kite",30,"f"],["🎈","balloon",26],["🦋","butterfly",22],["🐝","bee",22,"f"]],
    pond:  [["🦆","duck",28,"f"],["🦢","swan",30,"f"],["🐸","frog",24],["🐟","fish",24,"f"]],
    grass: [["🐕","dog",32,"f"],["🧺","basket",30],["🍓","strawberry",24],["🍉","watermelon",28,"f"],["🥪","sandwich",28],["🧃","juice box",24],["🌼","flower",24],
            ["🌷","tulip",26],["🍄","mushroom",24],["⚽","soccer ball",26],["🚲","bike",36,"f"],["🛹","skateboard",30,"f"],["🐿️","squirrel",26,"f"],["🐇","rabbit",28,"f"],
            ["🍎","apple",24],["🎾","tennis ball",22],["🧢","cap",24,"f"],["📖","book",26],["🍰","cake",26,"f"],["🐌","snail",22,"f"]],
  }},
  { id: "reef", name: "🐠 Under the sea", zones: {
    water: [["🐠","tropical fish",28,"f"],["🐟","fish",26,"f"],["🐡","pufferfish",28,"f"],["🐙","octopus",34],["🦑","squid",32],["🐢","turtle",34,"f"],["🐬","dolphin",36,"f"],
            ["🐳","whale",42,"f"],["🦈","shark",40,"f"],["🦐","prawn",24,"f"],["🤿","snorkel mask",28,"f"],["🧜","mermaid",36,"f"]],
    floor: [["🦀","crab",26],["🐚","shell",24,"f"],["🦞","lobster",30,"f"],["⚓","anchor",30],["💎","gem",22],["🗝️","key",24,"f"],["🏺","vase",28],["🦪","oyster",24]],
  }},
  { id: "camp", name: "⛺ Camping under the stars", zones: {
    sky:    [["🦇","bat",24,"f"],["🦉","owl",26],["✈️","plane",22,"f"],["🛸","UFO",28],["☄️","comet",26,"f"]],
    ground: [["🔥","campfire",34],["🎒","backpack",30],["🔦","torch",26,"f"],["🎸","guitar",32,"f"],["🌲","pine tree",48],["🦘","kangaroo",36,"f"],["🐨","koala",30],
             ["🦊","fox",28,"f"],["🍢","skewer",26,"f"],["🌭","hot dog",26,"f"],["🥾","boot",26,"f"],["🧭","compass",24],["🗺️","map",28],["🪓","axe",28,"f"],["🛶","canoe",34,"f"],
             ["🍄","mushroom",22],["🐍","snake",28,"f"],["🦔","hedgehog",26,"f"],["☕","mug",22,"f"]],
  }},
];

/* XMAS_SPOT_SCENES: used when Christmas mode is on. */
const XMAS_SPOT_SCENES = [
  { id: "lounge", name: "🎄 Christmas morning", zones: {
    wall:  [["🔔","bell",26],["🎀","bow",26],["⭐","star",24],["🕯️","candle",26],["🎵","music note",22,"f"]],
    floor: [["🎁","present",32],["🧸","teddy",32],["🐈","cat",30,"f"],["🐕","dog",32,"f"],["🚂","toy train",34,"f"],["🍪","biscuit",22],["🥛","milk",24],["🎅","Santa",34],
            ["⛄","snowman",32],["🦌","reindeer",34,"f"],["🍬","lolly",22,"f"],["🧦","sock",26,"f"],["🛷","sled",32,"f"],["🎮","game controller",28],["🍒","cherries",24,"f"],
            ["🥧","pie",26],["🪀","yo-yo",24],["⚽","soccer ball",24],["🎺","trumpet",28,"f"]],
  }},
  { id: "xbeach", name: "🎅 Aussie Christmas at the beach", zones: {
    sky:  [["🐦","bird",22,"f"],["🦌","flying reindeer",28,"f"],["🎈","balloon",26],["🛷","Santa's sleigh",32,"f"],["⭐","star",22]],
    sea:  [["🏄","surfing Santa",32,"f"],["⛵","sailboat",32,"f"],["🐬","dolphin",30,"f"],["🚤","speedboat",28,"f"]],
    sand: [["🎅","Santa",34],["🎁","present",30],["🦐","prawn",24,"f"],["🍉","watermelon",28,"f"],["🦀","crab",26],["🏏","cricket bat",30,"f"],["🍒","cherries",24,"f"],
           ["🥭","mango",26,"f"],["🎄","Christmas tree",40],["🕶️","sunglasses",24],["🍦","ice cream",26],["🧢","cap",24,"f"],["⛄","sandman",32],["🥤","drink",24],["🦩","flamingo",32,"f"]],
  }},
];
