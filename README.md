# Elf on a Shelf: The Case of the Fading Wishlist Star

An illustrated storybook game for two kids (ages 8 and 11) on a phone. Static web page: no login, no backend, no accounts. Open it and play.

## The story

Santa's Wishlist Star is fading because letters to Santa get written once and never updated. Kids change all year, and Santa never hears about it. So the elf stays on as Scout Trainer, and the players build a **living letter** together, one chapter at a time. Every completed chapter restores one spark of the Star and lights one building in the North Pole village. Finish all 75 chapters and the Star reaches full glow on Christmas Day.

## How to play

1. **Set up once.** Name your elf and the two players (defaults: Player 1 and Player 2). Names can be changed anytime in Scout Settings at the bottom of Home.
2. **Read the current chapter.** Home shows the next episode. Tap "Read Chapter" to open the parchment storybook page: a night scene of the place, narrated beats, the elf and other characters speaking in bubbles, then one mission.
3. **Complete it.** Pick who did the mission, add an optional note, and get 20 Sparkle XP plus a "Received at the North Pole" stamp, sparkles, and an XP count up.
4. **File Elf Reports anytime.** Reports are worth 10 XP and your elf reacts to each one. Kind and helpful reports appear in that player's letter under "Good Things I Did This Year" by themselves.
5. **Grow the letter.** Each player has their own living letter on Santa stationery. You start with 3 wish slots and earn one more slot at each new rank, up to 7. Wishes can be added, reordered, removed, or retired to "Changed My Mind" instead of being deleted. Letter changes earn 5 XP.
6. **Level up.** Sparkle XP earns ranks: Elf Spotter, Junior Scout, Letter Keeper, Star Scout, North Pole Scout, and Santa's Right Hand. A rank up gets a medal moment.
7. **Light the map and earn badges.** Completing a chapter at a location lights that building on the village map with color, a warm glow, and its name. Tap a lit building to see its name and chapter. Nothing is ever taken away: no lost points, no naughty meter, no punishment for missed days.

## The schedule

- **Prologue:** December 24, 2026 (Chapter 1)
- **Weekly chapters:** every Monday, December 28, 2026 through November 29, 2027 (Chapters 2 to 50)
- **Finale:** daily chapters, December 1 through December 25, 2027 (Chapters 51 to 75)

Chapters unlock on their date. Locked chapters are visible but cannot be opened early. Missed chapters stay available forever.

## How it works

- Plain static files: `index.html`, `styles.css`, `app.js`, and `chapters.js` (the 75 chapters, story beats, and the schedule engine). No build step and no dependencies. Display fonts load from Google Fonts with system fallbacks.
- All art is drawn in SVG: one elf character (the face of the game), Mrs. Claus, the Vault Keeper, Blitzen the reindeer, the Wishlist Star, 12 village buildings, badges, and icons. No emoji icons and no image files. A light canvas draws falling snow.
- Sound is a gentle WebAudio tone set with no audio files. It is off by default. The speaker button in the header turns it on and off, and the choice is saved.
- All progress is saved in the browser's localStorage under one key (`elf-on-a-shelf-save-v1`) on the device you play on. Older saves from the first build load without loss. Nothing is sent anywhere.
- The Reset Save button in Scout Settings erases everything on that device, with a confirmation first.
- The Letter tab has a print view: tap "See and Print My Letter" and only the letter prints.

## Running it

Open `index.html` in a browser, or serve the folder with any static host (for example GitHub Pages). The `.nojekyll` file is included so GitHub Pages serves the files as-is.
