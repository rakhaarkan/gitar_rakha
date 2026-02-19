// === STEP 1 DATA (sementara kita gabung dulu) ===
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const STRINGS = [
  { string: 1, note: "E", index: 4 },
  { string: 2, note: "B", index: 11 },
  { string: 3, note: "G", index: 7 },
  { string: 4, note: "D", index: 2 },
  { string: 5, note: "A", index: 9 },
  { string: 6, note: "E", index: 4 }
  
];

const CHORD_PATTERNS = {

  // Triads
  maj:   { name: "Major", symbol: "", intervals: [0, 4, 7] },
  min:   { name: "Minor", symbol: "m", intervals: [0, 3, 7] },
  dim:   { name: "Diminished", symbol: "dim", intervals: [0, 3, 6] },
  aug:   { name: "Augmented", symbol: "aug", intervals: [0, 4, 8] },
  sus2:  { name: "Sus2", symbol: "sus2", intervals: [0, 2, 7] },
  sus4:  { name: "Sus4", symbol: "sus4", intervals: [0, 5, 7] },

  // 7th
  dom7:  { name: "Dominant 7", symbol: "7", intervals: [0, 4, 7, 10] },
  maj7:  { name: "Major 7", symbol: "Maj7", intervals: [0, 4, 7, 11] },
  min7:  { name: "Minor 7", symbol: "m7", intervals: [0, 3, 7, 10] },
  minMaj7:{ name: "Minor Major 7", symbol: "mMaj7", intervals: [0, 3, 7, 11] },
  dim7:  { name: "Diminished 7", symbol: "dim7", intervals: [0, 3, 6, 9] },
  m7b5:  { name: "Half Diminished", symbol: "m7b5", intervals: [0, 3, 6, 10] },

  // Extended
  //dom9:  { name: "Dominant 9", intervals: [0, 4, 7, 10, 14] },
  //maj9:  { name: "Major 9", intervals: [0, 4, 7, 11, 14] },
  //min9:  { name: "Minor 9", intervals: [0, 3, 7, 10, 14] },

  //dom13: { name: "Dominant 13", intervals: [0, 4, 7, 10, 14, 21] }
};


const ROOT_NOTES = [
  { name: "C", index: 0 },
  { name: "C#", index: 1 },
  { name: "D", index: 2 },
  { name: "D#", index: 3 },
  { name: "E", index: 4 },
  { name: "F", index: 5 },
  { name: "F#", index: 6 },
  { name: "G", index: 7 },
  { name: "G#", index: 8 },
  { name: "A", index: 9 },
  { name: "A#", index: 10 },
  { name: "B", index: 11 }
];

function generateChord(rootIndex, patternKey) {
  const pattern = CHORD_PATTERNS[patternKey];
  if (!pattern) return null;

  return pattern.intervals.map(interval =>
    (rootIndex + interval) % 12
  );
}


const MAX_FRET = 15;

// Generate fretboard data
const fretboard = [];

STRINGS.forEach((stringData) => {
  const frets = [];
  for (let fret = 0; fret <= MAX_FRET; fret++) {
    const noteIndex = (stringData.index + fret) % 12;
    frets.push({
      string: stringData.string,
      fret,
      note: NOTES[noteIndex],
      index: noteIndex
    });
  }
  fretboard.push(frets);
});

// === STEP 2: RENDER ===
const fretboardEl = document.getElementById("fretboard");

fretboard.forEach(string => {
  const stringEl = document.createElement("div");
  stringEl.className = "string";

  string.forEach(fretData => {
    const fretEl = document.createElement("div");
    fretEl.className = "fret";
    fretEl.textContent = fretData.note;

    // simpan data (penting untuk step selanjutnya)
    fretEl.dataset.note = fretData.note;
    fretEl.dataset.index = fretData.index;
    fretEl.dataset.string = fretData.string;
    fretEl.dataset.fret = fretData.fret;

    stringEl.appendChild(fretEl);
  });

  fretboardEl.appendChild(stringEl);
});

function clearHighlights() {
  document.querySelectorAll(".fret").forEach(el => {
    el.classList.remove("root", "third", "fifth", "seventh");
  });

  document.querySelectorAll(".white, .black").forEach(el => {
    el.classList.remove("root", "third", "fifth", "seventh");
  });
}



const rootSelect = document.getElementById("rootSelect");
const typeSelect = document.getElementById("typeSelect");

