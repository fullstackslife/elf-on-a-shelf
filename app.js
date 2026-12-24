// Elf on a Shelf: The Case of the Fading Wishlist Star
// Single page storybook game. All state lives in localStorage under one key.

const SAVE_KEY = "elf-on-a-shelf-save-v1";
const XP_CHAPTER = 20;
const XP_REPORT = 10;
const XP_LETTER = 5;
const XP_DAILY = 10;

const CAST = {
  captain: { name: "Captain", role: "Leader" },
  joy: { name: "Joy", role: "Scout and stamp keeper" },
  rose: { name: "Rose", role: "Baby elf in training" },
  ace: { name: "Ace", role: "Baby elf in training" }
};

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

let uidCounter = 0;

// Short labels for the village map (full names stay in LOCATIONS).
const MAP_LABELS = {
  "Santa's Workshop": "Workshop",
  "Letter Vault": "Vault",
  "Reindeer Stables": "Stables",
  "Sleigh Dock": "Sleigh Dock",
  "Star Observatory": "Observatory",
  "Candy Cane Kitchen": "Candy Kitchen",
  "Toy Testing Lab": "Toy Lab",
  "Wrapping Room": "Wrapping",
  "Nice List Library": "Library",
  "Elf Dormitory": "Dormitory",
  "Snow Globe Garden": "Snow Garden",
  "Sleigh Bell Tower": "Bell Tower"
};

let state = loadState();
let letterPlayer = 0;
let readerChapterId = null;
let mapSelected = null;
let reactionTimer = null;
let storyManifest = null;
let readState = null;
let readToken = 0;
const STORY_MANIFEST_URL = "assets/audio/story/manifest.json";

function defaultState() {
  return {
    setupDone: false,
    elfName: "",
    sound: true,
    players: [
      { name: "Player 1", xp: 0, wishes: [], changed: [] },
      { name: "Player 2", xp: 0, wishes: [], changed: [] }
    ],
    completed: {},
    reports: [],
    letterChanges: 0,
    daily: {},
    dailyXp: {}
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const fresh = defaultState();
    const merged = Object.assign(fresh, parsed);
    if (!merged.daily || typeof merged.daily !== "object") merged.daily = {};
    if (!merged.dailyXp || typeof merged.dailyXp !== "object") merged.dailyXp = {};
    if (!Array.isArray(merged.players) || merged.players.length < 2) merged.players = fresh.players;
    merged.players.forEach(function (p) {
      if (!Array.isArray(p.wishes)) p.wishes = [];
      if (!Array.isArray(p.changed)) p.changed = [];
    });
    return merged;
  } catch (e) {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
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

function shortDate(iso) {
  const parts = iso.split("-");
  const d = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2]));
  return d.toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" });
}

function esc(s) {
  return String(s == null ? "" : s)
    .split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;")
    .split('"').join("&quot;");
}

function fillNames(text) {
  return String(text == null ? "" : text)
    .split("{elf}").join("Captain")
    .split("{p1}").join(state.players[0].name)
    .split("{p2}").join(state.players[1].name);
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
    if (!state.completed[ch.id]) return ch;
  }
  return null;
}

function nextUnlockedTeaser() {
  const ch = currentChapter();
  if (!ch) return null;
  const next = CHAPTERS.find(function (c) { return c.id > ch.id; });
  return next ? next : null;
}

function streak() {
  let n = 0;
  const unlocked = CHAPTERS.filter(isUnlocked);
  for (let i = unlocked.length - 1; i >= 0; i--) {
    if (state.completed[unlocked[i].id]) n++; else break;
  }
  return n;
}

function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.className = "toast hidden";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(t._timer);
  t._timer = setTimeout(function () { t.classList.add("hidden"); }, 3200);
}

// ---------- Sound (ElevenLabs voice clips and sound effects from assets/audio) ----------
const AUDIO_BASE = "assets/audio/";
const Sound = {
  unlocked: false,
  pending: null,
  voiceEl: null,
  lastTap: 0,
  unlock: function () {
    if (this.unlocked) return;
    this.unlocked = true;
    const fn = this.pending;
    this.pending = null;
    if (fn) fn();
  },
  whenReady: function (fn) {
    if (!state.sound) return;
    if (!this.unlocked) { this.pending = fn; return; }
    fn();
  },
  playFile: function (name, vol, isVoice) {
    try {
      if (!state.sound || !this.unlocked) return null;
      const el = new Audio(AUDIO_BASE + name + ".mp3");
      el.preload = "auto";
      el.volume = vol == null ? 1 : Math.max(0, Math.min(1, vol));
      el.addEventListener("error", function () {});
      if (isVoice) {
        if (this.voiceEl) { try { this.voiceEl.pause(); } catch (e) { /* ignore */ } }
        this.voiceEl = el;
      }
      const pr = el.play();
      if (pr && pr.catch) pr.catch(function () {});
      return el;
    } catch (e) { return null; }
  },
  voice: function (name, vol, later) {
    const self = this;
    this.whenReady(function () {
      const first = self.playFile(name, vol == null ? 1 : vol, true);
      if (first && later && later.after) {
        first.addEventListener("ended", function () {
          if (!state.sound) return;
          const second = self.playFile(later.after, later.afterVol == null ? 0.9 : later.afterVol, true);
          if (second && later.then) {
            second.addEventListener("ended", function () {
              if (!state.sound) return;
              self.playFile(later.then, later.thenVol == null ? 0.85 : later.thenVol, true);
            });
          }
        });
      }
    });
  },
  sfx: function (name, vol) {
    const self = this;
    this.whenReady(function () { self.playFile(name, vol == null ? 0.7 : vol, false); });
  },
  tap: function () {
    const now = Date.now();
    if (now - this.lastTap < 90) return;
    this.lastTap = now;
    this.sfx("sfx_tap", 0.55);
  }
};

const ICON_SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor"/><path d="M16.5 8.5 Q19 12 16.5 15.5"/><path d="M19 6 Q23 12 19 18"/></svg>';
const ICON_SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor"/><path d="M16.5 9.5 L21.5 14.5"/><path d="M21.5 9.5 L16.5 14.5"/></svg>';

function updateSoundBtn() {
  const b = document.getElementById("soundBtn");
  if (!b) return;
  b.innerHTML = state.sound ? ICON_SOUND_ON : ICON_SOUND_OFF;
  b.setAttribute("aria-pressed", state.sound ? "true" : "false");
  b.setAttribute("aria-label", state.sound ? "Sound is on. Tap to turn sound off." : "Sound is off. Tap to turn sound on.");
  // Sound.unlocked turns on after the first tap so phone browsers allow audio.
  if (typeof syncReadControls === "function") syncReadControls();
}

// ---------- Drawn SVG art ----------
function starPath(cx, cy, R, r, points, rot) {
  let d = "";
  const n = points * 2;
  for (let i = 0; i < n; i++) {
    const rad = (i % 2 === 0) ? R : r;
    const a = (Math.PI / points) * i - Math.PI / 2 + (rot || 0);
    d += (i === 0 ? "M" : "L") + (cx + Math.cos(a) * rad).toFixed(2) + " " + (cy + Math.sin(a) * rad).toFixed(2) + " ";
  }
  return d + "Z";
}


// Painted elf renders live in assets/elves/. Same rounded navy-and-gold frame everywhere.
// If a picture fails to load, a coloured circle with the elf's first letter takes its place.
const ELF_NAMES = { captain: "Captain", joy: "Joy", rose: "Rose", ace: "Ace" };
const ART_CAST = {
  mrs: { alt: "Mrs. Claus", letter: "M", img: "assets/art/mrs.jpg" },
  keeper: { alt: "The Vault Keeper", letter: "K", img: "assets/art/keeper.jpg" },
  reindeer: { alt: "Blitzen the reindeer", letter: "B", img: "assets/art/blitzen.jpg" }
};
function castSVG(who, bob) {
  const name = ELF_NAMES[who];
  if (name) {
    return '<span class="elf-pic elf-' + who + (bob ? " elf-bob" : "") + '" role="img" aria-label="' + name + '">' +
      '<span class="elf-fallback" aria-hidden="true">' + name.charAt(0) + '</span>' +
      '<img src="assets/elves/' + who + '.jpg" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add(\'elf-pic-failed\')">' +
      '</span>';
  }
  const art = ART_CAST[who];
  if (art) {
    return '<span class="elf-pic art-pic' + (bob ? " elf-bob" : "") + '">' +
      '<span class="elf-fallback" aria-hidden="true">' + art.letter + '</span>' +
      '<img src="' + art.img + '" alt="' + art.alt + '" width="640" height="864" loading="lazy" decoding="async" onerror="this.parentNode.classList.add(\'elf-pic-failed\')">' +
      '</span>';
  }
  return castSVG("captain", bob);
}

// Wishlist Star (painted art in assets/art/star.png)
function starArt(progress) {
  const pct = Math.max(0, Math.min(1, progress));
  const visual = Math.pow(pct, 0.35);
  const opacity = (0.45 + 0.55 * visual).toFixed(2);
  return '<img class="star-img" src="assets/art/star.png" alt="Wishlist Star" width="512" height="512" style="opacity:' + opacity + '">';
}

// Painted North Pole village map (assets/art/map.jpg, 720x1000).
// Each building is a tap target with its name label. cx/cy are the building centre
// and w/h the tap area, all in percent of the image.
const MAP_SPOTS = {
  "Santa's Workshop": { cx: 63.5, cy: 56.5, w: 19, h: 16 },
  "Letter Vault": { cx: 38, cy: 36, w: 21, h: 16 },
  "Reindeer Stables": { cx: 64, cy: 37.5, w: 21, h: 17 },
  "Sleigh Dock": { cx: 15, cy: 36.5, w: 24, h: 18 },
  "Star Observatory": { cx: 87, cy: 38, w: 21, h: 18 },
  "Candy Cane Kitchen": { cx: 16, cy: 55.5, w: 24, h: 17 },
  "Toy Testing Lab": { cx: 40, cy: 55, w: 20, h: 16 },
  "Wrapping Room": { cx: 85, cy: 56, w: 21, h: 16 },
  "Nice List Library": { cx: 42.5, cy: 78.5, w: 18, h: 19 },
  "Elf Dormitory": { cx: 18, cy: 80.5, w: 26, h: 22 },
  "Snow Globe Garden": { cx: 64, cy: 85.5, w: 24, h: 14 },
  "Sleigh Bell Tower": { cx: 87, cy: 78.5, w: 17, h: 25 }
};

function mapHTML(litSet) {
  let spots = "";
  LOCATIONS.forEach(function (loc) {
    const s = MAP_SPOTS[loc];
    const lit = litSet.has(loc);
    const sel = mapSelected === loc;
    const label = MAP_LABELS[loc] || loc;
    spots += '<button type="button" class="bld' + (lit ? " lit" : "") + (sel ? " selected" : "") + '" data-loc="' + esc(loc) + '" aria-label="' + esc(loc) + '"' +
      ' style="left:' + s.cx + '%;top:' + s.cy + '%;width:' + s.w + '%;height:' + s.h + '%">' +
      '<span class="b-halo" aria-hidden="true"></span>' +
      '<span class="b-label">' + esc(label) + '</span>' +
      '</button>';
  });
  return '<div class="village-map">' +
    '<img class="map-img" src="assets/art/map.jpg" alt="The North Pole village at night, with twelve painted buildings" width="720" height="1000">' +
    spots +
    '</div>';
}

// Painted night sky banner for the chapter reader (assets/art/night.png).
function nightBanner() {
  return '<img class="night-img" src="assets/art/night.png" alt="North Pole village at night under the Wishlist Star" width="1200" height="514">';
}

