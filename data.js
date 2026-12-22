// The road map, lessons, letters, words and questions. The movement of each word is in signs.js.
// Letters use the picture signs/<LETTER>.png, built into pictures.js.

const LETTERS = {
  A: "Make a fist. Rest your thumb straight up against the side of it.",
  B: "Hold four fingers straight up and together. Fold your thumb across your palm.",
  C: "Curve your fingers and thumb into the shape of a C.",
  D: "Point your index finger up. Touch your other fingertips to your thumb.",
  E: "Bend your fingers down so the tips rest along your thumb.",
  F: "Touch your index finger to your thumb. Hold the other three fingers up.",
  G: "Point your index finger sideways, with your thumb held parallel to it.",
  H: "Point your index and middle fingers sideways, held together.",
  I: "Make a fist and hold your little finger straight up.",
  J: "Start with the letter I, then draw a J in the air with your little finger.",
  K: "Hold up your index and middle fingers in a V. Put your thumb between them.",
  L: "Point your index finger up and your thumb out to make an L.",
  M: "Tuck your thumb under your first three fingers.",
  N: "Tuck your thumb under your first two fingers.",
  O: "Bring all your fingertips to your thumb to make a round O.",
  P: "Make the letter K, then tip your hand so it points down.",
  Q: "Make the letter G, then tip your hand so it points down.",
  R: "Hold your index and middle fingers up and cross them.",
  S: "Make a fist with your thumb wrapped across the front of your fingers.",
  T: "Make a fist with your thumb tucked between your index and middle fingers.",
  U: "Hold your index and middle fingers straight up and together.",
  V: "Hold your index and middle fingers up and spread them apart.",
  W: "Hold up your first three fingers, spread apart. Your thumb holds your little finger down.",
  X: "Make a fist, then raise your index finger and bend it into a hook.",
  Y: "Stretch out your thumb and little finger. Fold the other three down.",
  Z: "Point your index finger and draw a Z in the air."
};

const TIPS = {
  A: "A and S are both fists. In A the thumb is at the side. In S it crosses the front.",
  G: "Your palm faces sideways or toward you, not toward the other person.",
  H: "H and U use the same fingers. H points sideways and U points up.",
  J: "J is one of only two letters that move. Draw it so it reads as a J to you.",
  M: "Count the fingers over the thumb: three for M, two for N.",
  S: "A and S are both fists. In S the thumb crosses the front.",
  Z: "Z moves, like J. Draw it the way you would write it, so it reads as a Z to you."
};

// Which side each drawing is seen from. Letters not listed are drawn from the side.
const SEEN = l => "ABDEFIJKLMNRSTUVWY".includes(l) ? "A right hand, as the person facing you sees it"
  : "GH".includes(l) ? "A right hand, as you see your own" : "";

// The conversation. signs are played in this order, and each has the English word it stands for.
const TALK = {
  hello: { say: "Hello!", signs: [["hello", "Hello"]] },
  ask: { say: "What's your name?", signs: [["your", "Your"], ["name", "Name"], ["what", "What"]] },
  reply: { say: "Nice to meet you", signs: [["nice", "Nice"], ["meet", "Meet"], ["you", "You"]] }
};

