const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.querySelector("#startScreen");
const gameScreen = document.querySelector("#gameScreen");
const mainMenuPanel = document.querySelector("#mainMenuPanel");
const settingsPanel = document.querySelector("#settingsPanel");
const creditsPanel = document.querySelector("#creditsPanel");
const playButton = document.querySelector("#playButton");
const settingsButton = document.querySelector("#settingsButton");
const creditsButton = document.querySelector("#creditsButton");
const settingsBackButton = document.querySelector("#settingsBackButton");
const creditsBackButton = document.querySelector("#creditsBackButton");
const soundButton = document.querySelector("#soundButton");
const pauseButton = document.querySelector("#pauseButton");
const continueButton = document.querySelector("#continueButton");
const pauseRestartButton = document.querySelector("#pauseRestartButton");
const difficultyButtons = document.querySelectorAll(".difficulty-button");
const themeButtons = document.querySelectorAll(".theme-button");
const touchButtons = document.querySelectorAll(".touch-button");
const levelCompleteOverlay = document.querySelector("#levelCompleteOverlay");
const pauseOverlay = document.querySelector("#pauseOverlay");

const scoreValue = document.querySelector("#scoreValue");
const highScoreValue = document.querySelector("#highScoreValue");
const livesValue = document.querySelector("#livesValue");
const levelValue = document.querySelector("#levelValue");
const soundValue = document.querySelector("#soundValue");
const newRecordBadge = document.querySelector("#newRecordBadge");

const TILE_SIZE = 24;
const MAZE_ROWS = 31;
const MAZE_COLS = 28;
const HIGH_SCORE_STORAGE_KEY = "retroMazeHighScore";
const THEME_STORAGE_KEY = "retroMazeTheme";
const POINT_VALUE = 10;
const MIN_ENEMY_STEP_DELAY = 260;
const NEXT_LEVEL_DELAY = 1600;
const COLLECT_EFFECT_DURATION = 420;
const PLAYER_MOVE_EFFECT_DURATION = 160;
const POWER_MODE_DURATION = 6500;
const POWER_UP_POINTS = 50;
const ENEMY_EAT_POINTS = 200;
const PLAYER_START = { row: 24, col: 12 };
const POWER_UP_START = { row: 20, col: 14 };
const ENEMY_STARTS = [
  { row: 14, col: 13, color: "#ff3df2" },
  { row: 14, col: 14, color: "#1ff8ff" },
  { row: 14, col: 15, color: "#35ff95" }
];

const difficultySettings = {
  easy: {
    label: "Facil",
    lives: 5,
    enemyStepDelay: 650,
    speedIncrease: 22
  },
  normal: {
    label: "Normal",
    lives: 3,
    enemyStepDelay: 520,
    speedIncrease: 35
  },
  hard: {
    label: "Dificil",
    lives: 2,
    enemyStepDelay: 390,
    speedIncrease: 52
  }
};

const themeSettings = {
  classic: {
    wallFill: "#0c1838",
    wallGlow: "#1ff8ff",
    pellet: "#f7f8ff",
    player: "#ffe866",
    canvasBackground: "#050610",
    grid: "rgba(31, 248, 255, 0.08)"
  },
  cyber: {
    wallFill: "#081a3d",
    wallGlow: "#35b8ff",
    pellet: "#d7f3ff",
    player: "#62f7ff",
    canvasBackground: "#040817",
    grid: "rgba(53, 184, 255, 0.09)"
  },
  toxic: {
    wallFill: "#0b2411",
    wallGlow: "#58ff7a",
    pellet: "#f3ff8a",
    player: "#d6ff3f",
    canvasBackground: "#020902",
    grid: "rgba(88, 255, 122, 0.09)"
  },
  sunset: {
    wallFill: "#2a1531",
    wallGlow: "#ff9b54",
    pellet: "#ffe071",
    player: "#ffcf66",
    canvasBackground: "#100711",
    grid: "rgba(255, 155, 84, 0.08)"
  }
};

const controls = {
  ArrowUp: { row: -1, col: 0, facing: "up" },
  ArrowDown: { row: 1, col: 0, facing: "down" },
  ArrowLeft: { row: 0, col: -1, facing: "left" },
  ArrowRight: { row: 0, col: 1, facing: "right" },
  w: { row: -1, col: 0, facing: "up" },
  s: { row: 1, col: 0, facing: "down" },
  a: { row: 0, col: -1, facing: "left" },
  d: { row: 0, col: 1, facing: "right" }
};

