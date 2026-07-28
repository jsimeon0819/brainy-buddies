/* =========================================================
   Brainy Buddies — App logic
   ========================================================= */
(function () {
  "use strict";

  const $app = document.getElementById("app");
  const AVATARS = ["🦄", "🦸", "🧑‍🚀", "🐯", "🐼", "🦊", "🐸", "🦁", "🐶", "🐵"];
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
  const GRADES = [3, 4, 5, 6];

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
  ];

  const ENCOURAGEMENTS_GOOD = ["Awesome!", "You got it!", "Brilliant!", "Nailed it!", "Super!", "Great job!", "Fantastic!", "Yes!"];
  const ENCOURAGEMENTS_BAD = ["Not quite!", "So close!", "Keep going!", "Nice try!", "Almost!", "You'll get the next one!"];

  // ---------------- persistence ----------------
  const STORAGE_KEY = "brainyBuddiesProfile_v1";
  const SOUND_KEY = "brainyBuddiesSound_v1";

  function defaultProfile() {
    return {
      name: "",
      avatar: "🦄",
      totalStars: 0,
      completedQuizzes: 0,
      hasPerfect: false,
      bestStreak: 0,
      subjectCounts: { math: 0, english: 0, science: 0 },
      best: {}, // key `${subject}-${grade}` -> {score,total,pct}
      badges: [],
    };
  }
  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      return Object.assign(defaultProfile(), p);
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
    quiz: null, // {subject, grade, questions, index, correct, streak, maxStreak, locked}
  };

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
    if (state.profile) renderBadgesPage();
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

  // ---------------- helpers ----------------
  function updateHeaderChip() {
    const chip = document.getElementById("profileChip");
    if (!state.profile || !state.profile.name) {
      chip.style.visibility = "hidden";
      return;
    }
    chip.style.visibility = "visible";
    document.getElementById("avatarMini").textContent = state.profile.avatar;
    document.getElementById("nameMini").textContent = state.profile.name;
    document.getElementById("starsMini").textContent = state.profile.totalStars;
  }

  function subjectMeta(id) { return SUBJECTS.find(s => s.id === id); }

  function bestKey(subject, grade, topicId) {
    return topicId ? `${subject}-${grade}-${topicId}` : `${subject}-${grade}`;
  }

  // ---------------- routing ----------------
  function goHome() {
    if (!state.profile || !state.profile.name) {
      renderSetup();
    } else {
      renderSubjectSelect();
    }
  }

  function renderSetup() {
    const existing = state.profile || defaultProfile();
    $app.innerHTML = `
      <div class="hero">
        <h1>Welcome to Brainy Buddies! 🎉</h1>
        <p>A fun trainer for Math, English &amp; Science — Grades 3 to 6. Let's set up your explorer profile!</p>
      </div>
      <div class="card setup-card">
        <div class="field">
          <label for="nameInput">What's your name?</label>
          <input type="text" id="nameInput" maxlength="20" placeholder="Type your name..." value="${escapeHtml(existing.name)}">
        </div>
        <div class="field">
          <label>Pick your avatar</label>
          <div class="avatar-grid" id="avatarGrid">
            ${AVATARS.map(a => `<button type="button" class="avatar-opt${a === existing.avatar ? " selected" : ""}" data-avatar="${a}">${a}</button>`).join("")}
          </div>
        </div>
        <button class="btn btn-primary btn-block btn-lg" id="startBtn">Let's Go! 🚀</button>
      </div>
    `;
    let chosenAvatar = existing.avatar;
    document.querySelectorAll(".avatar-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        chosenAvatar = btn.dataset.avatar;
        document.querySelectorAll(".avatar-opt").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        playClick();
      });
    });
    document.getElementById("startBtn").addEventListener("click", () => {
      const name = document.getElementById("nameInput").value.trim() || "Explorer";
      state.profile = Object.assign(defaultProfile(), existing, { name, avatar: chosenAvatar });
      saveProfile();
      playTada();
      updateHeaderChip();
      renderSubjectSelect();
    });
  }

  function renderSubjectSelect() {
    updateHeaderChip();
    $app.innerHTML = `
      <div class="hero">
        <h1>Hi, ${escapeHtml(state.profile.name)} ${state.profile.avatar}!</h1>
        <p>What do you want to practice today?</p>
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
    `;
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
    $app.innerHTML = `
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">${s.emoji} ${s.name} — choose your grade</div>
      <div class="card">
        <div class="grade-grid">
          ${GRADES.map(g => {
            const b = state.profile.best[bestKey(subjectId, g)];
            return `
            <button class="grade-card" data-grade="${g}">
              <span class="g-num">Grade ${g}</span>
              <span class="g-best">${b ? `Best: ${b.score}/${b.total} ⭐` : "Not played yet"}</span>
            </button>`;
          }).join("")}
        </div>
      </div>
    `;
    document.getElementById("backBtn").addEventListener("click", () => { playClick(); renderSubjectSelect(); });
    document.querySelectorAll(".grade-card").forEach(btn => {
      btn.addEventListener("click", () => {
        playClick();
        renderTopicSelect(subjectId, parseInt(btn.dataset.grade, 10));
      });
    });
  }

  function renderTopicSelect(subjectId, grade) {
    const s = subjectMeta(subjectId);
    const topics = window.BrainyQuestions.getTopics(subjectId, grade);
    const mixedBest = state.profile.best[bestKey(subjectId, grade)];
    $app.innerHTML = `
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">${s.emoji} Grade ${grade} ${s.name} — pick a topic</div>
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
    `;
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
    $app.innerHTML = `
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">${s.emoji} Grade ${grade} ${s.name}</div>
      <div class="card lesson-card">
        <div class="lesson-header">
          <span class="lesson-emoji">${lesson.emoji}</span>
          <h2>${lesson.title}</h2>
        </div>
        <p class="lesson-intro">${lesson.intro}</p>
        <ul class="lesson-points">
          ${lesson.points.map(pt => `<li>${pt}</li>`).join("")}
        </ul>
        <div class="lesson-example">
          <div class="lesson-example-label">✏️ Example</div>
          <div class="lesson-example-problem">${lesson.example.problem}</div>
          <div class="lesson-example-solution">${lesson.example.solution}</div>
        </div>
        <button class="btn btn-primary btn-lg btn-block" id="practiceBtn">Start Practice ▶</button>
      </div>
    `;
    document.getElementById("backBtn").addEventListener("click", () => { playClick(); renderTopicSelect(subjectId, grade); });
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
    const headerLabel = topicMeta ? `${s.emoji} Grade ${q.grade} · ${topicMeta.emoji} ${topicMeta.name}` : `${s.emoji} Grade ${q.grade} ${s.name}`;

    $app.innerHTML = `
      <div class="quiz-header">
        <span>${headerLabel}</span>
        <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
        <span class="streak-badge">🔥 ${q.streak}</span>
      </div>
      <div class="card question-card">
        <div class="q-meta">Question ${q.index + 1} of ${q.questions.length}</div>
        <div class="q-text">${question.text}</div>
        <div class="options" id="optionsWrap">
          ${question.options.map((opt, i) => `
            <button class="option" data-i="${i}">
              <span class="opt-letter">${String.fromCharCode(65 + i)}</span>
              <span>${opt}</span>
            </button>
          `).join("")}
        </div>
        <div class="feedback" id="feedback">
          <span class="fb-emoji" id="fbEmoji"></span>
          <span><span id="fbText"></span><span class="fb-sub" id="fbSub"></span></span>
        </div>
        <div class="quiz-footer">
          <button class="btn btn-primary" id="nextBtn" style="display:none;">
            ${q.index + 1 === q.questions.length ? "See Results 🎉" : "Next Question ➡️"}
          </button>
        </div>
      </div>
    `;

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
      playCorrect();
    } else {
      q.streak = 0;
      fb.className = "feedback show bad";
      fbEmoji.textContent = "💡";
      fbText.textContent = pickRandom(ENCOURAGEMENTS_BAD);
      fbSub.textContent = question.explanation || "";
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
    const resultLabel = topicMeta ? `${s.emoji} Grade ${q.grade} · ${topicMeta.emoji} ${topicMeta.name}` : `${s.emoji} Grade ${q.grade} ${s.name}`;

    $app.innerHTML = `
      <div class="card result-card">
        <span class="result-emoji">${resultEmoji}</span>
        <div class="q-meta">${resultLabel}</div>
        <div class="result-score">${score} / ${total}</div>
        <div class="result-msg">${msg}</div>
        <div class="stars-row">
          ${[1,2,3,4,5].map(n => `<span class="${n <= litStars ? "lit" : ""}">⭐</span>`).join("")}
        </div>
        ${newlyUnlocked.map(b => `<div class="badge-earned">${b.emoji} New Badge: ${b.name}!</div>`).join("")}
        <div class="result-actions">
          <button class="btn btn-primary btn-lg" id="retryBtn">🔁 Try Again</button>
          <button class="btn btn-ghost" id="changeBtn">🔀 Choose Another</button>
          <button class="btn btn-ghost" id="badgesBtn">🏅 My Badges</button>
        </div>
      </div>
    `;
    if (pct >= 60) { burstConfetti(); playTada(); } else { playClick(); }

    document.getElementById("retryBtn").addEventListener("click", () => startQuiz(q.subject, q.grade, q.topicId));
    document.getElementById("changeBtn").addEventListener("click", () => renderTopicSelect(q.subject, q.grade));
    document.getElementById("badgesBtn").addEventListener("click", renderBadgesPage);
  }

  function renderBadgesPage() {
    updateHeaderChip();
    const p = state.profile || defaultProfile();
    $app.innerHTML = `
      <button class="back-btn" id="backBtn">&larr; Back</button>
      <div class="section-title">🏅 My Badges &amp; Progress</div>
      <div class="card">
        <p style="margin-top:0;font-weight:700;color:#7a7599;">
          ⭐ Total Stars: <span style="color:var(--purple);">${p.totalStars}</span>
          &nbsp;·&nbsp; Quizzes completed: ${p.completedQuizzes}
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
            const [subj, grade, topicId] = key.split("-");
            const sm = subjectMeta(subj);
            const topicMeta = topicId ? window.BrainyQuestions.getTopics(subj, parseInt(grade, 10)).find(t => t.id === topicId) : null;
            const label = topicMeta ? `${topicMeta.emoji} ${topicMeta.name}` : `🎯 ${sm.name} Mixed`;
            return `<div class="grade-card" style="cursor:default;">
              <span class="g-num">${sm.emoji} G${grade}</span>
              <span class="g-best">${label}: ${v.score}/${v.total}</span>
            </div>`;
          }).join("")}
        </div>`}
      </div>
    `;
    document.getElementById("backBtn").addEventListener("click", () => goHome());
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ---------------- init ----------------
  updateHeaderChip();
  goHome();
})();
