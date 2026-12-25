// The fighting rules, with no drawing in them, so they can also be run thousands of times from the command line.
(() => {
  const { clamp } = G,
    D = G.D;
  const STATS = ['hp', 'mp', 'atk', 'mag', 'def', 'spd'];
  const BASE = { hp: 62, mp: 24, atk: 12, mag: 12, def: 10, spd: 10 },
    GROW = { hp: 15, mp: 3.2, atk: 2.7, mag: 2.7, def: 2.2, spd: 1.1 };
  const mult = (n) => (n >= 0 ? 1 + n * 0.17 : 1 / (1 - n * 0.17)); // one step of a buff

  // Full stats of a party member, with gear, bond, food and permanent bonuses.
  G.statsOf = (c, food = {}) => {
    const s = {},
      bond = 1 + (c.bond || 0) * 0.05;
    for (const k of STATS) s[k] = Math.round((BASE[k] + GROW[k] * (c.lv - 1)) * c.mods[k] * bond + (c.plus?.[k] || 0));
    for (const g of Object.values(c.gear || {})) if (g) for (const k in g.st) s[k] += g.st[k];
    for (const k of STATS) if (food[k]) s[k] = Math.round(s[k] * (1 + food[k]));
    return s;
  };
  G.perks = (c) => {
    const p = { ...(c.pas || {}) };
    for (const g of Object.values(c.gear || {})) if (g?.perk) p[g.perk[0]] = (p[g.perk[0]] || 0) + g.perk[1];
    return p;
  };
  G.xpFor = (lv) => Math.round(26 + lv * lv * 7 + lv * 16);
  G.skillsOf = (c) => {
    if (c.id === 'hero') return [...c.skills];
    const sk = D.CREW[c.id].skills,
      out = [sk[0]];
    if (c.lv >= 3) out.push(sk[1]);
    if (c.lv >= 6) out.push(sk[2]);
    if ((c.bond || 0) >= 2) out.push(sk[3]);
    return out;
  };

  class Battle {
    // o: { party, foes:[{id|boss}], lv, items, gold, food, view, rng, savvy(id), weaken, harden, tries }
    constructor(o) {
      Object.assign(
        this,
        { items: {}, gold: 0, food: {}, rng: G.dice, weaken: 0, harden: 0, stats: { breaks: 0, kos: 0, turns: 0, hyped: 0, weak: 0 } },
        o,
      );
      this.view = o.view || {};
      this.round = 0;
      this.flagUsed = false;
      this.log = [];
      this.dead = [];
      this.party = o.party.map((c, i) => {
        const st = G.statsOf(c, this.food),
          pk = G.perks(c),
          hp = clamp(Math.round((c.hp ?? 1) * st.hp), 1, st.hp);
        return {
          side: 0,
          i,
          c,
          name: c.name,
          st,
          pk,
          hp,
          max: st.hp,
          mp: Math.round((c.mp ?? 1) * st.mp),
          maxMp: st.mp,
          hype: 1 + (pk.hype || 0) + (this.food.hype || 0),
          buff: {},
          skills: G.skillsOf(c),
          el: c.el,
          guard: false,
          poison: 0,
          taunt: 0,
          reflect: 0,
          down: hp <= 0,
          stun: 0,
          guts: pk.guts ? 1 : 0,
          again: pk.again ? 1 : 0,
        };
      });
      this.foes = o.foes.map((f, i) => this.foe(f, i));
      const n = {};
      for (const f of this.foes) if (!f.boss) n[f.name] = (n[f.name] || 0) + 1;
      const k = {};
      for (const f of this.foes)
        if (n[f.name] > 1) {
          k[f.name] = (k[f.name] || 0) + 1;
          f.name += ' ' + 'ABCD'[k[f.name] - 1];
        }
    }
    foe(f, i) {
      // fewer friends means gentler enemies, and every rewind makes the next try a little easier
      const lv = this.lv,
        crowd = [0.7, 0.7, 0.86, 1, 1.12][this.party.length] || 1,
        ease = 0.88 ** (this.tries || 0),
        sight = this.party.some((p) => p.pk.sight);
      if (f.boss) {
        const b = D.BOSS[f.boss],
          adj = (1 - 0.07 * this.weaken) * (1 + 0.1 * this.harden) * crowd * ease,
          hit = Math.sqrt(crowd) * ease,
          hp = Math.round((230 + lv * 215 + lv * lv * 8) * b.hp * adj),
          known = sight || this.savvy?.(b.tell || b.trope);
        const v = {
          side: 1,
          i,
          boss: f.boss,
          def: b,
          name: f.name || b.name,
          hp,
          max: hp,
          st: {
            atk: (7 + lv * 7.0) * b.atk * hit,
            mag: (7 + lv * 7.0) * b.atk * hit,
            def: (9 + lv * 2.1) * b.def,
            spd: (9 + lv * 1.1) * b.spd,
          },
          weak: b.weak,
          seen: new Set(known ? b.weak : []),
          shield: Math.max(2, b.shield - Math.min(2, this.weaken)),
          maxShield: b.shield,
          moves: b.moves,
          buff: {},
          poison: 0,
          stun: 0,
          stage: 0,
          charge: 0,
          timer: 2,
          xp: Math.round((38 + lv * 26) * 1.5),
          gold: 40 + Math.round(lv * 12),
          savvy: known,
        };
        return v;
      }
      const [name, sprite, trope, weak, shield, mhp, matk, mdef, mspd, moves, opt = {}] = D.FOE[f.id],
        hit = Math.sqrt(crowd) * ease,
        hp = Math.round((34 + lv * 30 + lv * lv * 1.3) * mhp * crowd * ease),
        known = sight || (trope && this.savvy?.(trope));
      return {
        side: 1,
        i,
        id: f.id,
        name,
        sprite,
        trope,
        opt,
        hp,
        max: hp,
        st: { atk: (6 + lv * 6.6) * matk * hit, mag: (6 + lv * 6.6) * matk * hit, def: (7 + lv * 1.9) * mdef, spd: (9 + lv * 1.05) * mspd },
        weak,
        seen: new Set(known ? weak : []),
        shield,
        maxShield: shield,
        moves,
        buff: {},
        poison: 0,
        stun: 0,
        stage: 0,
        charge: 0,
        xp: Math.round((10 + lv * 7.5) * mhp ** 0.5),
        gold: Math.round((4 + lv * 1.7) * (opt.gold || 1)),
      };
    }
    alive(side) {
      return (side ? this.foes : this.party).filter((u) => u.hp > 0 && !u.down);
    }
    stat(u, k) {
      return u.st[k] * mult(u.buff[k] ? u.buff[k].n : 0);
    }
    say(t, u) {
      this.log.push(t);
      return this.view.say?.(t, u);
    }
    order() {
      return [...this.alive(0), ...this.alive(1)]
        .map((u) => ({ u, v: this.stat(u, 'spd') * this.rng.range(0.85, 1.15) }))
        .sort((a, b) => b.v - a.v)
        .map((x) => x.u);
    }
    addBuff(u, k, n) {
      const b = u.buff[k] || { n: 0, t: 0 };
      b.n = clamp(b.n + n, -3, 3);
      b.t = 4;
      u.buff[k] = b;
      if (!b.n) delete u.buff[k];
    }

    async run() {
      await this.view.start?.(this);
      while (true) {
        this.round++;
        const q = this.order();
        this.queue = q;
        await this.view.round?.(this, q);
        for (let i = 0; i < q.length; i++) {
          const u = q[i];
          if (u.hp <= 0 || u.down) continue;
          if (!this.alive(0).length || !this.alive(1).length) break;
          this.now = u;
          this.queue = q.slice(i);
          this.view.order?.(this);
          if (u.side) await this.foeTurn(u);
          else {
            const r = await this.heroTurn(u);
            if (r === 'flee') return this.finish('fled');
          }
          this.stats.turns++;
          await this.upkeep(u);
          if (await this.checkEnd()) return this.finish(this.alive(0).length ? 'win' : 'lose');
        }
        if (await this.checkEnd()) return this.finish(this.alive(0).length ? 'win' : 'lose');
        for (const f of this.foes)
          if (f.broken && --f.broken === 0) {
            f.shield = f.maxShield;
            f.stun = 0;
            this.view.recover?.(f);
          }
      }
    }
    async checkEnd() {
      if (!this.alive(0).length) return true;
      if (!this.alive(1).length) {
        const b = this.foes.find((f) => f.boss);
        if (b && b.def.second && b.stage < 2) {
          await this.secondForm(b);
          return false;
        }
        return true;
      }
      return false;
    }
    async secondForm(b) {
      b.stage = 2;
      b.hp = Math.round(b.max * 0.3);
      b.shield = b.maxShield = b.maxShield + 1;
      b.broken = 0;
      b.stun = 0;
      b.poison = 0;
      b.buff = {};
      this.addBuff(b, 'atk', 1);
      this.addBuff(b, 'spd', 1);
      this.second = true;
      await this.view.second?.(b);
    }
    async upkeep(u) {
      if (u.hp <= 0) return;
      if (u.poison) {
        u.poison--;
        const d = Math.max(1, Math.round(u.max * (u.boss ? 0.018 : 0.06)));
        await this.hurt(u, d, { kind: 'poison' });
      }
      if (u.hp > 0 && u.pk?.regen) this.heal(u, Math.round((u.max * u.pk.regen) / 100), true);
      if (u.pk?.mpregen) u.mp = Math.min(u.maxMp, u.mp + u.pk.mpregen);
      for (const k in u.buff) if (--u.buff[k].t <= 0) delete u.buff[k];
      if (u.taunt) u.taunt--;
      if (u.reflect) u.reflect--;
      if (u.flag) u.flag--;
      this.view.refresh?.(this);
    }

    async heroTurn(u) {
      if (u.stun) {
        u.stun--;
        await this.view.note?.(u, u.lying ? 'Lying down' : 'Dazed');
        if (!u.stun) u.lying = false;
        return;
      }
      u.guard = false;
      if (this.round > 1) u.hype = Math.min(5, u.hype + 1);
      this.view.refresh?.(this);
      while (true) {
        const a = this.auto?.() ? this.think(u) : await this.view.choose(u, this);
        const r = await this.act(u, a);
        if (r === 'again') continue;
        return r;
      }
    }
    // a: { type: attack|skill|guard|item|flag|flee, id, target, boost }
    async act(u, a) {
      const boost = clamp(a.boost || 0, 0, Math.min(3, u.hype));
      if (a.type === 'flee') {
        if (this.foes.some((f) => f.boss)) return 'again';
        if (this.rng.chance(0.7)) return 'flee';
        await this.say('They would not let you leave!');
        return;
      }
      if (a.type === 'guard') {
        u.guard = true;
        u.hype = Math.min(5, u.hype + 1);
        u.mp = Math.min(u.maxMp, u.mp + Math.round(u.maxMp * 0.12) + 2);
        this.stats.guards = (this.stats.guards || 0) + 1;
        await this.view.guard?.(u);
        return;
      }
      if (a.type === 'flag') {
        if (this.flagUsed) return 'again';
        this.flagUsed = true;
        u.hype = Math.min(5, u.hype + 3);
        u.flag = 3;
        this.stats.flagged = 1;
        await this.view.flag?.(u);
        return 'again';
      }
      if (a.type === 'item') return this.useItem(u, a);
      u.hype -= boost;
      if (boost) this.stats.hyped++;
      this.lastBoost = boost;
      if (a.type === 'attack') {
        await this.strike(u, ['', u.el, 1, 'one', 0, {}], a.target, boost, true);
        return;
      }
      const s = D.SKILL[a.id],
        o = s[5],
        cost = this.cost(u, a.id);
      if (o.cost) this.gold -= o.cost;
      u.mp -= cost;
      if (o.once) (u.once = u.once || {})[a.id] = 1;
      await this.view.cast?.(u, s, a.id, boost);
      await this.strike(u, s, a.target, boost, false);
      if (o.collapse && u.hp > 0) {
        u.stun = 2;
        u.lying = true;
        this.view.lie?.(u);
      }
    }
    cost(u, id) {
      return u.pk.free ? 0 : D.SKILL[id][4];
    }
    can(u, id) {
      const s = D.SKILL[id];
      if (s[5].once && u.once?.[id]) return false;
      if (s[5].cost && this.gold < s[5].cost) return false;
      return u.mp >= this.cost(u, id);
    }
    async useItem(u, a) {
      const it = D.ITEM[a.id];
      if (!this.items[a.id]) return 'again';
      if (it.flee) {
        if (this.foes.some((f) => f.boss)) return 'again';
        this.items[a.id]--;
        return 'flee';
      }
      this.items[a.id]--;
      await this.view.item?.(u, a.id, a.target);
      const list = it.all ? this.party.filter((p) => !p.down) : [a.target || u];
      for (const t of list) {
        if (it.revive && t.down) {
          t.down = false;
          t.hp = Math.round(t.max * it.revive);
          this.view.revive?.(t);
        }
        if (it.heal) this.heal(t, Math.round(t.max * it.heal));
        if (it.mp) {
          t.mp = Math.min(t.maxMp, t.mp + it.mp);
          this.view.pop?.(t, '+' + it.mp + ' MP', 'mp');
        }
        if (it.hype) t.hype = Math.min(5, t.hype + it.hype);
      }
      this.view.refresh?.(this);
      if (u.pk.quickItem) return 'again';
    }
    heal(t, n, quiet) {
      if (t.down || t.hp <= 0) return;
      n = Math.min(n, t.max - t.hp);
      t.hp += n;
      if (n > 0 || !quiet) this.view.pop?.(t, '+' + n, 'heal');
      this.view.refresh?.(this);
    }

    async strike(u, s, target, boost, basic) {
      let [name, el, pow, tgt, , o] = s;
      const foesOf = u.side ? 0 : 1,
        R = this.rng;
      if (o.gacha) return this.gacha(u, boost);
      const lift = basic ? 1 : 1 + boost * 0.55,
        hits = (o.hits || 1) + (basic ? boost : 0);
      if (o.wild) pow = R.pick([0.4, 1, 1.4, 2, 2.6, 4.5]);
      const atk = o.m ? this.stat(u, 'mag') : this.stat(u, 'atk');
      const pals = this.alive(u.side),
        power = pow * lift * (u.pk?.weakSkill && !basic ? u.pk.weakSkill : 1);
      if (o.heal || ((tgt === 'party' || tgt === 'self' || tgt === 'ally') && !['one', 'all', 'random'].includes(tgt))) {
        const list = tgt === 'party' ? (u.side ? this.foes.filter((f) => f.hp > 0) : this.party) : tgt === 'ally' ? [target || u] : [u];
        for (const t of list) {
          if (t.down) {
            if (o.revive) {
              t.down = false;
              t.hp = Math.max(1, Math.round(t.max * o.revive));
              this.view.revive?.(t);
            } else continue;
          }
          if (o.heal) this.heal(t, Math.round((this.stat(u, 'mag') * 1.5 + 8) * power * 0.62 * (1 + (u.pk?.heal || 0) / 100)));
          if (o.cure) {
            t.poison = 0;
            for (const k in t.buff) if (t.buff[k].n < 0) delete t.buff[k];
          }
        }
      }
      if (['one', 'all', 'random'].includes(tgt)) {
        for (let h = 0; h < hits; h++) {
          const live = this.alive(foesOf);
          if (!live.length) break;
          let list;
          if (tgt === 'all') list = live;
          else if (tgt === 'random') list = [R.pick(live)];
          else {
            if (!target || target.hp <= 0 || target.down) target = R.pick(live);
            list = [target];
          }
          const dmg = list.map((t) => {
            let e = el;
            if (o.adapt && t.weak) e = [...t.weak].sort((a, b) => (t.seen.has(a) ? -1 : 0) - (t.seen.has(b) ? -1 : 0))[0];
            return [t, this.damage(u, t, power, atk, e, o, basic), e];
          });
          await this.view.swing?.(
            u,
            dmg.map((d) => d[0]),
            dmg[0][2],
            h,
            basic,
            s,
          );
          for (const [t, d, e] of dmg) await this.land(u, t, d, e, o, boost);
        }
      }
      if (o.self) for (const k in o.self) this.addBuff(u, k, o.self[k]);
      if (o.party) for (const t of pals) for (const k in o.party) this.addBuff(t, k, o.party[k]);
      if (o.mana) u.mp = Math.min(u.maxMp, u.mp + o.mana);
      if (o.taunt) u.taunt = o.taunt;
      if (o.reflect) u.reflect = o.reflect + 1;
      if (o.recoil && u.hp > 0) await this.hurt(u, Math.min(u.hp - 1, Math.round(u.max * o.recoil)), { kind: 'recoil' });
      this.view.refresh?.(this);
      void name;
    }
    damage(u, t, pow, atk, el, o, basic) {
      const R = this.rng,
        def = this.stat(t, 'def'),
        weak = t.weak?.includes(el),
        crit = R.chance(0.05 + (o.crit || 0) + (u.pk?.crit || 0) * (u.pk?.crit > 1 ? 0.01 : 1));
      let d = (pow * atk * (u.side ? 1.62 : 1.12) * 34) / (34 + def);
      if (weak) d *= 1.35;
      if (t.broken) d *= 1.75 * (1 + (u.pk?.breaker || 0) / 100);
      if (crit) d *= 1.6;
      if (t.guard) d *= 0.45;
      if (t.flag) d *= 1.6;
      if (u.flag) d *= 1.35;
      return { n: Math.max(1, Math.round(d * R.range(0.92, 1.08))), weak, crit };
    }
    async land(u, t, d, el, o) {
      if (t.hp <= 0) return;
      let n = d.n;
      if (t.side) {
        t.seen.has(el) || (t.tried = t.tried || new Set()).add(el);
        if (d.weak && !t.broken) {
          this.stats.weak++;
          if (!t.seen.has(el)) {
            t.seen.add(el);
          }
          t.shield = Math.max(0, t.shield - 1 - (o.shield || 0));
        } else if (o.shield && !t.broken) t.shield = Math.max(0, t.shield - o.shield);
        if (o.reveal) t.weak.forEach((w) => t.seen.add(w));
        if (o.death && !t.boss && this.rng.chance(o.death)) {
          n = t.hp;
          d.death = true;
        }
      } else if (t.reflect && u.side) {
        const back = Math.round(n * 1.1);
        this.view.reflect?.(t);
        await this.hurt(u, back, {});
        n = Math.round(n * 0.25);
      }
      if (!t.side && t.pk?.thorns) await this.hurt(u, Math.max(1, Math.round((n * t.pk.thorns) / 100)), {});
      await this.hurt(t, n, { ...d, el, by: u });
      if (o.leech && u.hp > 0) this.heal(u, Math.round(n * o.leech * (u.side ? 0.6 : 0.5)));
      if (o.rob) {
        const g = Math.min(this.gold, Math.round(5 + this.lv * 2));
        this.gold -= g;
        if (g) this.view.pop?.(t, '-' + g + ' gold', 'note');
      }
      if (o.gold && t.side) {
        const g = Math.round(6 + this.lv * 2);
        this.gold += g;
        this.view.pop?.(u, '+' + g + ' gold', 'note');
      }
      if (t.hp > 0) {
        if (o.foe) for (const k in o.foe) this.addBuff(t, k, o.foe[k]);
        if (o.poison) t.poison = Math.max(t.poison, o.poison);
        if (o.stagger && this.rng.chance(o.stagger * (t.boss ? 0.45 : 1)) && !t.broken) {
          t.stun = 1;
          this.view.pop?.(t, 'Dazed', 'note');
        }
        if (t.side && t.shield <= 0 && !t.broken) {
          t.broken = 2;
          t.stun = 2;
          this.stats.breaks++;
          const c = t.charge;
          t.charge = 0;
          await this.view.broke?.(t, c);
        }
      } else if (t.side) {
        if (o.steal && !t.boss) await this.stealFrom(u, t);
        if (o.devour) {
          const k = this.rng.pick(['hp', 'atk', 'mag', 'def', 'spd']),
            v = (k === 'hp' ? 6 : 1) + (t.boss ? 2 : 0);
          u.c.plus[k] = (u.c.plus[k] || 0) + v;
          this.view.note?.(u, `Devoured! +${v} ${k}`);
        }
      }
      if (o.steal && t.hp > 0 && !t.boss) await this.stealFrom(u, t);
    }
    async stealFrom(u, t) {
      const id = 'm:' + t.id;
      if (u.skills.includes(id)) return;
      const mv = D.MOVE[t.moves[0]];
      D.SKILL[id] = G.stolen(t.id);
      u.skills.push(id);
      u.c.skills.push(id);
      await this.view.note?.(u, `Stole "${mv[0]}"!`);
    }
    async hurt(t, n, d) {
      if (t.hp <= 0) return;
      const was = t.hp;
      t.hp = Math.max(0, t.hp - n);
      if (!t.hp && !t.side && (t.guts || t.again)) {
        if (t.again) {
          t.again = 0;
          t.hp = Math.round(t.max * 0.4);
          this.addBuff(t, 'atk', 2);
          this.addBuff(t, 'mag', 2);
          this.view.note?.(t, 'Return by Death!');
          this.looped = true;
        } else {
          t.guts = 0;
          t.hp = 1;
          this.view.note?.(t, 'Refused to fall!');
        }
      }
      await this.view.hit?.(t, n, d);
      if (!t.hp) {
        if (t.side) {
          await this.view.die?.(t);
        } else {
          t.down = true;
          t.buff = {};
          t.poison = 0;
          t.hype = Math.min(t.hype, 1);
          this.stats.kos++;
          await this.view.fall?.(t);
        }
      } else if (t.boss && t.stage === 0 && t.hp < t.max * 0.5 && was >= t.max * 0.5) {
        t.stage = 1;
        t.rage = true;
      }
    }
    async gacha(u, boost) {
      const R = this.rng,
        r = R.next() - boost * 0.12,
        mag = this.stat(u, 'mag') * 1.1;
      const pull =
        r < 0.03
          ? ['Legendary', 'a dragon the size of a church', 5.2, 'fire', 1]
          : r < 0.13
            ? ['Epic', 'an extremely rude knight', 3.1, 'blade', 2]
            : r < 0.33
              ? ['Rare', 'a thundercloud with a grudge', 2, 'bolt', 3]
              : r < 0.62
                ? ['Uncommon', 'eleven bees', 1.3, 'pierce', 4]
                : ['Common', 'a frog', 0.55, 'ice', 5];
      await this.view.gacha?.(u, pull);
      const list = this.alive(1);
      await this.view.swing?.(u, list, pull[3], 0, false);
      for (const t of list) await this.land(u, t, this.damage(u, t, pull[2] * 0.72, mag, pull[3], {}, false), pull[3], {});
      if (pull[4] === 5) for (const p of this.alive(0)) this.heal(p, Math.round(p.max * 0.12));
    }

    async foeTurn(u) {
      if (u.stun) {
        u.stun--;
        await this.view.note?.(u, u.broken ? 'Broken' : 'Dazed');
        return;
      }
      if (u.boss) {
        const b = u.def;
        if (u.rage) {
          u.rage = false;
          if (b.half) await this.view.speech?.(u, b.half);
          if (b.adds && this.alive(1).length < 3) {
            const n = b.adds.length;
            for (let i = 0; i < Math.min(n, 3 - this.alive(1).length + 0); i++) {
              const f = this.foe({ id: b.adds[i] }, this.foes.length);
              this.foes.push(f);
              await this.view.join?.(f);
            }
            return;
          }
          this.addBuff(u, 'atk', 1);
        }
        if (u.charge) {
          u.charge = 0;
          u.timer = this.rng.int(3, 4);
          const [nm, el, pw] = b.big;
          await this.view.big?.(u, nm);
          const list = this.alive(0);
          await this.view.swing?.(u, list, el, 0, false);
          for (const t of list) await this.land(u, t, this.damage(u, t, pw, this.stat(u, 'atk'), el, {}, false), el, {});
          return;
        }
        if (--u.timer <= 0) {
          u.charge = 1;
          u.timer = 9;
          await this.view.charge?.(u, b.big[0]);
          return;
        }
      }
      let mv = this.rng.chance(u.boss ? 0.72 : 0.42) ? this.rng.pick(u.moves) : 'hit';
      let s = D.MOVE[mv];
      if (s[3] === 'self' && s[4]?.heal && u.hp > u.max * 0.75) s = D.MOVE.hit;
      if ((s[3] === 'party' || (s[3] === 'self' && s[4]?.self)) && (u.buff.atk || u.buff.def)) s = D.MOVE.hit;
      const live = this.alive(0),
        t =
          live.find((p) => p.taunt && this.rng.chance(0.85)) ||
          this.rng.weighted(live.map((p) => [p, p.guard ? 0.8 : 1 + (p.flag ? 1.5 : 0)]));
      if (s[0]) await this.view.foeCast?.(u, s[0]);
      await this.strike(u, [s[0], s[1], s[2], s[3], 0, s[4] || {}], t, 0, !s[0]);
      if (u.boss && u.stage === 2 && this.rng.chance(0.3) && this.alive(0).length)
        await this.strike(u, ['', 'dark', 0.6, 'one', 0, {}], null, 0, true);
    }

    // What the computer does for you when Auto is on.
    think(u) {
      const R = this.rng,
        foes = this.alive(1),
        boss = foes.find((f) => f.boss),
        low = this.party.filter((p) => !p.down && p.hp < p.max * 0.42),
        downs = this.party.filter((p) => p.down);
      const heals = u.skills.filter((id) => D.SKILL[id] && D.SKILL[id][5].heal && this.can(u, id));
      if (downs.length && this.items.feather) return { type: 'item', id: 'feather', target: downs[0] };
      if (boss?.charge && this.alive(0).length && !(boss.shield <= 2) && R.chance(0.75)) return { type: 'guard' };
      if (low.length) {
        const pt = heals.find((i) => D.SKILL[i][3] === 'party'),
          on = heals.find((i) => D.SKILL[i][3] === 'ally');
        if (low.length > 1 && pt) return { type: 'skill', id: pt, boost: Math.min(1, u.hype) };
        if (on) return { type: 'skill', id: on, target: low[0] };
        if (pt) return { type: 'skill', id: pt };
        if (this.items.potion && low[0].hp < low[0].max * 0.33) return { type: 'item', id: 'potion', target: low[0] };
      }
      const target = [...foes].sort((a, b) => (b.broken ? 1 : 0) - (a.broken ? 1 : 0) || a.hp - b.hp)[0];
      const offence = u.skills.filter((id) => D.SKILL[id] && ['one', 'all', 'random'].includes(D.SKILL[id][3]) && this.can(u, id));
      const value = (id) => {
        const s = D.SKILL[id],
          list = s[3] === 'all' ? foes : [target],
          a = s[5].m ? this.stat(u, 'mag') : this.stat(u, 'atk');
        return (
          list.reduce((n, t) => n + s[2] * (s[5].hits || 1) * a * (t.weak.includes(s[1]) || s[5].adapt ? 1.6 : 1), 0) *
          (s[5].collapse ? 0.5 : 1)
        );
      };
      const best = offence.sort((a, b) => value(b) - value(a))[0],
        basic = this.stat(u, 'atk') * (target.weak.includes(u.el) ? 1.7 : 1),
        boost = target.broken || (!boss && u.hype >= 2) ? Math.min(3, u.hype) : u.hype >= 5 ? 2 : 0;
      if (best && value(best) > basic * 1.15 && (u.mp > u.maxMp * 0.35 || target.broken || boss))
        return { type: 'skill', id: best, target, boost };
      return { type: 'attack', target, boost };
    }
    finish(result) {
      this.result = result;
      const xp = this.foes.reduce((n, f) => n + (f.hp <= 0 ? f.xp : 0), 0),
        gold = this.foes.reduce((n, f) => n + (f.hp <= 0 ? f.gold : 0), 0);
      return { result, xp, gold, stats: this.stats, second: this.second, looped: this.looped, unhurt: !this.stats.kos };
    }
  }
  G.stolen = (foeId) => {
    const f = D.FOE[foeId],
      m = D.MOVE[f[9][0]];
    return [m[0], m[1], Math.max(1.35, m[2] * 1.25), m[3], 6, { ...(m[4] || {}) }, `Stolen from a ${f[0]}.`];
  };
  G.Battle = Battle;
})();
