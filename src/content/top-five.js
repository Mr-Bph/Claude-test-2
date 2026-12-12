
/* =====================================================================
   🥇 TOP FIVE
   Each list is a real top 5, ranked by a statistic. The team calls out answers;
   the host flips a tile when someone says one. #1 is worth 5 points, #5 is worth 1.
   c = the list (completes "Top 5: …"), e = an emoji, s = the source shown at the reveal,
   a = the five answers in order, #1 first. Keep lists to settled facts with a clear order
   (no ties), and say the year in s when the ranking can change.
   Christmas mode uses these same lists (there are no Christmas-only ones yet).
   ===================================================================== */
const TOP_FIVE = [
  // ---- Australia ----
  {c:"Australia's most populous states and territories", e:"🦘", s:"ABS population estimates, 2024", a:["New South Wales","Victoria","Queensland","Western Australia","South Australia"]},
  {c:"Australia's biggest states and territories by area", e:"🗺️", s:"Geoscience Australia", a:["Western Australia","Queensland","Northern Territory","South Australia","New South Wales"]},
  {c:"Australia's biggest capital cities", e:"🏙️", s:"2021 Census, greater capital city areas", a:["Sydney","Melbourne","Brisbane","Perth","Adelaide"]},
  {c:"Australia's biggest cities that aren't capitals", e:"🏖️", s:"ABS significant urban areas", a:["Gold Coast","Newcastle","Sunshine Coast","Wollongong","Geelong"]},
  {c:"Australia's busiest airports", e:"✈️", s:"Total passengers, BITRE", a:["Sydney","Melbourne","Brisbane","Perth","Adelaide"]},
  {c:"languages spoken at home in Australia, other than English", e:"🗣️", s:"2021 Census", a:["Mandarin","Arabic","Vietnamese","Cantonese","Punjabi"]},
  {c:"countries Australians were born in, other than Australia", e:"🌏", s:"2021 Census", a:["England","India","China","New Zealand","Philippines"]},
  {c:"Australia's biggest stadiums", e:"🏟️", s:"Seating capacity", a:["MCG","Stadium Australia (Accor)","Perth Stadium (Optus)","Adelaide Oval","Docklands (Marvel)"]},
  // ---- The world ----
  {c:"the world's most populous countries", e:"👥", s:"UN estimates, 2024", a:["India","China","United States","Indonesia","Pakistan"]},
  {c:"the world's biggest countries by area", e:"🌍", s:"CIA World Factbook", a:["Russia","Canada","United States","China","Brazil"]},
  {c:"the world's most visited countries", e:"🧳", s:"International arrivals, UN Tourism, 2024", a:["France","Spain","United States","Türkiye (Turkey)","Italy"]},
  {c:"the world's oceans, biggest first", e:"🌊", s:"By area", a:["Pacific","Atlantic","Indian","Southern","Arctic"]},
  {c:"continents by area", e:"🧭", s:"By land area", a:["Asia","Africa","North America","South America","Antarctica"]},
  {c:"continents by population", e:"🌏", s:"UN estimates", a:["Asia","Africa","Europe","North America","South America"]},
  {c:"the world's highest mountains", e:"🏔️", s:"Height above sea level", a:["Everest","K2","Kangchenjunga","Lhotse","Makalu"]},
  {c:"highest peaks on each continent", e:"🧗", s:"Height above sea level", a:["Everest (Asia)","Aconcagua (South America)","Denali (North America)","Kilimanjaro (Africa)","Elbrus (Europe)"]},
  {c:"the world's biggest lakes", e:"🏞️", s:"By surface area", a:["Caspian Sea","Lake Superior","Lake Victoria","Lake Huron","Lake Michigan"]},
  {c:"the Great Lakes, biggest first", e:"🛶", s:"By surface area", a:["Superior","Huron","Michigan","Erie","Ontario"]},
  {c:"the world's biggest islands (not counting Australia)", e:"🏝️", s:"By area", a:["Greenland","New Guinea","Borneo","Madagascar","Baffin Island"]},
  {c:"the world's tallest buildings", e:"🏢", s:"Height to tip, 2025", a:["Burj Khalifa · Dubai","Merdeka 118 · Kuala Lumpur","Shanghai Tower","Makkah Clock Tower · Mecca","Ping An Finance Centre · Shenzhen"]},
  {c:"most populous countries in Oceania", e:"🐚", s:"UN estimates, 2024", a:["Australia","Papua New Guinea","New Zealand","Fiji","Solomon Islands"]},
  {c:"most populous countries in South-East Asia", e:"🛵", s:"UN estimates, 2024", a:["Indonesia","Philippines","Vietnam","Thailand","Myanmar"]},
  {c:"Africa's biggest countries by area", e:"🦁", s:"By area", a:["Algeria","DR Congo","Sudan","Libya","Chad"]},
  {c:"South America's biggest countries by area", e:"🦙", s:"By area", a:["Brazil","Argentina","Peru","Colombia","Bolivia"]},
  {c:"New Zealand's biggest cities", e:"🥝", s:"Stats NZ urban areas", a:["Auckland","Christchurch","Wellington","Hamilton","Tauranga"]},
  {c:"most populous US states", e:"🇺🇸", s:"US Census estimates", a:["California","Texas","Florida","New York","Pennsylvania"]},
  {c:"biggest US states by area", e:"🤠", s:"By total area", a:["Alaska","Texas","California","Montana","New Mexico"]},
  {c:"biggest US cities", e:"🗽", s:"City population, US Census", a:["New York","Los Angeles","Chicago","Houston","Phoenix"]},
  // ---- Space and science ----
  {c:"the biggest planets", e:"🪐", s:"By diameter", a:["Jupiter","Saturn","Uranus","Neptune","Earth"]},
  {c:"planets closest to the Sun", e:"☀️", s:"Average distance", a:["Mercury","Venus","Earth","Mars","Jupiter"]},
  {c:"planets with the most moons", e:"🌙", s:"Confirmed moons, NASA", a:["Saturn","Jupiter","Uranus","Neptune","Mars"]},
  {c:"the hottest planets", e:"🔥", s:"Average temperature", a:["Venus","Mercury","Earth","Mars","Jupiter"]},
  {c:"the biggest moons in the Solar System", e:"🌕", s:"By diameter", a:["Ganymede (Jupiter)","Titan (Saturn)","Callisto (Jupiter)","Io (Jupiter)","The Moon"]},
  {c:"gases in the air we breathe", e:"💨", s:"Share of dry air", a:["Nitrogen","Oxygen","Argon","Carbon dioxide","Neon"]},
  {c:"most common elements in the Earth's crust", e:"🪨", s:"By weight", a:["Oxygen","Silicon","Aluminium","Iron","Calcium"]},
  {c:"most common letters in English", e:"🔤", s:"Letter frequency in written English", a:["E","T","A","O","I"]},
  // ---- Sport and history ----
  {c:"most men's Grand Slam tennis titles", e:"🎾", s:"Singles titles, as of 2026", a:["Novak Djokovic (24)","Rafael Nadal (22)","Roger Federer (20)","Pete Sampras (14)","Roy Emerson (12)"]},
  {c:"most runs in Test cricket", e:"🏏", s:"Career runs, as of 2026", a:["Sachin Tendulkar","Joe Root","Ricky Ponting","Jacques Kallis","Rahul Dravid"]},
  {c:"most points in NBA history", e:"🏀", s:"Regular-season career points", a:["LeBron James","Kareem Abdul-Jabbar","Karl Malone","Kobe Bryant","Michael Jordan"]},
  {c:"longest-reigning monarchs of England and the UK", e:"👑", s:"Length of reign", a:["Elizabeth II","Victoria","George III","Henry III","Edward III"]},
];
