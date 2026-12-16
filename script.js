// Personalize these three lines before publishing.
const voucher = {
  title: "Ein gemeinsamer Escape-Room-Besuch",
  message: "Wir laden euch zu einem gemeinsamen Abenteuer ein. Rätsel lösen, zusammen lachen und hoffentlich rechtzeitig entkommen – wir freuen uns auf die Zeit mit euch!",
  from: "In Liebe, Tim und Simon"
};

const puzzles = [
  {
    category: "Funknachricht",
    title: "Das Signal im Rauschen",
    prompt: "Ein altes Funkgerät hat diese Zeichen aufgefangen. Entschlüsselt die Nachricht. Die Referenz hilft euch dabei.",
    display: "morse",
    morse: "-.-. / --- / -.. / .",
    answer: "CODE",
    hints: [
      "Punkte und Striche stehen für Buchstaben. Das ist der Morsecode.",
      "Die Schrägstriche trennen die Buchstaben. Sucht jede Zeichenfolge in der Referenz.",
      "Die vier Buchstaben sind C, O, D und E."
    ],
    success: "Signal entschlüsselt. Der erste Hinweis ist gesichert."
  },
  {
    category: "Logik",
    title: "Die drei Umschläge",
    prompt: "Der Schlüssel liegt in genau einem Umschlag. Genau eine der drei Aussagen ist wahr. Wo liegt der Schlüssel?",
    display: "logic",
    statements: [
      ["MOND", "Der Schlüssel liegt im Mond-Umschlag."],
      ["SCHLÜSSEL", "Der Schlüssel liegt nicht im Schlüssel-Umschlag."],
      ["STERN", "Der Schlüssel liegt nicht im Mond-Umschlag."]
    ],
    answer: "SCHLUESSEL",
    hints: [
      "Prüft die drei möglichen Orte nacheinander: Mond, Schlüssel und Stern.",
      "Für jeden Ort zählt, wie viele Aussagen dann wahr wären.",
      "Beim richtigen Umschlag muss genau eine Aussage wahr sein."
    ],
    success: "Richtig kombiniert. Ihr habt den Schlüssel gefunden."
  },
  {
    category: "Ziffernrätsel",
    title: "Die Zahl auf dem Schlüssel",
    prompt: "Gesucht ist eine Zahl mit genau zwei Ziffern. Beide Hinweise treffen zu:",
    display: "number",
    clues: [
      "Die Summe der beiden Ziffern ist 9.",
      "Die Zehnerziffer ist doppelt so groß wie die Einerziffer."
    ],
    answer: "63",
    hints: [
      "Nennt die Einerziffer x. Dann ist die Zehnerziffer 2x.",
      "Die Ziffernsumme lautet also x + 2x = 9.",
      "Die Einerziffer ist 3 und die Zehnerziffer 6."
    ],
    success: "Zahl gefunden. Das Schloss gibt den Weg frei."
  },
  {
    category: "Koordinatencode",
    title: "Die letzte Tür",
    prompt: "Jedes Zahlenpaar gibt zuerst die Zeile, dann die Spalte an. Lest die Buchstaben der Reihe nach. I und J teilen sich ein Feld.",
    display: "polybius",
    coordinates: "55 · 45 · 43 · 11 · 32 · 32 · 15 · 33",
    answer: "ZUSAMMEN",
    hints: [
      "Sucht für jedes Zahlenpaar das Feld an der entsprechenden Zeile und Spalte.",
      "Das erste Paar 55 ergibt Z. Das nächste Paar ist 45.",
      "Die acht Buchstaben ergeben das Wort, das die ganze Reise beschreibt."
    ],
    success: "Ihr habt die letzte Tür geöffnet."
  }
];

const intro = document.querySelector("#intro");
const mission = document.querySelector("#mission");
const countdown = document.querySelector("#countdown");
const countdownNumber = document.querySelector("#countdown-number");
const reveal = document.querySelector("#reveal");
const confettiLayer = document.querySelector("#confetti-layer");
const portalMask = document.querySelector("#portal-mask");
const startButton = document.querySelector("#start-button");
const answerForm = document.querySelector("#answer-form");
const answerInput = document.querySelector("#answer-input");
const feedback = document.querySelector("#feedback");
const hintButton = document.querySelector("#hint-button");
const hintText = document.querySelector("#hint-text");
const restartButton = document.querySelector("#restart-button");
let currentPuzzle = 0;
let hintsShown = 0;
let countdownTimer;
let confettiTimer;
let doorTimer;

