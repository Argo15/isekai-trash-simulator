// Which woodcut a trope gets, which suit that makes it, and where it can lie in the spread.
export const POSITIONS = [
  { name: 'The Crossing', ask: 'How does this soul leave Earth?' },
  { name: 'The Soul', ask: 'Who were they, underneath?' },
  { name: 'The Vessel', ask: 'What do they wake up as?' },
  { name: 'The Gift', ask: 'What unfair thing are they given?' },
  { name: 'The Company', ask: 'Who walks beside them?' },
  { name: 'The Shadow', ask: 'What stands in the way? You will have to fight it.' },
  { name: 'The Road', ask: 'Where does it all lead?' },
];

export const SUITS = {
  swords: 'truck sword dragon skull spider helm bolt demon mask beast scythe'.split(' '),
  coins: 'shield coin castle door house pot gear key slime tree ship'.split(' '),
  cups: 'chalice goddess heart cat rose lady potion moon lantern bell'.split(' '),
  wands: 'staff book window eye hand sun glass crown hermit egg'.split(' '),
};
export const suitOf = {};
for (const [s, list] of Object.entries(SUITS)) for (const e of list) suitOf[e] = s;

// First match on the trope's name wins.
const WORDS = [
  [/truck|tractor|\bbus\b|\btrain\b|traffic|bicycle|motorbike|camper|carriage|plane crash|vending|tank/i, 'truck'],
  [/spider|web|bee|insect/i, 'spider'],
  [/slime|toad|frog|mimic|toy snake/i, 'slime'],
  [/dragon|wyvern|hydra|serpent|basilisk|leviathan|kraken|white whale/i, 'dragon'],
  [/skeleton|skull|undead|lich|necro|grave|death|dead|die[sd]?\b|dying|tomb|ghost|dullahan|killing|poison|plague/i, 'skull'],
  [/demon|devil|oni\b|orc|goblin|minotaur|ogre|vampire|being x|abyss|cult/i, 'demon'],
  [/wolf|fenrir|hound|fox|dog|beast|boar|bear|behemoth|chimera|griffin|rabbit|horse/i, 'beast'],
  [/\bcat|kitten|animal|pet\b|bird|sparrow|owl|phoenix|pig/i, 'cat'],
  [/goddess|saint|angel|heaven|holy maiden|priestess|\bgods?\b|church|pope|priest/i, 'goddess'],
  [/shield|barrier|reflects/i, 'shield'],
  [/scythe|guillotine|executed|execution/i, 'scythe'],
  [/sword|blade|katana|dual wield|duel|excalibur|weapon|gun\b|pistol|iai|assassin|knife/i, 'sword'],
  [/knight|armour|helm|soldier|army|cavalry|gate guard|mercenary|mecha|robot|golem|war\b|siege|battle/i, 'helm'],
  [/lightning|explosion|atomic|artillery|limit break|rocket|berserk|punch|storm|tornado/i, 'bolt'],
  [/mask|masquerade|role-play|disguise|doppel|traitor|lies\b|\blie\b|betray|bully|thief|bandit/i, 'mask'],
  [/\b(king|queen|prince|princess|crown|emperor|empire|royal|throne|coronation|nobles?|duke|duchess|lord)\b/i, 'crown'],
  [/witch|wizard|sage|hermit|mage\b|cloak|stranger|nobody|shut-in|traveller|travelling|banished|background|previous hero/i, 'hermit'],
  [/magic|spell|chant|mana|staff|rune|casting|elements|wand/i, 'staff'],
  [/book|novel|diary|library|librarian|reader|paper|grimoire|story|writing|letter|title|author|scholar|prophecy|chapter|language|contract|notebook/i, 'book'],
  [/status|stats?\b|system|level|menu|log out|log in|servers|window|quest|online|player|message|minimap|phone|game|screen|skill|headset/i, 'window'],
  [/loop|time|regress|years|hourglass|return by|seventh|again|centuries|young|old age/i, 'glass'],
  [/\beyes?\b|appraisal|glasses|gaze|mind reading|evidence|sees/i, 'eye'],
  [/door|\bgate|portal|well at|wardrobe|mirror|tunnel|rabbit hole|elevator|dungeon|labyrinth|floor|void/i, 'door'],
  [/castle|tower|city|capital|fortress|academy|school|town|village|nation|kingdom/i, 'castle'],
  [/inn\b|house|mansion|cottage|home|bath|shop|tavern|diner|pub|restaurant|café|orphan/i, 'house'],
  [/food|cook|chef|curry|bread|rice|ramen|soup|karaage|pudding|burger|cutlet|mayonnaise|cake|pizza|meat|eating|hungry|famine|sauce|chocolate|octopus|cream/i, 'pot'],
  [/potion|elixir|pharma|doctor|apothecary|drug|medicine|heal|illness|soap|penicillin|consum/i, 'potion'],
  [/gold|money|coin|merchant|debt|tax|trade|shopping|bank|wages|auction|econom/i, 'coin'],
  [/farm|tree|forest|herb|field|garden|harvest|vegetable|crop|seeds|plant|elf|elves/i, 'tree'],
  [/ship|sea\b|port|fishing|island|beach|water|canal/i, 'ship'],
  [/baby|egg|reborn|birth|hatch|child genius/i, 'egg'],
  [/rose|flower|villainess|fiancée|bouquet|ball\b|tea party|salon/i, 'rose'],
  [/love|kiss|wedding|marri|wives|harem|confession|bride|pining|heart|affection|headpat|lap pillow|romance/i, 'heart'],
  [/maid|girl|lady|daughter|sister|heroine|mother|hair|dress|elven|receptionist|woman/i, 'lady'],
  [/night|moon|dream|sleep|lazy|quiet|shadow/i, 'moon'],
  [/festival|lantern|light\b|fog|spirit/i, 'lantern'],
  [/robot|invent|steam|craft|machine|pump|engine|programmer|gear|smith|alchem|synerg/i, 'gear'],
  [/hero|chosen|strongest|victory|legend|justice|champion/i, 'sun'],
];
// Cards whose name points the wrong way.
const BY_ID = {
  'pushed-someone-out-of-the-way': 'truck', 'stabbed-by-a-stranger': 'sword', 'tracksuit-and-a-convenience-store-bag': 'moon',
  'struck-by-lightning-by-mistake': 'bolt', 'crushed-by-a-bookshelf': 'book', 'waking-up-as-a-baby': 'egg', 'rabbit-hole': 'door',
  'mysterious-message-with-a-yes-button': 'window', 'crybaby-who-gets-up-anyway': 'hand', 'polite-face-screaming-thoughts': 'mask',
  'foodie-above-all': 'pot', 'devout-atheist': 'goddess', 'hates-everyone-equally': 'mask', 'believes-everything-is-a-dream': 'moon',
  'all-black-longcoat': 'hermit', 'jersey-tracksuit-as-legendary-gear': 'hermit', 'counts-drunk-son': 'chalice', 'still-ugly': 'mask',
  'full-plate-face-never-shown': 'helm', 'shrunk-to-doll-size': 'potion', 'steal': 'hand', 'raid-with-a-planning-table': 'castle',
  'council-of-selves-in-her-head': 'eye', 'working-smartphone': 'window', 'training-montage': 'sun', 'slow-honest-training': 'sword',
  'weird-local-delicacy': 'pot', 'maxed-by-accident': 'sun', 'status-effect-stacking': 'skull', 'boots-of-speed': 'bolt',
  'fanatic-subordinates': 'demon', 'little-sister-worship': 'lady', 'masochist-crusader': 'helm', 'elf-archer-who-warms-up-slowly': 'tree',
  'merchant-who-bets-on-the-hero': 'coin', 'three-undead-parents': 'skull', 'silver-hair-means-important': 'lady', 'best-friend-in-a-new-body': 'lady',
  'archbishop-of-madness': 'demon', 'flying-cabbages': 'tree', 'king-who-only-wants-the-weapon': 'crown', 'the-forest-nobody-returns-from': 'tree',
  'lizardmen-of-the-marsh': 'dragon', 'slave-merchant-with-a-top-hat': 'coin', 'airship-boarding-action': 'ship', 'stampede': 'beast',
  'miasma': 'skull', 'memory-of-home-fades': 'moon', 'righteous-fool': 'helm', 'crooked-judge': 'crown', 'giant-ride-on-bird': 'cat',
  'property-damage-invoice': 'coin', 'floating-steel-castle-of-a-hundred-floors': 'castle', 'hundred-floor-labyrinth': 'castle',
  'royal-magic-academy': 'castle', 'curse-on-speaking-the-truth': 'mask', 'trial-by-combat': 'sword', 'bottomless-ravine': 'door',
  'broom': 'staff', 'shattered-jewel-hunt': 'coin', 'slave-collar-removed': 'key', 'uncle-came-back-from-it': 'door', 'sets-out-again': 'hermit',
  'becomes-the-king': 'crown', 'commutes-forever': 'door', 'public-vindication': 'sun', 'mechanical-destroyer-fortress': 'gear',
  'giant-robot': 'gear', 'talking-weapon': 'sword', 'yes-man-strategist': 'skull', 'white-hair-from-trauma': 'hermit', 'collateral-summoning': 'staff',
  'hero-summoning-ritual': 'staff', 'summoned-as-a-familiar': 'staff', 'glowing-circle-under-the-classroom': 'staff', 'exhausted-office-worker': 'moon',
  'shut-in-gamer': 'window', 'reborn-in-a-romance-game': 'rose', 'clean-water-and-washed-hands': 'potion', 'misunderstanding-that-lasts-a-volume': 'heart',
};
const BY_CATEGORY = {
  arrival: ['door', 'bolt', 'moon', 'hand'], heroes: ['hermit', 'sun', 'hand', 'chalice'], bodies: ['mask', 'egg', 'hand', 'eye'],
  powers: ['staff', 'bolt', 'hand', 'eye'], system: ['window', 'key', 'coin', 'glass'], companions: ['chalice', 'lady', 'lantern', 'helm'],
  villains: ['demon', 'mask', 'eye', 'sword'], locals: ['bell', 'house', 'chalice', 'hermit'], creatures: ['beast', 'dragon', 'tree', 'moon'],
  looks: ['lady', 'mask', 'eye', 'rose'], places: ['castle', 'house', 'key', 'tree'], beats: ['glass', 'mask', 'moon', 'bell'],
  events: ['bell', 'lantern', 'sword', 'chalice'], villainess: ['rose', 'crown', 'glass', 'heart'], making: ['gear', 'pot', 'house', 'coin'],
  items: ['key', 'shield', 'potion', 'gear'], world: ['sun', 'eye', 'crown', 'castle'], meta: ['book', 'eye', 'mask', 'bell'],
  endings: ['sun', 'door', 'chalice', 'moon'],
};
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export function emblem(t) {
  if (BY_ID[t.id]) return BY_ID[t.id];
  for (const [re, e] of WORDS) if (re.test(t.name)) return e;
  const list = BY_CATEGORY[t.category];
  return list[hash(t.id) % list.length];
}

// The place a trope takes when it is drawn from the whole catalogue. -1 means it is only ever a deck card.
const PLACE = [
  [/^arrival/, 0], [/^heroes-(who|personality)/, 1], [/^(bodies|heroes|villainess-starting|looks-outfits)/, 2],
  [/^(powers|system-(windows|levels)|items-(weapons|artefacts|vehicles)|making-inventions)/, 3],
  [/^(companions|locals|villainess-dukes)/, 4], [/^(villains|creatures-(mid|legends)|beats-trials|beats-rejected)/, 5],
  [/^(endings|making-(running|the-slow)|places-(shops|out|castles)|beats-building)/, 6],
];
export const placeOf = (sub) => (PLACE.find(([re]) => re.test(sub)) || [0, -1])[1];
