/* ------------------------------------------------------------------
   EVERYTHING SHE READS IS IN THIS FILE.

   Anything that still says TODO stops the site from being published,
   so a placeholder can never reach her by accident.
   ------------------------------------------------------------------ */

export type Look = {
  skin: string;
  hair: string;
  longHair: boolean;
  /** Colour of the beanie, or null for no beanie. */
  hat: string | null;
  scarf: string;
  coat: string;
  trousers: string;
};

export type Memory = {
  title: string;
  text: string;
  /** Put the picture in public/photos and write its file name here. */
  photo?: string;
};

export type OpenWhen = {
  label: string;
  text: string;
  /** Stays sealed until this time on her device. Leave out for no lock. */
  opensAt?: string;
};

export const herName = "TODO her name";
export const myName = "Samuel";

/** The day you see each other again, like "2027-01-03". null hides it. */
export const backTogether: string | null = null;

/* ---------- The two pixel people. Change these to look like you. ---------- */

export const her: Look = {
  skin: "#f0c09a",
  hair: "#4a2c2a",
  longHair: true,
  hat: "#c8383f",
  scarf: "#f4e3bf",
  coat: "#b8506e",
  trousers: "#39406e",
};

export const me: Look = {
  skin: "#e8b48c",
  hair: "#2e2230",
  longHair: false,
  hat: null,
  scarf: "#c8383f",
  coat: "#3c6e71",
  trousers: "#2d2f52",
};

/* ---------- The text box at the bottom of the screen ---------- */

export const intro = [
  `Merry Christmas Eve, ${herName}.`,
  "I can't be there tonight, so I made you somewhere to go.",
  "The tree's still dark, though. Could you get the lights?",
];

export const introAgain = [
  "You came back. I kept the fire going.",
  "Could you get the lights again?",
];

export const afterLights = [
  "There it is.",
  "Five presents, and they're all for you. Open them in any order you like.",
];

export const beforeEnding = [
  "That was the last one.",
  "Wait. Is somebody coming?",
];

export const ending = [
  "Is this seat taken?",
  "I walked all the way here. It was only about sixty pixels, but still.",
  "Whenever you open this page, I'll be right here next to you.",
  // The countdown line goes here if backTogether is set.
  `Merry Christmas, ${herName}. Love, ${myName}.`,
];

/** Little things she can find by tapping around the scene. */
export const secrets = {
  moon: "Same moon over here. I checked.",
  cat: "The cat has decided you're warm enough to stay near.",
  cabin: "The light's on. The door's never locked for you.",
  fire: "It never goes out. Hold your hands up to the screen, I won't tell.",
  snowman: "He's been guarding the presents. He only looked inside one.",
  herAlone: "There's room on that log for one more.",
  together: "Shh. They're having a moment.",
};

/* ---------- Present 1: the letter ---------- */

export const letter = {
  greeting: `${herName},`,
  paragraphs: [
    "It's Christmas Eve and I'm not where I want to be, which is next to you.",
    "I don't fit in a parcel, so I built you this instead. It has a tree that never drops its needles, a fire you don't have to look after, and a cat that has already taken the best spot.",
    "I know tonight might feel quiet. If it does, leave this open for a while. Put the music on, hang something on the tree, make yourself something warm. My family will be talking over each other and I'll be thinking about you.",
    "Save me a seat.",
  ],
  signoff: "Love,",
};

/* ---------- Present 2: memories. Add or remove as many as you want. ---------- */

export const memories: Memory[] = [
  {
    title: "TODO first memory, e.g. The day we met",
    text: "TODO one or two sentences only the two of you would understand.",
    // photo: "first.jpg",
  },
  {
    title: "TODO second memory",
    text: "TODO something small she might not know you remember.",
  },
  {
    title: "TODO third memory",
    text: "TODO the one that always makes you both laugh.",
  },
];

/* ---------- Present 3: "open when" envelopes ---------- */

export const openWhen: OpenWhen[] = [
  {
    label: "Open when it feels too quiet",
    text: "Call me. Really. I don't care if we're in the middle of dinner, I'll go and stand in the hallway. And if I miss it, I'm calling you back the second I see it.",
  },
  {
    label: "Open when you can't sleep",
    text: "Come and sit by the fire for a bit. Count the snowflakes. If you get past a hundred, text me the number and I'll know you were thinking about me too.",
  },
  {
    label: "Open at midnight",
    opensAt: "2026-12-25T00:00",
    text: "It's Christmas. I wanted to be the first one to tell you, so I got here early and waited inside this envelope. Merry Christmas, my favourite person.",
  },
  {
    label: "Open on Christmas morning",
    opensAt: "2026-12-25T07:00",
    text: "Good morning. Stay in bed as long as you want, that's an order. Then have something nice for breakfast and send me a picture of it.",
  },
];

/* ---------- Present 4: coupons for when you're back ---------- */

export const coupons = [
  "One breakfast in bed",
  "One film night, your pick, no complaints from me",
  "One hug with no time limit",
  "One dinner, cooked by me",
  "One whole day where you decide everything",
  "One second Christmas, just us two",
];

/* Present 5 is a box of ornaments. She hangs them on the tree herself. */