// Root notes
ROOT_NOTES.forEach(root => {
  const opt = document.createElement("option");
  opt.value = root.index;
  opt.textContent = root.name;
  rootSelect.appendChild(opt);
});

// Chord types
Object.entries(CHORD_PATTERNS).forEach(([key, pattern]) => {
  const opt = document.createElement("option");
  opt.value = key;
  opt.textContent = pattern.name;
  typeSelect.appendChild(opt);
});

function highlightGeneratedChord() {
  clearHighlights();

  const rootIndex = parseInt(rootSelect.value);
  const patternKey = typeSelect.value;

  const chordNotes = generateChord(rootIndex, patternKey);
  if (!chordNotes) return;
  // 🎸 Highlight Guitar
  document.querySelectorAll(".fret").forEach(fret => {
    const noteIndex = parseInt(fret.dataset.index);

    chordNotes.forEach((interval, i) => {
      if (noteIndex === interval) {
        const roles = ["root", "third", "fifth", "seventh"];
        fret.classList.add(roles[i]);
      }
    });
  });

  // 🎹 Highlight Piano
  document.querySelectorAll(".white, .black").forEach(key => {
    const noteIndex = parseInt(key.dataset.index);

    chordNotes.forEach((interval, i) => {
      if (noteIndex === interval) {
        const roles = ["root", "third", "fifth", "seventh"];
        key.classList.add(roles[i]);
      }
    });
  });
}


rootSelect.addEventListener("change", highlightGeneratedChord);
typeSelect.addEventListener("change", highlightGeneratedChord);

const CHORD_SHAPES = {
  C_major_open: {
    name: "C Major (Open)",
    rootString: 5,
    frets: [3, 3, 2, 0, 1, 0], 
    // urutan: senar 6 → 1
    movable: false
  }
};

function findPlayableShapes(rootIndex, chordType, capo) {
  return Object.values(CHORD_SHAPES).filter(shape => {
    if (!shapeMatchesChord(shape, rootIndex, chordType)) return false;

    if (!shape.movable && capo > 0) return false;

    return true;
  });
}

function highlightShape(shapeData, capo) {
  clearHighlights();

  const { shape, position } = shapeData;

  shape.frets.forEach((fret, i) => {
    if (fret === null) return;

    const string = 6 - i;
    const finalFret = fret + position + capo;

    const el = document.querySelector(
      `.fret[data-string="${string}"][data-fret="${finalFret}"]`
    );

    if (el) el.classList.add("shape");
  });
}


const SHAPES = [
  {
    name: "C-shape",
    chordTypes: ["maj", "maj7", "min"],
    baseRoot: 0, // C
    rootString: 5,
    frets: [null, 3, 2, 0, 1, 0],
    movable: false,
    priority: 1
  },
  {
    name: "A-shape",
    chordTypes: ["maj", "min", "7", "maj7", "min7"],
    baseRoot: 9, // A
    rootString: 5,
    frets: [null, 0, 2, 2, 2, 0],
    movable: true,
    priority: 2
  },
  {
    name: "E-shape",
    chordTypes: ["maj", "min", "7", "maj7", "min7"],
    baseRoot: 4, // E
    rootString: 6,
    frets: [0, 2, 2, 1, 0, 0],
    movable: true,
    priority: 2
  },
  {
    name: "D-shape",
    chordTypes: ["maj", "min", "maj7"],
    baseRoot: 2, // D
    rootString: 4,
    frets: [null, null, 0, 2, 3, 2],
    movable: true,
    priority: 3
  }
];

function calculateShapePosition(shape, targetRoot, capo) {
  return (targetRoot - shape.baseRoot - capo + 12) % 12;
}

function scoreShape(shape, position) {
  let score = 100;

  // 🎯 KASUS KHUSUS: fret 0
  if (position === 0) {
    score += 30; // open / zero fret = SUPER BONUS
  } else {
    score -= position * 5;
  }

  // Preferensi shape (E & A lebih umum)
  score -= shape.priority * 5;

  // Open shape (C, D) tetap dapat bonus
  if (!shape.movable) score += 10;

  return score;
}


function findBestShape(rootIndex, chordType, capo) {
  const candidates = [];

  SHAPES.forEach(shape => {
    if (!shape.chordTypes.includes(chordType)) return;

    const position = calculateShapePosition(shape, rootIndex, capo);
    if (position > 7) return;

    candidates.push({
      shape,
      position,
      score: scoreShape(shape, position)
    });
  });

  return candidates.sort((a, b) => b.score - a.score)[0];
}