function stampSVG() {
  return '<svg viewBox="0 0 110 110" aria-hidden="true">' +
    '<defs><path id="stampArc" d="M 18 58 A 37 37 0 1 1 92 58"/></defs>' +
    '<circle cx="55" cy="55" r="50" fill="rgba(255,250,240,.86)" stroke="#b3202a" stroke-width="3.5"/>' +
    '<circle cx="55" cy="55" r="43" fill="none" stroke="#b3202a" stroke-width="1.6" stroke-dasharray="3 2.4"/>' +
    '<text fill="#b3202a" font-size="10.5" font-weight="900" font-family="Nunito, Arial, sans-serif" letter-spacing="1.2"><textPath href="#stampArc" startOffset="50%" text-anchor="middle">RECEIVED</textPath></text>' +
    '<text x="55" y="55" text-anchor="middle" fill="#b3202a" font-size="13.5" font-weight="900" font-family="Nunito, Arial, sans-serif" letter-spacing="0.8">NORTH POLE</text>' +
    '<text x="55" y="70" text-anchor="middle" fill="#b3202a" font-size="9" font-weight="800" font-family="Nunito, Arial, sans-serif">' + esc(prettyDate(todayStr()).toUpperCase()) + '</text>' +
    '<path d="M31 77 L33.4 82.6 L39.4 83.2 L34.8 87.2 L36.2 93.2 L31 90 L25.8 93.2 L27.2 87.2 L22.6 83.2 L28.6 82.6 Z" fill="#b3202a"/>' +
    '<path d="M79 77 L81.4 82.6 L87.4 83.2 L82.8 87.2 L84.2 93.2 L79 90 L73.8 93.2 L75.2 87.2 L70.6 83.2 L76.6 82.6 Z" fill="#b3202a"/>' +
    '</svg>';
}

function medalArt() {
  return '<img class="medal-img" src="assets/art/medal.png" alt="Gold star medal with a red ribbon" width="512" height="512">';
}

function sparkSVG(color) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + starPath(12, 12, 11, 4, 4, 0) + '" fill="' + (color || "#ffd166") + '"/></svg>';
}

const BADGE_ART = {
  "first-report": "Scroll badge",
  "three-chapters": "Open book badge",
  "kindness-5": "Red heart badge",
  "funny-5": "Smiley face badge",
  "letter-5": "Sealed letter badge",
  "map-complete": "Folded map with a heart badge",
  "half-star": "Gold star badge on blue",
  "finale": "Gold star badge on night sky"
};
function badgeArt(id) {
  const alt = BADGE_ART[id] || "Badge";
  return '<img class="badge-img" src="assets/art/badge-' + id + '.png" alt="' + alt + '" width="144" height="144" loading="lazy" decoding="async">';
}

function reportIcon(type) {
  const wrap = function (inner) { return '<svg class="rt-icon" viewBox="0 0 40 40" aria-hidden="true">' + inner + '</svg>'; };
  if (type === "kind") return wrap('<circle cx="20" cy="20" r="18" fill="#ffe1e6"/><path d="M20 31 Q8 23 8 15 Q8 9 14 9 Q18 9 20 13 Q22 9 26 9 Q32 9 32 15 Q32 23 20 31 Z" fill="#e4586b" stroke="#9c2238" stroke-width="1.6"/>');
  if (type === "helpful") return wrap('<circle cx="20" cy="20" r="18" fill="#e2f3e8"/><path d="' + starPath(20, 20, 12, 5.2, 5, 0) + '" fill="#2f9a63" stroke="#1c6b45" stroke-width="1.6" stroke-linejoin="round"/>');
  if (type === "funny") return wrap('<circle cx="20" cy="20" r="18" fill="#fff0c9"/><circle cx="14.5" cy="17" r="2.2" fill="#4a3210"/><circle cx="25.5" cy="17" r="2.2" fill="#4a3210"/><path d="M12 23 Q20 31 28 23" fill="none" stroke="#4a3210" stroke-width="2.4" stroke-linecap="round"/>');
  return wrap('<circle cx="20" cy="20" r="18" fill="#e3e9ff"/><path d="M13 9 H23 V19 Q23 23 18 23 Q13 23 13 19 Z" fill="#f2b33d" stroke="#a86e10" stroke-width="1.6"/><path d="M15 23 V29 H21 V23" fill="none" stroke="#a86e10" stroke-width="1.8"/><rect x="12" y="29" width="12" height="4" rx="1.5" fill="#c9861a"/></svg>');
}

function uiIcon(name) {
  switch (name) {
    case "lock": return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11 V8 A4 4 0 0 1 16 8 V11"/></svg>';
    case "pin": return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21 Q5 13 5 9 A7 7 0 0 1 19 9 Q19 13 12 21 Z"/><circle cx="12" cy="9" r="2.6"/></svg>';
    case "check": return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 L10 18 L20 6"/></svg>';
    case "chev": return '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5 L16 12 L9 19"/></svg>';
    case "scroll": return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 H17 L19 6 V20 H7 Z"/><path d="M10 9 H16 M10 13 H16 M10 17 H14"/></svg>';
    case "up": return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19 V5 M6 11 L12 5 L18 11"/></svg>';
    case "down": return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5 V19 M6 13 L12 19 L18 13"/></svg>';
    case "retire": return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 A8 8 0 1 1 8 19"/><path d="M4 8 V12 H8"/></svg>';
    case "x": return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18"/></svg>';
    case "play": return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4 L20 12 L7 20 Z"/></svg>';
    case "pause": return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1"/><rect x="13.5" y="4" width="4.5" height="16" rx="1"/></svg>';
    case "stop": return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>';
  }
  return "";
}

// ---------- XP and badges ----------
function awardXP(playerIdx, amount) {
  const p = state.players[playerIdx];
  const before = rankIndex(p.xp);
  const beforeSlots = wishSlots(p.xp);
  p.xp += amount;
  const after = rankIndex(p.xp);
  return { from: before, to: after, rankUp: after > before, newSlots: wishSlots(p.xp) > beforeSlots };
}

function badgeList() {
  const reports = state.reports;
  const kindCount = reports.filter(function (r) { return r.type === "kind" || r.type === "helpful"; }).length;
  const funnyCount = reports.filter(function (r) { return r.type === "funny"; }).length;
  const litLocations = new Set(CHAPTERS.filter(function (ch) { return state.completed[ch.id]; }).map(function (ch) { return ch.location; }));
  return [
    { id: "first-report", name: "First Report Filed", desc: "File your very first Elf Report.", earned: reports.length >= 1 },
    { id: "three-chapters", name: "Hat Trick of Chapters", desc: "Complete 3 chapters.", earned: completedCount() >= 3 },
    { id: "kindness-5", name: "Kindness x5", desc: "File 5 kind or helpful reports.", earned: kindCount >= 5 },
    { id: "funny-5", name: "Funny x5", desc: "File 5 funny reports.", earned: funnyCount >= 5 },
    { id: "letter-5", name: "Letter Updater x5", desc: "Make 5 changes to your living letter.", earned: state.letterChanges >= 5 },
    { id: "map-complete", name: "Village Lit Up", desc: "Light all 12 North Pole places.", earned: litLocations.size >= LOCATIONS.length },
    { id: "half-star", name: "Half a Star", desc: "Complete half of all 75 chapters.", earned: completedCount() >= 38 },
    { id: "finale", name: "The Star Relit", desc: "Complete the final chapter on Christmas Day 2027.", earned: !!state.completed[CHAPTERS.length] }
  ];
}

function earnedBadgeIds() {
  return badgeList().filter(function (b) { return b.earned; }).map(function (b) { return b.id; });
}
function announceBadges(beforeIds) {
  const fresh = badgeList().filter(function (b) { return b.earned && beforeIds.indexOf(b.id) < 0; });
  if (fresh.length) {
    setTimeout(function () { Sound.sfx("sfx_badge", 0.85); }, 250);
    toast("New badge: " + fresh.map(function (b) { return b.name; }).join(", ") + "!");
  }
}

// ---------- Views ----------
let homeGreeted = false;
let lastBells = 0;
function maybeHomeGreeting() {
  if (homeGreeted || !state.setupDone) return;
  homeGreeted = true;
  const today = todayStr();
  const v = ((dayNumber(today) % 2) + 2) % 2 + 1;
  const ch = currentChapter();
  let name;
  if (logStreak() >= 2) name = "greet_streak_0" + v;
  else if (dayHasAny(today)) name = "greet_log_0" + v;
  else if (ch && isUnlocked(ch) && completedCount() > 0) name = "greet_wait_0" + v;
  else if (completedCount() > 0) name = "greet_star_0" + v;
  else name = "greet_wait_0" + v;
  Sound.voice(name);
}

function showView(name, opts) {
  if (name !== "chapter") stopReading();
  if (name === "chapter" && !(opts && opts.keepReader)) {
    // reader content is filled by openChapter
  }
  document.querySelectorAll(".view").forEach(function (v) { v.classList.add("hidden"); });
  const target = document.getElementById("view-" + name);
  if (target) target.classList.remove("hidden");
  document.querySelectorAll(".tab").forEach(function (b) {
    b.classList.toggle("active", b.dataset.view === name);
  });
  if (!(opts && opts.noScroll)) window.scrollTo({ top: 0 });
  if (name === "home") maybeHomeGreeting();
  if (name === "log") {
    const now = Date.now();
    if (now - lastBells > 15000) { lastBells = now; Sound.sfx("sfx_bells", 0.5); }
  }
}

function render() {
  document.getElementById("setupScreen").classList.toggle("hidden", state.setupDone);
  document.getElementById("app").classList.toggle("hidden", !state.setupDone);
  updateSoundBtn();
  if (!state.setupDone) { renderSetupElf(); return; }
  renderHome();
  renderChapters();
  renderMap();
  renderLetter();
  renderReports();
  renderBadges();
  renderLog();
}

function syncSetupCastNames() {
  const p1El = document.getElementById("setupCastP1");
  const p2El = document.getElementById("setupCastP2");
  const a = document.getElementById("setupP1");
  const b = document.getElementById("setupP2");
  const n1 = (a && a.value.trim()) || "Player 1";
  const n2 = (b && b.value.trim()) || "Player 2";
  if (p1El) p1El.textContent = "A baby elf in training. She belongs to " + n1 + ".";
  if (p2El) p2El.textContent = "A baby elf in training. He belongs to " + n2 + ".";
}

function renderSetupElf() {
  const el = document.getElementById("setupElfArt");
  if (el) el.innerHTML = castSVG("captain", true);
  const grid = document.getElementById("setupCast");
  if (grid) {
    grid.innerHTML =
      '<div class="cast-card captain"><div class="cast-art">' + castSVG("captain") + '</div><div><strong>Captain</strong><span>The leader. Takes Santa\'s orders and brings each chapter\'s mission.</span></div></div>' +
      '<div class="cast-card joy"><div class="cast-art">' + castSVG("joy") + '</div><div><strong>Joy</strong><span>The scout. Files the reports, brings the cheer, and stamps things.</span></div></div>' +
      '<div class="cast-card rose"><div class="cast-art">' + castSVG("rose") + '</div><div><strong>Rose</strong><span id="setupCastP1">A baby elf in training. She belongs to Player 1.</span></div></div>' +
      '<div class="cast-card ace"><div class="cast-art">' + castSVG("ace") + '</div><div><strong>Ace</strong><span id="setupCastP2">A baby elf in training. He belongs to Player 2.</span></div></div>';
  }
  syncSetupCastNames();
}

function elfHomeLine() {
  const done = completedCount();
  const ch = currentChapter();
  if (!ch) return "All 75 chapters are done and the Star is blazing. Outstanding work, Scouts. Same time next year.";
  if (!isUnlocked(ch)) {
    return done === 0 ? "The Star needs its first spark. Chapter 1 is ready right now. Tap it, Scouts." :
      "Good work. Chapter " + ch.id + " opens on " + shortDate(ch.date) + ". Joy has the stamp ready for when it does.";
  }
  if (ch.id === 1) return "Scouts, the Star needs its first spark tonight. Chapter 1, " + ch.title + ", is waiting for you.";
  const byType = {
    REPORT: "Chapter " + ch.id + " is ready. Bring me a report from your house and Joy will stamp it.",
    KINDNESS: "Chapter " + ch.id + " is ready. Someone near you could use a hand today. That is an order. A kind one.",
    LETTER: "Chapter " + ch.id + " is ready. Let us open that living letter and make it say what you mean.",
    FUN: "Chapter " + ch.id + " is ready. Silly orders this week. Even I get silly orders sometimes."
  };
  return byType[ch.type] || byType.FUN;
}

