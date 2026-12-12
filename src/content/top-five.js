
/* =====================================================================
   🥇 TOP FIVE
   Each list is a real top 5, ranked by a statistic. The team calls out answers;
   the host flips a tile when someone says one. #1 is worth 5 points, #5 is worth 1.
   c = the list (completes "Top 5: …"), e = an emoji, s = the source shown at the reveal,
   a = the five answers in order, #1 first. Keep lists to settled facts with a clear order
   (no ties), and say the year in s when the ranking can change.
   Pick topics most people can get 2-3 answers on without trivia knowledge: everyday life,
   pets, food, pop culture, games, easy geography. Avoid lists where only one answer is
   guessable or that need specialist knowledge.
   Christmas mode uses these same lists (there are no Christmas-only ones yet).
   ===================================================================== */
const TOP_FIVE = [
  // ---- Everyday Australia ----
  {c:"coffee orders Australians say is their favourite", e:"☕", s:"Pure Profile survey for Norco, 2025", a:["Cappuccino","Flat white","Latte","Long black","Iced coffee"]},
  {c:"pets in Australian homes", e:"🐾", s:"Share of households, Pets in Australia survey 2025 (rabbits/guinea pigs tie with reptiles)", a:["Dogs","Cats","Fish","Birds","Rabbits & guinea pigs"]},
  {c:"dog breeds Australians are buying", e:"🐶", s:"New puppies, Pet Insurance Australia, 2025", a:["Cavoodle","French Bulldog","Golden Retriever","Border Collie","Groodle"]},
  {c:"names for girl dogs in Australia", e:"🐕", s:"Pet Insurance Australia, 2025", a:["Luna","Daisy","Coco","Ruby","Bella"]},
  {c:"names for boy dogs in Australia", e:"🦴", s:"Canstar pet insurance data, 2025", a:["Teddy","Milo","Charlie","Archie","Leo"]},
  {c:"baby girl names in Australia", e:"👶", s:"State registry data, 2025", a:["Charlotte","Amelia","Isla","Olivia","Mia"]},
  {c:"baby boy names in Australia", e:"🍼", s:"McCrindle, from state registry data, 2024", a:["Oliver","Noah","Henry","Leo","Theodore"]},
  {c:"surnames in Australia", e:"📛", s:"Number of people, government records", a:["Smith","Jones","Williams","Brown","Wilson"]},
  {c:"best-selling new cars in Australia", e:"🚗", s:"VFACTS full-year sales, 2025", a:["Ford Ranger","Toyota RAV4","Toyota HiLux","Isuzu D-MAX","Ford Everest"]},
  {c:"ways Australian adults stay active", e:"🏃", s:"AusPlay participation, 2024–25", a:["Walking","Fitness / gym","Bushwalking","Running / jogging","Swimming"]},
  {c:"Australia's biggest cities", e:"🏙️", s:"2021 Census, greater capital city areas", a:["Sydney","Melbourne","Brisbane","Perth","Adelaide"]},
  {c:"countries Australians were born in, other than Australia", e:"🌏", s:"2021 Census", a:["England","India","China","New Zealand","Philippines"]},
  {c:"languages spoken at home in Australia, other than English", e:"🗣️", s:"2021 Census", a:["Mandarin","Arabic","Vietnamese","Cantonese","Punjabi"]},
  // ---- Pop culture & games ----
  {c:"most-streamed songs on Spotify, ever", e:"🎧", s:"All-time streams, December 2026", a:["Blinding Lights (The Weeknd)","Shape of You (Ed Sheeran)","Sweater Weather (The Neighbourhood)","Starboy (The Weeknd)","As It Was (Harry Styles)"]},
  {c:"highest-grossing movies of all time", e:"🎬", s:"Worldwide box office, 2026", a:["Avengers: Endgame","Avatar","Spider-Man: Brand New Day","Avatar: The Way of Water","Titanic"]},
  {c:"most-followed people on Instagram", e:"📸", s:"Followers, November 2026", a:["Cristiano Ronaldo","Lionel Messi","Selena Gomez","Kylie Jenner","Dwayne Johnson"]},
  {c:"most-subscribed YouTube channels", e:"▶️", s:"Subscribers, 2026", a:["MrBeast","T-Series","Cocomelon","SET India","Vlad and Niki"]},
  {c:"best-selling video games of all time", e:"🎮", s:"Copies sold, all versions", a:["Tetris","Minecraft","Grand Theft Auto V","Red Dead Redemption 2","Wii Sports"]},
  {c:"best-selling game consoles of all time", e:"🕹️", s:"Units sold, 2026", a:["PlayStation 2","Nintendo Switch","Nintendo DS","Game Boy","PlayStation 4"]},
  // ---- Sport ----
  {c:"countries with the most Summer Olympic gold medals", e:"🥇", s:"All-time golds to Paris 2024", a:["United States","Soviet Union","Great Britain","China","France"]},
  {c:"most men's Grand Slam tennis titles", e:"🎾", s:"Singles titles, as of 2026", a:["Novak Djokovic (24)","Rafael Nadal (22)","Roger Federer (20)","Pete Sampras (14)","Roy Emerson (12)"]},
  // ---- The world ----
  {c:"the world's most populous countries", e:"👥", s:"UN estimates, 2024", a:["India","China","United States","Indonesia","Pakistan"]},
  {c:"the world's biggest countries by area", e:"🌍", s:"CIA World Factbook", a:["Russia","Canada","United States","China","Brazil"]},
  {c:"the world's most visited countries", e:"🧳", s:"International arrivals, UN Tourism, 2024", a:["France","Spain","United States","Türkiye (Turkey)","Italy"]},
  {c:"the world's most spoken languages", e:"💬", s:"Total speakers, Ethnologue 2025", a:["English","Mandarin","Hindi","Spanish","Arabic"]},
  {c:"the world's oceans, biggest first", e:"🌊", s:"By area", a:["Pacific","Atlantic","Indian","Southern","Arctic"]},
  {c:"continents by area", e:"🧭", s:"By land area", a:["Asia","Africa","North America","South America","Antarctica"]},
  // ---- Space ----
  {c:"the biggest planets", e:"🪐", s:"By diameter", a:["Jupiter","Saturn","Uranus","Neptune","Earth"]},
  {c:"planets closest to the Sun", e:"☀️", s:"Average distance", a:["Mercury","Venus","Earth","Mars","Jupiter"]},
];