const touchControls = {
  up: controls.ArrowUp,
  down: controls.ArrowDown,
  left: controls.ArrowLeft,
  right: controls.ArrowRight
};

const enemyDirections = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 }
];

const gameState = {
  isRunning: false,
  isPaused: false,
  enemyMoveTimer: null,
  levelTransitionTimer: null,
  powerModeTimer: null,
  powerModeEndsAt: 0,
  powerModeRemaining: 0,
  animationFrame: null,
  soundEnabled: true,
  audioContext: null,
  difficulty: "normal",
  theme: readStoredTheme(),
  enemyMoveDelay: difficultySettings.normal.enemyStepDelay,
  highScore: readStoredHighScore(),
  newRecordTimer: null,
  score: 0,
  lives: 3,
  level: 1,
  player: {
    row: PLAYER_START.row,
    col: PLAYER_START.col,
    x: PLAYER_START.col * TILE_SIZE + TILE_SIZE / 2,
    y: PLAYER_START.row * TILE_SIZE + TILE_SIZE / 2,
    radius: 10,
    color: themeSettings[readStoredTheme()].player,
    facing: "right",
    moveEffectUntil: 0
  },
  enemies: createEnemies(),
  pellets: [],
  powerUp: null,
  effects: []
};

const gameOverOverlay = createGameOverOverlay();
const finalScoreValue = gameOverOverlay.querySelector("#finalScoreValue");
const gameOverHighScoreValue = gameOverOverlay.querySelector("#gameOverHighScoreValue");
const finalLevelValue = gameOverOverlay.querySelector("#finalLevelValue");
const finalDifficultyValue = gameOverOverlay.querySelector("#finalDifficultyValue");

const menuPanels = [mainMenuPanel, settingsPanel, creditsPanel];

// 1 = pared, 0 = camino con punto, 2 = camino sin punto.
const mazeLayout = [
  "1111111111111111111111111111",
  "1000000000000110000000000001",
  "1011110111110110111110111101",
  "1011110111110110111110111101",
  "1000000000000000000000000001",
  "1011110110111111110110111101",
  "1000000110000110000110000001",
  "1111101111110110111110111111",
  "2222101100000000000011012222",
  "1111101101111221111011011111",
  "0000000001000220001000000000",
  "1111101101111111111011011111",
  "2222101100000000000011012222",
  "1111101101111221111011011111",
  "1000000001000220001000000001",
  "1011110111110110111110111101",
  "1000110000000110000000110001",
  "1110110110111111110110110111",
  "1000000110000110000110000001",
  "1011111111110110111111111101",
  "1000000000000000000000000001",
  "1011110111110110111110111101",
  "1000010000000110000000100001",
  "1111011110111111110111101111",
  "1000000000000110000000000001",
  "1011110111110110111110111101",
  "1000110000000000000000110001",
  "1110110110111111110110110111",
  "1000000110000110000110000001",
  "1000000000000000000000000001",
  "1111111111111111111111111111"
];

function createEnemies() {
  return ENEMY_STARTS.map((enemy) => {
    return {
      startRow: enemy.row,
      startCol: enemy.col,
      row: enemy.row,
      col: enemy.col,
      x: enemy.col * TILE_SIZE + TILE_SIZE / 2,
      y: enemy.row * TILE_SIZE + TILE_SIZE / 2,
      radius: 10,
      color: enemy.color,
      direction: getRandomDirection()
    };
  });
}

function createPowerUp() {
  if (!isWalkableCell(POWER_UP_START.row, POWER_UP_START.col)) {
    return null;
  }

  return {
    row: POWER_UP_START.row,
    col: POWER_UP_START.col,
    x: POWER_UP_START.col * TILE_SIZE + TILE_SIZE / 2,
    y: POWER_UP_START.row * TILE_SIZE + TILE_SIZE / 2,
    radius: 8,
    collected: false
  };
}

function createGameOverOverlay() {
  const overlay = document.createElement("div");
  overlay.className = "game-over is-hidden";
  overlay.innerHTML = `
    <div class="game-over__panel">
      <p class="eyebrow">Fin de partida</p>
      <h2>Game Over</h2>
      <div class="game-over-stats" aria-label="Resumen de partida">
        <div><span>Score final</span><strong id="finalScoreValue">0</strong></div>
        <div><span>R&eacute;cord</span><strong id="gameOverHighScoreValue">0</strong></div>
        <div><span>Nivel</span><strong id="finalLevelValue">1</strong></div>
        <div><span>Dificultad</span><strong id="finalDifficultyValue">Normal</strong></div>
      </div>
      <div class="game-over-actions">
        <button id="restartButton" class="play-button" type="button">Reiniciar</button>
        <button id="menuButton" class="play-button play-button--secondary" type="button">Volver al men&uacute;</button>
      </div>
    </div>
  `;

  document.querySelector(".canvas-frame").appendChild(overlay);
  overlay.querySelector("#restartButton").addEventListener("click", restartGame);
  overlay.querySelector("#menuButton").addEventListener("click", returnToMenu);

  return overlay;
}