const HOME_ELF_LINES = [
  "Captain here. A leader checks the map. Ours has twelve buildings. Most are dark. Let us fix that.",
  "Reminder from Captain: no one loses points here. Ever. That is an order.",
  "I have been practicing my proud face. Joy says it still looks like I need a snack.",
  "The baby elves learn from you every night. No pressure. They mostly learn about snacks.",
  "The Star grows one spark at a time. So do scouts. One mission at a time."
];
let elfTapIdx = 0;

function renderHome() {
  const done = completedCount();
  const pct = done / CHAPTERS.length;
  const pctText = Math.round(pct * 100);
  document.getElementById("starArt").innerHTML = starArt(pct);
  document.getElementById("starText").textContent = "Star power: " + pctText + "% (" + done + " of " + CHAPTERS.length + " sparks lit)";
  document.getElementById("teamStats").textContent = "Team Sparkle XP: " + teamXP() + "  |  Captain on duty";
  document.getElementById("homeElfArt").innerHTML = castSVG("captain", true);
  document.getElementById("elfBubbleText").textContent = elfHomeLine();
  const strip = document.getElementById("castStrip");
  if (strip) {
    strip.innerHTML =
      '<div class="cast-chip"><div class="cc-art">' + castSVG("captain") + '</div><strong>Captain</strong><span>Leader</span></div>' +
      '<div class="cast-chip"><div class="cc-art">' + castSVG("joy") + '</div><strong>Joy</strong><span>Scout</span></div>' +
      '<div class="cast-chip rose"><div class="cc-art">' + castSVG("rose") + '</div><strong>Rose</strong><span>' + esc(state.players[0].name) + '\'s baby elf</span></div>' +
      '<div class="cast-chip ace"><div class="cc-art">' + castSVG("ace") + '</div><strong>Ace</strong><span>' + esc(state.players[1].name) + '\'s baby elf</span></div>';
  }
  renderDailyTeaser();

  document.getElementById("playerCards").innerHTML = state.players.map(function (p) {
    const idx = rankIndex(p.xp);
    const next = RANKS[idx + 1];
    const prevXp = RANKS[idx].xp;
    const pctToNext = next ? Math.max(4, Math.round(((p.xp - prevXp) / (next.xp - prevXp)) * 100)) : 100;
    return '<div class="player-card"><span class="pname">' + esc(p.name) + '</span>' +
      '<span class="rank">' + rankName(p.xp) + '</span>' +
      '<div class="xpbar"><i style="width:' + pctToNext + '%"></i></div>' +
      '<span class="xpnum">' + p.xp + ' XP' + (next ? ' &middot; next rank at ' + next.xp : ' &middot; top rank!') + '</span>' +
      '<span class="xpnum">' + wishSlots(p.xp) + ' wish slots</span></div>';
  }).join("");

  const s = streak();
  document.getElementById("streakText").textContent = s > 0
    ? "Chapter streak: " + s + " in a row. Keep the sparks coming."
    : "Finish a chapter to start a streak.";

  document.getElementById("setP1").value = state.players[0].name;
  document.getElementById("setP2").value = state.players[1].name;

  const box = document.getElementById("currentChapter");
  const ch = currentChapter();
  if (!ch) {
    box.innerHTML = '<div class="kicker">Mission Complete</div><h2>All 75 Chapters Done</h2><p>The Wishlist Star is at full glow. Same time next year, Scouts.</p>';
    return;
  }
  const unlocked = isUnlocked(ch);
  const nextCh = nextUnlockedTeaser();
  let html = '<div class="kicker">' + (done === 0 ? "Tonight's Episode" : (unlocked ? "Next Episode" : "Coming Soon")) + '</div>' +
    '<div class="chip-row"><span class="chip type">Chapter ' + ch.id + ' of ' + CHAPTERS.length + '</span><span class="chip">' + TYPE_LABELS[ch.type] + '</span></div>' +
    '<h2>' + esc(ch.title) + '</h2>' +
    '<p class="teaser-meta">' + esc(ch.location) + ' &middot; ' + (unlocked ? "Ready now" : "Opens " + prettyDate(ch.date)) + '</p>';
  if (unlocked) {
    const firstLine = ch.beats && ch.beats[0] ? fillNames(ch.beats[0][1]) : ch.story;
    html += '<p>' + esc(firstLine) + '</p>' +
      '<button class="btn big primary" type="button" data-open-chapter="' + ch.id + '">Read Chapter ' + ch.id + '</button>';
  } else {
    html += '<p>This chapter opens on ' + prettyDate(ch.date) + '. No peeking. Elf rules.</p>' +
      '<button class="btn big ghost" type="button" disabled>Locked until ' + shortDate(ch.date) + '</button>';
  }
  if (nextCh && nextCh.id !== ch.id) {
    html += '<p class="teaser-next"><strong>Next time:</strong> Chapter ' + nextCh.id + ', ' + esc(nextCh.title) + ', opens ' + shortDate(nextCh.date) + '.</p>';
  }
  box.innerHTML = html;
}

function chapterItemHTML(ch) {
  const doneRec = state.completed[ch.id];
  const unlocked = isUnlocked(ch);
  const cls = doneRec ? "done" : (unlocked ? "" : "locked");
  let meta;
  if (doneRec) meta = "Done by " + state.players[doneRec.player].name + " &middot; " + esc(ch.location);
  else if (unlocked) meta = TYPE_LABELS[ch.type] + " &middot; " + esc(ch.location) + " &middot; Ready now";
  else meta = "Opens " + prettyDate(ch.date) + " &middot; " + esc(ch.location);
  return '<button class="chapter-item ' + cls + '" type="button" data-open-chapter="' + ch.id + '"' + (unlocked ? "" : " disabled") + '>' +
    '<span class="num">' + (doneRec ? uiIcon("check") : (unlocked ? ch.id : uiIcon("lock"))) + '</span>' +
    '<span class="ci-body"><span class="ci-title">' + esc(ch.title) + '</span><span class="ci-meta">' + meta + '</span></span>' +
    (unlocked ? uiIcon("chev") : "") + '</button>';
}

function renderChapters() {
  document.getElementById("chapterList").innerHTML = CHAPTERS.map(chapterItemHTML).join("");
}

// Chapter reader
function openChapter(id) {
  const ch = CHAPTERS.find(function (c) { return c.id === id; });
  if (!ch) return;
  if (!isUnlocked(ch)) { toast("This chapter opens on " + prettyDate(ch.date) + "."); return; }
  readerChapterId = id;
  stopReading();
  renderReader();
  showView("chapter");
  Sound.sfx("sfx_page", 0.7);
}

function renderReader() {
  const ch = CHAPTERS.find(function (c) { return c.id === readerChapterId; });
  if (!ch) return;
  if (readState) stopReading();
  const wrap = document.getElementById("chapterReader");
  const doneRec = state.completed[ch.id];
  const scene = storyScene(ch.id);
  const litSet = new Set(CHAPTERS.filter(function (c) { return state.completed[c.id]; }).map(function (c) { return c.location; }));
  let html = '<div class="reader-head"><div class="kicker">Chapter ' + ch.id + ' of ' + CHAPTERS.length + '</div>' +
    '<h1>' + esc(ch.title) + '</h1>' +
    '<div class="chip-row"><span class="chip type">' + TYPE_LABELS[ch.type] + '</span><span class="chip">' + esc(ch.location) + '</span></div></div>' +
    '<div class="reader-art">' + nightBanner() + '</div>' +
    (scene
      ? '<div class="listen-bar" id="listenBar">' +
        '<button class="btn primary listen-play" type="button" id="readPlay">' + uiIcon("play") + '<span>Read to me</span></button>' +
        '<button class="btn listen-pause" type="button" id="readPause" aria-label="Pause reading" disabled>' + uiIcon("pause") + '<span>Pause</span></button>' +
        '<button class="btn listen-stop" type="button" id="readStop" aria-label="Stop reading" disabled>' + uiIcon("stop") + '<span>Stop</span></button>' +
        '<span class="listen-note" id="listenNote">Line 1 of ' + scene.lines.length + '</span>' +
        '</div>'
      : '') +
    '<div class="beats">';
  (ch.beats || [["narrator", ch.story]]).forEach(function (b, i) {
    const who = b[0];
    const text = fillNames(b[1]);
    if (who === "narrator") {
      html += '<p class="beat-narrator beat-line' + (i === 0 ? " drop" : "") + '" data-beat="' + i + '">' + esc(text) + '</p>';
    } else {
      const names = { captain: "Captain", joy: "Joy", rose: "Rose", ace: "Ace", mrs: "Mrs. Claus", keeper: "The Vault Keeper", reindeer: "Blitzen" };
      html += '<div class="beat-speech beat-line ' + who + '" data-beat="' + i + '"><div class="who-art">' + castSVG(who) + '</div>' +
        '<div class="say"><span class="who">' + esc(names[who] || "Elf") + '</span>' + esc(text) + '</div></div>';
    }
  });
  html += '</div>' +
    '<div class="mission-box beat-line" data-beat="' + (ch.beats ? ch.beats.length : 0) + '"><div class="m-label">' + uiIcon("scroll") + 'Your Mission</div><p>' + esc(fillNames(ch.mission)) + '</p></div>';

  if (doneRec) {
    html += '<div class="done-banner"><strong>Mission complete!</strong>Done by ' + esc(state.players[doneRec.player].name) + ' on ' + prettyDate(doneRec.date) +
      (doneRec.note ? '.<br>Note: "' + esc(doneRec.note) + '"' : '.') + '<br>A spark is glowing because of this chapter.</div>';
  } else {
    html += '<form class="complete-box" data-complete="' + ch.id + '">' +
      '<h3>Mission done?</h3><p class="muted small">Pick who did it. Then send the news to the North Pole.</p>' +
      '<div class="player-picks">' +
      state.players.map(function (p, i) {
        return '<label class="player-pick"><input type="radio" name="player" value="' + i + '"' + (i === 0 ? " checked" : "") + '><span>' + esc(p.name) + '</span></label>';
      }).join("") +
      '</div>' +
      '<label for="noteInput">Quick note for Captain (optional)</label>' +
      '<input id="noteInput" name="note" type="text" maxlength="120" placeholder="We did it by...">' +
      '<button class="btn primary big" type="submit">Mission Done! Send to the North Pole (+' + XP_CHAPTER + ' XP)</button>' +
      '</form>';
  }
  wrap.innerHTML = html;
  syncReadControls();
}

// ---------- Read to me (voiced chapter scenes) ----------
function storyScene(id) {
  if (!storyManifest) return null;
  const c = storyManifest[String(id)];
  if (!c || !Array.isArray(c.lines) || !c.lines.length) return null;
  return c;
}

function stopReadAudio() {
  if (readState && readState.audio) {
    try { readState.audio.pause(); } catch (e) { /* ignore */ }
  }
}

function stopReading() {
  readToken++;
  stopReadAudio();
  const wasReading = !!readState;
  readState = null;
  const wrap = document.getElementById("chapterReader");
  if (wrap) {
    wrap.classList.remove("playing");
    wrap.querySelectorAll(".beat-line.speaking").forEach(function (el) { el.classList.remove("speaking"); });
  }
  if (wasReading) syncReadControls();
}

function syncReadControls() {
  const bar = document.getElementById("listenBar");
  if (!bar) return;
  const show = !!state.sound && !!storyScene(readerChapterId);
  bar.classList.toggle("hidden", !show);
  if (!show) return;
  const playBtn = document.getElementById("readPlay");
  const pauseBtn = document.getElementById("readPause");
  const stopBtn = document.getElementById("readStop");
  const active = !!(readState && readState.chapterId === readerChapterId);
  const paused = active && readState.paused;
  if (playBtn) {
    playBtn.querySelector("span").textContent = !active ? "Read to me" : (paused ? "Resume" : "Read to me");
    playBtn.disabled = active && !paused;
  }
  if (pauseBtn) pauseBtn.disabled = !active || paused;
  if (stopBtn) stopBtn.disabled = !active;
  const note = document.getElementById("listenNote");
  if (note) {
    const sc = storyScene(readerChapterId);
    if (!sc) return;
    if (active) note.textContent = "Line " + Math.min(readState.idx + 1, sc.lines.length) + " of " + sc.lines.length;
    else note.textContent = "Line 1 of " + sc.lines.length;
  }
}