function updateChordView() {
  const root = parseInt(rootSelect.value);
  const type = typeSelect.value;
  const capo = parseInt(document.getElementById("capoInput").value);
  const auto = document.getElementById("autoShape").checked;

  highlightGeneratedChord();

  if (auto) {
    const bestShape = findBestShape(root, type, capo);
    if (bestShape) {
      highlightShape(bestShape, capo);
      console.log("Auto shape:", bestShape.shape.name, "posisi:", bestShape.position);
    }
  }
}

rootSelect.addEventListener("change", updateChordView);
typeSelect.addEventListener("change", updateChordView);
document.getElementById("capoInput").addEventListener("input", updateChordView);
document.getElementById("autoShape").addEventListener("change", updateChordView);

const STRING_AUDIO = {
  6: { file: "audio/E2.wav", midi: 40 },
  5: { file: "audio/A2.wav", midi: 45 },
  4: { file: "audio/D3.wav", midi: 50 },
  3: { file: "audio/G3.wav", midi: 55 },
  2: { file: "audio/B3.wav", midi: 59 },
  1: { file: "audio/E4.wav", midi: 64 }
};

function midiToFrequency(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

const audioBuffers = {};

async function loadSamples() {
  for (const string in STRING_AUDIO) {
    const res = await fetch(STRING_AUDIO[string].file);
    const arrayBuffer = await res.arrayBuffer();
    audioBuffers[string] = await audioCtx.decodeAudioData(arrayBuffer);
  }
}

loadSamples();

function playNote(string, fret, capo = 0) {
  if (!audioBuffers[string]) return;

  const source = audioCtx.createBufferSource();
  source.buffer = audioBuffers[string];

  const baseMidi = STRING_AUDIO[string].midi;
  const targetMidi = baseMidi + fret + capo;

  source.playbackRate.value = Math.pow(2, (targetMidi - baseMidi) / 12);

  source.connect(audioCtx.destination);
  source.start();
}

document.querySelectorAll(".fret").forEach(fretEl => {
    fretEl.addEventListener("click", () => {
        const string = parseInt(fretEl.dataset.string);
        const fret = parseInt(fretEl.dataset.fret);
        const capo = parseInt(document.getElementById("capoInput")?.value || 0);
        
        const baseMidi = STRING_AUDIO[string].midi;
        const clickedMidi = baseMidi + fret + capo;
        
        triggerNoteByMidi(clickedMidi);
        // Highlight all frets with the same MIDI note
        
        playNote(string, fret, capo);
    });
});

const PIANO_START = 40; // E2 (gitar lowest)
const PIANO_END = 79;   // E6

const pianoEl = document.getElementById("piano");

function isBlackKey(midi) {
  const noteIndex = midi % 12;
  return [1,3,6,8,10].includes(noteIndex);
}

let whiteCount = 0;

for (let midi = PIANO_START; midi <= PIANO_END; midi++) {

  if (!isBlackKey(midi)) {

    const key = document.createElement("div");
    key.classList.add("white");
    key.dataset.midi = midi;
    key.dataset.index = midi % 12;

    key.addEventListener("click", () => {
      triggerNoteByMidi(midi);
    });

    pianoEl.appendChild(key);
    whiteCount++;

  } else {

    const key = document.createElement("div");
    key.classList.add("black");
    key.dataset.midi = midi;
    key.dataset.index = midi % 12;

    key.style.left = (whiteCount * 3.93 - 1.3) + "vw";

    key.addEventListener("click", () => {
      triggerNoteByMidi(midi);
    });

    pianoEl.appendChild(key);
  }
}


function triggerNoteByMidi(midi) {

  const capo = parseInt(document.getElementById("capoInput")?.value || 0);

  // 🎹 Highlight Piano NOTE (active only)
  document.querySelectorAll(".white, .black").forEach(k => {
      k.classList.toggle("active", parseInt(k.dataset.midi) === midi);
  });

  // 🎸 Highlight Gitar
  document.querySelectorAll(".fret").forEach(el => {
      const string = parseInt(el.dataset.string);
      const fret = parseInt(el.dataset.fret);

      const baseMidi = STRING_AUDIO[string].midi;
      const elMidi = baseMidi + fret + capo;

      el.classList.toggle("root", elMidi === midi);
  });

  // 🔊 Play sound
  playMidi(midi);
}

function playMidi(targetMidi) {

  let closestString = 6;
  let smallestDiff = Infinity;

  for (const string in STRING_AUDIO) {
    const baseMidi = STRING_AUDIO[string].midi;
    const diff = Math.abs(targetMidi - baseMidi);

    if (diff < smallestDiff) {
      smallestDiff = diff;
      closestString = string;
    }
  }

  const source = audioCtx.createBufferSource();
  source.buffer = audioBuffers[closestString];

  const baseMidi = STRING_AUDIO[closestString].midi;
  source.playbackRate.value = Math.pow(2, (targetMidi - baseMidi) / 12);

  // 🔥 Tambah Gain Node
  const gainNode = audioCtx.createGain();

  // 🔥 Atur volume di sini (0.0 – 1.0 normal, bisa >1 kalau mau lebih keras)
  gainNode.gain.value = 1; 

  source.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  source.start();
}


const totalFrets = 15; // sesuaikan dengan jumlah fret kamu

function renderFretNumbers() {
  const fretNumbers = document.getElementById("fretNumbers");
  fretNumbers.innerHTML = "";

  // bikin grid sesuai jumlah fret + open string
  fretNumbers.style.display = "grid";
  fretNumbers.style.gridTemplateColumns = `repeat(${totalFrets + 1}, 1fr)`;

  for (let i = 0; i <= totalFrets; i++) {
    const num = document.createElement("div");
    num.className = "fret-number";
    num.textContent = i;
    fretNumbers.appendChild(num);
  }
}

// PASTIKAN ini dipanggil
renderFretNumbers();

function getCurrentChordMidis() {
  const rootIndex = parseInt(rootSelect.value);
  const patternKey = typeSelect.value;

  const chordIntervals = generateChord(rootIndex, patternKey);
  if (!chordIntervals) return [];

  const midis = [];

  document.querySelectorAll(".white, .black").forEach(key => {
    const noteIndex = parseInt(key.dataset.index);
    const midi = parseInt(key.dataset.midi);

    chordIntervals.forEach(interval => {
      if (noteIndex === interval % 12) {
        midis.push(midi);
      }
    });
  });

  // urutkan dari rendah ke tinggi
  midis.sort((a, b) => a - b);

  return midis;
}

function playArpeggio(midis) {
  const delay = 400; // ms antar nada

  midis.forEach((midi, i) => {
    setTimeout(() => {
      triggerNoteByMidi(midi);
    }, i * delay);
  });
}

document.getElementById("playChordBtn")
  .addEventListener("click", () => {

    const midis = getCurrentChordMidis();
    if (midis.length === 0) return;

    playArpeggio(midis);
});

function playSlidingPattern(midis) {
  const delay = 150; // jarak antar nada
  let sequence = [];

  // buat pola 3 nada geser
  for (let i = 0; i < midis.length - 2; i++) {
    sequence.push(midis[i]);
    sequence.push(midis[i + 1]);
    sequence.push(midis[i + 2]);
  }

  // mainkan berurutan
  sequence.forEach((midi, index) => {
    setTimeout(() => {
      triggerNoteByMidi(midi);
    }, index * delay);
  });
}

document.getElementById("playPatternBtn")
  .addEventListener("click", () => {

    const midis = getCurrentChordMidis();
    if (midis.length < 3) return;

    playSlidingPattern(midis);
});

function updateChordDisplay() {
  const rootIndex = parseInt(rootSelect.value);
  const patternKey = typeSelect.value;

  if (!CHORD_PATTERNS[patternKey]) return;

  const rootName = NOTES[rootIndex];
  const symbol = CHORD_PATTERNS[patternKey].symbol;

  const display = document.getElementById("chordDisplay");
  display.textContent = `Chord : ${rootName}${symbol}`;
}

rootSelect.addEventListener("change", () => {
  highlightGeneratedChord();
  updateChordDisplay();
});

typeSelect.addEventListener("change", () => {
  highlightGeneratedChord();
  updateChordDisplay();
});

updateChordDisplay();

function playGuitarChord() {

  const midis = getCurrentChordMidis();
  if (midis.length === 0) return;

  const limited = midis.slice(0, 6);

  // 🔥 KALIBRASI MANUAL DI SINI
  const STRUM_DELAYS = [
    0,    // nada 1
    75,   // nada 2
    150,  // nada 3
    210,  // nada 4
    280,  // nada 5
    360   // nada 6
  ];

  limited.forEach((midi, index) => {

    const delay = STRUM_DELAYS[index] ?? 0;

    setTimeout(() => {
      playMidi(midi);
    }, delay);

  });
}

document.getElementById("playGuitar")
  .addEventListener("click", playGuitarChord);
