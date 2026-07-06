(() => {
  const root = document.documentElement;

  const scoreEl = document.getElementById('score');
  const highScoreEl = document.getElementById('high-score');

  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');

  // Pages / home UI
  const pageHome = document.getElementById('page-home');
  const pageGame = document.getElementById('page-game');

  const btnStart = document.getElementById('btn-start');
  const btnContinue = document.getElementById('btn-continue');
  const btnHighScores = document.getElementById('btn-high-scores');
  const btnSettings = document.getElementById('btn-settings');
  const btnHow = document.getElementById('btn-how');
  const btnAchievements = document.getElementById('btn-achievements');
  const btnStatistics = document.getElementById('btn-statistics');

  const btnAbout = document.getElementById('btn-about');
  const btnExit = document.getElementById('btn-exit');

  const homePanel = document.getElementById('home-panel');
  const homePanelTitle = document.getElementById('home-panel-title');
  const homePanelBody = document.getElementById('home-panel-body');
  const panelClose = document.getElementById('panel-close');

  const overlay = document.getElementById('overlay');

  const overlayTitle = document.getElementById('overlay-title');
  const overlaySubtitle = document.getElementById('overlay-subtitle');

  const startBtn = document.getElementById('start-button');
  const resumeBtn = document.getElementById('resume-button');
  const restartBtn = document.getElementById('restart-button');

  const loadingEl = document.getElementById('loading');

  // ---- UI MODULE ----

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentPage = 'home';

  const showPage = (pageName) => {
    currentPage = pageName;

    if (pageHome) pageHome.classList.toggle('page--active', pageName === 'home');
    if (pageGame) pageGame.classList.toggle('page--active', pageName === 'game');

    // Avoid overlay showing on the home page
    if (pageName === 'home') {
      if (overlay) overlay.style.display = 'none';
    }
  };

  const openPanel = (title, html) => {
    if (!homePanel || !homePanelTitle || !homePanelBody) return;
    homePanelTitle.textContent = title;
    homePanelBody.innerHTML = html;
    homePanel.setAttribute('aria-hidden', 'false');
    homePanel.style.display = 'block';
  };

  const closePanel = () => {
    if (!homePanel) return;
    homePanel.setAttribute('aria-hidden', 'true');
    homePanel.style.display = 'none';
  };

  const setAchievements = (key, delta) => {
    const A_KEY = 'snakeAchievements';
    const raw = localStorage.getItem(A_KEY);
    const data = raw ? JSON.parse(raw) : {};
    const next = Number(data[key] || 0) + delta;
    data[key] = next;
    localStorage.setItem(A_KEY, JSON.stringify(data));
    return next;
  };

  const setAchievementFlag = (key) => {
    setAchievements(key, 1);
  };

  const maybeAwardAchievement = (condition, key) => {
    if (!condition) return;
    const raw = localStorage.getItem('snakeAchievements');
    const data = raw ? JSON.parse(raw) : {};
    if (Number(data[key] || 0) >= 1) return;
    localStorage.setItem('snakeAchievements', JSON.stringify({ ...data, [key]: 1 }));
  };


  const getAchievements = () => {
    const A_KEY = 'snakeAchievements';
    const raw = localStorage.getItem(A_KEY);
    return raw ? JSON.parse(raw) : {};
  };

  const HIGHS_KEY = 'snakeHighScores';
  const getHighScores = () => {
    const raw = localStorage.getItem(HIGHS_KEY);
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  };

  const setHighScores = (scores) => {
    localStorage.setItem(HIGHS_KEY, JSON.stringify(scores));
  };

  const addRunToHighScores = (value) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return;
    const list = getHighScores();
    list.push({ value, at: Date.now() });
    list.sort((a, b) => b.value - a.value);
    setHighScores(list.slice(0, 10));
  };

  const renderHomeHighScores = () => {
    const list = getHighScores();
    if (!homePanelBody) return;

    const rows = list.length
      ? list
          .map((s, i) => `<tr><td>#${i + 1}</td><td>${String(s.value)}</td><td>${new Date(s.at).toLocaleDateString()}</td></tr>`)
          .join('')
      : `<tr><td colspan="3" style="color: var(--muted);font-weight:700;">No runs yet — start your first game.</td></tr>`;

    openPanel(
      'High Scores',
      `
      <table class="table" aria-label="Top 10 high scores">
        <thead><tr><th>Rank</th><th>Score</th><th>Date</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `
    );
  };

  const renderHowToPlay = () => {
    openPanel(
      'How to Play',
      `
      <ul class="bullets">
        <li><b>Goal:</b> Eat neon food to grow and score.</li>
        <li><b>Controls:</b> Arrow keys or <b>WASD</b> to steer. <b>Space</b> pauses.</li>
        <li><b>Rules:</b> Hitting the wall or your tail ends the run.</li>
        <li><b>Tip:</b> Queue turns to avoid accidental reverses.</li>
      </ul>
    `
    );
  };

  const renderAchievements = () => {
    const a = getAchievements();

    const isDone = (done) => (done ? '✅' : '⬜');
    const curLen = Number(a.longestSnake || 0);
    const curStreak = Number(a.comboStreak || 0);

    openPanel(
      'Achievements',
      `
      <div style="display:grid;gap:12px;">
        <div class="ach-row">${isDone(Number(a.firstGame || 0) >= 1)} <b>First Game</b></div>
        <div class="ach-row">${isDone(Number(a.score50 || 0) >= 1)} <b>Score 50</b></div>
        <div class="ach-row">${isDone(Number(a.score100 || 0) >= 1)} <b>Score 100</b></div>
        <div class="ach-row">${isDone(Number(a.score250 || 0) >= 1)} <b>Score 250</b></div>

        <div class="ach-row">${isDone(curLen >= 50)} <b>Longest Snake</b> <span style="color:var(--muted);">(${curLen}/50)</span></div>
        <div class="ach-row">${isDone(Number(a.speedDemon || 0) >= 1)} <b>Speed Demon</b></div>
        <div class="ach-row">${isDone(Number(a.perfectRun || 0) >= 1)} <b>Perfect Run</b></div>

        <div class="ach-row">${isDone(Number(a.foodCollector || 0) >= 1)} <b>Food Collector</b> <span style="color:var(--muted);">(${Number(a.foodsEaten || 0)}/100)</span></div>
        <div class="ach-row">${isDone(Number(a.goldenHunter || 0) >= 1)} <b>Golden Hunter</b></div>

        <div class="ach-row" style="color:var(--muted);font-weight:650;">
          <span>Combo streak (for reference):</span> <b style="color:var(--text);">${curStreak}</b>
        </div>
      </div>
    `
    );
  };

  const renderAbout = () => {
    openPanel(
      'About',
      `
      <p style="margin:0;color:var(--muted);font-weight:650;line-height:1.5;">
        Snake is a neon indie arcade remake. Smooth UI, crisp gameplay, and local progress.
      </p>
      <div style="margin-top:12px;display:grid;gap:8px;">
        <div><b>Version:</b> ${new Date().getFullYear()}.1</div>
        <div><b>High Scores:</b> saved locally in your browser</div>
      </div>
    `
    );
  };

  const SETTINGS_KEY = 'snakeSettings';

  const defaultSettings = () => ({
    musicOn: true,
    sfxOn: true,
    difficulty: 'auto', // auto | casual | classic | hardcore
    gameSpeed: 120, // base tickMs
    theme: 'dark', // dark | light
    background: 'neon', // neon | void | sunburst
    snakeColor: '#39ff88',
    gridOn: true,
    fps: 60, // for optional draw throttle
    keyboard: {
      up: 'ArrowUp',
      down: 'ArrowDown',
      left: 'ArrowLeft',
      right: 'ArrowRight',
      pause: ' ', // Space
      restart: 'r',
    },
  });

  const loadSettings = () => {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings();
    try {
      const parsed = JSON.parse(raw);
      const d = defaultSettings();
      return {
        ...d,
        ...parsed,
        keyboard: {
          ...d.keyboard,
          ...(parsed.keyboard || {}),
        },
      };
    } catch {
      return defaultSettings();
    }
  };

  const settings = loadSettings();

  const saveSettings = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  };

  const applyVisualSettings = () => {
    // Snake color
    document.body.style.setProperty('--snake', settings.snakeColor);

    // Theme (applyTheme + theme constants are declared later)
    // Guard: avoid referencing undefined constants.
    if (typeof applyTheme === 'function' && typeof THEME_LIGHT !== 'undefined' && typeof THEME_DARK !== 'undefined') {
      applyTheme(settings.theme === 'light' ? THEME_LIGHT : THEME_DARK);
    }


    // Background selection (CSS vars)
    // We only change body::before/after vibe by using --bg and --accent/--accent2.
    if (settings.background === 'void') {
      document.body.style.setProperty('--accent2', '#7f5cff');
      document.body.style.setProperty('--accent', '#39ff88');
      document.body.style.setProperty('--bg', settings.theme === 'light' ? '#f3f0ff' : '#050018');
    } else if (settings.background === 'sunburst') {
      document.body.style.setProperty('--accent', '#ffd166');
      document.body.style.setProperty('--accent2', '#4cc9f0');
      document.body.style.setProperty('--bg', settings.theme === 'light' ? '#fff7e6' : '#120a00');
    } else {
      // neon default: revert to CSS defaults by removing overrides
      document.body.style.removeProperty('--accent');
      document.body.style.removeProperty('--accent2');
      document.body.style.removeProperty('--bg');
    }

    // Grid on/off (draw() checks this)
    // (stored in settings.gridOn)
  };

  // Theme helpers (applyTheme) are declared later in this file.
  // Avoid referencing them before initialization.
  // We’ll apply visual settings after applyTheme is defined.


  const applyGameplaySettings = () => {

    // Difficulty affects updateDifficulty behavior by choosing how much speed scales.
    // We'll keep auto scaling but allow user tick rate.
    tickMs = Number(settings.gameSpeed) || tickMs;
  };

  // applyGameplaySettings() must run after tickMs is declared in the game section.

  const renderSettings = () => {
    const isLight = settings.theme === 'light';

    const keyboardLabel = (key) => {
      if (key === ' ') return 'Space';
      return key;
    };

    openPanel(
      'Settings',
      `
      <div style="display:grid;gap:14px;">
        <div>
          <b>Music</b>
          <div style="color:var(--muted);font-weight:650;margin-top:6px;display:flex;gap:10px;align-items:center;justify-content:space-between;">
            <label style="display:flex;gap:10px;align-items:center;cursor:pointer;">
              <input id="set-music" type="checkbox" ${settings.musicOn ? 'checked' : ''} />
              Music On/Off
            </label>
          </div>
        </div>

        <div>
          <b>Sound Effects</b>
          <div style="color:var(--muted);font-weight:650;margin-top:6px;display:flex;gap:10px;align-items:center;justify-content:space-between;">
            <label style="display:flex;gap:10px;align-items:center;cursor:pointer;">
              <input id="set-sfx" type="checkbox" ${settings.sfxOn ? 'checked' : ''} />
              Sound Effects On/Off
            </label>
          </div>
        </div>

        <div style="display:grid;gap:10px;">
          <b>Difficulty</b>
          <select id="set-difficulty" style="width:100%;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:var(--text);font-weight:800;">
            <option value="auto" ${settings.difficulty === 'auto' ? 'selected' : ''}>Auto</option>
            <option value="casual" ${settings.difficulty === 'casual' ? 'selected' : ''}>Casual</option>
            <option value="classic" ${settings.difficulty === 'classic' ? 'selected' : ''}>Classic</option>
            <option value="hardcore" ${settings.difficulty === 'hardcore' ? 'selected' : ''}>Hardcore</option>
          </select>
        </div>

        <div style="display:grid;gap:10px;">
          <b>Game Speed</b>
          <div style="color:var(--muted);font-weight:650;font-size:13px;">Tick rate: <span id="set-speed-val">${settings.gameSpeed}</span> ms</div>
          <input id="set-speed" type="range" min="70" max="160" step="5" value="${settings.gameSpeed}" />
        </div>

        <div style="display:grid;gap:10px;">
          <b>Theme</b>
          <select id="set-theme" style="width:100%;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:var(--text);font-weight:800;">
            <option value="dark" ${isLight ? '' : 'selected'}>Dark</option>
            <option value="light" ${isLight ? 'selected' : ''}>Light</option>
          </select>
        </div>

        <div style="display:grid;gap:10px;">
          <b>Background</b>
          <select id="set-bg" style="width:100%;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:var(--text);font-weight:800;">
            <option value="neon" ${settings.background === 'neon' ? 'selected' : ''}>Neon</option>
            <option value="void" ${settings.background === 'void' ? 'selected' : ''}>Void</option>
            <option value="sunburst" ${settings.background === 'sunburst' ? 'selected' : ''}>Sunburst</option>
          </select>
        </div>

        <div style="display:grid;gap:10px;">
          <b>Snake Color</b>
          <div style="display:flex;gap:12px;align-items:center;">
            <input id="set-snake-color" type="color" value="${settings.snakeColor}" style="width:56px;height:40px;border:none;background:transparent;" />
            <div style="color:var(--muted);font-weight:800;">${settings.snakeColor}</div>
          </div>
        </div>

        <div>
          <b>Grid</b>
          <div style="margin-top:6px;">
            <label style="display:flex;gap:10px;align-items:center;cursor:pointer;">
              <input id="set-grid" type="checkbox" ${settings.gridOn ? 'checked' : ''} />
              Grid On/Off
            </label>
          </div>
        </div>

        <div style="display:grid;gap:10px;">
          <b>FPS Selector</b>
          <select id="set-fps" style="width:100%;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:var(--text);font-weight:800;">
            <option value="30" ${settings.fps === 30 ? 'selected' : ''}>30 FPS</option>
            <option value="60" ${settings.fps === 60 ? 'selected' : ''}>60 FPS</option>
            <option value="90" ${settings.fps === 90 ? 'selected' : ''}>90 FPS</option>
          </select>
        </div>

        <div style="display:grid;gap:10px;">
          <b>Keyboard Customization</b>
          <div style="color:var(--muted);font-weight:650;font-size:13px;line-height:1.4;">
            Remap direction keys. Click a field, then press the desired key.
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <label style="display:grid;gap:6px;">
              <span style="color:var(--muted);font-weight:900;font-size:12px;">Up</span>
              <input class="kb-field" data-kb="up" value="${keyboardLabel(settings.keyboard.up)}" />
            </label>
            <label style="display:grid;gap:6px;">
              <span style="color:var(--muted);font-weight:900;font-size:12px;">Down</span>
              <input class="kb-field" data-kb="down" value="${keyboardLabel(settings.keyboard.down)}" />
            </label>
            <label style="display:grid;gap:6px;">
              <span style="color:var(--muted);font-weight:900;font-size:12px;">Left</span>
              <input class="kb-field" data-kb="left" value="${keyboardLabel(settings.keyboard.left)}" />
            </label>
            <label style="display:grid;gap:6px;">
              <span style="color:var(--muted);font-weight:900;font-size:12px;">Right</span>
              <input class="kb-field" data-kb="right" value="${keyboardLabel(settings.keyboard.right)}" />
            </label>
          </div>
        </div>

        <button id="settings-reset" class="menu-tile" type="button" style="text-align:center;">
          <span class="tile-title">Reset local progress</span>
          <span class="tile-sub">High Scores + Achievements</span>
        </button>

        <button id="settings-save-close" class="menu-tile menu-tile--primary" type="button" style="text-align:center;">
          <span class="tile-title">Save</span>
          <span class="tile-sub">Apply &amp; close</span>
        </button>
      </div>
    `
    );

    const settingsSaveClose = document.getElementById('settings-save-close');
    const resetBtn = document.getElementById('settings-reset');

    const setSpeedVal = document.getElementById('set-speed-val');
    const speedRange = document.getElementById('set-speed');
    const snakeColorInput = document.getElementById('set-snake-color');
    const snakeColorPreview = snakeColorInput ? snakeColorInput.nextElementSibling : null;

    const persistAndApply = () => {
      saveSettings();
      applyVisualSettings();
      applyGameplaySettings();
    };

    if (speedRange) {
      speedRange.addEventListener('input', () => {
        settings.gameSpeed = Number(speedRange.value);
        if (setSpeedVal) setSpeedVal.textContent = String(settings.gameSpeed);
      });
      speedRange.addEventListener('change', persistAndApply);
    }

    const musicCb = document.getElementById('set-music');
    if (musicCb) musicCb.addEventListener('change', () => {
      settings.musicOn = !!musicCb.checked;
    });

    const sfxCb = document.getElementById('set-sfx');
    if (sfxCb) sfxCb.addEventListener('change', () => {
      settings.sfxOn = !!sfxCb.checked;
    });

    const diffSelect = document.getElementById('set-difficulty');
    if (diffSelect) diffSelect.addEventListener('change', () => {
      settings.difficulty = diffSelect.value;
    });

    const themeSelect = document.getElementById('set-theme');
    if (themeSelect) themeSelect.addEventListener('change', () => {
      settings.theme = themeSelect.value;
      persistAndApply();
    });

    const bgSelect = document.getElementById('set-bg');
    if (bgSelect) bgSelect.addEventListener('change', () => {
      settings.background = bgSelect.value;
      persistAndApply();
    });

    const gridCb = document.getElementById('set-grid');
    if (gridCb) gridCb.addEventListener('change', () => {
      settings.gridOn = !!gridCb.checked;
      persistAndApply();
    });

    const fpsSelect = document.getElementById('set-fps');
    if (fpsSelect) fpsSelect.addEventListener('change', () => {
      settings.fps = Number(fpsSelect.value) || settings.fps;
      persistAndApply();
    });

    if (snakeColorInput) {
      snakeColorInput.addEventListener('input', () => {
        settings.snakeColor = snakeColorInput.value;
        if (snakeColorPreview) snakeColorPreview.textContent = settings.snakeColor;
      });
      snakeColorInput.addEventListener('change', persistAndApply);
    }

    // Keyboard remap fields
    let kbAwaiting = null;
    const kbFields = document.querySelectorAll('.kb-field');
    kbFields.forEach((input) => {
      input.addEventListener('focus', () => {
        kbAwaiting = input.getAttribute('data-kb');
      });
      input.addEventListener('click', () => {
        kbAwaiting = input.getAttribute('data-kb');
      });
    });

    const onKbKeyDown = (e) => {
      if (!kbAwaiting) return;
      e.preventDefault();
      const k = e.key;
      const normalized = k === ' ' ? ' ' : k;
      settings.keyboard[kbAwaiting] = normalized;
      // update input value
      const target = document.querySelector(`.kb-field[data-kb="${kbAwaiting}"]`);
      if (target) target.value = normalized === ' ' ? 'Space' : normalized;
      kbAwaiting = null;
      persistAndApply();
    };

    window.addEventListener('keydown', onKbKeyDown, { capture: true });

    const cleanupKb = () => {
      window.removeEventListener('keydown', onKbKeyDown, { capture: true });
    };

    // Save + Close
    if (settingsSaveClose) {
      settingsSaveClose.addEventListener('click', () => {
        persistAndApply();
        cleanupKb();
        closePanel();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        localStorage.removeItem('snakeHighScores');
        localStorage.removeItem('snakeAchievements');
        localStorage.removeItem('snakeHighScore');
        // Refresh displayed values
        highScore = getHighScore();
        renderScore();
        cleanupKb();
        closePanel();
      });
    }

    if (panelClose) {
      panelClose.addEventListener('click', () => {
        cleanupKb();
      }, { once: true });
    }
  };

  const showLoading = () => {

    if (!loadingEl) return;
    loadingEl.classList.remove('is-hidden');
  };

  const hideLoading = () => {
    if (!loadingEl) return;
    loadingEl.classList.add('is-hidden');
  };

  const bumpScore = () => {
    if (!scoreEl) return;
    scoreEl.classList.remove('is-bumping');
    // Force reflow so the animation triggers reliably
    // eslint-disable-next-line no-unused-expressions
    scoreEl.offsetHeight;
    scoreEl.classList.add('is-bumping');
    setTimeout(() => scoreEl.classList.remove('is-bumping'), 220);
  };

  const setScore = (next) => {
    score = next;
    renderScore();
    bumpScore();
  };


  // ---- Statistics dashboard (animated, persisted) ----

  const formatDuration = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    if (mm > 0) return `${mm}m ${String(ss).padStart(2, '0')}s`;
    return `${ss}s`;
  };

  const getRunStats = () => {
    const raw = localStorage.getItem('snakeRunStats');
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  };

  const computeDashboard = (runs) => {
    const safe = Array.isArray(runs) ? runs : [];
    const n = safe.length;
    const sum = (arr) => arr.reduce((a, b) => a + b, 0);

    const highestScore = n ? Math.max(...safe.map((r) => Number(r.score || 0))) : 0;
    const avgScore = n ? sum(safe.map((r) => Number(r.score || 0))) / n : 0;
    const longestSnake = n ? Math.max(...safe.map((r) => Number(r.maxSnakeLength || 0))) : 0;

    const foodsTotal = n ? sum(safe.map((r) => Number(r.foodsCollected || 0))) : 0;
    const goldenTotal = n ? sum(safe.map((r) => Number(r.goldenFoodsCollected || 0))) : 0;
    const powerUpsTotal = n ? sum(safe.map((r) => Number(r.powerUpsUsed || 0))) : 0;

    const avgSurvivalMs = n ? sum(safe.map((r) => Number(r.durationMs || 0))) / n : 0;
    const fastestWinMs = null; // game currently has no win condition

    const totalPlayMs = n ? sum(safe.map((r) => Number(r.durationMs || 0))) : 0;

    // Used for animated chart history (last 20 runs)
    const lastRuns = safe.slice(-20);

    return {
      gamesPlayed: n,
      highestScore,
      avgScore,
      longestSnake,
      foodsTotal,
      goldenTotal,
      powerUpsTotal,
      avgSurvivalMs,
      fastestWinMs,
      totalPlayMs,
      lastRuns,
    };
  };

  const animateNumber = (el, to, durationMs = 900) => {
    if (!el) return;
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      el.textContent = String(Math.round(to));
      return;
    }

    const from = Number(el.dataset.from || el.textContent || 0);
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / durationMs);
      // smoothstep
      const eased = p * p * (3 - 2 * p);
      const v = from + (to - from) * eased;
      el.textContent = String(Math.round(v));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.dataset.from = String(from);
    requestAnimationFrame(tick);
  };

  const renderStatisticsDashboard = () => {
    const runs = getRunStats();
    const d = computeDashboard(runs);
    const n = d.gamesPlayed;

    openPanel(
      'Statistics',
      `
      <div class="stats-header" style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="display:grid;gap:6px;">
          <div style="font-weight:950;font-size:14px;color:var(--muted);">Games played</div>
          <div style="font-size:34px;font-weight:1000;letter-spacing:0.3px;">
            <span class="stats-num" id="st-games">${n}</span>
          </div>
        </div>
        <div style="display:grid;gap:6px;min-width:220px;">
          <div style="font-weight:950;font-size:14px;color:var(--muted);">Total play time</div>
          <div style="font-size:20px;font-weight:900;">
            <span id="st-total-play">${formatDuration(d.totalPlayMs)}</span>
          </div>
          <div style="font-weight:750;font-size:12px;color:var(--muted);">(pause-aware survival not perfect yet)</div>
        </div>
      </div>

      <div class="stats-grid" style="margin-top:14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;">
        <div class="stats-card">
          <div class="stats-card-title">Highest Score</div>
          <div class="stats-card-value"><span id="st-highest">${d.highestScore}</span></div>
          <div class="stats-bar" aria-hidden="true"><span class="stats-bar__fill stats-bar__fill--green" id="st-highest-bar"></span></div>
        </div>

        <div class="stats-card">
          <div class="stats-card-title">Average Score</div>
          <div class="stats-card-value"><span id="st-avg-score">${Math.round(d.avgScore)}</span></div>
          <div class="stats-bar" aria-hidden="true"><span class="stats-bar__fill stats-bar__fill--cyan" id="st-avg-score-bar"></span></div>
        </div>

        <div class="stats-card">
          <div class="stats-card-title">Longest Snake</div>
          <div class="stats-card-value"><span id="st-longest">${d.longestSnake}</span></div>
          <div class="stats-bar" aria-hidden="true"><span class="stats-bar__fill stats-bar__fill--lime" id="st-longest-bar"></span></div>
        </div>

        <div class="stats-card">
          <div class="stats-card-title">Average Survival Time</div>
          <div class="stats-card-value" style="font-variant-numeric:tabular-nums;"><span id="st-avg-survival">${formatDuration(d.avgSurvivalMs)}</span></div>
          <div class="stats-mini" style="font-weight:800;color:var(--muted);font-size:12px;">Fast loss → short survival</div>
        </div>

        <div class="stats-card">
          <div class="stats-card-title">Food Collected</div>
          <div class="stats-card-value"><span id="st-food">${d.foodsTotal}</span></div>
          <div class="stats-bar" aria-hidden="true"><span class="stats-bar__fill stats-bar__fill--red" id="st-food-bar"></span></div>
        </div>

        <div class="stats-card">
          <div class="stats-card-title">Golden Food Collected</div>
          <div class="stats-card-value"><span id="st-golden">${d.goldenTotal}</span></div>
          <div class="stats-bar" aria-hidden="true"><span class="stats-bar__fill stats-bar__fill--gold" id="st-golden-bar"></span></div>
        </div>

        <div class="stats-card">
          <div class="stats-card-title">Power-ups Used</div>
          <div class="stats-card-value"><span id="st-powerups">${d.powerUpsTotal}</span></div>
          <div class="stats-bar" aria-hidden="true"><span class="stats-bar__fill stats-bar__fill--purple" id="st-powerups-bar"></span></div>
        </div>

        <div class="stats-card">
          <div class="stats-card-title">Fastest Win</div>
          <div class="stats-card-value"><span id="st-fastest">${d.fastestWinMs == null ? '—' : formatDuration(d.fastestWinMs)}</span></div>
          <div class="stats-mini" style="font-weight:800;color:var(--muted);font-size:12px;">No win condition yet</div>
        </div>
      </div>

      <div class="stats-charts" style="margin-top:14px;display:grid;grid-template-columns:1.2fr 0.8fr;gap:12px;align-items:stretch;">
        <div class="stats-card" style="min-height:220px;">
          <div class="stats-card-title">Score Trend (last 20 runs)</div>
          <canvas id="st-chart-line" width="520" height="180" style="width:100%;height:180px;"></canvas>
        </div>

        <div class="stats-card" style="display:grid;align-content:start;gap:12px;">
          <div class="stats-card-title">Run Heat (newest → oldest)</div>
          <div style="display:grid;gap:8px;">
            <div style="display:flex;justify-content:space-between;color:var(--muted);font-weight:850;font-size:12px;">
              <span>Low</span>
              <span>High</span>
            </div>
            <canvas id="st-chart-heat" width="240" height="120" style="width:100%;height:120px;"></canvas>
          </div>
        </div>
      </div>

      <div style="margin-top:12px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <button id="st-clear" class="menu-tile" type="button" style="padding:12px 16px;">
          <span class="tile-title">Reset stats</span>
          <span class="tile-sub">Clears run history only</span>
        </button>
        <div style="color:var(--muted);font-weight:750;font-size:12px;align-self:center;">
          Stats saved locally in your browser.
        </div>
      </div>
    `
    );

    // Animate numbers & bars
    const highestEl = document.getElementById('st-highest');
    const avgScoreEl = document.getElementById('st-avg-score');
    const longestEl = document.getElementById('st-longest');
    const foodEl = document.getElementById('st-food');
    const goldenEl = document.getElementById('st-golden');
    const powerEl = document.getElementById('st-powerups');

    const highestBar = document.getElementById('st-highest-bar');
    const avgBar = document.getElementById('st-avg-score-bar');
    const longestBar = document.getElementById('st-longest-bar');
    const foodBar = document.getElementById('st-food-bar');
    const goldenBar = document.getElementById('st-golden-bar');
    const powerBar = document.getElementById('st-powerups-bar');

    const maxScoreAll = Math.max(1, d.highestScore, Math.round(d.avgScore));
    const maxLenAll = Math.max(1, d.longestSnake);
    const maxFoodAll = Math.max(1, d.foodsTotal);
    const maxGoldenAll = Math.max(1, d.goldenTotal);
    const maxPowerAll = Math.max(1, d.powerUpsTotal);

    const setBar = (bar, pct) => {
      if (!bar) return;
      bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    };

    animateNumber(highestEl, d.highestScore);
    animateNumber(avgScoreEl, Math.round(d.avgScore));
    animateNumber(longestEl, d.longestSnake);
    animateNumber(foodEl, d.foodsTotal);
    animateNumber(goldenEl, d.goldenTotal);
    animateNumber(powerEl, d.powerUpsTotal);

    setBar(highestBar, (d.highestScore / maxScoreAll) * 100);
    setBar(avgBar, (d.avgScore / maxScoreAll) * 100);
    setBar(longestBar, (d.longestSnake / maxLenAll) * 100);
    setBar(foodBar, (d.foodsTotal / maxFoodAll) * 100);
    setBar(goldenBar, (d.goldenTotal / maxGoldenAll) * 100);
    setBar(powerBar, (d.powerUpsTotal / maxPowerAll) * 100);

    // Charts
    const drawLineChart = () => {
      const canvas = document.getElementById('st-chart-line');
      if (!canvas) return;
      const g = canvas.getContext('2d');
      if (!g) return;

      const w = canvas.width;
      const h = canvas.height;
      g.clearRect(0, 0, w, h);

      const runs = d.lastRuns;
      if (!runs.length) {
        g.fillStyle = 'rgba(233,242,255,0.55)';
        g.font = '800 14px Inter, sans-serif';
        g.fillText('No runs yet', 14, 28);
        return;
      }

      const vals = runs.map((r) => Number(r.score || 0));
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const pad = 18;

      const xStep = runs.length > 1 ? (w - pad * 2) / (runs.length - 1) : 0;
      const scale = (v) => {
        if (maxV === minV) return h / 2;
        const t = (v - minV) / (maxV - minV);
        return (h - pad) - t * (h - pad * 2);
      };

      const color = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#39ff88';
      const glow = 'rgba(57,255,136,0.35)';
      const grid = 'rgba(233,242,255,0.08)';

      // grid
      g.strokeStyle = grid;
      g.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = pad + (i * (h - pad * 2)) / 4;
        g.beginPath();
        g.moveTo(pad, y);
        g.lineTo(w - pad, y);
        g.stroke();
      }

      const drawFrame = (progress) => {
        const p = Math.max(0, Math.min(1, progress));
        g.clearRect(0, 0, w, h);
        // redraw grid
        g.strokeStyle = grid;
        g.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const y = pad + (i * (h - pad * 2)) / 4;
          g.beginPath();
          g.moveTo(pad, y);
          g.lineTo(w - pad, y);
          g.stroke();
        }

        // polyline reveal
        g.lineWidth = 3;
        g.strokeStyle = color;
        g.shadowColor = glow;
        g.shadowBlur = 12;

        g.beginPath();
        let lastX = pad;
        let lastY = scale(vals[0]);
        g.moveTo(lastX, lastY);

        const totalSegments = runs.length - 1;
        const segProg = p * totalSegments;
        const segIndex = Math.floor(segProg);
        const segT = segProg - segIndex;

        for (let i = 0; i <= segIndex && i < runs.length; i++) {
          const x = pad + i * xStep;
          const y = scale(vals[i]);
          g.lineTo(x, y);
          lastX = x;
          lastY = y;
        }

        if (segIndex < totalSegments && segIndex >= 0) {
          const i = segIndex;
          const x1 = pad + i * xStep;
          const y1 = scale(vals[i]);
          const x2 = pad + (i + 1) * xStep;
          const y2 = scale(vals[i + 1]);
          const x = x1 + (x2 - x1) * segT;
          const y = y1 + (y2 - y1) * segT;
          g.lineTo(x, y);
        }

        g.stroke();
        g.shadowBlur = 0;

        // points
        g.fillStyle = 'rgba(255,255,255,0.12)';
        for (let i = 0; i < runs.length; i++) {
          const x = pad + i * xStep;
          const y = scale(vals[i]);
          g.beginPath();
          g.arc(x, y, 3.5, 0, Math.PI * 2);
          g.fill();
        }
      };

      const start = performance.now();
      const D = 900;
      const anim = (now) => {
        drawFrame((now - start) / D);
        if (now - start < D) requestAnimationFrame(anim);
        else drawFrame(1);
      };
      requestAnimationFrame(anim);
    };

    const drawHeatChart = () => {
      const canvas = document.getElementById('st-chart-heat');
      if (!canvas) return;
      const g = canvas.getContext('2d');
      if (!g) return;

      const w = canvas.width;
      const h = canvas.height;
      g.clearRect(0, 0, w, h);

      const runs = d.lastRuns;
      if (!runs.length) return;

      const vals = runs.map((r) => Number(r.score || 0));
      const maxV = Math.max(1, ...vals);
      const cols = vals.length;
      const cellW = w / Math.max(1, cols);
      const pad = 6;
      const cellH = h - pad * 2;

      const colorA = getComputedStyle(document.body).getPropertyValue('--accent')?.trim() || '#39ff88';

      const render = (progress) => {
        const p = Math.max(0, Math.min(1, progress));
        g.clearRect(0, 0, w, h);
        for (let i = 0; i < cols; i++) {
          const v = vals[i];
          const t = v / maxV;
          const full = pad + cellH * (1 - t);
          const current = pad + (cellH * (1 - t)) * (1 - p);
          const barH = (h - pad) - current;

          const x = i * cellW;
          const bw = Math.max(2, cellW - 4);

          g.fillStyle = `rgba(57,255,136,${0.25 + 0.6 * t * p})`;
          g.fillRect(x + 2, current, bw, Math.max(1, barH));

          g.fillStyle = `rgba(76,201,240,${0.12 + 0.45 * t * p})`;
          g.fillRect(x + 3, current + 3, bw - 1, Math.max(1, barH - 3));
        }
      };

      const start = performance.now();
      const D = 900;
      const anim = (now) => {
        render((now - start) / D);
        if (now - start < D) requestAnimationFrame(anim);
        else render(1);
      };
      requestAnimationFrame(anim);
    };

    drawLineChart();
    drawHeatChart();

    const clearBtn = document.getElementById('st-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        localStorage.removeItem('snakeRunStats');
        closePanel();
        renderStatisticsDashboard();
      });
    }
  };

  // ---- end Statistics dashboard ----

  // Theme handling (body class toggle)


  const THEME_KEY = 'snakeTheme';

  const THEME_DARK = 'theme-dark';
  const THEME_LIGHT = 'theme-light';

  const applyTheme = (theme) => {

    // body gets the classes; CSS uses body.theme-light
    document.body.classList.remove(THEME_DARK, THEME_LIGHT);

    const normalized = theme === THEME_LIGHT ? THEME_LIGHT : THEME_DARK;
    document.body.classList.add(normalized);

    if (themeIcon) {
      themeIcon.textContent = normalized === THEME_LIGHT ? '☀️' : '🌙';
    }
  };

  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme || THEME_DARK);

  // Now that applyTheme is initialized, apply visual settings.
  // This fixes earlier runtime crashes where Start/Options would do nothing.
  // applyVisualSettings() depends on gameplay timing vars existing.
  // It will be called once the theme helpers are initialized (below).


  if (themeToggle) {

    themeToggle.addEventListener('click', () => {
      const isLight = document.body.classList.contains(THEME_LIGHT);
      const nextTheme = isLight ? THEME_DARK : THEME_LIGHT;
      localStorage.setItem(THEME_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  }


  // Score/high-score init
  const HIGH_SCORE_KEY = 'snakeHighScore';
  const getHighScore = () => Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
  const setHighScore = (v) => localStorage.setItem(HIGH_SCORE_KEY, String(v));

  let score = 0;
  let highScore = getHighScore();

  const renderScore = () => {
    if (scoreEl) scoreEl.textContent = String(score);
    if (highScoreEl) highScoreEl.textContent = String(highScore);
  };
  renderScore();

  // Game overlay state helpers
  const showOverlay = (mode) => {
    if (!overlay) return;
    overlay.style.display = 'grid';

    if (mode === 'start') {
      if (overlayTitle) overlayTitle.textContent = 'Snake';
      if (overlaySubtitle) overlaySubtitle.textContent = 'Press Space or Tap to Start';
      if (startBtn) startBtn.style.display = 'inline-block';
      if (resumeBtn) resumeBtn.style.display = 'none';
      if (restartBtn) restartBtn.style.display = 'none';
    }

    if (mode === 'paused') {
      if (overlayTitle) overlayTitle.textContent = 'Paused';
      if (overlaySubtitle) overlaySubtitle.textContent = 'Press Space to resume';
      if (startBtn) startBtn.style.display = 'none';
      if (resumeBtn) resumeBtn.style.display = 'inline-block';
      if (restartBtn) restartBtn.style.display = 'none';
    }

    if (mode === 'gameover') {
      if (overlayTitle) overlayTitle.textContent = 'Game Over';
      if (overlaySubtitle) overlaySubtitle.textContent = 'Press Restart to try again';
      if (startBtn) startBtn.style.display = 'none';
      if (resumeBtn) resumeBtn.style.display = 'none';
      if (restartBtn) restartBtn.style.display = 'inline-block';
    }
  };


  const hideOverlay = () => {
    if (!overlay) return;
    overlay.style.display = 'none';
  };

  // Core Snake game logic
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;

  const GRID = 25; // 25x25 cells

  // Canvas sizing: keep canvas square and crisp
  const setupCanvas = () => {
    if (!canvas) return;
    const cell = Math.floor(Math.min(720, Math.max(320, canvas.clientWidth || 720)) / GRID);
    // Ensure the board looks correct even if clientWidth is 0 initially
    const safeCell = cell > 0 ? cell : 24;
    canvas.width = GRID * safeCell;
    canvas.height = GRID * safeCell;
  };

  // Will be recomputed each time draw/update runs in case of resizing
  const getCellSize = () => {
    if (!canvas) return 24;
    return Math.floor(canvas.width / GRID);
  };

  const DIR = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 },
  };

  let snake = [];
  let dir = DIR.RIGHT;
  let queuedDir = null;
  let food = { x: 0, y: 0, type: 'neon' }; // neon | golden | bonus | poison

  // Combo / scoring helpers
  let comboStreak = 0;
  let maxSnakeLength = 3;
  let perfectRun = true;

  // Power-up placeholders (not implemented fully yet)
  let goldenCount = 0;


  let running = false;
  let paused = false;

  let tickMs = 120;
  let lastTickAt = 0;
  let rafId = null;

  // Draw FPS throttle (optional)
  let lastDrawAt = 0;
  const SHOULD_THROTTLE_DRAW = () => {
    // settings may not be initialized yet at parse-time; guard in draw()
    return true;
  };


  const randInt = (n) => Math.floor(Math.random() * n);

  const setCanvasCursorText = () => {
    if (!canvas) return;
    canvas.style.cursor = running ? 'none' : 'pointer';
  };

  const resetGameState = () => {
    score = 0;
    highScore = getHighScore();
    renderScore();

    running = false;
    paused = false;

    comboStreak = 0;
    perfectRun = true;
    maxSnakeLength = 3;
    goldenCount = 0;

    const cx = Math.floor(GRID / 2);
    const cy = Math.floor(GRID / 2);

    // Starts with length 3 in the center, moving right
    snake = [
      { x: cx - 1, y: cy },
      { x: cx, y: cy },
      { x: cx + 1, y: cy },
    ];

    dir = DIR.RIGHT;
    queuedDir = null;

    tickMs = 120;
    lastTickAt = 0;

    spawnFood();
    draw();
  };

  const spawnFood = () => {
    // Place food randomly on an empty cell.
    // With 25x25 and small snake this should be fast; otherwise fallback scans.
    const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));

    // Try a bunch of random attempts first
    for (let i = 0; i < 500; i++) {
      const x = randInt(GRID);
      const y = randInt(GRID);
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        food = { x, y };
        return;
      }
    }

    // Fallback: scan
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const key = `${x},${y}`;
        if (!occupied.has(key)) {
          food = { x, y };
          return;
        }
      }
    }
  };

  const isOpposite = (a, b) => a.x + b.x === 0 && a.y + b.y === 0;

  const queueDirection = (next) => {
    // Prevent direct reverse into itself
    if (isOpposite(dir, next)) return;
    queuedDir = next;
  };

  const updateDifficulty = () => {
    // Increase speed slightly every time the score crosses a multiple of 50
    // score=0 => base. score=50 => faster, 100 => faster, etc.
    const level = Math.floor(score / 50);
    // Decrease tickMs by 6ms per level, with a lower bound
    tickMs = Math.max(55, 120 - level * 6);
  };

  const RUN_STATS_KEY = 'snakeRunStats';
  const MAX_RUNS_STORED = 200;

  const loadRunStats = () => {
    const raw = localStorage.getItem(RUN_STATS_KEY);
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  };

  const saveRunStats = (runs) => {
    localStorage.setItem(RUN_STATS_KEY, JSON.stringify(runs.slice(-MAX_RUNS_STORED)));
  };

  const addRunStats = (run) => {
    if (!run || typeof run !== 'object') return;
    const runs = loadRunStats();
    runs.push(run);
    // Keep newest at end; cap overall size.
    saveRunStats(runs);
  };

  // Run-scoped counters for dashboard stats
  let runStartAt = 0;
  let runPauseTotalMs = 0;
  let runPauseBeganAt = 0;
  let runFoodsCollected = 0;
  let runGoldenFoodsCollected = 0;
  let runPowerUpsUsed = 0;
  let runMaxSnakeLength = 0;

  const endGame = () => {
    running = false;

    // If paused at moment of death, account pause interval.
    if (paused) {
      const now = performance.now();
      runPauseTotalMs += Math.max(0, now - runPauseBeganAt);
    }
    paused = false;

    const durationMs = runStartAt ? Math.max(0, performance.now() - runStartAt - runPauseTotalMs) : 0;
    const atEnd = Date.now();

    // Achievements
    setAchievements('firstGameOver', 1);


    // Score thresholds
    if (score >= 50) setAchievementFlag('score50');
    if (score >= 100) setAchievementFlag('score100');
    if (score >= 250) setAchievementFlag('score250');

    // Longest Snake
    if (maxSnakeLength >= 50) setAchievementFlag('longestSnake');

    // Speed Demon (reuse current logic for >=200)
    if (score >= 200) setAchievementFlag('speedDemon');

    // Perfect Run: only if player never died before collecting? (We track as no non-neon foods yet)
    if (perfectRun) setAchievementFlag('perfectRun');

    // Food Collector: based on total foodsEaten progress. We'll award when a run reaches >=100 foodsEaten.
    // (Increment is already stored in foodsEaten.)
    if (Number(getAchievements().foodsEaten || 0) >= 100) setAchievementFlag('foodCollector');

    // Golden Hunter: placeholder - not yet golden food implemented. Only award if goldenCount.
    if (goldenCount >= 1) setAchievementFlag('goldenHunter');

    // Dashboard run stats (persist)
    runMaxSnakeLength = Math.max(runMaxSnakeLength, maxSnakeLength);
    addRunStats({
      atStart: runStartAt ? Date.now() - Math.round(durationMs) : Date.now(),
      atEnd,
      durationMs,
      score,
      maxSnakeLength: runMaxSnakeLength,
      foodsCollected: runFoodsCollected,
      goldenFoodsCollected: runGoldenFoodsCollected,
      powerUpsUsed: runPowerUpsUsed,
      win: false,
    });

    if (rafId) cancelAnimationFrame(rafId);


    if (score > highScore) {
      highScore = score;
      setHighScore(highScore);
    }
    renderScore();
    showOverlay('gameover');
  };

  const step = () => {

    // Apply queued direction just once per step
    if (queuedDir) {
      dir = queuedDir;
      queuedDir = null;
    }

    const head = snake[snake.length - 1];
    const next = { x: head.x + dir.x, y: head.y + dir.y };

    // Wall collision
    if (next.x < 0 || next.x >= GRID || next.y < 0 || next.y >= GRID) {
      endGame();
      return;
    }

    // Self collision (if moving into tail and not growing, allow it)
    const willEat = next.x === food.x && next.y === food.y;
    const bodyToCheck = willEat ? snake : snake.slice(1); // allow moving into current tail when it moves away

    for (const p of bodyToCheck) {
      if (p.x === next.x && p.y === next.y) {
        endGame();
        return;
      }
    }

    snake.push(next);

    if (willEat) {
      // Track perfect run (no deaths yet in current run)
      // (perfectRun resets on death; handled in endGame())

      comboStreak += 1;
      if (comboStreak > 0) perfectRun = perfectRun && true;

      // Basic score baseline + combo multiplier
      const comboMultiplier = Math.min(5, 1 + Math.floor((comboStreak - 1) / 5) * 0.25);
      const gained = Math.round(10 * comboMultiplier);

      setScore(score + gained);

      // Update peak length
      if (snake.length + 1 > maxSnakeLength) maxSnakeLength = snake.length + 1;

      // Achievement progress
      setAchievements('foodsEaten', 1);

      // Run-scoped stats
      runFoodsCollected += 1;
      // Golden/power-ups not fully implemented yet, but keep counters ready
      // (food.type is currently treated as neon)
      if (food && food.type === 'golden') {
        runGoldenFoodsCollected += 1;
      }
      // Power-ups placeholder: runPowerUpsUsed stays 0 until implemented.

      // Golden/bonus/poison not fully implemented yet; treat neon for now
      spawnFood();



    } else {
      comboStreak = 0;
      snake.shift();
    }

    draw();
  };

  const loop = (t) => {
    if (!running) return;
    if (paused) {
      lastTickAt = t;
      rafId = requestAnimationFrame(loop);
      return;
    }

    if (!lastTickAt) lastTickAt = t;

    if (t - lastTickAt >= tickMs) {
      // If the tab was inactive, catch up without spiraling
      const steps = Math.min(3, Math.floor((t - lastTickAt) / tickMs) || 1);
      lastTickAt += steps * tickMs;

      for (let i = 0; i < steps; i++) {
        step();
        if (!running) break;
      }
    }

    rafId = requestAnimationFrame(loop);
  };

  const drawRoundedRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  };

  const draw = () => {
    if (!ctx || !canvas) return;

    // FPS throttle (visual refresh)
    const fpsMs = settings && settings.fps ? Math.floor(1000 / Math.max(1, Number(settings.fps))) : 0;
    if (fpsMs > 0 && lastDrawAt && Date.now() - lastDrawAt < fpsMs) return;
    lastDrawAt = Date.now();

    const cell = getCellSize();

    const pad = Math.max(2, Math.floor(cell * 0.08));
    const inner = cell - pad * 2;

    // Colors from CSS vars
    const styles = getComputedStyle(document.body);
    const gridColor = (styles.getPropertyValue('--grid') || '').trim() || 'rgba(233,242,255,0.07)';
    const snakeColor = (styles.getPropertyValue('--snake') || '').trim() || 'rgba(57,255,136,1)';
    const foodColor = (styles.getPropertyValue('--food') || '').trim() || '#ff4d6d';

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grid (toggle)
    if (settings && settings.gridOn) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = gridColor;
      for (let i = 0; i <= GRID; i++) {
        const p = i * cell;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, GRID * cell);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(GRID * cell, p);
        ctx.stroke();
      }
    }

    // Food

    ctx.fillStyle = foodColor;
    const fr = Math.max(3, Math.floor(inner * 0.35));
    drawRoundedRect(food.x * cell + pad, food.y * cell + pad, inner, inner, fr);

    // Snake
    for (let i = 0; i < snake.length; i++) {
      const s = snake[i];
      const isHead = i === snake.length - 1;

      ctx.fillStyle = snakeColor;
      const alpha = isHead ? 1 : 0.85;
      ctx.globalAlpha = alpha;

      const rr = isHead ? Math.max(4, Math.floor(inner * 0.45)) : Math.max(3, Math.floor(inner * 0.35));
      drawRoundedRect(s.x * cell + pad, s.y * cell + pad, inner, inner, rr);

      // Optional head highlight
      if (isHead) {
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        const hx = s.x * cell + pad + Math.floor(inner * 0.25);
        const hy = s.y * cell + pad + Math.floor(inner * 0.2);
        const hw = Math.floor(inner * 0.45);
        const hh = Math.floor(inner * 0.25);
        drawRoundedRect(hx, hy, hw, hh, Math.max(2, Math.floor(hw * 0.3)));
      }

      ctx.globalAlpha = 1;
    }
  };

  const startGame = () => {
    if (!canvas) return;

    hideLoading();
    hideOverlay();
    setupCanvas();
    resetGameState();

    setAchievements('gamesStarted', 1);

    // Run-scoped stats reset
    runStartAt = performance.now();
    runPauseTotalMs = 0;
    runPauseBeganAt = 0;
    runFoodsCollected = 0;
    runGoldenFoodsCollected = 0;
    runPowerUpsUsed = 0;
    runMaxSnakeLength = 0;
    runMaxSnakeLength = maxSnakeLength;

    running = true;
    paused = false;
    setCanvasCursorText();

    lastTickAt = 0;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  };


  const togglePause = () => {
    if (!running) return;

    paused = !paused;

    if (paused) {
      // Start pause timer
      runPauseBeganAt = performance.now();
    } else {
      // Resume: reset timing so it doesn't instantly multi-step
      lastTickAt = 0;
    }
  };


  // Controls
  const onKeyDown = (e) => {
    const kRaw = e.key;
    const k = kRaw === ' ' ? ' ' : kRaw;

    // Pause / restart from settings (keyboard customization)
    if (settings && settings.keyboard) {
      if (k === settings.keyboard.pause) {
        e.preventDefault();
        togglePause();
        return;
      }
      if (k === settings.keyboard.restart) {
        // Restart is handled by returning to overlay start logic
        if (running) {
          startGame();
        } else {
          showOverlay('start');
        }
        return;
      }
    }


    if (!running) {
      if (k === 'arrowup' || k === 'w' || k === 'arrowdown' || k === 's' || k === 'arrowleft' || k === 'a' || k === 'arrowright' || k === 'd') {
        // allow direction queue before starting
        // (will apply on first step)
      }
    }

    // Movement from settings (keyboard customization)
    if (settings && settings.keyboard) {
      if (k === settings.keyboard.up) queueDirection(DIR.UP);
      else if (k === settings.keyboard.down) queueDirection(DIR.DOWN);
      else if (k === settings.keyboard.left) queueDirection(DIR.LEFT);
      else if (k === settings.keyboard.right) queueDirection(DIR.RIGHT);
      return;
    }

    // Fallback to original defaults
    const kl = (kRaw || '').toLowerCase();
    if (kl === 'arrowup' || kl === 'w') queueDirection(DIR.UP);
    else if (kl === 'arrowdown' || kl === 's') queueDirection(DIR.DOWN);
    else if (kl === 'arrowleft' || kl === 'a') queueDirection(DIR.LEFT);
    else if (kl === 'arrowright' || kl === 'd') queueDirection(DIR.RIGHT);

  };

  window.addEventListener('keydown', onKeyDown);

  // Panel close
  if (panelClose) {
    panelClose.addEventListener('click', () => closePanel());
  }

  // Home nav tiles
  const bindHomeTile = (el, handler) => {
    if (!el) return;
    el.addEventListener('click', handler);
  };

  bindHomeTile(btnStart, () => {
    showPage('game');
    setAchievements('gamesStarted', 1);
    closePanel();
    showOverlay('start');
    startGame();
  });

  bindHomeTile(btnContinue, () => {
    showPage('game');
    if (paused && running) {
      showOverlay('paused');
      togglePause();
    } else {
      startGame();
    }
  });

  bindHomeTile(btnHighScores, () => {
    showPage('home');
    renderHomeHighScores();
  });

  bindHomeTile(btnSettings, () => {
    showPage('home');
    renderSettings();
  });

  bindHomeTile(btnHow, () => {
    showPage('home');
    renderHowToPlay();
  });

  bindHomeTile(btnAchievements, () => {
    showPage('home');
    renderAchievements();
  });

  bindHomeTile(btnStatistics, () => {
    showPage('home');
    renderStatisticsDashboard();
  });


  bindHomeTile(btnAbout, () => {
    showPage('home');
    renderAbout();
  });

  bindHomeTile(btnExit, () => {
    running = false;
    paused = false;
    if (rafId) cancelAnimationFrame(rafId);
    hideOverlay();
    showOverlay('start');
    showPage('home');
    closePanel();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePanel();
  });

  // Mobile controls: swipe on canvas + on-screen buttons

  let touchStart = null;
  const SWIPE_MIN_PX = 28;

  const getDirFromSwipe = (dx, dy) => {
    if (Math.abs(dx) < SWIPE_MIN_PX && Math.abs(dy) < SWIPE_MIN_PX) return null;
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? DIR.RIGHT : DIR.LEFT;
    }
    return dy > 0 ? DIR.DOWN : DIR.UP;
  };

  const onTouchStart = (e) => {
    if (!e.touches || e.touches.length < 1) return;
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e) => {
    if (!touchStart) return;
    const changed = e.changedTouches && e.changedTouches[0];
    if (!changed) {
      touchStart = null;
      return;
    }

    const dx = changed.clientX - touchStart.x;
    const dy = changed.clientY - touchStart.y;

    const nextDir = getDirFromSwipe(dx, dy);
    if (nextDir) queueDirection(nextDir);

    touchStart = null;
  };

  const joyThumb = document.getElementById('joy-thumb');
  const joyBase = document.querySelector('.joystick-base');
  let joyActivePointerId = null;
  let joyCenter = null;

  const resetJoyThumb = () => {
    if (joyThumb) joyThumb.style.transform = 'translate(-50%, -50%)';
    joyCenter = null;
  };

  const setJoyThumb = (dx, dy) => {
    if (!joyThumb) return;
    const max = 52; // thumb travel radius
    const dist = Math.hypot(dx, dy);
    const s = dist > max ? max / dist : 1;
    const ndx = dx * s;
    const ndy = dy * s;
    joyThumb.style.transform = `translate(calc(-50% + ${ndx}px), calc(-50% + ${ndy}px))`;

    // direction threshold
    const adx = Math.abs(ndx);
    const ady = Math.abs(ndy);
    if (Math.max(adx, ady) < 18) return;
    if (adx > ady) {
      queueDirection(ndx > 0 ? DIR.RIGHT : DIR.LEFT);
    } else {
      queueDirection(ndy > 0 ? DIR.DOWN : DIR.UP);
    }
  };

  const onJoyPointerDown = (e) => {
    if (!joyBase || !joyThumb) return;
    joyActivePointerId = e.pointerId;
    try { joyBase.setPointerCapture(e.pointerId); } catch {}

    const rect = joyBase.getBoundingClientRect();
    joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const dx = e.clientX - joyCenter.x;
    const dy = e.clientY - joyCenter.y;
    setJoyThumb(dx, dy);
  };

  const onJoyPointerMove = (e) => {
    if (joyActivePointerId == null) return;
    if (e.pointerId !== joyActivePointerId) return;
    if (!joyCenter) return;
    const dx = e.clientX - joyCenter.x;
    const dy = e.clientY - joyCenter.y;
    setJoyThumb(dx, dy);
  };

  const onJoyPointerUp = (e) => {
    if (joyActivePointerId == null) return;
    if (e.pointerId !== joyActivePointerId) return;
    joyActivePointerId = null;
    resetJoyThumb();
  };

  if (joyBase && joyThumb) {
    joyBase.addEventListener('pointerdown', onJoyPointerDown, { passive: false });
    joyBase.addEventListener('pointermove', onJoyPointerMove, { passive: true });
    joyBase.addEventListener('pointerup', onJoyPointerUp, { passive: true });
    joyBase.addEventListener('pointercancel', onJoyPointerUp, { passive: true });
  }

  if (canvas) {
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchend', onTouchEnd, { passive: true });
  }


  // On-screen arrow buttons (only visible on small screens)
  const dirBtnMap = {
    up: DIR.UP,
    down: DIR.DOWN,
    left: DIR.LEFT,
    right: DIR.RIGHT,
  };

  const dirButtons = document.querySelectorAll('.dir-btn[data-dir]');
  dirButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = btn.getAttribute('data-dir');
      if (!d || !dirBtnMap[d]) return;
      queueDirection(dirBtnMap[d]);
    });
  });


  // Hook up buttons
  if (startBtn) startBtn.addEventListener('click', startGame);
  if (restartBtn) restartBtn.addEventListener('click', startGame);

  // Initial overlay + home
  showPage('home');
  showOverlay('start');
  setupCanvas();
  resetGameState();

  // Home default panel (hide) + high score render
  closePanel();
  renderHomeHighScores();

  // Achievements init
  // Award "First Game" on first actual game start.
  setAchievements('gamesStarted', 0);


})();



