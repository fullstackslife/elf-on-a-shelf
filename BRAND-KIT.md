# Elf on a Shelf: Brand Kit and Storyline

The brand and story bible for "Elf on a Shelf: Operation Glow-Up."
This is the one script both sides work from. Muse owns this file and the
chapter rework in chapters.js. The elf chat owns the build and the voices.
Painted renders live in assets/brand/. Elf portraits and voices live in
assets/elves/ and assets/audio/.

## The hook

Santa has TWO lists. Everyone knows the wishlist. The other one is the one
that matters:

**The Did-It List.**

The Star does not run on wishes. Wishes are cheap, any kid can make forty
before breakfast, and a wish lights nothing. The Star runs on Did-Its:
things a kid actually did. Tried it. Practiced it. Fell off it. Got back
on it. Every Did-It lights one spark. Santa's plan to save the Star is
called **Operation Glow-Up**: the Star glows up exactly as fast as the
kids level up, and not one spark faster.

## The villain

**Gimble the Gimme Gremlin.** Gimble lives in the Star's glass dome and
eats its glow. His whole power is one word: "Gimme." Every time a kid says
gimme instead of doing the thing, Gimble gets fatter and the Star gets
dimmer. His lines are the comedy of the game: "Why practice? Just put it
on the list. Santa is basically a delivery guy." The kids never beat him
by being good. They beat him by out-doing him, one Did-It at a time, until
he is too weak to do anything but sulk. In the finale he is not destroyed,
he is bored and outnumbered, and he quits. Nobody lectures him. He just
loses.

## The four elves

Classic scout elf dolls, always: red suits, white pointed collars, white
cuffs, tall red cone hats with white bands, rosy cheeks. Same four faces
in every render, left to right in team-hero.webp:

- **Captain** (boy, blue eyes): the lead scout. Carries the rolled letter.
  Calm, in charge, narrates the big story moments. His rule runs the game:
  "No receipt, no brag."
- **Joy** (girl, blue eyes, red lips): the lantern carrier and the team's
  reporter. She files the reports and stamps every one: CERTIFIED DID-IT.
  Brightest voice, first to celebrate.
- **Ace** (boy, brown eyes, medium skin): Player 2's baby elf. Points at
  the sky, runs the Daily Spark, child voice, quick and funny.
- **Rose** (girl, brown eyes, deeper skin, red lips): Player 1's baby elf.
  Keeper of the clipboard and the Logbook, which is now the Book of Proof.
  Child voice, notices the kind and quiet things.

## How the game plays now

- Elf reports are **Official Brag Reports**. Kids are normally told not to
  brag. Here bragging is the job, but you can only brag about something
  you did, and an elf has to have seen it.
- Mission names are game names: **Side Quests** (small Did-Its), **Boss
  Levels** (the big scary try), **Rematches** (the Not Yet list, things
  that beat you in round one).
- The most valuable play in the game is failing and going again. The
  badge says it: **"Fell Down. Got Up. Filed It."** A Rematch win is
  worth double, and the elves say so every time.
- The **Book of Proof** (the year Logbook) saves every Did-It in the kid's
  own words. On a bad day the game's answer is "read your proof": a list
  of hard things you already did. Confidence comes from their own
  evidence, never from empty praise. Elf praise is always about a
  specific thing the kid did.
- The letter writes itself out of the Did-It List: "Dear Santa, here is
  what I DID this year." Sections: I Am Proud I, I Worked Hard At, I Have
  Not Got It Yet And I Am Still Going, My Next Quest Is. The wishlist is
  a small postscript, max 3, and each wish attaches to a quest: "I would
  love a telescope, because my quest is learning the moon." Santa brings
  tools for quests, not just stuff.

## Look

- Palette: deep North Pole green, scout red, Star gold, cream paper, with
  the navy-and-gold rounded frames already used for elf portraits in game.
- Every painted render uses golden bokeh light, snow, and one clear star
  moment. No text inside any render; words live in the page, never in
  the art.
- The emblem (assets/brand/emblem.webp) is the app icon and logo mark:
  one elf face in a gold ring on deep green, star above the hat.