function startReading(fromIdx) {
  const chId = readerChapterId;
  const scene = storyScene(chId);
  if (!scene || !state.sound) return;
  stopReadAudio();
  readToken++;
  const token = readToken;
  readState = { chapterId: chId, idx: fromIdx || 0, token: token, audio: null, paused: false };
  const wrap = document.getElementById("chapterReader");
  if (wrap) {
    wrap.classList.add("playing");
    wrap.querySelectorAll(".beat-line.read").forEach(function (el) { el.classList.remove("read"); });
  }
  playReadLine(token, readState.idx);
}

function playReadLine(token, idx) {
  if (!readState || readState.token !== token) return;
  const scene = storyScene(readState.chapterId);
  if (!scene) { stopReading(); return; }
  const wrap = document.getElementById("chapterReader");
  const lines = scene.lines;
  if (idx >= lines.length) { finishReading(); return; }
  readState.idx = idx;
  readState.paused = false;
  if (wrap) {
    wrap.querySelectorAll(".beat-line.speaking").forEach(function (el) { el.classList.remove("speaking"); });
    const cur = wrap.querySelector('.beat-line[data-beat="' + idx + '"]');
    if (cur) {
      cur.classList.add("speaking");
      if (cur.scrollIntoView) cur.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
  syncReadControls();
  let el = null;
  try { el = new Audio(); el.preload = "none"; el.src = AUDIO_BASE + "story/" + lines[idx].file; } catch (e) { el = null; }
  if (!el) { markLineRead(token, idx); return; }
  readState.audio = el;
  el.volume = 1;
  el.addEventListener("ended", function () { markLineRead(token, idx); });
  el.addEventListener("error", function () { markLineRead(token, idx); });
  const pr = el.play();
  if (pr && pr.catch) pr.catch(function () { /* blocked or missing clip: skip to next line */ if (readState && readState.token === token && !readState.paused) markLineRead(token, idx); });
}

function markLineRead(token, idx) {
  if (!readState || readState.token !== token) return;
  const wrap = document.getElementById("chapterReader");
  if (wrap) {
    const old = wrap.querySelector('.beat-line[data-beat="' + idx + '"]');
    if (old) { old.classList.remove("speaking"); old.classList.add("read"); }
  }
  playReadLine(token, idx + 1);
}

function pauseReading() {
  if (!readState || readState.paused || !readState.audio) return;
  readState.paused = true;
  try { readState.audio.pause(); } catch (e) { /* ignore */ }
  const wrap = document.getElementById("chapterReader");
  if (wrap) wrap.classList.remove("playing");
  syncReadControls();
}

function resumeReading() {
  if (!readState || !readState.paused) return;
  readState.paused = false;
  const wrap = document.getElementById("chapterReader");
  if (wrap) wrap.classList.add("playing");
  syncReadControls();
  const el = readState.audio;
  if (!el) { playReadLine(readState.token, readState.idx); return; }
  const pr = el.play();
  if (pr && pr.catch) pr.catch(function () { /* ignore */ });
}

function finishReading() {
  readToken++;
  readState = null;
  const wrap = document.getElementById("chapterReader");
  if (wrap) {
    wrap.classList.remove("playing");
    wrap.querySelectorAll(".beat-line.speaking").forEach(function (el) { el.classList.remove("speaking"); });
  }
  syncReadControls();
  const box = wrap ? wrap.querySelector(".mission-box") : null;
  if (box && box.scrollIntoView) box.scrollIntoView({ behavior: "smooth", block: "center" });
}

function loadStoryManifest() {
  if (!window.fetch) return;
  fetch(STORY_MANIFEST_URL).then(function (r) {
    if (!r.ok) throw new Error("manifest missing");
    return r.json();
  }).then(function (data) {
    storyManifest = (data && data.chapters) ? data.chapters : {};
    if (readerChapterId != null) renderReader();
  }).catch(function () { storyManifest = null; });
}

// Map
function renderMap() {
  const lit = new Set(CHAPTERS.filter(function (ch) { return state.completed[ch.id]; }).map(function (ch) { return ch.location; }));
  document.getElementById("mapArt").innerHTML = mapHTML(lit) +
    '<div class="map-legend"><span>' + lit.size + ' of ' + LOCATIONS.length + ' places lit</span><span>Tap a building</span></div>';
  renderMapInfo();
}

function renderMapInfo() {
  const box = document.getElementById("mapInfo");
  if (!mapSelected) {
    box.innerHTML = '<p class="muted">Most of the village is dark tonight. Finish a chapter at a place to light it up. Tap any building to see its name.</p>';
    return;
  }
  const loc = mapSelected;
  const chs = CHAPTERS.filter(function (c) { return c.location === loc; });
  const doneChs = chs.filter(function (c) { return state.completed[c.id]; });
  const lit = doneChs.length > 0;
  let html = '<div class="mi-title">' + esc(loc) + '</div>';
  if (lit) {
    const first = doneChs[0];
    html += '<p class="mi-chapter">Lit by Chapter ' + first.id + ': ' + esc(first.title) + '</p>';
    if (doneChs.length > 1) {
      html += '<p class="muted small">Also visited in ' + doneChs.slice(1, 4).map(function (c) { return "Chapter " + c.id; }).join(", ") + (doneChs.length > 4 ? " and more." : ".") + '</p>';
    }
    if (chs.length > doneChs.length) {
      const nextHere = chs.find(function (c) { return !state.completed[c.id]; });
      html += '<p class="muted small">Next visit here: Chapter ' + nextHere.id + ', ' + esc(nextHere.title) + ' (' + prettyDate(nextHere.date) + ').</p>';
    }
    html += '<button class="btn small" type="button" data-open-chapter="' + first.id + '">Read Chapter ' + first.id + ' Again</button>';
  } else {
    const nextHere = chs[0];
    html += '<p class="muted">Still dark. It lights up when you finish Chapter ' + nextHere.id + ': ' + esc(nextHere.title) + ' (opens ' + prettyDate(nextHere.date) + ').</p>';
  }
  box.innerHTML = html;
}

// Letter
function deedsFor(playerIdx) {
  return state.reports.filter(function (r) { return r.player === playerIdx && (r.type === "kind" || r.type === "helpful"); });
}

function renderLetter() {
  const p = state.players[letterPlayer];
  document.getElementById("letterP0").textContent = state.players[0].name;
  document.getElementById("letterP1").textContent = state.players[1].name;
  document.getElementById("letterP0").classList.toggle("active", letterPlayer === 0);
  document.getElementById("letterP1").classList.toggle("active", letterPlayer === 1);
  const slots = wishSlots(p.xp);
  document.getElementById("letterMeta").textContent = rankName(p.xp) + "  |  " + p.xp + " XP  |  Team letter updates: " + state.letterChanges;
  document.getElementById("slotInfo").textContent = "(" + p.wishes.length + " of " + slots + " slots used)";

  const wl = document.getElementById("wishList");
  if (!p.wishes.length) {
    wl.innerHTML = '<p class="empty">No wishes yet. Write your first one below. The Vault Keeper is watching with her pencil ready.</p>';
  } else {
    wl.innerHTML = p.wishes.map(function (w, i) {
      return '<div class="wish"><div class="wish-body"><span class="wish-text">' + (i + 1) + '. ' + esc(w.text) + '</span>' +
        (w.why ? '<div class="wish-why">Why: ' + esc(w.why) + '</div>' : '<div class="wish-why">No "why" yet. The Vault Keeper notices these things.</div>') +
        '</div><div class="wish-actions">' +
        '<button class="btn small" type="button" data-move="-1" data-idx="' + i + '" ' + (i === 0 ? "disabled" : "") + ' aria-label="Move wish up">' + uiIcon("up") + '</button>' +
        '<button class="btn small" type="button" data-move="1" data-idx="' + i + '" ' + (i === p.wishes.length - 1 ? "disabled" : "") + ' aria-label="Move wish down">' + uiIcon("down") + '</button>' +
        '<button class="btn small" type="button" data-changed="' + i + '" aria-label="Changed my mind about this wish">' + uiIcon("retire") + '</button>' +
        '<button class="btn small danger" type="button" data-remove="' + i + '" aria-label="Remove this wish">' + uiIcon("x") + '</button>' +
        '</div></div>';
    }).join("");
  }
  document.querySelector('#wishForm button[type="submit"]').disabled = p.wishes.length >= slots;

  const cl = document.getElementById("changedList");
  cl.innerHTML = p.changed.length
    ? p.changed.map(function (c) { return '<div class="changed-item">' + esc(c.text) + (c.why ? ' <span class="muted">(was: ' + esc(c.why) + ')</span>' : '') + '</div>'; }).join("")
    : '<p class="empty">Nothing here yet. Outgrown wishes rest here with honors.</p>';

  const deeds = deedsFor(letterPlayer);
  document.getElementById("deedsList").innerHTML = deeds.length
    ? deeds.map(function (d) {
        return '<div class="deed">' + reportIcon(d.type) + ' ' + esc(d.text) + ' <span class="report-meta">(' + prettyDate(d.date) + ')</span></div>';
      }).join("")
    : '<p class="empty">No deeds logged yet. File a Kind or Helpful Elf Report and it will show up here by itself.</p>';
}

function renderReports() {
  const sel = document.getElementById("reportPlayer");
  const prev = sel.value;
  sel.innerHTML = state.players.map(function (p, i) { return '<option value="' + i + '">' + esc(p.name) + '</option>'; }).join("");
  if (prev && state.players[+prev]) sel.value = prev;
  const log = document.getElementById("reportLog");
  if (!state.reports.length) {
    log.innerHTML = '<p class="empty">No reports yet. The North Pole is listening.</p>';
    return;
  }
  log.innerHTML = state.reports.slice().reverse().map(function (r) {
    return '<div class="report-item"><div class="report-head">' + reportIcon(r.type) + '<strong>' + esc(state.players[r.player].name) + '</strong> <span class="report-meta">' + esc(TYPE_LABELS_REPORT[r.type] || r.type) + '</span></div>' +
      esc(r.text) + '<div class="report-meta">' + prettyDate(r.date) + '</div></div>';
  }).join("");
}

const TYPE_LABELS_REPORT = { kind: "Kind", helpful: "Helpful", funny: "Funny", proud: "Proud" };

function renderBadges() {
  const be = document.getElementById("badgeElf");
  if (be) be.innerHTML = castSVG("joy", true);
  document.getElementById("badgeGrid").innerHTML = badgeList().map(function (b) {
    return '<div class="badge' + (b.earned ? " earned" : "") + '"><div class="badge-art">' + badgeArt(b.id) + '</div>' +
      '<strong>' + esc(b.name) + '</strong><p>' + esc(b.desc) + '</p>' +
      '<span class="badge-state">' + (b.earned ? "Earned" : "Not yet") + '</span></div>';
  }).join("");
}

// ---------- Printable letter ----------
function buildPrintLetter() {
  const p = state.players[letterPlayer];
  const deeds = deedsFor(letterPlayer);
  let html = '<div class="pl-head">NORTH POLE POST</div><h1>A Letter to Santa</h1>' +
    '<p>Dear Santa,</p>' +
    '<p>This is my living letter. I have been updating it all year with help from Captain, Joy, Rose, and Ace, my North Pole elves, so it says what I really mean.</p>' +
    '<h2>My Wishlist</h2>';
  html += p.wishes.length
    ? '<ol>' + p.wishes.map(function (w) { return '<li><strong>' + esc(w.text) + '</strong>' + (w.why ? ' &middot; Why I want it: ' + esc(w.why) : '') + '</li>'; }).join("") + '</ol>'
    : '<p>(Still deciding. A scout is honest about that.)</p>';
  html += '<h2>Things I Changed My Mind About</h2>';
  html += p.changed.length
    ? '<ul>' + p.changed.map(function (c) { return '<li>' + esc(c.text) + '</li>'; }).join("") + '</ul>'
    : '<p>None yet. I am growing into my list.</p>';
  html += '<h2>Good Things I Did This Year</h2>';
  html += deeds.length
    ? '<ul>' + deeds.map(function (d) { return '<li>' + esc(d.text) + '</li>'; }).join("") + '</ul>'
    : '<p>See my Elf Reports, filed at the North Pole all year.</p>';
  html += '<p>Thank you, Santa. Merry Christmas!</p><p>Signed, <strong>' + esc(p.name) + '</strong>, ' + rankName(p.xp) + '</p>' +
    '<p>Sparkle XP earned: ' + p.xp + ' &middot; Chapters completed by the team: ' + completedCount() + ' of ' + CHAPTERS.length + '</p>';
  document.getElementById("printLetter").innerHTML = html;
}

// ---------- Overlays ----------
function closeOverlay() {
  const ov = document.getElementById("overlay");
  ov.classList.add("hidden");
  ov.innerHTML = "";
  if (reactionTimer) { clearTimeout(reactionTimer); reactionTimer = null; }
}

function sparkleField() {
  let html = '<div class="cel-sparkles">';
  const pos = [[8, 10], [86, 8], [4, 48], [90, 46], [12, 82], [84, 84], [48, 4], [30, 90], [70, 92]];
  const cols = ["#ffd166", "#fff3c4", "#ff9f5a", "#ffe29a"];
  pos.forEach(function (p, i) {
    html += '<span style="position:absolute;left:' + p[0] + '%;top:' + p[1] + '%;width:' + (i % 2 ? 20 : 14) + 'px;height:' + (i % 2 ? 20 : 14) + 'px;animation-delay:' + (i * 0.22) + 's">' + sparkSVG(cols[i % 4]) + '</span>';
  });
  return html + '</div>';
}

function showCelebration(ch, playerIdx, res, note, newLoc) {
  const ov = document.getElementById("overlay");
  const p = state.players[playerIdx];
  let html = '<div class="celebrate-card">' + sparkleField() +
    '<div class="stamp">' + stampSVG() + '</div>' +
    '<div class="cel-elf">' + castSVG("joy", true) + '</div>' +
    '<div class="cel-title">Spark Restored!</div>' +
    '<p class="cel-sub">Chapter ' + ch.id + ': ' + esc(ch.title) + '</p>' +
    '<p class="cel-player">' + esc(p.name) + ' did the mission' + (note ? ': "' + esc(note) + '"' : '.') + '</p>' +
    '<div class="cel-xp">' + sparkSVG("#f2b33d") + '<span id="xpCount">0</span><span style="font-size:22px"> XP</span></div>';
  if (res.rankUp) {
    html += '<div class="medal-wrap">' + medalArt() + '</div>' +
      '<div class="rank-line">New rank: ' + esc(RANKS[res.to].name) + '</div>' +
      '<p class="cel-sub">' + esc(p.name) + ' moved up a rank!' + (res.newSlots ? ' A new wish slot is open in the Letter.' : '') + '</p>';
  } else {
    const next = RANKS[rankIndex(p.xp) + 1];
    html += '<p class="cel-player">' + (next ? 'Next rank: ' + esc(next.name) + ' at ' + next.xp + ' XP. You are at ' + p.xp + '.' : 'Top rank reached!') + '</p>';
  }
  html += '<button class="btn primary big" type="button" id="celebrateClose">Back to Home</button>' +
    '<p class="cel-player" style="margin-top:10px">The Wishlist Star just got a little brighter.</p>' +
    '</div>';
  ov.innerHTML = html;
  ov.classList.remove("hidden");

  const celWho = ch.id % 2 ? "captain" : "joy";
  Sound.sfx("sfx_mission", 0.8);
  if (res.rankUp) {
    setTimeout(function () { Sound.sfx("sfx_medal", 0.75); }, 480);
    setTimeout(function () { Sound.voice(celWho + "_celebrate_02"); }, 1100);
  } else {
    setTimeout(function () { Sound.sfx("sfx_stamp", 0.85); }, 480);
    setTimeout(function () { Sound.voice(celWho + "_celebrate_01"); }, 1100);
  }
  if (newLoc) {
    setTimeout(function () { Sound.sfx("sfx_building", 0.8); }, 900);
  }

  // XP count up
  const counter = document.getElementById("xpCount");
  const start = performance.now();
  const dur = 900;
  function tick(now) {
    const t = Math.min(1, (now - start) / dur);
    const val = Math.round(XP_CHAPTER * (1 - Math.pow(1 - t, 3)));
    if (counter) counter.textContent = val;
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  document.getElementById("celebrateClose").addEventListener("click", function () {
    closeOverlay();
    showView("home");
  });
}

const REPORT_REACTIONS = {
  kind: ["Ooh, that is a warm one! I felt the Star go bzzt in a good way. Stamped!", "Kind on purpose! Mrs. Claus would raise one eyebrow in approval. I stamped it gold.", "A kind heart report! I am stamping that one in my best ink."],
  helpful: ["You helped before anyone asked. Top level scout work! Stamp, stamp!", "Helpful report received! I did a small happy spin. You missed it. Stamped!", "That is the kind of news the North Pole frames on the wall. Gold stamp for you!"],
  funny: ["Ha! I laughed so hard my hat fell off. It does that. Stamped Very Silly!", "Report filed under Very Silly! Captain will smile. I will make sure of it.", "That is funny! I am telling the reindeer. They need the laugh. Stamped!"],
  proud: ["Proud of that one? Good! I am proud of it too. Big gold stamp!", "That is a proud report. The Star felt that spark for sure. Stamped!", "Big moment, big spark! Keep them coming, Scout!"]
};

function showReaction(type, playerIdx, res) {
  const ov = document.getElementById("overlay");
  const p = state.players[playerIdx];
  const lines = REPORT_REACTIONS[type] || REPORT_REACTIONS.kind;
  const line = lines[Math.floor(Math.random() * lines.length)];
  let html = '<div class="react-card">' +
    '<div class="react-elf">' + castSVG("joy", true) + '</div>' +
    '<div class="bubble">' + esc(line) + '<span class="bubble-tail"></span></div>' +
    '<p class="cel-sub" style="margin-top:12px">+' + XP_REPORT + ' Sparkle XP for ' + esc(p.name) + '  |  Joy stamped it</p>';
  if (res && res.rankUp) {
    html += '<div class="medal-wrap">' + medalArt() + '</div><div class="rank-line">New rank: ' + esc(RANKS[res.to].name) + '</div>';
  }
  html += '<button class="btn primary big" type="button" id="reactClose">Thanks, elf!</button></div>';
  ov.innerHTML = html;
  ov.classList.remove("hidden");
  if (res && res.rankUp) {
    Sound.sfx("sfx_medal", 0.75);
    Sound.voice("joy_celebrate_02");
  } else {
    const rIdx = ((state.reports.length - 1) % 6 + 6) % 6 + 1;
    Sound.voice("joy_log_0" + rIdx);
  }
  document.getElementById("reactClose").addEventListener("click", closeOverlay);
  reactionTimer = setTimeout(closeOverlay, 6000);
}

// ---------- Daily Spark and Logbook ----------
const DAY_MS = 86400000;
const DAILY_START = "2026-12-24";
const DAILY_END = "2027-12-25";
let calYear = null;
let calMonth = null;
let calSelected = null;

function isoToUTC(iso) { const p = iso.split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function addDays(iso, n) { return new Date(isoToUTC(iso) + n * DAY_MS).toISOString().slice(0, 10); }
function dayNumber(iso) { return Math.round(isoToUTC(iso) / DAY_MS); }
function dayIndex(iso) { return dayNumber(iso) - dayNumber(DAILY_START); }
function monthLabel(y, m) {
  return new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", year: "numeric" });
}

const ROSE_PROMPTS = [
  { g: "Rose here! What made your heart go squish today?", l: "And what new thing did you learn? I am learning everything, starting with socks." },
  { g: "What is one yummy or happy thing from today? I like yummy things.", l: "Teach me something! What did today teach you?" },
  { g: "Tell me one thing that made you smile, even a tiny smile.", l: "What is a fact you learned? I will add it to my big-girl brain." },
  { g: "Who was kind to you today? Rose wants to know.", l: "What did you find out today that you did not know before?" },
  { g: "What is the best thing in your day? Mine was a marshmallow.", l: "What did you practice today? I practiced tying my bow. It is still crooked." },
  { g: "Name one thing you are glad about right now.", l: "What did someone teach you today? I learn a lot from Ace. Mostly bad things." },
  { g: "What made today feel cozy?", l: "What is one small thing you learned? Small things count. I am small." },
  { g: "What is something you would like to say thank you for?", l: "What new word or idea did you meet today? I met a new sock. It was under the couch." },
  { g: "Find one good thing that happened today. It can be small like me.", l: "What did you learn about the world today? I learned snow is cold. Again." },
  { g: "Who or what are you happy to have in your life today?", l: "What did you learn by trying something today? Trying is my whole job." },
  { g: "What is one thing that went right today?", l: "What mistake taught you something today? Mistakes are just lessons in a silly hat." },
  { g: "What is something nice you saw or heard today?", l: "What did you learn from a book, a person, or a screen today?" },
  { g: "What is one thing you want to remember about today?", l: "And what is one new thing you want to remember forever?" },
  { g: "What is the best sound you heard today?", l: "What is the best idea you heard today?" },
  { g: "What is one thing you are thankful for that is not a toy?", l: "What did you learn to do better today? I am better at hopping. Slightly." },
  { g: "Tell me one sweet thing from today. I collect sweet things.", l: "Tell me one smart thing you learned today. I collect those too." },
  { g: "What is something you are glad you tried?", l: "What did that try teach you? Rose needs to know." },
  { g: "What made you laugh today?", l: "What is something true you learned today?" },
  { g: "What is one thing that felt like a hug today?", l: "What is one thing that made your brain grow today?" },
  { g: "What is the tastiest thing you are grateful for today?", l: "What is the coolest fact you learned today?" },
  { g: "Who made your day a little brighter?", l: "What did you learn from them? Rose is taking notes. In crayon." },
  { g: "What is one thing in your home you are happy about?", l: "What did you learn about your home today? I learned our couch eats socks." },
  { g: "What is something you are proud of from today?", l: "What did you learn while doing it? I am proud of my bow. I learned it falls off." },
  { g: "What is one thing outside that you are glad about today?", l: "What did you learn about outside today? I learned wind is bossy." },
  { g: "What is a tiny happy moment from today?", l: "And what is a tiny new fact from today?" },
  { g: "What do you want to say thank you for tonight?", l: "And what do you want to learn more about tomorrow?" }
];

const ACE_PROMPTS = [
  { g: "Ace here! What was the best snack or happy thing today?", l: "What did you learn? I learned my hat is crooked. It is a style." },
  { g: "Name one thing you are grateful for. Make it a good one.", l: "Now teach me something. I am new at this. Very new." },
  { g: "What made you grin today? Even a sneaky grin counts.", l: "What is one thing you learned today? I learned not to eat snow from the yellow pile." },
  { g: "Who or what deserved a thank you today?", l: "What did you learn from them? I learn from Captain. He talks a lot." },
  { g: "What is one thing that went better than expected today?", l: "What did it teach you? I expected my hat to fall off. It did." },
  { g: "Tell me something good that happened today. I like good stuff.", l: "Tell me something new you know now. I did not know anything this morning." },
  { g: "What made today fun, even for one minute?", l: "What did you learn in that minute? I learn fast when there is a snack." },
  { g: "What is one thing you are happy is in your life?", l: "What did you learn about it today? I learned my hat fits Rose better. Do not tell her." },
  { g: "What is a small win from today? Small wins are my favorite.", l: "What did you learn from that win? I learned 'almost' is not 'done'." },
  { g: "What is one thing that made you feel warm and fuzzy today?", l: "What new thing did your brain grab today?" },
  { g: "What is something you are glad you have?", l: "What is something you learned that surprised you? I was surprised that socks are not snacks." },
  { g: "What is the best thing you saw today?", l: "What is the best thing you learned today?" },
  { g: "Tell me one thing about today you want to keep.", l: "Tell me one thing about today you want to tell someone." },
  { g: "What is one thing you are grateful for that is a little weird?", l: "What is one weird thing you learned today? Weird things are the best things." },
  { g: "What made you happy before school or after school today?", l: "What did you learn in between? I learn most things in between." },
  { g: "What is one kind thing someone did for you today?", l: "What did you learn from watching them?" },
  { g: "What is something you are glad you did today?", l: "What did doing it teach you? I did a somersault. I learned my hat falls off upside down too." },
  { g: "What is one thing that tasted great today?", l: "What is one thing that sounded interesting today?" },
  { g: "What is a good thing that came from today?", l: "What is a good thing you learned today?" },
  { g: "Who is someone you are glad to know?", l: "What did you learn from them? I am glad to know Rose. She shares her snacks. Sometimes." },
  { g: "What is one thing you are happy to see every day?", l: "What did you learn about it today?" },
  { g: "What is one thing you are grateful to your family for today?", l: "What did your family teach you today? Mine taught me not to put socks in my hat." },
  { g: "What is something that made you feel brave today?", l: "What did you learn about being brave? I learned brave is small. Sometimes it is just asking." },
  { g: "What is one thing you would do again tomorrow?", l: "What did you learn that will help you tomorrow?" },
  { g: "What is one thing you want to cheer about tonight?", l: "What is one thing you want to figure out tomorrow?" },
  { g: "Tell me one good thing from today. Big or tiny.", l: "And tell me one thing you learned. I will write it on my hat. I mean in my head." }
];

const ROSE_REACT = {
  g: [
    "Ooh, {g}! I like that. I am putting it in my bow pocket so I never lose it.",
    "I love that! {g}. I am going to tell my bow. It will wiggle.",
    "{g}? That is a very good thing to be grateful for. My heart is doing a wiggle.",
    "I am writing that down: {g}. In crayon, so it is official."
  ],
  l: [
    "You learned something new: {l}. Wow. Now I am learning it too. From you.",
    "You learned {l}! I wrote it in my notebook. In crayon, so it is official.",
    "Whoa, {l}. That is a big fact for a small elf like me to carry.",
    "{l}! I did not know that. Now I do. I am so tall inside now."
  ]
};

const ACE_REACT = {
  g: [
    "{g}! Good one. I am putting it in my hat for later. It is a big hat. It can hold it.",
    "Ooh, {g}. I like that. I am grateful for snacks and now I am grateful for this too.",
    "{g}? That is a keeper. I will remember it while my hat is crooked.",
    "Nice! {g}. I am writing that in my brain with a big crayon."
  ],
  l: [
    "You learned something new: {l}. Now I know it too. We are both smart. Mostly you.",
    "Whoa. {l}. I am going to tell Captain. He will nod. He only nods once, so it counts.",
    "{l}! I learned something today too. I learned that you learned that. My head is full.",
    "I did not know that! {l}. I am going to practice it tomorrow. Or the day after. Probably."
  ]
};

const CAPTAIN_DAILY = [
  "Captain here. Good log, Scout. Noticing good things and learning new ones is what scouts do.",
  "Captain here. Noted and approved. A scout who writes things down grows taller inside. Even if the hat stays crooked.",
  "Well done, Scout. You listened, you learned, and you wrote it down. That is the whole job.",
  "Captain here. That is a strong log. Grateful hearts and busy brains make steady scouts."
];

const JOY_STAMPS = [
  "Joy stamped it with the little gold star. It is drying. Hold still.",
  "Joy stamps the page: LOGGED. With a tiny star. I never miss.",
  "Joy stamped it twice. One for the log, one for the cheer.",
  "Joy here! Stamp, stamp! Another night in the Logbook. I love this job."
];

const DAILY_EXTRAS = [
  { kind: "Riddle", text: "I have hands but no arms. I show you the time. What am I?", answer: "A clock." },
  { kind: "Kind task", text: "Hold a door open for someone today.", answer: "" },
  { kind: "Spot the elf", text: "Find Santa's Workshop on the Map. Is its door brown or blue?", answer: "Brown, with a little gold knob." },
  { kind: "Joke", text: "Why did the elf sit on the clock?", answer: "Because he wanted to be on time!" },
  { kind: "Riddle", text: "I am white and cold and fall from the sky. You can build a friend from me. What am I?", answer: "Snow." },
  { kind: "Kind task", text: "Say thank you to someone who helps you every day.", answer: "" },
  { kind: "Spot the elf", text: "Look at Rose on the Home screen. What is on her head?", answer: "A great big pink bow." },
  { kind: "Joke", text: "What do elves learn at school?", answer: "The elf-abet!" },
  { kind: "Riddle", text: "The more you take, the more you leave behind. What are they?", answer: "Footsteps." },
  { kind: "Kind task", text: "Put away one thing that is not yours.", answer: "" },
  { kind: "Spot the elf", text: "Look at Ace. Is his hat straight or crooked?", answer: "Crooked. Very crooked." },
  { kind: "Joke", text: "What did the snowman say to the other snowman?", answer: "Do you smell carrots?" },
  { kind: "Riddle", text: "I have a tail and a head, but no body. What am I?", answer: "A coin." },
  { kind: "Kind task", text: "Give a real compliment to someone in your family.", answer: "" },
  { kind: "Spot the elf", text: "How many wish slots do you start with in your letter?", answer: "Three." },
  { kind: "Joke", text: "What do you call a snowman with a six pack?", answer: "An abdominal snowman!" },
  { kind: "Riddle", text: "What has to be broken before you can use it?", answer: "An egg." },
  { kind: "Kind task", text: "Let someone else pick first today.", answer: "" },
  { kind: "Spot the elf", text: "Find the Letter Vault on the Map. Is its roof flat or round?", answer: "Round, like a dome." },
  { kind: "Joke", text: "What do reindeer say before telling a joke?", answer: "This is going to be sleigh-ry!" },
  { kind: "Riddle", text: "What gets wetter as it dries?", answer: "A towel." },
  { kind: "Kind task", text: "Help clear the table without being asked.", answer: "" },
  { kind: "Spot the elf", text: "Look at Captain. What color is his coat?", answer: "Deep blue, with gold buttons." },
  { kind: "Joke", text: "Why was the snowman looking through the carrots?", answer: "He was picking his nose!" },
  { kind: "Riddle", text: "What has many keys but cannot open a single door?", answer: "A piano." },
  { kind: "Kind task", text: "Tell a friend one thing you like about them.", answer: "" },
  { kind: "Spot the elf", text: "How many buildings are on the North Pole map?", answer: "Twelve." },
  { kind: "Joke", text: "Why are Christmas trees so good at sewing?", answer: "They are great with needles!" }
];

function promptFor(pi, date) {
  const pool = pi === 0 ? ROSE_PROMPTS : ACE_PROMPTS;
  const idx = ((dayIndex(date) % pool.length) + pool.length) % pool.length;
  return pool[idx];
}

function extraFor(date) {
  const idx = ((dayIndex(date) % DAILY_EXTRAS.length) + DAILY_EXTRAS.length) % DAILY_EXTRAS.length;
  return DAILY_EXTRAS[idx];
}

function getEntry(date, pi) {
  const day = state.daily[date];
  const e = day && day["p" + pi];
  return (e && e.g && e.l) ? e : null;
}

function dayHasAny(date) { return !!(getEntry(date, 0) || getEntry(date, 1)); }
function dayHasBoth(date) { return !!(getEntry(date, 0) && getEntry(date, 1)); }

function totalLoggedDays() {
  return Object.keys(state.daily).filter(dayHasAny).length;
}

function logStreak() {
  let cur = todayStr();
  if (!dayHasAny(cur)) cur = addDays(cur, -1);
  let n = 0;
  while (dayHasAny(cur) && cur >= DAILY_START) { n++; cur = addDays(cur, -1); }
  return n;
}

function clipText(s, max) {
  let t = String(s).trim().replace(/\s+/g, " ");
  if (t.length > max) t = t.slice(0, max - 1).trim() + "...";
  return t;
}

function tidyPhrase(raw, isLearn) {
  let t = clipText(raw, 58).replace(/[.!?]+$/, "");
  if (isLearn) {
    t = t.replace(/^(?:today\s+)?i\s+(?:have\s+|also\s+)?learned\s+(?:that\s+)?/i, "");
    t = t.replace(/^that\s+/i, "");
  } else {
    t = t.replace(/^(?:i\s+am\s+|i'm\s+)?(?:grateful|thankful)\s+for\s+/i, "");
    t = t.replace(/^i\s+(?:am\s+)?(?:grateful|thankful)\s+/i, "");
    t = t.replace(/^that\s+/i, "");
  }
  t = t.trim();
  if (!t) t = clipText(raw, 58).replace(/[.!?]+$/, "");
  return t;
}

function capFirst(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// Fill a reaction template. A phrase that starts the sentence gets a capital letter;
// a phrase in the middle of a sentence keeps its own casing.
function fillReaction(tpl, token, phrase) {
  const at = tpl.indexOf(token);
  const before = at > 0 ? tpl.slice(0, at).trim() : "";
  const startsSentence = at === 0 || /[.!?]$/.test(before);
  const fixed = startsSentence ? capFirst(phrase) : phrase;
  return tpl.slice(0, at) + fixed + tpl.slice(at + token.length);
}

function buildDailyReaction(pi, date, g, l) {
  const lineIdx = ((dayIndex(date) + (pi ? 5 : 0)) % 4 + 4) % 4;
  const baby = pi === 0 ? ROSE_REACT : ACE_REACT;
  const gT = tidyPhrase(g, false);
  const lT = tidyPhrase(l, true);
  return {
    baby: fillReaction(baby.g[lineIdx], "{g}", gT) + " " + fillReaction(baby.l[lineIdx], "{l}", lT),
    captain: CAPTAIN_DAILY[lineIdx],
    joy: JOY_STAMPS[lineIdx]
  };
}

function saveDaily(date, pi, g, l) {
  if (date > todayStr() || date < DAILY_START || date > DAILY_END) return;
  if (getEntry(date, pi)) return;
  if (!state.daily[date]) state.daily[date] = {};
  state.daily[date]["p" + pi] = { g: g, l: l, date: date, react: buildDailyReaction(pi, date, g, l) };
  let res = null;
  const xpKey = date + "|" + pi;
  if (!state.dailyXp[xpKey]) {
    state.dailyXp[xpKey] = true;
    res = awardXP(pi, XP_DAILY);
  }
  const badgesBefore = earnedBadgeIds();
  saveState();
  calSelected = date;
  render();
  const babyKey = pi === 0 ? "rose" : "ace";
  const reactIdx = ((dayIndex(date) + pi * 3) % 6 + 6) % 6 + 1;
  Sound.sfx("sfx_log", 0.8);
  Sound.voice(babyKey + "_log_0" + reactIdx, 1, { after: "captain_log_0" + reactIdx, afterVol: 0.92, then: babyKey + "_celebrate_01", thenVol: 0.85 });
  announceBadges(badgesBefore);
  const el = document.getElementById("daily-" + date + "-" + pi);
  if (el && el.scrollIntoView) el.scrollIntoView({ block: "center" });
  if (res && res.rankUp) {
    showRankOverlay(pi, res);
  } else {
    const babyName = pi === 0 ? "Rose" : "Ace";
    toast(babyName + " learned something new! +" + XP_DAILY + " XP for " + state.players[pi].name + ".");
  }
}

function showRankOverlay(pi, res) {
  const ov = document.getElementById("overlay");
  const p = state.players[pi];
  ov.innerHTML = '<div class="celebrate-card">' + sparkleField() +
    '<div class="cel-elf">' + castSVG(pi === 0 ? "rose" : "ace", true) + '</div>' +
    '<div class="cel-title">Rank Up!</div>' +
    '<div class="medal-wrap">' + medalArt() + '</div>' +
    '<div class="rank-line">' + esc(p.name) + ' is now ' + esc(RANKS[res.to].name) + '</div>' +
    '<p class="cel-sub">' + esc(p.name) + ' moved up a rank!' + (res.newSlots ? ' A new wish slot is open in the Letter.' : '') + '</p>' +
    '<button class="btn primary big" type="button" id="rankClose">Yay!</button></div>';
  ov.classList.remove("hidden");
  Sound.sfx("sfx_medal", 0.75);
  Sound.voice((pi === 0 ? "rose" : "ace") + "_celebrate_02");
  document.getElementById("rankClose").addEventListener("click", closeOverlay);
}

function stampMiniSVG() {
  return '<svg class="stamp-mini" viewBox="0 0 64 64" aria-hidden="true">' +
    '<circle cx="32" cy="32" r="28" fill="#fffaf0" stroke="#b3202a" stroke-width="3"/>' +
    '<circle cx="32" cy="32" r="22" fill="none" stroke="#b3202a" stroke-width="1.4" stroke-dasharray="2.5 2"/>' +
    '<text x="32" y="29" text-anchor="middle" fill="#b3202a" font-size="10" font-weight="900" font-family="Nunito, Arial, sans-serif">LOGGED</text>' +
    '<path d="' + starPath(32, 41, 8, 3.4, 5, 0) + '" fill="#b3202a"/>' +
    '</svg>';
}

function renderDailyTeaser() {
  const box = document.getElementById("dailyTeaser");
  if (!box) return;
  const today = todayStr();
  const e0 = getEntry(today, 0), e1 = getEntry(today, 1);
  const p1 = state.players[0].name, p2 = state.players[1].name;
  let html = '<div class="kicker">Daily Spark</div>';
  if (e0 && e1) {
    html += '<h3>Both kids logged tonight</h3><p>Rose and Ace are glowing. The Star got <strong>+' + (XP_DAILY * 2) + ' Sparkle XP</strong> tonight.</p>' +
      '<button class="btn" type="button" data-goto-view="log">Open the Logbook</button>';
  } else {
    html += '<h3>Two questions tonight</h3><p>Rose has a question for ' + esc(p1) + '. Ace has a question for ' + esc(p2) + '.</p>' +
      '<div class="spark-dots"><span class="' + (e0 ? 'on' : '') + '">Rose' + (e0 ? ' done' : ' waiting') + '</span><span class="' + (e1 ? 'on' : '') + '">Ace' + (e1 ? ' done' : ' waiting') + '</span></div>' +
      '<button class="btn primary" type="button" data-goto-view="log">Answer Your Baby Elf (+' + XP_DAILY + ' XP)</button>';
  }
  box.innerHTML = html;
}

function dailyCardHTML(date, pi) {
  const baby = pi === 0 ? "rose" : "ace";
  const babyName = pi === 0 ? "Rose" : "Ace";
  const p = state.players[pi];
  const pr = promptFor(pi, date);
  const entry = getEntry(date, pi);
  const idBase = "daily-" + date + "-" + pi;
  let h = '<div class="paper daily-card ' + baby + '" id="' + idBase + '">' +
    '<div class="daily-head"><div class="daily-avatar">' + castSVG(baby) + '</div><div>' +
    '<div class="daily-name">' + babyName + ' asks <span>' + esc(p.name) + '</span></div>' +
    '<div class="daily-role">' + babyName + '\'s kid  |  ' + (date === todayStr() ? "Tonight" : prettyDate(date)) + '</div></div></div>';
  if (entry) {
    h += '<div class="log-entry">' +
      '<div class="log-quote"><span class="log-q-label">Grateful for</span>' + esc(entry.g) + '</div>' +
      '<div class="log-quote"><span class="log-q-label">Learned today</span>' + esc(entry.l) + '</div>' +
      '<div class="beat-speech ' + baby + '"><div class="who-art">' + castSVG(baby) + '</div><div class="say"><span class="who">' + babyName + '</span>' + esc(entry.react.baby) + '</div></div>' +
      '<div class="beat-speech captain"><div class="who-art">' + castSVG("captain") + '</div><div class="say"><span class="who">Captain</span>' + esc(entry.react.captain) + '</div></div>' +
      '<div class="joy-stamp">' + stampMiniSVG() + '<div><strong>Joy stamps it:</strong> ' + esc(entry.react.joy) + '</div></div>' +
      '</div>';
  } else {
    h += '<form data-daily-form="' + date + '|' + pi + '" class="stack">' +
      '<label for="' + idBase + '-g">' + esc(pr.g) + '</label>' +
      '<textarea id="' + idBase + '-g" name="g" rows="2" maxlength="120" required placeholder="I am grateful for..."></textarea>' +
      '<label for="' + idBase + '-l">' + esc(pr.l) + '</label>' +
      '<textarea id="' + idBase + '-l" name="l" rows="2" maxlength="120" required placeholder="Today I learned..."></textarea>' +
      '<button class="btn primary" type="submit">Tell ' + babyName + ' (+' + XP_DAILY + ' XP)</button></form>';
  }
  return h + '</div>';
}

// Keep whatever a kid typed but has not sent yet, so filing one log never wipes the other.
let logDrafts = {};
function captureLogDrafts() {
  document.querySelectorAll("form[data-daily-form]").forEach(function (f) {
    const parts = f.dataset.dailyForm.split("|");
    if (getEntry(parts[0], +parts[1])) return;
    f.querySelectorAll("textarea, input").forEach(function (el) {
      const k = f.dataset.dailyForm + "|" + el.name;
      if (el.value) logDrafts[k] = el.value; else delete logDrafts[k];
    });
  });
}
function restoreLogDrafts(root) {
  if (!root) return;
  root.querySelectorAll("form[data-daily-form]").forEach(function (f) {
    f.querySelectorAll("textarea, input").forEach(function (el) {
      const k = f.dataset.dailyForm + "|" + el.name;
      if (logDrafts[k] && !el.value) el.value = logDrafts[k];
    });
  });
}

function renderLog() {
  const view = document.getElementById("view-log");
  if (!view) return;
  captureLogDrafts();
  const today = todayStr();
  if (calSelected === null) calSelected = today;
  if (calYear === null) { calYear = +today.slice(0, 4); calMonth = +today.slice(5, 7) - 1; }

  const daysTotal = totalLoggedDays();
  document.getElementById("dailySummary").innerHTML =
    '<strong>' + logStreak() + '</strong> night streak  &middot;  <strong>' + daysTotal + '</strong> ' + (daysTotal === 1 ? 'day' : 'days') + ' in the Logbook  &middot;  <strong>' + teamXP() + '</strong> team Sparkle XP';

  // tiny daily extra
  const ex = extraFor(today);
  document.getElementById("dailyExtra").innerHTML =
    '<div class="kicker">Today\'s Tiny Extra</div>' +
    '<div class="chip-row"><span class="chip type">' + esc(ex.kind) + '</span></div>' +
    '<p class="extra-text">' + esc(ex.text) + '</p>' +
    (ex.answer
      ? '<button class="btn small" type="button" data-reveal-extra>Show answer</button><p class="extra-answer hidden" id="extraAnswer">' + esc(ex.answer) + '</p>'
      : '<p class="extra-answer">Did you do it? Tell Captain at dinner. Kind acts count even when nobody stamps them.</p>');

  // tonight's cards
  const cardsBox = document.getElementById("dailyCards");
  cardsBox.innerHTML = dailyCardHTML(today, 0) + dailyCardHTML(today, 1);
  restoreLogDrafts(cardsBox);

  // calendar
  document.getElementById("calMonth").textContent = monthLabel(calYear, calMonth);
  const firstDow = new Date(Date.UTC(calYear, calMonth, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(calYear, calMonth + 1, 0)).getUTCDate();
  let grid = '';
  for (let i = 0; i < firstDow; i++) grid += '<span class="cal-blank"></span>';
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const inRange = iso >= DAILY_START && iso <= DAILY_END && iso <= today;
    const any = inRange && dayHasAny(iso);
    const both = inRange && dayHasBoth(iso);
    const cls = ['cal-day'];
    if (!inRange) cls.push('off');
    if (iso === today) cls.push('today');
    if (iso === calSelected) cls.push('sel');
    if (both) cls.push('has-both');
    else if (any) cls.push('has-one');
    grid += '<button class="' + cls.join(' ') + '" type="button" data-cal-day="' + iso + '"' + (inRange ? '' : ' disabled') + ' aria-label="' + prettyDate(iso) + (any ? ', logged' : ', not logged') + '">' + d + (any ? '<i class="dot"></i>' : '') + '</button>';
  }
  document.getElementById("calGrid").innerHTML = grid;
  const prev = addDays(calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-01', -1);
  const next = addDays(calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-28', 5);
  document.getElementById("calPrev").disabled = prev < '2026-12-01';
  document.getElementById("calNext").disabled = next > '2027-12-31';

  // selected day detail
  const detail = document.getElementById("calDetail");
  if (calSelected === today) {
    detail.innerHTML = '<p class="muted small center">Tap any day with a dot to read what each kid wrote. Missed a night? Tap that day to fill it in.</p>';
  } else {
    let dh = '<h3 class="detail-title">' + prettyDate(calSelected) + '</h3>';
    const futureOrOff = calSelected > today || calSelected < DAILY_START || calSelected > DAILY_END;
    if (futureOrOff) {
      dh += '<p class="muted">That night is not open yet. Come back on the day.</p>';
    } else {
      if (calSelected === addDays(today, -1) && !dayHasAny(calSelected)) {
        dh += '<p class="muted small">Missed last night? No problem. Fill it in now. Nothing is ever lost.</p>';
      }
      dh += '<div class="detail-cards">' + dailyCardHTML(calSelected, 0) + dailyCardHTML(calSelected, 1) + '</div>';
    }
    detail.innerHTML = dh;
    restoreLogDrafts(detail);
  }

  // year sky
  const total = dayNumber(DAILY_END) - dayNumber(DAILY_START) + 1;
  const cols = 13;
  let lit = 0, stars = '';
  for (let k = 0; k < total; k++) {
    const iso = addDays(DAILY_START, k);
    const logged = dayHasAny(iso);
    if (logged) lit++;
    const col = k % cols, row = Math.floor(k / cols);
    const j1 = Math.sin((k + 1) * 12.9898) * 43758.5453; const j2 = Math.sin((k + 1) * 78.233) * 12543.123;
    const jx = (j1 - Math.floor(j1) - 0.5) * 9;
    const jy = (j2 - Math.floor(j2) - 0.5) * 6;
    const x = (18 + col * 24.5 + jx).toFixed(1);
    const y = (16 + row * 14.2 + jy).toFixed(1);
    if (logged) {
      stars += '<circle cx="' + x + '" cy="' + y + '" r="7" fill="#ffd166" opacity=".22"/>' +
        '<path d="' + starPath(+x, +y, 5.6, 2.4, 5, 0) + '" fill="#ffe29a" stroke="#f0b23e" stroke-width=".7"/>';
    } else {
      stars += '<circle cx="' + x + '" cy="' + y + '" r="1.5" fill="#3f4f8c" opacity=".85"/>';
    }
  }
  const todayIdx = dayIndex(today);
  let todayRing = '';
  if (todayIdx >= 0 && todayIdx < total) {
    const tc = todayIdx % cols, tr = Math.floor(todayIdx / cols);
    const tx = (18 + tc * 24.5).toFixed(1), ty = (16 + tr * 14.2).toFixed(1);
    todayRing = '<circle cx="' + tx + '" cy="' + ty + '" r="9.5" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="3 2.5" opacity=".9"/>';
  }
  let skyStars = '';
  const bgSpots = [[14, 40], [322, 30], [40, 120], [300, 160], [22, 240], [316, 270], [50, 340], [292, 380], [150, 8], [230, 22], [12, 420], [318, 430]];
  bgSpots.forEach(function (s, i) { skyStars += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + (i % 3 === 0 ? 2 : 1.2) + '" fill="#fff" opacity=".5"/>'; });
  document.getElementById("yearSky").innerHTML =
    '<svg viewBox="0 0 334 446" role="img" aria-label="Year sky with ' + lit + ' stars lit">' +
    '<defs><linearGradient id="sky' + (++uidCounter) + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d24"/><stop offset="1" stop-color="#1b2f6e"/></linearGradient></defs>' +
    '<rect width="334" height="446" rx="14" fill="#0b1436"/>' + skyStars + todayRing + stars +
    '<text x="167" y="438" text-anchor="middle" fill="#aebbe8" font-size="10" font-family="Nunito, Arial, sans-serif">dashed ring = tonight  |  gold star = a night in your Logbook</text>' +
    '</svg>';
  document.getElementById("skyCaption").textContent = lit + ' of ' + total + ' nights are shining in your sky.';
}

// ---------- Snow ----------
(function snow() {
  const canvas = document.getElementById("snow");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, flakes = [], raf = null;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(18, Math.min(44, Math.round(w / 10)));
    flakes = [];
    for (let i = 0; i < count; i++) {
      flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.55, ph: Math.random() * 6.28, drift: (Math.random() - 0.5) * 0.3 });
    }
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.ph += 0.02; f.y += f.v; f.x += Math.sin(f.ph) * 0.3 + f.drift * 0.3;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      if (f.x < -4) f.x = w + 4; else if (f.x > w + 4) f.x = -4;
      ctx.globalAlpha = 0.25 + 0.5 * (f.r / 3.2);
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function loop() { draw(); raf = requestAnimationFrame(loop); }
  resize();
  window.addEventListener("resize", function () { resize(); if (reduce) draw(); });
  if (reduce) { draw(); return; }
  loop();
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; }
    else if (!raf) loop();
  });
})();

// ---------- Events ----------
// Audio starts after the first tap or key press, as phone browsers require.
document.addEventListener("pointerdown", function () { Sound.unlock(); }, true);
document.addEventListener("click", function () { Sound.unlock(); }, true);
document.addEventListener("keydown", function () { Sound.unlock(); }, true);

// One soft tap for every button, link, summary, or map building.
const NO_TAP_SELECTOR = "#readPlay, #readPause, #readStop, #soundBtn, #celebrateClose, #reactClose, #rankClose, #printBtn, [data-open-chapter], [data-goto-view], form button[type=submit], .tab[data-view='log'], #comparePanel button";
document.addEventListener("click", function (e) {
  if (!state.sound) return;
  const b = e.target.closest("button, a, summary, .bld");
  if (!b || b.disabled) return;
  if (b.matches(NO_TAP_SELECTOR) || b.closest(NO_TAP_SELECTOR)) return;
  Sound.tap();
});

["setupP1", "setupP2"].forEach(function (id) {
  const el = document.getElementById(id);
  if (el) el.addEventListener("input", syncSetupCastNames);
});

document.getElementById("soundBtn").addEventListener("click", function () {
  state.sound = !state.sound;
  saveState();
  if (!state.sound) stopReading();
  updateSoundBtn();
  if (state.sound) Sound.tap();
  toast(state.sound ? "Sound is on." : "Sound is off.");
});

// Read to me controls on a chapter page
document.addEventListener("click", function (e) {
  const b = e.target.closest("#readPlay, #readPause, #readStop");
  if (!b || !state.sound) return;
  if (b.id === "readPlay") {
    if (readState && readState.chapterId === readerChapterId && readState.paused) resumeReading();
    else startReading(0);
  } else if (b.id === "readPause") {
    pauseReading();
  } else if (b.id === "readStop") {
    stopReading();
  }
});

document.getElementById("startBtn").addEventListener("click", function () {
  const p1 = document.getElementById("setupP1").value.trim();
  const p2 = document.getElementById("setupP2").value.trim();
  state.elfName = "Captain";
  if (p1) state.players[0].name = p1;
  if (p2) state.players[1].name = p2;
  state.setupDone = true;
  saveState();
  render();
  showView("home");
  Sound.tap();
  toast("Welcome aboard! Chapter 1 is waiting on Home.");
});

document.querySelectorAll(".tab").forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (btn.dataset.view === "chapters") { readerChapterId = null; }
    showView(btn.dataset.view);
    if (btn.dataset.view !== "log") Sound.tap();
  });
});

