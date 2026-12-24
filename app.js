// Elf on a Shelf: The Case of the Fading Wishlist Star
// Single page game logic. All state lives in localStorage under one key.

const SAVE_KEY = "elf-on-a-shelf-save-v1";
const XP_CHAPTER = 20;
const XP_REPORT = 10;
const XP_LETTER = 5;

const RANKS = [
  { name: "Elf Spotter", xp: 0 },
  { name: "Junior Scout", xp: 60 },
  { name: "Letter Keeper", xp: 180 },
  { name: "Star Scout", xp: 360 },
  { name: "North Pole Scout", xp: 600 },
  { name: "Santa's Right Hand", xp: 900 }
];

const TYPE_LABELS = {
  REPORT: "Elf Report",
  KINDNESS: "Kindness",
  LETTER: "Letter",
  FUN: "Fun and Silly"
};

const MAP_ICONS = {
  "Santa's Workshop": "🔨",
  "Letter Vault": "✉️",
  "Reindeer Stables": "🦌",
  "Sleigh Dock": "🛷",
  "Star Observatory": "🔭",
  "Candy Cane Kitchen": "🍬",
  "Toy Testing Lab": "🧸",
  "Wrapping Room": "🎁",
  "Nice List Library": "📚",
  "Elf Dormitory": "🛏️",
  "Snow Globe Garden": "🌲",
  "Sleigh Bell Tower": "🔔"
};

let state = loadState();
let letterPlayer = 0;

function defaultState() {
  return {
    setupDone: false,
    elfName: "",
    players: [
      { name: "Player 1", xp: 0, wishes: [], changed: [] },
      { name: "Player 2", xp: 0, wishes: [], changed: [] }
    ],
    completed: {},   // chapterId -> { player: index, note: "", date: "YYYY-MM-DD" }
    reports: [],     // { id, player, type, text, date }
    letterChanges: 0
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const fresh = defaultState();
    return Object.assign(fresh, parsed);
  } catch (e) {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

function prettyDate(iso) {
  const parts = iso.split("-");
  const d = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2]));
  return d.toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function esc(s) {
  return String(s == null ? "" : s)
    .split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;")
    .split('"').join("&quot;");
}

function rankIndex(xp) {
  let idx = 0;
  RANKS.forEach(function (r, i) { if (xp >= r.xp) idx = i; });
  return idx;
}
function rankName(xp) { return RANKS[rankIndex(xp)].name; }
function wishSlots(xp) { return Math.min(7, 3 + rankIndex(xp)); }
function teamXP() { return state.players.reduce(function (s, p) { return s + p.xp; }, 0); }
function completedCount() { return Object.keys(state.completed).length; }
function isUnlocked(ch) { return ch.date <= todayStr(); }

function currentChapter() {
  for (const ch of CHAPTERS) {
    if (isUnlocked(ch) && !state.completed[ch.id]) return ch;
  }
  for (const ch of CHAPTERS) {
    if (!state.completed[ch.id]) return ch; // next locked chapter
  }
  return null;
}

function streak() {
  // Consecutive completed chapters counting back from the most recent unlocked one.
  let n = 0;
  const unlocked = CHAPTERS.filter(isUnlocked);
  for (let i = unlocked.length - 1; i >= 0; i--) {
    if (state.completed[unlocked[i].id]) n++; else break;
  }
  return n;
}

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(function () { t.classList.add("hidden"); }, 3200);
}

function awardXP(playerIdx, amount) {
  const before = rankIndex(state.players[playerIdx].xp);
  state.players[playerIdx].xp += amount;
  const after = rankIndex(state.players[playerIdx].xp);
  if (after > before) {
    toast("🎉 " + state.players[playerIdx].name + " leveled up to " + RANKS[after].name + "! New wish slot unlocked in the Letter.");
  }
}

