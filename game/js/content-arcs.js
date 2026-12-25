// The season-long plots. A story is one opening season, one middle season and one final season, drawn at random.
// Script lines:
//   @place            change scene            + id = look "Name" @ spot dir   put someone on stage
//   id: words         someone speaks          : words    narration            c1!shock  a companion reacts in their own voice
//   * trope           the player discovers it ? / ~      a fork: ~ choice | trope | effects | what happens
//   > id spot         walk                    x id       leave the stage      ! command [args]
//   [flag] line       only if that flag or trope is in this story ([!flag] only if not)
G.ARCS = {};
G.ARCS.season1 = {
  summoned: {
    trope: 'the-one-true-hero',
    name: 'Summoned Hero',
    pitch: 'A king needs a hero. Sword, cape, prophecy, the usual.',
    blurb: 'the kingdom of {land} summoned me to defeat the Demon Lord',
    text: `
== 1 | Welcome, Hero (Please Mind the Carpet) | A kingdom, a prophecy, and a receipt.
@ throne
+ king = king "King {king}" @ throne d
+ priest = bishop "Court Bishop" @ left r
+ guard = knight "Royal Guard" @ right l
! rune
: Light. A ring of robes. A carpet that costs more than your apartment.
priest: It worked! Your Majesty, the ritual WORKED!
* hero-summoning-ritual
king: Welcome, brave hero. The Demon Lord {villain} stirs in the north. You alone can end this. We have a crystal to prove it.
guard: Place your hand on the measuring crystal, please.
! flash
: The crystal thinks about it. Then it does something crystals do not normally do.
? What does the crystal do?
~ It shatters into powder | the-measuring-crystal-breaks | stat:atk+2 rating+4 | The room goes quiet. A bishop faints. Somebody starts sweeping.
~ It reads "Hero (Extra)" | the-extra-fifth-hero | gold+60 stat:spd+2 | "Extra?" says the king. "We ordered one." They give you the small bag of silver.
~ It overflows and reads zero | stat-overflow | stat:mag+3 rating+2 | "Zero," says the bishop, sadly. Behind him the zero quietly rolls over again.
~ It shows a shield, and only a shield | the-shield-nobody-wanted | stat:def+4 rating+3 | Everyone looks at the floor. The guard mouths the word "sorry".
~ It asks for a second opinion | unreadable-glitched-entry | stat:mag+2 stat:atk+1 | The letters crawl. For a second you could swear they spell your name in the wrong alphabet.
king: ...Splendid. Take these forty coins, a stick, and our full confidence.
* king-who-only-wants-the-weapon
guard: The road to {town} is through the meadow, hero. Mind the rabbits. I am not joking about the rabbits.
! explore meadow
: At the end of the meadow, three people are having three very different bad days.
! choosealy
: Something large steps out from behind a much smaller tree.
! fight goblinking
: The road to {town} is open again. By evening, everyone at the inn has heard about it. By midnight, the story has a dragon in it.
* mistaken-for-someone-much-greater
== 2 | The Guild Has a Form for That | A guild, a dungeon, and a very tired receptionist.
@ town:starter
+ rec = guildgirl "Receptionist {girl}" @ square d
! center rec
rec: Welcome to the Adventurers’ Guild! Name? Class? Next of kin?
* guild-registration
c1!shock
rec: Everybody starts at rank F. The dungeon to the east is strictly for rank C and above, so please don’t go there.
? Everybody at the bar is watching. What do you do?
~ Drop your loot on the counter. All of it. | too-much-loot-for-one-desk | gold+120 rating+3 | The desk gives up first. The receptionist closes her eyes and counts to ten.
~ Ask politely for the herb quest | herb-gathering-quest | item:potion+3 stat:hp+8 | You bring back the herbs. And the field. She has never seen anyone bring back the field.
~ Get challenged by a very large veteran | veteran-picks-a-fight-with-the-newbie | rating+5 stat:atk+1 | One finger. He goes through the door, which was closed. He buys you a drink through the hole.
~ Skip straight to rank A by accident | skipping-three-ranks-at-once | rating+4 harden | You signed the wrong form. The wrong form was very binding.
rec: The dungeon. Fine. You are all going to the dungeon anyway. They always go to the dungeon.
! roam
! explore dungeon
! joinrandom
! fight minotaur
rec: You came BACK? From floor ten? I have to do SO much paperwork.
* overworked-guild-clerk
: Outside, a rider arrives with a letter. The horse looks worse than the news.
== 3 | The First of Four Generals (Alphabetically) | A general arrives. He has brought a map, a cape and a complaint.
@ road:{b1}
+ sol = knight "Bleeding Soldier" @ right l
sol: The fortress... has fallen. One of the four generals. He came through the wall. The wall was RIGHT THERE.
* border-fortress
c1!worry
sol: My fiancée and I... we were going to open a bakery...
* soldier-with-a-fiancee
? He is fading.
~ Give him your last potion | too-nice-for-this-world | rating+4 bond+1 flag:baker | He lives. He opens the bakery. You get bread for the rest of your life.
~ Promise to win for him | i-will-protect-everyone | stat:atk+2 | He nods. He is fine, as it turns out. It was mostly ketchup. But you did promise.
~ Tell him never to mention the bakery again | death-flags | stat:def+2 rating+3 | "Stop talking about the future," you say. He stops. The bleeding stops. You are not sure how, but you know why.
! explore {b2}
! choosealy
! fight general
: He turns to dust, very slowly, while still talking.
* explaining-spectator
: Far away, three silhouettes look at a map. One of them laughs. The other two wait for him to finish.
* demon-lords-four-generals
== 4 | The Demon Lord Has Prepared Refreshments | The castle. The throne. The thing the king did not mention.
@ road:castle
: The gates are open. There is a mat. The mat says WELCOME, and somebody has tried to scratch it off.
c1!worry
c2!shock
! explore castle
@ dark
+ dl = demonlord "Demon Lord {villain}" @ throne d
dl: You are early. The last hero took nine years.
dl: Before we begin. Did they tell you what happens to heroes afterwards?
? He seems to really want an answer.
~ Ask him to explain | villain-chapter-that-makes-you-care | flag:listened rating+4 weaken | He explains. It takes a while. There are diagrams. You begin to dislike the king.
~ Attack mid-sentence | i-have-no-choice-then | stat:spd+2 weaken | He had NOT finished. He is furious about it, and also bleeding.
~ Offer him a job | the-final-boss-is-offered-a-job | rating+6 harden | He laughs until he cries. Then he asks what the pension is like. Then he attacks, out of habit.
~ Ask if the war could just... stop | demon-lord-wanted-to-be-stopped | flag:listened rating+3 stat:def+2 | "I asked first," he says. "Eleven letters." Then the seal behind him moves, and it is no longer up to either of you.
! fight demonlord
dl: Heh. Good. You should know... the ritual that brought you here... it does not have a second half.
* summoned-heroes-never-go-home
: The kingdom throws a parade. The king smiles with all of his teeth. You keep thinking about the ones who came before you.
* founding-day-parade
: And under the throne room, in a circle that never quite stopped glowing, something else is on its way through.
`,
  },
  banished: {
    trope: 'banished-from-the-heros-party',
    name: 'Banished Support',
    pitch: 'You already have a party! They are firing you on Monday.',
    blurb: "I was banished from the Hero's party and accidentally got better friends",
    text: `
== 1 | Turn In Your Gear, the Door Is Over There | You are on the hero’s team. Briefly.
@ inn
+ rival = rival "{rival} the Hero" @ counter d
+ a = noblef "Mage Prisca" @ left r
+ b = knight "Paladin Horst" @ right l
: You have been here for three years. You carry the bags. You also cast the buffs, cook, draw the maps and pay for the rooms, but nobody asked about that.
* the-unnoticed-support-mage
rival: So, we had a meeting. Without you. About you.
b: You never do any damage.
a: You just sort of... stand there. And we win.
rival: You are holding us back. Leave the gear.
* party-leader-who-fires-the-wrong-person
? They are waiting for you to cry.
~ Leave the gear. Keep the maps. | overpowered-and-hiding-it | stat:mag+2 stat:hp+8 | You leave the sword, the armour and the tent. You do not mention that you were the reason they worked.
~ Say "It will be too late to come back." | it-is-too-late-to-come-back | rating+5 | The whole tavern goes "ooooh". Somebody at the back writes it down.
~ Turn off all of your buffs at once | the-party-collapses-without-them | stat:atk+2 rating+3 flag:petty | {rival}’s sword gets eleven times heavier. He pretends it did not.
~ Ask for a reference letter | polite-face-screaming-thoughts | gold+90 | "Hard worker. Quiet. Probably not important." You will frame it one day.
rival: Good luck out there. You will need it. Ha. HA.
: You walk out into the evening. For the first time in three years your bag weighs nothing.
! explore meadow
: On the road, three people are in trouble. Old habits. You carry things. You help.
! choosealy
! fight bandit
c1!win
: Your new friend looks at you strangely. "Were you doing something back there? I felt... enormous."
* support-from-the-back-row
== 2 | Weak Skill, Terms and Conditions Apply | A new town, a new team, and somebody finally reads your skill description.
@ town:{t1}
+ el = elder "Appraiser {elder}" @ square d
! center el
el: Let me see that skill of yours. Hm. Hmm. Hmmmm. Sit down. No. I meant me.
* weak-skill-that-is-secretly-broken
el: This says "Slight Support". The word "slight" is a spelling mistake.
c1!shock
el: Child, whoever let you go must be very, very stupid.
? You could tell people.
~ Register as rank F and say nothing | secret-s-rank-identity | rating+3 stat:spd+2 | "F," you say. Behind you the crystal has caught fire. "F," you say again.
~ Start teaching orphans on Tuesdays | orphanage-hero | bond+1 rating+3 stat:hp+8 | Eleven children can now lift a cow. The sister in charge has questions.
~ Open a small shop | opening-a-shop | gold+180 | By closing time there is a queue. By Friday there is a rival shop. By Sunday they have given up.
! roam
! explore {b1}
! joinrandom
! fight spider
: News travels. In the capital, the Hero’s party has just failed to beat a slime.
* bouncing-ball-crowd
== 3 | Please Come Back (We Did Not Mean It) (We Did) | An old friend with a new problem.
@ town:{t1} | dusk
+ rival = rival "{rival} the Hero" @ square d
+ a = noblef "Mage Prisca" @ left r
! center rival
: He looks thinner. The cape has a hole in it. The hole has a hole in it.
rival: Hey! Buddy! Pal! We have been talking, and we have decided to forgive you.
* old-party-begs-you-to-return
c1: ...Forgive?
a: Everything is so HEAVY. Why is everything so HEAVY?
? Everybody turns to look at you.
~ "Who are you?" | bully-does-not-recognise-you | rating+6 | You really do have to think about it. That is what breaks him.
~ Say no. Kindly. | rejection-done-kindly | bond+1 stat:def+2 | "I hope you find somebody," you say, and mean it. It is so much worse than shouting.
~ Send them home with a list of what you used to do | log-of-everything-that-happened | rating+3 gold+100 | It is nine pages long. Item one is "Everything". Prisca sits down in the road.
~ Hire them as porters | the-banisher-gets-banished | gold+200 rating+4 flag:petty | They carry the bags. The bags are heavy. You have thoughts about this and keep them.
rival: You think you are better than me? There is a dungeon to the north. I will show EVERYONE!
: He runs off. He runs off in the wrong direction. He comes back, and runs off the other way.
* no-sense-of-direction
! explore {b2}
! choosealy
! fight golem
: Behind the guardian, a door. Behind the door, {rival}, holding something that glows and should not.
* classmate-drunk-on-power
== 4 | The Hero’s Last Bag | It ends the way it began: with luggage.
@ road:ruins
+ a = noblef "Mage Prisca" @ right l
a: He took the core. He said it told him he was special. It has been a long time since anyone told him that.
* corrupted-by-power
? She will not meet your eyes.
~ "Then let’s go and get him." | going-back-for-one-person | bond+1 rating+3 flag:mercy | "After everything?" she says. You are already walking.
~ "Then I will stop him." | trial-by-combat | stat:atk+3 | No speech. Prisca notices the absence of a speech, and is afraid.
~ "Did he at least keep the tent?" | tent-with-a-hot-shower | gold+80 | He did not keep the tent.
! explore ruins
c1!worry
@ road:ruins | storm
+ rival = rival "{rival}" @ center d
rival: You were always there. Behind me. HOLDING me back! Now look! LOOK AT ME!
c2: Was that supposed to be a sentence?
! fight rival
rival: ...I could not lift the sword. After you left. Not once. I told everyone it was a new stance.
[mercy] : You help him up. He lets you. Neither of you says anything for about a mile.
[mercy] * forgiven-but-not-forgotten
[!mercy] : You leave him sitting there. He will tell this story one day, and in his version he will be sorry sooner.
[!mercy] * villains-own-trap
: The guild makes you rank S. The certificate has your name on it. Spelled correctly.
* public-vindication
: That night the core, in its box, says your name. And then it says a name you have not used since Earth.
`,
  },
  villainess: {
    trope: 'the-villainess-on-the-day-of-the-fall',
    name: 'Villainess on Judgement Day',
    pitch: 'You are the villain of a romance game. The trial is in four minutes.',
    blurb: 'I woke up as the villainess four minutes before my engagement was broken',
    text: `
== 1 | The Music Stops, the Finger Points | A ball, an accusation, and a mouthful of cake.
@ hall
+ prince = prince "Prince {rival}" @ center d
+ saint = saint "Lady {saint}" @ right l
+ n = noble "Lord Spitting-Tea" @ left r
: You know this ballroom. You have seen it four hundred times, on a cracked phone, on the train.
prince: {hero}! I hereby BREAK our engagement! In front of everyone! With a prepared speech!
* engagement-broken-in-public
n: PFFFFT-
* noble-who-spits-out-his-tea
saint: (She smiles, just at you, just for a second. It is the smile of someone who has read the walkthrough.)
* reborn-in-a-romance-game
? In the game, this is where you scream and get exiled.
~ "Accepted. May I have that in writing?" | business-before-romance | gold+200 rating+3 | He had not prepared for that. There was no page for that. You get it in writing, with a settlement.
~ Finish your cake first | extra-in-a-villainess-story | stat:hp+10 rating+4 | You hold up one finger. The whole court waits while you finish. It is very good cake.
~ Produce a small glowing crystal | evidence-crystal | rating+6 flag:evidence | It plays the entire staircase incident. In colour. With sound. "Oh no," says the staircase.
~ Laugh. The haughty one. | haughty-laugh-practice | stat:mag+3 rating+2 | OH-HO-HO-HO. Glass breaks. Somewhere, a dog. You have never felt so alive.
prince: You will... you will leave this palace! Exile! To the frontier! It is AWFUL there!
: It has a lake. You looked it up.
* exiled-to-the-frontier
! explore blossom
: On the road out, three people have also had enough of the capital.
! choosealy
! fight treant
== 2 | A Notebook Full of Doom | You remember how the game ends. You would prefer that it didn’t.
@ library
+ m = maid "Maid Anne" @ left r
m: My lady, you have written "DEATH" forty times. And drawn a cabbage.
* doom-avoidance-notebook
: In the original story you die in route one, route two, route three, and, for some reason, the cooking minigame.
* villainess-with-a-bad-ending
c1!shock
? Which doom do you deal with first?
~ Befriend the future assassin | saving-the-future-villain | bond+1 rating+3 | He is nine. He likes frogs. You buy him a frog. The timeline makes a small sound, like a zip.
~ Learn to farm, just in case | farming-as-an-exile-plan | stat:hp+12 item:potion+2 | If all else fails: potatoes. You are frighteningly good at potatoes.
~ Practise throwing toy snakes | throwing-toy-snakes | stat:spd+3 rating+4 | The prince is afraid of snakes. This has never once been useful. It will be. IT WILL BE.
~ Hold a meeting inside your own head | council-of-selves-in-her-head | stat:mag+3 stat:def+1 | The motion carries four votes to one. The one keeps shouting about cake.
m: Also, my lady, the academy has re-admitted you. The headmaster sounded frightened.
! place town:academy
! roam
! explore dungeon
! joinrandom
! fight chimera
: A monster from the second-to-last chapter. In chapter two. The story has noticed that you are not where it left you.
* the-plot-snaps-back
== 3 | Everyone Asks Her to Stay | A tea party. With witnesses. And, probably, poison.
@ hall
+ d = noblef "Countess Ottoline" @ left r
+ saint = saint "Lady {saint}" @ right l
d: More tea, dear? It is a new blend. The foxgloves are from the garden.
* tea-party-ambush
c1!worry
? There is a faint smell of almonds.
~ Drink it, smile, ask for more | poison-that-tastes-nice | stat:hp+12 rating+5 | You built up a resistance. Out of spite. The countess watches you finish the pot and goes slightly grey.
~ Swap the cups with one flick of a fan | duchess-with-a-fan | stat:spd+2 rating+3 | Nobody saw. Everybody saw. The countess excuses herself, at speed.
~ Compliment her embroidery until she confesses | older-noblewoman-who-takes-a-shine | bond+1 gold+120 | It takes eleven minutes. She is just so lonely. You are now going to her daughter’s wedding.
saint: You keep ruining it. Every flag. Every event. Do you have ANY idea how rare the garden scene is?
saint: You are like me, aren’t you. You came from there as well.
* heroine-who-is-also-reborn
! explore {b1}
! choosealy
! fight copy
: It wore your face, and it knew your lines. It was the villainess, the real one, the one the story still wanted.
* the-original-soul-is-still-here
== 4 | The Trial Will Now Be Rescheduled | The graduation ceremony. Every route ends here.
@ hall | dusk
+ prince = prince "Prince {rival}" @ center d
+ saint = saint "Lady {saint}" @ right l
prince: We are gathered to celebrate our graduates, and also to accuse someone! It is a tradition!
* graduation-ceremony
saint: She pushed me down the stairs!
[evidence] : You press play on the crystal again. There is a long silence. The staircase is vindicated.
[!evidence] : "Which stairs?" you ask. "This building is one storey high."
prince: I... wait. Is it? It IS one storey high.
* public-vindication
saint: No. No! I did not come this far to get the FRIENDSHIP ending!
? The floor begins to glow in a way that was not in the game.
~ Offer her your hand | the-villainess-and-heroine-team-up | rating+5 flag:mercy weaken | For one second she almost takes it. The thing in the floor notices her hesitate.
~ Offer her the prince | rejection-done-kindly | rating+4 | "Honestly, take him," you say. The prince looks from one of you to the other. "Do I get a..." "No."
~ Slap her. Once. For the maid. | slap-heard-round-the-ballroom | stat:atk+3 rating+5 | They hear it in the stables. They hear it in the next duchy. Anne, by the wall, sits down very slowly.
! explore glitch
! fight saint
saint: It was only ever a game. Why does it HURT?
[mercy] : You sit down beside her on the broken floor. "I used to skip the dialogue," you admit. She laughs. It is an ugly, real laugh.
[mercy] * heroine-who-picks-the-villainess
: The prince asks, in a very small voice, whether the engagement might be... back on.
: OH-HO-HO-HO.
* the-kingdom-regrets-it
: But the credits do not roll. The sky flickers, like a screen, and a line of text appears where the moon should be: NOBODY TOLD YOU THERE WAS A SEQUEL?
* nobody-told-me-there-was-a-sequel
`,
  },
  slowlife: {
    trope: 'i-only-want-a-quiet-life',
    name: 'Slow Life',
    pitch: 'No quests. No war. A small field. That is all. Honest.',
    blurb: 'I only wanted a quiet farm but now it has a flag and an army',
    text: `
== 1 | A Small House, a Small Field, No Plot Whatsoever | A field. A house. Absolutely nothing happens. Nothing!
@ road:meadow
+ clerk = clerk "Land Clerk" @ right l
clerk: Here is your deed. It is mostly swamp. Some of it is on fire. Nobody has ever come back.
* useless-land-grant
clerk: Sign here. And here. And here, to say I warned you.
: You breathe in. No phones. No meetings. Somewhere a bird is singing, slightly out of tune.
* vow-never-to-overwork-again
? What do you do first?
~ Build a small cottage | cottage-at-the-edge-of-the-woods | stat:hp+10 | Two rooms, one kettle. By sunset the kettle has already boiled for three passing strangers.
~ Dig. Just dig. See what happens. | hot-spring-discovery | rating+4 stat:hp+6 | Steam. Hot water. A turtle. The turtle was here first and is willing to share.
~ Plant vegetables from home | growing-vegetables-from-home | item:potion+3 stat:mag+1 | They come up overnight. One of them says good morning.
~ Dig a well and hit something that says "ow" | elder-dragon-asleep-under-the-city | rating+3 flag:dragon | You put the lid back on the well. You decide not to think about the well.
: You make a sign. The sign says: PLEASE DO NOT START ANYTHING HERE.
! explore meadow
: Three people are standing on your lawn. They all look like the beginning of something.
! choosealy
! fight goblinking
: The goblins put down their clubs. "Boss gone. You boss now? You have... soup?"
* goblin-platoon
== 2 | The Village Was an Accident | You did not found a village. It merely occurred.
@ town:village
+ el = goblin "Goblin Foreman" @ square d
! center el
el: Boss! We finish bath house, market, second bath house. What we do after lunch?
* founding-a-village
c1!shock
: There are forty-one people here. You have counted twice. Some of them have already named streets after you.
* the-town-learns-to-like-you
? The new villagers look at you expectantly.
~ Introduce paid holidays | paid-holidays-introduced | bond+1 rating+4 | Total silence. Then one goblin, in tears: "We just... stop? And still have money?"
~ Invent soap | soap-and-shampoo | gold+220 | A merchant sniffs the air. He sells his horse on the spot to invest.
~ Teach everybody to read | school-for-everyone | stat:mag+3 rating+2 | By winter the goblins have a newspaper. It has a letters page. The letters page has opinions.
~ Build a wall. Overnight. | city-walls-overnight | stat:def+3 | "Is it too much?" you ask, looking up. Looking further up. "It is fine," you decide.
! roam
! explore forest
! joinrandom
! fight treant
el: Boss. Man came. Fancy hat. Says village is... "undeclared taxable income".
* neighbour-lords-jealousy
== 3 | A Neighbour With a Clipboard | Somebody would like to buy your village. With an army.
@ town:village | dusk
+ lord = lord "Lord {lord}" @ square d
+ s1 = soldier "Hired Spear" @ left r
! center lord
lord: Charming. Rustic. Mine. The law says that anything nice within ten miles of me is mine.
* fat-corrupt-lord
c1!worry
? He is standing on your turnips.
~ Buy his debts | buying-the-debt | gold+50 rating+5 weaken | You hand him a folder. He owes you his castle, his hat, and, since this morning, his horse.
~ Offer him dinner | chocolate | bond+1 weaken | He eats three helpings and weeps. He is still going to attack you, but his heart is not in it.
~ "Get off my turnips." | farmer | stat:atk+3 rating+3 | You say it quietly. Every goblin in the village stops hammering at the same time.
lord: You will regret this! I have MERCENARIES! I have a LADDER!
! explore {b1}
! choosealy
! fight lord
: He surrenders the castle. You did not want the castle. Now there is a castle.
* accidentally-founding-a-nation
: That night the ground turns over. Just once. Like somebody in bed.
== 4 | Please Do Not Wake the Dragon | The well has started to snore.
@ town:village | night
+ el = goblin "Goblin Foreman" @ square d
! center el
el: Boss. Well is snoring.
[dragon] : You KNEW about the well.
[!dragon] : "Wells don’t snore," you say. The well snores. The windows rattle.
* world-ending-relic-in-a-shed
c1!shock
c2!worry
? The first crack runs right through the turnips.
~ Evacuate everyone. You stay. | leave-this-to-me-and-go | rating+5 stat:def+2 | Nobody goes. You ask again. Forty-one people and a turtle fold their arms.
~ Sing it a lullaby | song-magic | weaken rating+4 | It works for nine seconds. They are the most beautiful nine seconds of your life.
~ Bring it breakfast | dragon-taxi | weaken stat:hp+8 | A cartload of pancakes goes down the well. There is a pause. There is a burp that takes the roof off the barn.
! explore cave
@ road:cave
: It opens one eye. The eye is bigger than your house.
! fight dragon
: The dragon considers you. It considers the pancakes. It lowers its chin on to the market square, very gently, and goes back to sleep there.
* retirement-fund-target
: You own a nation, two bath houses and a dragon. In the morning, three letters arrive. An empire, a church and a Demon Lord would all like a word with you.
* kingdom-empire-holy-state
: You read them all. You look at your field. You put the kettle on.
`,
  },
  monster: {
    trope: 'evolution-choice-screen',
    name: 'Reborn as a Monster',
    pitch: 'Bad news about your hands. Good news about your appetite.',
    blurb: 'I was reborn as a cave monster and I am somehow the reasonable one',
    monster: 1,
    text: `
== 1 | Where Are My Hands? | You open your eyes. Technically.
@ road:cave
: Dark. Damp. You try to stand up. There is a problem with the word "stand". There is a problem with the word "up".
? What are you?
~ Round. Wobbly. Blue. | slime | form:slime stat:def+3 stat:mag+2 | You are a slime. On the bright side, you no longer have a back, so your back no longer hurts.
~ Many legs. So many legs. | spider | form:spider stat:spd+4 stat:atk+1 rating+3 | You are a spider. You scream. It comes out as "skree". You scream about that as well.
~ Bony. Very bony. | skeleton | form:skeleton stat:atk+3 | You are a skeleton. You are briefly worried about breathing, and then about not needing to.
~ Small. Green. Angry. | goblin | form:goblin stat:spd+2 stat:atk+2 | You are a goblin. Life expectancy: three years. Promotion prospects: excellent.
~ You are a box. With teeth. | mimic | form:mimic stat:hp+16 stat:atk+2 rating+5 | You are a mimic. Somebody opens you. You are both very embarrassed about it.
~ You are... a wolf? A small one? | wolf-or-fenrir-pup | form:wolf stat:atk+2 stat:spd+3 | You are a pup, white as milk. Every adventurer who sees you says "aww". It is a tactical advantage.
???: Heh. Another one with thoughts in its head. I have not had anybody to talk to in three hundred years.
* storm-dragon-in-a-cave
???: Want a name? Names are power here. I have been saving a good one.
* name-giving-grants-power
! explore cave
: In the last chamber three others are trapped, for three very different reasons. Two of them scream when they see you.
! choosealy
! fight spider
: You eat what is left. You feel terrible about it. Then a small box opens in front of your eyes. LEVEL UP.
* stat-gain-from-eating-monster-meat
== 2 | The Goblins Would Like a Manager | The village is starving. You have a spreadsheet mind and a monster’s body.
@ town:village | dusk
+ el = goblin "Goblin Elder" @ square d
! center el
el: Great One! Wolves take our young. Please. We offer all we have. It is one turnip.
* village-chief-with-a-problem
: You look at the turnip. It is the first thing anyone has offered you in this life. It is possibly the first in either.
c1!tease
? They are all kneeling. It is awkward.
~ Give every single one of them a name | goblin-platoon | bond+1 stat:mag+2 rating+3 | Forty names. By the last few you are very tired, and one of them is called Gary. In the morning they are all a foot taller.
~ Return the turnip. Ask for a chair. | wants-to-be-average | stat:hp+10 | They bring a chair. It has skulls on it. "Without the skulls," you say. They have never heard of "without the skulls".
~ Adopt the wolves instead | wolf-pack-at-the-door | stat:spd+2 rating+4 | The wolves were hungry as well. By evening everyone is eating one enormous stew and nobody remembers the war.
! roam
! explore forest
! joinrandom
! fight goblinking
: The old chief lies in the road and laughs. "You FED them," he says. "In all my years. I never thought of FEEDING them."
* food-crisis-solved-with-octopus
== 3 | Adventurers Are the Monsters Here | People with swords have arrived. They are very polite about the treasure.
@ town:village
+ ad = rival "{rival}, Rank B" @ square d
+ el = goblin "Goblin Elder" @ left r
! center ad
ad: Wow. A monster town. With... bunting. Do you know how much EXPERIENCE is standing around here?
* monsters-give-experience
el: We have tea, traveller. And biscuit.
c1!worry
? His hand is on his sword. The children are watching.
~ Speak | the-monster-can-talk | rating+5 weaken | "Good afternoon," you say. {rival} drops the sword. "It... it said GOOD AFTERNOON."
~ Show him the school | demons-who-are-just-people | bond+1 rating+3 | Eleven goblins sing the alphabet. He stays for all twenty-six letters. He goes home and does not sleep.
~ Take a human shape | finally-gets-a-human-form | form:human rating+4 stat:mag+2 | It pinches. You look down. Hands! You wave them about. {rival} falls over. You had forgotten about trousers.
ad: They... they are paying me. By the ear. I did not know. I did NOT know. The orcs are coming, and it is not for the ears.
! explore swamp
! choosealy
! fight orcking
: He was only ever hungry. They all were. You promise him, while he can still hear it, that they will eat.
* famine
== 4 | A Nation of Things Under the Bed | The humans have a word for a monster with a town. The word is "Lord".
@ town:village | dusk
+ env = noble "Envoy of {land}" @ square d
! center env
env: On behalf of the king, we hereby recognise... this. Whatever this is. As a disaster. An official one. Category: calamity.
* sss-rank
c1!win
env: Also the Church is sending an army. That is separate. I am very sorry. The biscuits were lovely.
* corrupt-church
? The town is waiting for your orders.
~ Everybody eats first | everyone-eats-at-the-same-table | bond+1 stat:hp+12 | One table. Goblins, wolves, orcs, one confused envoy. If it ends tomorrow, it ends after dessert.
~ Negotiate from the top of a very large wall | defences-that-embarrass-the-capital | stat:def+4 rating+3 | The army stops to look at the wall. Several engineers in the army begin to cry.
~ Accept the title | demon-lord-out-of-politeness | stat:mag+4 rating+5 harden | They looked so hopeful. It would have been rude. You are now a Demon Lord. There is a sash.
! explore {b2}
! fight bishop
[!finally-gets-a-human-form] : That night you wake up with toes. You count them. You count them again. Everybody is very nice about the screaming.
[!finally-gets-a-human-form] ! form human
[!finally-gets-a-human-form] * finally-gets-a-human-form
: They raise a flag. It has your face on it, or your lack of one. You did not ask for a flag. You find that you are standing very straight.
* accidentally-founding-a-nation
: Up on a hill, somebody in white is taking notes. She wrote YOU down as well, once. At a desk, in a very white room.
`,
  },
  game: {
    trope: 'log-out-button-missing',
    name: 'Trapped in the Game',
    pitch: 'You have played this one before. There used to be an exit button.',
    blurb: 'I logged in to my old game and the log-out button is missing',
    text: `
== 1 | Server Status: Fine | It is launch day. Everybody is having a lovely time.
@ town:starter
+ p1 = guildgirl "xX_{girl}_Xx" @ left r
+ p2 = knight "TankDad58" @ right l
! center p1
p1: Okay, has anyone found the log-out button? Mine is just... a gap.
* log-out-button-missing
p2: It’s probably a bug. My kids have got school tomorrow, so. They’ll patch it. They’ll patch it.
! shake
: The sky goes red. Letters the size of buildings scroll across it. They are very well formatted.
???: WELCOME, PLAYERS. YOU WILL LEAVE WHEN THE TOWER IS CLEARED. DYING HERE MEANS DYING THERE. HAVE FUN!
* dying-here-means-dying-there
c1!shock
? The square is full of people screaming. You have played this game before.
~ Run for the good hunting ground, now | beta-tester-advantage | stat:spd+2 gold+100 | You remember where everything is. You try not to look at the people you run past.
~ Stay. Explain the controls to the beginners. | the-heros-teacher | rating+5 bond+1 stat:hp+6 | You stand on the fountain and shout about dodge-rolling until your voice goes. Eleven people will live because of it.
~ Shout "STATUS!" and hope | shouting-status-at-nothing | stat:mag+2 | It works. You now have a glowing box. In the corner it says: LUCK, 3. You close the box.
~ Notice that you logged in on your joke character | woke-up-as-my-joke-character | stat:def+3 rating+4 | Its name is still visible to everyone. You are not going to say it aloud. They are all going to say it aloud.
! explore meadow
: Three players are pinned down. One is a stranger, one is stranger, and one is asleep.
! choosealy
! fight goblinking
== 2 | Raid Night Is Now Every Night | A dungeon. A wipe. A schedule with colour coding.
@ inn
+ p2 = knight "TankDad58" @ center d
p2: I have made a rota. If we clear one floor a day, I am home for sports day.
* raid-with-a-planning-table
: Nobody tells him that time might be running differently out there. Everybody has thought of it.
* time-ran-differently
c1!worry
? He holds up the plan. It has stickers on it.
~ Follow the plan exactly | smug-tactician | stat:def+2 weaken | It is, horribly, a very good plan. The stickers mean things.
~ Go in alone, ahead of everyone | clearing-it-solo | stat:atk+3 rating+4 harden | They call you something for it, afterwards. It is not a nice name. It is catchy, though.
~ Open the world’s first restaurant first | hamburger | bond+1 stat:hp+8 gold+80 | Food here tastes of nothing. Then you find out how to cook. A grown man hugs you for four minutes.
! place town:starter
! roam
! explore dungeon
! joinrandom
! fight spider
p2: One floor down! Ninety-nine to go! ...Do you think they will have moved sports day?
* hundred-floor-labyrinth
== 3 | Somebody Here Is Not a Player | Players are vanishing. The village people have begun to dream.
@ town:{t1}
+ npc = villagerf "Innkeeper’s Daughter" @ square d
! center npc
npc: Welcome to the inn! It is ten coins a night! It is ten- it is... why do I always say that? Have I said that before?
* this-is-not-a-game
c1!shock
npc: I had a dream that I was looking out of a window, and behind the window there was a hand, moving a small arrow.
? She is shaking. She is not supposed to be able to do that.
~ Ask for her name | everyone-you-helped-comes-back | bond+1 rating+4 flag:npc | Nobody has ever asked. She thinks for a long time. She picks one. It suits her.
~ Tell her the truth | this-world-is-a-simulation | rating+3 stat:mag+2 flag:npc | She is quiet. "Then who," she says, "is looking out of YOUR window?"
~ Pay the ten coins | loaf-of-bread-exchange-rate | stat:hp+10 | You pay. You always pay. She smiles, and it reaches her eyes this time, and that is worse.
! explore {b1}
! choosealy
! fight dullahan
: In its armour there was a name tag. GAME MASTER 04. He was as stuck as you are.
* boss-who-wants-to-talk
== 4 | The Top Floor Has No Ceiling | The last floor. The one that was never in the beta.
@ road:glitch
+ p2 = knight "TankDad58" @ left r
p2: Listen. If I don’t... my youngest is called {girl}. She plays the trombone. Badly. Tell her it was wonderful.
* death-flags
? He is already walking to the front.
~ Drag him back. By the cape. | going-back-for-one-person | rating+5 bond+1 flag:dad | "You tell her yourself," you say. He is crying in a helmet, which echoes.
~ Trade places with him | bridge-held-by-one-person | stat:def+4 rating+4 flag:dad | You take the front. It is very quiet up here. You can hear all of them breathing behind you.
~ Tell him that trombone is an excellent instrument | team-mother-healer | bond+1 stat:hp+10 flag:dad | You talk about the trombone for six floors. He forgets to be brave. It saves his life.
! explore glitch
@ road:glitch
! fight floorboss
! flash
???: ...Huh. You actually did it. I had not written anything past here.
* world-of-a-game-i-never-finished
: The sky opens. LOG OUT, says the sky, politely. There are nine hundred people behind you, and the button is very small.
[npc] : The innkeeper’s daughter is standing there too. She does not have a button.
[npc] * reverse-isekai
[dad] : TankDad58 vanishes first, mid-sentence, already late for sports day.
: You let them go ahead. You always let them go ahead. When you reach for the button at last, it is grey. "See you in the expansion," says the sky.
* everyone-online-got-taken
`,
  },
};

