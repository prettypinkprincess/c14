/* ============================================================
   ASCEND — Personal System
   An original progression-fantasy style self-improvement app.
   No external dependencies. Persists to localStorage. PWA-ready.
   ============================================================ */
(() => {
  "use strict";

  const STORAGE_KEY = "ascend-system-v1";
  const SOUND_KEY = "ascend-sound-v1";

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
    merged.log = Array.isArray(s.log) ? s.log : [];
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

  /* ============================================================
     CORE ACTIONS
     ============================================================ */
  function grantXP(amount) {
    const p = state.player;
    p.xp += amount;
    let leveled = 0;
    while (p.xp >= xpForLevel(p.level)) {
      p.xp -= xpForLevel(p.level);
      p.level += 1;
      leveled += 1;
    }
    if (leveled > 0) {
      log(`Level up! You are now level ${p.level}.`, "lvl");
      floatText(`LEVEL ${p.level}`, "lvl");
      say(`Level up. You have grown stronger. Level ${p.level} reached.`);
      checkAchievements();
    }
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
    log(`Objective cleared: ${daily.title} (+${tier.xp} XP, +${tier.gold} gold)`, "good");
    floatText(`+${tier.xp} XP`);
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
    log(`Mission complete: ${m.title} (+${tier.xp} XP, +${tier.gold} gold)`, "good");
    floatText(`+${tier.xp} XP`);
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
     DAILY RESET
     ============================================================ */
  function maybeDailyReset() {
    const t = todayStr();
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
          <span class="stat-lvl">Lv ${s.level}</span>
        </div>
        <div class="stat-val">${s.value}</div>
        <div class="stat-bar"><span style="width:${pct}%"></span></div>`;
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

  function missionForm() {
    const statOpts = STAT_DEFS.map((s) => `<option value="${s.key}">${s.icon} ${s.name}</option>`).join("");
    const tierOpts = TIER_ORDER.map((t) => `<option value="${t}">${t} (${TIERS[t].xp} XP)</option>`).join("");
    openModal("New Mission", `
      <div class="field">
        <label>Title</label>
        <input id="mTitle" placeholder="e.g. Finish the report" maxlength="60" />
      </div>
      <div class="field">
        <label>Description (optional)</label>
        <input id="mDesc" placeholder="Short note" maxlength="80" />
      </div>
      <div class="row">
        <div class="field">
          <label>Attribute</label>
          <select id="mStat">${statOpts}</select>
        </div>
        <div class="field">
          <label>Difficulty</label>
          <select id="mTier">${tierOpts}</select>
        </div>
      </div>
      <button class="btn-primary" id="mSubmit">CREATE MISSION</button>
    `);
    setTimeout(() => $("#mTitle").focus(), 50);
    $("#mSubmit").addEventListener("click", () => {
      const title = $("#mTitle").value.trim();
      if (!title) { $("#mTitle").focus(); return; }
      state.missions.push({
        id: uid(), title, desc: $("#mDesc").value.trim(),
        stat: $("#mStat").value, tier: $("#mTier").value, done: false,
      });
      log(`New mission registered: ${title}`);
      save(); renderMissions(); closeModal();
      say("New mission added to your log.");
    });
  }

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
     WIRING
     ============================================================ */
  function wire() {
    $("#addMissionBtn").addEventListener("click", missionForm);
    $("#addRewardBtn").addEventListener("click", rewardForm);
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
          // Greeting
          const p = state.player;
          if (p.level > 1 || p.totalCompleted > 0) {
            say(`Welcome back, ${p.name}. You are level ${p.level}, rank ${rankFor(p.level).rank}.`);
          } else {
            say("The System has chosen you. Complete objectives to grow stronger.");
          }
        }, 500);
      }
    };
    tick();
  }

  /* ---------- Init ---------- */
  function init() {
    load();
    wire();
    maybeDailyReset();
    checkAchievements();
    renderAll();
    boot();
    updateTimer();
    setInterval(updateTimer, 1000);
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
