import { LEVELS, WORLD_WIDTH, WORLD_HEIGHT } from "./levels.js";
import { SoundEngine } from "./audio.js";
import { GameEngine } from "./game.js";
import { GameRenderer } from "./renderer.js";

const canvas = document.getElementById("game-canvas");
const renderer = new GameRenderer(canvas);
const sound = new SoundEngine();

// HUD Elements
const hudLevelName = document.getElementById("hud-level-name");
const hudLevelBadge = document.getElementById("hud-level-badge");
const hudVitality = document.getElementById("hud-vitality");
const hudBridges = document.getElementById("hud-bridges");
const hudPortal = document.getElementById("hud-portal");
const hudInstruction = document.getElementById("hud-instruction-text");
const hudStatusMsg = document.getElementById("hud-status-msg");
const hudFilterInfo = document.getElementById("hud-filter-info");
const hudFilterLabel = document.getElementById("hud-filter-label");
const hudFilterAngle = document.getElementById("hud-filter-angle");

// Overlays & Buttons
const overlayStart = document.getElementById("overlay-start");
const overlayPause = document.getElementById("overlay-pause");
const overlayLevels = document.getElementById("overlay-levels");
const overlayHelp = document.getElementById("overlay-help");
const overlayWin = document.getElementById("overlay-win");
const overlayLose = document.getElementById("overlay-lose");
const levelGrid = document.getElementById("level-grid");
const pauseLevelDesc = document.getElementById("pause-level-desc");
const winTitle = document.getElementById("win-title");
const winDesc = document.getElementById("win-desc");
const winStats = document.getElementById("win-stats");
const loseDesc = document.getElementById("lose-desc");
const btnNextLevel = document.getElementById("btn-next-level");
const btnMute = document.getElementById("btn-mute");
const btnPause = document.getElementById("btn-pause");

function hideAllOverlays() {
  overlayStart.classList.add("hidden");
  overlayPause.classList.add("hidden");
  overlayLevels.classList.add("hidden");
  overlayHelp.classList.add("hidden");
  overlayWin.classList.add("hidden");
  overlayLose.classList.add("hidden");
}

function updateHud(info) {
  hudLevelName.textContent = `Level ${info.levelId} / ${info.levelCount}: ${info.levelName}`;
  hudLevelBadge.textContent = `LVL ${info.levelId} / ${info.levelCount}`;

  const fullHearts = "♥".repeat(Math.max(0, info.vitality));
  const emptyHearts = "♡".repeat(Math.max(0, info.maxVitality - info.vitality));
  hudVitality.textContent = fullHearts + emptyHearts;

  hudBridges.textContent = `${info.litBridges} / ${info.totalBridges}`;
  hudPortal.textContent = info.portalUnlocked ? "Open" : "Locked";
  hudPortal.className = `stat-value ${info.portalUnlocked ? "status-open" : "status-locked"}`;

  hudInstruction.textContent = info.instruction;
  hudStatusMsg.textContent = info.statusMessage;
  btnPause.textContent = info.status === "paused" ? "Resume" : "Pause";
  btnPause.disabled = info.status !== "playing" && info.status !== "paused";

  if (info.selectedFilter) {
    hudFilterInfo.classList.remove("hidden");
    hudFilterLabel.textContent = info.selectedFilter.label;
    hudFilterAngle.textContent = `${info.selectedFilter.angleDeg}°`;
  } else {
    hudFilterInfo.classList.add("hidden");
  }
}

const engine = new GameEngine({
  sound,
  onHudUpdate: updateHud,
  onWin: (levelDef, isFinal, stats) => {
    hideAllOverlays();
    winTitle.textContent = isFinal ? "All 5 Levels Complete!" : `Level ${levelDef.id} Complete!`;
    winDesc.textContent = levelDef.winMessage;
    winStats.innerHTML = `
      <span class="stat-chip">Time: <strong>${stats.elapsedSeconds.toFixed(1)}s</strong></span>
      <span class="stat-chip">Vitality: <strong>${stats.vitality} / ${stats.maxVitality}</strong></span>
      <span class="stat-chip">Completed: <strong>${engine.completedLevels.size} / ${LEVELS.length}</strong></span>
    `;
    btnNextLevel.textContent = isFinal ? "Play Again from Level 1" : `Next: Level ${levelDef.id + 1}`;
    overlayWin.classList.remove("hidden");
  },
  onLose: (levelDef, reason) => {
    hideAllOverlays();
    loseDesc.textContent = reason
      ? `${reason} Your explorer's bioluminescence faded in Level ${levelDef.id}.`
      : "The cavern spores overwhelmed your explorer's lantern.";
    overlayLose.classList.remove("hidden");
  }
});