## Key art and where it goes

- `team-hero.webp`: Home screen hero. The whole team in the village under
  a bright Star. The promise of the game in one picture.
- `fading-star-vault.webp`: Chapter 1 and the story opening. The team
  finds the Star dim inside its glass dome, and something has been
  snacking on the glow.
- `letter-vault.webp`: Letter page. Captain reads a living letter by
  lantern light, the Star glowing beside him.
- `hero-solo.webp`: Setup and welcome screens. Captain waving by the
  village signpost under the Star.
- `portrait.webp`: Talking-elf moments, greetings, and report
  confirmations.
- `emblem.webp`: App icon, favicon source, loading and seal graphics.

## Storyline

Premise: the Star is fading and Gimble is fat. Santa sends his four best
scouts to one family for a full year on Operation Glow-Up. Each chapter,
the kids file Brag Reports, run Side Quests, take on Boss Levels, and
call Rematches. Every Did-It goes on the Did-It List, into the Book of
Proof, and up into the Star as one more spark.

Shape of the year: weekly chapters, daily in December. Winter opens the
case and meets Gimble. Spring is training, first Rematches, and Gimble's
counterattacks (he hides practice gear, he whispers at Boss Levels).
Summer is quest season at the Pole. Autumn is the production crunch and
Gimble's last big gimme push. The December finale relights the Star spark
by spark, the Did-It letter is sealed on Christmas Eve, Gimble quits on
Christmas morning, and the team reports to Santa in person.

Rules of the world: points are never taken away, there is no naughty
meter, a missed week is a paused story and never a lost one, wishes are
allowed but they are the postscript and never the plot, and trying again
always beats getting it first try. Captain's line, word for word, is the
thesis: "A wish is just a goal that has not gotten out of bed yet."

## The chapter rework (Muse's side)

Light touch, on purpose. The 75 chapters keep their schedule, locations,
cast, and shape. What changes in the beats:

- "Wishlist Star" becomes the Star that runs on Did-Its. Operation
  Glow-Up is named by Captain in Chapter 1.
- Gimble is introduced in Chapter 1 and returns roughly every fifth
  chapter, plus the finale, always funny, never scary.
- Wish language becomes Did-It language: reports are Brag Reports, the
  Logbook is the Book of Proof, letter beats point at the new sections.
- Mission types keep their codes; their in-story names are Side Quests,
  Boss Levels, and Rematches.

Voice baseline, counted from the current chapters.js in the repo on
2026-12-24: 339 spoken lines, 37,327 characters, about 500 per chapter.
The rework targets the same length plus the new Gimble, Did-It, quest,
and letter lines. Muse delivers the reworked chapters.js with its own
exact character count in the commit message, and the ElevenLabs project
cap gets set from that count.

RE-VOICE BUDGET (Brian, 2026-12-24): the story rework re-voices changed
lines only, line by line, never whole chapters and never all 75. Hard
cap for the rework re-voice: 15,000 characters total. Only 27 current
lines mention wishes (3,539 characters); the Gimble, Did-It, quest, and
letter additions budget inside the same 15,000.

VOICE RULE (learned the hard way, 2026-12-24): never pitch-shift a clip
to make a voice younger or brighter. Pitch shifting is what made Joy and
Ace sound robotic. Every voice is generated at native pitch with its own
voice: Joy is Emma, Ace is Ryan, Rose is Jessica. If a voice sounds off,
regenerate it with a different voice, do not filter the clip.
VERIFIED 2026-12-24: Brian listened to the before and after clips at
?compare=1 and passed all three after voices. These voices are locked.
Do not regenerate them in the rework except for lines whose text
actually changes.

## Voice and sound

- Captain narrates, Joy files and celebrates, Ace and Rose react as the
  kids' own scouts. Gimble, when voiced, is small, wheezy, and put out.
- Short lines only, written the way the elves talk in the chapters.
- Sounds stay warm and small: sleigh bells for a finished chapter, a soft
  chime for a spark, a rubber stamp thump for CERTIFIED DID-IT, paper
  and pencil for letter changes. Nothing loud, nothing scary, off switch
  always visible.
