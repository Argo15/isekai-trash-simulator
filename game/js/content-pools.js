// Scenes that can turn up in any story, drawn at random and never twice in the same one.
G.POOL = {};

// ---------- the last night on Earth: three of these are waiting along the street ----------
G.POOL.arrive = [
  {
    t: 'truck-kun',
    at: 'road',
    label: 'The road. A lorry, going a little too fast.',
    art: 'truck',
    lines:
      ': A child runs out. Or a cat. Or a shopping bag. You will never be sure.\n: You do not decide to move. You are simply already moving.\n! truck',
  },
  {
    t: 'pushed-someone-out-of-the-way',
    at: 'road',
    label: 'Somebody is standing in the road, looking at their phone.',
    art: 'person',
    lines: ': "HEY!"\n: They look up. They have nice eyes. That is the last useful thing you notice.\n! truck',
  },
  {
    t: 'truck-that-hits-you-on-purpose',
    at: 'road',
    label: 'A lorry, parked, engine running. The lights come on as you look.',
    art: 'truck',
    lines: ': You step back on to the pavement. It turns on to the pavement.\n: You run. It indicates, politely, and follows.\n! truck',
  },
  {
    t: 'crushed-by-a-vending-machine',
    at: 'side',
    label: 'The vending machine has taken your coin. You could shake it.',
    art: 'vending',
    lines:
      ': You shake it. Your coffee moves half an inch. You shake it again.\n: The warning sticker shows a small man, and a large machine, and an arrow. Oh, you think. That is what that means.\n! shake\n! flash',
  },
  {
    t: 'swerved-for-a-cat',
    at: 'road',
    label: 'A cat is sitting exactly in the middle of the crossing.',
    art: 'cat',
    lines:
      ': You pick up the cat. The cat looks past your shoulder with great interest.\n! truck\n: The cat is fine. The cat walks off along the top of a wall. It looks back once, and it knows your name.',
  },
  {
    t: 'hero-summoning-ritual',
    at: 'side',
    label: 'A circle of light on the pavement. Definitely not a manhole.',
    art: 'rune',
    lines: ': You could walk around it.\n: You have walked around things for your whole life.\n! flash',
  },
  {
    t: 'bicycle-on-a-rainy-night',
    at: 'side',
    label: 'Your bicycle. The brakes were on your list.',
    art: 'bike',
    lines: ': Wet leaves. A hill. A sudden and complete understanding of brakes.\n! shake\n! flash',
  },
  {
    t: 'struck-by-lightning-by-mistake',
    at: 'side',
    label: 'The sky just above you. It looks a bit personal.',
    art: 'cloud',
    lines: '???: Oh. Oh NO. Not that one! The one NEXT to that one!\n! flash\n! shake',
  },
  {
    t: 'death-by-overwork',
    at: 'side',
    label: 'A bench. You could sit down, just for a minute.',
    art: 'bench',
    lines:
      ': You sit. Your phone buzzes. "Quick question," it says.\n: You close your eyes, just until the lights change. The lights change. The lights change again.\n! fade',
  },
  {
    t: 'tunnel-that-was-not-there-yesterday',
    at: 'side',
    label: 'A tunnel, between two buildings that have always touched.',
    art: 'door',
    lines:
      ': It smells of grass. It is November, and it smells of cut grass.\n: You only mean to look. Behind you, the street gets smaller, and does not say anything.\n! fade',
  },
  {
    t: 'mysterious-message-with-a-yes-button',
    at: 'side',
    label: 'Your phone. "Are you happy with your life? [YES]"',
    art: 'phone',
    lines:
      ': There is only one button. You scroll down for the other one. There is no other one.\n: You press YES, sarcastically. It turns out that they do not record the tone.\n! flash',
  },
  {
    t: 'crushed-by-a-bookshelf',
    at: 'side',
    label: 'The second-hand bookshop. Still open. The shelf is leaning.',
    art: 'bookshelf',
    lines:
      ': It is on the top shelf. It is always on the top shelf.\n: You have it! You actually have it! You open it at the first page. "Once," it says, and then all of the other books arrive.\n! shake\n! fade',
  },
  {
    t: 'elevator-to-a-floor-that-does-not-exist',
    at: 'side',
    label: 'Your building’s lift. There is a new button.',
    art: 'door',
    lines: ': Ground, one, two, three, and then a small picture of a tree.\n: You press the tree. Of course you press the tree.\n! flash',
  },
  {
    t: 'knocked-down-by-a-deer',
    at: 'road',
    label: 'There is a deer. In the middle of the city. It has seen you.',
    art: 'deer',
    lines:
      ': You have read about this. You are supposed to stay calm, and look large.\n: The deer has read about this as well.\n! shake\n! flash',
  },
  {
    t: 'book-that-swallows-its-reader',
    at: 'side',
    label: 'A book, lying open on a wall. The pages are turning. There is no wind.',
    art: 'book',
    lines:
      ': It is about somebody walking home at night. They stop at a wall. They pick up a book.\n: You turn the page to see what happens to them.\n! flash',
  },
];