// Expose for debugging/automated testing
window.__MYCELIUM_GAME__ = engine;

function buildLevelGrid() {
  levelGrid.innerHTML = "";
  LEVELS.forEach((lvl, idx) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `level-card ${idx === engine.currentLevelIndex ? "active" : ""}`;
    const done = engine.completedLevels.has(lvl.id);
    card.innerHTML = `
      <span class="level-card-num">Level ${lvl.id}</span>
      <span class="level-card-title">${lvl.name}</span>
      <span class="level-card-desc">${lvl.cardDesc}</span>
      ${done ? '<span class="level-card-badge">✓ Completed</span>' : ""}
    `;
    card.addEventListener("click", () => {
      hideAllOverlays();
      engine.loadLevel(idx, true);
      canvas.focus();
    });
    levelGrid.appendChild(card);
  });
}

function openPauseMenu() {
  if (engine.status !== "playing") return;
  hideAllOverlays();
  engine.setPaused(true);
  const def = engine.state.levelDef;
  pauseLevelDesc.textContent = `Level ${def.id}: ${def.name} — ${def.subtitle}`;
  overlayPause.classList.remove("hidden");
}

function resumeFromPause() {
  hideAllOverlays();
  engine.setPaused(false);
  canvas.focus();
}

function goToMainMenu() {
  hideAllOverlays();
  engine.returnToMenu();
  overlayStart.classList.remove("hidden");
}

function getWorldCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * WORLD_WIDTH,
    y: ((clientY - rect.top) / rect.height) * WORLD_HEIGHT
  };
}

// Button bindings
document.getElementById("btn-start-game").addEventListener("click", () => {
  hideAllOverlays();
  engine.startPlaying();
  canvas.focus();
});

document.getElementById("btn-open-levels-from-start").addEventListener("click", () => {
  buildLevelGrid();
  hideAllOverlays();
  overlayLevels.classList.remove("hidden");
});

document.getElementById("btn-open-help-from-start").addEventListener("click", () => {
  hideAllOverlays();
  overlayHelp.classList.remove("hidden");
});

btnPause.addEventListener("click", () => {
  if (engine.status === "playing") {
    openPauseMenu();
  } else if (engine.status === "paused" && !overlayPause.classList.contains("hidden")) {
    resumeFromPause();
  }
});

document.getElementById("btn-resume-game").addEventListener("click", resumeFromPause);

document.getElementById("btn-pause-restart").addEventListener("click", () => {
  hideAllOverlays();
  engine.restartLevel();
  canvas.focus();
});

document.getElementById("btn-pause-levels").addEventListener("click", () => {
  buildLevelGrid();
  hideAllOverlays();
  overlayLevels.classList.remove("hidden");
});

document.getElementById("btn-pause-menu").addEventListener("click", goToMainMenu);

document.getElementById("btn-levels").addEventListener("click", () => {
  buildLevelGrid();
  hideAllOverlays();
  engine.setPaused(true);
  overlayLevels.classList.remove("hidden");
});

function restoreActiveOverlayOrResume() {
  hideAllOverlays();
  if (engine.status === "menu") {
    overlayStart.classList.remove("hidden");
  } else if (engine.status === "won") {
    overlayWin.classList.remove("hidden");
  } else if (engine.status === "lost") {
    overlayLose.classList.remove("hidden");
  } else {
    engine.setPaused(false);
    canvas.focus();
  }
}

document.getElementById("btn-close-levels").addEventListener("click", restoreActiveOverlayOrResume);

document.getElementById("btn-restart").addEventListener("click", () => {
  hideAllOverlays();
  engine.restartLevel();
  canvas.focus();
});

