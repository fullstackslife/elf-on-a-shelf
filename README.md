# Elf on a Shelf: The Case of the Fading Wishlist Star

An illustrated storybook game for two kids (ages 8 and 11) on a phone. Static web page: no login, no backend, no accounts. Open it and play.

## The story

Santa's Wishlist Star is fading because letters to Santa get written once and never updated. Kids change all year, and Santa never hears about it. So four North Pole elves move in for the year, and the players build a **living letter** together, one chapter at a time. Every completed chapter restores one spark of the Star and lights one building in the North Pole village. Finish all 75 chapters and the Star reaches full glow on Christmas Day.

## The elves

- **Captain** is the leader. He takes Santa's orders and opens each chapter with its mission.
- **Joy** is the scout. She files reports, brings the cheer, and stamps everything.
- **Rose** is a baby elf in training. She belongs to Player 1 and asks Player 1 a question every night.
- **Ace** is a baby elf in training with a crooked hat. He belongs to Player 2 and asks Player 2 a question every night.

## How to play

1. **Set up once.** Enter the two kids' names (defaults: Player 1 and Player 2). Rose belongs to Player 1 and Ace belongs to Player 2. Names can be changed anytime in Scout Settings at the bottom of Home.
2. **Read the current chapter.** Home shows the next episode. Tap "Read Chapter" to open the parchment storybook page: a night scene of the place, narrated beats, Captain, Joy, Rose and Ace speaking in bubbles, then one mission. Chapters 1 to 10 have a line from all four elves. After that, Captain opens each chapter and Joy closes it.
3. **Complete it.** Pick who did the mission, add an optional note, and get 20 Sparkle XP plus a "Received at the North Pole" stamp, sparkles, and an XP count up.
4. **File Elf Reports anytime.** Reports are worth 10 XP and Joy reacts to each one with a stamp. Kind and helpful reports appear in that player's letter under "Good Things I Did This Year" by themselves.
5. **Grow the letter.** Each player has their own living letter on Santa stationery. You start with 3 wish slots and earn one more slot at each new rank, up to 7. Wishes can be added, reordered, removed, or retired to "Changed My Mind" instead of being deleted. Letter changes earn 5 XP.
6. **Level up.** Sparkle XP earns ranks: Elf Spotter, Junior Scout, Letter Keeper, Star Scout, North Pole Scout, and Santa's Right Hand. A rank up gets a medal moment.
7. **Light the map and earn badges.** Completing a chapter at a location lights that building on the village map with color, a warm glow, and its name. Tap a lit building to see its name and chapter. Nothing is ever taken away: no lost points, no naughty meter, no punishment for missed days.
8. **Do the Daily Spark.** On the Log tab, each kid answers their baby elf every night: one thing they are grateful for and one thing they learned. Rose asks Player 1, Ace asks Player 2. Each baby elf has 26 rotating prompts in their own voice. After a log, the baby elf replies using what the kid wrote, Captain adds a line, and Joy stamps it. A full log earns 10 Sparkle XP for that kid. Missed nights cost nothing, and any past night can be filled in. A tiny daily extra (riddle, joke, spot the elf, or kind task) rotates by date for both kids.
9. **Open the Logbook.** The calendar shows the year with a dot for each logged night, plus streak and total days. Tap any day to read what each kid wrote. The Year Sky turns every logged night into a gold star in a night sky.

## Saves and old saves

Everything is stored in one localStorage key, `elf-on-a-shelf-save-v1`. Saves from the first two builds load without loss. The old "elf name" field is kept but no longer shown; the cast is always Captain, Joy, Rose, and Ace. New fields for daily logs are added on load.

## The schedule

- **Prologue:** December 24, 2026 (Chapter 1)
- **Weekly chapters:** every Monday, December 28, 2026 through November 29, 2027 (Chapters 2 to 50)
- **Finale:** daily chapters, December 1 through December 25, 2027 (Chapters 51 to 75)

Chapters unlock on their date. Locked chapters are visible but cannot be opened early. Missed chapters stay available forever.

## How it works

- Plain static files: `index.html`, `styles.css`, `app.js`, and `chapters.js` (the 75 chapters, story beats, and the schedule engine). No build step and no dependencies. Display fonts load from Google Fonts with system fallbacks.
- Captain, Joy, Rose, and Ace use painted renders (640x861 jpg, under 60 KB each) in `assets/elves/`, shown in one rounded navy tile with a thin gold rim everywhere they appear; if a picture fails to load, a navy circle with the elf's first letter shows in its place. The rest of the art is painted in the same style and lives in `assets/art/`: Mrs. Claus (`mrs.jpg`), the Vault Keeper (`keeper.jpg`), Blitzen the reindeer (`blitzen.jpg`), the Wishlist Star (`star.png`), the gold medal (`medal.png`), the 12-building village map (`map.jpg`, with 12 invisible tap hotspots and name labels over the buildings), the night banner (`night.png`), and eight badges (`badge-*.png`). Small SVG icons (tabs, buttons, stamp, report icons, Year Sky) stay as icons. A light canvas draws falling snow.
- Sound is on by default (the speaker button in the header mutes it, and the choice is saved). Audio starts after the first tap on the page so phone browsers allow it. Clips are short ElevenLabs recordings shipped in `assets/audio/` as mono mp3 files: four voices for Captain, Joy, Rose, and Ace, a fifth narrator voice (Lily) for storyteller lines, plus twelve sound effects (sparkle, stamp, medal, bells, page turn, tap, mission accepted, log saved, building lit, letter sealed, badge earned, streak milestone). All clips are loudness-matched. State-tied home greetings play on the first Home view: a chapter is waiting, a log is filed, the Star got brighter, or a streak is going. No external audio hosts. If a clip fails to load, the game stays silent and keeps working.
- **Read to me.** All 75 chapters are voiced scenes, every line plus the mission. Their story pages have a Read to me bar (play, pause, stop). It plays one line at a time, highlights the line, and scrolls to it, ending on the mission box. Silent reading always works, and a chapter without a voiced scene would show no bar at all. Scene clips are mono 32kbps mp3 files in `assets/audio/story/`, loaded only when played (`preload="none"`), with `manifest.json` listing each line's file, speaker, and text. The narrator voice also voices Mrs. Claus, the Vault Keeper, and Blitzen. To hear the old voices next to the new ones, open any page with `?compare=1` (for example `index.html?compare=1`). A small panel gives Before and After buttons for one Joy line, one Rose line, and one Ace line. Before is the old pitch-shifted clip (ffmpeg rubberband, kept in `assets/audio/compare/`); After is the new clip at native ElevenLabs pitch. No elf clip is pitch-shifted now; all elf voices are ElevenLabs library voices played at native pitch, and the player never changes playbackRate or pitch.
- All progress is saved in the browser's localStorage under one key (`elf-on-a-shelf-save-v1`) on the device you play on. Older saves from the first build load without loss. Nothing is sent anywhere.
- The Reset Save button in Scout Settings erases everything on that device, with a confirmation first.
- The Letter tab has a print view: tap "See and Print My Letter" and only the letter prints.

## Running it

Open `index.html` in a browser, or serve the folder with any static host (for example GitHub Pages). The `.nojekyll` file is included so GitHub Pages serves the files as-is.
