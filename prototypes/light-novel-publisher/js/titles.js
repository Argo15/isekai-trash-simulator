// Builds light novel titles out of the five lines. Every subcategory of the catalogue has a phrase.

const OPEN = {
  'arrival-killed-by-traffic': ['Hit by a Truck', 'I Did Not Look Both Ways', 'Flattened on My Way Home'],
  'arrival-other-ways-to-die': ['I Died in a Stupid Way', 'Dead at My Desk', 'My First Life Ended Early'],
  'arrival-summoned': ['Summoned by Mistake', 'They Wanted a Hero and Got Me', 'Summoned During Homeroom'],
  'arrival-doors-wells-and-mirrors': ['I Walked Through the Wrong Door', 'My Closet Leads to Another World', 'I Only Went Out for Milk'],
  'arrival-into-the-game': ['Trapped in My Favourite Game', 'I Cannot Log Out', 'The Servers Closed With Me Inside'],
  'arrival-into-the-story': ['Reborn in a Book I Never Finished', 'I Know How This Story Ends', 'I Fell Into the Novel I Was Reading'],
  'arrival-the-place-between': ['God Lost My Paperwork', 'A Goddess Owes Me an Apology', 'I Skipped the Tutorial in Heaven'],
  'arrival-first-five-minutes': ['I Woke Up Under Two Moons', 'Day One in Another World', 'This Is Not My Ceiling'],
};

// These hero subcategories are full of nouns, so the trope's own name goes into the title.
const NOUN_SUBS = new Set(['heroes-who-you-were-on-earth', 'bodies-reborn-as-a-monster', 'bodies-reborn-as-an-object', 'bodies-reborn-as-somebody-awful', 'bodies-reborn-as-somebody-minor']);
const NOT_NOUNS = new Set(['evolution-choice-screen', 'finally-gets-a-human-form', 'eating-enemies-to-learn-skills', 'weapon-dotes-on-its-wielder', 'reborn-as-an-egg', 'clothing', 'the-shield-nobody-wanted']);
const HERO = {
  'heroes-who-you-were-on-earth': ['Now I Am Somebody'],
  'heroes-personality': ['and My Personality Got Worse', 'and I Refuse to Grow as a Person'],
  'heroes-roles-in-the-prophecy': ['Now I Am in a Prophecy', 'and They Spelled My Name Wrong in the Prophecy'],
  'heroes-how-strong-you-start': ['Now I Am Level One', 'and My Stats Make No Sense'],
  'bodies-reborn-as-a-monster': ['Now I Am a Monster'],
  'bodies-reborn-as-an-object': ['Now I Am Furniture'],
  'bodies-reborn-as-somebody-awful': ['Now Everyone Hates Me'],
  'bodies-reborn-as-somebody-minor': ['Now I Am an Extra'],
  'bodies-changed-body-same-person': ['and This Is Not My Body', 'and the Mirror Has Bad News'],
};