document.getElementById("btn-help").addEventListener("click", () => {
  hideAllOverlays();
  engine.setPaused(true);
  overlayHelp.classList.remove("hidden");
});

document.getElementById("btn-close-help").addEventListener("click", restoreActiveOverlayOrResume);

btnNextLevel.addEventListener("click", () => {
  hideAllOverlays();
  engine.nextLevel();
  canvas.focus();
});

document.getElementById("btn-replay-level").addEventListener("click", () => {
  hideAllOverlays();
  engine.restartLevel();
  canvas.focus();
});

document.getElementById("btn-win-menu").addEventListener("click", goToMainMenu);

document.getElementById("btn-retry-level").addEventListener("click", () => {
  hideAllOverlays();
  engine.restartLevel();
  canvas.focus();
});

document.getElementById("btn-lose-levels").addEventListener("click", () => {
  buildLevelGrid();
  hideAllOverlays();
  overlayLevels.classList.remove("hidden");
});

document.getElementById("btn-lose-menu").addEventListener("click", goToMainMenu);

btnMute.addEventListener("click", () => {
  const muted = sound.toggleMute();
  btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
});

// Canvas Mouse Inputs
canvas.addEventListener("mousemove", (e) => {
  const pos = getWorldCoords(e.clientX, e.clientY);
  engine.handleMouseMove(pos.x, pos.y);
});

canvas.addEventListener("mousedown", (e) => {
  canvas.focus();
  const pos = getWorldCoords(e.clientX, e.clientY);
  engine.handleMouseDown(pos.x, pos.y, e.button, e.shiftKey);
});

window.addEventListener("mouseup", (e) => {
  const pos = getWorldCoords(e.clientX, e.clientY);
  engine.handleMouseUp(pos.x, pos.y, e.button);
});

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const pos = getWorldCoords(e.clientX, e.clientY);
  engine.handleContextMenu(pos.x, pos.y);
});

canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const pos = getWorldCoords(e.clientX, e.clientY);
    engine.handleWheel(pos.x, pos.y, e.deltaY);
  },
  { passive: false }
);

// Keyboard Inputs
window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(e.code)) {
    e.preventDefault();
  }
  engine.keys.add(e.code);

  if (e.code === "Tab" && engine.status === "playing") {
    engine.cycleSelectedFilter(e.shiftKey ? -1 : 1);
  } else if ((e.code === "KeyQ" || e.code === "KeyZ" || e.code === "BracketLeft") && engine.status === "playing") {
    engine.rotateSelectedFilter(-1);
  } else if ((e.code === "KeyE" || e.code === "KeyX" || e.code === "BracketRight") && engine.status === "playing") {
    engine.rotateSelectedFilter(1);
  } else if (e.code === "KeyR" && (engine.status === "playing" || engine.status === "paused" || engine.status === "lost")) {
    hideAllOverlays();
    engine.restartLevel();
    canvas.focus();
  } else if (e.code === "KeyP" || e.code === "Escape") {
    if (!overlayHelp.classList.contains("hidden") || !overlayLevels.classList.contains("hidden")) {
      restoreActiveOverlayOrResume();
    } else if (engine.status === "playing") {
      openPauseMenu();
    } else if (engine.status === "paused") {
      resumeFromPause();
    }
  } else if (e.code === "KeyM") {
    const muted = sound.toggleMute();
    btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
  } else if (e.code === "KeyH" && engine.status !== "won" && engine.status !== "lost") {
    if (overlayHelp.classList.contains("hidden")) {
      hideAllOverlays();
      engine.setPaused(true);
      overlayHelp.classList.remove("hidden");
    } else {
      restoreActiveOverlayOrResume();
    }
  } else if (e.code.startsWith("Digit") && engine.status === "playing") {
    const num = Number(e.code.replace("Digit", ""));
    if (num >= 1 && num <= 9) {
      engine.selectFilterByNumber(num);
    }
  }
});

window.addEventListener("keyup", (e) => {
  engine.keys.delete(e.code);
});

window.addEventListener("blur", () => {
  engine.keys.clear();
});

// Main Animation Loop
let lastTimestamp = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
  lastTimestamp = now;

  engine.update(dt);
  renderer.render(engine);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