// ---------- Badges ----------
function badgeList() {
  const reports = state.reports;
  const kindCount = reports.filter(r => r.type === "kind" || r.type === "helpful").length;
  const funnyCount = reports.filter(r => r.type === "funny").length;
  const litLocations = new Set(
    CHAPTERS.filter(ch => state.completed[ch.id]).map(ch => ch.location)
  );
  return [
    { id: "first-report", icon: "📝", name: "First Report Filed", desc: "File your very first Elf Report.", earned: reports.length >= 1 },
    { id: "three-chapters", icon: "📖", name: "Hat Trick of Chapters", desc: "Complete 3 chapters.", earned: completedCount() >= 3 },
    { id: "kindness-5", icon: "💛", name: "Kindness x5", desc: "File 5 kind or helpful reports.", earned: kindCount >= 5 },
    { id: "funny-5", icon: "😂", name: "Funny x5", desc: "File 5 funny reports.", earned: funnyCount >= 5 },
    { id: "letter-5", icon: "✉️", name: "Letter Updater x5", desc: "Make 5 changes to a living letter.", earned: state.letterChanges >= 5 },
    { id: "map-complete", icon: "🗺️", name: "Map Complete", desc: "Light up all 12 North Pole locations.", earned: litLocations.size >= LOCATIONS.length },
    { id: "half-star", icon: "🌟", name: "Half a Star", desc: "Complete half of all 75 chapters.", earned: completedCount() >= 38 },
    { id: "finale", icon: "⭐", name: "The Star Relit", desc: "Complete the final chapter on Christmas Day 2027.", earned: !!state.completed[CHAPTERS.length] }
  ];
}

// ---------- Rendering ----------
function render() {
  document.getElementById("setupScreen").classList.toggle("hidden", state.setupDone);
  document.getElementById("app").classList.toggle("hidden", !state.setupDone);
  if (!state.setupDone) return;
  renderHome();
  renderChapters();
  renderMap();
  renderLetter();
  renderReports();
  renderBadges();
}

function renderHome() {
  const done = completedCount();
  const pct = Math.round((done / CHAPTERS.length) * 100);
  document.getElementById("starFill").style.width = pct + "%";
  document.getElementById("starText").textContent =
    "⭐ Star power: " + pct + "% (" + done + " of " + CHAPTERS.length + " sparks restored)";
  document.getElementById("teamStats").textContent =
    "Team Sparkle XP: " + teamXP() + " · Elf on duty: " + state.elfName;
  document.getElementById("playerCards").innerHTML = state.players.map(function (p) {
    const next = RANKS[rankIndex(p.xp) + 1];
    return '<div class="player-card"><strong>' + esc(p.name) + '</strong><br>' +
      '<span class="rank">' + rankName(p.xp) + '</span><br>' +
      p.xp + " XP" + (next ? ' · Next rank at ' + next.xp + " XP" : " · Top rank!") +
      "<br>Wish slots: " + wishSlots(p.xp) + "</div>";
  }).join("");
  const s = streak();
  document.getElementById("streakText").textContent = s > 0
    ? "🔥 Chapter streak: " + s + " in a row. Keep the sparks coming."
    : "Complete a chapter to start a streak.";

  document.getElementById("setElf").value = state.elfName;
  document.getElementById("setP1").value = state.players[0].name;
  document.getElementById("setP2").value = state.players[1].name;

  const box = document.getElementById("currentChapter");
  const ch = currentChapter();
  if (!ch) {
    box.innerHTML = "<h2>⭐ Mission Complete</h2><p>All 75 chapters are done and the Wishlist Star is at full glow. Same time next year, Scouts.</p>";
  } else if (!isUnlocked(ch)) {
    box.innerHTML = "<h2>⏳ Next Chapter Unlocks Soon</h2>" + chapterCardHTML(ch, false);
  } else {
    box.innerHTML = "<h2>🎄 Your Current Chapter</h2>" + chapterCardHTML(ch, true);
  }
}