function readStoredHighScore() {
  try {
    const storedValue = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    const parsedValue = Number(storedValue);

    if (!Number.isFinite(parsedValue) || parsedValue < 0) {
      return 0;
    }

    return parsedValue;
  } catch (error) {
    return 0;
  }
}

function writeStoredHighScore(value) {
  try {
    window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(value));
  } catch (error) {
    // Si localStorage no esta disponible, el record queda activo solo en memoria.
  }
}

function readStoredTheme() {
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

    if (themeSettings[storedTheme]) {
      return storedTheme;
    }
  } catch (error) {
    // Si localStorage no esta disponible, se usa el tema por defecto.
  }

  return "classic";
}

function writeStoredTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    // El tema sigue activo aunque no pueda persistirse.
  }
}

function showMenuPanel(panelToShow) {
  menuPanels.forEach((panel) => {
    panel.classList.toggle("menu-panel--active", panel === panelToShow);
  });
}

function createPellets() {
  gameState.pellets = [];

  mazeLayout.forEach((row, rowIndex) => {
    [...row].forEach((tile, colIndex) => {
      if (tile !== "0") {
        return;
      }

      gameState.pellets.push({
        row: rowIndex,
        col: colIndex,
        x: colIndex * TILE_SIZE + TILE_SIZE / 2,
        y: rowIndex * TILE_SIZE + TILE_SIZE / 2,
        radius: 3,
        collected: false
      });
    });
  });
}

function ensureAudioContext() {
  if (!gameState.audioContext) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    gameState.audioContext = new AudioContext();
  }

  if (gameState.audioContext.state === "suspended") {
    gameState.audioContext.resume();
  }
}