G.ARCS.season2 = {
  war: {
    trope: 'war-between-neighbours',
    name: 'The War Next Door',
    text: `
== 1 | Someone From Your Old School | Season two! The budget is bigger. So is the army.
@ town:capital
+ q = queen "Queen {queen}" @ square d
+ g = knight "Captain Brandt" @ right l
! center q
q: The Empire summoned heroes of its own. Thirty of them. One whole classroom.
* glowing-circle-under-the-classroom
q: They say that anyone without human ears is cargo. I say that they can come here and say it to my face.
* queen-who-actually-runs-it
c1!shock
? She offers you an army.
~ Accept the title of general | awarding-a-title | stat:def+3 gold+200 | There is a sash. There is always a sash.
~ Decline, but do it anyway | refusing-a-title | rating+4 stat:atk+3 | "I am only passing through," you say. She has already ordered the statue.
~ Ask what she is paying | the-mercenary-who-refuses-the-quest | gold+400 | She names a number. You had a cool line ready. You forget it.
! roam
! explore ruins
! joinrandom
! fight empire
: One of the prisoners stares at you. She is wearing a school blazer. She says your name. Your other one.
* meeting-someone-from-home
== 2 | The Whole Class Is Here | A camp, a truce, and thirty people who remember you wrong.
@ cell
+ k = student "{girl}, Class 2-B" @ center d
k: You DIED. There were flowers on your desk. I put one there. I did not even know you, and I put one there.
* meeting-the-past-selfs-grave
? She keeps staring.
~ Ask who else is here | whole-class-sees-what-you-became | flag:class rating+3 | "Everyone," she says. "Even the teacher. He still takes the register. We are six short."
~ Take her to dinner | miso-soup-and-tears | bond+1 rating+4 flag:class | You make the soup. The one from home. She holds the bowl and does not eat it for a long time.
~ Ask what they are giving the Empire | brainwashed-hero | stat:mag+3 weaken flag:class | "It is only a necklace," she says. "It helps with the... it helps with..." She cannot finish the sentence.
! explore swamp
! fight sandworm
: The Empire used the worm to dig a tunnel. Under the river. Under the walls. Under the school.
* betrayal-from-inside
== 3 | The Bridge at Dawn | A river, one bridge, and an army that is not going to stop.
@ road:{b2} | morning
+ g = knight "Captain Brandt" @ right l
g: They have nine thousand. We have... well. You can see us from here. We are all standing here.
* lone-figure-against-an-army
c1!worry
c2!win
? Dawn is about four minutes away.
~ Everybody you ever helped has come | everyone-you-helped-comes-back | rating+6 weaken | Over the hill: goblins, bakers, a very angry countess, eleven children who can lift a cow. The baker brought bread.
~ Hold the bridge by yourself | bridge-held-by-one-person | stat:def+4 rating+4 harden | "By yourself" lasts nine seconds. Your party is terrible at instructions.
~ Use the thing you read about on the train | modern-tactics-meet-cavalry | weaken gold+150 | Wet ground, sharp stakes, patience. Thirteen hundred years of cavalry doctrine ends before breakfast.
~ Knock. Ask for the commander. | duel-at-dawn | stat:atk+4 rating+3 | "Just us two," you say. He has read about people like you. He sends the monster instead.
! explore ruins
! fight fortress
[class] : Behind the wreck, thirty students sit down in the road, all at once, like the end of a school day.
[class] * knights-who-switch-sides
== 4 | The Minister of Absolutely Everything | The war had an author. He is very proud of the maps.
@ throne | dusk
+ m = minister "Minister {lord}" @ throne d
m: Two kingdoms, one war, and every sword in it bought from me. It took eleven YEARS. Would you like to see the ledger?
* scheming-prime-minister
? He really does want you to see the ledger.
~ Look at the ledger | double-entry-bookkeeping | rating+5 weaken | You turn to page nine. "You carried this one wrong," you say. He goes white. The war was four gold short of profitable.
~ Tell him that the war is over | peace-summit | bond+1 stat:def+3 | "It is only over when I say..." Outside, both armies are having lunch. You can hear somebody singing.
~ Yawn | smirk-of-the-overpowered | stat:atk+4 rating+4 | It is not on purpose. You were up at dawn. But it does more damage than a sword.
! explore dungeon
! fight minister
m: You think... that I wanted a throne? I was only told to keep you all BUSY. Until she was ready.
* the-great-war-that-everyone-misremembers
: "She," he said. He is looking up when he says it.
: The treaty is signed on a kitchen table. The soup is excellent. The stars, if you look at them for long enough, are in rows.
* trade-treaty-with-monsters
`,
  },
  tournament: {
    trope: 'tournament-arc',
    name: 'Tournament Arc',
    text: `
== 1 | Thirty-Two Contestants and One Plot | A tournament! Brackets! Hot food on sticks!
@ town:capital
+ an = noble "Announcer Pip" @ square d
+ r = drill "Lady Drusilla" @ right l
! center an
an: LADIES! GENTLEMEN! THINGS WITH TENTACLES! Welcome to the Grand Tournament of {land}!
* tournament-arc
r: Oh-ho! You are the one they talk about? You do not LOOK like a calamity. You look like you sleep in your coat.
* drill-haired-noble-girl
c1!tease
? You need a name for the bracket.
~ Enter as yourself | who-are-you-just-a-passing-adventurer | stat:atk+3 rating+2 | You write "just a passing adventurer". The bracket has a sponsor’s logo next to it by noon.
~ Enter in a mask | mysterious-masked-swordsman | stat:spd+3 rating+5 | Nobody recognises you. Not even your own party, who bet against you.
~ Enter by accident | mistaken-for-someone-much-weaker | rating+4 stat:hp+10 | You were in the queue for the toilet.
! roam
! explore blossom
! joinrandom
! fight wyvern
an: The first round had to be cancelled, because a wyvern ate the first round! What a START, folks!
* picnic-interrupted-by-a-wyvern
== 2 | Everybody Is the Strongest | Semi-finals. Everyone here has a tragic backstory and four minutes to tell it.
@ town:capital | dusk
+ r = drill "Lady Drusilla" @ square d
! center r
r: My family has won this for nine generations. If I lose, my father sells me to a duke. He collects clocks. I am AFRAID of clocks.
* marriage-arranged-by-politics
c1!worry
? Your match is tomorrow. Against her.
~ Buy her father’s debts | buying-the-debt | gold+50 rating+4 bond+1 flag:drill | He owned nothing but clocks. You now own a great many clocks.
~ Promise her the best fight of her life | rival-who-becomes-the-best-friend | stat:atk+3 rating+5 flag:drill | It goes on for an hour. Neither of you can stand. She laughs like a normal person, and is horrified.
~ Lose on purpose. Badly. | holding-back-so-nobody-dies | rating+2 bond+1 flag:drill | You trip over nothing, and roll out of the ring. She stands there. "You are the worst ACTOR I have ever SEEN," she says, crying.
! explore {b1}
! fight chimera
: The chimera had a collar on. The collar had a number on it. It is the kind of number a tournament gives its contestants.
* corrupted-by-power
== 3 | The Final Is Not the Point | A fine crowd. A full arena. A very large magic circle, disguised as an arena.
@ town:capital | dusk
+ an = noble "Announcer Pip" @ square d
! center an
an: And now, the FINAL! Our challenger, versus... versus... why does nobody have a card for him?
* cult-of-the-sealed-one
???: Diligence. Such DILIGENT fighting. So much blood, all in the circle, so tidy, thank you, THANK you.
! shake
? Forty thousand people are standing on the seal.
~ Get everybody out | reinforcements-over-the-hill | rating+5 bond+1 stat:hp+10 | Every loser of every round turns up to carry people. It turns out that they are all, really, the strongest.
~ Break the circle | destroying-the-entire-battlefield | stat:mag+4 weaken | You break the circle. You also break the arena, the car park and a small hill. The invoice will be historic.
~ Finish the final match first | battle-maniac | stat:atk+4 rating+3 harden | "Bracket is a bracket," you say. The crowd, in the middle of a stampede, stops to applaud.
! explore night
! fight maniac
: He dies laughing, and in the quiet afterwards the seal goes on opening, all by itself.
* sealed-demon-lord
== 4 | The Prize Was Inside the Trophy | The seal is open. It is dark in there, and somebody is breathing.
@ road:castle
[drill] + r = drill "Drusilla" @ right l
[drill] r: I am not here to help. I am here because if anybody is going to beat you, it is going to be ME.
[drill] * self-proclaimed-rival
c1!shock
c2!tired
? At the bottom of the stairs there is a door, with a child’s drawing pinned to it.
~ Knock | demon-lord-is-a-small-girl | rating+5 weaken flag:child | A pause. "...Who is it?" says a very small voice. "I am not supposed to open the door to heroes."
~ Read the back of the drawing | the-demon-race-was-framed | rating+3 stat:mag+4 flag:child | "To the hero," it says, in crayon. "Please stop coming. Papa is sad."
~ Kick it down | hot-blooded-optimist | stat:atk+4 | It was a pull door.
! explore castle
@ dark
! fight general2
[child] : Behind the throne, a small girl with small horns holds a wooden sword. She is shaking. She has clearly been practising.
[child] : You sit down on the floor. You put your sword a long way away. Eventually, she sits down too.
[child] * adopted-daughter
: The prize was a trophy, and a map inside the trophy, and a cross on the map. The cross is in the sky.
* floating-islands
`,
  },
  demons: {
    trope: 'demon-lord-who-wants-peace',
    name: 'The Demon Lord Would Like a Word',
    text: `
== 1 | The Demon Capital Has Good Plumbing | A letter arrives, with a wax seal, and a bone for the dog.
@ inn
+ am = demonnoble "Ambassador Ozwin" @ center d
am: Greetings. His Dreadfulness would like to invite you to a peace summit. There will be small sandwiches.
* demon-ambassador
c1!shock
am: He has written before. To nineteen kings. We think that the post is being... held up.
* demon-lord-who-wants-peace
? The ambassador’s hands are shaking very slightly.
~ Go. Bring a cake. | sets-out-again | bond+1 rating+3 stat:hp+10 | It is a good cake. It crosses three borders. It has seen more diplomacy than most dukes.
~ Go. Bring an army’s worth of suspicion. | cautious-to-a-fault | stat:def+4 item:potion+3 | You check the sandwiches. You check the plate. You check the man who checked the plate.
~ Go in disguise | transformation-medicine | stat:mag+3 rating+4 | You drink the medicine. You grow small horns. Everybody in the party wants to touch them.
! place town:demon
! roam
! explore volcano
! joinrandom
! fight hydra
am: That was... not ours. We do not HAVE hydras. The insurance is ridiculous.
* demon-army-with-better-benefits
== 2 | Dinner With the Final Boss | He is taller than you expected. He is worried about the soup.
@ dark
+ dl = demonlord "Demon Lord {villain}" @ throne d
+ am = demonnoble "Ambassador Ozwin" @ left r
dl: Is it too salty? Be honest. My wife used to do the soup.
* everyone-is-at-the-table
dl: We grow turnips. We have a school. Every hundred years somebody your age kicks down my door and tells me that I ate a village.
* demons-who-are-just-people
c1!worry
? He is waiting for you to say something.
~ "Who told them that you ate a village?" | the-demon-race-was-framed | rating+4 flag:church stat:mag+3 | He slides a book across the table. It is a hymn book. Page nine has been written in another hand.
~ "It is a bit salty." | a-letter-from-earth | bond+1 rating+5 | A terrible silence. Then he laughs, and the whole castle, which has not heard it in years, comes to the door to look.
~ "I would have come sooner." | falling-for-the-enemy-commander | bond+1 stat:def+4 | "Yes," he says. "The one before you said that too. She was the best friend I ever had."
! explore castle
! fight lich
: In the lich’s library is a shelf of ninety-one diaries. They are all in the same language. You can read it. It is yours.
* previous-transferees-left-traces
== 3 | The Church Has a Rate Card | The holy city. Everything here is white, and everything here has a price.
@ town:capital
+ b = bishop "Bishop Odo" @ square d
! center b
b: Healing, three silver. Blessing, one gold. Asking questions about hymn books: rather more than that.
* goddess-church-controls-healing
c1!worry
? He has twenty knights behind him.
~ Heal the queue. For free. All of it. | clean-water-and-washed-hands | rating+6 bond+1 stat:hp+8 | You wash your hands first. The twenty knights watch. By evening, eleven of them have joined the queue.
~ Ask to see the goddess | pope-who-has-never-heard-god | rating+4 stat:mag+4 | He opens his mouth. He closes it. In forty years, nobody has ever asked him whether she answers.
~ Break in at night | hidden-passage-behind-a-portrait | stat:spd+4 gold+300 | Behind the portrait: a passage. Behind the passage: a vault. Behind the vault: another, much worse, portrait.
! explore {b1}
! fight bishop
: "She DOES speak to me," he says, on the ground. "She says one thing. She says: send more."
* souls-get-recycled
== 4 | Everyone at the Same Table | A peace summit. Somebody has already poisoned it.
@ hall
+ dl = demonlord "Demon Lord {villain}" @ left r
+ q = queen "Queen {queen}" @ right l
q: My grandmother told me that you ate a village.
dl: My daughter asked me if you had tails.
* peace-summit
: They both look at the soup. They both, at exactly the same moment, decide to be brave about the soup.
c2!hungry
? There is a glint on the balcony.
~ Dive in front of it | catching-the-blade-with-two-fingers | rating+6 stat:def+3 | Two fingers. You were aiming for one, but you were nervous.
~ Flip the table | villains-own-trap | stat:atk+4 rating+3 | Thirty-one plates. One arrow. Eleven centuries of hatred, and everyone is united in wanting to know why you did that.
~ Let the queen see who fired it | king-in-disguise-at-the-tavern | weaken rating+4 | She turns. She sees the hymn book in his belt. The queen of {land} stands up very slowly.
! explore sky
! fight maniac
: On his back there is a mark. A small, neat stamp. APPROVED, it says. You have seen that stamp before. It was on YOUR form.
* heavenly-paperwork
: They sign the peace at midnight. The Demon Lord cries first. The queen pretends that she did not see it, and then she does not pretend.
* no-war-for-a-thousand-years
`,
  },
};