// ---------- whoever is behind the desk ----------
G.POOL.desk = [
  {
    t: 'white-void-with-a-desk',
    look: 'goddess',
    name: 'The Goddess',
    lines:
      'g: Next! Hello. Welcome. You are dead. Please do not touch the stapler.\ng: I have a great many of you to get through tonight, so shall we do gifts first, and crying after?',
  },
  {
    t: 'useless-goddess',
    look: 'goddess2',
    name: 'The Goddess',
    lines:
      'g: (She is eating crisps. She sees you. She puts the crisps behind her back.)\ng: AHEM. Weary soul! I, a goddess of quite some importance, shall now... where did I put the thing. The list. I had a list.',
  },
  {
    t: 'god-kneels-to-apologise',
    look: 'oldgod',
    name: 'An Old Man in a Nightshirt',
    lines:
      'g: I am so sorry. I am so, so sorry. That was meant for a TREE.\n: He has his forehead on the floor. He is wearing slippers. One of the slippers is a duck.\ng: Anything you like. Within reason. I say within reason. I dropped a thunderbolt on you, so, really, forget reason.',
  },
  {
    t: 'heavenly-paperwork',
    look: 'clerkgod',
    name: 'Department of Reincarnation, Window 9',
    lines:
      'g: Form 7B. Cause of death, allergies, preferred number of moons.\ng: Sign to say that you understand that dragons are not covered. Good. Gifts are on the left.',
  },
  {
    t: 'tatami-room-in-the-clouds',
    look: 'oldgod',
    name: 'An Old Man at a Low Table',
    lines:
      'g: Sit, sit. Tea? It is only cheap tea. I never get the time to go out.\n: There is a small television. It is showing your life. He turns the sound down, tactfully.',
  },
  {
    t: 'goddess-wants-more-worshippers',
    look: 'goddess2',
    name: 'The Goddess',
    lines:
      'g: Congratulations! You have been chosen out of ONE applicant!\ng: All that I ask is that you mention me. To people. Often. By name. I have cards.',
  },
  {
    t: 'mocked-by-your-guide-god',
    look: 'trickster',
    name: 'Somebody in a Very White Suit',
    lines:
      'g: THAT is how you went? Oh, that is wonderful. Oh, I have to sit down.\ng: No, no, I am fine. I am fine. Do it again. I mean. Pick a gift.',
  },
];

// ---------- how three strangers can need help at once ----------
G.POOL.meet = {
  elf: 'An elf is stuck in a tree. She insists she is not stuck.',
  cat: 'A cat girl is asleep in somebody else’s fruit cart.',
  tsun: 'A small mage in a large hat is shouting at a map.',
  knight: 'A knight is trying to coax a kitten off a roof. In full plate.',
  priest: 'A priestess has dropped nine eggs, and is praying over each one.',
  dragon: 'A woman with horns is lying across the road, waiting for somebody to lose to.',
  demon: 'A girl with horns is practising an evil laugh behind a hedge.',
  crusader: 'A crusader is standing in front of a stampede, on purpose, smiling.',
  dwarf: 'A dwarf is arguing with an anvil. The anvil is winning.',
  hot: 'A swordsman is challenging a windmill. Loudly.',
  monk: 'An enormous priest is doing press-ups with a cart on his back. The cart has people in it.',
  veteran: 'An old man sits on a wall, watching the road, as if he has seen it before.',
  vampire: 'There is a coffin in the ditch. Something inside it knocks, politely.',
  golem: 'A stone golem, covered in moss, is holding out a flower to nobody.',
  wolf: 'A white wolf the size of a cart is staring at your lunch.',
  boom: 'A small girl in an eyepatch is lying face down in a crater.',
  butler: 'A butler stands at the roadside with tea for five. There are, so far, not five of you.',
};