function chapterCardHTML(ch, showForm) {
  const doneRec = state.completed[ch.id];
  const unlocked = isUnlocked(ch);
  let html = '<div class="chapter-head"><span class="chapter-num">Chapter ' + ch.id + " of " + CHAPTERS.length + '</span>' +
    '<span class="chip type">' + TYPE_LABELS[ch.type] + "</span></div>" +
    "<h3>" + esc(ch.title) + "</h3>" +
    '<p class="muted">📍 ' + esc(ch.location) + " · Unlocks " + prettyDate(ch.date) + "</p>";
  if (!unlocked) {
    html += '<p><span class="chip locked-chip">🔒 Locked</span></p><p class="muted">This chapter opens on ' + prettyDate(ch.date) + ". No peeking. Elf rules.</p>";
    return html;
  }
  html += "<p>" + esc(ch.story) + "</p><p><strong>Mission:</strong> " + esc(ch.mission) + "</p>";
  if (doneRec) {
    html += '<p><span class="chip">✔ Done</span> Completed by ' + esc(state.players[doneRec.player].name) +
      (doneRec.note ? ' · "' + esc(doneRec.note) + '"' : "") + "</p>";
  } else if (showForm) {
    html += '<form class="complete-form" data-complete="' + ch.id + '">' +
      '<label>Who did this mission? <select name="player">' +
      state.players.map((p, i) => '<option value="' + i + '">' + esc(p.name) + "</option>").join("") +
      '</select></label>' +
      '<label>Quick note (optional) <input name="note" type="text" maxlength="120" placeholder="We did it by..."></label>' +
      '<button class="btn primary" type="submit">Complete Chapter (+' + XP_CHAPTER + " XP)</button></form>";
  }
  return html;
}

function renderChapters() {
  document.getElementById("chapterList").innerHTML = CHAPTERS.map(function (ch) {
    const doneRec = state.completed[ch.id];
    const cls = doneRec ? "done" : (isUnlocked(ch) ? "" : "locked");
    return '<div class="card chapter-card ' + cls + '">' + chapterCardHTML(ch, true) + "</div>";
  }).join("");
}

function renderMap() {
  const lit = new Set(CHAPTERS.filter(ch => state.completed[ch.id]).map(ch => ch.location));
  document.getElementById("mapGrid").innerHTML = LOCATIONS.map(function (loc) {
    const on = lit.has(loc);
    return '<div class="map-cell' + (on ? " lit" : "") + '"><span class="map-icon">' + (MAP_ICONS[loc] || "⭐") +
      "</span>" + esc(loc) + "<br>" + (on ? "✨ Lit up" : "Still dark") + "</div>";
  }).join("");
}

function deedsFor(playerIdx) {
  return state.reports.filter(r => r.player === playerIdx && (r.type === "kind" || r.type === "helpful"));
}

function renderLetter() {
  const p = state.players[letterPlayer];
  document.getElementById("letterP0").textContent = state.players[0].name;
  document.getElementById("letterP1").textContent = state.players[1].name;
  document.getElementById("letterP0").classList.toggle("active", letterPlayer === 0);
  document.getElementById("letterP1").classList.toggle("active", letterPlayer === 1);
  const slots = wishSlots(p.xp);
  document.getElementById("letterMeta").textContent =
    p.name + " · " + rankName(p.xp) + " · Letter updates made by the team: " + state.letterChanges;
  document.getElementById("slotInfo").textContent =
    "(" + p.wishes.length + " of " + slots + " slots used · level up to earn more)";

  const wl = document.getElementById("wishList");
  if (!p.wishes.length) {
    wl.innerHTML = '<p class="muted">No wishes yet. Add the first one below.</p>';
  } else {
    wl.innerHTML = p.wishes.map(function (w, i) {
      return '<div class="wish"><div class="wish-body"><strong>' + (i + 1) + ". " + esc(w.text) + "</strong>" +
        (w.why ? '<div class="wish-why">Why: ' + esc(w.why) + "</div>" : '<div class="wish-why">No "why" yet. The Vault Keeper notices these things.</div>') +
        '</div><div class="wish-actions">' +
        '<button class="btn small" data-move="-1" data-idx="' + i + '" ' + (i === 0 ? "disabled" : "") + '>⬆ Up</button>' +
        '<button class="btn small" data-move="1" data-idx="' + i + '" ' + (i === p.wishes.length - 1 ? "disabled" : "") + '>⬇ Down</button>' +
        '<button class="btn small" data-changed="' + i + '">🔄 Changed my mind</button>' +
        '<button class="btn small danger" data-remove="' + i + '">Remove</button>' +
        "</div></div>";
    }).join("");
  }
  document.querySelector('#wishForm button[type="submit"]').disabled = p.wishes.length >= slots;

  const cl = document.getElementById("changedList");
  cl.innerHTML = p.changed.length
    ? p.changed.map(c => '<div class="changed-item">🔄 ' + esc(c.text) + (c.why ? ' <span class="muted">(was: ' + esc(c.why) + ")</span>" : "") + "</div>").join("")
    : '<p class="muted">Nothing here yet. Outgrown wishes retire here with honors.</p>';

  const deeds = deedsFor(letterPlayer);
  document.getElementById("deedsList").innerHTML = deeds.length
    ? deeds.map(d => '<div class="deed">💛 ' + esc(d.text) + ' <span class="report-meta">(' + prettyDate(d.date) + ")</span></div>").join("")
    : '<p class="muted">No deeds logged yet. File a kind or helpful Elf Report and it will appear here automatically.</p>';
}

