# Elf on a Shelf: The Case of the Fading Wishlist Star

A Christmas themed elf reporting game for kids (built for ages 8 and 11), in the same spirit as Fluffy Bunnies: a static web page, mobile first, no login, no backend, no accounts. Just open it and play.

## The story

Santa's Wishlist Star is fading because letters to Santa get written once and never updated. Kids change all year, and Santa never hears about it. So the elf stays on as Scout Trainer, and the players build a **living letter** together, one chapter at a time. Every completed chapter restores one spark of the Star. Finish all 75 chapters and the Star reaches full glow on Christmas Day, with the finished letter sealed and delivered.

## How to play

1. **Set up once.** Name your elf and the two players (defaults: Player 1 and Player 2). Names can be changed anytime in Scout Settings on the Home tab.
2. **Do the current chapter.** Home shows the chapter you are on: a short story, a North Pole location, and one mission. Missions rotate between Elf Reports, Kindness, Letter updates, and Fun and Silly challenges.
3. **Complete it.** Pick which player did the mission, add an optional note, and collect 20 Sparkle XP.
4. **File Elf Reports anytime.** Reports are worth 10 XP. Kind and helpful reports automatically appear in that player's letter under "Good Things I Did This Year."
5. **Grow the letter.** Each player has their own living letter. You start with 3 wish slots and earn one more slot at each new rank, up to 7. Wishes can be added, reordered, removed, or retired to the "Changed My Mind" list instead of being deleted. Letter changes earn 5 XP.
6. **Level up.** Sparkle XP earns ranks: Elf Spotter, Junior Scout, Letter Keeper, Star Scout, North Pole Scout, and Santa's Right Hand.
7. **Light the map and earn badges.** Completing chapters lights up 12 North Pole locations, fills the Star meter, and unlocks team badges. Nothing is ever taken away: no lost points, no naughty meter, no punishment for missed days.

## The schedule

The campaign runs for a full year: weekly chapters, then daily chapters for the December finale.

- **Prologue:** December 24, 2026 (Chapter 1)
- **Weekly chapters:** every Monday, December 28, 2026 through November 29, 2027 (Chapters 2 to 50)
- **Finale:** daily chapters, December 1 through December 25, 2027 (Chapters 51 to 75)

Chapters unlock on their date. Locked chapters are visible but cannot be opened early. Missed chapters stay available forever, so you can always catch up at your own pace.

## How it works

- Plain static files: `index.html`, `styles.css`, `app.js`, and `chapters.js` (the 75 chapters and the schedule engine). No build step, no dependencies, no external fonts, images, or scripts.
- All progress is saved in the browser's localStorage under one key (`elf-on-a-shelf-save-v1`) on the device you play on. Nothing is sent anywhere. Playing on a different phone or browser starts a fresh save.
- The Reset Save button in Scout Settings erases everything on that device, with a confirmation first.
- The Letter tab has a print view: tap "See and Print the Finished Letter" and only the letter prints, ready to leave out for Santa.

## Running it

Open `index.html` in a browser, or serve the folder with any static host (for example GitHub Pages). The `.nojekyll` file is included so GitHub Pages serves the files as-is.
