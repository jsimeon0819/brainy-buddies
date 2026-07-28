/* =========================================================
   Brainy Buddies — App logic
   Covers Kindergarten through Grade 6.
   ========================================================= */
(function () {
  "use strict";

  const $app = document.getElementById("app");
  const QUIZ_LENGTH = 10;
  const QUIZ_TOPIC_LENGTH = 8;
  const POINTS_PER_CORRECT = 10;
  const STREAK_BONUS_EVERY = 3;
  const STREAK_BONUS = 5;

  const SUBJECTS = [
    { id: "math", name: "Math", emoji: "🧮", cls: "subj-math", desc: "Numbers, shapes & puzzles" },
    { id: "english", name: "English", emoji: "📚", cls: "subj-english", desc: "Words, grammar & stories" },
    { id: "science", name: "Science", emoji: "🔬", cls: "subj-science", desc: "Explore how the world works" },
  ];
  const GRADES = ["K", 1, 2, 3, 4, 5, 6];

  function gradeLabel(g) { return g === "K" ? "Kindergarten" : `Grade ${g}`; }
  function parseGrade(v) { return v === "K" ? "K" : parseInt(v, 10); }

  // ---------------- avatar catalog ----------------
  // 3 categories per the persona-identity research: Animal Companions (free at
  // signup), Aspirational Careers, and Superhero/Guardian archetypes (both
  // unlocked through mastery). No image assets available, so avatars are
  // large emoji + CSS styling rather than illustrated art.

  function hasTopicMastery(p, subject, topicId, minPct) {
    return Object.entries(p.best || {}).some(([key, v]) => {
      const parts = key.split("-");
      return parts.length === 3 && parts[0] === subject && parts[2] === topicId && v.pct >= minPct;
    });
  }

  const AVATAR_CATALOG = [
    // ---- Animal Companions — available immediately ----
    { id: "owl", name: "Wise Owl Reader", emoji: "🦉", category: "animal", flavor: "Guides you through reading and phonics.", unlock: { check: () => true, label: "Available from the start" } },
    { id: "fox", name: "Explorer Fox", emoji: "🦊", category: "animal", flavor: "Loves counting games and shape hunts.", unlock: { check: () => true, label: "Available from the start" } },
    { id: "panda", name: "Tech Panda", emoji: "🐼", category: "animal", flavor: "Ready for numeracy and logic puzzles.", unlock: { check: () => true, label: "Available from the start" } },
    { id: "bear", name: "Resilient Bear", emoji: "🐻", category: "animal", flavor: "Celebrates every streak and milestone.", unlock: { check: () => true, label: "Available from the start" } },
    { id: "unicorn", name: "Unicorn Friend", emoji: "🦄", category: "animal", flavor: "Sprinkles magic on every practice session.", unlock: { check: () => true, label: "Available from the start" } },
    { id: "puppy", name: "Puppy Buddy", emoji: "🐶", category: "animal", flavor: "Your loyal study companion.", unlock: { check: () => true, label: "Available from the start" } },
    { id: "frog", name: "Frog Hopper", emoji: "🐸", category: "animal", flavor: "Hops through science exploration.", unlock: { check: () => true, label: "Available from the start" } },
    { id: "tiger", name: "Tiger Explorer", emoji: "🐯", category: "animal", flavor: "Brave and ready for any challenge.", unlock: { check: () => true, label: "Available from the start" } },
    // ---- Aspirational Careers — unlocked via subject mastery ----
    { id: "doctor", name: "Doctor", emoji: "🧑‍⚕️", category: "career", flavor: "Equipped with a stethoscope, ready to help others.", unlock: { check: p => hasTopicMastery(p, "science", "life_science", 80), label: "Score 80%+ on a Life Science topic quiz" } },
    { id: "astronaut", name: "Astronaut", emoji: "🧑‍🚀", category: "career", flavor: "Explores Earth & space science from orbit.", unlock: { check: p => hasTopicMastery(p, "science", "earth_science", 80), label: "Score 80%+ on an Earth Science topic quiz" } },
    { id: "scientist", name: "Marine Scientist", emoji: "🧑‍🔬", category: "career", flavor: "Investigates how materials and matter behave.", unlock: { check: p => hasTopicMastery(p, "science", "physical_science", 80), label: "Score 80%+ on a Physical Science topic quiz" } },
    { id: "roboticist", name: "Roboticist", emoji: "🤖", category: "career", flavor: "Builds gadgets powered by math and logic.", unlock: { check: p => (p.subjectCounts.math || 0) >= 5, label: "Complete 5 Math quizzes" } },
    { id: "architect", name: "Architect", emoji: "👷", category: "career", flavor: "Designs with shapes, measurement & geometry.", unlock: { check: p => (p.totalStars || 0) >= 150, label: "Earn 150 stars" } },
    // ---- Superhero Guardians — unlocked via mastery/streaks ----
    { id: "mathwizard", name: "Math Wizard", emoji: "🧙", category: "hero", flavor: "Casts spells with speedy mental math.", unlock: { check: p => (p.bestStreak || 0) >= 8, label: "Get an 8-answer streak in one quiz" } },
    { id: "cyberdefender", name: "Cyber Defender", emoji: "🦸", category: "hero", flavor: "Powers up by showing up every day.", unlock: { check: p => (p.dailyStreak || 0) >= 3, label: "Keep a 3-day daily streak" } },
    { id: "ecowarrior", name: "Eco-Warrior", emoji: "🌿", category: "hero", flavor: "Protects nature with life-science knowledge.", unlock: { check: p => hasTopicMastery(p, "science", "life_science", 90), label: "Score 90%+ on a Life Science topic quiz" } },
    { id: "wordsmith", name: "Word-Smith", emoji: "🖋️", category: "hero", flavor: "Wields a quill of vocabulary power.", unlock: { check: p => hasTopicMastery(p, "english", "vocabulary", 80), label: "Score 80%+ on a Vocabulary topic quiz" } },
    { id: "storyguardian", name: "Story Guardian", emoji: "📖", category: "hero", flavor: "Protects tales with reading comprehension.", unlock: { check: p => hasTopicMastery(p, "english", "reading", 80), label: "Score 80%+ on a Reading topic quiz" } },
  ];
  const ANIMAL_AVATAR_IDS = AVATAR_CATALOG.filter(a => a.category === "animal").map(a => a.id);
  const DEFAULT_AVATAR_ID = ANIMAL_AVATAR_IDS[0];
  const AVATAR_CATEGORIES = [
    { id: "animal", name: "Animal Companions", emoji: "🐾" },
    { id: "career", name: "Career Avatars", emoji: "🎓" },
    { id: "hero", name: "Guardian Heroes", emoji: "🦸" },
  ];

  function getAvatarById(id) { return AVATAR_CATALOG.find(a => a.id === id) || AVATAR_CATALOG[0]; }
  function currentAvatar() { return getAvatarById(state.profile.selectedAvatarId); }

  function checkAvatarUnlocks(profile) {
    const newly = [];
    AVATAR_CATALOG.forEach(a => {
      if (!profile.unlockedAvatars.includes(a.id) && a.unlock.check(profile)) {
        profile.unlockedAvatars.push(a.id);
        newly.push(a);
      }
    });
    return newly;
  }

  const BADGES = [
    { id: "first_quiz", name: "First Steps", emoji: "👣", desc: "Complete your first quiz", check: p => p.completedQuizzes >= 1 },
    { id: "perfect", name: "Perfect Round", emoji: "💯", desc: "Score 100% on a quiz", check: p => p.hasPerfect },
    { id: "bronze", name: "Bronze Star", emoji: "🥉", desc: "Earn 50 stars", check: p => p.totalStars >= 50 },
    { id: "silver", name: "Silver Star", emoji: "🥈", desc: "Earn 150 stars", check: p => p.totalStars >= 150 },
    { id: "gold", name: "Gold Star", emoji: "🥇", desc: "Earn 300 stars", check: p => p.totalStars >= 300 },
    { id: "math_whiz", name: "Math Whiz", emoji: "🧮", desc: "Complete 5 Math quizzes", check: p => (p.subjectCounts.math || 0) >= 5 },
    { id: "word_wizard", name: "Word Wizard", emoji: "📖", desc: "Complete 5 English quizzes", check: p => (p.subjectCounts.english || 0) >= 5 },
    { id: "science_star", name: "Science Star", emoji: "🧪", desc: "Complete 5 Science quizzes", check: p => (p.subjectCounts.science || 0) >= 5 },
    { id: "on_fire", name: "On Fire", emoji: "🔥", desc: "Get a 5-answer streak", check: p => (p.bestStreak || 0) >= 5 },
    { id: "all_rounder", name: "All-Rounder", emoji: "🌟", desc: "Try every subject at every grade", check: p => Object.keys(p.best || {}).filter(k => k.split("-").length === 2).length >= 12 },
    { id: "topic_explorer", name: "Topic Explorer", emoji: "🗺️", desc: "Practice 6 different topics", check: p => Object.keys(p.best || {}).filter(k => k.split("-").length === 3).length >= 6 },
    { id: "daily_habit", name: "Daily Habit", emoji: "📅", desc: "Practice 3 days in a row", check: p => (p.dailyStreak || 0) >= 3 },
  ];

  const ENCOURAGEMENTS_GOOD = ["Awesome!", "You got it!", "Brilliant!", "Nailed it!", "Super!", "Great job!", "Fantastic!", "Yes!"];
  const ENCOURAGEMENTS_BAD = ["Not quite!", "So close!", "Keep going!", "Nice try!", "Almost!", "You'll get the next one!"];

  // ---------------- persistence ----------------
  const STORAGE_KEY = "brainyBuddiesProfile_v1";
  const SOUND_KEY = "brainyBuddiesSound_v1";

  function defaultProfile() {
    return {
      name: "",
      selectedAvatarId: DEFAULT_AVATAR_ID,
      unlockedAvatars: ANIMAL_AVATAR_IDS.slice(),
      totalStars: 0,
      completedQuizzes: 0,
      hasPerfect: false,
      bestStreak: 0,
      dailyStreak: 0,
      lastVisitDate: null,
      subjectCounts: { math: 0, english: 0, science: 0 },
      best: {}, // key `${subject}-${grade}` (mixed) or `${subject}-${grade}-${topicId}` -> {score,total,pct}
      badges: [],
    };
  }
  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      const merged = Object.assign(defaultProfile(), p);
      // migrate legacy flat `avatar` emoji field (pre-catalog) -> selectedAvatarId
      if (p.avatar && !p.selectedAvatarId) {
        const match = AVATAR_CATALOG.find(a => a.emoji === p.avatar);
        merged.selectedAvatarId = match ? match.id : DEFAULT_AVATAR_ID;
      }
      if (!merged.unlockedAvatars || !merged.unlockedAvatars.length) {
        merged.unlockedAvatars = ANIMAL_AVATAR_IDS.slice();
      }
      delete merged.avatar;
      return merged;
    } catch (e) {
      return null;
    }
  }
  function saveProfile() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.profile));
  }

  const state = {
    profile: loadProfile(),
    soundOn: localStorage.getItem(SOUND_KEY) !== "off",
    quiz: null, // {subject, grade, topicId, questions, index, correct, streak, maxStreak, locked}
  };

  // ---------------- daily streak ----------------
  function todayStr() { return new Date().toISOString().slice(0, 10); }
  function updateDailyStreak() {
    const p = state.profile;
    if (!p || !p.name) return;
    const today = todayStr();
    if (p.lastVisitDate === today) return;
    if (p.lastVisitDate) {
      const prev = new Date(p.lastVisitDate + "T00:00:00Z");
      const diffDays = Math.round((new Date(today + "T00:00:00Z") - prev) / 86400000);
      p.dailyStreak = diffDays === 1 ? (p.dailyStreak || 0) + 1 : 1;
    } else {
      p.dailyStreak = 1;
    }
    p.lastVisitDate = today;
    saveProfile();
  }

  // ---------------- sound ----------------
  let audioCtx = null;
  function ctx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }
  function tone(freq, start, dur, type, gain) {
    if (!state.soundOn) return;
    try {
      const c = ctx();
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.value = gain || 0.08;
      osc.connect(g);
      g.connect(c.destination);
      const t0 = c.currentTime + start;
      osc.start(t0);
      g.gain.setValueAtTime(g.gain.value, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.stop(t0 + dur + 0.02);
    } catch (e) { /* audio unsupported */ }
  }
  function playCorrect() { tone(523, 0, 0.12, "triangle"); tone(784, 0.1, 0.18, "triangle"); }
  function playWrong() { tone(180, 0, 0.25, "sawtooth", 0.06); }
  function playTada() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.2, "triangle"));
  }
  function playClick() { tone(400, 0, 0.05, "square", 0.04); }

  function speakText(text) {
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/\n/g, " "));
      u.rate = 0.92;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) { /* speech unsupported */ }
  }

  function updateMuteBtn() {
    document.getElementById("muteBtn").textContent = state.soundOn ? "🔊" : "🔇";
  }

  document.getElementById("muteBtn").addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    localStorage.setItem(SOUND_KEY, state.soundOn ? "on" : "off");
    updateMuteBtn();
    if (state.soundOn) playClick();
  });
  document.getElementById("homeLink").addEventListener("click", () => goHome());
  document.getElementById("profileChip").addEventListener("click", () => {
    if (state.profile && state.profile.name) renderAvatarLocker();
  });
  updateMuteBtn();

  // ---------------- confetti ----------------
  function burstConfetti() {
    const root = document.getElementById("confettiRoot");
    const colors = ["#ff6b9d", "#ffd43b", "#4dabf7", "#51cf66", "#ff922b", "#6c5ce7"];
    for (let i = 0; i < 60; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      const size = 6 + Math.random() * 6;
      el.style.width = size + "px";
      el.style.height = size * (Math.random() < 0.5 ? 1 : 2.2) + "px";
      el.style.left = Math.random() * 100 + "vw";
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.animationDuration = 2.2 + Math.random() * 1.8 + "s";
      el.style.opacity = 0.85;
      root.appendChild(el);
      setTimeout(() => el.remove(), 4200);
    }
  }

  // ---------------- screen transition ----------------
  function setScreen(html) {
    $app.innerHTML = html;
    $app.classList.remove("screen-fade");
    void $app.offsetWidth; // restart animation
    $app.classList.add("screen-fade");
  }

  // ---------------- visual helpers (concrete/CPA bridge) ----------------
  function renderDots(count, colorClass, delayOffset) {
    return Array.from({ length: count }).map((_, i) =>
      `<span class="dot ${colorClass}" style="animation-delay:${(delayOffset + i) * 0.07}s">●</span>`
    ).join("");
  }
  function renderVisual(visual) {
    if (!visual || visual.type !== "dots") return "";
    return `<div class="dots-visual">
      <span class="dot-group">${renderDots(visual.a, "dot-a", 0)}</span>
      <span class="dot-op">${visual.op}</span>
      <span class="dot-group">${renderDots(visual.b, "dot-b", visual.a)}</span>
    </div>`;
  }

  // ---------------- helpers ----------------
  function updateHeaderChip() {
    const chip = document.getElementById("profileChip");
    if (!state.profile || !state.profile.name) {
      chip.style.visibility = "hidden";
      return;
    }
    chip.style.visibility = "visible";
    document.getElementById("avatarMini").textContent = currentAvatar().emoji;
    document.getElementById("nameMini").textContent = state.profile.name;
    document.getElementById("starsMini").textContent = state.profile.totalStars;
  }

  function subjectMeta(id) { return SUBJECTS.find(s => s.id === id); }

  function bestKey(subject, grade, topicId) {
    return topicId ? `${subject}-${grade}-${topicId}` : `${subject}-${grade}`;
  }

  // ---------------- routing ----------------
  function goHome() {
    updateDailyStreak();
    if (!state.profile || !state.profile.name) {
      renderSetup();
    } else {
      renderSubjectSelect();
    }
  }

  function renderSetup() {
    const existing = state.profile || defaultProfile();
    const animalAvatars = AVATAR_CATALOG.filter(a => a.category === "animal");
    setScreen(`
      <div class="hero">
        <h1>Welcome to Brainy Buddies! 🎉</h1>
        <p>A fun trainer for Math, English &amp; Science — Kindergarten to Grade 6. Let's set up your explorer profile!</p>
      </div>
      <div class="card setup-card">
        <div class="field">
          <label for="nameInput">What's your name?</label>
          <input type="text" id="nameInput" maxlength="20" placeholder="Type your name..." value="${escapeHtml(existing.name)}">
        </div>
        <div class="field">
          <label>Pick your avatar (more can be unlocked later!)</label>
          <div class="avatar-grid" id="avatarGrid">
            ${animalAvatars.map(a => `<button type="button" class="avatar-opt${a.id === existing.selectedAvatarId ? " selected" : ""}" data-avatar="${a.id}" title="${a.name}">${a.emoji}</button>`).join("")}
          </div>
        </div>
        <button class="btn btn-primary btn-block btn-lg" id="startBtn">Let's Go! 🚀</button>
      </div>
    `);
    let chosenAvatarId = ANIMAL_AVATAR_IDS.includes(existing.selectedAvatarId) ? existing.selectedAvatarId : DEFAULT_AVATAR_ID;
    document.querySelectorAll(".avatar-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        chosenAvatarId = btn.dataset.avatar;
        document.querySelectorAll(".avatar-opt").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        playClick();
      });
    });
    document.getElementById("startBtn").addEventListener("click", () => {
      const name = document.getElementById("nameInput").value.trim() || "Explorer";
      state.profile = Object.assign(defaultProfile(), existing, { name, selectedAvatarId: chosenAvatarId });
      saveProfile();
      updateDailyStreak();
      playTada();
      updateHeaderChip();
      renderSubjectSelect();
    });
  }

  function renderSubjectSelect() {
    updateHeaderChip();
    const p = state.profile;
    setScreen(`
      <div class="hero">
        <h1>Hi, ${escapeHtml(p.name)} ${currentAvatar().emoji}!</h1>
        <p>What do you want to practice today?${p.dailyStreak > 1 ? ` <span class="streak-inline">🔥 ${p.dailyStreak}-day streak!</span>` : ""}</p>
      </div>
      <div class="subject-grid">
        ${SUBJECTS.map(s => `
          <button class="subject-card ${s.cls}" data-subject="${s.id}">
            <span class="emoji">${s.emoji}</span>
            <h3>${s.name}</h3>
            <p>${s.desc}</p>
          </button>
        `).join("")}
      </div>
      <div class="link-row"><a id="viewBadges">🏅 View my badges &amp; progress</a></div>
    `);
    document.querySelectorAll(".subject-card").forEach(btn => {
      btn.addEventListener("click", () => {
        playClick();
        renderGradeSelect(btn.dataset.subject);
      });
    });
    document.getElementById("viewBadges").addEventListener("click", renderBadgesPage);
  }

  function renderGradeSelect(subjectId) {
    const s = subjectMeta(subjectId);
    setScreen(`
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">${s.emoji} ${s.name} — choose your grade</div>
      <div class="card">
        <div class="grade-grid">
          ${GRADES.map(g => {
            const b = state.profile.best[bestKey(subjectId, g)];
            return `
            <button class="grade-card" data-grade="${g}">
              <span class="g-num">${gradeLabel(g)}</span>
              <span class="g-best">${b ? `Best: ${b.score}/${b.total} ⭐` : "Not played yet"}</span>
            </button>`;
          }).join("")}
        </div>
      </div>
    `);
    document.getElementById("backBtn").addEventListener("click", () => { playClick(); renderSubjectSelect(); });
    document.querySelectorAll(".grade-card").forEach(btn => {
      btn.addEventListener("click", () => {
        playClick();
        renderTopicSelect(subjectId, parseGrade(btn.dataset.grade));
      });
    });
  }

  function renderTopicSelect(subjectId, grade) {
    const s = subjectMeta(subjectId);
    const topics = window.BrainyQuestions.getTopics(subjectId, grade);
    const mixedBest = state.profile.best[bestKey(subjectId, grade)];
    setScreen(`
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">${s.emoji} ${gradeLabel(grade)} ${s.name} — pick a topic</div>
      <div class="card">
        <button class="grade-card" id="mixedCard" style="width:100%;margin-bottom:18px;">
          <span class="g-num">🎯 Mixed Practice</span>
          <span class="g-best">${mixedBest ? `Best: ${mixedBest.score}/${mixedBest.total} ⭐` : "A bit of everything — not played yet"}</span>
        </button>
        <div class="grade-grid">
          ${topics.map(t => {
            const b = state.profile.best[bestKey(subjectId, grade, t.id)];
            return `
            <div class="grade-card topic-card" style="cursor:default;">
              <span class="g-num">${t.emoji} ${t.name}</span>
              <span class="g-best">${b ? `Best: ${b.score}/${b.total} ⭐` : "Not played yet"}</span>
              <div class="topic-actions">
                <button class="btn btn-ghost btn-sm" data-learn="${t.id}">📖 Learn</button>
                <button class="btn btn-primary btn-sm" data-practice="${t.id}">✏️ Practice</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>
    `);
    document.getElementById("backBtn").addEventListener("click", () => { playClick(); renderGradeSelect(subjectId); });
    document.getElementById("mixedCard").addEventListener("click", () => { playClick(); startQuiz(subjectId, grade, null); });
    document.querySelectorAll("[data-learn]").forEach(btn => {
      btn.addEventListener("click", () => { playClick(); renderLesson(subjectId, grade, btn.dataset.learn); });
    });
    document.querySelectorAll("[data-practice]").forEach(btn => {
      btn.addEventListener("click", () => { playClick(); startQuiz(subjectId, grade, btn.dataset.practice); });
    });
  }

  function renderLesson(subjectId, grade, topicId) {
    const s = subjectMeta(subjectId);
    const lesson = window.BrainyQuestions.getLesson(subjectId, grade, topicId);
    if (!lesson) { renderTopicSelect(subjectId, grade); return; }
    setScreen(`
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">${s.emoji} ${gradeLabel(grade)} ${s.name}</div>
      <div class="card lesson-card">
        <div class="lesson-header">
          <span class="lesson-mascot">${currentAvatar().emoji}</span>
          <span class="lesson-emoji">${lesson.emoji}</span>
          <h2>${lesson.title}</h2>
        </div>
        <p class="lesson-intro">${lesson.intro}</p>
        <ul class="lesson-points">
          ${lesson.points.map((pt, i) => `<li style="animation-delay:${0.15 + i * 0.12}s">${pt}</li>`).join("")}
        </ul>
        <div class="lesson-example">
          <div class="lesson-example-label">✏️ Example</div>
          <div class="lesson-example-problem">${lesson.example.problem}</div>
          <button class="btn btn-ghost btn-sm" id="revealBtn">🤔 Show me the answer!</button>
          <div class="lesson-example-solution hidden" id="exampleSolution">${lesson.example.solution}</div>
        </div>
        <button class="btn btn-primary btn-lg btn-block" id="practiceBtn">Start Practice ▶</button>
      </div>
    `);
    document.getElementById("backBtn").addEventListener("click", () => { playClick(); renderTopicSelect(subjectId, grade); });
    document.getElementById("revealBtn").addEventListener("click", () => {
      playClick();
      const sol = document.getElementById("exampleSolution");
      sol.classList.remove("hidden");
      sol.classList.add("reveal-pop");
      document.getElementById("revealBtn").style.display = "none";
    });
    document.getElementById("practiceBtn").addEventListener("click", () => { playClick(); startQuiz(subjectId, grade, topicId); });
  }

  function generateQuestions(subject, grade, topicId) {
    if (topicId) return window.BrainyQuestions.getTopicQuestions(subject, grade, topicId, QUIZ_TOPIC_LENGTH);
    if (subject === "math") return window.BrainyQuestions.getMathQuestions(grade, QUIZ_LENGTH);
    if (subject === "english") return window.BrainyQuestions.getEnglishQuestions(grade, QUIZ_LENGTH);
    if (subject === "science") return window.BrainyQuestions.getScienceQuestions(grade, QUIZ_LENGTH);
    return [];
  }

  function startQuiz(subject, grade, topicId) {
    const questions = generateQuestions(subject, grade, topicId);
    state.quiz = {
      subject, grade, topicId: topicId || null, questions,
      index: 0, correct: 0, streak: 0, maxStreak: 0,
      locked: false,
    };
    renderQuiz();
  }

  function renderQuiz() {
    const q = state.quiz;
    q.locked = false;
    const question = q.questions[q.index];
    const s = subjectMeta(q.subject);
    const pct = Math.round((q.index / q.questions.length) * 100);
    const topicMeta = q.topicId ? window.BrainyQuestions.getTopics(q.subject, q.grade).find(t => t.id === q.topicId) : null;
    const headerLabel = topicMeta ? `${s.emoji} ${gradeLabel(q.grade)} · ${topicMeta.emoji} ${topicMeta.name}` : `${s.emoji} ${gradeLabel(q.grade)} ${s.name}`;
    const allShort = question.options.every(o => Array.from(o).length <= 2);

    setScreen(`
      <div class="quiz-header">
        <span>${headerLabel}</span>
        <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
        <span class="streak-badge">🔥 ${q.streak}</span>
      </div>
      <div class="card question-card">
        <div class="q-meta-row">
          <div class="q-meta">Question ${q.index + 1} of ${q.questions.length}</div>
          <button class="read-aloud-btn" id="readAloudBtn" title="Read the question aloud">🔊 Read Aloud</button>
        </div>
        ${renderVisual(question.visual)}
        <div class="q-text">${question.text}</div>
        <div class="options ${allShort ? "options-visual" : ""}" id="optionsWrap">
          ${question.options.map((opt, i) => `
            <button class="option ${allShort ? "option-visual" : ""}" data-i="${i}">
              ${allShort ? "" : `<span class="opt-letter">${String.fromCharCode(65 + i)}</span>`}
              <span>${opt}</span>
            </button>
          `).join("")}
        </div>
        <div class="feedback" id="feedback">
          <span class="fb-emoji" id="fbEmoji"></span>
          <span><span id="fbText"></span><span class="fb-sub" id="fbSub"></span></span>
          <span class="quiz-mascot" id="quizMascot">${currentAvatar().emoji}</span>
        </div>
        <div class="quiz-footer">
          <button class="btn btn-primary" id="nextBtn" style="display:none;">
            ${q.index + 1 === q.questions.length ? "See Results 🎉" : "Next Question ➡️"}
          </button>
        </div>
      </div>
    `);

    document.querySelectorAll(".option").forEach(btn => {
      btn.addEventListener("click", () => selectOption(parseInt(btn.dataset.i, 10)));
    });
    document.getElementById("nextBtn").addEventListener("click", () => {
      q.index++;
      if (q.index >= q.questions.length) {
        finishQuiz();
      } else {
        renderQuiz();
      }
    });
    document.getElementById("readAloudBtn").addEventListener("click", () => {
      speakText(`${question.text}. Choices: ${question.options.join(", ")}`);
    });
  }

  function selectOption(i) {
    const q = state.quiz;
    if (q.locked) return;
    q.locked = true;
    const question = q.questions[q.index];
    const isCorrect = i === question.answerIndex;
    const buttons = document.querySelectorAll(".option");
    buttons.forEach(b => b.classList.add("locked"));
    buttons[question.answerIndex].classList.add("correct");
    if (!isCorrect) {
      buttons[i].classList.add("wrong");
      buttons[i].classList.add("shake");
    }

    const fb = document.getElementById("feedback");
    const fbEmoji = document.getElementById("fbEmoji");
    const fbText = document.getElementById("fbText");
    const fbSub = document.getElementById("fbSub");
    const mascot = document.getElementById("quizMascot");

    if (isCorrect) {
      q.correct++;
      q.streak++;
      q.maxStreak = Math.max(q.maxStreak, q.streak);
      let earned = POINTS_PER_CORRECT;
      if (q.streak > 0 && q.streak % STREAK_BONUS_EVERY === 0) earned += STREAK_BONUS;
      state.profile.totalStars += earned;
      saveProfile();
      updateHeaderChip();
      fb.className = "feedback show good";
      fbEmoji.textContent = "🎉";
      fbText.textContent = pickRandom(ENCOURAGEMENTS_GOOD) + ` +${earned} ⭐`;
      fbSub.textContent = question.explanation || "";
      mascot.className = "quiz-mascot mascot-happy";
      playCorrect();
    } else {
      q.streak = 0;
      fb.className = "feedback show bad";
      fbEmoji.textContent = "💡";
      fbText.textContent = pickRandom(ENCOURAGEMENTS_BAD);
      fbSub.textContent = question.explanation || "";
      mascot.className = "quiz-mascot mascot-sad";
      playWrong();
    }
    document.getElementById("nextBtn").style.display = "inline-block";
    const streakBadge = document.querySelector(".streak-badge");
    if (streakBadge) streakBadge.textContent = `🔥 ${q.streak}`;
  }

  function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function finishQuiz() {
    const q = state.quiz;
    const s = subjectMeta(q.subject);
    const total = q.questions.length;
    const score = q.correct;
    const pct = Math.round((score / total) * 100);

    // update profile stats
    const p = state.profile;
    p.completedQuizzes++;
    p.subjectCounts[q.subject] = (p.subjectCounts[q.subject] || 0) + 1;
    if (pct === 100) p.hasPerfect = true;
    p.bestStreak = Math.max(p.bestStreak || 0, q.maxStreak);
    const key = bestKey(q.subject, q.grade, q.topicId);
    const prevBest = p.best[key];
    if (!prevBest || score > prevBest.score) {
      p.best[key] = { score, total, pct };
    }

    const newlyUnlocked = [];
    BADGES.forEach(b => {
      const already = p.badges.includes(b.id);
      if (!already && b.check(p)) {
        p.badges.push(b.id);
        newlyUnlocked.push(b);
      }
    });
    const newlyUnlockedAvatars = checkAvatarUnlocks(p);
    saveProfile();
    updateHeaderChip();

    let resultEmoji = "🙂", msg = "Good effort — keep practicing!";
    if (pct === 100) { resultEmoji = "🏆"; msg = "Perfect score! You're a superstar!"; }
    else if (pct >= 80) { resultEmoji = "🌟"; msg = "Excellent work!"; }
    else if (pct >= 60) { resultEmoji = "😃"; msg = "Nice job, you're getting stronger!"; }
    else if (pct >= 40) { resultEmoji = "💪"; msg = "Good try — a little more practice will help!"; }
    else { resultEmoji = "🌱"; msg = "Every expert starts somewhere — try again!"; }

    const litStars = Math.max(1, Math.ceil(pct / 20));
    const topicMeta = q.topicId ? window.BrainyQuestions.getTopics(q.subject, q.grade).find(t => t.id === q.topicId) : null;
    const resultLabel = topicMeta ? `${s.emoji} ${gradeLabel(q.grade)} · ${topicMeta.emoji} ${topicMeta.name}` : `${s.emoji} ${gradeLabel(q.grade)} ${s.name}`;

    setScreen(`
      <div class="card result-card">
        <span class="result-emoji">${resultEmoji}</span>
        <div class="q-meta">${resultLabel}</div>
        <div class="result-score">${score} / ${total}</div>
        <div class="result-msg">${msg}</div>
        <div class="stars-row">
          ${[1,2,3,4,5].map(n => `<span class="${n <= litStars ? "lit" : ""}">⭐</span>`).join("")}
        </div>
        ${newlyUnlocked.map(b => `<div class="badge-earned">${b.emoji} New Badge: ${b.name}!</div>`).join("")}
        ${newlyUnlockedAvatars.map(a => `<div class="avatar-earned">${a.emoji} New Avatar Unlocked: ${a.name}!</div>`).join("")}
        <div class="result-actions">
          <button class="btn btn-primary btn-lg" id="retryBtn">🔁 Try Again</button>
          <button class="btn btn-ghost" id="changeBtn">🔀 Choose Another</button>
          <button class="btn btn-ghost" id="badgesBtn">🏅 My Badges</button>
        </div>
      </div>
    `);
    if (pct >= 60) { burstConfetti(); playTada(); } else { playClick(); }
    if (newlyUnlockedAvatars.length) { setTimeout(burstConfetti, 300); }

    document.getElementById("retryBtn").addEventListener("click", () => startQuiz(q.subject, q.grade, q.topicId));
    document.getElementById("changeBtn").addEventListener("click", () => renderTopicSelect(q.subject, q.grade));
    document.getElementById("badgesBtn").addEventListener("click", renderBadgesPage);
  }

  function renderBadgesPage() {
    updateHeaderChip();
    const p = state.profile || defaultProfile();
    setScreen(`
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">🏅 My Badges &amp; Progress</div>
      <div class="card">
        <p style="margin-top:0;font-weight:700;color:#7a7599;">
          ⭐ Total Stars: <span style="color:var(--purple);">${p.totalStars}</span>
          &nbsp;·&nbsp; Quizzes completed: ${p.completedQuizzes}
          &nbsp;·&nbsp; 🔥 Daily streak: ${p.dailyStreak || 0}
        </p>
        <div class="badge-grid">
          ${BADGES.map(b => {
            const unlocked = p.badges.includes(b.id);
            return `<div class="badge-tile ${unlocked ? "unlocked" : ""}">
              <span class="b-emoji">${b.emoji}</span>
              <div class="b-name">${b.name}</div>
              <div class="b-desc">${b.desc}</div>
            </div>`;
          }).join("")}
        </div>
      </div>
      <div class="section-title">📈 Best Scores</div>
      <div class="card">
        ${Object.keys(p.best).length === 0 ? "<p>No quizzes played yet — go have some fun! 🎈</p>" : `
        <div class="grade-grid">
          ${Object.entries(p.best).map(([key, v]) => {
            const parts = key.split("-");
            const subj = parts[0], grade = parts[1], topicId = parts[2];
            const sm = subjectMeta(subj);
            const topicMeta = topicId ? window.BrainyQuestions.getTopics(subj, parseGrade(grade)).find(t => t.id === topicId) : null;
            const label = topicMeta ? `${topicMeta.emoji} ${topicMeta.name}` : `🎯 ${sm.name} Mixed`;
            return `<div class="grade-card" style="cursor:default;">
              <span class="g-num">${sm.emoji} ${grade === "K" ? "K" : "G" + grade}</span>
              <span class="g-best">${label}: ${v.score}/${v.total}</span>
            </div>`;
          }).join("")}
        </div>`}
      </div>
      <div class="link-row"><a id="viewAvatars">🎭 Open Avatar Locker</a></div>
    `);
    document.getElementById("backBtn").addEventListener("click", () => goHome());
    document.getElementById("viewAvatars").addEventListener("click", renderAvatarLocker);
  }

  function renderAvatarLocker() {
    updateHeaderChip();
    const p = state.profile;
    setScreen(`
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">🎭 Avatar Locker</div>
      ${AVATAR_CATEGORIES.map(cat => `
        <div class="card avatar-locker-section">
          <div class="avatar-cat-title">${cat.emoji} ${cat.name}</div>
          <div class="avatar-locker-grid">
            ${AVATAR_CATALOG.filter(a => a.category === cat.id).map(a => {
              const unlocked = p.unlockedAvatars.includes(a.id);
              const selected = p.selectedAvatarId === a.id;
              return `<button class="avatar-lock-tile ${unlocked ? "unlocked" : "locked"} ${selected ? "selected" : ""}" data-id="${a.id}" ${unlocked ? "" : "disabled"}>
                <span class="al-emoji">${unlocked ? a.emoji : "🔒"}</span>
                <span class="al-name">${a.name}</span>
                <span class="al-desc">${unlocked ? a.flavor : a.unlock.label}</span>
                ${selected ? '<span class="al-selected-badge">✓ Selected</span>' : ""}
              </button>`;
            }).join("")}
          </div>
        </div>
      `).join("")}
      <div class="link-row"><a id="viewBadges2">🏅 View my badges &amp; progress</a></div>
    `);
    document.getElementById("backBtn").addEventListener("click", () => goHome());
    document.getElementById("viewBadges2").addEventListener("click", renderBadgesPage);
    document.querySelectorAll(".avatar-lock-tile.unlocked").forEach(btn => {
      btn.addEventListener("click", () => {
        state.profile.selectedAvatarId = btn.dataset.id;
        saveProfile();
        playClick();
        renderAvatarLocker();
      });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ---------------- init ----------------
  updateHeaderChip();
  goHome();
})();
