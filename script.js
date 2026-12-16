// Personalize these three lines before publishing.
const voucher = {
  title: "Ein gemeinsamer Escape-Room-Besuch",
  message: "Wir laden euch zu einem gemeinsamen Abenteuer ein. Rätsel lösen, zusammen lachen und hoffentlich rechtzeitig entkommen – wir freuen uns auf die Zeit mit euch!",
  from: "In Liebe, von uns beiden"
};

const puzzles = [
  {
    category: "Wortsalat",
    title: "Ein gutes Team",
    prompt: "Für diese Mission braucht ihr die wichtigste Zutat. Bringt die Buchstaben in die richtige Reihenfolge.",
    display: "letters",
    letters: "M A E T",
    answer: "TEAM",
    hint: "Es ist das, was ihr als Familie seid, wenn ihr zusammenarbeitet.",
    success: "Genau: Zusammen seid ihr ein starkes Team."
  },
  {
    category: "Geheimschrift",
    title: "Eine verschobene Nachricht",
    prompt: "Jeder Buchstabe wurde im Alphabet um einen Platz nach vorne geschoben. Geht einen Platz zurück, um die Nachricht zu lesen.",
    display: "cipher",
    cipher: "XJS",
    answer: "WIR",
    hint: "X wird zu W. Was wird aus J und S, wenn ihr jeweils einen Buchstaben zurückgeht?",
    success: "Richtig! Die Mission ist für euch alle gemeinsam."
  },
  {
    category: "Zahlenfolge",
    title: "Der nächste Schritt",
    prompt: "Der Zahlencode folgt einer Regel. Findet die nächste Zahl und gebt sie ein.",
    display: "sequence",
    sequence: ["3", "6", "12", "24", "?"],
    answer: "48",
    hint: "Schaut, was mit jeder Zahl passiert, wenn ihr zur nächsten weitergeht.",
    success: "Code bestätigt. Ihr habt den Rhythmus erkannt."
  },
  {
    category: "Der letzte Hinweis",
    title: "Was zählt am meisten?",
    prompt: "Ordnet die Buchstaben. Gesucht ist das Wort, das all eure bisherigen Lösungen verbindet.",
    display: "letters",
    letters: "M A I E G S M E N",
    answer: "GEMEINSAM",
    hint: "Die Lösung beschreibt, wie ihr die Rätsel gerade löst – und was diesen Gutschein besonders macht.",
    success: "Ihr habt alle Hinweise verbunden. Die Überraschung wartet!"
  }
];

const intro = document.querySelector("#intro");
const mission = document.querySelector("#mission");
const reveal = document.querySelector("#reveal");
const startButton = document.querySelector("#start-button");
const answerForm = document.querySelector("#answer-form");
const answerInput = document.querySelector("#answer-input");
const feedback = document.querySelector("#feedback");
const hintButton = document.querySelector("#hint-button");
const hintText = document.querySelector("#hint-text");
const restartButton = document.querySelector("#restart-button");
let currentPuzzle = 0;

function normalizeAnswer(value) {
  return value
    .trim()
    .toLocaleUpperCase("de-DE")
    .replace(/[Ä]/g, "AE")
    .replace(/[Ö]/g, "OE")
    .replace(/[Ü]/g, "UE")
    .replace(/ß/g, "SS")
    .replace(/[^A-Z0-9]/g, "");
}

function renderPuzzle() {
  const puzzle = puzzles[currentPuzzle];
  document.querySelector("#stage-label").textContent = `Station ${String(currentPuzzle + 1).padStart(2, "0")}`;
  document.querySelector("#puzzle-title").textContent = puzzle.title;
  document.querySelector("#mission-count").textContent = `${String(currentPuzzle + 1).padStart(2, "0")} / ${String(puzzles.length).padStart(2, "0")}`;
  document.querySelector("#progress-fill").style.width = `${((currentPuzzle + 1) / puzzles.length) * 100}%`;
  document.querySelector("#puzzle-category").textContent = puzzle.category;
  document.querySelector("#card-number").textContent = `HINWEIS 0${currentPuzzle + 1}`;
  document.querySelector("#puzzle-prompt").textContent = puzzle.prompt;

  const content = document.querySelector("#puzzle-content");
  content.replaceChildren();

  if (puzzle.display === "letters") {
    const tiles = document.createElement("div");
    tiles.className = "letter-scramble";
    tiles.setAttribute("aria-label", `Buchstaben: ${puzzle.letters}`);
    for (const letter of puzzle.letters.split(" ")) {
      const tile = document.createElement("span");
      tile.className = "letter-tile";
      tile.textContent = letter;
      tiles.append(tile);
    }
    content.append(tiles);
  } else if (puzzle.display === "cipher") {
    const code = document.createElement("span");
    code.className = "cipher-word";
    code.textContent = puzzle.cipher;
    content.append(code);
  } else {
    const sequence = document.createElement("div");
    sequence.className = "sequence";
    sequence.setAttribute("aria-label", `Zahlenfolge: ${puzzle.sequence.join(", ")}`);
    puzzle.sequence.forEach((value, index) => {
      const item = document.createElement("span");
      item.textContent = value;
      if (value === "?") {
        item.className = "sequence-gap";
      }
      sequence.append(item);
      if (index < puzzle.sequence.length - 1) {
        const arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "→";
        sequence.append(arrow);
      }
    });
    content.append(sequence);
  }

  answerInput.value = "";
  answerInput.setAttribute("aria-label", `Lösung für Station ${currentPuzzle + 1}`);
  feedback.textContent = "";
  feedback.classList.remove("is-error");
  hintText.textContent = puzzle.hint;
  hintText.classList.add("hidden");
  hintButton.disabled = false;
  hintButton.innerHTML = '<span aria-hidden="true">✳</span> Einen Hinweis ansehen';
  answerInput.focus();
}

function startMission() {
  intro.classList.add("hidden");
  reveal.classList.add("hidden");
  mission.classList.remove("hidden");
  currentPuzzle = 0;
  renderPuzzle();
}

startButton.addEventListener("click", startMission);

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const puzzle = puzzles[currentPuzzle];

  if (normalizeAnswer(answerInput.value) !== normalizeAnswer(puzzle.answer)) {
    feedback.textContent = "Das ist es noch nicht. Probiert es noch einmal oder seht euch einen Hinweis an.";
    feedback.classList.add("is-error");
    answerInput.focus();
    return;
  }

  feedback.classList.remove("is-error");
  if (currentPuzzle === puzzles.length - 1) {
    mission.classList.add("hidden");
    reveal.classList.remove("hidden");
    document.querySelector("#voucher-title").textContent = voucher.title;
    document.querySelector("#voucher-message").textContent = voucher.message;
    document.querySelector("#voucher-from").textContent = voucher.from;
    document.querySelector("#print-button").focus();
    return;
  }

  feedback.textContent = puzzle.success;
  answerInput.disabled = true;
  answerForm.querySelector("button[type='submit']").disabled = true;
  window.setTimeout(() => {
    currentPuzzle += 1;
    answerInput.disabled = false;
    answerForm.querySelector("button[type='submit']").disabled = false;
    renderPuzzle();
  }, 850);
});

hintButton.addEventListener("click", () => {
  hintText.classList.remove("hidden");
  hintButton.disabled = true;
  hintButton.textContent = "Hinweis eingeblendet";
});

document.querySelector("#print-button").addEventListener("click", () => {
  window.print();
});

restartButton.addEventListener("click", startMission);
