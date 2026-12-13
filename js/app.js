(() => {
  'use strict';

  const DATA = window.ARENA_DATA;
  const equipById = Object.fromEntries(DATA.equipCards.map(e => [e.id, e]));
  const funcById = Object.fromEntries(DATA.funcCards.map(f => [f.id, f]));
  const skillById = Object.fromEntries(DATA.hyperSkills.map(s => [s.id, s]));

  // Per-hero build storage (pre-populate default hero with recommended build so live deltas shine immediately)
  const heroBuilds = {};
  function getBuild(heroId) {
    if (!heroBuilds[heroId]) {
      const h = DATA.heroes.find(x => x.id === heroId) || DATA.heroes[0];
      heroBuilds[heroId] = {
        level: 15,
        equips: h.recEquips.slice(0, 5),
        funcs: h.recFuncs.slice(0, 5)
      };
    }
    return heroBuilds[heroId];
  }

  const DUMMY_PRESETS = {
    squishy: { label: '脆皮后排', hp: 750, armor: 35, mr: 30 },
    bruiser: { label: '半肉战士', hp: 1150, armor: 85, mr: 65 },
    tank: { label: '重装坦克', hp: 1650, armor: 160, mr: 120 }
  };

  const SAVED_KEY = 'eggy-atelier-saved-builds-v8';
  function loadSavedBuilds() {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }
  function persistSavedBuilds(arr) {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(arr.slice(0, 12))); } catch {}
  }

  const state = {
    tab: 'heroes',
    heroRole: '全部',
    heroId: DATA.heroes[0].id,
    heroSkillIdx: DATA.heroes[0].mainSkillIdx ?? 1,
    equipCat: '全部',
    funcTier: '至臻',
    pickerKind: null,
    pickerFilter: '全部',
    pickerQuery: '',
    dummyPreset: 'squishy',
    dummyHp: 750,
    dummyArmor: 35,
    dummyMr: 30,
    savedBuilds: loadSavedBuilds(),
    compareRef: null, // null | 'rec' | savedId
    guideSec: 'all'
  };

  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function fmtNum(v, decimals = 0) {
    const n = Number(v) || 0;
    return decimals > 0 ? Number(n.toFixed(decimals)).toString() : String(Math.round(n));
  }

  // ---------------- 塔罗站同款轻盈玫瑰金星尘画布 ----------------
  function initStardust() {
    const canvas = $('#stardust-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dots = [];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      const count = Math.min(54, Math.max(24, Math.floor(W / 28)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.7 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.08 - Math.random() * 0.18,
        a: 0.18 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      }));
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);
      const isLight = document.documentElement.dataset.theme === 'light';
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        d.phase += 0.015;
        if (d.y < -6) { d.y = H + 6; d.x = Math.random() * W; }
        if (d.x < -6) d.x = W + 6;
        if (d.x > W + 6) d.x = -6;
        const alpha = d.a * (0.65 + 0.35 * Math.sin(d.phase));
        ctx.fillStyle = isLight
          ? `rgba(184, 119, 106, ${alpha * 0.55})`
          : `rgba(250, 227, 217, ${alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(tick);
  }

  // ---------------- 徽章与星级 ----------------
  function tierTag(tier) {
    if (tier === '至臻') return '<span class="tag-pill tag-prismatic">至臻彩卡</span>';
    if (tier === '高级') return '<span class="tag-pill tag-purple">高级紫卡</span>';
    return '<span class="tag-pill tag-blue">中级蓝卡</span>';
  }

  function catTag(cat) {
    if (cat === '物理') return '<span class="tag-pill tag-phys">物理装备</span>';
    if (cat === '法术') return '<span class="tag-pill tag-magic">法术装备</span>';
    return '<span class="tag-pill tag-def">防御装备</span>';
  }

  function renderStars(n) {
    let out = '';
    for (let i = 1; i <= 5; i++) {
      const fill = i <= n ? '#dfa090' : 'rgba(184, 119, 106, 0.24)';
      out += `<svg class="star-svg" viewBox="0 0 24 24" fill="${fill}" aria-hidden="true"><path d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.6L12 17.6 6.1 20.7l1.2-6.6L2.4 9.4l6.7-.9L12 2.4z"/></svg>`;
    }
    return out;
  }

  function heroesUsing(kind, id) {
    return DATA.heroes.filter(h => {
      if (kind === 'equip') return h.recEquips.includes(id);
      if (kind === 'func') return h.recFuncs.includes(id);
      if (kind === 'skill') return h.recSkills.includes(id);
      return false;
    });
  }

  // ---------------- Toast 轻提示 ----------------
  let toastTimer = null;
  function showToast(msg, jumpToSim = false) {
    const el = $('#sim-toast');
    if (!el) return;
    el.textContent = msg;
    el.dataset.jumpSim = jumpToSim ? '1' : '';
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  // ---------------- 核心：实时属性演算引擎（v7.1 实机对齐） ----------------
  function computeBuild(hero, build) {
    const b = hero.baseStats;
    const lv = build.level;
    const eqList = build.equips.map(id => equipById[id]).filter(Boolean);
    const fcList = build.funcs.map(id => funcById[id]).filter(Boolean);
    const allItems = [...eqList, ...fcList];

    // Growth multiplier (终极迭代)
    let growthMult = 1;
    for (const f of fcList) {
      if (f.mods && f.mods.growthMult) growthMult *= f.mods.growthMult;
    }

    const lvSteps = lv - 1;
    // Built-in hero passives (实机核对：蛋小蓝自带百分比法穿 / 蛋小黄自带额外护甲 / 魔鬼蛋自带额外血量 / 刺猬绷绷自带法术吸血)
    const passiveHp = (b.hpPassiveBase || 0) + (b.hpPassiveG || 0) * lvSteps;
    const passiveArm = (b.armorPassiveBase || 0) + (b.armorPassiveG || 0) * lvSteps;
    const passiveMpenPct = (b.magicPenPctBase || 0) + (b.magicPenPctG || 0) * lvSteps;
    const passiveSpellVamp = (b.spellVampPassiveBase || 0) + (b.spellVampPassiveG || 0) * lvSteps;

    const base = {
      hp: b.hp + b.hpG * lvSteps + passiveHp,
      hpRegen: b.hpRegen + b.hpRegenG * lvSteps,
      atk: b.atk + b.atkG * lvSteps,
      ap: b.ap + b.apG * lvSteps,
      armor: b.armor + b.armorG * lvSteps + passiveArm,
      mr: b.mr + b.mrG * lvSteps,
      armorPen: 0,
      armorPenPct: 0,
      magicPen: 0,
      magicPenPct: passiveMpenPct,
      critPhys: 0,
      critMagic: 0,
      critDmgPhys: 150,
      critDmgMagic: 150,
      lifeSteal: 0,
      spellVamp: passiveSpellVamp,
      aspd: b.aspd + (b.aspdG || 0) * lvSteps,
      cdr: 0,
      ms: b.ms
    };

    const cur = {
      hp: b.hp + b.hpG * lvSteps * growthMult + passiveHp,
      hpRegen: b.hpRegen + b.hpRegenG * lvSteps * growthMult,
      atk: b.atk + b.atkG * lvSteps * growthMult,
      ap: b.ap + b.apG * lvSteps * growthMult,
      armor: b.armor + b.armorG * lvSteps * growthMult + passiveArm,
      mr: b.mr + b.mrG * lvSteps * growthMult,
      armorPen: 0,
      armorPenPct: 0,
      magicPen: 0,
      magicPenPct: passiveMpenPct,
      critPhys: 0,
      critMagic: 0,
      critDmgPhys: 150,
      critDmgMagic: 150,
      lifeSteal: 0,
      spellVamp: passiveSpellVamp,
      aspd: b.aspd + (b.aspdG || 0) * lvSteps * growthMult,
      cdr: 0,
      ms: b.ms
    };

    const pct = { hp: 0, atk: 0, ap: 0, armor: 0, mr: 0, ms: 0 };
    const triggers = [];
    const warnings = [];
    const goods = [];

    if (b.passiveNote) {
      goods.push(`英雄自带实机被动：${b.passiveNote}`);
    }
    if (growthMult > 1) {
      triggers.push(`终极迭代生效：每级成长属性 ×${growthMult}（过往等级已同步补发）`);
    }

    // Pass 1: Flat & Pct bonuses
    const flatKeys = ['hp', 'hpRegen', 'atk', 'ap', 'armor', 'mr', 'armorPen', 'armorPenPct', 'magicPen', 'magicPenPct', 'critPhys', 'critMagic', 'critDmgPhys', 'critDmgMagic', 'lifeSteal', 'spellVamp', 'aspd', 'cdr'];

    let equipPenItems = [];
    let equipMaxArmorPenPct = 0;

    for (const item of allItems) {
      const m = item.mods || {};
      for (const k of flatKeys) {
        if (m[k]) cur[k] += m[k];
      }
      if (m.hpPct) pct.hp += m.hpPct;
      if (m.atkPct) pct.atk += m.atkPct;
      if (m.apPct) pct.ap += m.apPct;
      if (m.armorPct) pct.armor += m.armorPct;
      if (m.mrPct) pct.mr += m.mrPct;
      if (m.msPct) pct.ms += m.msPct;

      if (m.equipArmorPenPct) {
        equipPenItems.push(item.name);
        equipMaxArmorPenPct = Math.max(equipMaxArmorPenPct, m.equipArmorPenPct);
      }
      if (m.atkPerLv) {
        const g = m.atkPerLv * lv;
        cur.atk += g;
        triggers.push(`【${item.name}】当前 ${lv} 级额外提供 +${g} 物理攻击`);
      }
      if (m.jilei) {
        const mult = lv >= 15 ? 5 : 1;
        cur.hp += 100 * mult;
        cur.atk += 5 * mult;
        cur.ap += 5 * mult;
        triggers.push(lv >= 15
          ? `【鸡肋】已达 ${lv} 级触发 5 倍变身：+500 最大生命、+25 物攻、+25 法攻！`
          : `【鸡肋】当前 ${lv} 级生效 +100 血 / +5 双攻（升至 15 级将翻 5 倍！）`);
      }
    }

    if (equipMaxArmorPenPct > 0) {
      cur.armorPenPct += equipMaxArmorPenPct;
      if (equipPenItems.length > 1) {
        warnings.push(`装备重复冲突：你同时带了【${equipPenItems.join(' + ')}】，但游戏内「来自装备的百分比物理穿透」不可叠加（只生效 ${equipMaxArmorPenPct}%），建议把其中一件换成其他物理装！`);
      }
    }

    // Apply percentage multipliers
    if (pct.hp) cur.hp *= (1 + pct.hp / 100);
    if (pct.atk) cur.atk *= (1 + pct.atk / 100);
    if (pct.ap) cur.ap *= (1 + pct.ap / 100);
    if (pct.armor) cur.armor *= (1 + pct.armor / 100);
    if (pct.mr) cur.mr *= (1 + pct.mr / 100);

    // Pass 2: Cross-stat conversions
    const hasMod = key => allItems.some(it => it.mods && it.mods[key]);
    const getModVal = key => allItems.reduce((acc, it) => acc + ((it.mods && it.mods[key]) || 0), 0);

    // 活力卫衣: +2.5% MaxHP regen per 5s
    const hpRegenPct = getModVal('hpRegenPctMaxHp');
    if (hpRegenPct > 0) {
      const g = cur.hp * (hpRegenPct / 100);
      cur.hpRegen += g;
      triggers.push(`【活力卫衣】按总生命 2.5% 提供 +${fmtNum(g, 1)} 每5秒回血`);
    }

    // 防护面纱: +(5 + Lv/3 + 10% AP) Armor & MR
    if (hasMod('veilDefFormula')) {
      const g = 5 + lv / 3 + cur.ap * 0.1;
      cur.armor += g;
      cur.mr += g;
      triggers.push(`【防护面纱】按等级与法攻提供 +${fmtNum(g, 1)} 物理防御与法术防御`);
    }

    // 自适应装甲: higher of armor & mr
    if (hasMod('adaptiveDef')) {
      const hi = Math.max(cur.armor, cur.mr);
      cur.armor = hi;
      cur.mr = hi;
      triggers.push(`【自适应装甲】生效：物防与法防已自动拉齐至较高项（${fmtNum(hi)}）`);
    }

    // 生命引擎: bonus HP * 4% -> atk
    const hpBonusToAtk = getModVal('hpBonusToAtkPct');
    if (hpBonusToAtk > 0) {
      const bonusHp = Math.max(0, cur.hp - base.hp);
      const gain = bonusHp * (hpBonusToAtk / 100);
      cur.atk += gain;
      triggers.push(`【生命引擎】额外生命 ${fmtNum(bonusHp)} × 4% → 转化 +${fmtNum(gain, 1)} 物理攻击`);
    }

    // 能量转化仪: bonus HP / 20 -> ap
    const hpBonusToApDiv = getModVal('hpBonusToApDiv');
    if (hpBonusToApDiv > 0) {
      const bonusHp = Math.max(0, cur.hp - base.hp);
      const gain = bonusHp / hpBonusToApDiv;
      cur.ap += gain;
      triggers.push(`【能量转化仪】额外生命 ${fmtNum(bonusHp)} ÷ 20 → 转化 +${fmtNum(gain, 1)} 法术攻击`);
    }

    // 带刺尖壳: armor * 60% -> atk
    const armorToAtk = getModVal('armorToAtkPct');
    if (armorToAtk > 0) {
      const gain = cur.armor * (armorToAtk / 100);
      cur.atk += gain;
      triggers.push(`【带刺尖壳】物理防御 ${fmtNum(cur.armor)} × 60% → 转化 +${fmtNum(gain, 1)} 物理攻击`);
    }

    // 唯快不破: extra aspd -> atk
    if (hasMod('fastToAtk')) {
      const extraAspd = Math.max(0, cur.aspd - base.aspd);
      cur.atk += extraAspd;
      triggers.push(`【唯快不破】额外攻速 +${fmtNum(extraAspd)} → 等量转化 +${fmtNum(extraAspd)} 物理攻击`);
    }

    // 超频聚能环: (AP - 100) * 0.2% -> critMagic
    const apOverCrit = getModVal('apOver100ToCrit');
    if (apOverCrit > 0) {
      const overAp = Math.max(0, cur.ap - 100);
      const gain = overAp * apOverCrit;
      cur.critMagic += gain;
      triggers.push(overAp > 0
        ? `【超频聚能环】超出 100 的 ${fmtNum(overAp, 1)} 点法攻 → 转化 +${fmtNum(gain, 1)}% 法术暴击`
        : `【超频聚能环】当前法攻未超过 100 点，法攻堆高后将自动转化法术暴击`);
    }

    // Functional card dynamic conversions
    for (const f of fcList) {
      const m = f.mods || {};
      if (m.atkToLifestealDiv) {
        const gain = cur.atk / m.atkToLifestealDiv;
        cur.lifeSteal += gain;
        triggers.push(`【力量回馈】按 ${fmtNum(cur.atk)} 物攻转化 +${fmtNum(gain, 1)}% 物理吸血`);
      }
      if (m.apToCritDiv) {
        const gain = cur.ap / m.apToCritDiv;
        cur.critMagic += gain;
        triggers.push(`【法术瞄准镜】按 ${fmtNum(cur.ap)} 法攻转化 +${fmtNum(gain, 1)}% 法术暴击`);
      }
      if (m.apToCdrDiv) {
        const gain = cur.ap / m.apToCdrDiv;
        cur.cdr += gain;
        triggers.push(`【灵魂转换】按 ${fmtNum(cur.ap)} 法攻转化 +${fmtNum(gain, 1)}% 冷却缩减`);
      }
      if (m.cdrToMsDiv) {
        const gainPct = Math.min(cur.cdr, 60) / m.cdrToMsDiv;
        pct.ms += gainPct;
        triggers.push(`【急性子】按冷却缩减转化 +${fmtNum(gainPct, 1)}% 移动速度`);
      }
      if (m.ohlaCdr) {
        triggers.push(`【哦啦啦啦】已生效：1、2 技能额外 +30% 冷却缩减（注意：绝招已禁用）`);
      }
      if (m.armorToHealPct) {
        const gain = (cur.armor + cur.mr) * m.armorToHealPct;
        triggers.push(`【装甲共振】双抗合计提供 +${fmtNum(gain, 1)}% 治疗与护盾增强`);
      }
    }

    // Final move speed with percent modifiers
    if (pct.ms) cur.ms = cur.ms * (1 + pct.ms / 100);

    // 精准爆破: critPhys * 1.5 -> critDmgPhys, critMagic * 1.5 -> critDmgMagic
    if (hasMod('critToCritDmg')) {
      const gp = cur.critPhys * 1.5;
      const gm = cur.critMagic * 1.5;
      cur.critDmgPhys += gp;
      cur.critDmgMagic += gm;
      triggers.push(`【精准爆破】物暴伤 +${fmtNum(gp)}%、法暴伤 +${fmtNum(gm)}%！`);
    }

    // Check synergy combos & set bonuses
    const eqNames = new Set(eqList.map(e => e.name));
    const fcNames = new Set(fcList.map(f => f.name));

    const bodyMasterCnt = fcList.filter(f => f.mods && f.mods.setTag === '体术大师').length;
    if (bodyMasterCnt >= 3) {
      goods.push('【体术大师 3件套】已激活！普攻造成的伤害额外提高 60%！');
    } else if (bodyMasterCnt > 0) {
      triggers.push(`【体术大师】已集齐 ${bodyMasterCnt}/3 张（凑齐强度+精准+频率触发普攻 +60%）`);
    }

    if (fcNames.has('二刀流') && (eqNames.has('光子速击弩') || eqNames.has('高频脉冲刀') || fcNames.has('魔力二重奏') || fcNames.has('痛痛痛痛'))) {
      goods.push('神级连携达成：【二刀流】会让你的【光子速击弩 / 魔力重奏 / 痛痛痛痛】特效触发频率直接翻倍！');
    }
    if (fcNames.has('超安全气囊') && !eqNames.has('安全气囊')) {
      warnings.push('避坑提醒：你拿了【超安全气囊】，但装备栏里还没有【安全气囊】，这张彩卡会完全无法触发！');
    } else if (fcNames.has('超安全气囊') && eqNames.has('安全气囊')) {
      goods.push('彩蛋达成：【安全气囊】叠满 300 层后将被【超安全气囊】直接 ×3，血条厚到离谱！');
    }
    if (fcNames.has('哦啦啦啦') && fcNames.has('重启回响')) {
      warnings.push('严重冲突：【哦啦啦啦】会禁用绝招，和【重启回响】（刷新绝招冷却）完全互斥，千万别同时拿！');
    }
    if (fcNames.has('蓄力重击') && (eqNames.has('光子速击弩') || fcNames.has('风卷残云'))) {
      warnings.push('思路提醒：【蓄力重击】会让攻速 -50，和靠高频连射叠层的【光子速击弩 / 风卷残云】节奏有点打架哦。');
    }
    if (hero.role === '法师' && cur.critPhys >= 30 && cur.critMagic < 15) {
      warnings.push(`小贴士：${hero.name}是法术英雄，技能吃「法术暴击」不吃「物理暴击」，建议把纯物理暴击卡换成【电磁炮】或【法术瞄准镜】。`);
    }

    // Cap checks
    const caps = DATA.statMeta.caps;
    const capStatus = {};
    for (const [k, info] of Object.entries(caps)) {
      const raw = cur[k] || 0;
      const eff = Math.min(raw, info.max);
      const over = Math.max(0, raw - info.max);
      capStatus[k] = { raw, eff, max: info.max, over, unit: info.unit };
      if (over > 0.4) {
        warnings.push(`${info.label}（${info.max}${info.unit}）已溢出 +${fmtNum(over, 1)}${info.unit}，超出部分会被浪费，可以把多余的卡换成穿透、吸血或保命装！`);
      }
    }

    // Practical combat KPIs (exact verified formula: DEF / (DEF + 100))
    const physDr = cur.armor / (cur.armor + 100);
    const magicDr = cur.mr / (cur.mr + 100);
    const physEhp = cur.hp / (1 - physDr);
    const magicEhp = cur.hp / (1 - magicDr);
    const isMage = hero.role === '法师';
    const effCrit = Math.min(100, isMage ? cur.critMagic : cur.critPhys) / 100;
    const effCritDmg = isMage ? cur.critDmgMagic : cur.critDmgPhys;
    const critMult = 1 + effCrit * ((effCritDmg - 100) / 100);
    const effCdr = Math.min(caps.cdr.max, cur.cdr);
    const cdFactor = 100 - effCdr;

    return {
      base, cur, capStatus, triggers, warnings, goods,
      kpi: { physDr, magicDr, physEhp, magicEhp, critMult, effCdr, cdFactor }
    };
  }

  // ---------------- 核心：实战假人测伤与穿透演算 ----------------
  function computeDummyCombat(hero, build, res, dummy) {
    const cur = res.cur;
    const eqNames = new Set(build.equips.map(id => equipById[id]?.name).filter(Boolean));
    const fcList = build.funcs.map(id => funcById[id]).filter(Boolean);
    const fcNames = new Set(fcList.map(f => f.name));

    // Exact penetration order: 1) % pen -> 2) flat pen -> clamp >= 0 -> 100 / (100 + netDef)
    const armPenPct = Math.min(100, cur.armorPenPct);
    const magPenPct = Math.min(100, cur.magicPenPct);
    const netArmor = Math.max(0, dummy.armor * (1 - armPenPct / 100) - cur.armorPen);
    const netMr = Math.max(0, dummy.mr * (1 - magPenPct / 100) - cur.magicPen);

    const physMult = 100 / (100 + netArmor);
    const rawPhysMult = 100 / (100 + dummy.armor);
    const physPenGainPct = rawPhysMult > 0 ? ((physMult / rawPhysMult) - 1) * 100 : 0;

    const magicMult = 100 / (100 + netMr);
    const rawMagicMult = 100 / (100 + dummy.mr);
    const magicPenGainPct = rawMagicMult > 0 ? ((magicMult / rawMagicMult) - 1) * 100 : 0;

    // Attack speed points -> attacks per second (100 = 1.0/s, cap 350 = 3.5/s)
    const aps = Math.max(0.4, Math.min(350, cur.aspd) / 100);
    const effCritPhys = Math.min(100, cur.critPhys) / 100;
    const aaCritMult = 1 + effCritPhys * ((cur.critDmgPhys - 100) / 100);

    // Damage multipliers from cards
    let aaDmgMod = 1;
    if (fcNames.has('蓄力重击')) aaDmgMod *= 2.4;
    if (fcList.filter(f => f.mods && f.mods.setTag === '体术大师').length >= 3) aaDmgMod *= 1.6;
    if (fcNames.has('渐入佳境')) aaDmgMod *= 1.25;
    if (fcNames.has('脚踝毁灭者')) aaDmgMod *= 1.15;
    if (fcList.some(f => f.name === '二刀流' && f.tier === '高级')) aaDmgMod *= 0.8;
    if (fcList.some(f => f.name === '金刚不坏')) aaDmgMod *= 0.92;

    let globalMod = 1;
    if (fcList.some(f => f.name === '神经刀' && f.tier === '至臻')) globalMod *= 1.25;
    else if (fcList.some(f => f.name === '神经刀' && f.tier === '高级')) globalMod *= 1.125;

    const procMult = fcNames.has('二刀流') ? 2 : 1;
    const photonMult = eqNames.has('光子速击弩') ? (1 + 0.25 * procMult) : 1;

    // Single AA expected physical damage
    const aaPhysHit = cur.atk * aaCritMult * aaDmgMod * photonMult * globalMod * physMult;
    const hunterBonusHit = eqNames.has('猎影强弩') ? (10 + build.level) * procMult * physMult : 0;

    // Magic on-hit procs (魔力二/三/四重奏)
    let magicOnHitPerAA = 0;
    if (fcNames.has('魔力二重奏')) magicOnHitPerAA += cur.atk * 0.9 / 2;
    if (fcNames.has('魔力三重奏')) magicOnHitPerAA += cur.atk * 0.9 / 3;
    if (fcNames.has('魔力四重奏')) magicOnHitPerAA += cur.atk * 0.9 / 4;
    magicOnHitPerAA *= procMult * magicMult * globalMod;

    // Max-HP burn DoT (痛痛痛痛 / 痛痛 / 能量灼烧)
    let burnDps = 0;
    if (fcNames.has('痛痛痛痛')) burnDps += dummy.hp * 0.054 * magicMult;
    else if (fcNames.has('痛痛')) burnDps += dummy.hp * 0.015 * magicMult;
    if (fcNames.has('能量灼烧')) burnDps += dummy.hp * 0.04 * magicMult;
    if (eqNames.has('波段干扰器')) burnDps += dummy.hp * 0.02 * magicMult;

    const aaPhysDps = (aaPhysHit + hunterBonusHit) * aps;
    const totalAaDps = aaPhysDps + magicOnHitPerAA * aps + burnDps;
    const lifeStealPerSec = aaPhysDps * (cur.lifeSteal / 100);

    // Mage burst/cycle DPS reference (representing 1 skill rotation / sec scaled by AP, CDR, magic crit, magic pen)
    const effCritMag = Math.min(100, cur.critMagic) / 100;
    const magCritMult = 1 + effCritMag * ((cur.critDmgMagic - 100) / 100);
    const reactorMod = eqNames.has('高能反应堆') ? 1.2 : 1;
    const effCdr = Math.min(60, cur.cdr);
    const cdRate = 1 / Math.max(0.4, 1 - effCdr / 100);
    // Reference spell combo: (60 + 1.8 * AP) every 4s scaled by CDR + burnDps
    const spellCycleDps = ((60 + cur.ap * 1.8) * magCritMult * reactorMod * globalMod * magicMult * cdRate) / 3.2 + burnDps;

    const isMage = hero.role === '法师';
    const mainDps = isMage ? Math.max(spellCycleDps, totalAaDps) : totalAaDps;
    const ttk = mainDps > 0 ? dummy.hp / mainDps : 99;
    const spellVampPerSec = isMage ? (spellCycleDps * (cur.spellVamp / 100)) : 0;

    return {
      isMage, netArmor, netMr, physPenGainPct, magicPenGainPct,
      aaHit: aaPhysHit + hunterBonusHit + magicOnHitPerAA,
      aps, totalAaDps, spellCycleDps, mainDps, ttk,
      sustainPerSec: isMage ? spellVampPerSec : lifeStealPerSec,
      burnDps
    };
  }

  // ---------------- 主题切换 ----------------
  function initTheme() {
    const saved = localStorage.getItem('eggy-atelier-theme') || 'dark';
    document.documentElement.dataset.theme = saved;
    $('#btn-theme-toggle').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('eggy-atelier-theme', next);
    });
  }

  // ---------------- 章节切换 ----------------
  function switchTab(tab) {
    state.tab = tab;
    $$('.chapter-btn').forEach(btn => {
      const on = btn.dataset.tab === tab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.chapter-view').forEach(v => v.classList.toggle('active', v.id === 'view-' + tab));
    if (tab === 'heroes') renderHeroes();
    if (tab === 'equip') renderEquips();
    if (tab === 'cards') renderCards();
    if (tab === 'guide') renderGuide();
  }

  // ---------------- 装备/功能卡 装卸操作 ----------------
  function toggleSimItem(kind, id, silent = false) {
    const hero = DATA.heroes.find(h => h.id === state.heroId) || DATA.heroes[0];
    const build = getBuild(hero.id);

    if (kind === 'equip') {
      const idx = build.equips.indexOf(id);
      const item = equipById[id];
      if (!item) return;
      if (idx >= 0) {
        build.equips.splice(idx, 1);
        if (!silent) showToast(`已为「${hero.name}」卸下【${item.name}】`, state.tab !== 'heroes');
      } else {
        if (build.equips.length >= 6) {
          showToast('装备槽已满 6 件，请先卸下一件装备再替换哦！');
          return;
        }
        build.equips.push(id);
        const st = item.stats.slice(0, 2).join('、');
        if (!silent) showToast(`已为「${hero.name}」装上【${item.name}】${st ? ' · ' + st : ''}${state.tab !== 'heroes' ? '（点此直看属性面板）' : ''}`, state.tab !== 'heroes');
      }
    } else if (kind === 'func') {
      const idx = build.funcs.indexOf(id);
      const item = funcById[id];
      if (!item) return;
      if (idx >= 0) {
        build.funcs.splice(idx, 1);
        if (!silent) showToast(`已为「${hero.name}」移除【${item.name}】`, state.tab !== 'heroes');
      } else {
        build.funcs.push(id);
        if (!silent) showToast(`已为「${hero.name}」添加【${item.name}（${item.tier}）】${state.tab !== 'heroes' ? '（点此直看属性面板）' : ''}`, state.tab !== 'heroes');
      }
    }

    if (state.tab === 'heroes') renderSimulator();
    if (state.tab === 'equip') renderEquips();
    if (state.tab === 'cards') renderCards();
    if (state.tab === 'guide') renderGuide();
    if (state.pickerKind) renderPickerGrid();
  }

  function isItemEquipped(kind, id) {
    const build = getBuild(state.heroId);
    return kind === 'equip' ? build.equips.includes(id) : build.funcs.includes(id);
  }

  // ---------------- 渲染实时模拟器面板 ----------------
  function renderSimulator() {
    const hero = DATA.heroes.find(h => h.id === state.heroId) || DATA.heroes[0];
    const build = getBuild(hero.id);
    const res = computeBuild(hero, build);

    $('#sim-hero-tag').textContent = `当前模拟：${hero.name}（${hero.role}）`;
    $('#sim-level-val').textContent = `Lv.${build.level}`;
    $('#sim-level-slider').value = String(build.level);
    $$('.lv-chip').forEach(btn => btn.classList.toggle('active', Number(btn.dataset.setLv) === build.level));

    $('#sim-source-pill').textContent = hero.statsVerifiedLive ? '✓ 实机1~15级精确面板' : '装备/卡实机核对 · 职业实机均值';
    $('#sim-source-note').textContent = DATA.statMeta.statsSourceNote;

    // 1. Equipment slots (6)
    $('#sim-eq-count').textContent = `${build.equips.length} / 6`;
    let eqHtml = build.equips.map(id => {
      const e = equipById[id];
      if (!e) return '';
      return `
        <div class="slot-filled" data-open-kind="equip" data-open-id="${esc(id)}" role="button" tabindex="0">
          <button class="slot-remove" type="button" title="卸下装备" data-sim-toggle="equip" data-sim-id="${esc(id)}">×</button>
          <img src="${esc(e.icon)}" alt="${esc(e.name)}">
          <div class="slot-name">${esc(e.name)}</div>
          <div class="slot-sub">${esc(e.stats[0] || e.cat)}</div>
        </div>`;
    }).join('');
    for (let i = build.equips.length; i < 6; i++) {
      eqHtml += `<button class="slot-empty" type="button" data-open-picker="equip"><span class="plus">+</span><span>添加装备</span></button>`;
    }
    $('#sim-eq-slots').innerHTML = eqHtml;

    // 2. Functional card slots
    $('#sim-fc-count').textContent = `${build.funcs.length} 张`;
    let fcHtml = build.funcs.map(id => {
      const f = funcById[id];
      if (!f) return '';
      return `
        <div class="slot-filled" data-open-kind="func" data-open-id="${esc(id)}" role="button" tabindex="0">
          <button class="slot-remove" type="button" title="移除功能卡" data-sim-toggle="func" data-sim-id="${esc(id)}">×</button>
          <img src="${esc(f.icon)}" alt="${esc(f.name)}">
          <div class="slot-name">${esc(f.name)}</div>
          <div class="slot-sub">${esc(f.tier)}卡</div>
        </div>`;
    }).join('');
    fcHtml += `<button class="slot-empty" type="button" data-open-picker="func"><span class="plus">+</span><span>添加功能卡</span></button>`;
    $('#sim-fc-slots').innerHTML = fcHtml;

    // 3. Synergies & Advisor
    const synHtml = [];
    res.warnings.forEach(w => synHtml.push(`<div class="syn-item is-warn"><strong>⚠ 选卡避坑 / 溢出提醒：</strong>${esc(w)}</div>`));
    res.goods.forEach(g => synHtml.push(`<div class="syn-item is-good"><strong>✦ 神级联动：</strong>${esc(g)}</div>`));
    res.triggers.forEach(t => synHtml.push(`<div class="syn-item"><strong>• 生效机制：</strong>${esc(t)}</div>`));
    if (!synHtml.length) {
      synHtml.push(`<div class="syn-item">点击上方「+ 添加装备 / 功能卡」或「一键填入推荐配装」，这里会自动监测属性上限溢出与特殊卡联动哦。</div>`);
    }
    $('#sim-synergy-list').innerHTML = synHtml.join('');

    // 4. KPIs
    $('#sim-kpi-row').innerHTML = `
      <div class="kpi-box">
        <div class="kpi-label">有效物理坦度（等效血量）</div>
        <div class="kpi-val">${fmtNum(res.kpi.physEhp)}</div>
        <div class="kpi-sub">物理减伤约 ${fmtNum(res.kpi.physDr * 100, 1)}%</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">有效法术坦度（等效血量）</div>
        <div class="kpi-val">${fmtNum(res.kpi.magicEhp)}</div>
        <div class="kpi-sub">法术减伤约 ${fmtNum(res.kpi.magicDr * 100, 1)}%</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">暴击期望 / 技能冷却</div>
        <div class="kpi-val">${fmtNum(res.kpi.critMult * 100)}% · ${fmtNum(res.kpi.cdFactor)}%CD</div>
        <div class="kpi-sub">冷缩生效 ${fmtNum(res.kpi.effCdr, 1)}%</div>
      </div>
    `;

    // 5. Three stat groups (exact 19 live game attributes matching Tab panel!)
    const groups = [
      {
        title: '生存与机动面板',
        rows: [
          { key: 'hp', name: '最大生命', unit: '', dec: 0 },
          { key: 'ms', name: '移动速度', unit: '', dec: 0 },
          { key: 'armor', name: '物理防御', unit: '', dec: 0, extra: `减伤 ${fmtNum(res.kpi.physDr * 100)}%` },
          { key: 'mr', name: '法术防御', unit: '', dec: 0, extra: `减伤 ${fmtNum(res.kpi.magicDr * 100)}%` },
          { key: 'hpRegen', name: '每5秒回血', unit: '', dec: 1 }
        ]
      },
      {
        title: '核心输出与上限面板',
        rows: [
          { key: 'atk', name: '物理攻击', unit: '', dec: 0 },
          { key: 'ap', name: '法术攻击', unit: '', dec: 0 },
          { key: 'aspd', name: '攻击速度', unit: '', dec: 0, cap: 'aspd' },
          { key: 'cdr', name: '冷却缩减', unit: '%', dec: 1, cap: 'cdr' },
          { key: 'critPhys', name: '物理暴击', unit: '%', dec: 1, cap: 'critPhys' },
          { key: 'critMagic', name: '法术暴击', unit: '%', dec: 1, cap: 'critMagic' },
          { key: 'critDmgPhys', name: '物理暴击伤害', unit: '%', dec: 0 },
          { key: 'critDmgMagic', name: '法术暴击伤害', unit: '%', dec: 0 }
        ]
      },
      {
        title: '穿透与续航进阶面板',
        rows: [
          { key: 'armorPen', name: '物理穿透', unit: '', dec: 0 },
          { key: 'armorPenPct', name: '物理穿透百分比', unit: '%', dec: 0, cap: 'armorPenPct' },
          { key: 'magicPen', name: '法术穿透', unit: '', dec: 0 },
          { key: 'magicPenPct', name: '法术穿透百分比', unit: '%', dec: 1, cap: 'magicPenPct' },
          { key: 'lifeSteal', name: '物理吸血', unit: '%', dec: 1 },
          { key: 'spellVamp', name: '法术吸血', unit: '%', dec: 1 }
        ]
      }
    ];

    $('#sim-stat-groups').innerHTML = groups.map(g => `
      <div>
        <div class="stat-group-title">${esc(g.title)}</div>
        <div class="stat-rows">
          ${g.rows.map(r => {
            const baseV = res.base[r.key] || 0;
            const curV = res.cur[r.key] || 0;
            const diff = curV - baseV;
            const cap = r.cap ? res.capStatus[r.cap] : null;
            const isOver = cap && cap.over > 0.4;
            const isBoosted = Math.abs(diff) > 0.05;
            const deltaHtml = isBoosted
              ? `<span class="stat-delta ${diff < 0 ? 'is-neg' : ''}">${diff > 0 ? '+' : ''}${fmtNum(diff, r.dec)}${r.unit}</span>`
              : '';
            const pctWidth = cap ? Math.min(100, (cap.raw / cap.max) * 100) : 0;
            const capBar = cap ? `
              <div class="stat-cap-bar"><div class="stat-cap-fill ${isOver ? 'is-over' : ''}" style="width:${pctWidth.toFixed(1)}%"></div></div>
              <div class="stat-meta-line">
                <span>基础 ${fmtNum(baseV, r.dec)}${r.unit} · 上限 ${cap.max}${cap.unit}</span>
                ${isOver ? `<span class="overcap-tag">溢出 +${fmtNum(cap.over, 1)}${cap.unit}</span>` : ''}
              </div>` : `
              <div class="stat-meta-line">
                <span>基础 ${fmtNum(baseV, r.dec)}${r.unit}${r.extra ? ' · ' + r.extra : ''}</span>
              </div>`;
            return `
              <div class="stat-row ${isOver ? 'is-overcap' : isBoosted ? 'is-boosted' : ''}">
                <div class="stat-row-top">
                  <span class="stat-name">${esc(r.name)}</span>
                  <span class="stat-nums">
                    <span class="stat-total">${fmtNum(cap ? cap.eff : curV, r.dec)}${r.unit}</span>
                    ${deltaHtml}
                  </span>
                </div>
                ${capBar}
              </div>`;
          }).join('')}
        </div>
      </div>
    `).join('');

    renderDummyAndCompare(hero, build, res);
  }

  function renderDummyAndCompare(hero, build, res) {
    const dummy = { hp: state.dummyHp, armor: state.dummyArmor, mr: state.dummyMr };
    const dm = computeDummyCombat(hero, build, res, dummy);

    $('#dummy-hp-val').textContent = String(dummy.hp);
    $('#dummy-def-val').textContent = `${dummy.armor} / ${dummy.mr}`;
    $('#dummy-def-slider').value = String(dummy.armor);
    $$('#dummy-presets .silk-pill').forEach(b => b.classList.toggle('active', b.dataset.dummy === state.dummyPreset));

    const penLabel = dm.isMage ? '法术穿透实战增伤' : '物理穿透实战增伤';
    const penGain = dm.isMage ? dm.magicPenGainPct : dm.physPenGainPct;
    const defFrom = dm.isMage ? dummy.mr : dummy.armor;
    const defNet = dm.isMage ? dm.netMr : dm.netArmor;

    $('#dummy-metrics').innerHTML = `
      <div class="dummy-card is-highlight">
        <div class="kpi-label">${dm.isMage ? '技能循环参考 DPS' : '普攻+特效综合 DPS'}</div>
        <div class="kpi-val">${fmtNum(dm.mainDps)} / 秒</div>
        <div class="kpi-sub">${dm.isMage ? '已含冷缩频率、法暴与灼烧' : `攻频 ${fmtNum(dm.aps, 2)}次/秒${dm.burnDps > 1 ? ' + 灼烧' : ''}`}</div>
      </div>
      <div class="dummy-card">
        <div class="kpi-label">${dm.isMage ? '单次普攻期望' : '单发普攻期望伤害'}</div>
        <div class="kpi-val">${fmtNum(dm.aaHit)}</div>
        <div class="kpi-sub">含暴击期望与特效混伤</div>
      </div>
      <div class="dummy-card">
        <div class="kpi-label">预计击杀假人耗时 (TTK)</div>
        <div class="kpi-val">${dm.ttk > 50 ? '>50' : fmtNum(dm.ttk, 1)} 秒</div>
        <div class="kpi-sub">目标 ${dummy.hp} 血 · 每秒吸血 +${fmtNum(dm.sustainPerSec, 1)}</div>
      </div>
      <div class="dummy-card">
        <div class="kpi-label">${penLabel}</div>
        <div class="kpi-val">+${fmtNum(penGain, 1)}%</div>
        <div class="kpi-sub">敌方 ${defFrom} 防 → 穿后净剩 ${fmtNum(defNet, 1)} 防</div>
      </div>
    `;

    const advice = penGain < 5 && defFrom >= 120
      ? `<strong>选装提醒：</strong>打 ${defFrom} 防肉盾时你当前穿透增伤只有 +${fmtNum(penGain, 1)}%，试着加一件「${dm.isMage ? '强力激光 / 穿针引线' : '猎影强弩 / 穿针引线 / 痛痛痛痛'}」，马上就能看到 DPS 飙升！`
      : `<strong>实算说明：</strong>当前面对 ${defFrom} 防假人，你的穿透把对方防线压低至 <strong>${fmtNum(defNet, 1)} 防</strong>，实战额外多打出 <strong>+${fmtNum(penGain, 1)}%</strong> 伤害，约 <strong>${fmtNum(dm.ttk, 1)} 秒</strong> 融化目标。`;
    $('#dummy-note').innerHTML = advice;

    // Render Saved Builds list for this hero
    const mySaved = state.savedBuilds.filter(s => s.heroId === hero.id);
    $('#sim-saved-count').textContent = `${mySaved.length} 套`;
    if (!mySaved.length) {
      $('#sim-saved-list').innerHTML = `<div class="syn-item">点击上方「保存当前方案」可存多套出装（如顺风暴力流 / 打肉破甲流），或点右上角直接「与推荐方案对比」。</div>`;
    } else {
      $('#sim-saved-list').innerHTML = mySaved.map(s => `
        <div class="saved-row ${state.compareRef === s.id ? 'is-comparing' : ''}">
          <div class="saved-info">
            <div class="saved-name">${esc(s.name)}</div>
            <div class="saved-meta">Lv.${s.level} · ${s.equips.length} 件装备 · ${s.funcs.length} 张功能卡</div>
          </div>
          <div class="saved-actions">
            <button class="saved-btn" type="button" data-load-saved="${esc(s.id)}">载入</button>
            <button class="saved-btn ${state.compareRef === s.id ? 'is-active' : ''}" type="button" data-cmp-saved="${esc(s.id)}">${state.compareRef === s.id ? '对比中' : '对比'}</button>
            <button class="saved-btn is-del" type="button" data-del-saved="${esc(s.id)}" title="删除方案">×</button>
          </div>
        </div>
      `).join('');
    }

    // Render A/B comparison panel if active
    const cmpBox = $('#sim-compare-panel');
    if (!state.compareRef) {
      cmpBox.classList.add('hidden');
      return;
    }
    let refBuild = null;
    let refLabel = '';
    if (state.compareRef === 'rec') {
      refBuild = { level: build.level, equips: hero.recEquips.slice(0, 5), funcs: hero.recFuncs.slice(0, 5) };
      refLabel = `${hero.name} · 官方推荐方案`;
    } else {
      const found = state.savedBuilds.find(s => s.id === state.compareRef && s.heroId === hero.id);
      if (found) {
        refBuild = { level: build.level, equips: found.equips, funcs: found.funcs };
        refLabel = found.name;
      }
    }
    if (!refBuild) {
      state.compareRef = null;
      cmpBox.classList.add('hidden');
      return;
    }

    const refRes = computeBuild(hero, refBuild);
    const refDm = computeDummyCombat(hero, refBuild, refRes, dummy);
    $('#cmp-title').textContent = `当前配装 vs「${refLabel}」（同按 Lv.${build.level} 对比）`;

    const metrics = [
      { label: '最大生命', now: res.cur.hp, ref: refRes.cur.hp, unit: '', dec: 0, lowerBetter: false },
      { label: '物理攻击', now: res.cur.atk, ref: refRes.cur.atk, unit: '', dec: 0, lowerBetter: false },
      { label: '法术攻击', now: res.cur.ap, ref: refRes.cur.ap, unit: '', dec: 0, lowerBetter: false },
      { label: '攻击速度', now: Math.min(350, res.cur.aspd), ref: Math.min(350, refRes.cur.aspd), unit: '', dec: 0, lowerBetter: false },
      { label: '冷却缩减', now: Math.min(60, res.cur.cdr), ref: Math.min(60, refRes.cur.cdr), unit: '%', dec: 1, lowerBetter: false },
      { label: '有效物理坦度', now: res.kpi.physEhp, ref: refRes.kpi.physEhp, unit: '', dec: 0, lowerBetter: false },
      { label: '对假人综合 DPS', now: dm.mainDps, ref: refDm.mainDps, unit: '/秒', dec: 0, lowerBetter: false },
      { label: '预计击杀耗时', now: dm.ttk, ref: refDm.ttk, unit: '秒', dec: 1, lowerBetter: true }
    ];

    $('#cmp-grid').innerHTML = metrics.map(m => {
      const d = m.now - m.ref;
      const same = Math.abs(d) < 0.05;
      const better = m.lowerBetter ? d < -0.05 : d > 0.05;
      const cls = same ? 'is-same' : better ? 'is-better' : 'is-worse';
      const sign = same ? '持平' : `${d > 0 ? '+' : ''}${fmtNum(d, m.dec)}${m.unit}`;
      return `
        <div class="cmp-card">
          <div class="cmp-label">${esc(m.label)}</div>
          <div class="cmp-vals">
            <span class="cmp-now">${fmtNum(m.now, m.dec)}${m.unit}</span>
            <span class="cmp-diff ${cls}">${sign}</span>
          </div>
          <div class="cmp-ref">对比方案：${fmtNum(m.ref, m.dec)}${m.unit}</div>
        </div>`;
    }).join('');
    cmpBox.classList.remove('hidden');
  }

  // ---------------- CHAPTER 1: 英雄画册 ----------------
  function renderHeroes() {
    const hero = DATA.heroes.find(h => h.id === state.heroId) || DATA.heroes[0];
    $('#hero-portrait').src = hero.portrait;
    $('#hero-portrait').alt = hero.name;
    $('#hero-name').textContent = hero.name;
    $('#hero-role-tag').textContent = hero.role;
    $('#hero-subrole').textContent = hero.subRole;
    $('#hero-stars').innerHTML = renderStars(hero.difficulty);
    $('#hero-summary').textContent = hero.summary;

    const badge = $('#hero-badge');
    if (hero.badge) {
      badge.textContent = hero.badge;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    const idx = Math.min(Math.max(0, state.heroSkillIdx), hero.skills.length - 1);
    $('#hero-skill-pills').innerHTML = hero.skills.map((sk, i) => `
      <button class="skill-tab ${i === idx ? 'active' : ''}" type="button" data-skill-idx="${i}">
        ${i === hero.mainSkillIdx ? '<span class="prio-ribbon">优先主升</span>' : ''}
        <span class="sk-type">${esc(sk.type)}</span>
        <span class="sk-name">${esc(sk.name)}</span>
      </button>
    `).join('');

    const curSkill = hero.skills[idx];
    $('#hero-skill-detail').innerHTML = `<strong>${esc(curSkill.type)} · ${esc(curSkill.name)}：</strong>${esc(curSkill.desc)}`;
    $('#hero-play-tips').innerHTML = hero.playTips.map(t => `<li>${esc(t)}</li>`).join('');

    // Render live simulator for this hero
    renderSimulator();

    // Three floating build shelves
    $('#rec-funcs').innerHTML = hero.recFuncs.map(id => {
      const f = funcById[id];
      if (!f) return '';
      return `
        <button class="medallion-btn" type="button" data-open-kind="func" data-open-id="${esc(id)}">
          <img src="${esc(f.icon)}" alt="${esc(f.name)}" decoding="async">
          <span>${esc(f.name)}</span>
        </button>`;
    }).join('');

    $('#rec-equips').innerHTML = hero.recEquips.map(id => {
      const e = equipById[id];
      if (!e) return '';
      return `
        <button class="medallion-btn" type="button" data-open-kind="equip" data-open-id="${esc(id)}">
          <img src="${esc(e.icon)}" alt="${esc(e.name)}" decoding="async">
          <span>${esc(e.name)}</span>
        </button>`;
    }).join('');

    $('#rec-skills').innerHTML = hero.recSkills.map(id => {
      const s = skillById[id];
      if (!s) return '';
      return `
        <button class="medallion-btn is-round" type="button" data-open-kind="skill" data-open-id="${esc(id)}">
          <img src="${esc(s.icon)}" alt="${esc(s.name)}" decoding="async">
          <span>${esc(s.name)}</span>
        </button>`;
    }).join('');

    // Portrait gallery
    const list = state.heroRole === '全部'
      ? DATA.heroes
      : DATA.heroes.filter(h => h.role === state.heroRole);

    if ($('#hero-total-count')) {
      $('#hero-total-count').textContent = `共 ${list.length} 位`;
    }
    $('#hero-gallery').innerHTML = list.map(h => `
      <button class="hero-folio-card ${h.id === hero.id ? 'active' : ''}" type="button" data-select-hero="${esc(h.id)}">
        <div class="folio-art"><img src="${esc(h.portrait)}" alt="${esc(h.name)}" decoding="async"></div>
        <div class="folio-name">${esc(h.name)}</div>
        <div class="folio-sub">${esc(h.role)} · ${esc(h.subRole.split('·')[0].trim())}</div>
      </button>
    `).join('');
  }

  // ---------------- CHAPTER 2: 装备工坊 (74) ----------------
  function renderEquips() {
    const list = state.equipCat === '全部'
      ? DATA.equipCards
      : DATA.equipCards.filter(e => e.cat === state.equipCat);

    $('#equip-count-label').textContent = `${list.length} 件实机精准面板`;
    $('#equip-grid').innerHTML = list.map(e => {
      const on = isItemEquipped('equip', e.id);
      return `
      <div class="atelier-card" role="button" tabindex="0" data-open-kind="equip" data-open-id="${esc(e.id)}">
        <div class="ac-head">
          <img class="ac-icon" src="${esc(e.icon)}" alt="${esc(e.name)}" decoding="async">
          <div class="ac-meta">
            <div class="ac-name">${esc(e.name)}</div>
            <div class="ac-badges">${catTag(e.cat)}<span class="tag-pill tag-purple">高级</span></div>
          </div>
        </div>
        <div class="ac-stats">${e.stats.map(st => `<span class="stat-chip">${esc(st)}</span>`).join('')}</div>
        <div class="ac-desc">${esc(e.desc)}</div>
        <button class="card-sim-btn ${on ? 'is-equipped' : ''}" type="button" data-sim-toggle="equip" data-sim-id="${esc(e.id)}">
          ${on ? '✓ 已装在模拟器' : '+ 装入模拟器试穿'}
        </button>
      </div>`;
    }).join('');
  }

  // ---------------- CHAPTER 3: 功能卡 (169) 与超燃技 (10) ----------------
  function renderCards() {
    if (state.funcTier === '超燃技') {
      $('#func-count-label').textContent = `${DATA.hyperSkills.length} 个官方超燃技`;
      $('#func-grid').innerHTML = DATA.hyperSkills.map(s => `
        <div class="atelier-card" role="button" tabindex="0" data-open-kind="skill" data-open-id="${esc(s.id)}">
          <div class="ac-head">
            <img class="ac-icon is-round" src="${esc(s.icon)}" alt="${esc(s.name)}" decoding="async">
            <div class="ac-meta">
              <div class="ac-name">${esc(s.name)}</div>
              <div class="ac-badges">
                <span class="tag-pill tag-foil">${esc(s.tag)}</span>
                <span class="tag-pill tag-blue">冷却 ${esc(s.cd)}</span>
              </div>
            </div>
          </div>
          <div class="ac-desc">${esc(s.desc)}</div>
        </div>
      `).join('');
      return;
    }

    const list = DATA.funcCards.filter(f => f.tier === state.funcTier);
    $('#func-count-label').textContent = `${list.length} 张实机原词条`;
    $('#func-grid').innerHTML = list.map(f => {
      const on = isItemEquipped('func', f.id);
      return `
      <div class="atelier-card" role="button" tabindex="0" data-open-kind="func" data-open-id="${esc(f.id)}">
        <div class="ac-head">
          <img class="ac-icon" src="${esc(f.icon)}" alt="${esc(f.name)}" decoding="async">
          <div class="ac-meta">
            <div class="ac-name">${esc(f.name)}</div>
            <div class="ac-badges">
              ${tierTag(f.tier)}
              ${f.special ? '<span class="tag-pill tag-foil">机制详解</span>' : ''}
            </div>
          </div>
        </div>
        <div class="ac-desc">${esc(f.desc)}</div>
        <button class="card-sim-btn ${on ? 'is-equipped' : ''}" type="button" data-sim-toggle="func" data-sim-id="${esc(f.id)}">
          ${on ? '✓ 已装在模拟器' : '+ 装入模拟器试算'}
        </button>
      </div>`;
    }).join('');
  }

  // ---------------- CHAPTER 4: 大宝上分课堂与选卡百科 ----------------
  function renderGuide() {
    const cgData = DATA.coachingGuide;
    if (cgData) {
      $('#guide-pillars-grid').innerHTML = cgData.pillars.map(p => `
        <article class="pillar-card">
          <div class="pillar-top">
            <span class="pillar-num">${esc(p.num)}</span>
            <span class="role-silk">${esc(p.tag)}</span>
          </div>
          <h4>${esc(p.title)}</h4>
          <div class="pillar-summary">${esc(p.summary)}</div>
          <ul class="pillar-list">
            ${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}
          </ul>
        </article>
      `).join('');

      $('#guide-mantras-grid').innerHTML = cgData.roleMantras.map(m => `
        <article class="mantra-card">
          <div class="counter-head" style="margin-bottom:4px">
            <h4>${esc(m.role)}</h4>
            <span class="badge-foil">${esc(m.badge)}</span>
          </div>
          <div class="mantra-heroes">代表英雄：${esc(m.heroes)}</div>
          <ul class="pillar-list">
            ${m.lines.map(l => `<li>${esc(l)}</li>`).join('')}
          </ul>
        </article>
      `).join('');

      $('#guide-pitfalls-grid').innerHTML = cgData.pitfalls.map(pf => `
        <article class="pitfall-card">
          <div class="pitfall-title">${esc(pf.title)}</div>
          <p class="pitfall-fix">${esc(pf.fix)}</p>
        </article>
      `).join('');
    }

    // Apply section filter visibility
    $$('[data-guide-group]').forEach(el => {
      const show = state.guideSec === 'all' || el.dataset.guideGroup === state.guideSec;
      el.classList.toggle('hidden', !show);
    });

    const meta = DATA.statMeta;
    $('#guide-rules-grid').innerHTML = meta.rulesGuide.map(r => `
      <article class="rule-card">
        <h4>${esc(r.title)}</h4>
        <div class="rule-formula">${esc(r.formula)}</div>
        <p>${esc(r.plain)}</p>
      </article>
    `).join('');

    $('#guide-counter-grid').innerHTML = meta.counterGuides.map(cg => `
      <article class="counter-card">
        <div class="counter-head">
          <h4>${esc(cg.situation)}</h4>
          <span class="badge-foil">${esc(cg.badge)}</span>
        </div>
        <div class="counter-chips">
          ${cg.recs.map(r => {
            const obj = r.kind === 'equip' ? equipById[r.id] : r.kind === 'func' ? funcById[r.id] : skillById[r.id];
            if (!obj) return '';
            return `
              <button class="hero-jump-chip" type="button" data-open-kind="${r.kind}" data-open-id="${esc(r.id)}">
                <img src="${esc(obj.icon)}" alt="">
                <span>${esc(obj.name)}</span>
              </button>`;
          }).join('')}
        </div>
        <p class="counter-why">${esc(cg.why)}</p>
      </article>
    `).join('');

    // Deduplicate special cards by highest tier first so list stays crisp & complete
    const seen = new Set();
    const specials = [];
    for (const f of DATA.funcCards) {
      if (f.special && !seen.has(f.name)) {
        seen.add(f.name);
        specials.push(f);
      }
    }
    $('#guide-special-count').textContent = `精选 ${specials.length} 张核心/难懂机制卡`;
    $('#guide-special-grid').innerHTML = specials.map(f => {
      const on = isItemEquipped('func', f.id);
      return `
      <article class="special-card">
        <div class="sp-head">
          <img src="${esc(f.icon)}" alt="${esc(f.name)}" decoding="async">
          <div>
            <div class="ac-name">${esc(f.name)}</div>
            <div class="ac-badges">${tierTag(f.tier)}</div>
          </div>
        </div>
        <div class="sp-short">${esc(f.special.short)}</div>
        <p class="sp-detail">${esc(f.special.detail)}</p>
        <div class="sp-notes">
          <div><strong>✦ 隐藏神配合：</strong>${esc(f.special.combo)}</div>
          <div><strong>⚠ 避坑提醒：</strong>${esc(f.special.avoid)}</div>
        </div>
        <div class="modal-action-bar" style="margin-top:0">
          <button class="card-sim-btn ${on ? 'is-equipped' : ''}" type="button" data-sim-toggle="func" data-sim-id="${esc(f.id)}">
            ${on ? '✓ 已装在模拟器' : '+ 装入当前英雄试算'}
          </button>
          <button class="silk-btn" style="padding:4px 12px;font-size:11.5px" type="button" data-open-kind="func" data-open-id="${esc(f.id)}">查看原词条</button>
        </div>
      </article>`;
    }).join('');
  }

  // ---------------- 配装选择器大弹窗 ----------------
  function openPicker(kind) {
    state.pickerKind = kind;
    state.pickerQuery = '';
    $('#picker-search').value = '';
    if (kind === 'equip') {
      state.pickerFilter = '全部';
      $('#picker-eyebrow').textContent = 'EQUIPMENT PICKER';
      $('#picker-title').textContent = '挑选装备卡装入模拟器（最多 6 件）';
      $('#picker-filters').innerHTML = ['全部', '物理', '法术', '防御'].map(c =>
        `<button class="silk-pill ${c === '全部' ? 'active' : ''}" data-pick-filter="${c}">${c}</button>`
      ).join('');
    } else {
      state.pickerFilter = '至臻';
      $('#picker-eyebrow').textContent = 'FUNCTIONAL CARD PICKER';
      $('#picker-title').textContent = '挑选功能卡装入模拟器（实时计算加成）';
      $('#picker-filters').innerHTML = ['至臻', '高级', '中级'].map(t =>
        `<button class="silk-pill ${t === '至臻' ? 'active' : ''}" data-pick-filter="${t}">${t}卡</button>`
      ).join('');
    }
    renderPickerGrid();
    $('#picker-modal').classList.remove('hidden');
  }

  function closePicker() {
    state.pickerKind = null;
    $('#picker-modal').classList.add('hidden');
  }

  function renderPickerGrid() {
    const q = state.pickerQuery.trim().toLowerCase();
    const kind = state.pickerKind;
    if (!kind) return;

    const list = kind === 'equip'
      ? DATA.equipCards.filter(e => (state.pickerFilter === '全部' || e.cat === state.pickerFilter) &&
          (!q || `${e.name} ${e.cat} ${e.stats.join(' ')} ${e.desc}`.toLowerCase().includes(q)))
      : DATA.funcCards.filter(f => (f.tier === state.pickerFilter) &&
          (!q || `${f.name} ${f.tier} ${f.desc} ${f.special ? f.special.short : ''}`.toLowerCase().includes(q)));

    $('#picker-grid').innerHTML = list.map(it => {
      const on = isItemEquipped(kind, it.id);
      const statsHtml = kind === 'equip'
        ? `<div class="pick-stats">${it.stats.map(s => `<span class="stat-chip">${esc(s)}</span>`).join('')}</div>`
        : '';
      return `
        <button class="pick-card ${on ? 'is-picked' : ''}" type="button" data-sim-toggle="${kind}" data-sim-id="${esc(it.id)}">
          <img src="${esc(it.icon)}" alt="${esc(it.name)}" decoding="async">
          <div class="pick-info">
            <div class="pick-top">
              <span class="pick-name">${esc(it.name)}</span>
              <span class="pick-status">${on ? '✓ 已装上' : '+ 装上'}</span>
            </div>
            ${statsHtml}
            <div class="pick-desc">${esc(it.desc)}</div>
          </div>
        </button>`;
    }).join('');
  }

  // ---------------- 玫瑰金丝绒详情弹窗 ----------------
  function openCardModal(kind, id) {
    const item = kind === 'equip' ? equipById[id] : kind === 'func' ? funcById[id] : skillById[id];
    if (!item) return;

    const hero = DATA.heroes.find(h => h.id === state.heroId) || DATA.heroes[0];
    const isSkill = kind === 'skill';
    const badges = kind === 'equip'
      ? `${catTag(item.cat)}<span class="tag-pill tag-purple">高级装备卡</span>`
      : kind === 'func'
        ? `${tierTag(item.tier)}${item.special ? '<span class="tag-pill tag-foil">特殊机制卡</span>' : ''}`
        : `<span class="tag-pill tag-foil">${esc(item.tag)}</span><span class="tag-pill tag-blue">冷却 ${esc(item.cd)}</span>`;

    const statsHtml = kind === 'equip'
      ? `<div class="md-stats">${item.stats.map(st => `<span class="stat-chip">${esc(st)}</span>`).join('')}</div>`
      : '';

    const specialHtml = item.special ? `
      <div class="md-special-box">
        <div><strong>✦ 人话解读：</strong>${esc(item.special.detail)}</div>
        <div style="margin-top:6px"><strong>✦ 神级搭配：</strong>${esc(item.special.combo)}</div>
        <div style="margin-top:6px"><strong>⚠ 避坑提醒：</strong>${esc(item.special.avoid)}</div>
      </div>` : '';

    const tipText = item.tip || (
      item.tier === '至臻'
        ? '至臻彩卡属于决定整局强度的核心质变卡，可点下方「装入模拟器」直接看面板数值变化。'
        : item.tier === '高级'
          ? '高级紫卡性价比极高，能稳定补齐暴击、吸血、生存或冷却循环。'
          : '中级蓝卡前期过渡顺手，注意同名卡在不同品阶下数值不同哦。'
    );

    const simBtnHtml = !isSkill ? (() => {
      const on = isItemEquipped(kind, id);
      return `
        <div class="modal-action-bar">
          <button class="silk-pill ${on ? '' : 'active'}" type="button" data-modal-sim-kind="${kind}" data-modal-sim-id="${esc(id)}">
            ${on ? `✓ 已装给「${esc(hero.name)}」（点此卸下）` : `+ 装给「${esc(hero.name)}」看属性变化`}
          </button>
        </div>`;
    })() : '';

    const matchedHeroes = heroesUsing(kind, id);
    const heroesHtml = matchedHeroes.length ? `
      <div class="md-heroes">
        <div class="md-desc-label">推荐搭配英雄（点击直达展台与模拟器）</div>
        <div class="md-hero-list">
          ${matchedHeroes.map(h => `
            <button class="hero-jump-chip" type="button" data-jump-hero="${esc(h.id)}">
              <img src="${esc(h.avatar)}" alt="">
              <span>${esc(h.name)}</span>
            </button>`).join('')}
        </div>
      </div>` : '';

    $('#modal-body').innerHTML = `
      <div class="md-head">
        <img class="${isSkill ? 'is-round' : ''}" src="${esc(item.icon)}" alt="${esc(item.name)}">
        <div>
          <h3 class="md-title" id="modal-title">${esc(item.name)}</h3>
          <div class="ac-badges">${badges}</div>
        </div>
      </div>
      ${statsHtml}
      <div class="md-desc-label">游戏实机效果原文</div>
      <div class="md-desc">${esc(item.desc)}</div>
      <div class="md-tip"><strong>给大宝的小建议</strong>${esc(tipText)}</div>
      ${specialHtml}
      ${simBtnHtml}
      ${heroesHtml}
    `;

    $('#card-modal').classList.remove('hidden');
  }

  function closeModal() {
    $('#card-modal').classList.add('hidden');
  }

  // ---------------- 全局检索 ----------------
  function renderSearch(q) {
    const term = q.trim().toLowerCase();
    $('#btn-clear-search').classList.toggle('hidden', !term);
    const view = $('#search-view');
    if (!term) {
      view.classList.add('hidden');
      return;
    }

    const hits = [];
    DATA.heroes.forEach(h => {
      const hay = `${h.name} ${h.role} ${h.subRole} ${h.summary} ${h.skills.map(s => s.name + s.desc).join(' ')}`.toLowerCase();
      if (hay.includes(term)) hits.push({ kind: 'hero', item: h });
    });
    DATA.equipCards.forEach(e => {
      const hay = `${e.name} ${e.cat} ${e.stats.join(' ')} ${e.desc} ${e.tip}`.toLowerCase();
      if (hay.includes(term)) hits.push({ kind: 'equip', item: e });
    });
    DATA.funcCards.forEach(f => {
      const sp = f.special ? `${f.special.short} ${f.special.detail}` : '';
      const hay = `${f.name} ${f.tier} ${f.desc} ${sp}`.toLowerCase();
      if (hay.includes(term)) hits.push({ kind: 'func', item: f });
    });
    DATA.hyperSkills.forEach(s => {
      const hay = `${s.name} ${s.tag} ${s.desc} ${s.tip}`.toLowerCase();
      if (hay.includes(term)) hits.push({ kind: 'skill', item: s });
    });

    $('#search-count').textContent = `共 ${hits.length} 条`;
    if (!hits.length) {
      $('#search-grid').innerHTML = `<div class="atelier-card"><div class="ac-desc">没有找到「${esc(q)}」，可以试试「吸血」「护盾」「暴击」「鸡肋」「二刀流」「穿透」等词。</div></div>`;
    } else {
      $('#search-grid').innerHTML = hits.slice(0, 60).map(({ kind, item }) => {
        const img = kind === 'hero' ? item.avatar : item.icon;
        const badge = kind === 'hero'
          ? `<span class="tag-pill tag-foil">英雄 · ${esc(item.role)}</span>`
          : kind === 'equip' ? catTag(item.cat)
            : kind === 'func' ? tierTag(item.tier)
              : `<span class="tag-pill tag-foil">超燃技 · ${esc(item.tag)}</span>`;
        const desc = kind === 'hero' ? item.summary : item.desc;
        return `
          <div class="atelier-card" role="button" tabindex="0" data-search-kind="${kind}" data-search-id="${esc(item.id)}">
            <div class="ac-head">
              <img class="ac-icon ${kind === 'skill' ? 'is-round' : ''}" src="${esc(img)}" alt="${esc(item.name)}">
              <div class="ac-meta">
                <div class="ac-name">${esc(item.name)}</div>
                <div class="ac-badges">${badge}</div>
              </div>
            </div>
            <div class="ac-desc">${esc(desc)}</div>
          </div>`;
      }).join('');
    }
    view.classList.remove('hidden');
  }

  // ---------------- 事件绑定 ----------------
  function bindEvents() {
    $('#brand-home').addEventListener('click', () => {
      $('#global-search').value = '';
      renderSearch('');
      switchTab('heroes');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $$('.chapter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $('#global-search').value = '';
        renderSearch('');
        switchTab(btn.dataset.tab);
      });
    });

    // Simulator level & presets
    $('#sim-level-slider').addEventListener('input', e => {
      const build = getBuild(state.heroId);
      build.level = Number(e.target.value);
      renderSimulator();
    });

    $$('.lv-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const build = getBuild(state.heroId);
        build.level = Number(btn.dataset.setLv);
        renderSimulator();
      });
    });

    $('#btn-sim-apply-rec').addEventListener('click', () => {
      const hero = DATA.heroes.find(h => h.id === state.heroId) || DATA.heroes[0];
      const build = getBuild(hero.id);
      build.equips = hero.recEquips.slice(0, 6);
      build.funcs = hero.recFuncs.slice(0, 6);
      renderSimulator();
      showToast(`已为「${hero.name}」填入推荐配装！`);
    });

    $('#btn-sim-clear').addEventListener('click', () => {
      const hero = DATA.heroes.find(h => h.id === state.heroId) || DATA.heroes[0];
      const build = getBuild(hero.id);
      build.equips = [];
      build.funcs = [];
      renderSimulator();
      showToast(`已清空「${hero.name}」的装备与功能卡`);
    });

    $('#btn-sim-save').addEventListener('click', () => {
      const hero = DATA.heroes.find(h => h.id === state.heroId) || DATA.heroes[0];
      const build = getBuild(hero.id);
      const myCount = state.savedBuilds.filter(s => s.heroId === hero.id).length;
      const item = {
        id: 'sb_' + Date.now(),
        heroId: hero.id,
        name: `${hero.name} · 方案 ${myCount + 1}`,
        level: build.level,
        equips: [...build.equips],
        funcs: [...build.funcs]
      };
      state.savedBuilds.unshift(item);
      persistSavedBuilds(state.savedBuilds);
      renderSimulator();
      showToast(`已保存「${item.name}」，可随时载入或点「对比」看差值！`);
    });

    $('#btn-cmp-rec').addEventListener('click', () => {
      state.compareRef = state.compareRef === 'rec' ? null : 'rec';
      renderSimulator();
      if (state.compareRef) {
        $('#sim-compare-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    $('#btn-close-cmp').addEventListener('click', () => {
      state.compareRef = null;
      renderSimulator();
    });

    $('#dummy-presets').addEventListener('click', e => {
      const btn = e.target.closest('[data-dummy]');
      if (!btn) return;
      const p = DUMMY_PRESETS[btn.dataset.dummy];
      if (!p) return;
      state.dummyPreset = btn.dataset.dummy;
      state.dummyHp = p.hp;
      state.dummyArmor = p.armor;
      state.dummyMr = p.mr;
      renderSimulator();
    });

    $('#dummy-def-slider').addEventListener('input', e => {
      const v = Number(e.target.value);
      state.dummyPreset = 'custom';
      state.dummyArmor = v;
      state.dummyMr = Math.round(v * 0.8);
      renderSimulator();
    });

    $('#guide-section-filters').addEventListener('click', e => {
      const btn = e.target.closest('[data-gsec]');
      if (!btn) return;
      state.guideSec = btn.dataset.gsec;
      $$('#guide-section-filters .silk-pill').forEach(p => p.classList.toggle('active', p === btn));
      renderGuide();
    });

    $('#btn-open-eq-picker').addEventListener('click', () => openPicker('equip'));
    $('#btn-open-fc-picker').addEventListener('click', () => openPicker('func'));
    $('#btn-close-picker').addEventListener('click', closePicker);
    $('#picker-modal').addEventListener('click', e => {
      if (e.target === $('#picker-modal')) closePicker();
    });
    $('#picker-filters').addEventListener('click', e => {
      const btn = e.target.closest('[data-pick-filter]');
      if (!btn) return;
      state.pickerFilter = btn.dataset.pickFilter;
      $$('#picker-filters .silk-pill').forEach(p => p.classList.toggle('active', p === btn));
      renderPickerGrid();
    });
    $('#picker-search').addEventListener('input', e => {
      state.pickerQuery = e.target.value;
      renderPickerGrid();
    });

    $('#sim-toast').addEventListener('click', () => {
      const el = $('#sim-toast');
      el.classList.add('hidden');
      if (el.dataset.jumpSim === '1') {
        switchTab('heroes');
        setTimeout(() => {
          const wb = $('#sim-workbench');
          if (wb) wb.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    });

    $('#hero-role-filters').addEventListener('click', e => {
      const btn = e.target.closest('.silk-pill');
      if (!btn) return;
      state.heroRole = btn.dataset.role;
      $$('#hero-role-filters .silk-pill').forEach(p => p.classList.toggle('active', p === btn));
      renderHeroes();
    });

    $('#hero-gallery').addEventListener('click', e => {
      const card = e.target.closest('[data-select-hero]');
      if (!card) return;
      const h = DATA.heroes.find(x => x.id === card.dataset.selectHero);
      if (!h) return;
      state.heroId = h.id;
      state.heroSkillIdx = h.mainSkillIdx ?? 1;
      renderHeroes();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('#hero-skill-pills').addEventListener('click', e => {
      const btn = e.target.closest('[data-skill-idx]');
      if (!btn) return;
      state.heroSkillIdx = Number(btn.dataset.skillIdx);
      renderHeroes();
    });

    $('#equip-cat-filters').addEventListener('click', e => {
      const btn = e.target.closest('.silk-pill');
      if (!btn) return;
      state.equipCat = btn.dataset.cat;
      $$('#equip-cat-filters .silk-pill').forEach(p => p.classList.toggle('active', p === btn));
      renderEquips();
    });

    $('#func-tier-filters').addEventListener('click', e => {
      const btn = e.target.closest('.silk-pill');
      if (!btn) return;
      state.funcTier = btn.dataset.tier;
      $$('#func-tier-filters .silk-pill').forEach(p => p.classList.toggle('active', p === btn));
      renderCards();
    });

    // Global delegation
    document.body.addEventListener('click', e => {
      const loadBtn = e.target.closest('[data-load-saved]');
      if (loadBtn) {
        const s = state.savedBuilds.find(x => x.id === loadBtn.dataset.loadSaved);
        if (s) {
          const b = getBuild(state.heroId);
          b.level = s.level;
          b.equips = [...s.equips];
          b.funcs = [...s.funcs];
          renderSimulator();
          showToast(`已载入「${s.name}」`);
        }
        return;
      }
      const cmpBtn = e.target.closest('[data-cmp-saved]');
      if (cmpBtn) {
        const sid = cmpBtn.dataset.cmpSaved;
        state.compareRef = state.compareRef === sid ? null : sid;
        renderSimulator();
        if (state.compareRef) {
          $('#sim-compare-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        return;
      }
      const delBtn = e.target.closest('[data-del-saved]');
      if (delBtn) {
        const sid = delBtn.dataset.delSaved;
        state.savedBuilds = state.savedBuilds.filter(x => x.id !== sid);
        if (state.compareRef === sid) state.compareRef = null;
        persistSavedBuilds(state.savedBuilds);
        renderSimulator();
        return;
      }
      const simBtn = e.target.closest('[data-sim-toggle]');
      if (simBtn) {
        e.stopPropagation();
        toggleSimItem(simBtn.dataset.simToggle, simBtn.dataset.simId);
        return;
      }
      const modalSimBtn = e.target.closest('[data-modal-sim-kind]');
      if (modalSimBtn) {
        e.stopPropagation();
        toggleSimItem(modalSimBtn.dataset.modalSimKind, modalSimBtn.dataset.modalSimId);
        openCardModal(modalSimBtn.dataset.modalSimKind, modalSimBtn.dataset.modalSimId);
        return;
      }
      const openPick = e.target.closest('[data-open-picker]');
      if (openPick) {
        openPicker(openPick.dataset.openPicker);
        return;
      }
      const openBtn = e.target.closest('[data-open-kind]');
      if (openBtn) {
        openCardModal(openBtn.dataset.openKind, openBtn.dataset.openId);
        return;
      }
      const jmp = e.target.closest('[data-jump-hero]');
      if (jmp) {
        const h = DATA.heroes.find(x => x.id === jmp.dataset.jumpHero);
        if (!h) return;
        closeModal();
        state.heroId = h.id;
        state.heroSkillIdx = h.mainSkillIdx ?? 1;
        switchTab('heroes');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const sr = e.target.closest('[data-search-kind]');
      if (sr) {
        const kind = sr.dataset.searchKind;
        const id = sr.dataset.searchId;
        if (kind === 'hero') {
          $('#global-search').value = '';
          renderSearch('');
          state.heroId = id;
          const h = DATA.heroes.find(x => x.id === id);
          state.heroSkillIdx = h ? (h.mainSkillIdx ?? 1) : 1;
          switchTab('heroes');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          openCardModal(kind, id);
        }
      }
    });

    $('#btn-close-modal').addEventListener('click', closeModal);
    $('#card-modal').addEventListener('click', e => {
      if (e.target === $('#card-modal')) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeModal();
        closePicker();
      }
    });

    $('#global-search').addEventListener('input', e => renderSearch(e.target.value));
    $('#btn-clear-search').addEventListener('click', () => {
      $('#global-search').value = '';
      renderSearch('');
      $('#global-search').focus();
    });
    $('#btn-exit-search').addEventListener('click', () => {
      $('#global-search').value = '';
      renderSearch('');
    });
  }

  // ---------------- 启动 ----------------
  initTheme();
  initStardust();
  bindEvents();
  renderHeroes();

  if ('serviceWorker' in navigator) {
    const isLocal = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
    if (isLocal) {
      navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => r.unregister())).catch(() => {});
      if (window.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
    } else {
      navigator.serviceWorker.register('./sw.js?v=8.0').then(reg => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }
  }
})();