document.getElementById("homeElfBtn").addEventListener("click", function () {
  document.getElementById("elfBubbleText").textContent = HOME_ELF_LINES[elfTapIdx % HOME_ELF_LINES.length];
  elfTapIdx++;
  document.getElementById("homeElfArt").innerHTML = castSVG(elfTapIdx % 2 ? "joy" : "captain", true);
  Sound.tap();
});

document.getElementById("readerBack").addEventListener("click", function () {
  showView("chapters");
});

// Open chapter buttons (home teaser, chapter list, map info)
document.addEventListener("click", function (e) {
  const opener = e.target.closest("[data-open-chapter]");
  if (!opener) return;
  openChapter(+opener.dataset.openChapter);
});

// Page turn sound on chapter open is skipped to keep taps quiet.

// Map building taps
document.getElementById("mapArt").addEventListener("click", function (e) {
  const g = e.target.closest(".bld");
  if (!g) return;
  const loc = g.getAttribute("data-loc");
  mapSelected = loc;
  const lit = new Set(CHAPTERS.filter(function (ch) { return state.completed[ch.id]; }).map(function (ch) { return ch.location; }));
  document.getElementById("mapArt").innerHTML = mapHTML(lit) +
    '<div class="map-legend"><span>' + lit.size + ' of ' + LOCATIONS.length + ' places lit</span><span>Tap a building</span></div>';
  renderMapInfo();
  Sound.tap();
});