function renderReports() {
  const sel = document.getElementById("reportPlayer");
  sel.innerHTML = state.players.map((p, i) => '<option value="' + i + '">' + esc(p.name) + "</option>").join("");
  const log = document.getElementById("reportLog");
  if (!state.reports.length) {
    log.innerHTML = '<p class="muted">No reports yet. The North Pole is listening.</p>';
    return;
  }
  const icons = { kind: "💛", helpful: "🤝", funny: "😂", proud: "🏆" };
  log.innerHTML = state.reports.slice().reverse().map(function (r) {
    return '<div class="report-item">' + (icons[r.type] || "📝") + " <strong>" + esc(state.players[r.player].name) + "</strong> · " +
      esc(r.type) + "<br>" + esc(r.text) +
      '<div class="report-meta">' + prettyDate(r.date) + "</div></div>";
  }).join("");
}

function renderBadges() {
  document.getElementById("badgeGrid").innerHTML = badgeList().map(function (b) {
    return '<div class="badge' + (b.earned ? " earned" : "") + '"><span class="badge-icon">' + b.icon + "</span>" +
      "<strong>" + esc(b.name) + "</strong><p>" + esc(b.desc) + "</p><p>" + (b.earned ? "✔ Earned" : "Not yet") + "</p></div>";
  }).join("");
}

function buildPrintLetter() {
  const p = state.players[letterPlayer];
  const deeds = deedsFor(letterPlayer);
  let html = "<h1>✉️ A Letter to Santa</h1>" +
    "<p>Dear Santa,</p>" +
    "<p>This is my living letter. I have been updating it all year with help from " + esc(state.elfName) + ", my Scout Trainer elf, so it says what I really mean.</p>" +
    "<h2>My Wishlist</h2>";
  html += p.wishes.length
    ? "<ol>" + p.wishes.map(w => "<li><strong>" + esc(w.text) + "</strong>" + (w.why ? " · Why I want it: " + esc(w.why) : "") + "</li>").join("") + "</ol>"
    : "<p>(Still deciding. A scout is honest about that.)</p>";
  html += "<h2>Things I Changed My Mind About</h2>";
  html += p.changed.length
    ? "<ul>" + p.changed.map(c => "<li>" + esc(c.text) + "</li>").join("") + "</ul>"
    : "<p>None yet. I am growing into my list.</p>";
  html += "<h2>Good Things I Did This Year</h2>";
  html += deeds.length
    ? "<ul>" + deeds.map(d => "<li>" + esc(d.text) + "</li>").join("") + "</ul>"
    : "<p>See my Elf Reports, filed at the North Pole all year.</p>";
  html += "<p>Thank you, Santa. Merry Christmas!</p><p>Signed, <strong>" + esc(p.name) + "</strong>, " + rankName(p.xp) + "</p>" +
    "<p>Sparkle XP earned: " + p.xp + " · Chapters completed by the team: " + completedCount() + " of " + CHAPTERS.length + "</p>";
  document.getElementById("printLetter").innerHTML = html;
}

// ---------- Events ----------
document.getElementById("startBtn").addEventListener("click", function () {
  const elf = document.getElementById("setupElf").value.trim();
  const p1 = document.getElementById("setupP1").value.trim();
  const p2 = document.getElementById("setupP2").value.trim();
  state.elfName = elf || "Jingles";
  if (p1) state.players[0].name = p1;
  if (p2) state.players[1].name = p2;
  state.setupDone = true;
  saveState();
  render();
  toast("⭐ Mission started. Chapter 1 is waiting on Home.");
});

document.querySelectorAll(".tab").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
    document.getElementById("view-" + btn.dataset.view).classList.remove("hidden");
    window.scrollTo({ top: 0 });
  });
});

