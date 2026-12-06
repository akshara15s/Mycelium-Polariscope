import { LEVELS, WORLD_WIDTH, WORLD_HEIGHT } from "./levels.js";
import { computeOptics } from "./optics.js";

const STEP_DEG = 22.5;
const PLAYER_SPEED = 235;
const PLAYER_RADIUS = 13;
const BRIDGE_GRACE_TIME = 0.5;

function normalizeDeg(deg) {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return Math.round(d * 10) / 10;
}

function snapDeg(deg) {
  return normalizeDeg(Math.round(deg / STEP_DEG) * STEP_DEG);
}

function pointInRect(x, y, rect, margin = 0) {
  return (
    x >= rect.x + margin &&
    x <= rect.x + rect.w - margin &&
    y >= rect.y + margin &&
    y <= rect.y + rect.h - margin
  );
}

function resolveCircleAABB(cx, cy, r, box) {
  const closestX = Math.max(box.x, Math.min(cx, box.x + box.w));
  const closestY = Math.max(box.y, Math.min(cy, box.y + box.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= r * r) return { x: cx, y: cy };

  const dist = Math.sqrt(distSq);
  if (dist > 1e-5) {
    const overlap = r - dist;
    return {
      x: cx + (dx / dist) * overlap,
      y: cy + (dy / dist) * overlap
    };
  }
  const left = cx - box.x;
  const right = box.x + box.w - cx;
  const top = cy - box.y;
  const bottom = box.y + box.h - cy;
  const minSide = Math.min(left, right, top, bottom);
  if (minSide === left) return { x: box.x - r, y: cy };
  if (minSide === right) return { x: box.x + box.w + r, y: cy };
  if (minSide === top) return { x: cx, y: box.y - r };
  return { x: cx, y: box.y + box.h + r };
}

export class GameEngine {
  constructor({ sound, onHudUpdate, onWin, onLose }) {
    this.sound = sound;
    this.onHudUpdate = onHudUpdate;
    this.onWin = onWin;
    this.onLose = onLose;

    this.currentLevelIndex = 0;
    this.completedLevels = new Set();
    this.status = "menu"; // "menu" | "playing" | "paused" | "won" | "lost"
    this.time = 0;
    this.levelElapsed = 0;

    this.keys = new Set();
    this.mouseWorld = { x: 0, y: 0 };
    this.hoveredFilterIndex = -1;
    this.selectedFilterIndex = 0;

    this.dragState = null;
    this.state = null;
    this.ambientSpores = this._createAmbientSpores(46);

    // Visual feedback state (transitions, particles, screen shake, floating text)
    this.transitionAlpha = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.particles = [];
    this.floatingTexts = [];

    this.loadLevel(0, false);
  }

  _createAmbientSpores(count) {
    const spores = [];
    for (let i = 0; i < count; i++) {
      spores.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * WORLD_HEIGHT,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 14,
        alpha: 0.2 + Math.random() * 0.5,
        hue: Math.random() > 0.4 ? "#4af2d0" : "#b67eff"
      });
    }
    return spores;
  }

  _spawnBurst(x, y, color, count = 14, speed = 95, life = 0.65) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const spd = speed * (0.4 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.8 + Math.random() * 2.4,
        color,
        life,
        maxLife: life
      });
    }
  }

  _spawnFloatingText(x, y, text, color = "#4af2d0") {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.25,
      maxLife: 1.25
    });
  }

  loadLevel(index, startPlaying = true) {
    const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.currentLevelIndex = safeIndex;
    const def = LEVELS[safeIndex];

    this.state = {
      levelDef: def,
      platforms: def.platforms.map((p) => ({ ...p })),
      pillars: def.pillars.map((p) => ({ ...p })),
      emitters: def.emitters.map((e) => ({ ...e })),
      filters: def.filters.map((f) => ({
        ...f,
        visualAngleDeg: f.angleDeg,
        energized: false
      })),
      bumpers: def.bumpers.map((b) => ({
        ...b,
        hitThisFrame: false,
        wasHit: false
      })),
      bridges: def.bridges.map((br) => ({
        ...br,
        lit: false,
        everLit: false,
        solidStrength: 0,
        graceTimer: 0,
        hitSpans: []
      })),
      hazards: def.hazards.map((h) => ({
        ...h,
        x: h.x ?? h.x1,
        y: h.y ?? h.y1,
        isActive: h.mode === "moving",
        isWarning: false,
        cycleProgress: 0,
        bloomScale: h.mode === "dormant" ? 0.55 : 1.0
      })),
      portal: { ...def.portal, unlocked: false, wasUnlocked: false },
      player: {
        x: def.spawn.x,
        y: def.spawn.y,
        lastSafeX: def.spawn.x,
        lastSafeY: def.spawn.y,
        radius: PLAYER_RADIUS,
        vitality: 3,
        maxVitality: 3,
        invulnTimer: 0,
        facingAngle: 0,
        walkPhase: 0,
        stepAccum: 0
      },
      optics: { segments: [], sparks: [] },
      statusMessage: "Explore the fungal cavern",
      dynamicInstruction: def.instruction
    };

    this.selectedFilterIndex = 0;
    this.hoveredFilterIndex = -1;
    this.dragState = null;
    this.time = 0;
    this.levelElapsed = 0;
    this.transitionAlpha = startPlaying ? 1.0 : 0.0;
    this.shakeTimer = 0;
    this.particles = [];
    this.floatingTexts = [];
    this.status = startPlaying ? "playing" : "menu";

    // Run initial optics pass so beams appear immediately
    this._updateHazards(0);
    this.state.optics = computeOptics(this.state, WORLD_WIDTH, WORLD_HEIGHT);
    this._updateBridges(0, true);
    this._syncHud();
  }

  startPlaying() {
    if (this.status === "menu") {
      this.transitionAlpha = 0.85;
      this.status = "playing";
      this._syncHud();
    }
  }

  returnToMenu() {
    this.loadLevel(this.currentLevelIndex, false);
    this.status = "menu";
    this._syncHud();
  }

  setPaused(paused) {
    if (paused && this.status === "playing") {
      this.status = "paused";
      this._syncHud();
    } else if (!paused && this.status === "paused") {
      this.status = "playing";
      this._syncHud();
    }
  }

  togglePause() {
    if (this.status === "playing") {
      this.setPaused(true);
      return true;
    }
    if (this.status === "paused") {
      this.setPaused(false);
      return false;
    }
    return false;
  }

  restartLevel() {
    this.loadLevel(this.currentLevelIndex, true);
  }

  nextLevel() {
    if (this.currentLevelIndex + 1 < LEVELS.length) {
      this.loadLevel(this.currentLevelIndex + 1, true);
    } else {
      this.loadLevel(0, true);
    }
  }

  rotateSelectedFilter(steps) {
    if (this.status !== "playing") return;
    const filters = this.state.filters;
    if (!filters.length) return;
    const idx = Math.max(0, Math.min(filters.length - 1, this.selectedFilterIndex));
    const filter = filters[idx];
    filter.angleDeg = snapDeg(filter.angleDeg + steps * STEP_DEG);
    this.sound.playRotate();
    this._spawnBurst(filter.x, filter.y, "#ffbe55", 6, 48, 0.35);
    this._syncHud();
  }

  cycleSelectedFilter(dir = 1) {
    if (!this.state.filters.length) return;
    const len = this.state.filters.length;
    this.selectedFilterIndex = (this.selectedFilterIndex + dir + len) % len;
    this.sound.playRotate();
    this._syncHud();
  }

  selectFilterByNumber(num) {
    const idx = num - 1;
    if (idx >= 0 && idx < this.state.filters.length) {
      this.selectedFilterIndex = idx;
      this.sound.playRotate();
      this._syncHud();
    }
  }

  _findFilterAt(wx, wy) {
    for (let i = 0; i < this.state.filters.length; i++) {
      const f = this.state.filters[i];
      if (Math.hypot(wx - f.x, wy - f.y) <= f.radius + 12) {
        return i;
      }
    }
    return -1;
  }

  handleMouseMove(wx, wy) {
    this.mouseWorld.x = wx;
    this.mouseWorld.y = wy;
    if (!this.state) return;

    this.hoveredFilterIndex = this._findFilterAt(wx, wy);

    if (this.dragState && this.status === "playing") {
      const dist = Math.hypot(wx - this.dragState.startX, wy - this.dragState.startY);
      if (dist > 7) {
        this.dragState.moved = true;
      }
      if (this.dragState.moved) {
        const f = this.state.filters[this.dragState.filterIndex];
        const rawDeg = (Math.atan2(wy - f.y, wx - f.x) * 180) / Math.PI;
        const snapped = snapDeg(rawDeg);
        if (snapped !== f.angleDeg) {
          f.angleDeg = snapped;
          this.sound.playRotate();
          this._spawnBurst(f.x, f.y, "#ffbe55", 5, 42, 0.3);
          this._syncHud();
        }
      }
    }
  }

  handleMouseDown(wx, wy, button, shiftKey = false) {
    if (this.status !== "playing") return;
    const idx = this._findFilterAt(wx, wy);
    if (idx === -1) return;

    this.selectedFilterIndex = idx;
    if (button === 0) {
      this.dragState = {
        filterIndex: idx,
        startX: wx,
        startY: wy,
        moved: false,
        reverseClick: shiftKey
      };
    }
    this._syncHud();
  }

  handleMouseUp(wx, wy, button) {
    if (this.status !== "playing") {
      this.dragState = null;
      return;
    }
    if (button === 0 && this.dragState) {
      if (!this.dragState.moved) {
        const f = this.state.filters[this.dragState.filterIndex];
        const dir = this.dragState.reverseClick ? -1 : 1;
        f.angleDeg = snapDeg(f.angleDeg + dir * STEP_DEG);
        this.sound.playRotate();
        this._spawnBurst(f.x, f.y, "#ffbe55", 6, 48, 0.35);
      }
      this.dragState = null;
      this._syncHud();
    }
  }

  handleContextMenu(wx, wy) {
    if (this.status !== "playing") return;
    const idx = this._findFilterAt(wx, wy);
    if (idx !== -1) {
      this.selectedFilterIndex = idx;
      const f = this.state.filters[idx];
      f.angleDeg = snapDeg(f.angleDeg - STEP_DEG);
      this.sound.playRotate();
      this._spawnBurst(f.x, f.y, "#ffbe55", 6, 48, 0.35);
      this._syncHud();
    }
  }

  handleWheel(wx, wy, deltaY) {
    if (this.status !== "playing") return;
    const hoverIdx = this._findFilterAt(wx, wy);
    if (hoverIdx !== -1) {
      this.selectedFilterIndex = hoverIdx;
    }
    if (!this.state.filters.length) return;
    const step = deltaY > 0 ? 1 : -1;
    this.rotateSelectedFilter(step);
  }

  update(dt) {
    // Animate ambient spores even on menu
    for (const sp of this.ambientSpores) {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      if (sp.y < -10) sp.y = WORLD_HEIGHT + 10;
      if (sp.x < -10) sp.x = WORLD_WIDTH + 10;
      if (sp.x > WORLD_WIDTH + 10) sp.x = -10;
    }

    if (this.transitionAlpha > 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.2);
    }

    if (this.status !== "playing") return;

    this.time += dt;
    this.levelElapsed += dt;

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    // Update particles & floating texts
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 26 * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // Smoothly interpolate filter visual rotation
    for (const f of this.state.filters) {
      let diff = f.angleDeg - f.visualAngleDeg;
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      f.visualAngleDeg += diff * Math.min(1, dt * 18);
    }

    this._updateHazards(dt);
    this.state.optics = computeOptics(this.state, WORLD_WIDTH, WORLD_HEIGHT);

    // Trigger rebound feedback when a bumper newly catches a beam
    let anyNewRebound = false;
    for (const b of this.state.bumpers) {
      if (b.hitThisFrame && !b.wasHit) {
        anyNewRebound = true;
        this._spawnBurst(b.cx, b.cy, "#8be9ff", 8, 65, 0.45);
      }
      b.wasHit = b.hitThisFrame;
    }
    if (anyNewRebound && this.levelElapsed > 0.05) {
      this.sound.playRebound();
    }

    this._updateBridges(dt, false);
    this._updatePlayer(dt);
    this._updateDynamicInstructions();
    this._syncHud();
  }

  _updateHazards(dt) {
    for (const h of this.state.hazards) {
      if (h.mode === "dormant") {
        h.isActive = false;
        h.isWarning = false;
        h.bloomScale = 0.58 + Math.sin(this.time * 2) * 0.03;
      } else if (h.mode === "cycling") {
        const period = h.period || 4.8;
        const activeRatio = h.activeRatio || 0.35;
        const phase = ((this.time + (h.phaseOffset || 0)) % period) / period;
        const warningStart = 1 - activeRatio - 0.16;
        const activeStart = 1 - activeRatio;

        h.cycleProgress = phase;
        h.isActive = phase >= activeStart;
        h.isWarning = !h.isActive && phase >= warningStart;

        const targetScale = h.isActive ? 1.05 : h.isWarning ? 0.72 : 0.56;
        h.bloomScale += (targetScale - h.bloomScale) * Math.min(1, dt * 10);

        // Occasional spore ember off active cycling hazards
        if (h.isActive && Math.random() < dt * 8) {
          const ang = Math.random() * Math.PI * 2;
          this.particles.push({
            x: h.x + Math.cos(ang) * h.radius * 0.7,
            y: h.y + Math.sin(ang) * h.radius * 0.7,
            vx: Math.cos(ang) * 18,
            vy: Math.sin(ang) * 18 - 8,
            r: 1.6,
            color: "#ff5c8a",
            life: 0.45,
            maxLife: 0.45
          });
        }
      } else if (h.mode === "moving") {
        const dx = h.x2 - h.x1;
        const dy = h.y2 - h.y1;
        const dist = Math.hypot(dx, dy) || 1;
        const travelTime = dist / (h.speed || 65);
        const raw = (this.time / travelTime + (h.phaseOffset || 0)) % 2;
        const t = raw <= 1 ? raw : 2 - raw;
        const smoothT = t * t * (3 - 2 * t);
        h.x = h.x1 + dx * smoothT;
        h.y = h.y1 + dy * smoothT;
        h.isActive = true;
        h.isWarning = false;
        h.bloomScale = 0.96 + Math.sin(this.time * 6) * 0.05;

        if (Math.random() < dt * 10) {
          this.particles.push({
            x: h.x + (Math.random() - 0.5) * 14,
            y: h.y + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 16,
            vy: -10 - Math.random() * 12,
            r: 1.7,
            color: "#ff78a0",
            life: 0.4,
            maxLife: 0.4
          });
        }
      }
    }
  }

  _updateBridges(dt, silent = false) {
    let anyNewlyLit = false;

    for (const br of this.state.bridges) {
      const wasActive = br.solidStrength > 0.2;
      if (br.lit) {
        br.graceTimer = BRIDGE_GRACE_TIME;
        br.solidStrength = Math.min(1, br.solidStrength + dt * 6);
        if (!br.everLit) {
          br.everLit = true;
          anyNewlyLit = true;
        } else if (!wasActive) {
          anyNewlyLit = true;
        }
      } else {
        br.graceTimer = Math.max(0, br.graceTimer - dt);
        if (br.graceTimer <= 0) {
          br.solidStrength = Math.max(0, br.solidStrength - dt * 4);
        }
      }

      if (anyNewlyLit && br.lit && !silent) {
        this._spawnBurst(br.x + br.w / 2, br.y + br.h / 2, "#4af2d0", 16, 110, 0.7);
        this._spawnFloatingText(br.x + br.w / 2, br.y - 8, `${br.label} Illuminated!`, "#4af2d0");
        this.state.statusMessage = `${br.label} stress lines locked in!`;
      }
    }

    if (anyNewlyLit && !silent) {
      this.sound.playBridgeIgnite();
    }

    const allReady = this.state.bridges.every((b) => b.lit || b.graceTimer > 0);
    if (allReady && !this.state.portal.wasUnlocked && !silent) {
      this.sound.playPortalUnlock();
      this._spawnBurst(this.state.portal.x, this.state.portal.y, "#5ef5b6", 20, 115, 0.8);
      this._spawnFloatingText(this.state.portal.x, this.state.portal.y - 36, "Portal Unlocked!", "#5ef5b6");
      this.state.statusMessage = "Mycelium Portal unlocked! Cross safely to exit.";
    }
    this.state.portal.unlocked = allReady;
    this.state.portal.wasUnlocked = allReady;
  }

  _isWalkable(px, py) {
    // Platform interiors and flush platform-to-platform seams (e.g. Level 3 stone arch)
    for (const p of this.state.platforms) {
      if (pointInRect(px, py, p, 0)) return true;
    }
    // Active transparent bridges with 3px overlap margin so platform-bridge seams never snag
    for (const br of this.state.bridges) {
      if (br.solidStrength > 0.15 && pointInRect(px, py, br, -3)) {
        return true;
      }
    }
    return false;
  }

  _isOnSolidPlatform(px, py) {
    for (const p of this.state.platforms) {
      if (pointInRect(px, py, p, 16)) return true;
    }
    return false;
  }

  _updatePlayer(dt) {
    const p = this.state.player;
    if (p.invulnTimer > 0) {
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    }

    let ix = 0;
    let iy = 0;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) iy -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) iy += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) ix -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) ix += 1;

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
      p.facingAngle = Math.atan2(iy, ix);
      p.walkPhase += dt * 11;
      p.stepAccum += dt;

      if (p.stepAccum >= 0.08) {
        p.stepAccum = 0;
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 6,
          y: p.y + 8,
          vx: -ix * 14 + (Math.random() - 0.5) * 8,
          vy: -iy * 14 - 4,
          r: 1.5,
          color: "#5ef5b6",
          life: 0.35,
          maxLife: 0.35
        });
      }

      const stepX = ix * PLAYER_SPEED * dt;
      const stepY = iy * PLAYER_SPEED * dt;

      if (this._isWalkable(p.x + stepX, p.y)) {
        p.x += stepX;
      }
      if (this._isWalkable(p.x, p.y + stepY)) {
        p.y += stepY;
      }

      // Resolve stone pillar collisions
      for (const pillar of this.state.pillars) {
        const res = resolveCircleAABB(p.x, p.y, p.radius, pillar);
        if (this._isWalkable(res.x, res.y)) {
          p.x = res.x;
          p.y = res.y;
        }
      }
    }

    // Track last safe platform position
    if (this._isOnSolidPlatform(p.x, p.y)) {
      p.lastSafeX = p.x;
      p.lastSafeY = p.y;
    }

    // Check chasm fall if standing over an unlit bridge that faded
    if (!this._isWalkable(p.x, p.y)) {
      this._damagePlayer("Bridge stress lines faded! Returned to safe ledge.");
      return;
    }

    // Check active spore hazard collisions
    if (p.invulnTimer <= 0) {
      for (const h of this.state.hazards) {
        if (!h.isActive) continue;
        const dist = Math.hypot(p.x - h.x, p.y - h.y);
        if (dist < p.radius + h.radius * 0.85) {
          this._damagePlayer("Struck by toxic spore cloud!");
          return;
        }
      }
    }

    // Check portal win condition
    const portal = this.state.portal;
    if (portal.unlocked) {
      const distPortal = Math.hypot(p.x - portal.x, p.y - portal.y);
      if (distPortal <= portal.radius + p.radius * 0.5) {
        this.status = "won";
        this.completedLevels.add(this.state.levelDef.id);
        this.sound.playLevelWin();
        this._spawnBurst(portal.x, portal.y, "#4af2d0", 28, 140, 0.9);
        this._syncHud();
        this.onWin(
          this.state.levelDef,
          this.currentLevelIndex === LEVELS.length - 1,
          {
            vitality: p.vitality,
            maxVitality: p.maxVitality,
            elapsedSeconds: this.levelElapsed
          }
        );
      }
    }
  }

  _damagePlayer(message) {
    const p = this.state.player;
    this._spawnBurst(p.x, p.y, "#ff5c8a", 18, 120, 0.6);
    this._spawnFloatingText(p.x, p.y - 16, "-1 Vitality", "#ff5c8a");
    this.shakeTimer = 0.28;
    this.shakeIntensity = 6;

    p.vitality -= 1;
    p.invulnTimer = 1.5;
    p.x = p.lastSafeX;
    p.y = p.lastSafeY;
    this.state.statusMessage = message;
    this.sound.playHazardHit();

    if (p.vitality <= 0) {
      p.vitality = 0;
      this.status = "lost";
      this.sound.playLevelLose();
      this._syncHud();
      this.onLose(this.state.levelDef, message);
    } else {
      this._syncHud();
    }
  }

  _updateDynamicInstructions() {
    const def = this.state.levelDef;
    const allLit = this.state.portal.unlocked;
    if (def.id === 1) {
      if (allLit) {
        this.state.dynamicInstruction =
          "Stress lines revealed! Walk across the glowing bridge (WASD / Arrows) to the Mycelium Portal.";
      } else {
        this.state.dynamicInstruction = def.instruction;
      }
    } else if (allLit) {
      this.state.dynamicInstruction =
        "All bridge targets active! Cross safely into the unlocked Mycelium Portal.";
    } else {
      this.state.dynamicInstruction = def.instruction;
    }
  }

  _syncHud() {
    if (!this.state || !this.onHudUpdate) return;
    const litCount = this.state.bridges.filter((b) => b.lit || b.graceTimer > 0).length;
    const totalBridges = this.state.bridges.length;
    const selectedFilter = this.state.filters[this.selectedFilterIndex] || null;

    this.onHudUpdate({
      levelId: this.state.levelDef.id,
      levelCount: LEVELS.length,
      levelName: this.state.levelDef.name,
      levelSubtitle: this.state.levelDef.subtitle,
      vitality: this.state.player.vitality,
      maxVitality: this.state.player.maxVitality,
      litBridges: litCount,
      totalBridges,
      portalUnlocked: this.state.portal.unlocked,
      instruction: this.state.dynamicInstruction,
      statusMessage: this.state.statusMessage,
      selectedFilter,
      status: this.status
    });
  }
}