G.ARCS.season3 = {
  goddess: {
    trope: 'goddess-who-is-the-true-enemy',
    name: 'The Woman at the Desk',
    text: `
== 1 | The Last Season Begins on a Staircase | The final season. Everybody has new outfits.
@ town:elf
+ s = spirit "The Oldest Spirit" @ square d
! center s
s: You came through her office. They all come through her office. Did you ever wonder where the ones who say no go?
* goddess-who-is-the-true-enemy
c1!shock
s: She sends heroes. Heroes make stories. Stories make prayers. Prayers are what she EATS, little one.
* gods-need-belief-to-live
? There is a stair, going up. It starts in the middle of a pond.
~ Go up at once | sets-out-again | stat:spd+4 rating+3 | One foot on the water. It holds. You do not look down. Everybody else looks down.
~ Say goodbye to everybody first | everyone-lends-their-power | bond+1 rating+5 stat:hp+14 | It takes a whole day. There are a lot of people. When did there get to be so many people?
~ Write a letter. Just in case. | message-sent-home | stat:mag+5 rating+4 | "Dear Mum," you write. Then you sit there until the candle goes out.
! roam
! explore sky
! joinrandom
! fight dragon
: The dragon at the gate bows its head. "I remember her," it says, "when she was only a clerk."
* dragon-who-remembers-the-truth
== 2 | The Hero Who Got Here First | Somebody reached the top before you. She is still here.
@ road:sky | dusk
+ f = fallen "The Previous Hero" @ center d
f: You have got the look. The speech is ready. You have a friend behind you who would die for you. I had four.
* the-previous-hero
c1!worry
f: She offered me a wish. I wished for them back. Read the small print. READ the small PRINT.
* the-previous-hero-became-the-villain
? She is standing between you and the stairs.
~ Ask what their names were | dead-mentors-last-lesson | rating+6 weaken bond+1 | Nobody has asked in a hundred years. She says all four. On the last one, her voice goes.
~ Tell her that you are sorry | forgiven-but-not-forgotten | stat:def+4 rating+4 | "So was I," she says. "It was the only thing I ever really was." She lifts the sword.
~ Say that you will do better | you-are-a-hundred-years-too-early | stat:atk+5 rating+3 harden | "Yes," she says. "That is the line. Word for word."
! explore ruins
! fight fallen
f: ...Oh. You left them a gap to jump in. I never... I always told mine to stay back.
* a-companion-dies
== 3 | Your Death Was Arranged | The filing room. It is alphabetical. You are in it.
@ library | night
: Rows and rows of drawers. Every drawer has a name on it. You find yours. It is quite a thick file.
* afterlife-office
: On the front is a date, and a time, and a street. It was filled in six weeks before you got there.
* your-death-was-arranged
c1!shock
c2!worry
? There are photographs in it.
~ Read all of it | diary-chapter | rating+5 stat:mag+5 | You were chosen because you would be missed by "between zero and two people". Someone has crossed that out, and written, in different ink: "wrong".
~ Burn it | revenge-refused | stat:atk+5 rating+4 | It burns blue. Along the shelves, other drawers begin to smoke, and in every one of them something sits up.
~ Look for the others’ files | the-two-worlds-share-a-soul-supply | bond+1 rating+4 stat:hp+12 | Every one of your companions has a drawer here too. Theirs say "supporting character". You take a pen, and fix that.
! explore glitch
! fight gamemaster
: The lights go out along the filing room, one row at a time. At the far end, a chair turns round. It is the kind of chair that spins.
* being-x
== 4 | God, Defeated | The desk. The chair. The woman who smiled at you on the worst night of your life.
@ white
+ g = goddess "The Goddess" @ goddess d
g: You look well! Was it fun? You had SUCH good numbers.
c1!worry
g: I can put you back, you know. That night. That street. You would look both ways. You would never have met any of them.
* must-defeat-the-demon-lord-to-return
? She slides a form across the desk. There is a pen.
~ "No." | chooses-to-stay | rating+6 stat:atk+4 flag:stay | You do not even pick up the pen. Behind you somebody lets out a breath that they have been holding for three seasons.
~ Fold it into a paper aeroplane | bored-god | rating+7 weaken flag:stay | It is a good one. It hits her in the forehead. In eleven thousand years, nobody has ever thrown anything at her.
~ Read the small print | victory-by-loophole | weaken stat:mag+5 rating+5 | Clause nine. "A god may be removed from office by any form she forgot to file." You look at your drawer. You look at the stamp that is not on it.
! explore sky
@ white
! fight goddess
: She sits down on the edge of the dais. Without the light she is only tired. "I started out trying to help," she says.
* god-is-defeated
! ending
`,
  },
  truck: {
    trope: 'truck-that-hits-you-on-purpose',
    name: 'It Was Always the Truck',
    text: `
== 1 | Headlights in the Meadow | The final season. There are tyre marks in the wheat.
@ town:village | night
+ k = kid "Village Kid" @ square d
! center k
k: There was a big white box. With eyes. It went HOOOONK. And then my brother was not there any more.
* truck-appears-in-the-background
c1!shock
: You look at the marks. You know that tread. You have thought about that tread more than about anything else in your life.
* truck-kun
? The whole village is watching your face.
~ "I know what it is." | knowledge-of-the-plot-is-a-crime | stat:mag+4 rating+4 | You tell them. All of it. The street, the lights. Nobody laughs. Somebody puts a blanket round you.
~ "What time did it come?" | cautious-to-a-fault | stat:def+4 weaken | Eleven forty-eight. Every night. It has a ROUTE.
~ Say nothing. Pick up your sword. | cold-after-betrayal | stat:atk+5 rating+3 | They have never seen you like this. Your party falls in behind you, without a joke, for once.
! roam
! explore night
! joinrandom
! fight dullahan
: In the saddlebag is a delivery slip. RECIPIENT: YOU. STATUS: ATTEMPTED.
* isekai-as-punishment
== 2 | The Depot at the Edge of the World | Somebody is dispatching them.
@ road:ruins | storm
+ d = director "Director {lord}" @ center d
d: Hi there! So you are parcel eleven thousand and four. Great journey. Really great. Five stars.
* someone-from-earth-with-a-corporation
d: People here have mana. People there have debt. I move people. It is only logistics.
* the-two-worlds-share-a-soul-supply
c2!worry
? He offers you a business card.
~ Take the card. Read the address. | marketing-in-a-world-without-it | weaken rating+4 stat:mag+3 | It is YOUR street. The office was above the convenience store. You used to buy noodles under it.
~ Eat the card | rude-to-royalty | rating+7 stat:hp+12 | You keep eye contact all the way through. He has done nine thousand hours of negotiation training, and none of them covered this.
~ Ask how many drivers he has | flashback-mid-swing | stat:atk+4 rating+3 | "Drivers?" He looks puzzled. "There aren’t any DRIVERS." Your blood goes cold.
! explore desert
! fight corporation
d: You think that I can turn it OFF? I only ever chose the addresses. It was driving long before I got here.
* ancient-super-civilisation
== 3 | Ruins of a Convenience Store | A city you know. Nobody has lived in it for a very long time.
@ town:ruinedTokyo
: Vines on the station. A tree through the seventh floor. The vending machine on the corner still says HOT on one side, and COLD on the other.
* ruins-of-modern-tokyo
c1!shock
: You find your building. You find your door. You stand there with your hand on it for quite a long time.
* this-world-is-earths-future
? Your party waits at the bottom of the stairs.
~ Go in | home-but-everyone-aged | rating+6 stat:mag+5 | Dust. A calendar. And on the table, under a glass, a note in handwriting you know: "Dinner is in the fridge. Come home safe."
~ Do not go in | chooses-to-stay | bond+1 stat:def+5 rating+4 flag:stay | "Coming?" somebody calls up. You take your hand off the door. "Coming," you say.
~ Buy a drink from the machine | convenience-store-nostalgia | stat:hp+16 rating+5 | You put in a silver coin. It thinks. It gives you a coffee. The coffee is hot. The coffee is somehow, impossibly, still hot.
! roam
! explore glitch
! joinrandom
! fight fortress
: Eleven forty-eight. Down the long, dead street, two lights come on.
* your-death-was-arranged
== 4 | Look Both Ways | One street. One crossing. One of you is going to stop.
@ tokyo
! music tension
: It is raining. It is that night. Somebody’s child is chasing something small into the road.
* the-loop
c1!worry
: You know this part. This is the part where you do not think at all.
? The engine changes its note.
~ Push the child clear. Stay standing. | pushed-someone-out-of-the-way | rating+6 stat:def+6 | You push. And this time you do not close your eyes.
~ Everybody pushes the child clear | i-will-protect-everyone | bond+1 rating+6 weaken | Four hands, a tail, somebody’s shield. The child ends up in a hedge, very safe, and extremely confused.
~ Step out. Hold up one hand. | catching-the-blade-with-two-fingers | stat:atk+6 rating+5 harden | You are standing in the middle of the road. You hold up your hand, like a lollipop lady. It does not slow down. You did not think that it would.
! fight truck
: The engine coughs. The lights go yellow, then brown. On the dashboard, where a driver should be, there is a very old, very small shrine.
: It was never hunting anybody. Somebody prayed for a way out, once, and it has been answering ever since, the only way it knew how.
* the-voice-in-the-dark
! ending
`,
  },
  cancelled: {
    trope: 'the-author',
    name: 'The Final Cour',
    text: `
== 1 | The Background Has Stopped Moving | The final season. Something is wrong with the sky.
@ town:{t1}
+ v = villager "Villager A" @ square d
! center v
v: Lovely weather! Lovely weather! Lovely... sorry. Could you tell me what I am called? It has only just occurred to me.
* the-background-character
c1!shock
: You look up. The clouds have stopped. One of them has a small number written in the corner.
* same-studio-forest-background
? Something is turning things off, one at a time.
~ Follow the edge of the world | edge-of-the-world-waterfall | stat:spd+4 rating+3 | The sea just stops. Behind it is white, and in the white there is a pencil line, unfinished.
~ Read your own title out loud | title-that-is-the-whole-plot | rating+7 stat:mag+4 | You read it all out. It takes a while. Everybody goes quiet. "That is... all of it," somebody says. "That is everything we did."
~ Give Villager A a name | name-giving-grants-power | bond+1 rating+5 stat:hp+12 | He cries. He goes to tell his wife. He does not have a wife. By the time he gets home, he does.
! roam
! explore glitch
! joinrandom
! fight copy
: It was you, from an earlier draft. It had a different haircut. It said: "They liked you better."
* rewritten-between-web-and-print
== 2 | A Recap Episode, to Save Money | Remember this? And this? Remember when we could afford a forest?
@ inn | night
+ i = innkeeper "Innkeeper" @ counter d
i: You all look tired. Sit. Remember when you first came in here? With the hole in your boot?
* recap-episode
c1!tease
c2!hungry
c3!win
: For a while you simply sit there and tell each other what has happened. It is a good story. Told in order, it is really quite a good story.
* household-of-misfits
? Somebody asks how you want it to end.
~ "With everyone." | everyone-is-at-the-table | bond+1 rating+6 stat:hp+14 | Nobody says anything for a moment. Somebody pours one more round, and then one for the empty chair.
~ "I don’t." | open-ending-web-novel-paused | stat:mag+5 rating+4 | "Then we won’t let it," says the last person you expected to say so.
~ "With a beach episode." | beach-episode | rating+7 bond+1 | There is a long silence. There is a vote. It is unanimous.
! explore beach
! fight kraken
: Even the sea was cheaper than you remembered. But you were all in it.
* chibi-after-credits-short
== 3 | Commentary From the Audience | The sky is full of small, scrolling words. Some of them are about your hair.
@ road:sky | night
: LOL, says the sky. FIRST, says the sky. IS THIS STILL AIRING, says the sky.
* commentary-from-the-players
c1!shock
: And then, small, near the horizon, only one: "please don’t cancel it. it got me through a bad year."
: Nobody speaks for a while.
* the-only-reader-to-the-end
? You can write back. Just one line.
~ "Thank you for watching." | authors-afterword-apology | rating+8 stat:def+4 | For a moment, all of the scrolling stops. Then it all comes back at once, and it is too fast to read, and it is very bright.
~ "We are not finished." | awakening-at-the-edge-of-death | stat:atk+6 rating+5 | The sword in your hand gets a new frame of animation. Somebody up there has sent money.
~ "LOL" | absurd-luck-stat | rating+6 stat:spd+4 | The sky goes wild.
! explore castle
! fight gamemaster
: Behind him is a door with a paper sign on it. MEETING IN PROGRESS.
* world-inside-a-painting
== 4 | The Meeting | A long table. No windows. A single agenda item: you.
@ dark
: Nine empty chairs, and in the middle a slowly turning eye. On the table is a graph. The graph goes down.
???: WE FEEL THAT THE CONCEPT HAS RUN ITS COURSE. THERE ARE FORTY OTHER SHOWS WITH A SLIME IN THEM.
* second-season-never-comes
c1!worry
c2!shock
? You are allowed one statement.
~ Show them the baker, the clerk, the goblins | everyone-lends-their-power | rating+8 weaken | One by one they come in, and stand along the wall. The room was not built for so many people. The room gets bigger.
~ Point out that they signed for three seasons | victory-by-loophole | weaken rating+5 stat:mag+4 | THE EYE STOPS TURNING. There is the sound of somebody going through a very large filing cabinet, quickly.
~ "Then I will finish it myself." | final-charge | stat:atk+7 rating+6 | You stand on the table. You have always wanted to stand on the table.
! explore glitch
@ dark
! fight committee
: The eye closes. The graph, for no reason that anybody can explain, goes up.
* announced-second-season
! ending
`,
  },
};