const LP = "https://www.lifeprint.com/asl101/pages-signs/";
const WORDS = {
  hello: { name: "Hello", how: "Touch a flat hand to the side of your forehead, then move it outward, like a small salute.", video: "https://www.handspeak.com/word/1015/" },
  thankyou: { name: "Thank you", how: "Start with the fingers of a flat hand near your lips. Move your hand forward and slightly down, toward the person you are thanking.", tip: "Smile, so they know you mean it.", video: LP + "t/thankyou.htm" },
  please: { name: "Please", how: "Lay a flat hand on the center of your chest and move it in a circle a few times.", tip: "Please uses a flat hand. Sorry uses a fist.", video: LP + "p/please.htm" },
  sorry: { name: "Sorry", how: "Make the letter A and move it in a circle on your chest a couple of times.", tip: "Your face matters here. Look sorry as you sign it.", video: LP + "s/sorry.htm" },
  yes: { name: "Yes", how: "Make the letter S and bend it up and down at the wrist, like a head nodding.", tip: "Nod your head at the same time.", video: LP + "y/yes.htm" },
  no: { name: "No", how: "Close your index and middle fingers onto your thumb, twice.", tip: "Shake your head at the same time.", video: LP + "n/no.htm" },
  help: { name: "Help", how: "Rest a fist, thumb side up, on your other open palm. Lift both hands together.", tip: "Signers differ on which hand is the fist and on its exact shape. Follow your local Deaf community.", video: LP + "h/help.htm" },
  more: { name: "More", how: "Bring the fingertips of each hand to its thumb, like two flattened O shapes. Tap the two hands together twice.", video: LP + "m/more.htm" },
  mom: { name: "Mom", how: "Open your hand with the fingers spread. Touch the tip of your thumb to your chin.", tip: "Mom is at the chin. Dad is at the forehead.", video: LP + "m/mom.htm" },
  dad: { name: "Dad", how: "Open your hand with the fingers spread. Touch the tip of your thumb to your forehead.", tip: "Same hand as Mom, just higher up.", video: LP + "d/dad.htm" },
  good: { name: "Good", how: "Start with your fingers near your lips. Bring that hand down into your other palm. Both palms face up.", tip: "It looks close to Thank you, which moves toward the other person.", video: LP + "g/good.htm" },
  learn: { name: "Learn", how: "Hold one hand out flat, palm up. With the other, pinch something off that palm and lift it partway toward your head.", tip: "Picture lifting information off a page.", video: LP + "l/learn.htm" },
  grandmother: { name: "Grandmother", tip: "It starts like Mom, at the chin.", video: LP + "g/grandma.htm" },
  grandfather: { name: "Grandfather", tip: "It starts like Dad, at the forehead.", video: LP + "g/grandpa.htm" },
  tall: { name: "Tall", video: LP + "t/tall.htm" },
  short: { name: "Short", tip: "This is short in height, not short in time.", video: "https://www.handspeak.com/" },
  old: { name: "Old", tip: "Think of pulling down a long beard.", video: LP + "o/old.htm" },
  beautiful: { name: "Beautiful", video: LP + "b/beautiful.htm" },
  rain: { name: "Rain", tip: "Your fingertips are the drops.", video: LP + "r/rain.htm" },
  snow: { name: "Snow", tip: "Your fingers flutter as the hands come down.", video: LP + "s/snow.htm" },
  wind: { name: "Wind", video: LP + "w/wind.htm" },
  cold: { name: "Cold", tip: "Shiver a little.", video: "https://www.handspeak.com/" },
  eat: { name: "Eat", tip: "The same sign also means food.", video: "https://signingtime.com/blogs/dictionary/eat" },
  drink: { name: "Drink", tip: "Your hand holds an invisible cup.", video: "https://signingtime.com/blogs/dictionary/drink" },
  water: { name: "Water", tip: "The hand is the letter W.", video: "https://signingtime.com/blogs/dictionary/water" },
  milk: { name: "Milk", tip: "Think of milking a cow.", video: "https://ava.me/asl/milk" },
  school: { name: "School", tip: "Clap twice, like a teacher asking for attention.", video: LP + "s/school.htm" },
  teach: { name: "Teach", video: "https://www.handspeak.com/" },
  book: { name: "Book", tip: "Open your hands like a book.", video: "https://www.handspeak.com/" },
  study: { name: "Study", tip: "The still hand is the page.", video: LP + "s/study.htm" },
  me: { name: "Me", tip: "It means both I and me.", video: LP + "m/me.htm" },
  hi: { name: "Hi" }, how: { name: "How" }, have: { name: "Have" }, morning: { name: "Morning" }, afternoon: { name: "Afternoon" }, evening: { name: "Evening" },
  day: { name: "Day" }, happy: { name: "Happy" }, birthday: { name: "Birthday" }, new: { name: "New" }, year: { name: "Year" },
  my: { name: "My", video: LP + "m/my.htm" },
  you: { name: "You", video: "https://www.handspeak.com/" },
  your: { name: "Your", video: "https://www.handspeak.com/" },
  name: { name: "Name", video: "https://www.handspeak.com/" },
  what: { name: "What", video: "https://www.handspeak.com/" },
  nice: { name: "Nice", video: "https://www.handspeak.com/" },
  meet: { name: "Meet", video: "https://www.handspeak.com/" },
  want: { name: "Want", tip: "Pull it toward you.", video: LP + "w/want.htm" },
  now: { name: "Now", video: "https://www.handspeak.com/" }
};

// adds = signs a lesson teaches besides its items. The letters of my-name and five-1 to five-5 depend on the
// learner's name, so app.js fills them in.
const LESSONS = [
  { id: "words-1", kind: "word", title: "Polite words", items: ["hello", "please", "thankyou", "help"] },
  { id: "words-2", kind: "word", title: "Quick answers", items: ["sorry", "yes", "no", "more", "good"] },
  { id: "my-name", kind: "name", title: "Spell your own name", adds: ["my", "name"] },
  { id: "talk-name", kind: "talk", title: "What's your name?", adds: ["your", "what", "nice", "meet", "you"] },
  { id: "five-1", kind: "letter" },
  { id: "family-1", kind: "word", title: "Parents and grandparents", items: ["mom", "dad", "grandmother", "grandfather"] },
  { id: "looks-1", kind: "word", title: "How people look", items: ["tall", "short", "old", "beautiful"] },
  { id: "five-2", kind: "letter" },
  { id: "weather-1", kind: "word", title: "What's it like outside?", items: ["rain", "snow", "wind", "cold"], adds: ["now"] },
  { id: "food-1", kind: "word", title: "Eat and drink", items: ["eat", "drink", "water", "milk"], adds: ["me", "want"] },
  { id: "five-3", kind: "letter" },
  { id: "school-1", kind: "word", title: "In the classroom", items: ["school", "teach", "learn", "book", "study"] },
  { id: "five-parts", kind: "learn", title: "The five parts of a sign" },
  { id: "five-4", kind: "letter" },
  { id: "two-hands", kind: "learn", title: "Your two hands" },
  { id: "asking", kind: "learn", title: "Asking questions" },
  { id: "five-5", kind: "letter" },
  { id: "scene-meet", kind: "scene", title: "Meeting someone" },
  { id: "scene-table", kind: "scene", title: "At the table" },
  { id: "look-alikes", kind: "alike", title: "Letters that look alike" },
  { id: "read-names", kind: "read", title: "Read a name" },
  { id: "what-asl-is", kind: "learn", title: "A real language" },
  { id: "asl-story", kind: "learn", title: "How ASL grew" },
  { id: "respect", kind: "learn", title: "Good manners in sign" }
];