// ---------- things you find on the road ----------
G.POOL.event = `
== sword
: A sword in a stone. A queue of nineteen people. A man is selling pies to the queue.
? It is nearly your turn.
~ Pull it, like everybody else | holy-sword-in-a-stone | gear:weapon:4 rating+3 | It comes out so easily that you fall over. The queue goes home. The pie man has to rethink his whole life.
~ Take the stone as well | giant-weapon-tiny-owner | stat:atk+3 rating+4 | You leave with a sword that has a rock on the end. It is, in effect, a hammer.
~ Listen to the sword | excalibur-annoying | gear:weapon:5 | "Fool," says the sword. It then speaks for five hours about its morning. You put it in the bag. The bag is now speaking.
~ Let the porter have a go | holy-sword-that-rejects-the-hero | bond+1 rating+3 | It goes to him at once. He looks at it, and at you, and puts it back, out of sheer politeness.
== chestgirl
: A chest, in the middle of the path. Nobody leaves a chest in the middle of the path.
c1!worry
? It is a very nice chest.
~ Open it | mimic-chest | fight:mimic | It opens back.
~ Knock on the lid first | cautious-to-a-fault | gold+140 | "...Occupied," says the chest. It slides your money out through the gap so that you will go away.
~ Pat it | absolute-charm | item:elixir+1 rating+4 | It has never been patted before. Something inside it goes "clunk", and it follows you for a mile.
== child
: Somebody tugs at your sleeve. She is about six. She has a wooden sword and a saucepan on her head.
* child-tugs-your-sleeve
? "Are you a real one?" she says.
~ "Yes." | kid-who-wants-to-be-an-adventurer | bond+1 stat:hp+6 | She nods, very seriously. She gives you her second-best stick. You keep the stick for the rest of your life.
~ "Are you?" | first-disciple | rating+4 stat:def+2 | She thinks about it. She straightens her saucepan. "Yes," she says, and it is clear that she has only just decided.
~ Ask about her village | orphanage-hero | gold-40 rating+5 bond+1 | It is an orphanage. It needs a roof. You did not need that forty gold for anything as good as a roof.
== spring
: Steam, behind the rocks. Two signs. The writing on both signs has worn off.
c2!tease
? One of the paths leads to a peaceful bath. The other one leads to an anecdote.
~ Left | hot-spring-episode | heal stat:hp+10 | Warm water, tired feet, stars. For one whole hour nobody has a tragic backstory.
~ Right | misheard-as-a-pervert | rating+6 stat:spd+2 | A bucket hits you at forty miles an hour. It was the wrong path. It was a very accurate bucket.
~ Neither. Somebody has to keep watch. | peeping-plan-that-fails | bond+1 gold+60 | You catch eleven goblins with a telescope. The telescope is now yours, and the goblins are very sorry.
== stranger
: A stranger lies at the side of the road, wrapped in a cloak, with a broken sword.
* wounded-stranger-at-the-door
? There is a lot of blood. It is a rather unusual colour.
~ Bandage it. Ask nothing. | too-nice-for-this-world | item:feather+1 rating+3 | By morning the stranger is gone. On the grass there is one long, warm feather.
~ Ask about the colour | demon-ambassador | stat:mag+3 rating+2 | "Would it matter?" says the stranger. You think about it for just the right amount of time. "No."
~ Reforge the sword by the fire | broken-blade-reforged | gear:weapon:3 | You are not a smith. {c1} is not a smith either. Somehow the sword is a sword again. It looks surprised as well.
== merchant
: A cart, a lantern and a round man who is very pleased to see you.
? "For YOU," he says, "I have something SPECIAL."
~ Buy the something special (80 gold) | black-market-auction | gold-80 gear:any:4 | He looks both ways, and hands you a parcel. It is actually special. He is as surprised as anybody.
~ Sell him the pen from your pocket | selling-a-ballpoint-pen | gold+260 rating+2 | It clicks. He clicks it. He clicks it again. He begins, quietly, to cry.
~ Give him a business idea | merchant-who-bets-on-the-hero | gold+90 item:drink+2 | "Small. Food. On. STICKS," he repeats, writing it down. In ten years he will own a city.
== nap
: A sunny patch of grass, with exactly the right amount of shade.
c1!tired
? The demon lord can probably wait.
~ Nap | falls-asleep-mid-battle | heal rating+2 | You wake up with a flower in your hair, and nobody will say who put it there.
~ Lie down. Accept the lap that is offered. | lap-pillow | bond+2 | Nobody mentions it afterwards. Nobody mentions it quite a lot.
~ Train instead | training-montage | stat:atk+2 stat:spd+1 | Push-ups. A log. A waterfall. Music that comes from nowhere. It takes nine minutes, and feels like a month.
== soup
: You smell it before you see it. Somebody, out here, is cooking something from home.
? A small stall. One stool. An old man who does not look up.
~ Sit down | japanese-pub-in-a-foreign-alley | heal stat:hp+12 | He puts the bowl in front of you. It is exactly right. "Thirty years," he says. "You stop counting. You never stop cooking."
~ Ask him how he got here | everyone-in-town-is-reincarnated | rating+5 stat:mag+2 | "Truck," he says. You nod. "Truck," you say. He gives you an extra egg.
~ Steal the recipe with your eyes | professional-chef | item:noodles+3 | You watch his hands. He watches you watching. He slows down, just a little, so that you can see.
== mirror
: A pool, very still. Your reflection is half a second late.
? It smiles first.
~ Smile back | mirror-world | stat:mag+4 rating+3 | It mouths something. You think that it is "turn left". At the next fork you turn left, and the bridge on the right falls down.
~ Look at yourself properly | suddenly-gorgeous | stat:hp+8 rating+3 | When did THAT happen? {c1} coughs. "We were wondering when you would notice."
~ Throw a stone at it | the-monster-can-talk | stat:def+2 | "Ow," says the pool.
== vendor
: At the crossroads, a statue. Of you. It is not very good. It has too many teeth.
c2!shock
? There are flowers in front of it, and a collection box.
~ Correct the teeth | statue-that-gets-bigger | rating+4 stat:def+2 | By the time that you come back this way it will be eleven feet tall. The teeth will be back.
~ Read the plaque | accidental-religion | rating+5 stat:mag+2 | It is a commandment. You did say it, once. You were talking about lunch.
~ Empty the collection box | petty-and-proud-of-it | gold+190 rating-3 | It is your face. It is arguably your money.
== duel
: A masked figure steps out from the trees, and says nothing, stylishly.
* mysterious-masked-swordsman
? A leaf falls. It seems to be part of the act.
~ Draw. Once. | iai-draw | stat:atk+3 rating+3 | The leaf lands in two halves. The mask lands in two halves. Beneath it is another mask.
~ Say "The left foot, actually." | blue-haired-tutor | stat:spd+3 | The figure looks at their left foot. They move it. They bow, and leave, and practise it for a year.
~ Applaud | bandages-for-style | bond+1 gold+100 | They were not ready for applause. They bow. They drop a smoke bomb. They are still there, when it clears, looking for the path.
== cat
: There is a cat on the path. It has been on every path. You are beginning to wonder about the cat.
? The cat sits down, and waits.
~ Bow to the cat | the-mascot-is-the-god | rating+5 stat:mag+3 | The cat bows back. It has far too many tails, for a second, and then the usual number.
~ Pick up the cat | cat-on-the-lap-plot-on-hold | heal bond+1 | You cannot get up now. Those are the rules, in every world. The plot waits for forty minutes.
~ Ask the cat to sign something | talking-cat-with-a-contract | item:feather+1 stat:mag+2 | "Finally," says the cat, and unrolls a very long document with its paw.
== wagon
: Shouting. A carriage on its side. Bandits in a ring, reading aloud from a list of demands.
c1!worry
? It is a very expensive carriage.
~ Rescue it | rescuing-a-carriage-from-bandits | fight:bandit gold+160 | They had only got as far as the second demand.
~ Correct the grammar in the demands | glasses-that-go-white | rating+5 stat:mag+2 | "’Your MONEY or YOU’RE life’?" you say. The leader takes the paper back. It takes the fight right out of them.
~ Join the queue behind them | the-background-character | gold+70 stat:spd+2 | You stand there quietly. By the time that anybody notices you, all of the bandits are tied together by the laces.
== letter
: A crow lands on your shoulder. There is a letter on its leg, and an expression of deep personal cost on its face.
* owl-or-crow-messenger
? It is addressed to you. In a language that nobody here can read, apart from you.
~ Read it alone | a-letter-from-earth | stat:mag+3 rating+4 bond+1 | It is four lines long. You read it eleven times. {c1} sits down next to you, and does not ask.
~ Read it out loud | the-party-knew-all-along | bond+2 rating+2 | "We know that you are not from here," says {c1}, when you have finished. "You say ’okay’. Nobody here says ’okay’."
~ Do not open it | memory-of-home-fades | stat:def+4 | You put it in the inside pocket. It will be there. You find that you cannot remember the colour of your own front door.
== goose
: A bridge. On the bridge, a goose.
c2!worry
? It is not a monster. It has no level. You check twice.
~ Go across | losing-for-the-first-time | rating+6 stat:def+2 | You do not go across. You have fought generals. You wade through the river instead, in silence, and nobody ever speaks of it.
~ Bribe the goose | tamer-with-a-weak-beast | gold-30 rating+3 item:potion+2 | It takes the bread. It takes the gold too. You do not know what a goose needs with gold, and you do not ask.
~ Send the strongest person you have | leave-this-to-me-and-go | bond+1 stat:hp+8 | "Leave this to me," says {c1}. "GO!" You hear honking for a very long time.
== grave
: A small grave, very well looked after. The name is in letters that you grew up with.
* previous-transferees-left-traces
? Under the name, it says: "She missed trains."
~ Tidy the grave | lantern-night-for-the-dead | rating+4 stat:mag+3 | You clean the stone. You leave a coin with a hole in it. In the evening, a long way off, you would swear that you hear a level crossing.
~ Tell her how the football went | trains-missed-more-than-people | bond+1 stat:hp+10 | It takes a while. She has missed a lot. You are sorry to say that the trains are now even better.
~ Look for what she left behind | chest-that-belongs-to-the-last-hero | gear:charm:4 | Behind the stone there is a tin, and in the tin a note: "Whoever you are, you will need this more than I did. Eat something."
== games
: Two old men at a table, with a board made of black and white stones. It is a game that you know. You invented it. Last week.
? One of them gestures at the empty chair.
~ Play | reversi | gold+120 stat:mag+2 | You lose forty to nothing. They have had it for a WEEK.
~ Offer to teach them cards | playing-cards | gold+200 rating+2 | By sunset, the whole village owes the baker money.
~ Watch until the end | elderly-grandparent | heal stat:def+3 | It lasts for two hours. Neither of them says a word. When it is over they shake hands. It is the best thing that you have seen all month.
== debt
: A man with a clipboard is standing behind a tree. He has been behind several trees.
* property-damage-invoice
? "One tower," he reads. "One bridge. One hill. Do you have a receipt for the hill?"
~ Pay (100 gold) | guild-debts | gold-100 rating+5 bond+1 | You pay for the hill. He has never been paid before. He asks whether he can hug you, and writes it down.
~ "Which hill?" | did-i-do-something-again | rating+4 stat:atk+2 | He points. There is no hill. "Ah," you say.
~ Hire him | hiring-people-by-talent | stat:def+2 gold+150 | He finds eleven errors in your accounts before lunch. All of them are in your favour.
== portal
: Between two trees, for no reason at all, there is a door. It has a handle, and a small sign that says STAFF ONLY.
c1!shock
? There is music on the other side.
~ Open it | teleport-door-in-the-wardrobe | rating+5 gear:any:4 | It is a wardrobe. In somebody’s bedroom. They are not in. You borrow a coat, and leave a note.
~ Knock | the-god-drops-in-for-dinner | item:elixir+1 rating+3 | Somebody opens it a crack. "Not YET," they hiss. "Season THREE." They push something shiny through the gap, and shut it.
~ Take the door with you | key-with-no-door | stat:def+3 rating+2 | It is only a door now. But you have the strongest feeling that, one day, you will be very glad to have a door.
== rain
: It begins to rain. There is exactly one tree. There is exactly one dry space under it.
? {c1} looks at the space. {c1} looks at you.
~ Share it | chance-meeting-on-a-rainy-street | bond+2 | It is a small space. The rain goes on for exactly as long as it needs to.
~ Give it to {c1} | nursing-a-fever | bond+1 stat:def+2 rating+2 | You get a cold. You are brought soup. You are told off, in detail, by somebody holding your hand.
~ Stand in the rain, dramatically | duel-in-the-rain | stat:atk+3 rating+4 | You look magnificent. You look magnificent for eleven minutes, and then you sneeze.
== train
: Rails. Actual rails, rusted, running through the ferns, and straight into a cliff.
* ancient-super-civilisation
? If you put your ear to them, they are humming.
~ Follow them back | ruins-of-modern-tokyo | rating+5 stat:mag+3 | You find a platform, and a bench, and a sign. You can read the sign. It is your stop.
~ Wait for the train | commuter-portal | heal rating+4 item:drink+2 | You all sit on the bank, and wait. It does not come. It is nice, though, to wait for a train with people.
~ Pull up a rail. Good steel. | ancient-mecha | gear:weapon:3 | It is VERY good steel. {c1} asks who could have made this. "Somebody who was late for work," you say.
== vote
: A fork in the road. Left: a sign with a skull. Right: a sign with a picnic. The paint on the picnic is wet.
c2!tease
? Everybody starts to argue at once.
~ Left | bottomless-ravine | gold+180 stat:atk+2 | It was only a very honest butcher. He gives you a discount for being brave.
~ Right | picnic-interrupted-by-a-wyvern | fight:wyvernling rating+3 | There WAS a picnic. For about nine seconds.
~ Straight on, between them | no-sense-of-direction | rating+4 stat:spd+3 | There was no path there. There is now.
== idol
: Somebody on a tree stump is singing, badly, to an audience of eleven mushrooms.
? She finishes. She looks at you. She looks as though she has never been looked at before.
~ Clap | fan-club | bond+1 rating+4 | You are now member number one. There is a card. She makes the card there and then.
~ Sing with her | song-magic | heal stat:mag+3 | It does something to the trees. When you stop there are flowers all the way down to the river.
~ Give notes | bard-who-writes-it-all-down-wrong | gold+110 rating+2 | "Less about love," you say. "More about ME." It is sung in every tavern by spring, and every word is wrong.
== potion
: An alchemist’s stall. The alchemist has no eyebrows. The stall has very few walls.
* alchemist-who-explodes-daily
? "Free sample?" There are three bottles. All three are smoking.
~ The pink one | love-potion-mix-up | bond+2 rating+2 | It was hand cream. But everybody was SO nice about it, for nearly an hour.
~ The green one | turned-into-a-child-by-potion | rating+6 stat:spd+3 | You are four years old until teatime. {c1} carries you. You are never going to hear the end of it.
~ The one that is on fire | mana-potion-hangover | stat:mag+4 | It tastes of batteries. You can see sounds. You will feel this tomorrow, and you will still be able to see it.
== orphanwolf
: Something small is following you. When you turn round it pretends to be a rock.
c1!hungry
? It is a very fluffy rock.
~ Leave some dinner on the path | divine-beast-mistaken-for-a-stray | bond+1 stat:spd+3 | It eats. It sneezes, and a tree freezes solid. "Good dog," you say, slowly.
~ Pretend to be a rock as well | puddle-of-tamed-monsters-at-home | rating+5 | You sit very still. After an hour there are nine of them, all being rocks, all leaning on you.
~ Carve it a name tag | bad-naming-sense | rating+3 stat:hp+8 | You think for a long time, and you write "Dog". {c1} has to walk away for a moment.
`;

