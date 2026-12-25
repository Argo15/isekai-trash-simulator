// Who's who: looks for named roles, and small random variations so no two towns look the same.
(() => {
  const L = {};
  const who = (id, hair, hairColor, outfit, o = {}) => (L[id] = { hair, hairColor, skin: 'fair', eyes: 0x506080, outfit, ...o });
  who(
    'king',
    'slick',
    [0x90604a, 0xc8c8d0, 0x5c4034],
    { top: 0xb02838, bottom: 0x702030, shape: 'robe', cape: 0xa02030, fur: 0xf4ecdc, wide: 1 },
    { hat: 'crown', beard: 0x90604a, weapon: 'staff', weaponColor: 0xf0c040 },
  );
  who(
    'queen',
    'bun',
    [0xe8c870, 0x5c3428, 0xd8d8e8],
    { top: 0x5c3890, bottom: 0x6c48a0, shape: 'gown', trim: 0xf0d060, fur: 0xf4ecf4 },
    { hat: 'crown', eyes: 0x6050a0 },
  );
  who(
    'princess',
    'wavy',
    [0xf0d060, 0xf0a0b0],
    { top: 0xf0b0c8, bottom: 0xf8c8d8, shape: 'gown', trim: 0xffffff },
    { hat: 'tiara', blush: 1 },
  );
  who(
    'prince',
    'neat',
    [0xf0d060, 0xd8b050],
    { top: 0xf0f0f8, bottom: 0xd8d8e8, trim: 0xe8c050, cape: 0x3050a0, pauldron: 0xe8c050, buttons: 1 },
    { eyes: 0x4080d0, weapon: 'sword' },
  );
  who(
    'saint',
    'long',
    [0xf0a8c0, 0xf0e0b0],
    { top: 0xffffff, bottom: 0xffffff, shape: 'robe', trim: 0xf0c050, gem: 0xf080a0 },
    { eyes: 0xd06090, blush: 1, weapon: 'staff', flower: 0xffffff },
  );
  who(
    'knight',
    'short',
    0x604030,
    { top: 0x9aa8c4, bottom: 0x7884a0, plate: 1, pauldron: 0xb4c0d8, cape: 0x3050a0, boots: 0x6a7690 },
    { hat: 'helm', plume: 0xd03040, weapon: 'sword' },
  );
  who(
    'guard',
    'short',
    0x604030,
    { top: 0x5870a0, bottom: 0x4c4c60, plate: 1, trim: 0xd0d8e8 },
    { hat: 'helm', hatColor: 0x8c94a8, weapon: 'spear' },
  );
  who(
    'soldier',
    'short',
    0x403030,
    { top: 0x8c2c34, bottom: 0x3c3440, plate: 1, pauldron: 0x5c5c70 },
    { hat: 'helm', hatColor: 0x6c6c80, weapon: 'spear' },
  );
  who(
    'bishop',
    'slick',
    0xd0d0d8,
    { top: 0xf4f0e8, bottom: 0xf4f0e8, shape: 'robe', trim: 0xe0b040, gem: 0xe0b040 },
    { hat: 'mitre', beard: 0xd0d0d8, weapon: 'staff', weaponColor: 0xffe080 },
  );
  who('maid', 'bob', [0x303858, 0x7c4c34], { top: 0x28283c, bottom: 0x28283c, shape: 'robe', apron: 1, trim: 0xf0f0f0 }, { hat: 'maid' });
  who(
    'guildgirl',
    'pony',
    [0xb86040, 0x4c3428, 0xe8c070],
    { top: 0x3c7c6c, bottom: 0x2c4c50, shape: 'skirt', trim: 0xf0e0b0, collar: 0xffffff, tie: 0xc84050, stockings: 1 },
    { eyes: 0x50a070, glasses: 0 },
  );
  who(
    'smith',
    'bald',
    0x3c2c28,
    { top: 0x7a5434, bottom: 0x4c4440, bare: 1, wide: 1, trim: 0xb08040 },
    { beard: 0x5c3c30, skin: 'tan', weapon: 'hammer' },
  );
  who('granny', 'bun', 0xd8d4e0, { top: 0x7c5c8c, bottom: 0x5c4c70, shape: 'robe', trim: 0xe0d0c0 }, { s: 0.86, closedEyes: 1 });
  who(
    'elder',
    'slick',
    0xd8d8e0,
    { top: 0x6c5c4c, bottom: 0x5c5048, shape: 'robe', trim: 0xc0b090 },
    { beard: 0xe0e0e8, s: 0.94, weapon: 'staff', weaponColor: 0xb09060 },
  );
  who(
    'merchant',
    'short',
    [0x4c3428, 0x8c6040],
    { top: 0xc88838, bottom: 0x6c4c30, wide: 1, trim: 0xf0e0b0, coat: 0x9c5c30 },
    { hat: 'cap', hatColor: 0x7c3c40, beard: 0x4c3428 },
  );
  who('innkeeper', 'short', [0x6c4430, 0x9c9ca8], { top: 0xf0e8d8, bottom: 0x5c4434, apron: 1, wide: 1 }, { beard: 0x6c4430 });
  who('villager', 'short', [0x6c4c34, 0x3c3030, 0xa87848], { top: [0x7c9c5c, 0xa87c50, 0x6c84a8], bottom: 0x5c4c40, trim: 0xe0d0a8 }, {});
  who(
    'villagerf',
    'side',
    [0xb87848, 0x5c3c30, 0xe0b868],
    { top: [0xd89058, 0x78a0b8, 0xc06878], bottom: [0xe8d8b8, 0x9c7858], shape: 'skirt', trim: 0xf8f0e0, stockings: 1 },
    { blush: 1 },
  );
  who(
    'kid',
    'messy',
    [0x8c5c38, 0x4c3428, 0xd09850],
    { top: 0x60a060, bottom: 0x7c6048, trim: 0xf0e0a0 },
    { s: 0.72, hat: 'helm', hatColor: 0x9ca4b4, eyes: 0x406040 },
  );
  L.kid.hat = undefined;
  who(
    'noble',
    'neat',
    [0x7c5038, 0xe0c070, 0x3c3444],
    { top: 0x4c5c98, bottom: 0x34406c, coat: 0x5c6cb0, trim: 0xf0d070, collar: 0xffffff },
    {},
  );
  who(
    'noblef',
    'bun',
    [0xc87850, 0xe8d090, 0x503848],
    { top: 0x984868, bottom: 0xa85878, shape: 'gown', trim: 0xf8e0e8, gem: 0xffe070 },
    { eyes: 0x805070 },
  );
  who(
    'drill',
    'drill',
    [0xf0d060],
    { top: 0x3058b0, bottom: 0x4070d0, shape: 'gown', trim: 0xffffff, gem: 0xffe060 },
    { ribbon: 0xd03050, eyes: 0x4070d0, weapon: 'spear' },
  );
  who(
    'rival',
    'spiky',
    [0xe8b838, 0xc87038],
    { top: 0x3868c0, bottom: 0xe8e8f0, plate: 1, cape: 0xc82838, trim: 0xf0d060, pauldron: 0xf0d060 },
    { eyes: 0x3070d0, weapon: 'great', hat: 'band', trim: 0xf0d060 },
  );
  who(
    'goddess',
    'long',
    0xd8c8f8,
    { top: 0xffffff, bottom: 0xffffff, shape: 'gown', trim: 0xe8c860, gem: 0xa080ff },
    { hat: 'halo', eyes: 0x8060d0, glasses: 1 },
  );
  who(
    'goddess2',
    'long',
    0x70b8f0,
    { top: 0xf4f8ff, bottom: 0x4878d0, shape: 'skirt', trim: 0xf0d060, stockings: 1 },
    { hat: 'halo', eyes: 0x4090e0, blush: 1 },
  );
  who(
    'goddessboss',
    'long',
    0xf4f0ff,
    { top: 0xffffff, bottom: 0xf8f0e0, shape: 'gown', trim: 0xf0c850, gem: 0xff5080 },
    { hat: 'halo', eyes: 0xe04070, wings: 'angel', weapon: 'staff', weaponColor: 0xffe080 },
  );
  who(
    'oldgod',
    'slick',
    0xf0f0f4,
    { top: 0xe8e4f0, bottom: 0xd8d4e4, shape: 'robe', trim: 0xa8a0c8, belt: 0x8080b0 },
    { beard: 0xf4f4f8, closedEyes: 1 },
  );
  who('clerkgod', 'neat', 0x484858, { top: 0xf0f0f4, bottom: 0x5c5c70, tie: 0x6048a0, collar: 0xffffff }, { hat: 'halo', glasses: 1 });
  who(
    'trickster',
    'slick',
    0xf4f4ff,
    { top: 0xf8f8ff, bottom: 0xf0f0f8, coat: 0xffffff, trim: 0xd0a0ff, tie: 0x202020 },
    { closedEyes: 1 },
  );
  who(
    'demonlord',
    'long',
    [0xf0f0f8, 0x302030],
    { top: 0x2a2030, bottom: 0x201828, coat: 0x3a2848, trim: 0xd0a040, cape: 0x701838, pauldron: 0x5c4868, fur: 0x4c3858 },
    { horns: 'demon', skin: 'violet', eyes: 0xff3050, weapon: 'great', weaponColor: 0xd0a040 },
  );
  who(
    'demonnoble',
    'neat',
    0x382848,
    { top: 0x4c2848, bottom: 0x2c2038, coat: 0x603058, trim: 0xe0b060, collar: 0xffffff },
    { horns: 'ram', hornColor: 0xb8a888, skin: 'violet', eyes: 0xe0a030 },
  );
  who(
    'general',
    'spiky',
    0xe05030,
    { top: 0x5c2028, bottom: 0x2c2028, plate: 1, pauldron: 0xc05030, cape: 0x3c1420, trim: 0xf0a040 },
    { horns: 'oni', hornColor: 0xf0c060, skin: 'red', eyes: 0xffd040, weapon: 'axe' },
  );
  who(
    'general2',
    'long',
    0xa8d8f8,
    { top: 0x283868, bottom: 0x304880, shape: 'gown', trim: 0xc0e8ff, gem: 0x80e0ff },
    {
      horns: 'demon',
      hornColor: 0xc0d8f0,
      skin: 'pale',
      eyes: 0x60d0ff,
      wings: 'bat',
      wingColor: 0x384878,
      weapon: 'staff',
      weaponColor: 0x80e0ff,
    },
  );
  who(
    'minister',
    'slick',
    0x282030,
    { top: 0x403058, bottom: 0x382848, shape: 'robe', trim: 0xc0a050, gem: 0x60d080 },
    { beard: 0x282030, eyes: 0x80a040, closedEyes: 1, weapon: 'staff', weaponColor: 0x60d080 },
  );
  who(
    'lord',
    'slick',
    0xa86838,
    { top: 0x9c4c78, bottom: 0x5c3050, wide: 1, coat: 0xb05c88, trim: 0xf0d060, fur: 0xf4ecdc },
    { beard: 0xa86838, hat: 'cap', hatColor: 0x7c3860, weapon: 'staff', weaponColor: 0xf0d060 },
  );
  who(
    'fallen',
    'long',
    0xc8c8d8,
    { top: 0x4c4c60, bottom: 0x3c3c4c, plate: 1, pauldron: 0x70708c, cape: 0x5c2030, trim: 0xa0a0b8 },
    { eyes: 0x90c0f0, scar: 1, weapon: 'great' },
  );
  who(
    'director',
    'neat',
    0x382c28,
    { top: 0x303848, bottom: 0x282c38, coat: 0x303848, tie: 0x40a0f0, collar: 0xffffff, trim: 0xd0d8e8 },
    { glasses: 1, eyes: 0x4080b0, weapon: 'gun' },
  );
  who(
    'marshal',
    'slick',
    0xb8b8c4,
    { top: 0x8c2430, bottom: 0x282430, coat: 0x9c2c38, trim: 0xf0c860, pauldron: 0xf0c860, cape: 0x3c1820 },
    { beard: 0xb8b8c4, eyes: 0x505868, weapon: 'spear' },
  );
  who(
    'gamemaster',
    'hime',
    0x60f0f0,
    { top: 0x202848, bottom: 0x283058, shape: 'robe', trim: 0x40e0ff, gem: 0x40e0ff, cape: 0x182040 },
    { eyes: 0x40ffff, skin: 'pale', mask: 0x303858, weapon: 'staff', weaponColor: 0x40e0ff },
  );
  who(
    'maniac',
    'bob',
    0x3c5c48,
    { top: 0x202028, bottom: 0x202028, shape: 'robe', trim: 0x9c7c40, gem: 0x9040c0 },
    { skin: 'pale', eyes: 0xf04060, weapon: 'book', weaponColor: 0x402050 },
  );
  who(
    'spirit',
    'long',
    0xa8f0c0,
    { top: 0xd8f8e0, bottom: 0x98e0b0, shape: 'gown', trim: 0xffffff },
    { ears: 'elf', eyes: 0x40c080, skin: 'pale', flower: 0xffffff, wings: 'angel' },
  );
  who(
    'student',
    'bob',
    [0x302830, 0x6c4434],
    { top: 0x384068, bottom: 0x303858, shape: 'skirt', trim: 0xf0f0f0, collar: 0xffffff, tie: 0xd04050, stockings: 1 },
    {},
  );
  who('clerk', 'neat', 0x7c6450, { top: 0x5c7060, bottom: 0x4c4c50, trim: 0xd8d0b0, collar: 0xf0f0e8 }, { glasses: 1, weapon: 'book' });
  who(
    'goblin',
    'bald',
    0x506030,
    { top: 0x7c5434, bottom: 0x5c4030, bare: 1, trim: 0xc0a060 },
    { skin: 'green', ears: 'elf', eyes: 0xf0c030, s: 0.76, weapon: 'dagger' },
  );
  who(
    'kobold',
    'short',
    0xa87850,
    { top: 0x8c5c3c, bottom: 0x5c4434, bare: 1 },
    { skin: 'tan', ears: 'wolf', tail: 'wolf', s: 0.8, weapon: 'dagger', eyes: 0xf0d040 },
  );
  who(
    'skeleton',
    'bald',
    0xeee6cc,
    { top: 0x6c6878, bottom: 0xd8d0b8, trim: 0x9c9488, bare: 1, belt: 0x4c3828 },
    { skin: 'bone', face: 'skull', eyes: 0xff5030, weapon: 'sword' },
  );
  who('bandit', 'messy', 0x4c3830, { top: 0x6c5440, bottom: 0x4c4038, coat: 0x5c4838, trim: 0xb09060 }, { mask: 0x8c3030, weapon: 'axe' });
  who(
    'banditchief',
    'spiky',
    0x8c4030,
    { top: 0x7c8498, bottom: 0x4c4048, plate: 1, pauldron: 0x8c3030, cape: 0x5c3028, trim: 0xb09060 },
    { beard: 0x8c4030, scar: 1, weapon: 'great' },
  );
  who(
    'lizard',
    'bald',
    0x508060,
    { top: 0x7c6448, bottom: 0x6c5440, bare: 1, trim: 0xd0b060 },
    { skin: 'green', tail: 'dragon', hornColor: 0x60a070, horns: 'dragon', eyes: 0xf0e040, weapon: 'spear' },
  );
  who(
    'imp',
    'spiky',
    0x702840,
    { top: 0x4c2038, bottom: 0x381830, bare: 1, trim: 0xe08040 },
    { skin: 'red', horns: 'demon', wings: 'bat', s: 0.82, eyes: 0xffe040, weapon: 'spear' },
  );
  who(
    'cultist',
    'bald',
    0x302030,
    { top: 0x4c2850, bottom: 0x40203c, shape: 'robe', trim: 0xb04060 },
    { hat: 'hood', hatColor: 0x4c2850, mask: 0x201020, weapon: 'dagger' },
  );
  who(
    'holyknight',
    'short',
    0x604030,
    { top: 0xe8e4e0, bottom: 0xb8b4c0, plate: 1, pauldron: 0xf0c850, cape: 0xf0f0f0, boots: 0xc8a850 },
    { hat: 'helm', hatColor: 0xe8e4e0, plume: 0xf0c850, weapon: 'great' },
  );
  who(
    'angel',
    'neat',
    0xf0e0b0,
    { top: 0xf4f4fc, bottom: 0xe0e0f0, shape: 'robe', trim: 0xf0c850, tie: 0x6048a0 },
    { hat: 'halo', wings: 'angel', glasses: 1, weapon: 'spear' },
  );
  who(
    'dullahan',
    'short',
    0x202028,
    { top: 0x40384c, bottom: 0x302c3c, plate: 1, pauldron: 0x5c506c, cape: 0x381c30, trim: 0xa03040 },
    { hat: 'helm', hatColor: 0x40384c, eyes: 0xff3040, plume: 0x6030a0, weapon: 'great', weaponColor: 0x6030a0 },
  );
  who(
    'lich',
    'bald',
    0xeee6cc,
    { top: 0x38305c, bottom: 0x302850, shape: 'robe', trim: 0xc0a050, gem: 0x60ffa0, cape: 0x281c40 },
    { skin: 'bone', face: 'skull', eyes: 0x60ffa0, hat: 'crown', weapon: 'staff', weaponColor: 0x60ffa0 },
  );
  who(
    'ghostf',
    'hime',
    0xc8d8f0,
    { top: 0xc8d8f0, bottom: 0xb0c4e8, shape: 'gown', trim: 0xe8f0ff },
    { skin: 'blue', eyes: 0x6080c0, glasses: 1, weapon: 'book' },
  );
  who(
    'catf',
    'bob',
    [0x302830, 0xe8a050],
    { top: 0xc86878, bottom: 0x6c4c5c, shape: 'skirt', trim: 0xf8e8d0 },
    { ears: 'cat', tail: 'cat', eyes: 0xe0b030 },
  );
  who(
    'wolfm',
    'messy',
    [0x8c8c9c, 0x6c5444],
    { top: 0x5c6c8c, bottom: 0x4c4444, trim: 0xc0c0d0, bare: 1 },
    { ears: 'wolf', tail: 'wolf', eyes: 0xd0a030 },
  );
  who(
    'rabbitf',
    'short',
    0xf0e8f0,
    { top: 0x708c60, bottom: 0x5c4c40, trim: 0xd0c090, bare: 1 },
    { ears: 'rabbit', eyes: 0xd04060, weapon: 'axe' },
  );
  who('elff', 'long', 0xe8dca0, { top: 0x4c8c70, bottom: 0x3c6c58, shape: 'robe', trim: 0xf0e8c0 }, { ears: 'elf', eyes: 0x50a080 });
  who(
    'onim',
    'spiky',
    0x302028,
    { top: 0x503868, bottom: 0x403058, wide: 1, bare: 1, trim: 0xe0b050 },
    { horns: 'oni', hornColor: 0xf0e0b0, skin: 'red', eyes: 0xf0c040, weapon: 'hammer' },
  );

  // One particular person: arrays in a look are choices, settled by the seed.
  G.look = (id, seed = 0) => {
    const base = L[id];
    if (!base) return null;
    const R = G.rng(G.hash(id + seed)),
      out = { ...base, outfit: { ...base.outfit } };
    if (Array.isArray(out.hairColor)) out.hairColor = R.pick(out.hairColor);
    for (const k in out.outfit) if (Array.isArray(out.outfit[k])) out.outfit[k] = R.pick(out.outfit[k]);
    return out;
  };
  G.LOOKS = L;
  const HEROHAIR = ['short', 'spiky', 'neat', 'messy', 'bob', 'long', 'hime', 'wavy', 'twin', 'pony', 'side', 'eye'],
    HEROCOL = [0x2a2430, 0x4a3028, 0x8c5030, 0xe0b860, 0xe8e8f4, 0xc04040, 0x4868b0, 0xe890a8, 0x7858a8, 0x509060],
    EYES = [0x5080c0, 0x8050a0, 0x50a060, 0xc05040, 0xc09030, 0x404858];
  G.heroLook = (life, pick) => {
    // pick: { hair, color, eyes, skin }
    const f = G.D.LIFE[life] || {},
      o = {
        hair: HEROHAIR[pick.hair % HEROHAIR.length],
        hairColor: HEROCOL[pick.color % HEROCOL.length],
        eyes: EYES[pick.eyes % EYES.length],
        skin: ['fair', 'tan', 'dark', 'pale'][pick.skin % 4],
        outfit: { ...(f.outfit || { top: 0x2c3450, bottom: 0x24283c, trim: 0xe8c060, buttons: 1, belt: false }) },
        weapon: f.weapon || 'sword',
      };
    if (f.glasses) o.glasses = 1;
    if (f.mask) o.mask = f.mask;
    if (f.beard && o.hair !== 'twin') o.beard = o.hairColor;
    return o;
  };
  // Season by season the hero starts to look the part.
  G.dressHero = (look, season) => {
    if (season >= 2) look = { ...look, outfit: { ...look.outfit, cape: 0xa82838, pauldron: 0xb4c0d8 } };
    if (season >= 3) look = { ...look, outfit: { ...look.outfit, cape: 0x283048, trim: 0xf0c850, pauldron: 0xf0c850, fur: 0xe8e0d8 } };
    return look;
  };
  G.crewLook = (id, seed) => {
    const c = G.D.CREW[id];
    if (!c.look) return null;
    const R = G.rng(G.hash(id + seed)),
      i = Array.isArray(c.look.hairColor) ? R.int(0, c.look.hairColor.length - 1) : 0;
    const l = { skin: 'fair', ...c.look, weapon: c.weapon, outfit: { ...c.look.outfit } };
    if (Array.isArray(l.hairColor)) l.hairColor = l.hairColor[i];
    if (Array.isArray(l.beard)) l.beard = l.beard[i];
    return l;
  };
  // Monster art: '@name' uses a person's look, anything else a drawn creature.
  G.spriteOf = (sprite, o = {}, seed = 0) => {
    if (sprite[0] === '@') {
      const id = { fatlord: 'lord' }[sprite.slice(1)] || sprite.slice(1);
      if (id === 'copy') return { look: o.copy };
      return { look: G.look(id, seed), s: G.LOOKS[id].s };
    }
    return { px: G.MONSTER[sprite](o.cc) };
  };
})();