const TAIL = {
  'powers-signature-cheats': ['but My Cheat Skill Is Embarrassing', 'With One Skill Nobody Checked'],
  'powers-magic': ['and Magic Is Easier Than Maths', 'but My Magic Has Side Effects'],
  'powers-combat-style': ['and I Fight Wrong on Purpose', 'but One Punch Is Plenty'],
  'powers-forbidden-and-second-forms': ['and I Have a Second Form', 'but Please Do Not Make Me Transform'],
  'system-windows-and-numbers': ['and Only I Can See the Menu', 'but the Status Window Is Rude'],
  'system-levels-and-growth': ['So I Will Grind Forever', 'and I Levelled Up in My Sleep'],
  'system-classes-nobody-respects': ['With the Worst Class in the Kingdom', 'but My Useless Job Is Secretly the Best'],
  'system-the-adventurers-guild': ['and the Guild Is Afraid of My Loot', 'So I Broke the Measuring Crystal'],
  'system-dungeons': ['So I Moved Into the Dungeon', 'and the Dungeon Likes Me'],
  'items-weapons': ['With a Sword That Talks Too Much', 'and My Weapon Has Opinions'],
  'items-armour-and-clothing': ['in the Ugliest Armour Ever Made', 'and I Cannot Take the Armour Off'],
  'items-consumables': ['With Ninety-Nine Potions I Will Never Use', 'So I Saved the Elixir for Later'],
  'items-artefacts': ['and I Broke a National Treasure', 'With the Relic From My Shed'],
  'items-vehicles-and-homes': ['So I Drove', 'and I Brought My Own House'],
  'companions-love-interests': ['and Now There Is a Queue to Marry Me', 'but the Elf Is Not Impressed'],
  'companions-party-members': ['With the Worst Party in Town', 'and My Healer Needs a Healer'],
  'companions-animal-companions': ['With a Legendary Beast Who Wants Dinner', 'and My Pet Is a God'],
  'companions-found-family': ['and I Am Suddenly a Parent', 'With a Family I Found on the Road'],
  'companions-followers-and-staff': ['and My Staff Worship Me', 'but My Minions Took It Seriously'],
  'villains-demon-lords': ['and the Demon Lord Is Quite Nice', 'So I Had Tea With the Demon Lord'],
  'villains-bad-heroes': ['but the Hero Is the Worst', 'and the Real Hero Is a Bully'],
  'villains-rotten-nobles': ['So I Will Ruin the Nobility', 'but the Nobles Started It'],
  'villains-rivals-and-recurring-pests': ['and My Rival Will Not Go Home', 'but Somebody Keeps Challenging Me'],
  'villains-the-people-behind-it': ['So I Am Suing God', 'and the Goddess Is the Final Boss'],
  'locals-guild-and-town': ['and the Innkeeper Knows Everything', 'So I Befriended the Whole Town'],
  'locals-royals-who-are-fine-actually': ['and the King Keeps Dropping By', 'but the Queen Is on My Side'],
  'locals-teachers-and-mentors': ['and My Master Is Trying to Kill Me', 'So I Trained for Ten Years by Accident'],
  'locals-ordinary-people-big-reactions': ['and Everyone Keeps Fainting', 'but the Crowd Says That Is Impossible'],
  'creatures-peoples-of-the-realm': ['and the Elves Eat Meat', 'So I Moved In With the Beast Folk'],
  'creatures-low-level-monsters': ['and I Lost to a Rabbit', 'So I Hunt Slimes for a Living'],
  'creatures-mid-bosses': ['and the Boss Came With Music', 'but the Boss Would Rather Talk'],
  'creatures-legends': ['and I Accidentally Adopted a Dragon', 'but the Legend Is Sleeping on My Sofa'],
  'looks-hair': ['and My Hair Turned White', 'but the Hair Is Non-Negotiable'],
  'looks-eyes-and-faces': ['and I Cannot Stop Smirking', 'but My Face Scares the Villagers'],
  'looks-outfits': ['and I Refuse to Change Clothes', 'in Completely the Wrong Outfit'],
  'looks-accessories-and-marks': ['and There Is a Mark on My Hand', 'but the Earrings Were Load-Bearing'],
  'looks-body-types-and-silhouettes': ['and Everybody Is Too Handsome', 'but I Look Twelve'],
  'places-towns-and-cities': ['So I Never Left the Starter Town', 'and I Built a Better Capital'],
  'places-wilderness': ['So I Live in the Cursed Forest Now', 'and Nobody Returns From My Garden'],
  'places-castles-and-grand-houses': ['So I Bought the Haunted Mansion', 'and the Castle Was Cheap'],
  'places-schools': ['but There Is Still Homework', 'So I Enrolled at the Magic Academy'],
  'places-shops-inns-and-eateries': ['So I Opened a Shop', 'and My Pub Serves Two Worlds'],
  'places-out-of-this-world': ['and I Own a Pocket Dimension', 'but the Rent Is Better Here'],
  'beats-rejected': ['and They Threw Me Out', 'So I Was Banished on Day One'],
  'beats-turning-the-tables': ['and It Is Too Late to Say Sorry', 'So Regret It at Your Leisure'],
  'beats-building-a-life': ['So I Will Start With a Small House', 'and I Founded a Village by Accident'],
  'beats-trials': ['and It Keeps Getting Worse', 'but I Have Died Here Before'],
  'beats-truths': ['but the Legend Was a Lie', 'and I Should Not Have Read the Wall'],
  'beats-romance-in-motion': ['and I Proposed by Accident', 'but We Have Only Held Hands'],
  'events-festivals-and-holidays': ['So I Invented a Festival', 'and It Is Festival Season Again'],
  'events-bath-beach-and-downtime': ['but First, a Hot Spring', 'and We Went to the Beach Instead'],
  'events-society-occasions': ['and I Was Challenged at the Ball', 'but I Only Came for the Cake'],
  'events-battles': ['So I Fought the Whole Army', 'and I Am Sorry About the Mountain'],
  'events-encounters': ['and I Met Somebody From Home', 'So Who Is That at the Next Table'],
  'villainess-starting-positions': ['and the Villainess Has Had Enough', 'So I Am Scheduled for Execution'],
  'villainess-dukes-and-other-leading-men': ['but the Cold Duke Is Warming Up', 'So Please Stop Proposing, Your Grace'],
  'villainess-heroines-and-rivals': ['and the Heroine Likes Me Best', 'but the Saint Is Up to Something'],
  'villainess-plot-machinery': ['So I Will Dodge Every Doom Flag', 'and I Signed a Contract Marriage'],
  'villainess-children-and-family': ['and My Family Is Too Affectionate', 'So I Won Over My Terrifying Father'],
  'making-food-that-changes-everything': ['So I Conquered It With Mayonnaise', 'and the Emperor Wants Seconds'],
  'making-inventions-from-home': ['So I Invented Soap', 'and I Hold the Patent on Chess'],
  'making-running-a-territory': ['So I Fixed the Tax System', 'and My Tiny Village Is a Superpower'],
  'making-the-slow-life': ['So I Am Retiring at Seventeen', 'and All I Want Is a Nap'],
  'making-trade-and-money': ['So I Cornered the Pepper Market', 'and I Am Rich in Two Worlds'],
  'world-how-society-is-set-up': ['but the Laws Here Are Absurd', 'and Duels Are Legally Binding'],
  'world-magic-and-nature': ['but Physics Is Optional', 'and the Mana Gives Me Hay Fever'],
  'world-history-and-lore': ['and I Can Read the Forbidden Text', 'but History Is Wrong'],
  'world-why-it-feels-like-japan': ['and Everyone Here Bows', 'So I Introduced the Kotatsu'],
  'world-rules-of-being-an-outsider': ['and I Must Not Tell Anyone', 'but the Contract Had Small Print'],
  'meta-titles-and-covers': ['and This Is the Whole Plot', 'but the Cover Is Misleading'],
  'meta-narration-and-structure': ['and I Will Explain the Currency', 'So Here Is a Chapter About Lunch'],
  'meta-lines-you-have-heard-before': ['Did I Do Something Again?', 'So Who Are You? Just Passing Through'],
  'meta-running-gags': ['and Nobody Can Say My Name', 'but the Statue Keeps Getting Bigger'],
  'meta-subversions': ['and the Locals Are Sick of Heroes', 'but I Would Like to Go Home'],
  'meta-anime-staples': ['and the Second Season Never Came', 'So Here Is the Beach Episode'],
  'endings-the-way-back': ['and I Commute', 'So I Finally Went Home'],
  'endings-final-battles': ['and the Final Boss Wants a Job', 'So I Talked the Demon Lord Down'],
  'endings-after-the-story': ['and We Lived, Mostly', 'So This Is the Epilogue'],
};

