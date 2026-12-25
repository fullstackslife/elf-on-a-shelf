// Elf on a Shelf: Operation Glow-Up
// Chapter data and schedule engine. No backend, no network, just data.
// Cast: Captain (leader), Joy (scout and stamp keeper), Rose (baby elf, player 1), Ace (baby elf, player 2).
// Schedule: prologue 2026-12-24, weekly Mondays 2026-12-28 to 2027-11-29,
// then daily finale chapters 2027-12-01 to 2027-12-25. Total 75 chapters.

const LOCATIONS = [
  "Santa's Workshop",
  "Letter Vault",
  "Reindeer Stables",
  "Sleigh Dock",
  "Star Observatory",
  "Candy Cane Kitchen",
  "Toy Testing Lab",
  "Wrapping Room",
  "Nice List Library",
  "Elf Dormitory",
  "Snow Globe Garden",
  "Sleigh Bell Tower"
];

// Mission types: REPORT, KINDNESS, LETTER, FUN
// Each chapter has beats: [who, text]. Who is narrator, captain, joy, rose, ace, mrs, keeper, reindeer, or gimble.
// Text can use {elf} (Captain), {p1}, and {p2} to insert names.
const CHAPTER_DATA = [
  {
    title: "The Night the Star Flickered",
    type: "REPORT",
    location: "Santa's Workshop",
    beats: [
      ["narrator", "It is Christmas Eve at the North Pole. The snow is deep. The elves are busy. And high above the Workshop, one big star is in trouble."],
      ["captain", "Scouts! Captain here. Santa gave me the orders himself. See that big star flickering up there? It runs on Did-Its, and it is running low."],
      ["narrator", "The Star glows bright when kids DO things: try, practice, finish, fall down, get up. It flickers when kids only wish. A wish lights nothing. A Did-It lights a spark."],
      ["joy", "I am Joy! I file the Brag Reports and I stamp things. CERTIFIED DID-IT is my favorite stamp. I even have a stamp for stamps."],
      ["rose", "I am Rose! I am small and I am in training. My bow is bigger than my head. I am learning from you this year!"],
      ["ace", "I am Ace! My hat is crooked and my shoes are on the wrong feet. I am in training too. I will learn from you!"],
      ["captain", "Here is the plan. Santa calls it Operation Glow-Up. Every week I bring one mission. Do it, really do it, and the Star gets one spark back. Twelve cozy places around the Pole light up too."],
      ["gimble", "Or, hear me out. Just say gimme. Gimme is easier. Gimme is faster. Why DO the thing when you can wish for the thing?"],
      ["captain", "That wheeze in the dome is Gimble, the Gimme Gremlin. He eats the Star's glow, one gimme at a time. We do not feed him."],
      ["narrator", "Somewhere in the Workshop, a small bell rings once. The Star flickers again, as if it is listening."],
      ["captain", "Tonight is mission one. It is easy, and it matters the most. Ready?"]
    ],
    story: "It is Christmas Eve at the North Pole. The snow is deep. The elves are busy. And high above the Workshop, one big star is in trouble. The Star glows bright when kids DO things: try, practice, finish, fall down, get up. It flickers when kids only wish. A wish lights nothing. A Did-It lights a spark. Somewhere in the Workshop, a small bell rings once. The Star flickers again, as if it is listening.",
    mission: "File your very first Elf Report. Tap Reports, pick your name, then write one thing that changed for you this year. Something you like now that you did not like before. Then tap Send."
  },
  {
    title: "Boots by the Door, Star on Low",
    type: "KINDNESS",
    location: "Candy Cane Kitchen",
    beats: [
      ["narrator", "Christmas Day has come and gone. The tree is down. The cookies are gone. Everyone at the North Pole is a little sleepy, except the Star. The Star is wide awake and still dim."],
      ["narrator", "So the elves are packing presents by lantern light. It looks very dramatic. It is also terrible for wrapping. A teddy bear just got three arms."],
      ["rose", "Yesterday you gave the Star its first spark! I felt it in my bow. It went wiggle wiggle."],
      ["narrator", "Mrs. Claus walks into the Candy Cane Kitchen with a tray of cocoa and one eyebrow already raised."],
      ["mrs", "A spark grows faster when a kind act is done on purpose. Not by accident. On purpose. Hold a door for someone. Let someone else pick the movie without a full trial."],
      ["mrs", "That is the whole secret. It is not even a secret. I tell everyone."],
      ["ace", "I tried to be kind on purpose once. I shared my cookie. Then I ate it back. I am still learning."],
      ["captain", "Your orders for this week: one kind act, on purpose. Joy will take your report and stamp it."],
      ["joy", "And I do love a good stamp. Go on, Scouts. Make somebody's day bigger."]
    ],
    story: "Christmas Day has come and gone. The tree is down. The cookies are gone. Everyone at the North Pole is a little sleepy, except the Star. The Star is wide awake and still dim. So the elves are packing presents by lantern light. It looks very dramatic. It is also terrible for wrapping. A teddy bear just got three arms. Mrs. Claus walks into the Candy Cane Kitchen with a tray of cocoa and one eyebrow already raised.",
    mission: "Do one kind act today, on purpose. Then file an Elf Report about it. Tap Reports, pick Kind or Helpful, and tell Captain what happened."
  },
  {
    title: "The Letter Vault Opens",
    type: "LETTER",
    location: "Letter Vault",
    beats: [
      ["narrator", "Deep under the Workshop is a big round door with a golden keyhole. This is the Letter Vault. Every letter ever sent to Santa lives here, in its own little drawer."],
      ["narrator", "The Vault Keeper swings the door open. She is very tall. She wears a coat covered in pockets. Every pocket holds a pencil."],
      ["keeper", "Ah. The new Scouts. Welcome. Your drawer is open. It has room inside. Letters are not carved in stone. Letters are allowed to grow up when you do."],
      ["captain", "Last year you wrote one letter and never touched it again. That is how the Star got into this mess. No offense. I did the same thing with my map collection."],
      ["rose", "What is a Did-It? Is it a thing I did? Can I fit inside one?"],
      ["keeper", "A thing you did is proof. A thing you only wished for is a story you have not started yet. Either way, write down what you did."],
      ["joy", "Your letter starts with your Did-Its. Do well and the letter grows with you. Then I stamp every page. CERTIFIED DID-IT!"],
      ["ace", "I wished for a bigger hat. Then it fell over my eyes. Now I practice walking in it every day. That is a Did-It!"],
      ["captain", "Your mission: open the Letter tab and write your first Did-It. Say what you did and why it matters."]
    ],
    story: "Deep under the Workshop is a big round door with a golden keyhole. This is the Letter Vault. Every letter ever sent to Santa lives here, in its own little drawer. The Vault Keeper swings the door open. She is very tall. She wears a coat covered in pockets. Every pocket holds a pencil.",
    mission: "Open the Letter tab and write your first Did-It. Say what you did and why it matters. Then come back and mark this chapter done."
  },
  {
    title: "Hot Cocoa Summit",
    type: "FUN",
    location: "Sleigh Dock",
    beats: [
      ["narrator", "The elves called an emergency meeting at the Sleigh Dock. There was only one item on the list: hot cocoa. Also marshmallows. Also who ate the last cinnamon roll."],
      ["captain", "The summit made two big decisions. First, marshmallows are now a food group. Second, I need to know what you Scouts are really like these days."],
      ["ace", "I voted for extra whipped cream. I do not get a vote. I voted anyway."],
      ["joy", "The reindeer voted for extra whipped cream too. The vote was not close. Dasher wants it in the official record. I stamped it."],
      ["rose", "I do not like cocoa. It is too hot. I just like the little marshmallows. I take them out with my fingers."],
      ["captain", "So tell me something funny. Something that happened at your house. It can be silly. It can be weird. Exaggerate a little. Joy can always tell, but she never minds."],
      ["joy", "Funny reports get read out loud at the Dock. Make us laugh, Scouts!"]
    ],
    story: "The elves called an emergency meeting at the Sleigh Dock. There was only one item on the list: hot cocoa. Also marshmallows. Also who ate the last cinnamon roll.",
    mission: "File a Funny Elf Report about the funniest thing that happened at your house this week. Do your best funny voice when you retell it to someone."
  },
  {
    title: "The Great Sock Mystery",
    type: "REPORT",
    location: "Elf Dormitory",
    beats: [
      ["narrator", "Something strange is happening in the Elf Dormitory. Three single socks have vanished from the laundry. Nobody knows where they went. Nobody ever does."],
      ["joy", "Here is the strange part. The Star dimmed at the exact same moment the socks disappeared. That is probably a coincidence. Probably."],
      ["narrator", "The head of laundry is a very serious elf named Pickles. He has set up a detective board with red string. The string is mostly holding up his socks."],
      ["ace", "I have one sock left. I am not saying where. Fine. My hat ate it."],
      ["captain", "Pickles needs witness statements from every house on the route. That means you, Scouts."],
      ["rose", "Tell us one small mystery at your house! A lost thing! A strange noise! A mess nobody will admit to!"],
      ["captain", "If a pet is a suspect, say so. Pets are almost always the suspect. That is in the manual."],
      ["joy", "Write it all down for me. I will stamp the clues and pin them to the board. I love a good board."]
    ],
    story: "Something strange is happening in the Elf Dormitory. Three single socks have vanished from the laundry. Nobody knows where they went. Nobody ever does. The head of laundry is a very serious elf named Pickles. He has set up a detective board with red string. The string is mostly holding up his socks.",
    mission: "File an Elf Report about one small mystery, mess, or mix-up at home. Give Captain all the clues you have."
  },
  {
    title: "Snowball Training Camp",
    type: "KINDNESS",
    location: "Reindeer Stables",
    beats: [
      ["narrator", "Every winter the Reindeer Stables turn into Snowball Training Camp. There are races. There are forts. There is one reindeer who keeps eating the snowballs."],
      ["joy", "I am not good at snowballs. My arms are short and my hat is heavy. But I am excellent at cheering. Ready? Hooray! Snow! Balls!"],
      ["narrator", "Blitzen trots over with snow on his antlers. He says a good scout notices people. A great scout helps before anyone has to ask."],
      ["rose", "I made a snowball once. It was mostly my mitten. Then it was water. Then I cried a little. Then I had cocoa."],
      ["ace", "I hit Captain with a snowball. He did not even blink. I am a little scared of Captain."],
      ["captain", "This week, keep your eyes open. Someone near you will need a hand. Maybe they drop something. Maybe they look tired. Maybe they are stuck on the top shelf."],
      ["captain", "Help them before they ask. Then tell Joy about it. She will stamp it with the big gold stamp."],
      ["joy", "The big gold stamp! It is my favorite one. Go and earn it, Scouts!"]
    ],
    story: "Every winter the Reindeer Stables turn into Snowball Training Camp. There are races. There are forts. There is one reindeer who keeps eating the snowballs. Blitzen trots over with snow on his antlers. He says a good scout notices people. A great scout helps before anyone has to ask.",
    mission: "Notice someone who could use help. Help them before they ask. Then file a Kind or Helpful Elf Report about what you did."
  },
  {
    title: "The Kindness Post Office",
    type: "KINDNESS",
    location: "Candy Cane Kitchen",
    beats: [
      ["narrator", "In February the North Pole runs a second mail service just for kind words. The sorting table is in the Candy Cane Kitchen, right next to the cocoa."],
      ["joy", "Business is booming! Every time a compliment lands where it was needed, the Star glows a little pink. I checked. Pink! I stamped it."],
      ["captain", "Your mission this week: three real compliments. They have to be specific. Not just 'nice shirt'. Say what is good and why."],
      ["rose", "I told Ace his crooked hat was cool. He smiled so big his hat went straight. For one second."],
      ["ace", "I told Rose her bow was cool. She let me hold it. For one second."],
      ["captain", "Three compliments each. In person. Then send Joy the report."],
      ["joy", "Make them true, Scouts. Kind words should fit the person, like a good hat fits an elf. Mine fits. Most of the time."]
    ],
    story: "In February the North Pole runs a second mail service just for kind words. The sorting table is in the Candy Cane Kitchen, right next to the cocoa.",
    mission: "Give three real compliments today. They have to be specific, not just 'nice shirt.' File a Kind Elf Report when the third one lands."
  },
  {
    title: "Valentine Mix-Up at the Vault",
    type: "LETTER",
    location: "Letter Vault",
    beats: [
      ["narrator", "A valentine meant for a reindeer ended up in a letter drawer. Now Blitzen thinks someone really likes his antlers. The Vault Keeper is holding a very large stamp that says RETURN TO SENDER."],
      ["keeper", "Letters should say what you actually mean right now, not what you meant months ago. This one was addressed to 'the fastest reindeer'. That could be anyone. Well. Not Comet."],
      ["rose", "I drew a heart on my letter. Then I drew another heart. Then I ran out of paper. It was a very loving floor."],
      ["captain", "Your mission: read your letter like it belongs to a stranger. Update one Did-It. Add a new one, sharpen one, or explain the 'why' better."],
      ["ace", "I read my letter like a stranger. The stranger said, 'Ace, what is a big cool thing?' The stranger was right."],
      ["joy", "Then I stamp the page. CERTIFIED DID-IT. No hearts needed. Just clear words. But hearts are nice too."]
    ],
    story: "A valentine meant for a reindeer ended up in a letter drawer. Now Blitzen thinks someone really likes his antlers. The Vault Keeper is holding a very large stamp that says RETURN TO SENDER.",
    mission: "Read your letter like it belongs to a stranger. Update one Did-It: add a new one, sharpen one, or explain the 'why' better. Then mark this chapter done."
  },
  {
    title: "The Compliment Cannon",
    type: "FUN",
    location: "Toy Testing Lab",
    beats: [
      ["narrator", "The Toy Testing Lab built a Compliment Cannon. It fires kind words at grumpy elves. It works. It also knocked over a tower of teddy bears."],
      ["joy", "It is brilliant! It is loud! I got hit in the ear with 'You have lovely elbows.' I have been thinking about my elbows all day."],
      ["narrator", "Quality control says the cannon is safe for home use, as long as everyone wears a smile and nobody aims at the cat."],
      ["rose", "I fired it once. I said 'You are good at jumping!' to Ace. He jumped off a chair to check. He is fine."],
      ["ace", "I fired it at Captain. He said 'Thank you.' Then he took it away. Now it is on the top shelf."],
      ["captain", "Your mission: run a compliment cannon at home. Take turns firing one kind, true thing at each person until everyone has been hit at least twice."],
      ["joy", "Aim carefully, Scouts. Then tell me who got hit the best. I will stamp the score."]
    ],
    story: "The Toy Testing Lab built a Compliment Cannon. It fires kind words at grumpy elves. It works. It also knocked over a tower of teddy bears. Quality control says the cannon is safe for home use, as long as everyone wears a smile and nobody aims at the cat.",
    mission: "Run a compliment cannon at home: take turns firing one kind, true thing at each person until everyone has been hit at least twice. Report how it went."
  },
  {
    title: "Heart-Shaped Snowflakes",
    type: "REPORT",
    location: "Star Observatory",
    beats: [
      ["narrator", "A few snowflakes fell heart-shaped this week. The Observatory elves are pretending that is totally normal. They say the Star makes shapes when it is happy."],
      ["rose", "I caught one on my tongue! It tasted like a regular snowflake. But it made me feel fancy."],
      ["ace", "I caught one too. I tried to keep it in my pocket. It is gone now. It was a very small puddle."],
      ["captain", "The Observatory says the Star is close to another spark. It needs one more story from your house to tip over."],
      ["joy", "A good story! Something this week that made you feel warm, big or small or snack-related. I love the snack-related ones."],
      ["captain", "Your mission: file an Elf Report about a moment this week that made you feel good. Then Joy will stamp it and we will watch the sky."]
    ],
    story: "A few snowflakes fell heart-shaped this week. The Observatory elves are pretending that is totally normal. They say the Star makes shapes when it is happy.",
    mission: "File an Elf Report about a moment this week that made you feel good: big, small, or snack-related. Then watch the sky."
  },
  {
    title: "The Great Thaw Leak",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Even leaders get silly orders sometimes. This week's mission is below."],
      ["narrator", "Spring is leaking into the North Pole, literally. A pipe thawed, the Wrapping Room flooded, and now every present floats, which the elves call 'boat mode.'"],
      ["narrator", "Joy helped bail with a soup ladle and total confidence."],
      ["joy", "Joy, cheering! This one is supposed to be fun, so go have it. Report back for your gold stamp!"]
    ],
    story: "Spring is leaking into the North Pole, literally. A pipe thawed, the Wrapping Room flooded, and now every present floats, which the elves call 'boat mode.' Joy helped bail with a soup ladle and total confidence.",
    mission: "Water challenge: build the best boat you can from stuff at home and float it in a sink or tub. Report whether it sailed or sank with honor."
  },
  {
    title: "Mud Season at the Stables",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. Santa's orders for this week: write it down. Your mission is an Elf Report. Joy has the pencil ready."],
      ["narrator", "The Reindeer Stables in March are ninety percent mud and ten percent reindeer attitude. Dasher refuses to discuss it."],
      ["narrator", "Joy says spring is when everything changes, including what kids want."],
      ["joy", "Joy here! Send me the report and I will stamp it with the gold star. Go on, Scouts!"]
    ],
    story: "The Reindeer Stables in March are ninety percent mud and ten percent reindeer attitude. Dasher refuses to discuss it. Joy says spring is when everything changes, including what kids want.",
    mission: "File an Elf Report: what is one thing you have changed your mind about lately: a food, a hobby, a show, anything?"
  },
  {
    title: "Letters in the Meltwater",
    type: "LETTER",
    beats: [
      ["captain", "Captain speaking. Scouts, a letter is allowed to grow up when you do. This week we update yours."],
      ["narrator", "An old draft letter floated out of the Vault in the meltwater, written by a kid who once asked for a pet dinosaur and nothing else. That kid is now a toy engineer."],
      ["narrator", "The Vault Keeper laughed for a full minute, then filed it under 'Proof Letters Should Update.'"],
      ["joy", "Joy, letter desk! Every update gets a stamp. Every stamp makes the Star a little brighter. Off you go!"]
    ],
    story: "An old draft letter floated out of the Vault in the meltwater, written by a kid who once asked for a pet dinosaur and nothing else. That kid is now a toy engineer. The Vault Keeper laughed for a full minute, then filed it under 'Proof Letters Should Update.'",
    mission: "Move one quest you have outgrown to your 'Changed My Mind' list. It is not deleted. It is retired with honors."
  },
  {
    title: "The First Green Sprout",
    type: "KINDNESS",
    beats: [
      ["captain", "Orders from Santa, Scouts. Somebody near you could use a hand this week. Read the scene, then do the mission."],
      ["narrator", "One green sprout popped up in the Snow Globe Garden, and the whole Pole stopped to look at it like it was a celebrity. Growing things need care before anyone notices them."],
      ["narrator", "So do people, Joy points out."],
      ["joy", "Joy here. Captain will be proud, and I will be loud about it. Finish the mission and tell me how it went!"]
    ],
    story: "One green sprout popped up in the Snow Globe Garden, and the whole Pole stopped to look at it like it was a celebrity. Growing things need care before anyone notices them. So do people, Joy points out.",
    mission: "Take care of something living this week: a plant, a pet, a younger kid, a garden patch. Report what you did."
  },
  {
    title: "Kite Weather, Elf Down",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Even leaders get silly orders sometimes. This week's mission is below."],
      ["narrator", "A spring gust picked up a scout elf and deposited him in a pine tree, where he stayed for an hour doing 'aerial research.' He came down with pine needles in his hat and a brand new respect for wind."],
      ["narrator", "The Star sparked while everyone was laughing."],
      ["joy", "Joy, cheering! This one is supposed to be fun, so go have it. Report back for your gold stamp!"]
    ],
    story: "A spring gust picked up a scout elf and deposited him in a pine tree, where he stayed for an hour doing 'aerial research.' He came down with pine needles in his hat and a brand new respect for wind. The Star sparked while everyone was laughing.",
    mission: "Get outside and fly something: a kite, a paper plane, a frisbee, a very aerodynamic hat. Report your best flight."
  },
  {
    title: "Reindeer Games Tryouts",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Santa's orders this week are silly ones. Read the scene, then do the mission below."],
      ["narrator", "April means Reindeer Games tryouts, and the competition is fierce. Comet is unbeatable at sprinting and terrible at stopping."],
      ["narrator", "Joy is judging the human division, which the reindeer invented just for you."],
      ["joy", "Joy here! Do the silly thing, then tell me all about it. I will stamp it with the giggle stamp!"]
    ],
    story: "April means Reindeer Games tryouts, and the competition is fierce. Comet is unbeatable at sprinting and terrible at stopping. Joy is judging the human division, which the reindeer invented just for you.",
    mission: "Hold your own Reindeer Games at home: a race, a balance challenge, and a longest-jump contest. Report the most ridiculous result."
  },
  {
    title: "Blitzen's Training Diary",
    type: "REPORT",
    beats: [
      ["captain", "Captain speaking. Scouts, this week we need a report from your house. Read the scene, then do the mission below."],
      ["narrator", "Blitzen keeps a training diary, and it mostly says 'ran fast, ate hay, ran fast again.' Joy says even reindeer write things down so they can see themselves improve."],
      ["narrator", "Reports are how scouts do the same thing."],
      ["joy", "Joy, report desk! I have the stamp warmed up and the ink is dry. Write it down and send it my way."]
    ],
    story: "Blitzen keeps a training diary, and it mostly says 'ran fast, ate hay, ran fast again.' Joy says even reindeer write things down so they can see themselves improve. Reports are how scouts do the same thing.",
    mission: "File an Elf Report about something you have been practicing or getting better at, even a little."
  },
  {
    title: "The Did-It That Grew",
    type: "LETTER",
    beats: [
      ["captain", "Orders from Santa, Scouts. The Vault Keeper is sharpening pencils. Read the scene, then do the mission."],
      ["narrator", "In the Nice List Library there is a whole shelf of Did-Its that grew up with their kids: a toy truck that became a real toolbox, a costume that became a stage. Did-Its are allowed to level up."],
      ["narrator", "The Star knows the difference."],
      ["joy", "Joy here. Take your time and write it true. Then tell me, and I will stamp it with a star."]
    ],
    story: "In the Nice List Library there is a whole shelf of Did-Its that grew up with their kids: a toy truck that became a real toolbox, a costume that became a stage. Did-Its are allowed to level up. The Star knows the difference.",
    mission: "Pick one Did-It on your letter and level it up: make it more specific, bigger, or closer to what you really did."
  },
  {
    title: "Carrots for the Whole Team",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain here. Kindness is a scout skill. We practice it. This week's mission is below."],
      ["narrator", "Someone left victory carrots for every reindeer, even the ones who lost, and the Stables went quiet in a good way. The mystery donor was never found."],
      ["narrator", "Joy has a strong suspicion it was Mrs. Claus, who denies everything while smiling."],
      ["joy", "Joy, stamping! One kind act, one report, one big gold stamp. Go on, Scouts!"]
    ],
    story: "Someone left victory carrots for every reindeer, even the ones who lost, and the Stables went quiet in a good way. The mystery donor was never found. Joy has a strong suspicion it was Mrs. Claus, who denies everything while smiling.",
    mission: "Do a secret kind act for someone, and do not tell them it was you. You may tell Joy. Elves keep secrets professionally."
  },
  {
    title: "Toy Workshop Tour",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. Santa's orders for this week: write it down. Your mission is an Elf Report. Joy has the pencil ready."],
      ["narrator", "May is when the Workshop opens its doors for scout tours, and Joy got the good clipboard. Every toy on the line started as somebody's quest, practiced until it was real."],
      ["narrator", "Vague quests, the foreman says, make wobbly toys."],
      ["joy", "Joy here! Send me the report and I will stamp it with the gold star. Go on, Scouts!"]
    ],
    story: "May is when the Workshop opens its doors for scout tours, and Joy got the good clipboard. Every toy on the line started as somebody's quest, practiced until it was real. Vague quests, the foreman says, make wobbly toys.",
    mission: "File an Elf Report reviewing a toy or game you own like a Workshop inspector: what is great, what is broken, what would you redesign?"
  },
  {
    title: "The Wobbly Prototype",
    type: "LETTER",
    beats: [
      ["captain", "Captain speaking. Scouts, a letter is allowed to grow up when you do. This week we update yours."],
      ["narrator", "A prototype came off the line with square wheels, because the quest just said 'a fast car' and nobody practiced the round part. The engineers fixed it, but they pinned the note to the wall as a warning."],
      ["narrator", "Details matter. Santa reads the fine print."],
      ["joy", "Joy, letter desk! Every update gets a stamp. Every stamp makes the Star a little brighter. Off you go!"]
    ],
    story: "A prototype came off the line with square wheels, because the quest just said 'a fast car' and nobody practiced the round part. The engineers fixed it, but they pinned the note to the wall as a warning. Details matter. Santa reads the fine print.",
    mission: "Add a 'why it matters' to every Did-It on your letter that is missing one. No Did-It leaves the Vault without a reason."
  },
  {
    title: "Assembly Line Race",
    type: "FUN",
    beats: [
      ["captain", "Orders from Santa, Scouts. Yes, this one counts. Yes, it is supposed to be silly. Off you go."],
      ["narrator", "The elves ran the assembly line backwards for fun and produced a teddy bear wearing its own gift wrap. Quality control called it 'pre-wrapped' and shipped it to the display shelf."],
      ["narrator", "Joy calls that a success with confidence."],
      ["joy", "Joy here. Make Captain smile. Make me laugh. Then tell us both how it went. Stamp is ready!"]
    ],
    story: "The elves ran the assembly line backwards for fun and produced a teddy bear wearing its own gift wrap. Quality control called it 'pre-wrapped' and shipped it to the display shelf. Joy calls that a success with confidence.",
    mission: "Build something today: blocks, cardboard, code, a sandwich with structural integrity. Report what you built and whether it survived."
  },
  {
    title: "The Kindness Inspection",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain here. Kindness is a scout skill. We practice it. This week's mission is below."],
      ["narrator", "Every toy gets inspected before it ships, and this month the Workshop started inspecting days, too. A day passes inspection if somebody in it was helped on purpose."],
      ["narrator", "Joy volunteered your house for a spot check."],
      ["joy", "Joy, stamping! One kind act, one report, one big gold stamp. Go on, Scouts!"]
    ],
    story: "Every toy gets inspected before it ships, and this month the Workshop started inspecting days, too. A day passes inspection if somebody in it was helped on purpose. Joy volunteered your house for a spot check.",
    mission: "Pass today's inspection: help somebody on purpose, then file the report so it goes on record."
  },
  {
    title: "Spare Parts, Big Heart",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain here. This week's orders are simple: be kind on purpose. One small act, then send Joy the report."],
      ["narrator", "At the back of the Workshop is a bin of spare parts, and an elf named Sprocket builds free toys from it for kids who need a boost. Nobody assigned him that job."],
      ["narrator", "He just started, and the Star noticed before anyone else did."],
      ["joy", "Joy here! Do the kind thing, tell me about it, and I will stamp it gold. You have got this, Scouts!"]
    ],
    story: "At the back of the Workshop is a bin of spare parts, and an elf named Sprocket builds free toys from it for kids who need a boost. Nobody assigned him that job. He just started, and the Star noticed before anyone else did.",
    mission: "Give something of yours a second life: donate it, pass it to a younger kid, or fix it instead of tossing it. Report what you chose."
  },
  {
    title: "Summer at the North Pole",
    type: "FUN",
    beats: [
      ["captain", "Captain speaking. Scouts, a good laugh tops up the Star too. This week's mission is pure fun."],
      ["narrator", "Summer at the Pole means twenty-four hours of daylight and elves who refuse to sleep like it is a competitive sport. The Star runs on stored sparkle this time of year, and every report tops it up."],
      ["narrator", "Joy is wearing sunglasses over a winter hat."],
      ["joy", "Joy, fun desk! Silly missions count double in my book. Go and enjoy it, then send the report!"]
    ],
    story: "Summer at the Pole means twenty-four hours of daylight and elves who refuse to sleep like it is a competitive sport. The Star runs on stored sparkle this time of year, and every report tops it up. Joy is wearing sunglasses over a winter hat.",
    mission: "Have a longest-day adventure: stay outside as late as you are allowed and report the best thing you saw after dinner."
  },
  {
    title: "The Reindeer Pool Party",
    type: "REPORT",
    beats: [
      ["captain", "Orders from Santa, Scouts. Watch closely this week and tell us what you saw. Here is your mission."],
      ["narrator", "The reindeer got a pool, and Rudolph cannonballed so hard the splash reached the Sleigh Dock. Summer reports are the Observatory's favorite, because happy news travels fast in daylight."],
      ["narrator", "Joy is on lifeguard duty with a whistle he loves too much."],
      ["joy", "Special delivery for Joy! When you finish, I will read it, stamp it, and do a little cheer. Hooray for you!"]
    ],
    story: "The reindeer got a pool, and Rudolph cannonballed so hard the splash reached the Sleigh Dock. Summer reports are the Observatory's favorite, because happy news travels fast in daylight. Joy is on lifeguard duty with a whistle he loves too much.",
    mission: "File an Elf Report about your best summer moment so far, in full detail. Snacks involved must be named."
  },
  {
    title: "Halfway to Christmas Checkpoint",
    type: "LETTER",
    beats: [
      ["captain", "Captain here. Clear Did-Its make happy elves. This week's mission is a letter update."],
      ["narrator", "The Vault Keeper hung a sign in the Letter Vault: HALFWAY THERE. Letters that get checked at halfway almost always end up better than letters written in a December panic."],
      ["narrator", "Yours is officially a work in progress, which is the best kind."],
      ["joy", "Joy, stamping! A letter that grows up is a happy letter. Update yours and send me the news!"]
    ],
    story: "The Vault Keeper hung a sign in the Letter Vault: HALFWAY THERE. Letters that get checked at halfway almost always end up better than letters written in a December panic. Yours is officially a work in progress, which is the best kind.",
    mission: "Do a halfway check of your letter: rank your Did-Its in true order, proudest at the top. No ties allowed. Santa can tell."
  },
  {
    title: "Lemonade Stand Diplomacy",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain here. This week's orders are simple: be kind on purpose. One small act, then send Joy the report."],
      ["narrator", "Two elf crews set up rival lemonade stands and nearly started the Great Citrus Disagreement of June. It ended when one crew started giving the other crew free refills."],
      ["narrator", "The Star did a little loop-de-loop, which the Observatory logged as 'extremely pleased.'"],
      ["joy", "Joy here! Do the kind thing, tell me about it, and I will stamp it gold. You have got this, Scouts!"]
    ],
    story: "Two elf crews set up rival lemonade stands and nearly started the Great Citrus Disagreement of June. It ended when one crew started giving the other crew free refills. The Star did a little loop-de-loop, which the Observatory logged as 'extremely pleased.'",
    mission: "Share something of yours without being asked: a snack, a turn, the good seat. Report how it went."
  },
  {
    title: "Christmas in July Kickoff",
    type: "FUN",
    beats: [
      ["captain", "Captain speaking. Scouts, a good laugh tops up the Star too. This week's mission is pure fun."],
      ["narrator", "July at the Pole means one thing: Christmas in July, the elves' favorite excuse to wear shorts with bells on them. There is a parade, a barbecue, and a tree decorated with beach towels."],
      ["narrator", "The Star always brightens this month. It likes a party with a purpose."],
      ["joy", "Joy, fun desk! Silly missions count double in my book. Go and enjoy it, then send the report!"]
    ],
    story: "July at the Pole means one thing: Christmas in July, the elves' favorite excuse to wear shorts with bells on them. There is a parade, a barbecue, and a tree decorated with beach towels. The Star always brightens this month. It likes a party with a purpose.",
    mission: "Hold a tiny Christmas in July at home: one decoration up, one holiday snack, one Christmas song at full volume. Report the reviews."
  },
  {
    title: "The Sunburned Snowman",
    type: "REPORT",
    beats: [
      ["captain", "Orders from Santa, Scouts. Watch closely this week and tell us what you saw. Here is your mission."],
      ["narrator", "The Snow Globe Garden keeps one snowman all summer under a magic shade, and this year he started a quest: stay cool. He requested sunglasses and a fan for practice. Even snowmen update their quests when the season changes."],
      ["narrator", "Joy wrote that down and underlined it twice."],
      ["joy", "Special delivery for Joy! When you finish, I will read it, stamp it, and do a little cheer. Hooray for you!"]
    ],
    story: "The Snow Globe Garden keeps one snowman all summer under a magic shade, and this year he started a quest: stay cool. He requested sunglasses and a fan for practice. Even snowmen update their quests when the season changes. Joy wrote that down and underlined it twice.",
    mission: "File an Elf Report: has summer changed anything you want? New hobby, new sport, new obsession? Put it in the log."
  },
  {
    title: "Mid-Year Quest Swap",
    type: "LETTER",
    beats: [
      ["captain", "Captain here. Clear Did-Its make happy elves. This week's mission is a letter update."],
      ["narrator", "Christmas in July has a tradition called the Quest Swap, where scouts trade out one stale quest for a fresh one. The Vault gets busy, the pencils wear down, and the Star throws off sparks like a sparkler."],
      ["narrator", "Tradition says the swap has to be honest, not strategic."],
      ["joy", "Joy, stamping! A letter that grows up is a happy letter. Update yours and send me the news!"]
    ],
    story: "Christmas in July has a tradition called the Quest Swap, where scouts trade out one stale quest for a fresh one. The Vault gets busy, the pencils wear down, and the Star throws off sparks like a sparkler. Tradition says the swap has to be honest, not strategic.",
    mission: "Swap one quest: move a stale one to 'Changed My Mind' and add a fresh quest in its place."
  },
  {
    title: "The Parade of Kindness",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain here. This week's orders are simple: be kind on purpose. One small act, then send Joy the report."],
      ["narrator", "The Christmas in July parade has one rule: every float has to be carrying something to give away. Candy, compliments, cold drinks, it all counts."],
      ["narrator", "The crowd favorite was a float that handed out shade, which was just an elf with a very large umbrella."],
      ["joy", "Joy here! Do the kind thing, tell me about it, and I will stamp it gold. You have got this, Scouts!"]
    ],
    story: "The Christmas in July parade has one rule: every float has to be carrying something to give away. Candy, compliments, cold drinks, it all counts. The crowd favorite was a float that handed out shade, which was just an elf with a very large umbrella.",
    mission: "Join the parade from home: give away three small things today, one of which must be a compliment."
  },
  {
    title: "Sleigh Maintenance Month",
    type: "REPORT",
    beats: [
      ["captain", "Captain speaking. Scouts, this week we need a report from your house. Read the scene, then do the mission below."],
      ["narrator", "August is when the Sleigh Dock crew takes Santa's sleigh apart down to the last bell, checks everything, and argues about cup holders. Big jobs get done in small checks, the crew chief says."],
      ["narrator", "Joy has adopted this as a life philosophy and a report style."],
      ["joy", "Joy, report desk! I have the stamp warmed up and the ink is dry. Write it down and send it my way."]
    ],
    story: "August is when the Sleigh Dock crew takes Santa's sleigh apart down to the last bell, checks everything, and argues about cup holders. Big jobs get done in small checks, the crew chief says. Joy has adopted this as a life philosophy and a report style.",
    mission: "Do a maintenance check on something you own: a bike, a backpack, a game controller, your desk. Report what you fixed, cleaned, or found living in there."
  },
  {
    title: "The Bell That Would Not Ring",
    type: "FUN",
    beats: [
      ["captain", "Orders from Santa, Scouts. Yes, this one counts. Yes, it is supposed to be silly. Off you go."],
      ["narrator", "One sleigh bell went silent, and the whole Bell Tower crew tried everything: polishing, shaking, stern lectures. It rang again the moment an elf told it a joke, which the crew has officially recorded as 'percussive humor repair.'"],
      ["narrator", "The Star approves of this science."],
      ["joy", "Joy here. Make Captain smile. Make me laugh. Then tell us both how it went. Stamp is ready!"]
    ],
    story: "One sleigh bell went silent, and the whole Bell Tower crew tried everything: polishing, shaking, stern lectures. It rang again the moment an elf told it a joke, which the crew has officially recorded as 'percussive humor repair.' The Star approves of this science.",
    mission: "Learn one new joke and deploy it at dinner. Report the laugh rating out of ten, honestly graded."
  },
  {
    title: "Grease, Gears, and Goals",
    type: "LETTER",
    beats: [
      ["captain", "Captain here. Clear Did-Its make happy elves. This week's mission is a letter update."],
      ["narrator", "While the sleigh is apart, the crew also tunes up the Letter Vault's sorting gears, and they found Did-Its from your letter stuck in the wrong order. Order matters, the chief engineer says."],
      ["narrator", "When Santa reads top-down, the top should be the truth."],
      ["joy", "Joy, stamping! A letter that grows up is a happy letter. Update yours and send me the news!"]
    ],
    story: "While the sleigh is apart, the crew also tunes up the Letter Vault's sorting gears, and they found Did-Its from your letter stuck in the wrong order. Order matters, the chief engineer says. When Santa reads top-down, the top should be the truth.",
    mission: "Re-rank your whole letter from proudest to quietest. If a Did-It no longer deserves its spot, demote it without mercy."
  },
  {
    title: "The Pit Crew Pact",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain here. This week's orders are simple: be kind on purpose. One small act, then send Joy the report."],
      ["narrator", "The Sleigh Dock pit crew made a pact: nobody struggles alone with a heavy lift, ever. It started with a dropped toolbox and ended with the fastest sleigh rebuild in Pole history."],
      ["narrator", "Joy wrote the pact on the workshop wall in gold paint."],
      ["joy", "Joy here! Do the kind thing, tell me about it, and I will stamp it gold. You have got this, Scouts!"]
    ],
    story: "The Sleigh Dock pit crew made a pact: nobody struggles alone with a heavy lift, ever. It started with a dropped toolbox and ended with the fastest sleigh rebuild in Pole history. Joy wrote the pact on the workshop wall in gold paint.",
    mission: "Be pit crew for someone today: jump in on their chore, carry the heavy thing, hold the flashlight like a professional."
  },
  {
    title: "Polishing the Runners",
    type: "REPORT",
    beats: [
      ["captain", "Captain speaking. Scouts, this week we need a report from your house. Read the scene, then do the mission below."],
      ["narrator", "Polishing sleigh runners takes forever and makes a difference nobody sees until it matters. A lot of good work is like that, Joy says, quietly filing a report about it."],
      ["narrator", "The Observatory agreed and added a small, steady spark."],
      ["joy", "Joy, report desk! I have the stamp warmed up and the ink is dry. Write it down and send it my way."]
    ],
    story: "Polishing sleigh runners takes forever and makes a difference nobody sees until it matters. A lot of good work is like that, Joy says, quietly filing a report about it. The Observatory agreed and added a small, steady spark.",
    mission: "File an Elf Report about something you did that nobody noticed, but that mattered. Joy notices. It is in the log now."
  },
  {
    title: "Production Season Begins",
    type: "REPORT",
    beats: [
      ["captain", "Orders from Santa, Scouts. Watch closely this week and tell us what you saw. Here is your mission."],
      ["narrator", "September first, the Workshop whistle blows, and toy production officially begins. The elves work from letters, and the clearest letters get built first."],
      ["narrator", "Yours is in the system, and the line crew has opinions about it already."],
      ["joy", "Special delivery for Joy! When you finish, I will read it, stamp it, and do a little cheer. Hooray for you!"]
    ],
    story: "September first, the Workshop whistle blows, and toy production officially begins. The elves work from letters, and the clearest letters get built first. Yours is in the system, and the line crew has opinions about it already.",
    mission: "File an Elf Report on your first weeks back at school or your fall routine: what is new, what is hard, what is surprisingly good?"
  },
  {
    title: "Quality Control Catastrophe",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Even leaders get silly orders sometimes. This week's mission is below."],
      ["narrator", "A batch of toy robots came off the line doing everything backwards, including walking, talking, and one memorable attempt at sitting. Quality Control caught it because they test everything like it matters."],
      ["narrator", "The robots now moonwalk, and kids apparently love it."],
      ["joy", "Joy, cheering! This one is supposed to be fun, so go have it. Report back for your gold stamp!"]
    ],
    story: "A batch of toy robots came off the line doing everything backwards, including walking, talking, and one memorable attempt at sitting. Quality Control caught it because they test everything like it matters. The robots now moonwalk, and kids apparently love it.",
    mission: "Test a toy or game you own like Quality Control: find one flaw and one hidden feature. Report both, officially."
  },
  {
    title: "The Assembly Line Letter Check",
    type: "LETTER",
    beats: [
      ["captain", "Captain here. Santa's orders: open that living letter and make it say what you really mean. Here is your mission."],
      ["narrator", "Mid-production, the foreman does a letter check, because building on a Did-It that is not true helps nobody. A few letters got sent back with a friendly note: 'Is this still true?'"],
      ["narrator", "Yours arrived at your house in elf form, wearing a hard hat."],
      ["joy", "Joy here! Add the Did-It, save the changes, and I will stamp the page. CERTIFIED DID-IT!"]
    ],
    story: "Mid-production, the foreman does a letter check, because building on a Did-It that is not true helps nobody. A few letters got sent back with a friendly note: 'Is this still true?' Yours arrived at your house in elf form, wearing a hard hat.",
    mission: "Answer the foreman honestly: is every Did-It on your letter still true? Update, swap, or re-rank at least one thing."
  },
  {
    title: "Extra Shift, Extra Heart",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain speaking. Scouts, a kind act done on purpose charges a spark faster than anything. Here is your mission."],
      ["narrator", "During production season the elves take extra shifts, and the night crew leaves snacks and notes for the morning crew, who leave jokes for the night crew. Nobody remembers who started it."],
      ["narrator", "Everybody refuses to stop. The Star burns brightest over the Workshop in September."],
      ["joy", "Joy, cheer desk! Kind acts are my favorite kind of mail. Send it in and I will stamp it twice."]
    ],
    story: "During production season the elves take extra shifts, and the night crew leaves snacks and notes for the morning crew, who leave jokes for the night crew. Nobody remembers who started it. Everybody refuses to stop. The Star burns brightest over the Workshop in September.",
    mission: "Leave a surprise note or snack for someone in your house to find. Sign it with a mysterious symbol, not your name."
  },
  {
    title: "Costume Department Chaos",
    type: "FUN",
    beats: [
      ["captain", "Orders from Santa, Scouts. Yes, this one counts. Yes, it is supposed to be silly. Off you go."],
      ["narrator", "October means the Pole's costume department opens, and every elf wants to be a reindeer, which the reindeer find flattering and confusing. Donner wore a vampire cape for a week and committed to the bit completely."],
      ["narrator", "The Star flickered with what the Observatory calls 'spooky joy.'"],
      ["joy", "Joy here. Make Captain smile. Make me laugh. Then tell us both how it went. Stamp is ready!"]
    ],
    story: "October means the Pole's costume department opens, and every elf wants to be a reindeer, which the reindeer find flattering and confusing. Donner wore a vampire cape for a week and committed to the bit completely. The Star flickered with what the Observatory calls 'spooky joy.'",
    mission: "Design or test your Halloween costume, or invent one for Rose and Ace. Report the concept and its scare-or-laugh rating."
  },
  {
    title: "The Haunted Wrapping Room",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. A scout who writes things down remembers them twice. This week's mission is an Elf Report."],
      ["narrator", "Someone keeps rustling paper in the empty Wrapping Room at night, and the scout elves are investigating with flashlights and bravery of varying quality. Early evidence points to a mouse with excellent taste in ribbon."],
      ["narrator", "Joy requests a report from your own haunted headquarters."],
      ["joy", "Joy here. Captain reads every report. I stamp every report. Together we make it official!"]
    ],
    story: "Someone keeps rustling paper in the empty Wrapping Room at night, and the scout elves are investigating with flashlights and bravery of varying quality. Early evidence points to a mouse with excellent taste in ribbon. Joy requests a report from your own haunted headquarters.",
    mission: "File an Elf Report: what is the spookiest, strangest, or most unexplained thing at your house right now?"
  },
  {
    title: "Letters in Disguise",
    type: "LETTER",
    beats: [
      ["captain", "Captain here. Santa's orders: open that living letter and make it say what you really mean. Here is your mission."],
      ["narrator", "A quest in costume is still a quest, the Vault Keeper says, squinting at a letter where 'something cool' is wearing a fake mustache. Vague quests are just specific quests in disguise."],
      ["narrator", "The Vault's job is to unmask them before December."],
      ["joy", "Joy here! Add the Did-It, save the changes, and I will stamp the page. CERTIFIED DID-IT!"]
    ],
    story: "A quest in costume is still a quest, the Vault Keeper says, squinting at a letter where 'something cool' is wearing a fake mustache. Vague quests are just specific quests in disguise. The Vault's job is to unmask them before December.",
    mission: "Unmask your vaguest quest: rewrite it so specifically that an elf could start it blindfolded."
  },
  {
    title: "Trick-or-Treat Training",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain speaking. Scouts, a kind act done on purpose charges a spark faster than anything. Here is your mission."],
      ["narrator", "Scout elves do trick-or-treat training in October, and the hardest skill is not the costume or the candy strategy. It is making sure nobody in the group gets left behind, scared, or out of candy while others swim in it."],
      ["narrator", "That, Joy says, is the whole exam."],
      ["joy", "Joy, cheer desk! Kind acts are my favorite kind of mail. Send it in and I will stamp it twice."]
    ],
    story: "Scout elves do trick-or-treat training in October, and the hardest skill is not the costume or the candy strategy. It is making sure nobody in the group gets left behind, scared, or out of candy while others swim in it. That, Joy says, is the whole exam.",
    mission: "Look out for someone smaller, newer, or shyer this week. Share candy, include them, or walk with them. Report it."
  },
  {
    title: "The Gratitude Ledger",
    type: "KINDNESS",
    beats: [
      ["captain", "Orders from Santa, Scouts. Somebody near you could use a hand this week. Read the scene, then do the mission."],
      ["narrator", "In November the Nice List Library opens the Gratitude Ledger, a book so heavy it has its own table. Every entry is a thank-you somebody actually said out loud."],
      ["narrator", "The Star leans toward the Library all month, like a plant toward light."],
      ["joy", "Joy here. Captain will be proud, and I will be loud about it. Finish the mission and tell me how it went!"]
    ],
    story: "In November the Nice List Library opens the Gratitude Ledger, a book so heavy it has its own table. Every entry is a thank-you somebody actually said out loud. The Star leans toward the Library all month, like a plant toward light.",
    mission: "Say a real thank-you to three people today, out loud, for specific things. Then add your entry to the report log."
  },
  {
    title: "Production Crunch Begins",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. A scout who writes things down remembers them twice. This week's mission is an Elf Report."],
      ["narrator", "The production crunch is real: lists flying, bells ringing, elves napping in ten-minute shifts inside a canoe for some reason. In the middle of the rush, the foreman checks the letters one more time."],
      ["narrator", "A letter updated in November is worth two written in a panic."],
      ["joy", "Joy here. Captain reads every report. I stamp every report. Together we make it official!"]
    ],
    story: "The production crunch is real: lists flying, bells ringing, elves napping in ten-minute shifts inside a canoe for some reason. In the middle of the rush, the foreman checks the letters one more time. A letter updated in November is worth two written in a panic.",
    mission: "File an Elf Report: what are you most looking forward to about this December? Be specific. Elves run on specifics."
  },
  {
    title: "The Final Letter Review",
    type: "LETTER",
    beats: [
      ["captain", "Captain here. Santa's orders: open that living letter and make it say what you really mean. Here is your mission."],
      ["narrator", "The Vault Keeper has begun the final reviews, reading each living letter end to end, including the 'Changed My Mind' page, which she calls the most honest page in the building. Growth, she says, is the whole point of the exercise."],
      ["narrator", "Your letter is nearly ready to shine."],
      ["joy", "Joy here! Add the Did-It, save the changes, and I will stamp the page. CERTIFIED DID-IT!"]
    ],
    story: "The Vault Keeper has begun the final reviews, reading each living letter end to end, including the 'Changed My Mind' page, which she calls the most honest page in the building. Growth, she says, is the whole point of the exercise. Your letter is nearly ready to shine.",
    mission: "Read your full letter out loud, Did-Its, whys, changed-my-minds and all. Fix anything that no longer sounds like you."
  },
  {
    title: "Benchwarmers and Bell Ringers",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain speaking. Scouts, a kind act done on purpose charges a spark faster than anything. Here is your mission."],
      ["narrator", "During crunch time, the elves who are not on the line ring bells, fetch cocoa, and keep everyone's spirits up, and the line crew swears the toys come out better because of it. Support is not the side job."],
      ["narrator", "Support is a job."],
      ["joy", "Joy, cheer desk! Kind acts are my favorite kind of mail. Send it in and I will stamp it twice."]
    ],
    story: "During crunch time, the elves who are not on the line ring bells, fetch cocoa, and keep everyone's spirits up, and the line crew swears the toys come out better because of it. Support is not the side job. Support is a job.",
    mission: "Be a bell ringer for someone busy or stressed at home: fetch, cheer, tidy, or take something off their list."
  },
  {
    title: "The Night Before the Finale",
    type: "FUN",
    beats: [
      ["captain", "Orders from Santa, Scouts. Yes, this one counts. Yes, it is supposed to be silly. Off you go."],
      ["narrator", "On the last night of November, the Observatory elves polish the Star's dome and tell stories about every spark earned this year, including yours. Tomorrow, December begins, and the Star gets a new chapter every single day."],
      ["narrator", "Joy is, officially, too excited to sleep."],
      ["joy", "Joy here. Make Captain smile. Make me laugh. Then tell us both how it went. Stamp is ready!"]
    ],
    story: "On the last night of November, the Observatory elves polish the Star's dome and tell stories about every spark earned this year, including yours. Tomorrow, December begins, and the Star gets a new chapter every single day. Joy is, officially, too excited to sleep.",
    mission: "Get finale-ready: pick your favorite report you filed all year and re-read it. Report one thing you are proud of from this whole season."
  },
  {
    title: "Finale Day 1: The Star Wakes Up",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. A scout who writes things down remembers them twice. This week's mission is an Elf Report."],
      ["narrator", "December first, the Star opened one eye, saw the pile of sparks you earned all year, and sat bolt upright. The Observatory went wild."],
      ["gimble", "Impossible. Nobody DOES that many things. I counted the gimmes myself. There were hardly any. I am starving in here."],
      ["narrator", "Twenty-five days, twenty-five chapters, and the Star could go fully bright for the first time in years."],
      ["joy", "Joy here. Captain reads every report. I stamp every report. Together we make it official!"]
    ],
    story: "December first, the Star opened one eye, saw the pile of sparks you earned all year, and sat bolt upright. The Observatory went wild. Twenty-five days, twenty-five chapters, and the Star could go fully bright for the first time in years.",
    mission: "Kick off the finale with an Elf Report: what is the number one thing you want Santa to know about you this year?"
  },
  {
    title: "Finale Day 2: Spark Delivery",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain here. This week's orders are simple: be kind on purpose. One small act, then send Joy the report."],
      ["narrator", "The first batch of sparks was carried to the Star by a relay of elves, reindeer, and one very fast penguin volunteer. Every spark had a name tag: the report, mission, or kind act that earned it."],
      ["narrator", "Yours were in the front row."],
      ["joy", "Joy here! Do the kind thing, tell me about it, and I will stamp it gold. You have got this, Scouts!"]
    ],
    story: "The first batch of sparks was carried to the Star by a relay of elves, reindeer, and one very fast penguin volunteer. Every spark had a name tag: the report, mission, or kind act that earned it. Yours were in the front row.",
    mission: "Earn a fresh spark the fast way: one kind act today, done before dinner, reported before bed."
  },
  {
    title: "Finale Day 3: The Letter Gets a Spine",
    type: "LETTER",
    beats: [
      ["captain", "Captain speaking. Scouts, a letter is allowed to grow up when you do. This week we update yours."],
      ["narrator", "The Vault Keeper bound your living letter into a real book with a red spine and your name in gold. A year's worth of Did-Its, quests, and rematches, all in one place."],
      ["narrator", "She says it is the best-smelling book in the Vault, which is a high compliment from a person who smells books professionally."],
      ["joy", "Joy, letter desk! Every update gets a stamp. Every stamp makes the Star a little brighter. Off you go!"]
    ],
    story: "The Vault Keeper bound your living letter into a real book with a red spine and your name in gold. A year's worth of Did-Its, quests, and rematches, all in one place. She says it is the best-smelling book in the Vault, which is a high compliment from a person who smells books professionally.",
    mission: "Check your letter's Did-It order one more time. The top three are the ones Santa reads first, so make them count."
  },
  {
    title: "Finale Day 4: Reindeer Weather Report",
    type: "FUN",
    beats: [
      ["captain", "Orders from Santa, Scouts. Yes, this one counts. Yes, it is supposed to be silly. Off you go."],
      ["narrator", "The reindeer issued their official December weather report: cold, sparkly, with a chance of cookies. Flight conditions are excellent."],
      ["narrator", "Vixen added a note that the team has been training all year and expects snacks at the usual stops, which is less a report and more a reminder."],
      ["joy", "Joy here. Make Captain smile. Make me laugh. Then tell us both how it went. Stamp is ready!"]
    ],
    story: "The reindeer issued their official December weather report: cold, sparkly, with a chance of cookies. Flight conditions are excellent. Vixen added a note that the team has been training all year and expects snacks at the usual stops, which is less a report and more a reminder.",
    mission: "Write the weather report for Christmas Eve at your house, reindeer style: conditions, snack forecast, and landing advice."
  },
  {
    title: "Finale Day 5: The Toy Line Hums",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. A scout who writes things down remembers them twice. This week's mission is an Elf Report."],
      ["narrator", "The Workshop line is humming at full speed now, and the elves sing while they work, mostly on key. Every station has a letter open for reference."],
      ["narrator", "Somewhere in that happy noise, things from your list are taking shape. Probably."],
      ["narrator", "Elves never confirm."],
      ["joy", "Joy here. Captain reads every report. I stamp every report. Together we make it official!"]
    ],
    story: "The Workshop line is humming at full speed now, and the elves sing while they work, mostly on key. Every station has a letter open for reference. Somewhere in that happy noise, things from your list are taking shape. Probably. Elves never confirm.",
    mission: "File an Elf Report about something you made, built, or improved this year that you are proud of."
  },
  {
    title: "Finale Day 6: Cocoa Quality Control",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Santa's orders this week are silly ones. Read the scene, then do the mission below."],
      ["narrator", "Cocoa Quality Control is the most contested job at the Pole in December, and this year it went to an elf who takes it extremely seriously. Every mug gets graded."],
      ["narrator", "Every marshmallow gets counted. Your house has been scheduled for a surprise inspection."],
      ["joy", "Joy here! Do the silly thing, then tell me all about it. I will stamp it with the giggle stamp!"]
    ],
    story: "Cocoa Quality Control is the most contested job at the Pole in December, and this year it went to an elf who takes it extremely seriously. Every mug gets graded. Every marshmallow gets counted. Your house has been scheduled for a surprise inspection.",
    mission: "Run cocoa quality control at home: make or supervise the best hot drink you can and grade it like a professional. Report the score."
  },
  {
    title: "Finale Day 7: One Week Brighter",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain speaking. Scouts, a kind act done on purpose charges a spark faster than anything. Here is your mission."],
      ["narrator", "Seven days into the finale, the Star is measurably brighter, and the Observatory has the charts to prove it. The biggest jumps, the charts show, always come right after kindness missions."],
      ["narrator", "The elves have stopped pretending that is a coincidence."],
      ["joy", "Joy, cheer desk! Kind acts are my favorite kind of mail. Send it in and I will stamp it twice."]
    ],
    story: "Seven days into the finale, the Star is measurably brighter, and the Observatory has the charts to prove it. The biggest jumps, the charts show, always come right after kindness missions. The elves have stopped pretending that is a coincidence.",
    mission: "Do the kind act you have been meaning to do all week. You know the one. Report it when it is done."
  },
  {
    title: "Finale Day 8: The Changed-My-Mind Exhibit",
    type: "LETTER",
    beats: [
      ["captain", "Orders from Santa, Scouts. The Vault Keeper is sharpening pencils. Read the scene, then do the mission."],
      ["narrator", "The Vault opened a tiny museum exhibit: famous changed-my-minds from letters past. A request for a trumpet, retired by a kid who discovered drums."],
      ["narrator", "A pet rock, upgraded to a real garden. Your exhibit card is waiting, and the museum takes growth very seriously."],
      ["joy", "Joy here. Take your time and write it true. Then tell me, and I will stamp it with a star."]
    ],
    story: "The Vault opened a tiny museum exhibit: famous changed-my-minds from letters past. A request for a trumpet, retired by a kid who discovered drums. A pet rock, upgraded to a real garden. Your exhibit card is waiting, and the museum takes growth very seriously.",
    mission: "Make sure your 'Changed My Mind' list is complete. Anything you outgrew this year belongs in the exhibit, not in Santa's workshop queue."
  },
  {
    title: "Finale Day 9: Sleigh Bell Rehearsal",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Even leaders get silly orders sometimes. This week's mission is below."],
      ["narrator", "The Bell Tower crew rehearsed the Christmas Eve bell sequence, which is forty bells, zero mistakes, and one dramatic pause. It sounded like the sky was clearing its throat."],
      ["narrator", "Joy cried a little and blamed the cold."],
      ["joy", "Joy, cheering! This one is supposed to be fun, so go have it. Report back for your gold stamp!"]
    ],
    story: "The Bell Tower crew rehearsed the Christmas Eve bell sequence, which is forty bells, zero mistakes, and one dramatic pause. It sounded like the sky was clearing its throat. Joy cried a little and blamed the cold.",
    mission: "Make some music: sing, hum, drum on a table, or perform one Christmas song for an audience of any size. Report the review."
  },
  {
    title: "Finale Day 10: The Nice List Draft",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. Santa's orders for this week: write it down. Your mission is an Elf Report. Joy has the pencil ready."],
      ["narrator", "The Nice List Library published its first draft, and it is not a ranking, whatever the rumors say. It is a storybook: one page per kid, written from a year of reports."],
      ["narrator", "Your page is longer than you think. Joy checked."],
      ["joy", "Joy here! Send me the report and I will stamp it with the gold star. Go on, Scouts!"]
    ],
    story: "The Nice List Library published its first draft, and it is not a ranking, whatever the rumors say. It is a storybook: one page per kid, written from a year of reports. Your page is longer than you think. Joy checked.",
    mission: "File the report Joy will use for your Nice List page: your three best moments of the year, in order."
  },
  {
    title: "Finale Day 11: Wrapping Paper Emergency",
    type: "FUN",
    beats: [
      ["captain", "Captain speaking. Scouts, a good laugh tops up the Star too. This week's mission is pure fun."],
      ["narrator", "The Wrapping Room ran out of the good tape for exactly eleven minutes, and the elves now refer to it as the Great Stickiness Crisis. They wrapped three presents using only ribbon, confidence, and one sticky note."],
      ["narrator", "All three held. Legends were made."],
      ["joy", "Joy, fun desk! Silly missions count double in my book. Go and enjoy it, then send the report!"]
    ],
    story: "The Wrapping Room ran out of the good tape for exactly eleven minutes, and the elves now refer to it as the Great Stickiness Crisis. They wrapped three presents using only ribbon, confidence, and one sticky note. All three held. Legends were made.",
    mission: "Wrap something: a gift, a snack, a random household object for comedy. Report whether your wrap job would survive the sleigh."
  },
  {
    title: "Finale Day 12: The Star at Half Power",
    type: "KINDNESS",
    beats: [
      ["captain", "Orders from Santa, Scouts. Somebody near you could use a hand this week. Read the scene, then do the mission."],
      ["narrator", "Halfway through the finale, the Star crossed half power and lit up the whole Snow Globe Garden at noon. The garden elves blinked at their suddenly glowing flowers."],
      ["narrator", "Half a star, it turns out, is already a lot of light. The other half is up to December."],
      ["joy", "Joy here. Captain will be proud, and I will be loud about it. Finish the mission and tell me how it went!"]
    ],
    story: "Halfway through the finale, the Star crossed half power and lit up the whole Snow Globe Garden at noon. The garden elves blinked at their suddenly glowing flowers. Half a star, it turns out, is already a lot of light. The other half is up to December.",
    mission: "Light up someone's day at half power or better: help, cheer, or surprise one person before bedtime."
  },
  {
    title: "Finale Day 13: Thirteen Days of December",
    type: "LETTER",
    beats: [
      ["captain", "Captain here. Clear Did-Its make happy elves. This week's mission is a letter update."],
      ["narrator", "The Vault Keeper does a thirteen-day check on every finale letter, comparing it to the letter from last December. Yours is almost unrecognizable, in the good way: clearer, kinder, funnier, and much more you."],
      ["narrator", "She stamped it with a small silver star and did not explain, because some stamps are just for joy."],
      ["joy", "Joy, stamping! A letter that grows up is a happy letter. Update yours and send me the news!"]
    ],
    story: "The Vault Keeper does a thirteen-day check on every finale letter, comparing it to the letter from last December. Yours is almost unrecognizable, in the good way: clearer, kinder, funnier, and much more you. She stamped it with a small silver star and did not explain, because some stamps are just for joy.",
    mission: "Compare your letter to what you would have written last year. Add one Did-It or note that shows how you have grown."
  },
  {
    title: "Finale Day 14: The Elf Report of the Year",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. Santa's orders for this week: write it down. Your mission is an Elf Report. Joy has the pencil ready."],
      ["narrator", "Every December, the scout elves vote on the Report of the Year, and the competition is the friendliest fight at the Pole. Funny reports get read aloud."],
      ["narrator", "Kind ones get read twice. Joy has been quietly saving your best work for the judges."],
      ["joy", "Joy here! Send me the report and I will stamp it with the gold star. Go on, Scouts!"]
    ],
    story: "Every December, the scout elves vote on the Report of the Year, and the competition is the friendliest fight at the Pole. Funny reports get read aloud. Kind ones get read twice. Joy has been quietly saving your best work for the judges.",
    mission: "File your best report of the year: your funniest, kindest, or proudest moment. This is the one for the judges."
  },
  {
    title: "Finale Day 15: Snowfall Over the Workshop",
    type: "FUN",
    beats: [
      ["captain", "Captain speaking. Scouts, a good laugh tops up the Star too. This week's mission is pure fun."],
      ["narrator", "A perfect snowfall covered the Workshop roof, and production paused for exactly one snowball, thrown by Santa himself, who then denied everything with snow on his gloves. The Observatory logged the moment."],
      ["narrator", "Some sparks, apparently, come from pure nonsense."],
      ["joy", "Joy, fun desk! Silly missions count double in my book. Go and enjoy it, then send the report!"]
    ],
    story: "A perfect snowfall covered the Workshop roof, and production paused for exactly one snowball, thrown by Santa himself, who then denied everything with snow on his gloves. The Observatory logged the moment. Some sparks, apparently, come from pure nonsense.",
    mission: "Start or join one moment of pure nonsense at home today: a snowball, a dance break, a silly voice contest. Report the damage."
  },
  {
    title: "Finale Day 16: The Sleigh Is Loaded",
    type: "REPORT",
    beats: [
      ["captain", "Orders from Santa, Scouts. Watch closely this week and tell us what you saw. Here is your mission."],
      ["narrator", "The first sleigh load was packed today, balanced to the gram by the Sleigh Dock crew, who argue that packing is an art form. There is a space in the cargo plan shaped suspiciously like a letter-sized book."],
      ["narrator", "Joy will neither confirm nor deny anything."],
      ["joy", "Special delivery for Joy! When you finish, I will read it, stamp it, and do a little cheer. Hooray for you!"]
    ],
    story: "The first sleigh load was packed today, balanced to the gram by the Sleigh Dock crew, who argue that packing is an art form. There is a space in the cargo plan shaped suspiciously like a letter-sized book. Joy will neither confirm nor deny anything.",
    mission: "File an Elf Report: what is one thing you are grateful for this year that is not a thing at all?"
  },
  {
    title: "Finale Day 17: Starlight Rehearsal",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain here. Kindness is a scout skill. We practice it. This week's mission is below."],
      ["narrator", "The Star did a full rehearsal glow, and for nine seconds the whole Pole looked like morning. The elves stood still, which almost never happens."],
      ["narrator", "Then Mrs. Claus said the truest thing of the season: light is just kindness you can see."],
      ["narrator", "The Observatory wrote it on the wall."],
      ["joy", "Joy, stamping! One kind act, one report, one big gold stamp. Go on, Scouts!"]
    ],
    story: "The Star did a full rehearsal glow, and for nine seconds the whole Pole looked like morning. The elves stood still, which almost never happens. Then Mrs. Claus said the truest thing of the season: light is just kindness you can see. The Observatory wrote it on the wall.",
    mission: "Make kindness visible today: a note where it will be found, a chore done in plain sight, a thank-you said out loud."
  },
  {
    title: "Finale Day 18: The Last Workshop Whistle",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Santa's orders this week are silly ones. Read the scene, then do the mission below."],
      ["narrator", "The Workshop whistle blew for the last full production day, and the elves cheered so loudly a row of nutcrackers fell over in salute. Everything built from clear, updated letters is finished and wrapped."],
      ["narrator", "The confusing letters, the foreman sighs, are still being decoded, and always will be."],
      ["joy", "Joy here! Do the silly thing, then tell me all about it. I will stamp it with the giggle stamp!"]
    ],
    story: "The Workshop whistle blew for the last full production day, and the elves cheered so loudly a row of nutcrackers fell over in salute. Everything built from clear, updated letters is finished and wrapped. The confusing letters, the foreman sighs, are still being decoded, and always will be.",
    mission: "Finish something of your own today: a project, a book, a puzzle, a level. Report the victory lap."
  },
  {
    title: "Finale Day 19: Letters on the Launch Pad",
    type: "LETTER",
    beats: [
      ["captain", "Captain speaking. Scouts, a letter is allowed to grow up when you do. This week we update yours."],
      ["narrator", "Finished letters were carried to the Letter Vault's launch pad today, one by one, like tiny rockets. Yours has a red spine, a silver star stamp, and a year's worth of updates inside."],
      ["narrator", "The Vault Keeper saluted it. She does not salute most letters."],
      ["joy", "Joy, letter desk! Every update gets a stamp. Every stamp makes the Star a little brighter. Off you go!"]
    ],
    story: "Finished letters were carried to the Letter Vault's launch pad today, one by one, like tiny rockets. Yours has a red spine, a silver star stamp, and a year's worth of updates inside. The Vault Keeper saluted it. She does not salute most letters.",
    mission: "Final call for Did-Its: add, swap, or re-rank anything that needs it. After the next chapter, the letter goes to the sealing table."
  },
  {
    title: "Finale Day 20: The Sealing Table",
    type: "LETTER",
    beats: [
      ["captain", "Orders from Santa, Scouts. The Vault Keeper is sharpening pencils. Read the scene, then do the mission."],
      ["narrator", "At the sealing table, the Vault Keeper reads a letter one last time, front to back, including every changed-my-mind. Then she drips gold wax, presses the North Pole seal, and the letter becomes official."],
      ["narrator", "Yours is on the table. The wax is warming."],
      ["narrator", "This is the moment the whole year was for."],
      ["joy", "Joy here. Take your time and write it true. Then tell me, and I will stamp it with a star."]
    ],
    story: "At the sealing table, the Vault Keeper reads a letter one last time, front to back, including every changed-my-mind. Then she drips gold wax, presses the North Pole seal, and the letter becomes official. Yours is on the table. The wax is warming. This is the moment the whole year was for.",
    mission: "Seal your letter: open the Letter tab, read the finished letter in the printable view, and print it or show it to your family. That is the official copy."
  },
  {
    title: "Finale Day 21: Sealed and Delivered",
    type: "REPORT",
    beats: [
      ["captain", "Captain here. A scout who writes things down remembers them twice. This week's mission is an Elf Report."],
      ["narrator", "Your letter is sealed and in Santa's own reading pile, which is a small pile, on a big desk, next to a mug that says WORLD'S OKAYEST BOSS, a gift from the elves. The Star took the news and jumped a full brightness level."],
      ["narrator", "Four days to full glow."],
      ["joy", "Joy here. Captain reads every report. I stamp every report. Together we make it official!"]
    ],
    story: "Your letter is sealed and in Santa's own reading pile, which is a small pile, on a big desk, next to a mug that says WORLD'S OKAYEST BOSS, a gift from the elves. The Star took the news and jumped a full brightness level. Four days to full glow.",
    mission: "File an Elf Report for Santa's reading pile: one sentence about what kind of year you had, and one about the year you want next."
  },
  {
    title: "Finale Day 22: The Reindeer Stretch",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Santa's orders this week are silly ones. Read the scene, then do the mission below."],
      ["narrator", "The reindeer began their official Christmas Eve stretching routine, which takes three days and includes one exercise that is just napping with intent. The team is ready."],
      ["narrator", "The sleigh is ready. The Star, the Observatory reports, is practically humming."],
      ["joy", "Joy here! Do the silly thing, then tell me all about it. I will stamp it with the giggle stamp!"]
    ],
    story: "The reindeer began their official Christmas Eve stretching routine, which takes three days and includes one exercise that is just napping with intent. The team is ready. The sleigh is ready. The Star, the Observatory reports, is practically humming.",
    mission: "Do your own readiness routine: lay out tomorrow's or Christmas Eve's important things, then report your team as ready."
  },
  {
    title: "Finale Day 23: Eve of the Eve",
    type: "KINDNESS",
    beats: [
      ["captain", "Captain speaking. Scouts, a kind act done on purpose charges a spark faster than anything. Here is your mission."],
      ["narrator", "Two days out, the Pole runs on pure teamwork: elves covering shifts, reindeer resting, cocoa appearing wherever anyone stands still for a minute. Nobody does Christmas alone, not even Santa."],
      ["narrator", "Joy's last kindness mission of the year is the simplest one there is."],
      ["joy", "Joy, cheer desk! Kind acts are my favorite kind of mail. Send it in and I will stamp it twice."]
    ],
    story: "Two days out, the Pole runs on pure teamwork: elves covering shifts, reindeer resting, cocoa appearing wherever anyone stands still for a minute. Nobody does Christmas alone, not even Santa. Joy's last kindness mission of the year is the simplest one there is.",
    mission: "Ask someone at home, 'What can I do to help?' and then actually do that thing. Report what it was."
  },
  {
    title: "Finale Day 24: Christmas Eve, Full Glow",
    type: "REPORT",
    beats: [
      ["captain", "Orders from Santa, Scouts. Watch closely this week and tell us what you saw. Here is your mission."],
      ["narrator", "This morning the Star reached full glow for the first time in years, and the light reached all the way to your street. A year of reports, missions, kindness, and honest Did-Its did that."],
      ["gimble", "Fine. FINE. I quit. A gremlin cannot eat glow when the kids keep making more of it. I am moving somewhere quieter. Like a couch."],
      ["narrator", "Santa leaves tonight with the best-informed sleigh in history, and Captain is coming home a Scout Trainer, mission complete."],
      ["joy", "Special delivery for Joy! When you finish, I will read it, stamp it, and do a little cheer. Hooray for you!"]
    ],
    story: "This morning the Star reached full glow for the first time in years, and the light reached all the way to your street. A year of reports, missions, kindness, and honest Did-Its did that. Santa leaves tonight with the best-informed sleigh in history, and Captain is coming home a Scout Trainer, mission complete.",
    mission: "File the final Elf Report of the year: leave Santa and Captain a Christmas Eve message they will never forget."
  },
  {
    title: "Finale Day 25: The Letter Worked",
    type: "FUN",
    beats: [
      ["captain", "Captain here. Even leaders get silly orders sometimes. This week's mission is below."],
      ["narrator", "Christmas morning, and somewhere in the happy chaos is a red-spined letter's worth of proof: a living letter works better than a frozen one. The Star is bright, the Vault is already opening a fresh drawer for next year, and Captain left one last note on the way out: 'Same time next year, Scouts."],
      ["narrator", "Keep updating.'"],
      ["joy", "Joy, cheering! This one is supposed to be fun, so go have it. Report back for your gold stamp!"]
    ],
    story: "Christmas morning, and somewhere in the happy chaos is a red-spined letter's worth of proof: a living letter works better than a frozen one. The Star is bright, the Vault is already opening a fresh drawer for next year, and Captain left one last note on the way out: 'Same time next year, Scouts. Keep updating.'",
    mission: "Celebrate like a North Pole Scout: tell your family your favorite moment of the whole year-long mission, and eat something festive while doing it."
  }
];

// Build the full schedule and attach dates and locations.
function chapterDates() {
  const dates = ["2026-12-24"];
  const cursor = new Date(Date.UTC(2026, 11, 28));
  for (let i = 0; i < 49; i++) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 7);
  }
  for (let day = 1; day <= 25; day++) {
    dates.push("2027-12-" + String(day).padStart(2, "0"));
  }
  return dates;
}

const CHAPTERS = CHAPTER_DATA.map(function (entry, i) {
  return {
    id: i + 1,
    title: entry.title,
    type: entry.type,
    story: entry.story,
    beats: entry.beats,
    mission: entry.mission,
    date: chapterDates()[i],
    location: entry.location || LOCATIONS[i % LOCATIONS.length]
  };
});

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CHAPTERS: CHAPTERS, LOCATIONS: LOCATIONS };
}