/* The sentence at the end of each lesson, made only of signs met so far.
   say = the sentence to learn, test = another one to understand. #SAM is spelled with hand letters, and #ME is the
   learner's own name. fresh = signs taught just before the sentence. mood "query" raises the eyebrows, for a question.
   Word order follows Lifeprint: subject, verb, object; no sign for "is"; the time and the topic can come first. */
const SENTENCES = {
  "words-1": { say: [["hello", "help", "please"], "Hello. Please help."], test: [["hello", "thankyou"], "Hello. Thank you.", ["Please help.", "Hello. Please help."]] },
  "words-2": { say: [["yes", "more", "please"], "Yes, more please."], test: [["no", "thankyou"], "No, thank you.", ["Yes, please.", "Sorry, no more."]] },
  "my-name": { fresh: ["my", "name"], mood: "smile", say: [["my", "name", "#ME"], "My name is {me}."], test: [["my", "name", "#ME"], "My name is {me}.", ["Hello, {me}.", "Thank you, {me}."]] },
  "talk-name": { say: [["hello", "your", "name", "what"], "Hello, what's your name?"], test: [["nice", "meet", "you"], "Nice to meet you.", ["What's your name?", "You are good."]] },
  "family-1": { say: [["my", "grandmother", "nice"], "My grandmother is nice."], test: [["my", "dad", "nice"], "My dad is nice.", ["My mom is nice.", "Your dad is nice."]] },
  "looks-1": { say: [["my", "dad", "tall"], "My dad is tall."], test: [["my", "mom", "beautiful"], "My mom is beautiful.", ["My grandmother is beautiful.", "My mom is tall."]] },
  "weather-1": { fresh: ["now"], say: [["now", "cold"], "It's cold now."], test: [["now", "rain"], "It's raining now.", ["It's snowing now.", "It's windy now."]] },
  "food-1": { fresh: ["me", "want"], say: [["me", "want", "water"], "I want water."], test: [["me", "want", "more", "milk"], "I want more milk.", ["I want more water.", "My mom wants milk."]] },
  "school-1": { say: [["me", "want", "learn"], "I want to learn."], test: [["my", "mom", "teach"], "My mom teaches.", ["My dad teaches.", "My mom studies."]] },
  "five-parts": { say: [["my", "mom", "beautiful", "my", "dad", "tall"], "My mom is beautiful. My dad is tall."], test: [["my", "grandfather", "old"], "My grandfather is old.", ["My grandmother is old.", "My grandfather is tall."]] },
  "two-hands": { say: [["me", "want", "learn", "more"], "I want to learn more."], test: [["me", "want", "book"], "I want a book.", ["I want to study.", "I want more water."]] },
  "asking": { mood: "query", say: [["you", "want", "water"], "Do you want water?"], test: [["you", "cold"], "Are you cold?", ["Are you tall?", "Do you want milk?"]] },
  "scene-meet": { mood: "smile", say: [["hello", "my", "name", "#ME", "nice", "meet", "you"], "Hello, my name is {me}. Nice to meet you."], test: [["your", "mom", "name", "what"], "What is your mom's name?", ["What is your dad's name?", "Your mom is nice."], "ask"] },
  "scene-table": { say: [["me", "want", "more", "milk", "please"], "I want more milk, please."], test: [["you", "want", "eat"], "Do you want to eat?", ["Do you want a drink?", "I want to eat."], "query"] },
  "look-alikes": { say: [["my", "dad", "name", "#OMAR"], "My dad's name is Omar."], mood: "smile", test: [["my", "mom", "name", "#DANA"], "My mom's name is Dana.", ["My mom's name is Diana.", "My mom's name is Dina."]] },
  "read-names": { mood: "query", say: [["your", "name", "#SAM"], "Is your name Sam?"], test: [["your", "name", "#NORA"], "Is your name Nora?", ["Is your name Noah?", "Is your name Nour?"]] },
  "what-asl-is": { mood: "smile", say: [["me", "learn", "#ASL"], "I'm learning ASL."], test: [["you", "learn", "#ASL"], "Are you learning ASL?", ["I want to learn ASL.", "My mom teaches ASL."], "query"] },
  "asl-story": { mood: "smile", say: [["me", "want", "learn", "#ASL"], "I want to learn ASL."], test: [["my", "dad", "teach", "#ASL"], "My dad teaches ASL.", ["My dad is learning ASL.", "My mom teaches ASL."]] },
  "respect": { say: [["sorry", "your", "name", "what"], "Sorry, what's your name?"], test: [["you", "teach", "#ASL"], "Do you teach ASL?", ["Are you learning ASL?", "Do you want to learn?"], "query"] }
};
// After a letter lesson the learner spells one of these, whichever fits the letters met so far
const SPELL = "CAB BAG BED DAD FACE CAFE EGG HAT CAT DOG BUS CAR MAP TEA PIZZA PARK TAXI ZOO BOX FOX CAKE RICE FISH LAMP LION TREE MOON STAR SUN BIKE JAM JUICE KIWI LEMON MELON OLIVE ONION QUEEN KING ROBOT SOFA SOUP TIGER WOLF ZEBRA VAN VIDEO WEB YOGA YES NO HI JOB KEY LEG ICE FIG HUG BEACH CHEF CHAI GOLF GIFT FLAG LEAF BALL CLOUD FIRE HOME HOTEL BANK MALL MILK CODE DESK DUCK FROG GOAT HAND IDEA LAKE NEST PEACE QUIZ QUIET ROSE WAVE EXIT MAX ZOE JACK VICTOR OXYGEN".split(" ");

