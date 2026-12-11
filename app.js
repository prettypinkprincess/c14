/* ============================================================
   ASCEND — Personal System
   An original progression-fantasy style self-improvement app.
   No external dependencies. Persists to localStorage. PWA-ready.
   ============================================================ */
(() => {
  "use strict";

  const STORAGE_KEY = "ascend-system-v1";
  const SOUND_KEY = "ascend-sound-v1";
  const THEME_KEY = "ascend-theme-v1";

  /* ---------- Difficulty tiers ---------- */
  const TIERS = {
    F: { xp: 20, gold: 10, stat: 14 },
    E: { xp: 38, gold: 18, stat: 22 },
    D: { xp: 64, gold: 32, stat: 34 },
    C: { xp: 105, gold: 55, stat: 50 },
    B: { xp: 170, gold: 90, stat: 72 },
    A: { xp: 270, gold: 150, stat: 100 },
    S: { xp: 430, gold: 240, stat: 140 },
  };
  const TIER_ORDER = ["F", "E", "D", "C", "B", "A", "S"];

  /* ---------- Weekly Raid ---------- */
  const RAID_NAMES = [
    "The Gluttonous Maw", "Hollow Sentinel", "Ashen Tyrant", "Void Stalker",
    "Crimson Behemoth", "Frost Warden", "Ebon Colossus", "Tempest Maw",
  ];
  const RAID_DMG = { F: 10, E: 18, D: 30, C: 50, B: 80, A: 130, S: 200 };

  /* ---------- Motivational transmissions (original lines) ---------- */
  const QUOTES = [
    { text: "The weak wait for strength. The awakened forge it, one quest at a time.", by: "The System" },
    { text: "Every level you hold was once a threshold you thought you'd never cross.", by: "The System" },
    { text: "Discipline is the only magic that never runs out of mana.", by: "The Awakened Codex" },
    { text: "A single cleared objective is a small victory. A thousand of them is a legend.", by: "The System" },
    { text: "Your limits are just unread tutorials.", by: "Hunter's Creed" },
    { text: "The dungeon doesn't get easier. You get stronger.", by: "The System" },
    { text: "Rest is part of the grind. Even the System recharges.", by: "The Awakened Codex" },
    { text: "You don't need a miracle. You need a routine you refuse to break.", by: "Hunter's Creed" },
    { text: "Progress is silent. It shows up later, wearing the shape of a new you.", by: "The System" },
    { text: "Fear is just an unleveled skill. Train it.", by: "The Awakened Codex" },
    { text: "The hardest boss is the version of you that quit yesterday.", by: "Hunter's Creed" },
    { text: "Small stats compound. So do small excuses. Choose your multiplier.", by: "The System" },
    { text: "Win the morning and the day negotiates on your terms.", by: "The Awakened Codex" },
    { text: "No one claps for the rep you didn't do. Do it anyway.", by: "Hunter's Creed" },
    { text: "A missed day is a lesson, not a sentence. Log back in tomorrow.", by: "The System" },
    { text: "You are the protagonist of a story still being written. Write boldly.", by: "The Awakened Codex" },
    { text: "Energy follows action. Start moving and the path appears.", by: "Hunter's Creed" },
    { text: "The System rewards consistency, not perfection.", by: "The System" },
    { text: "Every expert was once a Level 1 who didn't quit.", by: "The Awakened Codex" },
    { text: "Carry the quests you can. Drop the ones you can't. Keep walking.", by: "Hunter's Creed" },
    { text: "Strength is built in the reps nobody filmed.", by: "The System" },
    { text: "Your future self is watching. Make the choice they'd thank you for.", by: "The Awakened Codex" },
    { text: "A raid looks impossible until it's defeated. Then it's just Tuesday.", by: "Hunter's Creed" },
    { text: "Show up. That alone defeats most of your competition.", by: "The System" },
  ];

  function renderQuote() {
    const idx = Math.floor(Date.now() / 86400000) % QUOTES.length;
    const q = QUOTES[idx];
    $("#quoteText").textContent = q.text;
    $("#quoteAuthor").textContent = "— " + q.by;
  }

  /* ---------- Stats ---------- */
  const STAT_DEFS = [
    { key: "str", name: "Strength", icon: "💪" },
    { key: "vit", name: "Vitality", icon: "❤️" },
    { key: "agi", name: "Agility", icon: "⚡" },
    { key: "int", name: "Intellect", icon: "🧠" },
    { key: "per", name: "Perception", icon: "👁️" },
    { key: "wil", name: "Willpower", icon: "🔥" },
  ];

  /* ---------- Default daily quests ---------- */
  const DEFAULT_DAILIES = [
    { title: "Physical Training", stat: "str", tier: "F", desc: "30 min of movement or exercise" },
    { title: "Deep Study", stat: "int", tier: "F", desc: "30 min learning something new" },
    { title: "Mindful Reset", stat: "per", tier: "F", desc: "10 min meditation or breathing" },
    { title: "Hydration", stat: "vit", tier: "F", desc: "Drink 8 glasses of water" },
    { title: "Discipline Hour", stat: "wil", tier: "E", desc: "Work on your hardest task first" },
  ];

  /* ---------- Default shop rewards ---------- */
  const DEFAULT_REWARDS = [
    { title: "Episode of a show", cost: 60 },
    { title: "Favorite snack", cost: 80 },
    { title: "Gaming hour", cost: 120 },
    { title: "Coffee treat", cost: 70 },
    { title: "Skip one chore", cost: 200 },
  ];

  /* ---------- Achievements ---------- */
  const ACHIEVEMENTS = [
    { id: "first", icon: "🩸", title: "First Blood", desc: "Clear your first objective" },
    { id: "all_daily", icon: "✅", title: "On Schedule", desc: "Clear every daily quest in a day" },
    { id: "streak7", icon: "🔥", title: "Week of Steel", desc: "Reach a 7-day streak" },
    { id: "streak30", icon: "🌋", title: "Unstoppable", desc: "Reach a 30-day streak" },
    { id: "lvl10", icon: "⬆️", title: "Ascendant", desc: "Reach level 10" },
    { id: "lvl25", icon: "👑", title: "Elite", desc: "Reach level 25" },
    { id: "centurion", icon: "💯", title: "Centurion", desc: "Complete 100 objectives total" },
    { id: "tycoon", icon: "💰", title: "Tycoon", desc: "Hold 1,000 gold at once" },
    { id: "raider", icon: "⚔️", title: "Raid Breaker", desc: "Defeat a Weekly Raid boss" },
  ];

  const RANKS = [
    { min: 1, rank: "E", color: "#7c8db0" },
    { min: 5, rank: "D", color: "#4dffa6" },
    { min: 10, rank: "C", color: "#46e0ff" },
    { min: 20, rank: "B", color: "#a877ff" },
    { min: 35, rank: "A", color: "#ffcf5c" },
    { min: 50, rank: "S", color: "#ff5c7a" },
  ];

  /* ---------- Utility ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const todayStr = () => new Date().toISOString().slice(0, 10);
  const yesterdayStr = () => {
    const d = new Date(); d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  };
  const uid = () => Math.random().toString(36).slice(2, 9);

  const xpForLevel = (lvl) => Math.round(100 * Math.pow(lvl, 1.25));
  const statXpFor = (statLvl) => 50 + statLvl * 25;

  function rankFor(level) {
    let r = RANKS[0];
    for (const x of RANKS) if (level >= x.min) r = x;
    return r;
  }

  /* ---------- State ---------- */
  let state = null;
  let soundOn = localStorage.getItem(SOUND_KEY) !== "off";
  let theme = localStorage.getItem(THEME_KEY) || "dark";

  function freshState() {
    const stats = {};
    STAT_DEFS.forEach((s) => (stats[s.key] = { level: 1, value: 10, xp: 0 }));
    return {
      player: {
        name: "Hunter",
        class: "The Awakened",
        level: 1,
        xp: 0,
        gold: 0,
        points: 0,
        streak: 0,
        totalCompleted: 0,
        lastActiveDate: null,
        lastDaily: todayStr(),
      },
      stats,
      dailies: DEFAULT_DAILIES.map((d) => ({ ...d, id: uid(), done: false })),
      missions: [],
      rewards: DEFAULT_REWARDS.map((r) => ({ ...r, id: uid() })),
      achievements: ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false })),
      raid: null,
      log: [],
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = migrate(parsed);
      } else {
        state = freshState();
      }
    } catch (e) {
      console.warn("Load failed, starting fresh", e);
      state = freshState();
    }
  }

  function migrate(s) {
    // Ensure all expected fields exist
    const base = freshState();
    const merged = { ...base, ...s };
    merged.player = { ...base.player, ...(s.player || {}) };
    merged.stats = { ...base.stats, ...(s.stats || {}) };
    merged.achievements = base.achievements.map((a) => {
      const found = (s.achievements || []).find((x) => x.id === a.id);
      return { ...a, unlocked: found ? found.unlocked : false };
    });
    merged.dailies = Array.isArray(s.dailies) && s.dailies.length ? s.dailies : base.dailies;
    merged.missions = Array.isArray(s.missions) ? s.missions : [];
    merged.rewards = Array.isArray(s.rewards) && s.rewards.length ? s.rewards : base.rewards;
    merged.raid = s.raid && typeof s.raid === "object" ? s.raid : null;
    merged.log = Array.isArray(s.log) ? s.log : [];
    if (!merged.player.points && merged.player.points !== 0) merged.player.points = 0;
    return merged;
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.warn(e); }
  }

  /* ---------- Logging ---------- */
  function log(msg, kind = "") {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    state.log.unshift({ time, msg, kind });
    if (state.log.length > 60) state.log.length = 60;
  }

  /* ---------- Speech (System voice, original lines) ---------- */
  let voice = null;
  function speechSupported() {
    return typeof window !== "undefined" && window.speechSynthesis &&
           typeof window.speechSynthesis.getVoices === "function";
  }
  function pickVoice() {
    if (!speechSupported()) return;
    const voices = window.speechSynthesis.getVoices();
    voice = voices.find((v) => /en[-_]GB/i.test(v.lang)) ||
            voices.find((v) => /^en/i.test(v.lang)) || null;
  }
  if (speechSupported()) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }
  function say(text) {
    if (!soundOn || !speechSupported()) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.rate = 1.02; u.pitch = 0.95; u.volume = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) { /* noop */ }
  }

  // Speak the daily quote on launch/refresh. Browsers may block speech until a
  // user gesture, so we track actual start and retry on the first interaction.
  let bootQuoteSpoken = false;
  function speakBootQuote() {
    if (bootQuoteSpoken || !soundOn || !speechSupported()) return;
    const p = state.player;
    const dailyQuote = QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length];
    const line = p.level > 1 || p.totalCompleted > 0
      ? `Welcome back, ${p.name}. Today's transmission: ${dailyQuote.text}`
      : `The System has chosen you. Your first transmission: ${dailyQuote.text}`;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(line);
      if (voice) u.voice = voice;
      u.rate = 1.02; u.pitch = 0.95; u.volume = 0.9;
      u.onstart = () => { bootQuoteSpoken = true; };
      window.speechSynthesis.speak(u);
    } catch (e) { /* noop */ }
  }

  /* ---------- Float popups ---------- */
  function floatText(text, kind = "") {
    const layer = $("#floatLayer");
    const el = document.createElement("div");
    el.className = "float " + kind;
    el.textContent = text;
    el.style.left = 30 + Math.random() * 40 + "%";
    el.style.top = 45 + Math.random() * 20 + "%";
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  /* ---------- WebAudio sound effects (no assets) ---------- */
  let audioCtx = null;
  function sfx(kind) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const ctx = audioCtx, now = ctx.currentTime;
      const notes = kind === "level" ? [523, 659, 784, 1046]
        : kind === "rank" ? [659, 880, 1175]
        : kind === "point" ? [932]
        : [660, 880];
      notes.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle"; o.frequency.value = f;
        const t = now + i * 0.09;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + 0.22);
      });
    } catch (e) { /* noop */ }
  }

  /* ---------- Celebration overlay ---------- */
  let celTimer = null;
  function showCelebrate(text, rank, sub, kind) {
    const el = $("#celebrate");
    $("#celText").textContent = text;
    $("#celRank").textContent = rank || "";
    $("#celSub").textContent = sub || "";
    el.className = "celebrate " + (kind || "");
    el.classList.remove("hidden");
    void el.offsetWidth; // force reflow so the animation restarts
    el.classList.add("show");
    clearTimeout(celTimer);
    celTimer = setTimeout(() => {
      el.classList.remove("show");
      el.classList.add("hidden");
    }, 2000);
  }

  /* ============================================================
     CORE ACTIONS
     ============================================================ */
  function grantXP(amount) {
    const p = state.player;
    const oldRank = rankFor(p.level).rank;
    p.xp += amount;
    let leveled = 0;
    while (p.xp >= xpForLevel(p.level)) {
      p.xp -= xpForLevel(p.level);
      p.level += 1;
      leveled += 1;
    }
    if (leveled > 0) {
      p.points += 3 * leveled;
      const newRank = rankFor(p.level).rank;
      log(`Level up! You are now level ${p.level}. (+${3 * leveled} points)`, "lvl");
      floatText(`LEVEL ${p.level}`, "lvl");
      say(`Level up. You have grown stronger. Level ${p.level} reached.`);
      sfx("level");
      showCelebrate(`LEVEL ${p.level}`, newRank, `+${3 * leveled} attribute points`, "level");
      if (newRank !== oldRank) {
        setTimeout(() => {
          showCelebrate("RANK UP", newRank, `You are now Rank ${newRank}`, "rank");
          sfx("rank");
          say(`Rank up. You have ascended to Rank ${newRank}.`);
        }, 2100);
      }
      checkAchievements();
    }
  }

  function allocatePoint(statKey) {
    const p = state.player;
    const s = state.stats[statKey];
    if (!s || p.points <= 0) return;
    p.points -= 1;
    s.value += 1;
    const name = (STAT_DEFS.find((x) => x.key === statKey) || {}).name || statKey;
    log(`Allocated 1 point to ${name}.`, "lvl");
    floatText(`+1 ${name}`, "lvl");
    sfx("point");
    save(); renderHUD(); renderStats(); bumpStat(statKey);
  }

  function grantStat(statKey, amount) {
    const s = state.stats[statKey];
    if (!s) return;
    s.xp += amount;
    while (s.xp >= statXpFor(s.level)) {
      s.xp -= statXpFor(s.level);
      s.level += 1;
      s.value += 2;
    }
  }

  function touchStreak() {
    const p = state.player;
    const t = todayStr();
    if (p.lastActiveDate === t) return;
    if (p.lastActiveDate === yesterdayStr()) p.streak += 1;
    else p.streak = 1;
    p.lastActiveDate = t;
  }

  function completeDaily(daily) {
    if (daily.done) return;
    daily.done = true;
    const tier = TIERS[daily.tier] || TIERS.F;
    touchStreak();
    state.player.totalCompleted += 1;
    grantXP(tier.xp);
    state.player.gold += tier.gold;
    grantStat(daily.stat, tier.stat);
    dealRaidDamage(daily.tier);
    log(`Objective cleared: ${daily.title} (+${tier.xp} XP, +${tier.gold} gold)`, "good");
    floatText(`+${tier.xp} XP`);
    sfx("complete");
    say(`Objective cleared. ${daily.title} complete.`);
    checkDailyAllDone();
    checkAchievements();
    save(); renderAll();
  }

  function uncompleteDaily(daily) {
    if (!daily.done) return;
    daily.done = false;
    const tier = TIERS[daily.tier] || TIERS.F;
    state.player.xp = Math.max(0, state.player.xp - tier.xp);
    state.player.gold = Math.max(0, state.player.gold - tier.gold);
    state.player.totalCompleted = Math.max(0, state.player.totalCompleted - 1);
    log(`Objective reopened: ${daily.title}`);
    save(); renderAll();
  }

  function completeMission(m) {
    if (m.done) return;
    m.done = true;
    const tier = TIERS[m.tier] || TIERS.F;
    touchStreak();
    state.player.totalCompleted += 1;
    grantXP(tier.xp);
    state.player.gold += tier.gold;
    grantStat(m.stat, tier.stat);
    dealRaidDamage(m.tier);
    log(`Mission complete: ${m.title} (+${tier.xp} XP, +${tier.gold} gold)`, "good");
    floatText(`+${tier.xp} XP`);
    sfx("complete");
    say(`Mission complete. ${m.title}.`);
    checkAchievements();
    save(); renderAll();
    // Auto-remove completed mission shortly after
    setTimeout(() => {
      state.missions = state.missions.filter((x) => x.id !== m.id);
      save(); renderMissions();
    }, 1400);
  }

  function checkDailyAllDone() {
    const all = state.dailies.every((d) => d.done);
    if (all && state.dailies.length) {
      log("All daily quests cleared. Flawless execution.", "good");
      say("All daily objectives cleared. The System commends you.");
      unlock("all_daily");
    }
  }

  function buyReward(r) {
    if (state.player.gold < r.cost) {
      say("Insufficient gold for that reward.");
      floatText("Not enough gold", "gold");
      return;
    }
    state.player.gold -= r.cost;
    log(`Reward claimed: ${r.title} (-${r.cost} gold)`, "gold");
    floatText(`-${r.cost} ◆`, "gold");
    say(`Reward granted. Enjoy your ${r.title}.`);
    checkAchievements();
    save(); renderAll();
  }

  function unlock(id) {
    const a = state.achievements.find((x) => x.id === id);
    if (a && !a.unlocked) {
      a.unlocked = true;
      log(`Achievement unlocked: ${a.title}`, "lvl");
      floatText("ACHIEVEMENT", "lvl");
      say(`Achievement unlocked. ${a.title}.`);
      renderAchievements();
      return true;
    }
    return false;
  }

  function checkAchievements() {
    const p = state.player;
    if (p.totalCompleted >= 1) unlock("first");
    if (p.streak >= 7) unlock("streak7");
    if (p.streak >= 30) unlock("streak30");
    if (p.level >= 10) unlock("lvl10");
    if (p.level >= 25) unlock("lvl25");
    if (p.totalCompleted >= 100) unlock("centurion");
    if (p.gold >= 1000) unlock("tycoon");
  }

  /* ============================================================
     WEEKLY RAID
     ============================================================ */
  function weekStartStr() {
    const d = new Date();
    const day = (d.getDay() + 6) % 7; // Monday = 0
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
  }

  function initRaid() {
    const ws = weekStartStr();
    if (!state.raid || state.raid.weekStart !== ws) {
      const name = RAID_NAMES[Math.floor(Math.random() * RAID_NAMES.length)];
      const maxHp = 500;
      state.raid = {
        id: uid(), name, maxHp, hp: maxHp,
        rewardXp: 300, rewardGold: 150, weekStart: ws, cleared: false,
      };
    }
  }

  function dealRaidDamage(tierKey) {
    const r = state.raid;
    if (!r || r.cleared) return;
    r.hp = Math.max(0, r.hp - (RAID_DMG[tierKey] || 10));
    if (r.hp <= 0) {
      r.cleared = true;
      grantXP(r.rewardXp);
      state.player.gold += r.rewardGold;
      log(`Raid boss "${r.name}" defeated! (+${r.rewardXp} XP, +${r.rewardGold} gold)`, "lvl");
      floatText("RAID CLEARED", "lvl");
      say(`The raid boss is defeated. Outstanding work, Hunter.`);
      unlock("raider");
    }
  }

  function renderRaid() {
    const r = state.raid;
    if (!r) return;
    $("#raidName").textContent = r.cleared ? `${r.name} — DEFEATED` : r.name;
    const pct = Math.max(0, Math.min(100, (1 - r.hp / r.maxHp) * 100));
    $("#raidHpFill").style.width = pct + "%";
    $("#raidHpText").textContent = r.cleared ? "CLEARED" : `${r.maxHp - r.hp} / ${r.maxHp}`;
    $("#raidReward").textContent = `+${r.rewardXp} XP · +${r.rewardGold} ◆`;
    $("#raidPanel").classList.toggle("cleared", r.cleared);
    updateRaidTimer();
  }

  function updateRaidTimer() {
    const r = state.raid;
    if (!r) return;
    const now = new Date();
    const dow = (now.getDay() + 6) % 7; // Monday = 0
    const daysLeft = 7 - dow;
    const el = $("#raidTimer");
    if (el) el.textContent = r.cleared ? "Resets this week" : `${daysLeft}d left`;
  }

  /* ============================================================
     DAILY RESET
     ============================================================ */
  function maybeDailyReset() {
    const t = todayStr();
    initRaid();
    if (state.player.lastDaily !== t) {
      state.dailies.forEach((d) => (d.done = false));
      state.player.lastDaily = t;
      log("A new day begins. Daily objectives refreshed.", "lvl");
      save(); renderAll();
    }
  }

  function updateTimer() {
    const now = new Date();
    const next = new Date(now); next.setDate(now.getDate() + 1); next.setHours(0, 0, 0, 0);
    let diff = Math.max(0, next - now);
    const h = String(Math.floor(diff / 3.6e6)).padStart(2, "0");
    const m = String(Math.floor((diff % 3.6e6) / 6e4)).padStart(2, "0");
    const s = String(Math.floor((diff % 6e4) / 1000)).padStart(2, "0");
    const el = $("#dailyTimer");
    if (el) el.textContent = `Daily reset in ${h}:${m}:${s}`;
  }

  /* ============================================================
     RENDERING
     ============================================================ */
  function renderAll() {
    renderHUD();
    renderStats();
    renderDailies();
    renderMissions();
    renderShop();
    renderAchievements();
    renderRaid();
    renderLog();
  }

  function renderHUD() {
    const p = state.player;
    const r = rankFor(p.level);
    $("#hudLevel").textContent = p.level;
    $("#hudRank").textContent = r.rank;
    $("#hudRank").style.background = `linear-gradient(135deg, ${r.color}, #ffffff55)`;
    const need = xpForLevel(p.level);
    $("#xpText").textContent = `${p.xp} / ${need} XP`;
    $("#xpFill").style.width = Math.min(100, (p.xp / need) * 100) + "%";
    $("#hudGold").textContent = p.gold;
    $("#hudStreak").textContent = p.streak;
    $("#hudPoints").textContent = p.points;
    $("#pointsChip").classList.toggle("zero", p.points <= 0);

    const rankChip = $("#avatarRank");
    rankChip.textContent = r.rank;
    rankChip.style.background = `radial-gradient(circle at 40% 30%, #fff, ${r.color})`;

    $("#playerName").textContent = p.name;
    $("#playerClass").textContent = p.class;
    $("#classLine").textContent = `Class · ${p.class}`;
    $("#tagRank").textContent = `Rank ${r.rank}`;
    $("#tagLevel").textContent = `Level ${p.level}`;
    $("#soundBtn").textContent = soundOn ? "🔊" : "🔇";
  }

  function renderStats() {
    const wrap = $("#stats");
    wrap.innerHTML = "";
    const pts = state.player.points;
    STAT_DEFS.forEach((def) => {
      const s = state.stats[def.key];
      const need = statXpFor(s.level);
      const pct = Math.min(100, (s.xp / need) * 100);
      const el = document.createElement("div");
      el.className = "stat";
      el.dataset.stat = def.key;
      el.innerHTML = `
        <div class="stat-top">
          <span class="stat-name">${def.icon} ${def.name}</span>
          <span class="stat-right">
            <span class="stat-lvl">Lv ${s.level}</span>
            ${pts > 0 ? `<button class="stat-plus" data-act="alloc" title="Allocate +1 to ${def.name}">+</button>` : ""}
          </span>
        </div>
        <div class="stat-val">${s.value}</div>
        <div class="stat-bar"><span style="width:${pct}%"></span></div>`;
      if (pts > 0) {
        el.querySelector('[data-act="alloc"]').addEventListener("click", () => allocatePoint(def.key));
      }
      wrap.appendChild(el);
    });
  }

  function bumpStat(statKey) {
    const el = $(`.stat[data-stat="${statKey}"]`);
    if (el) { el.classList.add("bump"); setTimeout(() => el.classList.remove("bump"), 500); }
  }

  function renderDailies() {
    const list = $("#dailyList");
    list.innerHTML = "";
    const done = state.dailies.filter((d) => d.done).length;
    $("#dailyProgress").textContent = `${done}/${state.dailies.length}`;
    state.dailies.forEach((d) => list.appendChild(questEl(d, "daily")));
  }

  function renderMissions() {
    const list = $("#missionList");
    list.innerHTML = "";
    if (!state.missions.length) {
      list.innerHTML = `<div class="log-entry">No active missions. Add one with + NEW.</div>`;
      return;
    }
    state.missions.forEach((m) => list.appendChild(questEl(m, "mission")));
  }

  function questEl(q, type) {
    const tier = TIERS[q.tier] || TIERS.F;
    const statName = (STAT_DEFS.find((s) => s.key === q.stat) || {}).name || q.stat;
    const el = document.createElement("div");
    el.className = "quest" + (q.done ? " done" : "");
    el.innerHTML = `
      <div class="quest-check" data-act="toggle">✓</div>
      <div class="quest-body">
        <div class="quest-title">${escapeHtml(q.title)}</div>
        <div class="quest-meta">
          <span class="pill diff" style="color:${tierColor(q.tier)}">${q.tier}</span>
          <span class="pill stat">${statName}</span>
          <span class="pill xp">+${tier.xp} XP</span>
          <span class="pill gold">+${tier.gold} ◆</span>
        </div>
        ${q.desc ? `<div class="quest-meta"><span class="muted" style="font-size:11px">${escapeHtml(q.desc)}</span></div>` : ""}
      </div>
      <div class="quest-actions">
        <button class="q-btn" data-act="edit" title="Edit">✏️</button>
        ${type === "mission" ? `<button class="q-btn" data-act="del" title="Delete">🗑️</button>` : ""}
      </div>`;
    el.querySelector('[data-act="toggle"]').addEventListener("click", () => {
      let becameDone = false;
      if (type === "daily") {
        if (q.done) uncompleteDaily(q);
        else { completeDaily(q); becameDone = true; }
      } else if (!q.done) {
        completeMission(q); becameDone = true;
      }
      if (becameDone && q.stat) bumpStat(q.stat);
    });
    el.querySelector('[data-act="edit"]').addEventListener("click", (e) => {
      e.stopPropagation();
      questForm(type, q);
    });
    if (type === "mission") {
      el.querySelector('[data-act="del"]').addEventListener("click", () => {
        state.missions = state.missions.filter((x) => x.id !== q.id);
        save(); renderMissions();
      });
    }
    return el;
  }

  function tierColor(t) {
    return { F: "#7c8db0", E: "#4dffa6", D: "#46e0ff", C: "#a877ff", B: "#ffcf5c", A: "#ff9a5c", S: "#ff5c7a" }[t] || "#7c8db0";
  }

  function renderShop() {
    const list = $("#shopList");
    list.innerHTML = "";
    state.rewards.forEach((r) => {
      const el = document.createElement("div");
      el.className = "reward";
      const afford = state.player.gold >= r.cost;
      el.innerHTML = `
        <div class="reward-title">${escapeHtml(r.title)}</div>
        <div class="reward-cost">${r.cost} ◆</div>
        <button class="reward-buy" ${afford ? "" : "disabled"}>CLAIM</button>`;
      el.querySelector(".reward-buy").addEventListener("click", () => buyReward(r));
      list.appendChild(el);
    });
  }

  function renderAchievements() {
    const wrap = $("#achievements");
    wrap.innerHTML = "";
    state.achievements.forEach((a) => {
      const el = document.createElement("div");
      el.className = "ach" + (a.unlocked ? " unlocked" : "");
      el.textContent = a.icon;
      el.innerHTML += `<div class="ach-tip"><b>${a.title}</b>${escapeHtml(a.desc)}</div>`;
      wrap.appendChild(el);
    });
    const got = state.achievements.filter((a) => a.unlocked).length;
    $("#achCount").textContent = `${got}/${state.achievements.length}`;
  }

  function renderLog() {
    const wrap = $("#log");
    wrap.innerHTML = "";
    if (!state.log.length) {
      wrap.innerHTML = `<div class="log-entry">The System awaits your first action.</div>`;
      return;
    }
    state.log.forEach((e) => {
      const el = document.createElement("div");
      el.className = "log-entry " + (e.kind || "");
      el.innerHTML = `<span class="t">${e.time}</span>${escapeHtml(e.msg)}`;
      wrap.appendChild(el);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ============================================================
     MODALS
     ============================================================ */
  function openModal(title, bodyHtml) {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = bodyHtml;
    $("#modal").classList.remove("hidden");
  }
  function closeModal() { $("#modal").classList.add("hidden"); }

  function questForm(type, existing) {
    const statOpts = STAT_DEFS.map((s) =>
      `<option value="${s.key}" ${existing && existing.stat === s.key ? "selected" : ""}>${s.icon} ${s.name}</option>`
    ).join("");
    const tierOpts = TIER_ORDER.map((t) =>
      `<option value="${t}" ${existing && existing.tier === t ? "selected" : ""}>${t} (${TIERS[t].xp} XP)</option>`
    ).join("");
    const heading = existing
      ? (type === "daily" ? "Edit Daily Quest" : "Edit Mission")
      : (type === "daily" ? "New Daily Quest" : "New Mission");
    openModal(heading, `
      <div class="field">
        <label>Title</label>
        <input id="qTitle" value="${existing ? escapeHtml(existing.title) : ""}" placeholder="Objective title" maxlength="60" />
      </div>
      <div class="field">
        <label>Description (optional)</label>
        <input id="qDesc" value="${existing ? escapeHtml(existing.desc || "") : ""}" placeholder="Short note" maxlength="80" />
      </div>
      <div class="row">
        <div class="field">
          <label>Attribute</label>
          <select id="qStat">${statOpts}</select>
        </div>
        <div class="field">
          <label>Difficulty</label>
          <select id="qTier">${tierOpts}</select>
        </div>
      </div>
      ${existing ? `<button class="btn-danger" id="qDelete" style="margin-top:6px">DELETE</button>` : ""}
      <button class="btn-primary" id="qSubmit">${existing ? "SAVE" : "CREATE"}</button>
    `);
    setTimeout(() => $("#qTitle").focus(), 50);
    $("#qSubmit").addEventListener("click", () => {
      const title = $("#qTitle").value.trim();
      if (!title) { $("#qTitle").focus(); return; }
      const desc = $("#qDesc").value.trim();
      const stat = $("#qStat").value;
      const tier = $("#qTier").value;
      if (existing) {
        existing.title = title; existing.desc = desc; existing.stat = stat; existing.tier = tier;
      } else if (type === "daily") {
        state.dailies.push({ id: uid(), title, desc, stat, tier, done: false });
      } else {
        state.missions.push({ id: uid(), title, desc, stat, tier, done: false });
      }
      log(`${existing ? "Updated" : "New"} ${type}: ${title}`);
      save(); renderAll(); closeModal();
      say(existing ? "Objective updated." : "New objective added to your log.");
    });
    if (existing) {
      $("#qDelete").addEventListener("click", () => {
        if (type === "daily") state.dailies = state.dailies.filter((x) => x.id !== existing.id);
        else state.missions = state.missions.filter((x) => x.id !== existing.id);
        save(); renderAll(); closeModal();
        say("Objective removed.");
      });
    }
  }

  function missionForm() { questForm("mission", null); }

  function rewardForm() {
    openModal("Add Reward", `
      <div class="field">
        <label>Reward name</label>
        <input id="rTitle" placeholder="e.g. Movie night" maxlength="50" />
      </div>
      <div class="field">
        <label>Gold cost</label>
        <input id="rCost" type="number" min="1" value="100" />
      </div>
      <button class="btn-primary" id="rSubmit">ADD REWARD</button>
    `);
    setTimeout(() => $("#rTitle").focus(), 50);
    $("#rSubmit").addEventListener("click", () => {
      const title = $("#rTitle").value.trim();
      const cost = parseInt($("#rCost").value, 10);
      if (!title || !cost || cost < 1) { $("#rTitle").focus(); return; }
      state.rewards.push({ id: uid(), title, cost });
      log(`Reward added to shop: ${title}`);
      save(); renderShop(); closeModal();
    });
  }

  function settingsModal() {
    const p = state.player;
    openModal("System Settings", `
      <div class="field">
        <label>Hunter name</label>
        <input id="sName" value="${escapeHtml(p.name)}" maxlength="24" />
      </div>
      <div class="field">
        <label>Class title</label>
        <input id="sClass" value="${escapeHtml(p.class)}" maxlength="32" />
      </div>
      <div class="row" style="margin-top:6px">
        <button class="btn-ghost" id="sExport">EXPORT</button>
        <button class="btn-ghost" id="sImport">IMPORT</button>
      </div>
      <button class="btn-danger" id="sReset" style="margin-top:6px">RESET ALL PROGRESS</button>
      <button class="btn-primary" id="sSave">SAVE</button>
    `);
    $("#sSave").addEventListener("click", () => {
      p.name = $("#sName").value.trim() || "Hunter";
      p.class = $("#sClass").value.trim() || "The Awakened";
      save(); renderHUD(); closeModal();
    });
    $("#sExport").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "ascend-save.json";
      a.click();
      say("Save data exported.");
    });
    $("#sImport").addEventListener("click", () => {
      const inp = document.createElement("input");
      inp.type = "file"; inp.accept = "application/json";
      inp.onchange = () => {
        const f = inp.files[0]; if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            state = migrate(JSON.parse(reader.result));
            save(); renderAll(); closeModal();
            say("Save data imported.");
          } catch (e) { alert("Invalid save file."); }
        };
        reader.readAsText(f);
      };
      inp.click();
    });
    $("#sReset").addEventListener("click", () => {
      if (confirm("Erase all progress and start over? This cannot be undone.")) {
        localStorage.removeItem(STORAGE_KEY);
        state = freshState();
        save(); renderAll(); closeModal();
        say("System reset. A new journey begins.");
      }
    });
  }

  /* ============================================================
     THEME
     ============================================================ */
  function applyTheme() {
    document.body.dataset.theme = theme;
    const btn = $("#themeBtn");
    if (btn) btn.textContent = theme === "dark" ? "🌙" : "☀️";
  }
  function toggleTheme() {
    theme = theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, theme);
    applyTheme();
    say(theme === "dark" ? "Dark mode engaged." : "Light mode engaged.");
  }

  /* ============================================================
     WIRING
     ============================================================ */
  function wire() {
    $("#addMissionBtn").addEventListener("click", () => questForm("mission", null));
    $("#addDailyBtn").addEventListener("click", () => questForm("daily", null));
    $("#addRewardBtn").addEventListener("click", rewardForm);
    $("#quoteBtn").addEventListener("click", () => {
      const base = Math.floor(Date.now() / 86400000) % QUOTES.length;
      let n;
      do { n = Math.floor(Math.random() * QUOTES.length); } while (n === base && QUOTES.length > 1);
      const q = QUOTES[n];
      $("#quoteText").textContent = q.text;
      $("#quoteAuthor").textContent = "— " + q.by;
      say(q.text);
    });
    $("#themeBtn").addEventListener("click", toggleTheme);
    $("#soundBtn").addEventListener("click", () => {
      soundOn = !soundOn;
      localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
      renderHUD();
      say(soundOn ? "System voice enabled." : "System voice muted.");
    });
    $("#resetBtn").addEventListener("click", settingsModal);
    $("#modalClose").addEventListener("click", closeModal);
    $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  }

  /* ---------- Boot sequence ---------- */
  const BOOT_LINES = [
    "Establishing connection to the System…",
    "Calibrating attribute matrix…",
    "Loading hunter profile…",
    "Synchronizing daily objectives…",
    "System online. Welcome back, Hunter.",
  ];
  function boot() {
    const bootEl = $("#boot");
    const textEl = $("#bootText");
    const barEl = $("#bootBar");
    let i = 0;
    const tick = () => {
      textEl.textContent = BOOT_LINES[i];
      barEl.style.width = ((i + 1) / BOOT_LINES.length) * 100 + "%";
      i++;
      if (i < BOOT_LINES.length) {
        setTimeout(tick, 420);
      } else {
        setTimeout(() => {
          bootEl.classList.add("hide");
          $("#app").classList.remove("hidden");
          setTimeout(() => bootEl.remove(), 600);
          // Greeting + daily transmission
          speakBootQuote();
        }, 500);
      }
    };
    tick();
  }

  /* ---------- Init ---------- */
  function init() {
    load();
    applyTheme();
    wire();
    initRaid();
    maybeDailyReset();
    checkAchievements();
    renderAll();
    renderQuote();
    boot();
    // Retry the spoken quote on first interaction (autoplay policy safe-guard)
    const unlock = () => speakBootQuote();
    document.addEventListener("pointerdown", unlock, { once: true });
    document.addEventListener("keydown", unlock, { once: true });
    updateTimer();
    setInterval(() => { updateTimer(); updateRaidTimer(); }, 1000);
    setInterval(maybeDailyReset, 30000);
    setInterval(save, 15000); // autosave
    // Save on tab hide
    document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
    window.addEventListener("beforeunload", save);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  /* ---------- Service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