// ---------- small things that can happen in a town ----------
G.POOL.town = `
== guild
rec: You have been promoted! You have also been fined! It is the same form!
? She turns the form round. There is one box left to fill in.
~ "Party name" | bad-naming-sense | rating+4 bond+1 | You let everybody have one word each. The result cannot be printed on the plaque, so they buy a bigger plaque.
~ "Special skills" | did-i-do-something-again | stat:atk+2 rating+2 | You write "none, really". The ink catches fire.
~ "Emergency contact" | household-of-misfits | bond+2 | You start to write "n/a". {c1} takes the pen, and writes their own name, and hands it back.
== bully
v: Oi. You are in my chair.
* hit-on-in-the-tavern-by-thugs
? He is enormous. The chair is very small.
~ "Sorry! Let me buy you a drink." | holding-back-so-nobody-dies | bond+1 rating+2 | You shake his hand. Something in the hand goes "tick". He decides that he likes to stand.
~ Arm wrestle for it | finger-flick | rating+5 stat:atk+2 | You use one finger. It is unfair, so you let him use the table as well.
~ Give him the chair | comedy-anvil-physics | rating+4 gold+60 | It was {c2}’s chair. {c2} comes back from the bar. It is a very educational evening for him.
== festival
v: You are just in time! It is the festival!
* harvest-festival
? There are three stalls. You have time for one.
~ The pie contest | cooking-contest | item:noodles+2 rating+3 | You enter as a joke. The judge’s hat flies off. It is found in a tree in another county.
~ The fireworks | summer-festival-with-fireworks | bond+2 | Everybody looks up. {c1} is not looking up. {c1} looks away very quickly.
~ The raffle | casino-with-a-rigged-table | gold+230 rating-2 | You win. You win again. They ask you, gently, to stop winning.
== noble
v: You there! Peasant! My son wishes to buy your companion!
* son-of-a-lord-who-wants-the-heros-girl
? {c1} stops chewing.
~ "Ask them yourself." | villains-own-trap | rating+5 bond+1 | He does. {c1} answers. The son is later found, unharmed, on top of the church.
~ "How much for the SON?" | tax-cut-that-raises-revenue | gold+200 rating+3 | There is a silence. Then the father, thoughtfully: "...What are you offering?"
~ Step in front of {c1} | loyal-knight-with-one-lady | stat:def+3 bond+1 | "I did not need that," says {c1}, much later. And then: "Do it again some time."
== lost
v: I dreamed about you. You were older. You were sitting by a fire, and you were laughing.
? She is about ninety. Her hands are very warm.
~ "Was I alone?" | crystal-ball-with-a-poor-connection | bond+1 rating+3 | "Goodness, no," she says. "You could not hear yourself THINK."
~ "Do I win?" | prophecy-misread | stat:mag+3 | "You are asking the wrong question, dear," she says. "But yes. Also, bring a coat."
~ Buy whatever she is knitting | hair-ribbon-of-significance | gear:charm:3 | It is a scarf. It has your name on it. She only met you four minutes ago.
== shop
v: Fresh stock! Slightly cursed! I am legally required to say "slightly"!
? He pushes aside a curtain.
~ The slightly cursed armour | cursed-armour-that-cannot-come-off | gear:armour:3 rating+2 | It is very good armour. You will be sleeping in it.
~ The box that ticks | dungeon-core-pocket-edition | stat:mag+3 rating+3 | It ticks slightly faster when you talk to it. You think that it likes you.
~ "What do you REALLY recommend?" | round-merchant-with-kind-eyes | item:potion+3 item:ether+2 | He looks at you for a moment. He shuts the curtain. "Potions," he says. "And proper socks."
`;