// Chapter completion
document.addEventListener("submit", function (e) {
  const form = e.target.closest("form[data-complete]");
  if (!form) return;
  e.preventDefault();
  const id = +form.dataset.complete;
  if (state.completed[id]) return;
  const ch = CHAPTERS.find(function (c) { return c.id === id; });
  const playerIdx = +(form.querySelector('[name="player"]:checked') || { value: 0 }).value;
  const note = form.querySelector('[name="note"]').value.trim();
  const badgesBefore = earnedBadgeIds();
  const streakBefore = streak();
  const locWasLit = CHAPTERS.some(function (c) { return c.location === ch.location && state.completed[c.id]; });
  state.completed[id] = { player: playerIdx, note: note, date: todayStr() };
  const res = awardXP(playerIdx, XP_CHAPTER);
  saveState();
  render();
  const newLoc = !locWasLit;
  showCelebration(ch, playerIdx, res, note, newLoc);
  announceBadges(badgesBefore);
  const streakAfter = streak();
  if (streakAfter > streakBefore && streakAfter >= 3 && (streakAfter === 3 || streakAfter % 5 === 0)) {
    setTimeout(function () { Sound.sfx("sfx_streak", 0.85); toast("Chapter streak: " + streakAfter + " in a row!"); }, 1500);
  }
});

