/* A tiny music box. Everything is synthesised in the browser, so there are
   no audio files to load. All four carols are in the public domain. */

type Song = { title: string; bpm: number; beats: number; pickup: number; tune: string; chords: string };

export const SONGS: Song[] = [
  {
    title: "Noche de paz",
    bpm: 84,
    beats: 3,
    pickup: 0,
    tune: `G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3
      A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3
      D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:6`,
    chords: "C C C C G G C C F F C C F F C C G G C C C G C C",
  },
  {
    title: "Oh, árbol de Navidad",
    bpm: 96,
    beats: 3,
    pickup: 0.5,
    tune: `G4:.5 C5:.75 C5:.25 C5:1.5 D5:.5 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1 -:.5
      G4:.5 C5:.75 C5:.25 C5:1.5 D5:.5 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1 -:.5
      G5:.5 G5:.5 E5:.5 A5:1.5 G5:.5 G5:.5 F5:.5 F5:1.5 F5:.5 F5:.5 D5:.5 G5:1.5 F5:.5 F5:.5 E5:.5 E5:1 -:.5
      G4:.5 C5:.75 C5:.25 C5:1.5 D5:.5 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1 -:.5`,
    chords: "C C G C C C G C C G G C C C G C",
  },
  {
    title: "Te deseamos feliz Navidad",
    bpm: 126,
    beats: 3,
    pickup: 1,
    tune: `G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1
      E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:2
      G4:1 C5:1 C5:1 C5:1 B4:2 B4:1 C5:1 B4:1 A4:1 G4:2 D5:1 E5:1 D5:1 C5:1 G5:1 G4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:2`,
    chords: "C F D G E A G C C G F G C G G C",
  },
  {
    title: "Navidad, Navidad",
    bpm: 138,
    beats: 4,
    pickup: 0,
    tune: `E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2
      E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4`,
    chords: "C C C C F C D G C C C C F C G C",
  },
];

const CHORDS: Record<string, string[]> = {
  C: ["C3", "G3", "E4"],
  F: ["F3", "C4", "A3"],
  G: ["G3", "D4", "B3"],
  D: ["D3", "A3", "F#4"],
  E: ["E3", "B3", "G#3"],
  A: ["A3", "E4", "C4"],
};

const STEPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function freq(note: string) {
  const oct = Number(note.slice(-1));
  return 440 * Math.pow(2, (STEPS.indexOf(note.slice(0, -1)) + oct * 12 - 57) / 12);
}

type Note = { at: number; f: number; gain: number; len: number };
function compile(song: Song): { notes: Note[]; length: number } {
  const beat = 60 / song.bpm;
  const notes: Note[] = [];
  let b = 0;
  for (const tok of song.tune.trim().split(/\s+/)) {
    const [n, d] = tok.split(":");
    if (n !== "-") notes.push({ at: b * beat, f: freq(n) * 2, gain: 0.16, len: 1.6 });
    b += Number(d);
  }
  const bars = song.chords.split(" ");
  bars.forEach((c, i) => {
    const start = song.pickup + i * song.beats;
    CHORDS[c].forEach((n, k) => notes.push({ at: (start + (k * song.beats) / (song.beats === 4 ? 4 : 3)) * beat, f: freq(n), gain: k ? 0.05 : 0.085, len: 1.9 }));
  });
  notes.sort((x, y) => x.at - y.at);
  return { notes, length: Math.max(b, song.pickup + bars.length * song.beats) * beat };
}

export class MusicBox {
  private ac: AudioContext | null = null;
  private out!: GainNode;
  private timer = 0;
  private index = 0;
  private queue: Note[] = [];
  private startAt = 0;
  private endAt = 0;
  on = false;

  private onTitle: (title: string) => void;

  constructor(onTitle: (title: string) => void) {
    this.onTitle = onTitle;
  }

  /** Must be called from a tap or click: browsers block sound otherwise. */
  private wake() {
    if (this.ac) {
      void this.ac.resume();
      return;
    }
    const ac = new AudioContext();
    this.ac = ac;
    this.out = ac.createGain();
    this.out.gain.value = 0.9;
    const soft = ac.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 4200;
    const echo = ac.createDelay(1);
    echo.delayTime.value = 0.27;
    const wet = ac.createGain();
    wet.gain.value = 0.24;
    this.out.connect(soft);
    soft.connect(ac.destination);
    soft.connect(echo);
    echo.connect(wet);
    wet.connect(echo);
    wet.connect(ac.destination);
  }

  private pluck(f: number, at: number, gain: number, len: number) {
    const ac = this.ac!;
    for (const [mult, amp, type] of [[1, 1, "triangle"], [3, 0.12, "sine"]] as const) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type;
      o.frequency.value = f * mult;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(gain * amp, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(g);
      g.connect(this.out);
      o.start(at);
      o.stop(at + len + 0.05);
    }
  }

  private load(i: number, delay: number) {
    this.index = i % SONGS.length;
    const song = SONGS[this.index];
    const { notes, length } = compile(song);
    this.queue = notes;
    this.startAt = this.ac!.currentTime + delay;
    this.endAt = this.startAt + length + 2.2;
    this.onTitle(song.title);
  }

  start(delay = 0.1) {
    this.wake();
    if (this.on) return;
    this.on = true;
    this.load(this.index, delay);
    this.timer = window.setInterval(() => {
      const now = this.ac!.currentTime;
      if (this.ac!.state !== "running") return;
      while (this.queue.length && this.startAt + this.queue[0].at < now + 1.2) {
        const n = this.queue.shift()!;
        const at = this.startAt + n.at;
        if (at > now - 0.05) this.pluck(n.f, Math.max(at, now), n.gain, n.len);
      }
      if (now > this.endAt) this.load(this.index + 1, 0.1);
    }, 250);
  }

  stop() {
    this.on = false;
    clearInterval(this.timer);
    this.index++;
    if (this.ac) void this.ac.suspend();
  }

  /** Short sounds for taps. Silent when the music is switched off. */
  chime(kind: "lights" | "open" | "hang" | "arrive") {
    if (!this.on || !this.ac) return;
    const now = this.ac.currentTime;
    const runs = {
      lights: ["C5", "E5", "G5", "C6", "E6", "G6", "C7"],
      open: ["G5", "C6", "E6"],
      hang: ["E6"],
      arrive: ["E5", "G5", "C6", "G5", "C6", "E6"],
    }[kind];
    runs.forEach((n, i) => this.pluck(freq(n), now + 0.02 + i * (kind === "lights" ? 0.3 : 0.11), 0.12, 1.2));
  }

  destroy() {
    clearInterval(this.timer);
    void this.ac?.close();
  }
}
