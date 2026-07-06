(() => {
  const root = document.documentElement;

  const scoreEl = document.getElementById('score');
  const highScoreEl = document.getElementById('high-score');

  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');

  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlaySubtitle = document.getElementById('overlay-subtitle');

  const startBtn = document.getElementById('start-button');
  const restartBtn = document.getElementById('restart-button');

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
      if (overlaySubtitle) overlaySubtitle.textContent = 'Press Start to play';
      if (startBtn) startBtn.style.display = 'inline-block';
      if (restartBtn) restartBtn.style.display = 'none';
    }

    if (mode === 'gameover') {
      if (overlayTitle) overlayTitle.textContent = 'Game Over';
      if (overlaySubtitle) overlaySubtitle.textContent = 'Press Restart to try again';
      if (startBtn) startBtn.style.display = 'none';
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
  let food = { x: 0, y: 0 };

  let running = false;
  let paused = false;

  let tickMs = 120;
  let lastTickAt = 0;
  let rafId = null;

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

  const endGame = () => {
    running = false;
    paused = false;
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
      score += 10;
      renderScore();
      updateDifficulty();
      spawnFood();
    } else {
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

    const cell = getCellSize();
    const pad = Math.max(2, Math.floor(cell * 0.08));
    const inner = cell - pad * 2;

    // Colors from CSS vars
    const styles = getComputedStyle(document.body);
    const gridColor = (styles.getPropertyValue('--grid') || '').trim() || 'rgba(233,242,255,0.07)';
    const snakeColor = (styles.getPropertyValue('--snake') || '').trim() || 'rgba(57,255,136,1)';
    const foodColor = (styles.getPropertyValue('--food') || '').trim() || '#ff4d6d';

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grid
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

    hideOverlay();
    setupCanvas();
    resetGameState();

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
    if (!paused) {
      // Reset timing so it doesn't instantly multi-step
      lastTickAt = 0;
    }
  };

  // Controls
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();

    if (k === ' ') {
      e.preventDefault();
      togglePause();
      return;
    }

    if (!running) {
      if (k === 'arrowup' || k === 'w' || k === 'arrowdown' || k === 's' || k === 'arrowleft' || k === 'a' || k === 'arrowright' || k === 'd') {
        // allow direction queue before starting
        // (will apply on first step)
      }
    }

    if (k === 'arrowup' || k === 'w') queueDirection(DIR.UP);
    else if (k === 'arrowdown' || k === 's') queueDirection(DIR.DOWN);
    else if (k === 'arrowleft' || k === 'a') queueDirection(DIR.LEFT);
    else if (k === 'arrowright' || k === 'd') queueDirection(DIR.RIGHT);
  };

  window.addEventListener('keydown', onKeyDown);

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

  // Initial overlay
  showOverlay('start');
  setupCanvas();
  resetGameState();
})();