// ---------- what the people in town say. Each reveals who they are. ----------
G.POOL.locals = [
  ['guild-receptionist', 'guildgirl', 'Please stop putting things on the counter. PLEASE.'],
  ['innkeeper-with-a-secret-recipe', 'innkeeper', 'What is in the stew? A magician never tells. ...It is salt.'],
  ['innkeepers-cheerful-daughter', 'villagerf', 'Morning! We have got six rooms, two of them have got doors!'],
  ['gruff-blacksmith', 'smith', 'Hmph. That edge is a disgrace. Give it here. No, no charge. I am not doing it for YOU.'],
  ['weapon-shop-uncle', 'smith', 'Take it. Pay me when you are famous. I said that to a lad with a shield, once.'],
  ['gate-guard-who-remembers-you', 'guard', 'You! You came through here with no shoes. Look at you now. Shoes!'],
  ['old-woman-who-sells-potions', 'granny', 'It smells of socks, dearie, because the good ones do.'],
  ['street-food-vendor', 'merchant', 'Skewers! Do not ask what is on the skewer! It was asking questions too!'],
  ['kid-who-wants-to-be-an-adventurer', 'kid', 'I have killed ELEVEN slimes. They were small. They were puddles.'],
  ['town-drunk-who-was-somebody', 'elder', 'I stood at the Gate of Ash, boy. ...Or a gate. There was ash. Got a copper?'],
  ['carriage-driver-with-gossip', 'villager', 'You did not hear it from me, but I heard it from the horse.'],
  ['baker-with-rock-hard-bread', 'villager', 'Fresh today! You can hear how fresh! (He knocks on it.)'],
  ['fishmonger-who-throws-away-the-best-part', 'merchant', 'The fatty tuna? The cat gets that. You are WELCOME to it. Why are you crying?'],
  ['farmer-whose-field-gets-blessed', 'villager', 'You walked past, and my pumpkins came up. They came up through the HOUSE.'],
  ['king-in-disguise-at-the-tavern', 'king', 'I am a simple commoner. Yes, this is a crown. It is a... commoner’s crown.'],
  ['retired-king-who-fishes', 'elder', 'I used to have a palace. Fish do not come to a palace.'],
  ['holy-maiden-with-a-potty-mouth', 'saint', 'Goddess bless you, my child, and shut the damn door, it is freezing.'],
  ['crown-prince-who-is-overworked', 'prince', 'I have slept for nine minutes. They were the best nine minutes of the fiscal year.'],
  ['tomboy-princess', 'princess', 'You did not see me. If anybody asks, I am at embroidery. Can I hold the axe?'],
  ['duke-who-respects-competence', 'noble', 'I do not care where you come from. Can you do long division?'],
  ['explaining-spectator', 'villager', 'Impossible! That walk... it can only be the legendary Ordinary Walk!'],
  ['crowd-that-changes-its-mind', 'villagerf', 'I always said that you would make it. I said it today.'],
  ['reporter-who-prints-anything', 'noble', 'So, would you call yourself a menace, or THE menace? It is only for the headline.'],
  ['old-couple-by-the-river', 'granny', 'Fifty years, and he still cannot fold a towel. I would not swap him for a duke.'],
  ['parents-who-suspect-nothing', 'villagerf', 'Our boy is only two, and he does the accounts. Children, eh?'],
  ['library-ghost', 'ghostf', 'You bend the corners of pages. I have WATCHED you.'],
  ['bishop-who-sees-a-miracle-in-everything', 'bishop', 'That pigeon! It landed! Did you SEE?'],
  ['cat-folk', 'catf', 'My ears are not a conversation starter. ...Fine. One pat.'],
  ['dog-and-wolf-folk', 'wolfm', 'I am completely calm. Ignore the tail.'],
  ['rabbit-folk', 'rabbitf', 'We used to be a peaceful people. Then somebody taught us push-ups.'],
  ['halflings-and-hobbits', 'kid', 'I am forty-six. Stop patting my head.'],
  ['half-elf-treated-badly', 'elff', 'Too tall for one side, too short-lived for the other. The soup is good here, though.'],
  ['oni', 'onim', 'I could crush that boulder. I will not. It is somebody’s boulder.'],
  ['thief-with-morals', 'cultist', 'I only rob the rich. Do not worry. I have seen your boots.'],
  ['jobless', 'villager', 'I am between destinies.'],
  ['bard', 'noble', 'Do you know how hard it is to rhyme your name? I had to change it to "Boris".'],
  ['farmer', 'villager', 'I do not want an adventure. I want RAIN.'],
  ['appraiser', 'elder', 'I can see your stats. All of them. I would like to unsee your stats.'],
];
G.POOL.chatter = [
  'The harvest is good this year. That is usually how it starts.',
  'My cousin was summoned to another world once. Very noisy place. No dragons.',
  'Is it true about the statue?',
  'They say that heroes never pay for bread. So. That is two copper.',
  'Have you seen a cat with too many tails?',
  'I had a red cape once. It is just not practical.',
  'Somebody has been drinking all the potions on the display shelf.',
  'Do you ever feel as if somebody were choosing what we say next?',
  'You walked into my house on Tuesday and smashed all my pots. I have moved the pots.',
  'Nice sword! Is it legendary, or did you just name it?',
  'I would come with you, but I have only got the one line.',
  'We used to have a wall there. Then somebody practised.',
  'You smell of adventure. There is a bath house just over there.',
  'I bet my whole savings on you. No pressure!',
];

