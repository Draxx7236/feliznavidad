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

export type Note = { title: string; text: string };

export const herName = "Ana";
export const myName = "Sam";

/** The day you see each other again, like "2027-01-03". null hides it. */
export const backTogether: string | null = '2027-01-23';

/* ---------- The two pixel people. Change these to look like you. ---------- */

export const her: Look = {
  skin: "#b97237",
  hair: "#180c0b",
  longHair: true,
  hat: "#c8383f",
  scarf: "#f4e3bf",
  coat: "#b8506e",
  trousers: "#39406e",
};

export const me: Look = {
  skin: "#e8b48c",
  hair: "#694e24",
  longHair: false,
  hat: null,
  scarf: "#c8383f",
  coat: "#3c6e71",
  trousers: "#2d2f52",
};

/* ---------- The text box at the bottom of the screen ---------- */

export const intro = [
  `Feliz Nochebuena, ${herName}.`,
  "Esta noche no puedo estar allí, así que te hice un lugar adonde ir.",
  "Pero el árbol sigue a oscuras. ¿Enciendes tú las luces?",
];

export const introAgain = [
  "Volviste. Mantuve el fuego encendido.",
  "¿Enciendes las luces otra vez?",
];

export const afterLights = [
  "Ahí está.",
  "Cinco regalos, y todos son para ti. Ábrelos en el orden que quieras.",
];

export const beforeEnding = [
  "Ese era el último.",
  "Espera. ¿Viene alguien?",
];

export const ending = [
  "¿Está ocupado este asiento?",
  "Vine caminando hasta aquí. Fueron solo unos sesenta píxeles, pero cuenta.",
  "Cada vez que abras esta página, voy a estar aquí a tu lado.",
  // The countdown line goes here if backTogether is set.
  `Feliz Navidad, ${herName}. Con amor, ${myName}.`,
];

export const countdown = (days: number) =>
  days === 1 ? "Falta una noche para que sea de verdad." : `Faltan ${days} noches para que sea de verdad.`;

/** Little things she can find by tapping around the scene. */
export const secrets = {
  moon: "Aquí se ve la misma luna. Ya lo comprobé.",
  cat: "El gato decidió que eres lo bastante calentita para quedarse cerca.",
  cabin: "La luz está encendida. Para ti, la puerta siempre está abierta.",
  fire: "Nunca se apaga. Acerca las manos a la pantalla, no se lo cuento a nadie.",
  snowman: "Ha estado cuidando los regalos. Solo miró dentro de uno.",
  herAlone: "En ese tronco cabe alguien más.",
  together: "Shh. Un poquito de intimidad, por favor.",
};

/* ---------- Present: the letter ---------- */

export const letter = {
  greeting: `${herName}:`,
  paragraphs: [
    "Es Nochebuena y no estoy donde quiero estar, que es a tu lado.",
    "No quepo en un paquete, así que te construí esto. Tiene un árbol al que nunca se le caen las agujas, un fuego que no tienes que cuidar y un gato que ya se quedó con el mejor sitio.",
    "Sé que esta noche puede sentirse muy callada. Si es así, deja esto abierto un rato. Pon la música, cuelga algo en el árbol, prepárate algo calentito. Mi familia estará hablando toda a la vez y yo estaré pensando en ti.",
    "Guárdame un sitio.",
  ],
  signoff: "Con amor,",
};

/* ---------- Present: memories. Add or remove as many as you want. ---------- */

export const memories: Memory[] = [
  {
    title: "La primera vez que nos vimos",
    text: "Tenía muchísimos nervios cuando te vi por primera vez, ¿te acuerdas de cómo temblaba? Pero enseguida me hiciste sentir en casa, en calma.",
    photo: "Memory 1.jpeg",
  },
  {
    title: "Picnic y pintura",
    text: "Toda la tarde me estuviste mirando, incluso cuando no estábamos pintando, y yo no dejaba de pensar: «Soy la persona con más suerte del mundo». Ojalá todos los días que vienen sean así.",
    photo: "Memory 2.jpeg",
  },
  {
    title: "El masaje",
    text: "Aunque dolió, yo volvería a... no, olvídalo, no quiero un masaje así nunca más jaja.",
    photo: "Memory 3.jpeg",
  },
];

/* ---------- Present: little notes ---------- */

export const notes: Note[] = [
  {
    title: "Llámame",
    text: "De verdad. No me importa si estamos en plena cena, me voy al pasillo y hablamos. Y si no alcanzo a contestar, te devuelvo la llamada en cuanto la vea.",
  },
  {
    title: "Junto al fuego",
    text: "Ven a sentarte un rato junto al fuego. Cuenta los copos de nieve. Si pasas de cien, escríbeme el número y sabré que tú también estabas pensando en mí.",
  },
  {
    title: "Feliz Navidad",
    text: "Quería ser la primera persona en decírtelo, así que llegué temprano y te esperé dentro de este sobre. Feliz Navidad, mi persona favorita.",
  },
  {
    title: "Para mañana",
    text: "Buenos días. Quédate en la cama todo lo que quieras, es una orden. Después desayuna algo rico y mándame una foto.",
  },
];

/* ---------- Present: coupons for when you're back ---------- */

export const coupons = [
  "Un desayuno en la cama",
  "Una noche de película, tú eliges y yo no me quejo",
  "Un abrazo sin límite de tiempo",
  "Una cena preparada por mí",
  "Un día entero en el que tú decides todo",
  "Una segunda Navidad, solo tú y yo",
];

/* The last present is a box of ornaments. She hangs them on the tree herself. */

/* ---------- Buttons, headings and labels ---------- */

export const ui = {
  pageTitle: "Feliz Nochebuena",
  pageDescription: "Una cosita para esta noche.",
  lightsButton: "Encender las luces",
  next: "Siguiente",
  close: "Cerrar",
  back: "Volver al fuego",
  tapPresent: "Toca un regalo para abrirlo.",
  stay: "Quédate todo el tiempo que quieras.",
  startOver: "Empezar de nuevo",
  presentsLeft: (n: number) => (n === 1 ? "Queda un regalo." : `Quedan ${n} regalos.`),
  musicOff: "Sin música",
  turnMusicOn: "Poner la música",
  turnMusicOff: (song: string) => `Quitar la música, ahora suena ${song}`,
  decorateHint: "Elige uno y toca el árbol.",
  undo: "Deshacer",
  done: "Listo",
  letterTitle: "Una carta",
  memoriesTitle: "Recuerdos",
  previousMemory: "Anterior",
  nextMemory: "Siguiente",
  count: (i: number, total: number) => `${i} de ${total}`,
  notesTitle: "Unas notitas para ti",
  notesHint: "Léelas cuando quieras.",
  otherNotes: "Ver las otras notas",
  couponsTitle: "Válidos para cuando vuelva",
  couponsHint: "Toca uno para pedirlo. No caducan nunca.",
  claimed: "Pedido",
  // Read aloud by screen readers.
  present: (n: number, opened: boolean) => `Regalo ${n}${opened ? ", ya abierto" : ""}`,
  hangOnTree: (ornament: string) => `Colgar en el árbol: ${ornament}`,
  lightTree: "Encender las luces del árbol",
  spots: {
    moon: "La luna",
    cabin: "La cabaña",
    snowman: "El muñeco de nieve",
    people: "El tronco junto al fuego",
    fire: "La fogata",
    cat: "El gato",
  } as Record<string, string>,
};