export const TITLE_SUBS = new Set([...Object.keys(OPEN), ...Object.keys(HERO), ...Object.keys(TAIL)]);

const SMALL = new Set(['a', 'an', 'the', 'of', 'in', 'on', 'at', 'to', 'by', 'who', 'and', 'or', 'with', 'from', 'for']);
const caps = (s) => s.split(' ').map((w, i) => (i && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ');

function noun(t) {
  const name = caps(t.name);
  if (/^The /.test(name)) return name.replace(/^The/, 'the');
  if (/^(Seventh|Eighth|Third|Final|Demon Lord's|Count's|Tyrant's|Twin of)/.test(name)) return `the ${name}`;
  return `${/^[AEIO]/.test(name) ? 'an' : 'a'} ${name}`;
}

const at = (list, n) => list[((n % list.length) + list.length) % list.length];

// The three parts of a title and how many choices each has.
export function titleParts(lines, byId) {
  const t = lines.map((id) => byId.get(id));
  const hero = t[1];
  const useNoun = NOUN_SUBS.has(hero.sub) && !NOT_NOUNS.has(hero.id);
  const past = hero.sub === 'heroes-who-you-were-on-earth';
  const heroes = useNoun
    ? past ? [`the Second Life of ${noun(hero)}`, `Even Though I Am ${noun(hero)}`] : [`Now I Am ${noun(hero)}`, `Reborn as ${noun(hero)}`]
    : HERO[hero.sub];
  return [OPEN[t[0].sub], heroes, [...TAIL[t[4].sub], ...TAIL[t[3].sub], ...TAIL[t[2].sub]]];
}

export function makeTitle(parts, turn, on = [true, true, true]) {
  const bits = parts.map((p, i) => (on[i] ? at(p, turn[i]) : '')).filter(Boolean);
  if (!bits.length) return '';
  let s = bits[0];
  bits.slice(1).forEach((b, i) => {
    // "A, B, and C" reads better than "A and B and C".
    const middle = i + 2 < bits.length;
    s += /^(With|in) /.test(b) ? ` ${b}` : `, ${middle ? b.replace(/^and /, '') : b}`;
  });
  return s[0].toUpperCase() + s.slice(1) + (/[?!]$/.test(s) ? '' : '!');
}