// Report form
document.getElementById("reportForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const playerIdx = +document.getElementById("reportPlayer").value;
  const type = document.getElementById("reportType").value;
  const text = document.getElementById("reportText").value.trim();
  if (!text) return;
  const badgesBefore = earnedBadgeIds();
  state.reports.push({ id: Date.now(), player: playerIdx, type: type, text: text, date: todayStr() });
  const res = awardXP(playerIdx, XP_REPORT);
  saveState();
  document.getElementById("reportText").value = "";
  render();
  showReaction(type, playerIdx, res);
  announceBadges(badgesBefore);
});

// Letter: add wish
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
  const badgesBefore = earnedBadgeIds();
  p.wishes.push({ text: text, why: why });
  state.letterChanges++;
  const res = awardXP(letterPlayer, XP_LETTER);
  saveState();
  document.getElementById("wishText").value = "";
  document.getElementById("wishWhy").value = "";
  render();
  Sound.sfx("sfx_sparkle", 0.5);
  announceBadges(badgesBefore);
  if (res.rankUp) toast("New rank: " + RANKS[res.to].name + "! A new wish slot opened.");
  else toast("Wish added to your living letter. +" + XP_LETTER + " XP.");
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
    const badgesBefore0 = earnedBadgeIds();
    const item = p.wishes.splice(i, 1)[0];
    p.changed.push(item);
    state.letterChanges++;
    const res = awardXP(letterPlayer, XP_LETTER);
    saveState(); render();
    Sound.sfx("sfx_sparkle", 0.5);
    announceBadges(badgesBefore0);
    toast(res.rankUp ? "New rank: " + RANKS[res.to].name + "! A new wish slot opened." : "Retired with honors to Changed My Mind. +" + XP_LETTER + " XP.");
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
  Sound.sfx("sfx_seal", 0.85);
  window.print();
});