// ---------- the last question ----------
G.POOL.ending = [
  [
    'Stay. The table is already laid.',
    'chooses-to-stay',
    'The door closes, very quietly, like a door in a house where somebody is asleep. Nobody makes a speech. {c1} hands you a plate.\nIn the years that come after, people ask whether you ever regretted it. You always say the same thing: "Ask me again after dinner."',
  ],
  [
    'Go home.',
    'chooses-to-go-home',
    'The hug lasts for a very long time. The light is blue. "Go on," says {c1}, "before I hold on to your sleeve."\nThe kettle has not boiled yet. You stand in the kitchen in your old coat, with somebody else’s ribbon round your wrist, and you laugh until you have to sit down on the floor.',
  ],
  [
    'Go home, and bring somebody with you.',
    'brings-someone-back',
    '"What is an escalator?" says {c1}, for the ninth time.\nThey are asked for ID. They are asked about the ears, or the sword, or the smell of smoke. "It’s for a convention," you say. It is for the rest of your life.',
  ],
  [
    'Weekdays there, weekends here.',
    'commutes-forever',
    'You keep a toothbrush in both worlds. You are tired on Mondays, in two time zones and with two moons.\n"You are late," says {c1}, every Friday evening, holding the door. You are never late. They just like to say it.',
  ],
  [
    'Take off the cape. Open the shop.',
    'opens-the-shop-at-last',
    'It is a small shop. The sign is crooked. {c1} painted it, and nobody is allowed to straighten it.\nSome evenings a stranger comes in with a hole in their boot, and an enormous sword, and no idea at all. You put the soup on.',
  ],
  [
    'Pick up your bag. There is a road.',
    'sets-out-again',
    'You get as far as the gate. "Were you going to go without us?" says {c1}, sitting on the wall, with everybody’s bags already packed.\nYou were. You are terribly glad that you are bad at it.',
  ],
  [
    'Marry. Finally. Everybody has been waiting.',
    'wedding-with-every-cast-member',
    'Everybody is there. EVERYBODY. The goblins do the flowers. The Demon Lord does the soup.\n{c1} trips on the way up the aisle, or you do, and from then on the story is told in two different ways.',
  ],
  [
    'Become a story that somebody tells.',
    'becomes-a-legend',
    'A hundred years later, a child in a saucepan helmet asks how it ends.\n"Oh, they got everything wrong," says the old storyteller, who has pointed ears, or horns, or simply very good hearing. "But they were kind. Write THAT down."',
  ],
  [
    'Go back to the street. Be there for the next one.',
    'the-next-one-is-summoned',
    'It is late. It is raining. Somebody is walking home, tired, looking at the ground.\n"Hey," you say, from beneath an umbrella. "You are going to be fine. Bring a coat. And when they offer you the gift..." You think about it. "Pick the people."',
  ],
];