// Letters that learners mix up, in groups
const ALIKE = [["A", "S", "T", "E"], ["M", "N", "T", "S"], ["U", "V", "R", "H"], ["K", "V", "P", "U"], ["G", "Q", "H", "P"], ["D", "X", "Z", "L"], ["I", "J", "Y", "S"], ["C", "O", "E", "D"], ["F", "W", "B", "D"]];
// Names for the reading game. The first one in each row is the one shown.
const NAMES = [["MAYA", "MIA", "MAYRA", "MARYA"], ["SAM", "PAM", "SAL", "SIM"], ["LANA", "LUNA", "LENA", "LARA"], ["ADAM", "AIDAN", "ALAN", "ADRIAN"], ["OMAR", "OSCAR", "OLGA", "OTTO"], ["NOUR", "NORA", "NOAH", "NOEL"], ["JADE", "JANE", "JAKE", "JACE"], ["KARIM", "KAREN", "KARL", "KAREEM"], ["RAMI", "REMI", "RAFI", "ROMY"], ["DANA", "DIANA", "DINA", "DIMA"]];

/* The road map, in order. at = where the stop is on the picture, place = its landmark, both from 0 to 1.
   later = what is still to be added. quote = copied word for word from the page at url. */
const STAGES = [
  { n: 1, title: "Everyday communication", goal: "Common signs and everyday phrases.", at: [0.415, 0.0894], place: [0.3175, 0.085],
    lessons: ["words-1", "words-2"],
    later: ["Goodbye and see you later", "Yes or no phrases", "Feelings", "Numbers"],
    end: "You can be polite, answer simply and ask for help.",
    quote: {"text": "I just wanted to say that this is dedicated to the deaf community, the CODA community, and the disabled community. This is our moment.", "who": "Troy Kotsur", "role": "First Deaf man to win an acting Oscar", "url": "https://rev.com/transcripts/troy-kotsur-oscars-acceptance-speech-for-best-supporting-actor"} },
  { n: 2, title: "Introductions", goal: "Communicate with people and introduce yourself.", at: [0.585, 0.1758], place: [0.6825, 0.1771],
    lessons: ["my-name", "talk-name", "five-1"],
    later: ["Where are you from?", "Deaf and hearing", "Numbers and age"],
    end: "You can spell your own name and ask for someone else's.",
    quote: {"text": "Be creative. Make friends. Don’t give up!", "who": "Marlee Matlin", "role": "Deaf actor and Oscar winner", "url": "https://news.microsoft.com/life/qa-actress-author-producer-marlee-matlin/"} },
  { n: 3, title: "Family", goal: "Family members and relationships.", at: [0.415, 0.2634], place: [0.3175, 0.2637],
    lessons: ["family-1"],
    later: ["Brother and sister", "Baby and children", "Aunt, uncle and cousin", "Married and single"],
    end: "You can name the people closest to you.",
    quote: {"text": "I had grown up surrounded by Deaf excellence.", "who": "Nyle DiMarco", "role": "Deaf activist and actor, to the Gallaudet University class of 2026", "url": "https://gallaudet.edu/commencement/commencement-2026-nyle-dimarcos-undergraduate-ceremony-address/"} },
  { n: 4, title: "Appearance", goal: "Describe how people look.", at: [0.585, 0.3517], place: [0.6825, 0.3591],
    lessons: ["looks-1", "five-2"],
    later: ["Hair and eyes", "Clothes", "Colors", "Young"],
    end: "You can describe a person simply.",
    quote: {"text": "There is no difference among individuals in this world. None.", "who": "Marlee Matlin", "role": "Deaf actor and Oscar winner", "url": "https://www.ilo.org/resource/article/disability-world-work-interview-actress-marlee-matlin"} },
  { n: 5, title: "Weather", goal: "Weather conditions and related words.", at: [0.415, 0.4403], place: [0.3175, 0.4377],
    lessons: ["weather-1"],
    later: ["Sun and clouds", "Hot and warm", "Storm", "Seasons"],
    end: "You can say what it is like outside.",
    quote: {"text": "The world has watched the deaf community come of age.", "who": "I. King Jordan", "role": "First Deaf president of Gallaudet University", "url": "https://gallaudet.edu/museum/history/the-deaf-president-now-dpn-protest/quotes-about-the-dpn-protest-worth-sharing/"} },
  { n: 6, title: "Food", goal: "Words for food and drink.", at: [0.585, 0.5288], place: [0.6825, 0.5249],
    lessons: ["food-1", "five-3"],
    later: ["Fruit and vegetables", "Meals of the day", "Hungry and thirsty", "Cooking"],
    end: "You can ask for something to eat or drink.",
    quote: {"text": "The only thing I can’t do is hear. The rest is there for the taking.", "who": "Marlee Matlin", "role": "Deaf actor and Oscar winner", "url": "https://news.microsoft.com/life/qa-actress-author-producer-marlee-matlin/"} },
  { n: 7, title: "School", goal: "Communicate at school.", at: [0.415, 0.617], place: [0.3175, 0.6117],
    lessons: ["school-1"],
    later: ["Student and teacher", "Subjects", "Read and write", "Test and homework"],
    end: "You can talk about learning.",
    quote: {"text": "I remember my teachers telling me that deaf people can travel the world, get a pilot license, and fight for our rights.", "who": "Melissa", "role": "In a thank you video for teachers, National Association of the Deaf", "url": "https://nad.org/?p=7838"} },
  { n: 8, title: "Grammar", goal: "How ASL signs and sentences work.", at: [0.585, 0.7043], place: [0.6825, 0.7025],
    lessons: ["five-parts", "five-4", "two-hands", "asking", "five-5"],
    later: ["Topic and comment", "Time words", "Negation", "Pointing in space"],
    end: "You understand how signs are built and how a question looks.",
    quote: {"text": "For deaf people, DPN showed that we didn't have to accept limitations that are put on us by others.", "who": "I. King Jordan", "role": "First Deaf president of Gallaudet University, on the Deaf President Now protest (DPN)", "url": "https://gallaudet.edu/museum/history/the-deaf-president-now-dpn-protest/i-king-jordans-account-of-the-dpn-protest/"} },
  { n: 9, title: "Real-life conversations", goal: "Use your signs in real situations.", at: [0.415, 0.7905], place: [0.3175, 0.7892],
    lessons: ["scene-meet", "scene-table", "look-alikes", "read-names"],
    later: ["At the shop", "At the doctor", "Asking for directions", "Talking about your day"],
    end: "You can follow short signed exchanges and read names other people spell.",
    quote: {"text": "But we never fail to connect through our shared experience.", "who": "Nyle DiMarco", "role": "Deaf activist and actor, on Deaf people from around the world", "url": "https://gallaudet.edu/commencement/commencement-2026-nyle-dimarcos-undergraduate-ceremony-address/"} },
  { n: 10, title: "Deaf culture", goal: "The Deaf community and good manners.", at: [0.585, 0.8757], place: [0.6825, 0.8771],
    lessons: ["what-asl-is", "asl-story", "respect"],
    later: ["Deaf identity", "Deaf artists and heroes", "Access and barriers"],
    end: "You know the community behind the language, and how to be respectful.",
    quote: {"text": "As long as we have deaf people on earth, we will have signs.", "who": "George Veditz", "role": "President of the National Association of the Deaf, 1904 to 1910", "url": "https://www.nad.org/?p=819"} }
];
// The path between the stops, for drawing how far the learner has walked
const TRAIL = [[0.5027,0.0338],[0.4811,0.0429],[0.4606,0.052],[0.4426,0.0611],[0.4281,0.0703],[0.4185,0.0794],[0.415,0.0885],[0.4202,0.098],[0.435,0.1075],[0.4568,0.117],[0.483,0.1265],[0.5108,0.136],[0.5375,0.1455],[0.5605,0.155],[0.5772,0.1645],[0.5848,0.1741],[0.5811,0.1837],[0.5673,0.1933],[0.5461,0.2029],[0.5202,0.2125],[0.4924,0.2221],[0.4652,0.2318],[0.4416,0.2414],[0.4241,0.2511],[0.4154,0.2608],[0.4181,0.2704],[0.4311,0.2801],[0.4517,0.2898],[0.4773,0.2995],[0.5051,0.3092],[0.5324,0.319],[0.5565,0.3287],[0.5747,0.3384],[0.5842,0.3481],[0.5826,0.3579],[0.5705,0.3676],[0.5504,0.3773],[0.5252,0.3871],[0.4975,0.3968],[0.47,0.4066],[0.4455,0.4163],[0.4267,0.4261],[0.4162,0.4358],[0.4168,0.4456],[0.4281,0.4553],[0.4475,0.4651],[0.4724,0.4748],[0.5,0.4846],[0.5276,0.4943],[0.5525,0.5041],[0.5719,0.5138],[0.5832,0.5235],[0.5838,0.5333],[0.5733,0.543],[0.5545,0.5527],[0.53,0.5624],[0.5025,0.5721],[0.4748,0.5818],[0.4496,0.5915],[0.4295,0.6012],[0.4174,0.6108],[0.4158,0.6205],[0.4253,0.6301],[0.4435,0.6398],[0.4676,0.6532],[0.4949,0.6646],[0.5227,0.6742],[0.5483,0.6807],[0.5689,0.6878],[0.5819,0.6974],[0.5846,0.7069],[0.5759,0.7165],[0.5584,0.726],[0.5348,0.7355],[0.5076,0.745],[0.4798,0.7545],[0.4539,0.764],[0.4327,0.7734],[0.4189,0.7828],[0.4152,0.7922],[0.4223,0.8016],[0.4381,0.8109],[0.46,0.8202],[0.4857,0.8293],[0.5127,0.8384],[0.5385,0.8475],[0.5609,0.8567],[0.5773,0.8664],[0.5853,0.8765],[0.5861,0.8853],[0.5834,0.8942],[0.5779,0.903],[0.5702,0.912],[0.5611,0.921],[0.5513,0.93],[0.5416,0.9391],[0.5326,0.9481],[0.525,0.9571]];