document.getElementById("saveNamesBtn").addEventListener("click", function () {
  const a = document.getElementById("setP1").value.trim();
  const b = document.getElementById("setP2").value.trim();
  if (a) state.players[0].name = a;
  if (b) state.players[1].name = b;
  saveState(); render();
  toast("Names saved.");
});

document.getElementById("resetBtn").addEventListener("click", function () {
  if (!window.confirm("Reset everything? All chapters, XP, reports, badges, and letters on this device will be erased. This cannot be undone.")) return;
  const sound = state.sound;
  localStorage.removeItem(SAVE_KEY);
  state = defaultState();
  state.sound = sound;
  letterPlayer = 0;
  mapSelected = null;
  readerChapterId = null;
  saveState();
  render();
  showView("home");
  window.scrollTo({ top: 0 });
});

// ---------- Daily Spark events ----------
document.addEventListener("submit", function (e) {
  const form = e.target.closest("form[data-daily-form]");
  if (!form) return;
  e.preventDefault();
  const parts = form.dataset.dailyForm.split("|");
  const date = parts[0];
  const pi = +parts[1];
  const g = form.querySelector('[name="g"]').value.trim();
  const l = form.querySelector('[name="l"]').value.trim();
  if (!g || !l) return;
  form.querySelectorAll("textarea, input").forEach(function (el) {
    delete logDrafts[form.dataset.dailyForm + "|" + el.name];
    el.value = "";
  });
  saveDaily(date, pi, g, l);
});

document.getElementById("view-log").addEventListener("click", function (e) {
  const reveal = e.target.closest("[data-reveal-extra]");
  if (reveal) {
    const ans = document.getElementById("extraAnswer");
    if (ans) {
      const hidden = ans.classList.toggle("hidden");
      reveal.textContent = hidden ? "Show answer" : "Hide answer";
      Sound.tap();
    }
    return;
  }
  const dayBtn = e.target.closest("[data-cal-day]");
  if (dayBtn && !dayBtn.disabled) {
    calSelected = dayBtn.getAttribute("data-cal-day");
    renderLog();
    Sound.tap();
    const detail = document.getElementById("calDetail");
    if (detail) {
      const top = detail.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: Math.max(0, top) });
    }
  }
});

document.getElementById("calPrev").addEventListener("click", function () {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderLog();
  Sound.tap();
});

document.getElementById("calNext").addEventListener("click", function () {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderLog();
  Sound.tap();
});

document.addEventListener("click", function (e) {
  const go = e.target.closest("[data-goto-view]");
  if (!go) return;
  const targetView = go.getAttribute("data-goto-view");
  showView(targetView);
  if (targetView !== "log") Sound.tap();
});

// Close overlay when tapping the dark backdrop (not the card)
document.getElementById("overlay").addEventListener("click", function (e) {
  if (e.target.id === "overlay") closeOverlay();
});

// ---------- Voice compare panel (open any page with ?compare=1) ----------
function initComparePanel() {
  if (!/[?&]compare=1/.test(location.search)) return;
  const rows = [
    { elf: "joy", name: "Joy", file: "ch01_04_joy.mp3" },
    { elf: "rose", name: "Rose", file: "ch01_05_rose.mp3" },
    { elf: "ace", name: "Ace", file: "ch01_06_ace.mp3" }
  ];
  let cur = null;
  const box = document.createElement("div");
  box.id = "comparePanel";
  box.className = "compare-panel";
  box.innerHTML = '<div class="cp-head"><strong>Voice compare</strong><button type="button" class="cp-close" aria-label="Close voice compare">' + uiIcon("x") + '</button></div>' +
    rows.map(function (r) {
      return '<div class="cp-row"><span class="cp-name">' + r.name + '</span>' +
        '<button type="button" class="btn small cp-btn" data-cp="compare/before_' + r.elf + '.mp3">Before</button>' +
        '<button type="button" class="btn small primary cp-btn" data-cp="story/' + r.file + '">After</button></div>';
    }).join("") +
    '<p class="cp-note">Chapter 1 lines. Before is the old pitch-shifted clip. After is the new clip at native pitch.</p>';
  document.body.appendChild(box);
  box.addEventListener("click", function (e) {
    if (e.target.closest(".cp-close")) {
      if (cur) { try { cur.pause(); } catch (err) { /* ignore */ } cur = null; }
      box.remove();
      return;
    }
    const b = e.target.closest("[data-cp]");
    if (!b) return;
    if (cur) { try { cur.pause(); } catch (err) { /* ignore */ } }
    try {
      cur = new Audio(AUDIO_BASE + b.getAttribute("data-cp"));
      cur.volume = 1;
      const pr = cur.play();
      if (pr && pr.catch) pr.catch(function () { /* ignore */ });
    } catch (err) { cur = null; }
  });
}

render();
maybeHomeGreeting();
loadStoryManifest();
initComparePanel();