function playTone({ frequency, duration, type = "square", volume = 0.05, slideTo = null }) {
  if (!gameState.soundEnabled) {
    return;
  }

  ensureAudioContext();

  const audioContext = gameState.audioContext;
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);

  if (slideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function playSound(name) {
  const sounds = {
    collect: () => playTone({ frequency: 880, duration: 0.08, volume: 0.035, slideTo: 1320 }),
    powerUp: () => {
      playTone({ frequency: 330, duration: 0.12, type: "triangle", volume: 0.045, slideTo: 660 });
      window.setTimeout(() => playTone({ frequency: 990, duration: 0.18, type: "triangle", volume: 0.05 }), 120);
    },
    enemyEaten: () => playTone({ frequency: 740, duration: 0.18, type: "square", volume: 0.05, slideTo: 370 }),
    loseLife: () => playTone({ frequency: 220, duration: 0.22, type: "sawtooth", volume: 0.055, slideTo: 90 }),
    levelComplete: () => {
      playTone({ frequency: 523, duration: 0.12, volume: 0.045 });
      window.setTimeout(() => playTone({ frequency: 784, duration: 0.14, volume: 0.045 }), 90);
      window.setTimeout(() => playTone({ frequency: 1046, duration: 0.18, volume: 0.05 }), 180);
    },
    gameOver: () => {
      playTone({ frequency: 196, duration: 0.24, type: "sawtooth", volume: 0.055, slideTo: 130 });
      window.setTimeout(() => playTone({ frequency: 130, duration: 0.34, type: "sawtooth", volume: 0.055, slideTo: 65 }), 190);
    }
  };

  sounds[name]?.();
}

function updateSoundButton() {
  soundValue.textContent = gameState.soundEnabled ? "On" : "Off";
  soundButton.setAttribute("aria-pressed", String(!gameState.soundEnabled));
}

function showNewRecordBadge() {
  window.clearTimeout(gameState.newRecordTimer);
  newRecordBadge.classList.remove("is-hidden");
  gameState.newRecordTimer = window.setTimeout(() => {
    newRecordBadge.classList.add("is-hidden");
    gameState.newRecordTimer = null;
  }, 1800);
}

function hideNewRecordBadge() {
  window.clearTimeout(gameState.newRecordTimer);
  gameState.newRecordTimer = null;
  newRecordBadge.classList.add("is-hidden");
}

function updateHighScoreIfNeeded() {
  if (gameState.score <= gameState.highScore) {
    return;
  }

  gameState.highScore = gameState.score;
  writeStoredHighScore(gameState.highScore);
  showNewRecordBadge();
}

function addScore(points) {
  gameState.score += points;
  updateHighScoreIfNeeded();
  updateHud();
}

function getDifficultySetting() {
  return difficultySettings[gameState.difficulty];
}

function getThemeSetting() {
  return themeSettings[gameState.theme];
}

function updateDifficultyButtons() {
  difficultyButtons.forEach((button) => {
    const isSelected = button.dataset.difficulty === gameState.difficulty;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function selectDifficulty(event) {
  const difficulty = event.currentTarget.dataset.difficulty;

  if (!difficultySettings[difficulty]) {
    return;
  }

  gameState.difficulty = difficulty;
  gameState.enemyMoveDelay = getEnemyMoveDelayForLevel(gameState.level);
  updateDifficultyButtons();
}

function updateThemeButtons() {
  themeButtons.forEach((button) => {
    const isSelected = button.dataset.theme === gameState.theme;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function applyTheme() {
  const theme = getThemeSetting();

  document.documentElement.dataset.theme = gameState.theme;
  gameState.player.color = theme.player;
  updateThemeButtons();
  renderGame();
}

function selectTheme(event) {
  const theme = event.currentTarget.dataset.theme;

  if (!themeSettings[theme]) {
    return;
  }

  gameState.theme = theme;
  writeStoredTheme(theme);
  applyTheme();
}

function toggleSound() {
  gameState.soundEnabled = !gameState.soundEnabled;

  if (gameState.soundEnabled) {
    playSound("collect");
  }

  updateSoundButton();
}

function getRandomDirection() {
  return enemyDirections[Math.floor(Math.random() * enemyDirections.length)];
}

function isWalkableCell(row, col) {
  const isInsideMaze = row >= 0 && row < MAZE_ROWS && col >= 0 && col < MAZE_COLS;

  if (!isInsideMaze) {
    return false;
  }

  return mazeLayout[row][col] !== "1";
}

function getValidDirections(row, col) {
  return enemyDirections.filter((direction) => {
    return isWalkableCell(row + direction.row, col + direction.col);
  });
}

function syncPlayerPosition() {
  gameState.player.x = gameState.player.col * TILE_SIZE + TILE_SIZE / 2;
  gameState.player.y = gameState.player.row * TILE_SIZE + TILE_SIZE / 2;
}

function syncEnemyPosition(enemy) {
  enemy.x = enemy.col * TILE_SIZE + TILE_SIZE / 2;
  enemy.y = enemy.row * TILE_SIZE + TILE_SIZE / 2;
}

function resetPlayerPosition() {
  gameState.player.row = PLAYER_START.row;
  gameState.player.col = PLAYER_START.col;
  gameState.player.facing = "right";
  syncPlayerPosition();
}

function collectPelletAt(row, col) {
  const pellet = gameState.pellets.find((item) => {
    return !item.collected && item.row === row && item.col === col;
  });

  if (!pellet) {
    return false;
  }

  pellet.collected = true;
  gameState.effects.push({
    x: pellet.x,
    y: pellet.y,
    startedAt: performance.now(),
    duration: COLLECT_EFFECT_DURATION,
    color: getThemeSetting().pellet
  });
  playSound("collect");
  addScore(POINT_VALUE);
  return true;
}

function collectPowerUpAt(row, col) {
  if (!gameState.powerUp || gameState.powerUp.collected) {
    return false;
  }

  if (gameState.powerUp.row !== row || gameState.powerUp.col !== col) {
    return false;
  }

  gameState.powerUp.collected = true;
  gameState.effects.push({
    x: gameState.powerUp.x,
    y: gameState.powerUp.y,
    startedAt: performance.now(),
    duration: COLLECT_EFFECT_DURATION * 1.5,
    color: getThemeSetting().player
  });
  playSound("powerUp");
  addScore(POWER_UP_POINTS);
  activatePowerMode();
  return true;
}

function isPowerModeActive() {
  return gameState.powerModeEndsAt > performance.now();
}

function activatePowerMode() {
  stopPowerModeTimer();
  gameState.powerModeRemaining = POWER_MODE_DURATION;
  gameState.powerModeEndsAt = performance.now() + POWER_MODE_DURATION;
  gameState.powerModeTimer = window.setTimeout(endPowerMode, POWER_MODE_DURATION);
}

function endPowerMode() {
  stopPowerModeTimer();
  gameState.powerModeEndsAt = 0;
  gameState.powerModeRemaining = 0;
}

function stopPowerModeTimer() {
  if (!gameState.powerModeTimer) {
    return;
  }

  window.clearTimeout(gameState.powerModeTimer);
  gameState.powerModeTimer = null;
}

function pausePowerModeTimer() {
  if (!isPowerModeActive()) {
    return;
  }

  gameState.powerModeRemaining = Math.max(0, gameState.powerModeEndsAt - performance.now());
  stopPowerModeTimer();
  gameState.powerModeEndsAt = 0;
}

function resumePowerModeTimer() {
  if (gameState.powerModeRemaining <= 0) {
    return;
  }

  gameState.powerModeEndsAt = performance.now() + gameState.powerModeRemaining;
  gameState.powerModeTimer = window.setTimeout(endPowerMode, gameState.powerModeRemaining);
  gameState.powerModeRemaining = 0;
}

function areAllPelletsCollected() {
  return gameState.pellets.every((pellet) => pellet.collected);
}

function movePlayer(direction) {
  if (!gameState.isRunning || gameState.isPaused) {
    return;
  }

  const nextRow = gameState.player.row + direction.row;
  const nextCol = gameState.player.col + direction.col;

  if (!isWalkableCell(nextRow, nextCol)) {
    return;
  }

  gameState.player.row = nextRow;
  gameState.player.col = nextCol;
  gameState.player.facing = direction.facing;
  gameState.player.moveEffectUntil = performance.now() + PLAYER_MOVE_EFFECT_DURATION;
  syncPlayerPosition();
  const collectedPellet = collectPelletAt(nextRow, nextCol);
  collectPowerUpAt(nextRow, nextCol);

  if (collectedPellet && areAllPelletsCollected()) {
    completeLevel();
    return;
  }

  checkPlayerEnemyCollision();
  renderGame();
}

function moveEnemies() {
  if (!gameState.isRunning || gameState.isPaused) {
    return;
  }

  gameState.enemies.forEach((enemy) => {
    const nextRow = enemy.row + enemy.direction.row;
    const nextCol = enemy.col + enemy.direction.col;

    if (!isWalkableCell(nextRow, nextCol)) {
      enemy.direction = chooseEnemyDirection(enemy);
    }

    const validRow = enemy.row + enemy.direction.row;
    const validCol = enemy.col + enemy.direction.col;

    if (isWalkableCell(validRow, validCol)) {
      enemy.row = validRow;
      enemy.col = validCol;
      syncEnemyPosition(enemy);
    }

    // En cada celda, el enemigo puede decidir girar para mantener rutas impredecibles.
    if (Math.random() < 0.34) {
      enemy.direction = chooseEnemyDirection(enemy);
    }
  });

  checkPlayerEnemyCollision();
  renderGame();
}

function chooseEnemyDirection(enemy) {
  const validDirections = getValidDirections(enemy.row, enemy.col);

  if (validDirections.length === 0) {
    return { row: 0, col: 0 };
  }

  return validDirections[Math.floor(Math.random() * validDirections.length)];
}

function resetEnemy(enemy) {
  enemy.row = enemy.startRow;
  enemy.col = enemy.startCol;
  enemy.direction = chooseEnemyDirection(enemy);
  syncEnemyPosition(enemy);
}

function eatEnemy(enemy) {
  const effectX = enemy.x;
  const effectY = enemy.y;

  resetEnemy(enemy);
  gameState.effects.push({
    x: effectX,
    y: effectY,
    startedAt: performance.now(),
    duration: COLLECT_EFFECT_DURATION,
    color: "#7df9ff"
  });
  playSound("enemyEaten");
  addScore(ENEMY_EAT_POINTS);
}

function checkPlayerEnemyCollision() {
  if (!gameState.isRunning || gameState.isPaused) {
    return;
  }

  const collidedEnemy = gameState.enemies.find((enemy) => {
    return enemy.row === gameState.player.row && enemy.col === gameState.player.col;
  });

  if (!collidedEnemy) {
    return;
  }

  if (isPowerModeActive()) {
    eatEnemy(collidedEnemy);
    return;
  }

  loseLife();
}

function loseLife() {
  gameState.lives -= 1;
  playSound(gameState.lives <= 0 ? "gameOver" : "loseLife");
  updateHud();

  if (gameState.lives <= 0) {
    endGame();
    return;
  }

  resetPlayerPosition();
}

function updateHud() {
  scoreValue.textContent = gameState.score;
  highScoreValue.textContent = gameState.highScore;
  livesValue.textContent = gameState.lives;
  levelValue.textContent = gameState.level;
}

function drawBackground() {
  const theme = getThemeSetting();

  ctx.fillStyle = theme.canvasBackground;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += TILE_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y <= canvas.height; y += TILE_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawMaze() {
  const theme = getThemeSetting();

  mazeLayout.forEach((row, rowIndex) => {
    [...row].forEach((tile, colIndex) => {
      if (tile !== "1") {
        return;
      }

      const x = colIndex * TILE_SIZE;
      const y = rowIndex * TILE_SIZE;

      ctx.fillStyle = theme.wallFill;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = theme.wallGlow;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    });
  });
}

function drawPellets() {
  const time = performance.now();
  const theme = getThemeSetting();

  gameState.pellets.forEach((pellet) => {
    if (pellet.collected) {
      return;
    }

    const blink = 0.72 + Math.sin(time / 260 + pellet.row + pellet.col) * 0.22;

    ctx.beginPath();
    ctx.arc(pellet.x, pellet.y, pellet.radius + blink * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = theme.pellet;
    ctx.globalAlpha = blink;
    ctx.shadowColor = theme.pellet;
    ctx.shadowBlur = 8 + blink * 8;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  });
}

function drawPowerUp() {
  if (!gameState.powerUp || gameState.powerUp.collected) {
    return;
  }

  const time = performance.now();
  const pulse = 1 + Math.sin(time / 140) * 0.16;
  const { x, y, radius } = gameState.powerUp;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time / 420);
  ctx.beginPath();

  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI * 2 * i) / 8;
    const pointRadius = i % 2 === 0 ? radius * pulse : radius * 0.48 * pulse;
    const px = Math.cos(angle) * pointRadius;
    const py = Math.sin(angle) * pointRadius;

    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }

  ctx.closePath();
  ctx.fillStyle = getThemeSetting().player;
  ctx.shadowColor = getThemeSetting().player;
  ctx.shadowBlur = 22;
  ctx.fill();
  ctx.restore();
  ctx.shadowBlur = 0;
}

function drawPlayer() {
  const { x, y, radius, color, facing } = gameState.player;
  const theme = getThemeSetting();
  const remainingMoveEffect = Math.max(0, gameState.player.moveEffectUntil - performance.now());
  const movePulse = remainingMoveEffect / PLAYER_MOVE_EFFECT_DURATION;
  const powerActive = isPowerModeActive();
  const glowPulse = 1 + Math.sin(performance.now() / 120) * 0.08 + movePulse * 0.24;
  const facingAngles = {
    right: 0,
    down: Math.PI / 2,
    left: Math.PI,
    up: -Math.PI / 2
  };
  const mouthAngle = facingAngles[facing] ?? 0;
  const playerColor = powerActive ? theme.pellet : color;

  ctx.beginPath();
  ctx.arc(x, y, radius * glowPulse, 0, Math.PI * 2);
  ctx.fillStyle = playerColor;
  ctx.shadowColor = playerColor;
  ctx.shadowBlur = powerActive ? 30 : 18 + movePulse * 18;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(
    x + Math.cos(mouthAngle - 0.42) * radius * 1.15,
    y + Math.sin(mouthAngle - 0.42) * radius * 1.15
  );
  ctx.lineTo(
    x + Math.cos(mouthAngle + 0.42) * radius * 1.15,
    y + Math.sin(mouthAngle + 0.42) * radius * 1.15
  );
  ctx.closePath();
  ctx.fillStyle = theme.canvasBackground;
  ctx.fill();

  if (powerActive) {
    ctx.beginPath();
    ctx.arc(x, y, radius + 6 + Math.sin(performance.now() / 90) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = theme.player;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  if (movePulse > 0) {
    ctx.beginPath();
    ctx.arc(x, y, radius + 8 * (1 - movePulse), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 232, 102, ${movePulse * 0.65})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawEnemies() {
  const time = performance.now();
  const powerActive = isPowerModeActive();
  const theme = getThemeSetting();

  gameState.enemies.forEach((enemy, index) => {
    const arcadePulse = 1 + Math.sin(time / 180 + index * 1.7) * 0.1;
    const bob = Math.sin(time / 140 + index) * 1.5;
    const enemyColor = powerActive ? theme.pellet : enemy.color;

    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y + bob, enemy.radius * arcadePulse, 0, Math.PI * 2);
    ctx.fillStyle = enemyColor;
    ctx.globalAlpha = powerActive ? 0.72 : 1;
    ctx.shadowColor = enemyColor;
    ctx.shadowBlur = powerActive ? 28 : 18 + arcadePulse * 7;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(enemy.x - 4, enemy.y - 2 + bob, 2, 0, Math.PI * 2);
    ctx.arc(enemy.x + 4, enemy.y - 2 + bob, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#050610";
    ctx.fill();

    if (powerActive) {
      ctx.beginPath();
      ctx.moveTo(enemy.x - 6, enemy.y + 5 + bob);
      ctx.lineTo(enemy.x + 6, enemy.y + 5 + bob);
      ctx.strokeStyle = theme.canvasBackground;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
}

function drawCollectEffects() {
  const time = performance.now();
  const theme = getThemeSetting();

  gameState.effects = gameState.effects.filter((effect) => {
    const progress = (time - effect.startedAt) / effect.duration;

    if (progress >= 1) {
      return false;
    }

    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 4 + progress * 16, 0, Math.PI * 2);
    ctx.strokeStyle = theme.pellet;
    ctx.globalAlpha = 1 - progress;
    ctx.lineWidth = 2;
    ctx.shadowColor = effect.color;
    ctx.shadowBlur = 18 * (1 - progress);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    return true;
  });
}

function renderGame() {
  drawBackground();
  drawMaze();
  drawPellets();
  drawPowerUp();
  drawCollectEffects();
  drawEnemies();
  drawPlayer();
}

function startRenderLoop() {
  stopRenderLoop();

  const animate = () => {
    renderGame();
    gameState.animationFrame = window.requestAnimationFrame(animate);
  };

  gameState.animationFrame = window.requestAnimationFrame(animate);
}

function stopRenderLoop() {
  if (!gameState.animationFrame) {
    return;
  }

  window.cancelAnimationFrame(gameState.animationFrame);
  gameState.animationFrame = null;
}

function startEnemyMovement() {
  stopEnemyMovement();
  gameState.enemyMoveTimer = window.setInterval(moveEnemies, gameState.enemyMoveDelay);
}

function stopEnemyMovement() {
  if (!gameState.enemyMoveTimer) {
    return;
  }

  window.clearInterval(gameState.enemyMoveTimer);
  gameState.enemyMoveTimer = null;
}

function stopLevelTransition() {
  if (!gameState.levelTransitionTimer) {
    return;
  }

  window.clearTimeout(gameState.levelTransitionTimer);
  gameState.levelTransitionTimer = null;
}

function getEnemyMoveDelayForLevel(level) {
  const difficulty = getDifficultySetting();
  const speedIncrease = (level - 1) * difficulty.speedIncrease;

  return Math.max(MIN_ENEMY_STEP_DELAY, difficulty.enemyStepDelay - speedIncrease);
}

function resetGameState() {
  stopEnemyMovement();
  stopLevelTransition();
  endPowerMode();
  gameState.score = 0;
  gameState.lives = getDifficultySetting().lives;
  gameState.level = 1;
  gameState.enemyMoveDelay = getEnemyMoveDelayForLevel(gameState.level);
  gameState.isRunning = true;
  gameState.isPaused = false;
  gameState.player.color = getThemeSetting().player;
  resetPlayerPosition();
  gameState.enemies = createEnemies();
  createPellets();
  gameState.powerUp = createPowerUp();
  gameState.effects = [];
  hideNewRecordBadge();
  gameOverOverlay.classList.add("is-hidden");
  levelCompleteOverlay.classList.add("is-hidden");
  pauseOverlay.classList.add("is-hidden");
}

function startGame() {
  ensureAudioContext();
  document.body.classList.add("is-playing");
  startScreen.classList.add("is-hidden");
  gameScreen.classList.remove("is-hidden");
  showMenuPanel(mainMenuPanel);
  resetGameState();
  updateHud();
  startRenderLoop();
  startEnemyMovement();
}

function endGame() {
  gameState.isRunning = false;
  gameState.isPaused = false;
  stopEnemyMovement();
  stopLevelTransition();
  endPowerMode();
  updateGameOverStats();
  hideNewRecordBadge();
  levelCompleteOverlay.classList.add("is-hidden");
  pauseOverlay.classList.add("is-hidden");
  gameOverOverlay.classList.remove("is-hidden");
  renderGame();
}

function completeLevel() {
  gameState.isRunning = false;
  gameState.isPaused = false;
  stopEnemyMovement();
  endPowerMode();
  gameState.level += 1;
  gameState.enemyMoveDelay = getEnemyMoveDelayForLevel(gameState.level);
  playSound("levelComplete");
  updateHud();
  renderGame();
  pauseOverlay.classList.add("is-hidden");
  levelCompleteOverlay.classList.remove("is-hidden");

  gameState.levelTransitionTimer = window.setTimeout(startNextLevel, NEXT_LEVEL_DELAY);
}

function startNextLevel() {
  gameState.levelTransitionTimer = null;
  resetPlayerPosition();
  gameState.enemies = createEnemies();
  createPellets();
  gameState.powerUp = createPowerUp();
  gameState.effects = [];
  levelCompleteOverlay.classList.add("is-hidden");
  gameState.isRunning = true;
  gameState.isPaused = false;
  updateHud();
  renderGame();
  startEnemyMovement();
}

function restartGame() {
  resetGameState();
  updateHud();
  renderGame();
  startEnemyMovement();
}

function updateGameOverStats() {
  finalScoreValue.textContent = gameState.score;
  gameOverHighScoreValue.textContent = gameState.highScore;
  finalLevelValue.textContent = gameState.level;
  finalDifficultyValue.textContent = getDifficultySetting().label;
}

function returnToMenu() {
  gameState.isRunning = false;
  gameState.isPaused = false;
  stopEnemyMovement();
  stopLevelTransition();
  endPowerMode();
  stopRenderLoop();
  hideNewRecordBadge();
  gameOverOverlay.classList.add("is-hidden");
  levelCompleteOverlay.classList.add("is-hidden");
  pauseOverlay.classList.add("is-hidden");
  document.body.classList.remove("is-playing");
  gameScreen.classList.add("is-hidden");
  startScreen.classList.remove("is-hidden");
  showMenuPanel(mainMenuPanel);
  updateDifficultyButtons();
  updateThemeButtons();
}

// La pausa congela reglas de juego e input, pero deja el render activo para conservar el estilo neon.
function pauseGame() {
  if (!gameState.isRunning || gameState.isPaused) {
    return;
  }

  gameState.isPaused = true;
  stopEnemyMovement();
  pausePowerModeTimer();
  pauseOverlay.classList.remove("is-hidden");
}

function resumeGame() {
  if (!gameState.isRunning || !gameState.isPaused) {
    return;
  }

  gameState.isPaused = false;
  pauseOverlay.classList.add("is-hidden");
  resumePowerModeTimer();
  startEnemyMovement();
}

function togglePause() {
  if (!gameState.isRunning) {
    return;
  }

  if (gameState.isPaused) {
    resumeGame();
    return;
  }

  pauseGame();
}

function handleKeyDown(event) {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (key === "p" || key === "Escape") {
    event.preventDefault();
    togglePause();
    return;
  }

  const direction = controls[key];

  if (!gameState.isRunning || gameState.isPaused || !direction) {
    return;
  }

  event.preventDefault();
  movePlayer(direction);
}

function handleTouchControl(event) {
  event.preventDefault();

  const button = event.currentTarget;
  const direction = touchControls[button.dataset.direction];

  if (!gameState.isRunning || gameState.isPaused || !direction) {
    return;
  }

  button.classList.add("is-pressed");
  movePlayer(direction);
}

function releaseTouchControl(event) {
  event.currentTarget.classList.remove("is-pressed");
}

playButton.addEventListener("click", startGame);
settingsButton.addEventListener("click", () => showMenuPanel(settingsPanel));
creditsButton.addEventListener("click", () => showMenuPanel(creditsPanel));
settingsBackButton.addEventListener("click", () => showMenuPanel(mainMenuPanel));
creditsBackButton.addEventListener("click", () => showMenuPanel(mainMenuPanel));
soundButton.addEventListener("click", toggleSound);
pauseButton.addEventListener("click", togglePause);
continueButton.addEventListener("click", resumeGame);
pauseRestartButton.addEventListener("click", restartGame);
window.addEventListener("keydown", handleKeyDown);
touchButtons.forEach((button) => {
  button.addEventListener("pointerdown", handleTouchControl);
  button.addEventListener("pointerup", releaseTouchControl);
  button.addEventListener("pointercancel", releaseTouchControl);
  button.addEventListener("pointerleave", releaseTouchControl);
});
difficultyButtons.forEach((button) => {
  button.addEventListener("click", selectDifficulty);
});
themeButtons.forEach((button) => {
  button.addEventListener("click", selectTheme);
});
updateSoundButton();
updateDifficultyButtons();
applyTheme();
updateHud();