// ---------- the audience ----------
G.POOL.good = [
  '"I came for the memes and stayed because I am not okay." ★★★★★',
  '"The soup scene. THE SOUP SCENE." ★★★★★',
  '"Best girl is the receptionist and I will not be taking questions." ★★★★☆',
  '"My father watched this with me. He asked when the next one is on." ★★★★★',
  '"Animated by four people in a cupboard. Give them a bigger cupboard." ★★★★☆',
  '"I have bought the pillow." ★★★★★',
];
G.POOL.mid = [
  '"It is fine. I will watch all of it. I will complain the whole time." ★★★☆☆',
  '"The horse was computer-generated. The horse was the best actor." ★★★☆☆',
  '"Read the light novel." ★★★☆☆',
  '"I fell asleep, and I dreamed a better episode, but I did like it." ★★★☆☆',
  '"Seven out of ten. Would be hit by a truck again." ★★★★☆',
];
G.POOL.bad = [
  '"Dropped at episode three. Of my own life, probably." ★☆☆☆☆',
  '"I have seen this one. I have seen it forty times. This week." ★★☆☆☆',
  '"The title was the best part, and it took me an hour to read." ★★☆☆☆',
  '"They all stood still for four minutes. It was tense, or it was the budget." ★★☆☆☆',
];