// Chapter completion (event delegation covers Home and Chapters views)
document.addEventListener("submit", function (e) {
  const form = e.target.closest("form[data-complete]");
  if (!form) return;
  e.preventDefault();
  const id = +form.dataset.complete;
  if (state.completed[id]) return;
  const playerIdx = +form.querySelector('[name="player"]').value;
  const note = form.querySelector('[name="note"]').value.trim();
  state.completed[id] = { player: playerIdx, note: note, date: todayStr() };
  awardXP(playerIdx, XP_CHAPTER);
  saveState();
  render();
  toast("⭐ Chapter complete! +" + XP_CHAPTER + " XP for " + state.players[playerIdx].name + ". One more spark restored.");
});

document.getElementById("reportForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const playerIdx = +document.getElementById("reportPlayer").value;
  const type = document.getElementById("reportType").value;
  const text = document.getElementById("reportText").value.trim();
  if (!text) return;
  state.reports.push({ id: Date.now(), player: playerIdx, type: type, text: text, date: todayStr() });
  awardXP(playerIdx, XP_REPORT);
  saveState();
  document.getElementById("reportText").value = "";
  render();
  toast("📝 Report filed at the North Pole. +" + XP_REPORT + " XP.");
});

document.getElementById("wishForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const p = state.players[letterPlayer];
  const text = document.getElementById("wishText").value.trim();
  const why = document.getElementById("wishWhy").value.trim();
  if (!text) return;
  if (p.wishes.length >= wishSlots(p.xp)) {
    toast("All wish slots are full. Level up to earn another slot.");
    return;
  }
  p.wishes.push({ text: text, why: why });
  state.letterChanges++;
  awardXP(letterPlayer, XP_LETTER);
  saveState();
  document.getElementById("wishText").value = "";
  document.getElementById("wishWhy").value = "";
  render();
  toast("✉️ Wish added to the living letter. +" + XP_LETTER + " XP.");
});

document.getElementById("wishList").addEventListener("click", function (e) {
  const p = state.players[letterPlayer];
  const moveBtn = e.target.closest("[data-move]");
  const changedBtn = e.target.closest("[data-changed]");
  const removeBtn = e.target.closest("[data-remove]");
  if (moveBtn) {
    const i = +moveBtn.dataset.idx;
    const j = i + (+moveBtn.dataset.move);
    if (j < 0 || j >= p.wishes.length) return;
    const tmp = p.wishes[i]; p.wishes[i] = p.wishes[j]; p.wishes[j] = tmp;
    state.letterChanges++;
    saveState(); render();
  } else if (changedBtn) {
    const i = +changedBtn.dataset.changed;
    const item = p.wishes.splice(i, 1)[0];
    p.changed.push(item);
    state.letterChanges++;
    awardXP(letterPlayer, XP_LETTER);
    saveState(); render();
    toast("🔄 Retired with honors to Changed My Mind. +" + XP_LETTER + " XP.");
  } else if (removeBtn) {
    const i = +removeBtn.dataset.remove;
    p.wishes.splice(i, 1);
    state.letterChanges++;
    saveState(); render();
  }
});

document.getElementById("letterP0").addEventListener("click", function () { letterPlayer = 0; renderLetter(); });
document.getElementById("letterP1").addEventListener("click", function () { letterPlayer = 1; renderLetter(); });

document.getElementById("printBtn").addEventListener("click", function () {
  buildPrintLetter();
  window.print();
});

document.getElementById("saveNamesBtn").addEventListener("click", function () {
  state.elfName = document.getElementById("setElf").value.trim() || state.elfName;
  const a = document.getElementById("setP1").value.trim();
  const b = document.getElementById("setP2").value.trim();
  if (a) state.players[0].name = a;
  if (b) state.players[1].name = b;
  saveState(); render();
  toast("Names saved.");
});

document.getElementById("resetBtn").addEventListener("click", function () {
  if (!window.confirm("Reset everything? All chapters, XP, reports, badges, and letters on this device will be erased. This cannot be undone.")) return;
  localStorage.removeItem(SAVE_KEY);
  state = defaultState();
  letterPlayer = 0;
  saveState();
  render();
  window.scrollTo({ top: 0 });
});

render();