function scrollToPageTop(reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
}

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

  if (puzzle.display === "morse") {
    const code = document.createElement("p");
    code.className = "cipher-word";
    code.setAttribute("aria-label", `Morsecode: ${puzzle.morse}`);
    code.textContent = puzzle.morse;
    content.append(code);

    const referenceLabel = document.createElement("p");
    referenceLabel.className = "reference-label";
    referenceLabel.textContent = "Morse-Referenz";
    content.append(referenceLabel);

    const reference = document.createElement("div");
    reference.className = "morse-reference";
    const morseAlphabet = [
      ["A", ".-"], ["B", "-..."], ["C", "-.-."], ["D", "-.."], ["E", "."],
      ["F", "..-."], ["G", "--."], ["H", "...."], ["I", ".."], ["J", ".---"],
      ["K", "-.-"], ["L", ".-.."], ["M", "--"], ["N", "-."], ["O", "---"],
      ["P", ".--."], ["Q", "--.-"], ["R", ".-."], ["S", "..."], ["T", "-"],
      ["U", "..-"], ["V", "...-"], ["W", ".--"], ["X", "-..-"], ["Y", "-.--"],
      ["Z", "--.."]
    ];
    for (const [letter, signal] of morseAlphabet) {
      const entry = document.createElement("span");
      entry.className = "morse-entry";
      const letterLabel = document.createElement("strong");
      letterLabel.textContent = letter;
      const signalLabel = document.createElement("code");
      signalLabel.textContent = signal;
      entry.append(letterLabel, signalLabel);
      reference.append(entry);
    }
    content.append(reference);
  } else if (puzzle.display === "logic" || puzzle.display === "number") {
    const list = document.createElement("ul");
    list.className = "clue-list";
    const clues = puzzle.display === "logic" ? puzzle.statements : puzzle.clues;
    for (const clue of clues) {
      const item = document.createElement("li");
      if (puzzle.display === "logic") {
        const label = document.createElement("strong");
        label.textContent = clue[0];
        const statement = document.createElement("span");
        statement.textContent = clue[1];
        item.append(label, statement);
      } else {
        item.textContent = clue;
      }
      list.append(item);
    }
    content.append(list);
  } else if (puzzle.display === "polybius") {
    const code = document.createElement("p");
    code.className = "coordinate-code";
    code.setAttribute("aria-label", `Koordinaten: ${puzzle.coordinates}`);
    code.textContent = puzzle.coordinates;
    content.append(code);

    const table = document.createElement("table");
    table.className = "polybius-table";
    table.setAttribute("aria-label", "Buchstabenquadrat mit Zeilen und Spalten von 1 bis 5");
    const rows = [
      ["", "1", "2", "3", "4", "5"],
      ["1", "A", "B", "C", "D", "E"],
      ["2", "F", "G", "H", "I/J", "K"],
      ["3", "L", "M", "N", "O", "P"],
      ["4", "Q", "R", "S", "T", "U"],
      ["5", "V", "W", "X", "Y", "Z"]
    ];
    for (const row of rows) {
      const tableRow = document.createElement("tr");
      for (const [index, value] of row.entries()) {
        const cell = document.createElement(index === 0 || row === rows[0] ? "th" : "td");
        cell.textContent = value;
        tableRow.append(cell);
      }
      table.append(tableRow);
    }
    content.append(table);
  }

  answerInput.value = "";
  answerInput.setAttribute("aria-label", `Lösung für Station ${currentPuzzle + 1}`);
  feedback.textContent = "";
  feedback.classList.remove("is-error");
  hintsShown = 0;
  hintText.textContent = "";
  hintText.classList.add("hidden");
  hintButton.disabled = puzzle.hints.length === 0;
  hintButton.innerHTML = '<span aria-hidden="true">✳</span> Einen Hinweis ansehen';
}

