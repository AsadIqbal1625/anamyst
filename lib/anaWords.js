/* WHAT ANA SAYS — several lines for every moment, so playing again (or
   coming back) does not feel like a recording. Add or change lines
   freely; keep the button calls short enough for a phone. */

const LINES = {

  hello: [
    "Hi, I'm Ana! Four taps and I'll find your scent.",
    "Hello! I'm Ana. Let's mix something just for you.",
    "Hey, I'm Ana! Fill me up with your answers.",
    "Namaste, I'm Ana! Ready to meet your scent?",
    "Hi there, I'm Ana. Your new favourite is close.",
  ],

  mixing: [
    "Shaking up your scent…",
    "A drop of this, a splash of that…",
    "Sniffing through the shelves…",
    "Almost there, don't peek…",
    "Letting the notes settle…",
    "Blending your answers…",
  ],

  reveal: [
    "Found it! This is so you.",
    "Wear this and expect questions.",
    "Smells like a perfect match.",
    "Your new signature has arrived.",
    "I'd save my last drop for this.",
    "Compliments incoming!",
    "Now this one has your name on it.",
    "Freshly mixed, made for your mood.",
    "My cap is off to your taste!",
    "Meet your next obsession.",
    "This is the one they'll remember.",
    "Trust the bottle. This is it.",
  ],

  /* cheers after an answer, chosen by what was tapped */
  "For him": ["For him. I know just the shelf.", "Great, something he'll finish fast."],
  "For her": ["For her. This will be fun.", "Lovely, let's find her glow."],
  Anyone: ["Made to share. I like it.", "No rules, just good scent."],
  "My car": ["Every drive deserves this.", "Goodbye, stale car air!"],
  "Fresh & Citrus": ["Crisp! Like a cool breeze.", "Fresh it is. I feel awake."],
  Floral: ["A whole garden. Beautiful.", "Petals everywhere. Lovely."],
  "Oud & Woody": ["Deep and bold. Great taste.", "Oud lovers never go unnoticed."],
  "Sweet & Fruity": ["Sweet tooth? Me too.", "Delicious. I'm blushing."],
  "Surprise me": ["Brave! Leave it to me.", "Ooh, I love surprises."],
  "Everyday & office": ["Good mornings, sorted.", "Your desk will thank you."],
  "Gym & sport": ["Strong choice. Literally.", "Fresh from first rep to last."],
  "Party & date": ["Someone has plans!", "Main character energy. Noted."],
  "A gift": ["Lucky them!", "You give the best gifts."],
};

/* The calls next to Ana's button, by page */
const CALLS = {
  home: ["Looking for your scent?", "Can't decide? Ask me!", "Buying a gift? I'll help.", "What's your scent type?"],
  shop: ["Too many choices? Tap me!", "I'll pick one for you.", "Tell me your budget.", "Oud or floral? Let's see."],
  product: ["Is this the one? Ask me.", "Want something similar?", "Not sure? Let's check.", "Is it a gift? I'll help."],
  cart: ["Forgot someone's gift?", "Need a second opinion?", "Any questions? Ask me."],
  other: ["Need help? I'm Ana.", "Looking for something?", "Find your scent in 20 sec."],
};

/* Goes through a list from a random place, so no line comes back until
   all the others have been used. */
const places = {};

function next(key, list) {
  places[key] = key in places ? (places[key] + 1) % list.length : Math.floor(Math.random() * list.length);
  return list[places[key]];
}

export const say = (moment) => (LINES[moment] ? next(moment, LINES[moment]) : "");

export function callFor(pathname) {
  const page =
    pathname === "/" ? "home"
    : pathname.startsWith("/shop") ? "shop"
    : pathname.startsWith("/product") ? "product"
    : pathname.startsWith("/cart") ? "cart"
    : "other";
  return next(`call-${page}`, CALLS[page]);
}
