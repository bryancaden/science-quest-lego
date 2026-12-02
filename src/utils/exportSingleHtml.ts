// Generator for exporting the complete self-contained single-file HTML5 RPG adventure game
import { SCIENCE_ZONES, BOSS_STATEMENTS, KEY_SCIENCE_TERMS } from '../game/scienceData';

export function downloadStandaloneHtmlGame() {
  const zonesJson = JSON.stringify(SCIENCE_ZONES);
  const bossJson = JSON.stringify(BOSS_STATEMENTS);
  const termsJson = JSON.stringify(KEY_SCIENCE_TERMS);

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Stickman Brothers: Science Quest HK P4</title>
<style>
  :root {
    --font-sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    --ink: #0f172a;
    --bg: #fffbeb;
    --card: #ffffff;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: var(--font-sans);
    background: var(--bg);
    color: var(--ink);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    user-select: none;
  }
  button {
    font-family: inherit;
    cursor: pointer;
    border: 3px solid var(--ink);
    border-radius: 14px;
    font-weight: 800;
    transition: transform 0.12s ease, background-color 0.12s ease;
  }
  button:active:not(:disabled) { transform: scale(0.97); }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  .hud {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 18px;
    background: #fef3c7;
    border-bottom: 3px solid var(--ink);
  }
  .hud-stats { display: flex; align-items: center; gap: 14px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .hud-controls { display: flex; align-items: center; gap: 8px; }
  .btn-sm { padding: 8px 14px; font-size: 14px; background: #fff; }
  .btn-primary { padding: 14px 28px; font-size: 18px; background: #f59e0b; color: #0f172a; box-shadow: 0 4px 0 #0f172a; }
  .main { flex: 1; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .panel {
    width: 100%;
    max-width: 960px;
    background: var(--card);
    border: 4px solid var(--ink);
    border-radius: 24px;
    padding: 24px;
    box-shadow: 0 8px 0 var(--ink);
  }
  .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; margin-top: 16px; }
  .choice-btn {
    padding: 16px;
    font-size: 16px;
    text-align: left;
    background: #f8fafc;
    min-height: 64px;
    line-height: 1.35;
  }
  .choice-btn:hover:not(:disabled) { background: #e0f2fe; }
  .choice-btn.correct { background: #bbf7d0; border-color: #15803d; }
  .choice-btn.wrong { background: #fecaca; border-color: #b91c1c; }
  .explain-box {
    margin-top: 16px;
    padding: 16px;
    border-radius: 16px;
    border: 3px solid var(--ink);
    background: #fef9c3;
    font-size: 16px;
    font-weight: 700;
  }
  .term-box {
    margin-top: 8px;
    padding: 8px 12px;
    border-radius: 10px;
    background: #e0f2fe;
    border: 2px dashed #0284c7;
    font-size: 14px;
    color: #0369a1;
    font-weight: 700;
  }
</style>
</head>
<body data-state="title">
  <div class="hud">
    <div class="hud-stats">
      <span>Stickman Brothers: Science Quest (HK P4)</span>
      <span>·</span>
      <span id="hud-xp">XP: 0</span>
      <span>·</span>
      <span id="hud-badges">Badges: 0/4</span>
    </div>
    <div class="hud-controls">
      <button class="btn-sm" style="background:#e9d5ff;" onclick="showQuizBank('ALL')">Quiz Bank (132 Qs)</button>
      <button class="btn-sm" id="btn-terms" onclick="toggleTerms()">Term Helper: ON</button>
      <button class="btn-sm" id="btn-sound" onclick="toggleSound()">Sound: ON</button>
      <button class="btn-sm" onclick="showMap()">World Map</button>
    </div>
  </div>
  <div class="main">
    <div class="panel" id="app"></div>
  </div>
<script>
const ZONES = ${zonesJson};
const BOSS = ${bossJson};
const TERMS = ${termsJson};
const STORAGE_KEY = 'stickman_p4_science_save_v1';

let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || {
  xp: 0, unlockedZone: 1, badges: [], zoneStars: {}, completedMiniTasks: [], bossDefeated: false, sound: true, terms: true
};

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  document.getElementById('hud-xp').textContent = 'XP: ' + state.xp;
  document.getElementById('hud-badges').textContent = 'Badges: ' + state.badges.length + '/4';
  document.getElementById('btn-terms').textContent = 'Term Helper: ' + (state.terms ? 'ON' : 'OFF');
  document.getElementById('btn-sound').textContent = 'Sound: ' + (state.sound ? 'ON' : 'OFF');
}

function beep(freq, dur) {
  if (!state.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.value = 0.12;
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch (e) {}
}

function toggleTerms() { state.terms = !state.terms; save(); renderCurrent(); }
function toggleSound() { state.sound = !state.sound; save(); }

let currentView = () => showTitle();
function renderCurrent() { currentView(); }

function showTitle() {
  document.body.dataset.state = 'title';
  currentView = showTitle;
  save();
  document.getElementById('app').innerHTML = \`
    <div style="text-align:center; padding: 16px 0;">
      <div style="display:flex; justify-content:center; align-items:center; gap:24px; margin-bottom:14px;">
        <div style="text-align:center;">
          <svg viewBox="0 0 140 170" style="width:96px;height:115px;">
            <path d="M 44 64 L 26 138 L 114 138 L 96 64 Z" fill="#1d4ed8" stroke="#0f172a" stroke-width="3.5"/>
            <rect x="42" y="108" width="56" height="9" fill="#1e293b" stroke="#0f172a" stroke-width="3.5"/>
            <rect x="43" y="117" width="23" height="35" fill="#1e3a8a" stroke="#0f172a" stroke-width="3.5"/>
            <rect x="74" y="117" width="23" height="35" fill="#1e3a8a" stroke="#0f172a" stroke-width="3.5"/>
            <path d="M 47 64 L 93 64 L 98 108 L 42 108 Z" fill="#2563eb" stroke="#0f172a" stroke-width="3.8"/>
            <polygon points="58,64 82,64 70,84" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/>
            <polygon points="67,67 73,67 74,94 70,99 66,94" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>
            <rect x="59" y="57" width="22" height="7" fill="#eab308" stroke="#0f172a" stroke-width="3"/>
            <rect x="46" y="20" width="48" height="38" rx="9" fill="#facc15" stroke="#0f172a" stroke-width="3.8"/>
            <rect x="59" y="7" width="22" height="8" rx="2" fill="#facc15" stroke="#0f172a" stroke-width="3.2"/>
            <path d="M 44 30 C 44 17, 54 13, 68 13 C 84 13, 96 17, 96 30 C 92 24, 85 22, 79 25 C 74 20, 64 20, 58 25 C 52 22, 47 24, 44 30 Z" fill="#1e293b" stroke="#0f172a" stroke-width="3.2"/>
            <rect x="49" y="31" width="18" height="13" rx="2.5" fill="#e0f2fe" stroke="#0f172a" stroke-width="3.2"/>
            <rect x="73" y="31" width="18" height="13" rx="2.5" fill="#e0f2fe" stroke="#0f172a" stroke-width="3.2"/>
            <line x1="67" y1="37" x2="73" y2="37" stroke="#0f172a" stroke-width="3.2"/>
            <circle cx="58" cy="37.5" r="3" fill="#0f172a"/>
            <circle cx="82" cy="37.5" r="3" fill="#0f172a"/>
            <path d="M 60 49 Q 70 55 80 49" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
          </svg>
          <div style="font-size:12px;font-weight:900;background:#dbeafe;border:2px solid #0f172a;border-radius:8px;padding:2px 8px;">BRYAN (LEGO Mage)</div>
        </div>
        <div style="text-align:center;">
          <svg viewBox="0 0 140 170" style="width:96px;height:115px;">
            <rect x="43" y="108" width="54" height="9" fill="#334155" stroke="#0f172a" stroke-width="3.5"/>
            <rect x="44" y="117" width="22" height="35" fill="#0f766e" stroke="#0f172a" stroke-width="3.5"/>
            <rect x="74" y="117" width="22" height="35" fill="#0f766e" stroke="#0f172a" stroke-width="3.5"/>
            <path d="M 48 65 L 92 65 L 97 108 L 43 108 Z" fill="#f97316" stroke="#0f172a" stroke-width="3.8"/>
            <polygon points="49,65 91,65 81,77 70,73 59,77" fill="#10b981" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="59" y="58" width="22" height="7" fill="#eab308" stroke="#0f172a" stroke-width="3"/>
            <rect x="47" y="22" width="46" height="37" rx="9" fill="#facc15" stroke="#0f172a" stroke-width="3.8"/>
            <rect x="60" y="7" width="20" height="7" rx="2" fill="#ea580c" stroke="#0f172a" stroke-width="3"/>
            <path d="M 45 33 C 45 14, 95 14, 95 33 Z" fill="#f97316" stroke="#0f172a" stroke-width="3.5"/>
            <path d="M 44 33 L 106 29 C 110 29, 110 36, 100 37 L 45 35 Z" fill="#ea580c" stroke="#0f172a" stroke-width="3.2"/>
            <circle cx="59" cy="24" r="5" fill="#bae6fd" stroke="#0f172a" stroke-width="2.5"/>
            <circle cx="77" cy="24" r="5" fill="#bae6fd" stroke="#0f172a" stroke-width="2.5"/>
            <circle cx="59" cy="42" r="5" fill="#0f172a"/>
            <circle cx="81" cy="42" r="5" fill="#0f172a"/>
            <circle cx="57" cy="40" r="1.8" fill="#fff"/>
            <circle cx="79" cy="40" r="1.8" fill="#fff"/>
            <path d="M 60 50 Q 70 59 80 50 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/>
          </svg>
          <div style="font-size:12px;font-weight:900;background:#ffedd5;border:2px solid #0f172a;border-radius:8px;padding:2px 8px;">CADEN (LEGO Alchemist)</div>
        </div>
      </div>
      <h1 style="font-size:32px; margin-bottom:8px;">Science Brothers RPG: Science Quest</h1>
      <p style="font-size:18px; color:#475569; margin-bottom:20px;">Hong Kong Primary 4 Science RPG Adventure with LEGO Brothers Bryan (Glasses Mage) & Caden (Cap Alchemist)!</p>
      <button class="btn-primary" data-start="true" onclick="showMap()">Start Adventure</button>
    </div>
  \`;
}

function showMap() {
  document.body.dataset.state = 'playing';
  currentView = showMap;
  save();
  let html = '<h2 style="font-size:26px; margin-bottom:12px;">Explore Science World Map</h2><div class="grid-2">';
  ZONES.forEach(z => {
    const unlocked = z.id <= state.unlockedZone;
    const hasBadge = state.badges.includes(z.id);
    const stars = state.zoneStars[z.id] || 0;
    html += \`
      <div style="border:3px solid #0f172a; border-radius:18px; padding:16px; background:\${unlocked ? z.bgAccent : '#f1f5f9'}">
        <div style="font-size:13px; font-weight:800; color:\${z.themeColor}">Zone \${z.id} · \${z.chineseTitle}</div>
        <h3 style="font-size:20px; margin:4px 0;">\${z.title}</h3>
        <p style="font-size:14px; color:#334155; margin-bottom:12px;">\${z.subtitle}</p>
        <div style="font-size:14px; font-weight:800; margin-bottom:12px;">Stars: \${'★'.repeat(stars)}\${'☆'.repeat(3-stars)} · \${hasBadge ? 'Badge Earned ✓' : 'No Badge Yet'}</div>
        <button class="btn-sm" style="background:#fff; width:100%; padding:12px;" \${unlocked ? '' : 'disabled'} onclick="openZone(\${z.id})">\${unlocked ? 'Enter Zone ' + z.id : 'Locked (Beat Zone ' + (z.id-1) + ')'}</button>
      </div>
    \`;
  });
  const bossReady = state.badges.length >= 4;
  html += \`
    <div style="border:3px solid #0f172a; border-radius:18px; padding:16px; background:\${bossReady ? '#fae8ff' : '#f1f5f9'}">
      <div style="font-size:13px; font-weight:800; color:#9333ea">FINAL BOSS FORTRESS</div>
      <h3 style="font-size:20px; margin:4px 0;">Dr. Chaos’s Mixed-Up Lab</h3>
      <p style="font-size:14px; color:#334155; margin-bottom:12px;">Collect all 4 Zone Badges to challenge Dr. Chaos and correct 5 mixed-up science facts!</p>
      <button class="btn-sm" style="background:#f0abfc; width:100%; padding:12px;" \${bossReady ? '' : 'disabled'} onclick="startBoss()">\${bossReady ? 'Challenge Dr. Chaos!' : 'Collect 4 Badges to Unlock'}</button>
    </div>
  </div>\`;
  document.getElementById('app').innerHTML = html;
}

function openZone(zoneId, sceneIdx = 0) {
  const z = ZONES.find(x => x.id === zoneId);
  currentView = () => openZone(zoneId, sceneIdx);
  const s = z.storyScenes[sceneIdx];
  document.getElementById('app').innerHTML = \`
    <div style="font-size:14px; font-weight:800; color:\${z.themeColor}">\${z.title} · Story Scene \${sceneIdx+1} of 3</div>
    <h2 style="font-size:24px; margin:8px 0;">\${s.speaker === 'NPC' ? z.npcName : s.speaker}: \${s.title}</h2>
    <p style="font-size:18px; line-height:1.55; margin:16px 0; padding:16px; background:#f8fafc; border:3px solid #0f172a; border-radius:16px;">"\${s.text}"</p>
    \${state.terms ? \`<div class="term-box">Key Science Terms: \${s.termNotes}</div>\` : ''}
    <div style="display:flex; justify-content:space-between; margin-top:20px; gap:10px;">
      <button class="btn-sm" onclick="showMap()">Back to Map</button>
      <div style="display:flex; gap:10px;">
        \${sceneIdx > 0 ? \`<button class="btn-sm" onclick="openZone(\${zoneId}, \${sceneIdx-1})">Previous Scene</button>\` : ''}
        \${sceneIdx < 2
          ? \`<button class="btn-primary" style="padding:10px 22px;" onclick="openZone(\${zoneId}, \${sceneIdx+1})">Next Scene</button>\`
          : \`<button class="btn-primary" style="padding:10px 22px;" onclick="startQuiz(\${zoneId})">Start 15-Question Quiz Battle!</button>\`}
      </div>
    </div>
  \`;
}

function shuffleArr(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
  }
  return copy;
}

function drawQuestions(pool, count) {
  return shuffleArr(pool).slice(0, count).map(q => {
    const indexed = q.choices.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    const shuf = shuffleArr(indexed);
    return Object.assign({}, q, {
      choices: shuf.map(x => x.text),
      correctIndex: shuf.findIndex(x => x.isCorrect)
    });
  });
}

function startQuiz(zoneId) {
  const z = ZONES.find(x => x.id === zoneId);
  const quizQuestions = drawQuestions(z.questions, 15);
  let qIdx = 0, hearts = 3, correct = 0, combo = 0, maxCombo = 0, answered = false;

  function renderQ() {
    currentView = renderQ;
    const q = quizQuestions[qIdx];
    const comboBonus = maxCombo >= 2 ? maxCombo * 5 : 0;
    let html = \`
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:12px; font-weight:800;">
        <span>\${z.title} vs \${z.monsterName}</span>
        <span>Question \${qIdx+1} / \${quizQuestions.length} (Random from \${z.questions.length}-Q Pool) · \${q.format}</span>
        <span style="background:#fde68a; border:2px solid #0f172a; border-radius:8px; padding:3px 8px; font-size:13px;">Combo x\${combo} \${comboBonus > 0 ? '(+' + comboBonus + ' XP Boost)' : ''}</span>
        <span style="color:#dc2626; font-size:20px;">Hearts: \${'♥'.repeat(hearts)}\${'♡'.repeat(3-hearts)}</span>
      </div>
      <h3 style="font-size:20px; line-height:1.4; margin-bottom:10px;">\${q.prompt}</h3>
      \${state.terms && q.termHint ? \`<div class="term-box">Key Terms: \${q.termHint}</div>\` : ''}
      <div class="grid-2" id="choices"></div>
      <div id="feedback"></div>
    \`;
    document.getElementById('app').innerHTML = html;
    const choicesEl = document.getElementById('choices');
    q.choices.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = ['A. ', 'B. ', 'C. ', 'D. '][idx] + c;
      btn.onclick = () => pick(idx);
      choicesEl.appendChild(btn);
    });
  }

  function pick(idx) {
    if (answered) return;
    answered = true;
    const q = quizQuestions[qIdx];
    const btns = document.querySelectorAll('.choice-btn');
    btns.forEach((b, i) => {
      b.disabled = true;
      if (i === q.correctIndex) b.classList.add('correct');
      else if (i === idx) b.classList.add('wrong');
    });
    if (idx === q.correctIndex) {
      correct++;
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      beep(660, 0.15);
    } else {
      hearts--;
      combo = 0;
      beep(180, 0.25);
    }

    document.getElementById('feedback').innerHTML = \`
      <div class="explain-box">
        <div>\${idx === q.correctIndex ? '✓ Correct Attack! Combo x' + combo + '!' : '✗ Oops! That cost 1 heart & reset your Combo.'}</div>
        <div style="margin-top:6px; font-weight:600;">Science Fact: \${q.explanation}</div>
        <div style="margin-top:12px; text-align:right;">
          <button class="btn-primary" style="padding:10px 20px; font-size:16px;" id="next-btn">\${hearts <= 0 ? 'See Battle Result' : (qIdx + 1 < quizQuestions.length ? 'Next Question' : 'Complete Battle!')}</button>
        </div>
      </div>
    \`;
    document.getElementById('next-btn').onclick = () => {
      if (hearts <= 0) finishQuiz(false);
      else if (qIdx + 1 < quizQuestions.length) { qIdx++; answered = false; renderQ(); }
      else finishQuiz(true);
    };
  }

  function finishQuiz(won) {
    const comboBonus = (won && maxCombo >= 2) ? maxCombo * 5 : 0;
    if (won) {
      state.xp += correct * 15 + hearts * 25 + comboBonus;
      if (!state.badges.includes(zoneId)) state.badges.push(zoneId);
      state.unlockedZone = Math.min(4, Math.max(state.unlockedZone, zoneId + 1));
      state.zoneStars[zoneId] = Math.max(state.zoneStars[zoneId] || 0, hearts);
      save();
    }
    document.getElementById('app').innerHTML = \`
      <div style="text-align:center; padding:16px;">
        <h2 style="font-size:28px; margin-bottom:10px;">\${won ? 'Victory! You earned the ' + z.badgeName + '!' : 'Out of Hearts! Try Again!'}</h2>
        <p style="font-size:18px; margin-bottom:20px;">You answered \${correct} / 15 correctly with \${hearts} hearts left · Best Combo x\${maxCombo} (+\${comboBonus} Combo XP).</p>
        <button class="btn-primary" onclick="showMap()">Return to World Map</button>
      </div>
    \`;
  }
  renderQ();
}

function startBoss() {
  const bossPool = drawQuestions(BOSS, 5);
  let idx = 0, hearts = 3, combo = 0, maxCombo = 0, answered = false;
  function renderB() {
    currentView = renderB;
    const b = bossPool[idx];
    const comboBonus = maxCombo >= 2 ? maxCombo * 5 : 0;
    document.getElementById('app').innerHTML = \`
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; font-weight:800; margin-bottom:12px;">
        <span style="color:#9333ea;">FINAL BOSS: Dr. Chaos</span>
        <span>Statement \${idx+1} / \${bossPool.length} (Random from \${BOSS.length}-Fact Pool)</span>
        <span style="background:#fde68a; border:2px solid #0f172a; border-radius:8px; padding:3px 8px; font-size:13px;">Combo x\${combo} \${comboBonus > 0 ? '(+' + comboBonus + ' XP Boost)' : ''}</span>
        <span style="color:#dc2626;">Hearts: \${'♥'.repeat(hearts)}\${'♡'.repeat(3-hearts)}</span>
      </div>
      <h3 style="font-size:20px; line-height:1.4; margin-bottom:10px;">\${b.wrongStatement}</h3>
      \${state.terms ? \`<div class="term-box">Key Terms: \${b.termHint}</div>\` : ''}
      <div class="grid-2" id="b-choices"></div>
      <div id="b-feedback"></div>
    \`;
    const el = document.getElementById('b-choices');
    b.choices.forEach((c, i) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = ['A. ', 'B. ', 'C. ', 'D. '][i] + c;
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        if (i === b.correctIndex) {
          combo++;
          if (combo > maxCombo) maxCombo = combo;
          beep(780, 0.15);
        } else {
          hearts--;
          combo = 0;
          beep(160, 0.25);
        }
        document.getElementById('b-feedback').innerHTML = \`
          <div class="explain-box">
            <div>\${i === b.correctIndex ? '✓ Fact Corrected! Combo x' + combo + '!' : '✗ Wrong correction! Combo reset.'}</div>
            <div style="margin-top:6px;">\${b.explanation}</div>
            <div style="margin-top:12px; text-align:right;">
              <button class="btn-primary" style="padding:8px 18px; font-size:15px;" id="b-next">Continue</button>
            </div>
          </div>
        \`;
        document.getElementById('b-next').onclick = () => {
          if (hearts <= 0) showMap();
          else if (idx + 1 < bossPool.length) { idx++; answered = false; renderB(); }
          else {
            const bonus = maxCombo >= 2 ? maxCombo * 5 : 0;
            state.bossDefeated = true; state.xp += 300 + bonus; save();
            document.getElementById('app').innerHTML = '<div style="text-align:center;padding:20px;"><h2>Dr. Chaos Defeated! You are P4 Science Champions! (Best Combo x' + maxCombo + ', +' + bonus + ' Bonus XP)</h2><br><button class="btn-primary" onclick="showMap()">Back to World Map</button></div>';
          }
        };
      };
      el.appendChild(btn);
    });
  }
  renderB();
}

let bankTopic = 'ALL';
let bankReveal = false;
let bankAnswers = {};

function showQuizBank(topic = bankTopic) {
  bankTopic = topic;
  document.body.dataset.state = 'playing';
  currentView = () => showQuizBank(bankTopic);
  save();

  const allItems = [];
  ZONES.forEach(z => {
    z.questions.forEach((q, idx) => {
      allItems.push({
        id: q.id,
        topicKey: 'ZONE_' + z.id,
        topicTitle: 'Unit ' + z.id + ': ' + z.title + ' (' + z.chineseTitle + ')',
        num: idx + 1,
        format: q.format,
        prompt: q.prompt,
        termHint: q.termHint,
        choices: q.choices,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        bg: z.bgAccent
      });
    });
  });
  BOSS.forEach((b, idx) => {
    allItems.push({
      id: b.id,
      topicKey: 'BOSS',
      topicTitle: 'Final Boss: Dr. Chaos Mixed-Up Facts (綜合迷思糾正)',
      num: idx + 1,
      format: 'Correction',
      prompt: b.wrongStatement,
      termHint: b.termHint,
      choices: b.choices,
      correctIndex: b.correctIndex,
      explanation: b.explanation,
      bg: '#fae8ff'
    });
  });

  const filtered = bankTopic === 'ALL' ? allItems : allItems.filter(x => x.topicKey === bankTopic);

  let html = \`
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
      <div>
        <h2 style="font-size:24px;">Bryan & Caden’s P4 Science Quiz Bank (\${filtered.length} / \${allItems.length} Qs)</h2>
        <p style="font-size:14px; color:#475569;">Browse all questions by topic and click any choice to practice!</p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn-sm" style="background:\${bankReveal ? '#86efac' : '#fff'}" onclick="bankReveal=!bankReveal; showQuizBank(bankTopic)">Show All Answers: \${bankReveal ? 'ON' : 'OFF'}</button>
        <button class="btn-sm" style="background:#fecdd3" onclick="bankAnswers={}; showQuizBank(bankTopic)">Reset Practice</button>
        <button class="btn-sm" style="background:#fde68a" onclick="showMap()">Back to World Map</button>
      </div>
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px;">
      <button class="btn-sm" style="background:\${bankTopic==='ALL'?'#d8b4fe':'#fff'}" onclick="showQuizBank('ALL')">All Topics (\${allItems.length})</button>
      \${ZONES.map(z => \`<button class="btn-sm" style="background:\${bankTopic==='ZONE_'+z.id?'#d8b4fe':'#fff'}" onclick="showQuizBank('ZONE_\${z.id}')">Unit \${z.id} (\${z.questions.length})</button>\`).join('')}
      <button class="btn-sm" style="background:\${bankTopic==='BOSS'?'#d8b4fe':'#fff'}" onclick="showQuizBank('BOSS')">Dr. Chaos (\${BOSS.length})</button>
    </div>
    <div style="display:flex; flex-direction:column; gap:14px;">
  \`;

  filtered.forEach(item => {
    const picked = bankAnswers[item.id];
    const showAns = picked !== undefined || bankReveal;
    html += \`
      <div style="border:3px solid #0f172a; border-radius:18px; padding:16px; background:\${item.bg}">
        <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:800; margin-bottom:6px;">
          <span>\${item.topicTitle} · Q#\${item.num}</span>
          <span>Format: \${item.format}</span>
        </div>
        <div style="font-size:17px; font-weight:800; background:#fff; border:2px solid #0f172a; border-radius:12px; padding:12px; margin-bottom:10px;">
          \${item.prompt}
          \${state.terms && item.termHint ? \`<div class="term-box">\${item.termHint}</div>\` : ''}
        </div>
        <div class="grid-2">
          \${item.choices.map((c, idx) => {
            let cls = 'choice-btn';
            if (showAns) {
              if (idx === item.correctIndex) cls += ' correct';
              else if (picked === idx) cls += ' wrong';
            }
            return \`<button class="\${cls}" style="min-height:48px; padding:10px 12px; font-size:14px;" onclick="bankPick('\${item.id}', \${idx}, \${item.correctIndex})">\${['A. ','B. ','C. ','D. '][idx]}\${c}</button>\`;
          }).join('')}
        </div>
        \${showAns ? \`<div class="explain-box" style="margin-top:10px; font-size:14px;">Science Fact (\${['A','B','C','D'][item.correctIndex]}): \${item.explanation}</div>\` : ''}
      </div>
    \`;
  });

  html += '</div>';
  document.getElementById('app').innerHTML = html;
}

function bankPick(id, idx, correctIdx) {
  bankAnswers[id] = idx;
  if (idx === correctIdx) beep(660, 0.12);
  else beep(180, 0.2);
  showQuizBank(bankTopic);
}

showTitle();
</script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'stickman-brothers-p4-science-rpg.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