/* Idea lessons. Each is a list of pages, then questions.
   Page pictures: signs = the signer performs them, pair = two versions to compare, or art = a drawing in app.js. */
const LEARN = {
  "what-asl-is": {
    pages: [
      { title: "ASL is a complete language", text: "American Sign Language is a natural language, with its own grammar. It uses the hands, face and body, and you understand it with your eyes.", signs: ["hello"] },
      { title: "It is not English on the hands", text: "The signer is asking “What is your name?” Watch the order. ASL has its own word order, and there is no separate sign here for “is”.", signs: ["your", "name", "what"], gloss: ["Your", "Name", "What"] },
      { title: "Every sign language is different", text: "There is no single sign language for the world. British Sign Language is a different language, and people who use ASL may not understand it.", art: "countries" },
      { title: "ASL has accents too", text: "Signs can differ by region, age and community, the way spoken words do. More than one version can be right.", art: "accents" }
    ],
    quiz: [
      { q: "What is ASL?", a: "A complete language with its own grammar", w: ["English words shown with the hands", "A set of gestures anyone can guess", "A code invented for schools"], why: "ASL is a natural language. It is not a version of English." },
      { q: "Someone who signs ASL meets someone who signs British Sign Language. What is true?", a: "They may not understand each other", w: ["They use the same signs", "Only their alphabets differ", "British signers use ASL with an accent"], why: "They are two different languages, even though both countries speak English." },
      { q: "The signer is asking a question. What does it mean in English?", signs: ["your", "name", "what"], a: "What is your name?", w: ["Is your name nice?", "What do you want?", "Where is your name?"], why: "The signs are YOUR, NAME, WHAT." },
      { q: "A Deaf friend uses a different sign from the one you learned. What is most likely?", a: "Signs can differ by region or community", w: ["Your friend made a mistake", "The sign has no meaning", "Your friend is signing English"], why: "ASL has regional and community differences, like any language." }
    ]
  },
  "asl-story": {
    pages: [
      { title: "Deaf people were already signing", text: "Long before there were schools, Deaf people in America had their own signs. On the island of Martha's Vineyard, a Deaf community thrived for more than a century.", art: "time0" },
      { title: "1817: a school opens", text: "Laurent Clerc, a Deaf teacher from France, and Thomas Hopkins Gallaudet opened a school in Hartford, Connecticut. French signs mixed with local signs, and ASL grew.", art: "time1" },
      { title: "1880s: signing is pushed out", text: "Many schools stopped teaching in sign and made Deaf children speak and lip-read instead. Deaf people kept their language alive.", art: "time2" },
      { title: "1960: proof on paper", text: "William Stokoe published a study showing that signs have structure, as words do. It helped the world see ASL as a real language.", art: "time3" }
    ],
    quiz: [
      { q: "Which sign language helped shape ASL?", a: "French Sign Language", w: ["British Sign Language", "Italian Sign Language", "Japanese Sign Language"], why: "Laurent Clerc brought French signs, which mixed with signs already used in America." },
      { q: "Who was Laurent Clerc?", a: "A Deaf teacher from France", w: ["An English doctor", "The person who invented ASL", "A president of the United States"], why: "Clerc helped open the school in Hartford in 1817. No single person invented ASL." },
      { q: "What did William Stokoe's work in 1960 help to show?", a: "ASL is a real language with structure", w: ["ASL came from English", "Signs are the same everywhere", "Lip-reading works better than signing"], why: "He showed that signs are built from parts, as words are." }
    ]
  },
  "two-hands": {
    pages: [
      { title: "Choose your main hand", text: "The hand you use most is your dominant hand. It does most of the work in signing. Which hand do you write with?", art: "choose" },
      { title: "Some signs use one hand", text: "Use your dominant hand. Hello is a one-handed sign.", signs: ["hello"] },
      { title: "Sometimes one hand is the base", text: "In Learn, one hand stays still like a table. Your dominant hand does the moving.", signs: ["learn"] },
      { title: "Sometimes both hands match", text: "In More, both hands have the same shape and make the same movement.", signs: ["more"] },
      { title: "Keep the same main hand", text: "Do not swap hands from sign to sign. Left-handed signers mirror the signs, and that is completely correct.", signs: ["thankyou"] }
    ],
    quiz: [
      { q: "Which hand should make a one-handed sign?", a: "Your dominant hand", w: ["Always the right hand", "Always the left hand", "A different hand each time"], why: "Right-handed and left-handed signing are both correct. Stay with your own main hand." },
      { q: "Watch the sign. What is the still hand doing?", signs: ["learn"], a: "It is the base for the moving hand", w: ["It is resting between signs", "It is making its own sign", "It is a mistake"], why: "In many two-handed signs, one hand is a still base and the dominant hand moves." },
      { q: "Watch the sign. How do the hands work?", signs: ["more"], a: "Both do the same thing", w: ["One hand is a base", "Only one hand is used", "The hands take turns"], why: "Both hands have the same shape and move together." },
      { q: "You are left-handed. What should you do?", a: "Mirror the signs with your left hand leading", w: ["Learn to sign right-handed", "Use both hands for every sign", "Swap hands whenever you like"], why: "Left-handed signing is completely correct. Just be consistent." }
    ]
  },
  "five-parts": {
    pages: [
      { title: "Every sign has five parts", text: "Change one part and you can change the meaning. Tap the two buttons on the next pages and look for what changes.", art: "parts" },
      { part: 0, title: "Handshape", text: "The shape your hand makes. Both signs circle on the chest. Please uses a flat hand, and Sorry uses a fist.", pair: [["please", "Please"], ["sorry", "Sorry"]] },
      { part: 1, title: "Location", text: "Where you make the sign. The hand is the same. Mom is at the chin, and Dad is at the forehead.", pair: [["mom", "Mom"], ["dad", "Dad"]] },
      { part: 2, title: "Movement", text: "How your hand moves. Both start at the forehead. Dad taps, and Grandfather moves forward in two small arcs.", pair: [["dad", "Dad"], ["grandfather", "Grandfather"]] },
      { part: 3, title: "Palm orientation", text: "Which way your palm faces. Both drop down with the same handshape. The palms face up or in for Now, and down for Stay.", pair: [["now", "Now"], ["stay", "Stay"]] },
      { part: 4, title: "Face and body", text: "Also called non-manual markers. The hand is the same. Raised eyebrows and a small lean turn it into a yes or no question.", pair: [["youis", "You."], ["youask", "You?"]] }
    ],
    quiz: [
      { q: "What changes between these two signs?", pair: [["please", "Please"], ["sorry", "Sorry"]], a: "Handshape", w: ["Location", "Movement", "Face only"], why: "Please uses a flat hand and Sorry uses a fist." },
      { q: "What changes between these two signs?", pair: [["mom", "Mom"], ["dad", "Dad"]], a: "Location", w: ["Handshape", "Palm orientation", "Movement"], why: "Mom is at the chin and Dad is at the forehead." },
      { q: "What changes between these two signs?", pair: [["dad", "Dad"], ["grandfather", "Grandfather"]], a: "Movement", w: ["Handshape", "Palm orientation", "Face and body"], why: "Dad taps the forehead. Grandfather moves forward in arcs." },
      { q: "What changes between these two signs?", pair: [["now", "Now"], ["stay", "Stay"]], a: "Palm orientation", w: ["Handshape", "Movement", "Location"], why: "The palms face up or in for Now, and down for Stay." },
      { q: "What turns this sign into a question?", pair: [["youis", "You."], ["youask", "You?"]], a: "Face and body", w: ["Handshape", "Location", "Palm orientation"], why: "Raised eyebrows mark a yes or no question." },
      { q: "Which of these is one of the five parts of a sign?", a: "Palm orientation", w: ["Spelling", "Loudness", "Hand size"], why: "The five are handshape, location, movement, palm orientation, and face and body." }
    ]
  },
  "asking": {
    pages: [
      { title: "Yes or no questions", text: "Raise your eyebrows and lean forward a little. The hands do not change.", pair: [["youis", "You."], ["youask", "You?"]] },
      { title: "Who, what, where questions", text: "Lower your eyebrows. In this question, the word What comes at the end.", signs: ["your", "name", "what"], gloss: ["Your", "Name", "What"] },
      { title: "ASL has its own word order", text: "English needs small words like “is” and “the”. ASL often shows the same idea with order, space and the face.", signs: ["your", "name", "what"], gloss: ["Your", "Name", "What"] }
    ],
    quiz: [
      { q: "Which kind of question is this?", signs: ["youask"], a: "A yes or no question", w: ["A who, what, where question", "It is not a question"], why: "The eyebrows are raised." },
      { q: "What do the eyebrows do in a What question?", signs: ["what"], a: "They go down", w: ["They go up", "Nothing"], why: "Lowered eyebrows go with who, what, where, when, why and how." },
      { q: "Where is the question word in this sentence?", signs: ["your", "name", "what"], a: "At the end", w: ["At the start", "There is none"], why: "The signs are YOUR, NAME, WHAT." }
    ]
  },
  "respect": {
    pages: [
      { title: "Getting someone's attention", text: "Wave where they can see you, or tap them gently on the shoulder. In a big room, someone may flick the lights. Shouting and snapping your fingers are rude.", art: "attention" },
      { title: "Keep eye contact", text: "Looking at the signer is how you listen. Looking away can seem as if you stopped listening.", art: "eyes" },
      { title: "Keep hands and faces in view", text: "Sit or stand where you can see each other, in good light. The face carries meaning, so do not cover yours.", signs: ["youask"] }
    ],
    quiz: [
      { q: "What is a polite way to get a Deaf person's attention?", a: "Wave, or tap their shoulder gently", w: ["Snap your fingers", "Shout louder", "Take hold of their hands"], why: "Waving and a gentle shoulder tap are normal. Snapping is considered rude." },
      { q: "Why does eye contact matter so much in a signed conversation?", a: "It is how you listen and show respect", w: ["It hides your hands", "It replaces signing", "It only matters for beginners"], why: "Looking away can seem as if you stopped listening." },
      { q: "Where is the best place to sign with someone?", a: "Where you can see each other clearly", w: ["In a dim room", "Side by side in the dark", "Behind them"], why: "Hands and faces need to be visible, in good light." }
    ]
  }
};
/* Short exchanges. The signer signs, and the learner says what it meant or picks an answer. */
const SCENES = {
  "scene-meet": [
    { q: "You meet someone new. What did they sign?", signs: ["hello"], a: "Hello!", w: ["Thank you!", "Sorry!"], why: "The hand moves out from the forehead, like a small salute." },
    { q: "What are they asking?", signs: ["your", "name", "what"], a: "What's your name?", w: ["How old are you?", "Where do you live?"], why: "The signs are YOUR, NAME, WHAT." },
    { q: "They ask this. What should you do?", signs: ["your", "name", "what"], a: "Spell my name", w: ["Sign Thank you", "Sign Milk"], why: "They asked for your name, so you spell it with hand letters." },
    { q: "What did they sign?", signs: ["nice", "meet", "you"], a: "Nice to meet you", w: ["Good to see you study", "Your name is nice"], why: "The signs are NICE, MEET, YOU." },
    { q: "They bump into you and sign this. What did they say?", signs: ["sorry"], a: "Sorry", w: ["Please", "Hello"], why: "A fist circles on the chest. Please uses a flat hand." }
  ],
  "scene-table": [
    { q: "What do they want?", signs: ["water", "please"], a: "Water, please", w: ["Milk, please", "More water"], why: "The signs are WATER, PLEASE." },
    { q: "What do they want?", signs: ["more", "milk", "please"], a: "More milk, please", w: ["More water, please", "Help with the milk"], why: "The signs are MORE, MILK, PLEASE." },
    { q: "You pass the milk and they sign this. What did they say?", signs: ["thankyou"], a: "Thank you", w: ["Good", "Please"], why: "The hand moves from the lips toward you." },
    { q: "They sign this to you. What do they need?", signs: ["help", "please"], a: "Your help", w: ["Your name", "Something to drink"], why: "The signs are HELP, PLEASE." },
    { q: "You offer more food and they sign this. What do they mean?", signs: ["no", "thankyou"], a: "No, thank you", w: ["Yes, please", "More, please"], why: "The signs are NO, THANK YOU." }
  ]
};
const PARTS = ["Handshape", "Location", "Movement", "Palm orientation", "Face and body"];

