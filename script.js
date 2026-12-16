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
const downloadButton = document.querySelector("#download-button");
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

const winAnsiSpecialCharacters = new Map([
  ["€", 0x80], ["‚", 0x82], ["ƒ", 0x83], ["„", 0x84], ["…", 0x85], ["†", 0x86],
  ["‡", 0x87], ["ˆ", 0x88], ["‰", 0x89], ["Š", 0x8a], ["‹", 0x8b], ["Œ", 0x8c],
  ["Ž", 0x8e], ["‘", 0x91], ["’", 0x92], ["“", 0x93], ["”", 0x94], ["•", 0x95],
  ["–", 0x96], ["—", 0x97], ["˜", 0x98], ["™", 0x99], ["š", 0x9a], ["›", 0x9b],
  ["œ", 0x9c], ["ž", 0x9e], ["Ÿ", 0x9f]
]);

function encodePdfLiteral(text) {
  return Array.from(text, (character) => {
    const codePoint = character.codePointAt(0);
    const byte = codePoint <= 0xff ? codePoint : winAnsiSpecialCharacters.get(character);
    if (byte === undefined) {
      throw new RangeError(`PDF export does not support the character "${character}".`);
    }

    const encodedCharacter = String.fromCharCode(byte);
    return byte === 0x28 || byte === 0x29 || byte === 0x5c
      ? `\\${encodedCharacter}`
      : encodedCharacter;
  }).join("");
}

function wrapPdfText(text, maxCharacters) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && candidate.length > maxCharacters) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines;
}

function pdfText(text, x, y, size, font, color) {
  const fill = color.map((channel) => channel.toFixed(3)).join(" ");
  return `${fill} rg BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${encodePdfLiteral(text)}) Tj ET\n`;
}

function pdfCircle(x, y, radius, color) {
  const control = radius * 0.55228475;
  const fill = color.map((channel) => channel.toFixed(3)).join(" ");
  return `${fill} rg ${x + radius} ${y} m ${x + radius} ${y + control} ${x + control} ${y + radius} ${x} ${y + radius} c ${x - control} ${y + radius} ${x - radius} ${y + control} ${x - radius} ${y} c ${x - radius} ${y - control} ${x - control} ${y - radius} ${x} ${y - radius} c ${x + control} ${y - radius} ${x + radius} ${y - control} ${x + radius} ${y} c f\n`;
}

function createVoucherPdf() {
  const title = document.querySelector("#voucher-title").textContent.trim();
  const message = document.querySelector("#voucher-message").textContent.trim();
  const sender = document.querySelector("#voucher-from").textContent.trim();
  const titleLines = wrapPdfText(title, 25);
  const messageLines = wrapPdfText(message, 58);
  const ink = [0.106, 0.157, 0.196];
  const muted = [0.349, 0.388, 0.420];
  const accent = [0.725, 0.435, 0.239];
  const gold = [0.898, 0.647, 0.424];
  const paper = [0.953, 0.937, 0.898];
  const page = [0.976, 0.969, 0.949];
  const titleStartY = 456;
  const titleLineHeight = titleLines.length > 2 ? 27 : 30;
  const messageStartY = titleStartY - titleLines.length * titleLineHeight - 7;
  const messageLineHeight = 14;
  const lastMessageY = messageStartY - (messageLines.length - 1) * messageLineHeight;
  const footerLineY = Math.max(344, Math.min(356, lastMessageY - 24));
  let content = [
    `${page.map((channel) => channel.toFixed(3)).join(" ")} rg 0 0 595 842 re f`,
    "0.067 0.102 0.141 rg 40 243 515 392 re f",
    "0.725 0.435 0.239 RG 1.2 w 40 243 515 392 re S",
    "0.953 0.937 0.898 rg 61 319 473 200 re f",
    "0.102 0.149 0.192 rg 49 531 497 95 re f",
    "0.067 0.102 0.141 rg 49 251 497 56 re f",
    "0.835 0.788 0.722 RG 0.55 w 54 248 487 382 re S",
    "0.898 0.647 0.424 RG 0.8 w 68 542 m 527 542 l S",
    pdfText("DAS GEHEIMNIS HINTER DER TÜR", 48, 770, 8, "F2", muted),
    pdfText("GEHEIMAKTE NR. 01", 449, 770, 8, "F5", accent),
    "0.835 0.788 0.722 RG 0.7 w 48 757 m 547 757 l S",
    pdfText("FAMILIEN-ARCHIV", 68, 600, 9, "F2", gold),
    pdfText("AKTE 01", 485, 600, 8, "F5", paper),
    pdfText("GUTSCHEIN", 68, 567, 24, "F4", paper),
    pdfText("FÜR GEMEINSAME ZEIT", 70, 548, 8, "F1", gold),
    pdfText("Für Agentin Anja & Agent Klaus", 78, 493, 10, "F2", accent),
    pdfText("Termin & Ort", 430, 282, 8, "F2", gold),
    pdfText("bestimmen wir zusammen", 430, 269, 8, "F1", paper),
    pdfCircle(40, 419, 11, page),
    pdfCircle(555, 419, 11, page),
    "0.855 0.792 0.690 RG 1.1 w 430 350 m 430 424 l 430 451 450 472 474 472 c 498 472 518 451 518 424 c 518 350 l S",
    "0.855 0.792 0.690 RG 0.75 w 442 350 m 442 420 l 442 440 456 459 474 459 c 492 459 506 440 506 420 c 506 350 l S",
    pdfCircle(499, 390, 3, accent)
  ].join("\n");

  titleLines.forEach((line, index) => {
    content += pdfText(line, 78, titleStartY - index * titleLineHeight, titleLineHeight - 4, "F4", ink);
  });
  messageLines.forEach((line, index) => {
    content += pdfText(line, 78, messageStartY - index * messageLineHeight, 10, "F1", muted);
  });

  content += `0.835 0.788 0.722 RG 0.55 w 78 ${footerLineY} m 517 ${footerLineY} l S\n`;
  content += pdfText(sender, 68, 274, 9, "F1", paper);

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R /F5 8 0 R >> >> /Contents 9 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const crossReferenceOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF\n`;

  return Uint8Array.from(pdf, (character) => character.charCodeAt(0));
}

function downloadVoucherPdf() {
  const pdf = createVoucherPdf();
  const url = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "gutschein-escape-room.pdf";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function showVoucher() {
  countdown.classList.add("hidden");
  reveal.classList.remove("hidden");
  document.querySelector("#voucher-title").textContent = voucher.title;
  document.querySelector("#voucher-message").textContent = voucher.message;
  document.querySelector("#voucher-from").textContent = voucher.from;
  downloadButton.focus({ preventScroll: true });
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

downloadButton.addEventListener("click", downloadVoucherPdf);

restartButton.addEventListener("click", startMission);