G.NAMES = {
  land: ['Aldrenia', 'Belmora', 'Castovia', 'Drachenfeld', 'Elsaria', 'Fernhollow', 'Granvale', 'Lunaris', 'Orlais-on-Sea', 'Valdenburg'],
  town: ['Startington', 'Axelford', 'Lower Quest', 'Millbrook', 'Oakrest', 'Port Novice', 'Dawnhaven', 'Firstham'],
  king: ['Aldric', 'Bertholdt', 'Osric', 'Reginald', 'Ludovic', 'Theobald'],
  queen: ['Isolde', 'Marguerite', 'Theodora', 'Wilhelmina', 'Seraphine'],
  villain: ['Zarvoth', 'Malgrim', 'Azrakel', 'Xerthos', 'Belphemor', 'Vexthul', 'Dorothy'],
  rival: ['Cedric', 'Kirio', 'Leonhart', 'Julius', 'Chad', 'Raiden'],
  saint: ['Marianne', 'Celestine', 'Lilia', 'Angelica', 'Rosie'],
  lord: ['Grubbold', 'von Pfennig', 'Slythe', 'Bagshot', 'Moldavius', 'Crumb'],
  girl: ['Emma', 'Hina', 'Saki', 'Nanami', 'Yui', 'Rin'],
  elder: ['Hobb', 'Wendel', 'Agnes', 'Barnaby', 'Tilda'],
  hero: ['Haru', 'Ren', 'Aki', 'Sora', 'Yuu', 'Nao', 'Kei', 'Rin', 'Tomo', 'Mika', 'Shin', 'Hikaru'],
};

// What the viewers ask for each week. Doing it before the episode ends raises the audience.
// [id, how many times, what they want, how to do it, what the episode needs]
G.POOL.wish = [
  ['flag', 1, 'somebody to say something they will regret', 'raise a death flag in a battle'],
  ['speech', 3, 'more talking during the fights', 'use Monologue three times'],
  ['break', 5, 'shields breaking. Lots of them', 'break five shields'],
  ['sneak', 1, 'an ambush', 'touch a monster from behind'],
  ['clean', 2, 'to see somebody win without a scratch', 'win two fights without being hit'],
  ['hype', 2, 'the whole budget in one hit', 'spend 3 Hype at once, twice'],
  ['camp', 1, 'everybody to sit down and eat something', 'rest at the campfire', 'explore'],
  ['chest', 2, 'treasure', 'open both chests on the way', 'explore'],
  ['event', 2, 'a side story. Two, if there is time', 'look into two curious things on the way', 'explore'],
  ['chat', 3, 'a bit more about the people who live here', 'talk to three people in town', 'roam'],
  ['shop', 1, 'a shopping episode', 'buy something', 'roam'],
  ['bounty', 1, 'a job from the guild board', 'finish a bounty', 'roam'],
  ['rare', 1, 'something they have never seen before', 'find an epic or legendary trope that is new to you'],
  ['twist', 1, 'the writers to lose control', 'use a Plot Twist', 'savvy'],
];

G.POOL.chest = [
  'Nobody ever asks whose chest it was.',
  'It was not locked. It was not even closed properly.',
  'There is a price tag. It has been crossed out twice.',
  'You look round. Nobody saw.',
  'Somebody left this here on purpose, and you will never know why.',
  'It is still warm.',
  'The hinge squeaks. A bird leaves.',
  'There is also a sock. You leave the sock.',
  'Finders keepers is a law here. You checked.',
  'The chest seems relieved.',
];

// Said over dinner when a companion has nothing left to say about being hungry.
G.POOL.dinner = [
  '{c1} has three bowls, and denies two of them.',
  'Somebody has eaten the bit you were saving. Everybody looks at {c1}. {c1} looks at the fire.',
  '{c1} says it needs salt. {c1} said that yesterday. There is a great deal of salt.',
  'Nobody talks for a while. It is the good kind of nobody talking.',
  '{c1} tells a joke that takes eleven minutes. The end is not worth it. You laugh for most of the night.',
  'You burn the first one. {c1} eats it anyway, and looks you in the eye the whole time.',
  '{c1} asks what you used to eat, at home. You start to answer. It takes until the fire is low.',
  'The stars come out, one at a time, as if they were being paid for it.',
  '{c1} falls asleep in the middle of a sentence. The sentence was "I am not even tired."',
  'There is one piece left. It is offered round the circle four times. In the end you cut it into very small bits.',
  'Something howls, a long way off. {c1} howls back. It stops.',
  '{c1} washes up without being asked. You all decide not to mention it, in case it stops.',
  'It rains for exactly as long as it takes to put the lid on.',
  '{c1} has written the recipe down. The recipe says "Do what they did."',
];

// Sitting next to somebody who has already told you everything.
G.POOL.sit = [
  '{who} moves over to make room. That is the whole conversation. It is a good one.',
  '{who} hands you half a blanket and says nothing about it.',
  'You and {who} count shooting stars. You get to nine. You disagree about the ninth.',
  '{who} teaches you a card game. You are fairly sure that the rules change when {who} is losing.',
  '{who} asks if you are happy here. You think about it for longer than you expected to.',
  'You and {who} keep the first watch. Nothing happens. It is the best night in weeks.',
  '{who} hums something. You know it. You do not know how you know it.',
  '{who} is trying to whittle a duck. It is not a duck. You say that it is a very good duck.',
];
