// The real stories a life can accidentally become.
// Each has one line per chapter of a life. Any trope on the line counts as a match for that chapter.
// Ten out of ten means the life *is* that story. Trope names must exist in the Book Of Tropes (test.mjs checks).
// `beats` are what happens in the log at chapters 4, 7 and 9 while a life is still close to the story.

const OPEN = 'Open ending, web novel paused'; // for series that are still running

const raw = {
  slime: [`Stabbed by a stranger
Exhausted office worker
Slime
Devour; Name-giving grants power
Crystal cave
Goblin platoon; AI or spirit adviser
Founding a village; Accidentally founding a nation; Town built on monster labour
A companion dies and comes back
Demon lord council; Orc king
Becomes the king; ${OPEN}`,
    'You share a cave with a sealed storm dragon. You become friends and give each other names.',
    'Every goblin you name wakes up taller. The village has a road now, and a tax office.',
    'You go to a very exclusive meeting. You arrive as a guest and leave holding a seat.',
    'A small blue slime runs a country where everybody eats together. The paperwork is worse than the old job.'],
  overlord: [`The servers never shut down
Secretly terrified; Exhausted office worker
Skeleton; Emotions flattened by the new body
Forbidden necromancy; Instant death
Great tomb as a headquarters
Fanatic subordinates; Yes-man strategist; Skeleton labour force
Secret S-rank identity; Accidentally founding a nation
Destroying the entire battlefield
Racist human-supremacy empire
Becomes the king; ${OPEN}`,
    'It is past midnight and the server is still up. The staff are talking. They were never able to talk.',
    'Your strategist praises your ten-thousand-year plan. You ask them to explain it to the others.',
    'One spell ends the battle. You feel nothing about it, and that worries you a little.',
    'The guild name is on the map at last. You keep the other forty-one chairs dusted.'],
  rezero: [`Tracksuit and a convenience store bag; "So this is an isekai"
Crybaby who gets up anyway; Shut-in gamer
Truly weak and staying that way; The unmarked nobody
Return by death
Duke's estate; Library tower
The one who fell first; Talking cat with a contract
Learning to read; First honest wages
The loop; Mental breakdown
Archbishop of madness; Witch who likes you too much; Cult of the sealed one; White whale of the fog
Everyone lends their power; ${OPEN}`,
    'You buy the same apple from the same man for the third time. Only you know it is the third.',
    'You try to tell them how you know. A hand closes round your heart, and you stop.',
    'You count everybody at breakfast. All of them are here this time.',
    'Nobody will ever know how many times you failed them first. You set out for the next day.'],
  konosuba: [`Tractor mistaken for a truck; Took the goddess as the gift
Shut-in gamer; Petty and proud of it
Truly weak and staying that way
Absurd luck stat; Explosion magic specialist
Starter town; Haunted mansion going cheap
Mage who is out of mana; Masochist crusader; Party debtor
First honest wages; Sleeping in the stables; Guild debts
Framed for a crime
Dullahan; Mechanical destroyer fortress
Chooses to stay; Mutual destruction, survived; ${OPEN}`,
    'Your one divine gift is crying in the guild hall and asking you for a loan.',
    'Daily explosion, daily piggyback home. The castle on the hill has filed a complaint.',
    'You save the town. The bill for the town is itemised.',
    'You win, in debt, with three problems you would not swap for anybody.'],
  mushoku: [`Truck-kun; Pushed someone out of the way; Waking up as a baby
Trauma-driven shut-in
Slow honest training
Chantless casting; Draining mana until you faint
Demon continent
Blue-haired tutor; Childhood friend with first claim
First house; First disciple
Going back for one person
Bored god
Dies old and is met`,
    'Your teacher takes you past the garden gate. It is the first time you have gone outside in two lives.',
    'You buy a house that is too large, and then it is not too large.',
    'Somebody in a white place gives you advice again. You have started to do the opposite.',
    'You tried properly this time. The room is full when you go.'],
  shield: [`Mass summoning of four heroes; Hero summoning ritual
Hates everyone equally
The shield nobody wanted
Rage series armour; Shield bash main damage; Weakest hero weapon
Slave market
Kid who grows up too quickly; Giant ride-on bird
Joining a caravan; Apothecary counter
Framed for a crime; Trial by combat
Princess who lies; Tortoise with a country on its back; Hero who thinks it is still a game
Chooses to stay; ${OPEN}`,
    'Balloon monsters bite your arm all day. They do no damage. Neither do you.',
    'The cart is fast, the medicine works, and villages have started using a kinder name for you.',
    'The queen comes home and hears the truth. You are offered a vote on the sentence.',
    'They ask for the hero with the shield now, by name, and they mean it.'],
  tanya: [`Train platform push
Devout atheist
Veteran mind in a child's body; Grown man reborn as a girl
Flying artillery mage; Magic circles in layers
Border fortress
Fanatic subordinates
Hiring people by talent
Modern tactics meet cavalry; War between neighbours
Being X
Becomes a legend; ${OPEN}`,
    'You ask for a desk job. Your essay on logistics is so good that they give you the front line.',
    'You design a selection course nobody could want to pass. The whole battalion passes.',
    'The rifle jams, the clock stops, and somebody asks if you are ready to pray.',
    'You fought for a quiet post in the rear. History will call it something else.'],
  spider: [`Classroom explosion
Polite face, screaming thoughts
Spider
Learning by being hit; Stats page that fills a page
Hundred-floor labyrinth; Falling to the lowest floor; Bottomless ravine
Bored immortal
Eating the monster; Weird local delicacy
The magic is running out
The world administrator; The system itself
Becomes a god`,
    'You hatch, look at your siblings eating each other, and leave quickly on eight legs.',
    'It tastes terrible. It gives poison resistance. You have a second helping.',
    'You read the small print of the world, and find out who has been paying for the skills.',
    'The nobody from the back row holds the whole world up, and says almost nothing about it.'],
  bookworm: [`Crushed by a bookshelf
Librarian who never started the job; Book fanatic
Commoner with a noble's mana
Mana poisoning
Vaguely German medieval town; Royal magic academy
Merchant who bets on the hero
Paper and printing
Name erased from the records
Corrupt church
Chooses to stay; Reads their own story in a book; ${OPEN}`,
    'There are no books. You check again. There are no books, so you will have to start with paper.',
    'The first sheet comes off the frame crooked and brown. You cry on it and have to make another.',
    'To keep your family safe, you sign your own name away. They still leave the light on.',
    'There is a library, and it is yours, and somebody has to carry you out of it for meals.'],
  bakarina: [`Reborn in a romance game; Bump on the head
Oblivious to love
The villainess before the fall; Villainess with a bad ending
Farmer
Royal magic academy
Adopted brother with feelings; Fan club
Farming as an exile plan; Throwing toy snakes; Council of selves in her head; Death flags
Graduation ceremony
Saintly original heroine; Heroine who picks the villainess
Wedding with every cast member; Chooses to stay; ${OPEN}`,
    'You bump your head and remember that you are the villain. The meeting in your head is called to order.',
    'You plant turnips against the day of your ruin. Another prince comes to help with the weeding.',
    'You wait all evening to be condemned. Everyone just keeps asking you to dance.',
    'Every bad ending avoided. You never do find out why they were all standing so close.'],
  arifureta: [`Glowing circle under the classroom
Bullied kid; Cold after betrayal
White hair from trauma
Synergist or alchemist; Magic gun; Stat gain from eating monster meat
Bottomless ravine; Falling to the lowest floor; Hundred-floor labyrinth
Vampire girl from a sealed coffin; Rabbit that kicks like artillery
Eating the monster; Training camp in the abyss
Pushed into the abyss; Whole class sees what you became
Bored god; Classmate drunk on power
Brings someone back; God is defeated`,
    'You eat what tried to eat you. Your hair is white by morning, and you have stopped shaking.',
    'You build a gun out of ore and spite. It takes about a thousand tries.',
    'Your classmates look at you and need a moment to work out who you are.',
    'You told the bottom of a cave that you were going home. You go home, and not alone.'],
  sao: [`Log out button missing; The headset is the trap; Beta tester advantage
Shut-in gamer
Overpowered and hiding it
Dual wielding
Floating steel castle of a hundred floors
Knight captain, soft inside
First house
A companion dies
True demon king reveal
Goes home changed; Commutes forever`,
    'The menu has an empty space where the button used to be. Ten thousand people are looking at it.',
    'A log cabin by a lake on the twenty-second floor. For two weeks nobody fights anything.',
    'One hit too few registers on the strongest man in the game. You are the only one who saw.',
    'You wake up thin, in a hospital, and go looking for one room number.'],
  vending: [`Crushed by a vending machine
Too nice for this world
Vending machine
Barrier magic does everything
Dungeon town economy; Hundred-floor labyrinth
Household of misfits
Opening a shop; First honest wages
Stampede
Demon lord's four generals
Sets out again; ${OPEN}`,
    'You can say "Welcome", "Too bad" and four other things. It turns out to be enough for friendship.',
    'Hot soup sells best on the night shift. A very strong girl carries you home on her back.',
    'You change models in the middle of a fight. Nobody expected the petrol pump.',
    'You are still a vending machine. You have never been so well stocked.'],
  slimes300: [`Death by overwork
Exhausted office worker
Maxed by accident
Eternal youth
Meadow where you wake up
Household of misfits; Adopted daughter; Dragon in human form
Vow never to overwork again; Cottage at the edge of the woods
The big lie comes out
Demon lord is a small girl
Everyone is at the table`,
    'Twenty-five slimes a day, no weekends, no hurry. You do not look at your level.',
    'A dragon comes to challenge you, breaks the house, and stays to rebuild it.',
    'The ruler of all demons is very small and would like to be called little sister.',
    'Three centuries of slimes, and what you have to show for it is a long table with no empty chairs.'],
  smartphone: [`Struck by lightning by mistake; Tatami room in the clouds
Too nice for this world
Overpowered but clueless
Working smartphone; All elements at once
Floating islands
Runaway princess
Accidentally founding a nation
Accidental harem; Wives hold a council
Ancient civilisation's machine; Giant golem guardian
Wedding with every cast member`,
    'God is so sorry about the lightning that your phone will never run out of battery.',
    'Two neighbouring kings give you the land between them. You did not know that it was a kingdom.',
    'The council of your fiancées meets without you. Resolutions are passed.',
    'Nine rings, one map app, and a country that you found by accident.'],
  ngnl: [`Mysterious message with a yes button; Falling from the sky
Sibling gaming duo; Smug tactician
The king nobody expected
Fight decided by a game
Land of eternal game laws
Princess who is a gamer at heart
Playing cards; Reversi
Coronation
Bored god
Victory by loophole; ${OPEN}`,
    'No war, no theft, no violence. Everything is settled by games. The two of you start laughing.',
    'You win a crown at cards, because the other side only cheated a normal amount.',
    'The god who invited you is watching the board and swinging his feet.',
    'One loss would have ended you. The blank stays blank.'],
  campfire: [`Collateral summoning
Exhausted office worker; Foodie above all
The unmarked nobody
Online shopping
Great plains with one road
Fenrir who works for meals; Slime that cleans the plates
Travelling with no destination; Karaage
The god drops in for dinner; Thrown out of the castle
Wyvern; Hydra
Sets out again; ${OPEN}`,
    'You fry ginger pork by the road. A legendary beast steps out of the trees and signs a contract for it.',
    'He kills the monsters, you cook the monsters. Neither of you would call it adventuring.',
    'The goddess of wind has a sweet tooth and wants her offerings weekly.',
    'You never save the world. You do run out of soy sauce once, and it is very tense.'],
  spirited: [`Tunnel that was not there yesterday
Crybaby who gets up anyway
Truly weak and staying that way
Janitor
Bathhouse of the gods
Prince turned into an animal; Baby dragon imprinting
First honest wages
Name erased from the records
Clingy stalker of the hero's power
Dream with a souvenir; Goes home changed; Home, but nobody aged`,
    'Your parents will not stop eating. You look at their hands, and then you run.',
    'You scrub the worst tub in the house until a river comes out of it.',
    'It offers you gold in both hands. You tell it that it cannot give you what you want.',
    'The tunnel is shorter on the way back. Your hair tie catches the light.'],
  sword: [`Truck-kun
Middle-aged nobody
Sword
Skill theft; Devour
The forest nobody returns from
Catgirl who joined for the food
Curry; Rank-up exam; Skipping three ranks at once
Tournament arc
Slave merchant with a top hat
Sets out again; ${OPEN}`,
    'You are stuck in the ground. A girl with cat ears runs up, chased by a bear, and pulls.',
    'She calls you Teacher. She has had curry once, and her loyalty is now absolute.',
    'The arena has never seen a fighter this small argue with a sword this much.',
    'You were made to be swung. You ended up raising somebody.'],
  farming: [`Long illness
Too nice for this world
Turned young again
Perfect farming tool
The forest nobody returns from
Wolf pack at the door; Spider who weaves clothes; Bee hive partnership
Farming with a divine tool; Founding a village; Growing vegetables from home
Harvest festival
Wyvern
Children who look exactly like them; Everyone is at the table`,
    'You are healthy. You hoe a field for a day and a night, just because you can.',
    'The deadliest forest in the world is now mostly tomatoes.',
    'Something with wings flies at your cabbages. You throw the hoe. It was a famous something.',
    'Dragons, demons and angels queue politely for a house in the village.'],
  bear: [`Mysterious message with a yes button; Accepting the terms and conditions
Shut-in gamer
Strong only with one ridiculous item
Magic is imagination
Starter town
Bear gloves with opinions
Pudding
Stampede
Kraken; Sandworm
Sets out again; ${OPEN}`,
    'The best equipment in the game is a bear suit. You put on the bear suit.',
    'The orphanage has chickens, the chickens have eggs, and the king is asking about dessert.',
    'You defeat a sea monster and ask them to keep it quiet. They build a statue.',
    'Nobody laughs at the bear any more. They wave.'],
  diablo: [`Summoned by players
Role-play addict; Shut-in gamer
Mistaken for the demon lord; Turned into a demon
Reflects everything
Border fortress; Starter town
Elf archer who warms up slowly; Catgirl who joined for the food
Guild registration
Capital under siege; Defending the gate till morning
Demon lord is a small girl
${OPEN}`,
    'Two people cast an obedience spell on you. It bounces. Everyone has a collar on except you.',
    'You cannot talk to people, so you talk like a final boss instead. It goes surprisingly well.',
    'The terrible demon lord has been reborn, and wants a biscuit.',
    'You practise saying a normal hello in the mirror. It still comes out as a threat.'],
  tearmoon: [`Executed in the last life
Secretly terrified
Princess who died by guillotine
Log of everything that happened
Royal magic academy
Devoted maid
Changing one small event; Crop rotation
Famine
Cult of the sealed one
Granddaughter finds the sword; ${OPEN}`,
    'You wake up twelve years old, with your neck intact and a bloodstained diary under the pillow.',
    'You do one kind thing to save your own skin. The empire weeps at your wisdom.',
    'The granaries are full this time. Nobody knows that you were only scared.',
    'They call you the Great Sage. You were running from a blade the whole time.'],
  lout: [`Reborn in the novel I read last night
Lazy genius
Count's drunk son
Barrier magic does everything
Duke's estate
Butler who can do anything; Baby dragon imprinting
"I only want a quiet life"
War between neighbours
Evil organisation sends a scout
${OPEN}`,
    'You know how this book goes: the hero beats you up on page forty. You decide to be polite to him.',
    'You want money, a sofa and no responsibilities. You adopt a dragon and two kittens instead.',
    'A silver shield opens over the whole square. So much for being a lazy good-for-nothing.',
    'You are going to retire any day now. The army behind you nods kindly.'],
};

export const STORIES = Object.entries(raw).map(([key, [lines, b4, b7, b9, epilogue]]) => ({
  key,
  chapters: lines.split('\n').map((l) => l.split(';').map((s) => s.trim())),
  beats: { 4: b4, 7: b7, 9: b9 },
  epilogue,
}));