function launchConfetti() {
  const colors = ["#e5a56c", "#a9c5a5", "#f3efe5", "#87a8b8", "#d89185"];
  for (let index = 0; index < 80; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 260)}px`);
    piece.style.setProperty("--spin", `${360 + Math.random() * 720}deg`);
    piece.style.setProperty("--duration", `${2.8 + Math.random() * 1.5}s`);
    piece.style.setProperty("--delay", `${Math.random() * 0.55}s`);
    piece.style.setProperty("--confetti-color", colors[Math.floor(Math.random() * colors.length)]);
    if (Math.random() > 0.5) {
      piece.classList.add("confetti-piece-round");
    }
    confettiLayer.append(piece);
  }
  confettiTimer = window.setTimeout(() => confettiLayer.replaceChildren(), 5000);
}

function showVoucher() {
  countdown.classList.add("hidden");
  reveal.classList.remove("hidden");
  document.querySelector("#voucher-title").textContent = voucher.title;
  document.querySelector("#voucher-message").textContent = voucher.message;
  document.querySelector("#voucher-from").textContent = voucher.from;
  document.querySelector("#print-button").focus({ preventScroll: true });
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    launchConfetti();
  }
}

function startRevealCountdown() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let remaining = 3;
  mission.classList.add("hidden");
  countdown.classList.remove("hidden");
  scrollToPageTop(reducedMotion);
  countdown.focus({ preventScroll: true });

  const tick = () => {
    if (remaining === 0) {
      showVoucher();
      return;
    }
    countdownNumber.textContent = String(remaining);
    if (!reducedMotion) {
      countdownNumber.classList.remove("countdown-pop");
      void countdownNumber.offsetWidth;
      countdownNumber.classList.add("countdown-pop");
    }
    remaining -= 1;
    countdownTimer = window.setTimeout(tick, 1000);
  };
  tick();
}

function startMission() {
  window.clearTimeout(doorTimer);
  window.clearTimeout(countdownTimer);
  window.clearTimeout(confettiTimer);
  document.body.classList.remove("door-opening");
  document.documentElement.classList.remove("door-opening");
  portalMask.style.removeProperty("--portal-left");
  portalMask.style.removeProperty("--portal-top");
  portalMask.style.removeProperty("--portal-radius-x");
  portalMask.style.removeProperty("--portal-radius-y");
  mission.classList.remove("door-entered");
  confettiLayer.replaceChildren();
  intro.classList.add("hidden");
  countdown.classList.add("hidden");
  reveal.classList.add("hidden");
  mission.classList.remove("hidden");
  currentPuzzle = 0;
  renderPuzzle();
}

function finishDoorOpening() {
  document.body.classList.remove("door-opening");
  document.documentElement.classList.remove("door-opening");
  portalMask.style.removeProperty("--portal-left");
  portalMask.style.removeProperty("--portal-top");
  portalMask.style.removeProperty("--portal-radius-x");
  portalMask.style.removeProperty("--portal-radius-y");
  intro.classList.add("hidden");
  mission.classList.add("door-entered");
}

function openDoor() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    startMission();
    return;
  }

  startButton.disabled = true;
  currentPuzzle = 0;
  renderPuzzle();
  mission.classList.remove("hidden");
  const doorBounds = document.querySelector(".door-scene").getBoundingClientRect();
  portalMask.style.setProperty("--portal-left", `${doorBounds.left + doorBounds.width / 2}px`);
  portalMask.style.setProperty("--portal-top", `${doorBounds.top + doorBounds.height / 2}px`);
  portalMask.style.setProperty("--portal-radius-x", `${doorBounds.width * 0.39}px`);
  portalMask.style.setProperty("--portal-radius-y", `${doorBounds.height * 0.44}px`);
  document.body.classList.add("door-opening");
  document.documentElement.classList.add("door-opening");
  doorTimer = window.setTimeout(() => {
    finishDoorOpening();
    startButton.disabled = false;
  }, 1750);
}

startButton.addEventListener("click", openDoor);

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
  answerInput.blur();
  if (currentPuzzle === puzzles.length - 1) {
    startRevealCountdown();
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
    scrollToPageTop();
  }, 850);
});

hintButton.addEventListener("click", () => {
  const hints = puzzles[currentPuzzle].hints;
  if (hintsShown >= hints.length) {
    return;
  }
  hintsShown += 1;
  hintText.textContent = hints
    .slice(0, hintsShown)
    .map((hint, index) => `Hinweis ${index + 1}: ${hint}`)
    .join("\n");
  hintText.classList.remove("hidden");
  if (hintsShown === hints.length) {
    hintButton.disabled = true;
    hintButton.textContent = "Alle Hinweise eingeblendet";
  } else {
    hintButton.innerHTML = '<span aria-hidden="true">✳</span> Noch einen Hinweis ansehen';
  }
});

document.querySelector("#print-button").addEventListener("click", () => {
  window.print();
});

restartButton.addEventListener("click", startMission);