// What the signer says on the home page. Each one is a caption and the signs that make it.
const GREETINGS = [
  ["Hello!", ["hello"]],
  ["How are you?", ["how", "you"]],
  ["Nice to meet you!", ["nice", "meet", "you"]],
  ["Hi!", ["hi"]]
];
const BY_TIME = { morning: ["Good morning!", ["good", "morning"]], afternoon: ["Good afternoon!", ["good", "afternoon"]], evening: ["Good evening!", ["good", "evening"]] };
const GOOD_DAY = ["Have a good day!", ["have", "good", "day"]];
const HAPPY_BIRTHDAY = ["Happy birthday!", ["happy", "birthday"]];
// Month-day. Dates from the United Nations list of international days.
const EVENTS = {
  "1-1": ["Happy New Year!", ["happy", "new", "year"]],
  "1-24": ["Happy International Day of Education!"],
  "2-21": ["Happy International Mother Language Day!"],
  "3-8": ["Happy International Women's Day!"],
  "3-20": ["Happy International Day of Happiness!"],
  "3-22": ["Happy World Water Day!", ["happy", "water", "day"]],
  "4-22": ["Happy International Mother Earth Day!"],
  "4-23": ["Happy World Book Day!", ["happy", "book", "day"]],
  "5-15": ["Happy International Day of Families!"],
  "6-5": ["Happy World Environment Day!"],
  "7-30": ["Happy International Day of Friendship!"],
  "8-12": ["Happy International Youth Day!"],
  "9-8": ["Happy International Literacy Day!"],
  "9-21": ["Happy International Day of Peace!"],
  "9-23": ["Happy International Day of Sign Languages!"],
  "10-5": ["Happy World Teachers' Day!"],
  "11-20": ["Happy World Children's Day!"]
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
