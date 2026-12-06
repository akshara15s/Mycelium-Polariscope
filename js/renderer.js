import { WORLD_WIDTH, WORLD_HEIGHT } from "./levels.js";
import { getBumperEndpoints } from "./optics.js";

const DEG_TO_RAD = Math.PI / 180;

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.backdropDecor = this._generateBackdropDecor();
  }

  _generateBackdropDecor() {
    const roots = [];
    for (let i = 0; i < 16; i++) {
      const x = 35 + i * 76 + ((i * 37) % 28);
      const len = 50 + ((i * 53) % 85);
      const sway = (i % 2 === 0 ? 1 : -1) * (16 + ((i * 11) % 22));
      roots.push({ x, len, sway, width: 1.8 + (i % 3) * 0.9 });
    }

    const mushrooms = [];
    const palette = ["#4af2d0", "#b67eff", "#ffbe55", "#5ef5b6"];
    for (let i = 0; i < 26; i++) {
      mushrooms.push({
        x: 34 + ((i * 173) % (WORLD_WIDTH - 68)),
        y: 34 + ((i * 97) % (WORLD_HEIGHT - 68)),
        scale: 0.7 + ((i * 29) % 7) * 0.1,
        color: palette[i % palette.length],
        phase: i * 0.8
      });
    }

    return { roots, mushrooms };
  }

  render(engine) {
    const ctx = this.ctx;
    const state = engine.state;
    const t = engine.time;

    ctx.save();
    ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Subtle screen shake on damage
    if (engine.shakeTimer > 0) {
      const mag = engine.shakeIntensity * (engine.shakeTimer / 0.28);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    this._drawCavernBackground(ctx, t, engine.ambientSpores);
    this._drawPlatforms(ctx, state.platforms, t);
    this._drawBridges(ctx, state.bridges, t);
    this._drawPillars(ctx, state.pillars);
    this._drawPortal(ctx, state.portal, t);
    this._drawBumpers(ctx, state.bumpers);
    this._drawEmitters(ctx, state.emitters, t);
    this._drawFilters(ctx, state.filters, engine.selectedFilterIndex, engine.hoveredFilterIndex, t);
    this._drawLightBeams(ctx, state.optics, t);
    this._drawHazards(ctx, state.hazards, t);
    this._drawPlayer(ctx, state.player, t);
    this._drawParticles(ctx, engine.particles);
    this._drawFloatingTexts(ctx, engine.floatingTexts);

    // Smooth cavern level-entry transition curtain
    if (engine.transitionAlpha > 0.01) {
      ctx.fillStyle = `rgba(5, 9, 18, ${engine.transitionAlpha.toFixed(3)})`;
      ctx.fillRect(-10, -10, WORLD_WIDTH + 20, WORLD_HEIGHT + 20);
      ctx.save();
      ctx.globalAlpha = Math.min(1, engine.transitionAlpha * 1.4);
      ctx.fillStyle = "#4af2d0";
      ctx.font = "700 26px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `Level ${state.levelDef.id}: ${state.levelDef.name}`,
        WORLD_WIDTH / 2,
        WORLD_HEIGHT / 2 - 8
      );
      ctx.fillStyle = "#93afa9";
      ctx.font = "500 14px Segoe UI, sans-serif";
      ctx.fillText(state.levelDef.subtitle, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 20);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawCavernBackground(ctx, t, ambientSpores) {
    const bgGrad = ctx.createRadialGradient(
      WORLD_WIDTH * 0.5,
      WORLD_HEIGHT * 0.45,
      60,
      WORLD_WIDTH * 0.5,
      WORLD_HEIGHT * 0.5,
      780
    );
    bgGrad.addColorStop(0, "#111e37");
    bgGrad.addColorStop(0.6, "#091020");
    bgGrad.addColorStop(1, "#04070f");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Subtle cavern strata grid
    ctx.strokeStyle = "rgba(74, 242, 208, 0.035)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= WORLD_WIDTH; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= WORLD_HEIGHT; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_WIDTH, y);
      ctx.stroke();
    }

    // Distant abyssal mycelium threads
    ctx.strokeStyle = "rgba(182, 126, 255, 0.08)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const baseY = 90 + i * 115;
      ctx.beginPath();
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= WORLD_WIDTH; x += 120) {
        const wy = baseY + Math.sin(x * 0.008 + i + t * 0.4) * 22;
        ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Hanging underground roots from ceiling
    for (const root of this.backdropDecor.roots) {
      ctx.strokeStyle = "rgba(64, 45, 82, 0.75)";
      ctx.lineWidth = root.width;
      ctx.beginPath();
      ctx.moveTo(root.x, 0);
      ctx.quadraticCurveTo(root.x + root.sway, root.len * 0.55, root.x + root.sway * 0.5, root.len);
      ctx.stroke();

      // Secondary root fork
      ctx.lineWidth = Math.max(1, root.width * 0.6);
      ctx.beginPath();
      ctx.moveTo(root.x + root.sway * 0.45, root.len * 0.55);
      ctx.lineTo(root.x + root.sway * 0.9, root.len * 0.88);
      ctx.stroke();

      ctx.fillStyle = "rgba(74, 242, 208, 0.42)";
      ctx.beginPath();
      ctx.arc(root.x + root.sway * 0.5, root.len, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Background glowing mushroom silhouettes in cavern depths
    for (const m of this.backdropDecor.mushrooms) {
      const pulse = 0.55 + Math.sin(t * 2 + m.phase) * 0.25;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.scale(m.scale, m.scale);
      ctx.globalAlpha = 0.24 * pulse;
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 24);
      glow.addColorStop(0, m.color);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ambient floating spore motes
    for (const sp of ambientSpores) {
      ctx.globalAlpha = sp.alpha;
      ctx.fillStyle = sp.hue;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _drawPlatforms(ctx, platforms, t) {
    for (let idx = 0; idx < platforms.length; idx++) {
      const p = platforms[idx];

      // Underground root tendrils hanging below each stone island
      ctx.strokeStyle = "rgba(56, 40, 74, 0.72)";
      ctx.lineWidth = 2;
      const rootCount = Math.max(2, Math.floor(p.w / 75));
      for (let r = 0; r < rootCount; r++) {
        const rx = p.x + ((r + 0.5) / rootCount) * p.w;
        const rLen = 20 + ((r * 17 + idx * 13) % 26);
        const sway = Math.sin(t * 1.4 + r + idx) * 4;
        ctx.beginPath();
        ctx.moveTo(rx, p.y + p.h);
        ctx.quadraticCurveTo(rx + sway, p.y + p.h + rLen * 0.5, rx + sway * 1.3, p.y + p.h + rLen);
        ctx.stroke();
      }

      // Deep chasm drop shadow
      ctx.fillStyle = "rgba(2, 4, 10, 0.78)";
      this._roundRect(ctx, p.x + 6, p.y + 10, p.w, p.h, 14);
      ctx.fill();

      // Stone platform body
      const platGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      platGrad.addColorStop(0, "#1d2d48");
      platGrad.addColorStop(0.5, "#152136");
      platGrad.addColorStop(1, "#0f1829");
      ctx.fillStyle = platGrad;
      this._roundRect(ctx, p.x, p.y, p.w, p.h, 14);
      ctx.fill();

      // Mycelium floor vein network clipped to platform
      ctx.save();
      this._roundRect(ctx, p.x + 4, p.y + 4, p.w - 8, p.h - 8, 10);
      ctx.clip();

      const pulse = 0.16 + Math.sin(t * 2 + idx) * 0.06;
      ctx.strokeStyle = `rgba(74, 242, 208, ${pulse})`;
      ctx.lineWidth = 1.4;
      const cx = p.x + p.w * 0.5;
      const cy = p.y + p.h * 0.5;
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2 + idx * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const mx = cx + Math.cos(ang) * (p.w * 0.28);
        const my = cy + Math.sin(ang) * (p.h * 0.28);
        const ex = cx + Math.cos(ang + 0.35) * (p.w * 0.48);
        const ey = cy + Math.sin(ang - 0.3) * (p.h * 0.48);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.stroke();

        // Bioluminescent mycelium node
        ctx.fillStyle = `rgba(74, 242, 208, ${pulse * 1.9})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Decorative glowing corner mushroom clusters
      this._drawMushroomCluster(ctx, p.x + 20, p.y + 18, "#4af2d0", t + idx);
      this._drawMushroomCluster(ctx, p.x + p.w - 22, p.y + p.h - 16, "#b67eff", t + idx + 2);
      if (p.w > 220) {
        this._drawMushroomCluster(ctx, p.x + p.w - 24, p.y + 20, "#ffbe55", t + idx + 4);
      }
      ctx.restore();

      // Platform mossy rim highlight
      ctx.strokeStyle = "rgba(94, 245, 182, 0.35)";
      ctx.lineWidth = 2;
      this._roundRect(ctx, p.x, p.y, p.w, p.h, 14);
      ctx.stroke();
    }
  }

  _drawMushroomCluster(ctx, x, y, color, t) {
    const glow = 0.65 + Math.sin(t * 3) * 0.25;
    ctx.save();
    ctx.translate(x, y);

    const halo = ctx.createRadialGradient(2, 0, 1, 2, 0, 14);
    halo.addColorStop(0, color);
    halo.addColorStop(1, "transparent");
    ctx.globalAlpha = 0.28 * glow;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(2, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "rgba(180, 220, 210, 0.48)";
    ctx.fillRect(-1.5, 0, 3, 7);
    ctx.fillRect(4.5, 2, 2.2, 5);

    ctx.globalAlpha = glow;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 6.2, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(5.5, 2, 4.2, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  _drawBridges(ctx, bridges, t) {
    for (const br of bridges) {
      const strength = br.solidStrength;
      const isLit = strength > 0.15;
      const isFading = isLit && !br.lit && br.graceTimer > 0;

      ctx.save();
      if (!isLit) {
        ctx.fillStyle = "rgba(74, 242, 208, 0.04)";
        this._roundRect(ctx, br.x, br.y, br.w, br.h, 8);
        ctx.fill();

        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(147, 175, 169, 0.34)";
        ctx.lineWidth = 1.5;
        this._roundRect(ctx, br.x, br.y, br.w, br.h, 8);
        ctx.stroke();
        ctx.setLineDash([]);

        // Faint latent stress lines
        ctx.strokeStyle = "rgba(147, 175, 169, 0.14)";
        ctx.lineWidth = 1;
        for (let i = 1; i <= 3; i++) {
          const frac = i / 4;
          ctx.beginPath();
          if (br.w >= br.h) {
            ctx.moveTo(br.x + 8, br.y + br.h * frac);
            ctx.lineTo(br.x + br.w - 8, br.y + br.h * frac);
          } else {
            ctx.moveTo(br.x + br.w * frac, br.y + 8);
            ctx.lineTo(br.x + br.w * frac, br.y + br.h - 8);
          }
          ctx.stroke();
        }

        ctx.fillStyle = "rgba(147, 175, 169, 0.5)";
        ctx.font = "600 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("STRESS BRIDGE (UNLIT)", br.x + br.w / 2, br.y + br.h / 2 + 4);
      } else {
        // Flicker gently during grace fade so player notices beam interruption
        const flicker = isFading ? 0.55 + Math.sin(t * 28) * 0.35 : 1;
        ctx.globalAlpha = Math.max(0.25, strength) * flicker;

        const deckGrad = ctx.createLinearGradient(br.x, br.y, br.x + br.w, br.y + br.h);
        deckGrad.addColorStop(0, "rgba(42, 210, 185, 0.38)");
        deckGrad.addColorStop(0.5, "rgba(182, 126, 255, 0.36)");
        deckGrad.addColorStop(1, "rgba(255, 190, 85, 0.34)");
        ctx.fillStyle = deckGrad;
        this._roundRect(ctx, br.x, br.y, br.w, br.h, 8);
        ctx.fill();

        // Photoelastic birefringence stress fringes
        ctx.save();
        this._roundRect(ctx, br.x + 2, br.y + 2, br.w - 4, br.h - 4, 6);
        ctx.clip();

        const fringeColors = ["#4af2d0", "#b67eff", "#ffbe55", "#5ef5b6"];
        const horizontal = br.w >= br.h;
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = fringeColors[i % fringeColors.length];
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          const steps = 18;
          for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            if (horizontal) {
              const px = br.x + u * br.w;
              const offset = ((i + 0.5) / 6) * br.h;
              const wave = Math.sin(u * Math.PI * 3 - t * 4 + i * 0.9) * 7 * strength;
              const py = br.y + offset + wave;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            } else {
              const py = br.y + u * br.h;
              const offset = ((i + 0.5) / 6) * br.w;
              const wave = Math.sin(u * Math.PI * 3 - t * 4 + i * 0.9) * 7 * strength;
              const px = br.x + offset + wave;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
          }
          ctx.stroke();
        }
        ctx.restore();

        // Glowing solid border
        ctx.strokeStyle = isFading ? "#ffbe55" : "#4af2d0";
        ctx.lineWidth = 2.4;
        this._roundRect(ctx, br.x, br.y, br.w, br.h, 8);
        ctx.stroke();

        // Highlight stress focal points where polarized beams intersect the bridge
        if (br.hitSpans && br.hitSpans.length > 0) {
          for (const sp of br.hitSpans) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(sp.hx1, sp.hy1, 3.5, 0, Math.PI * 2);
            ctx.arc(sp.hx2, sp.hy2, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }
  }

  _drawPillars(ctx, pillars) {
    for (const pil of pillars) {
      ctx.fillStyle = "rgba(2, 4, 10, 0.7)";
      this._roundRect(ctx, pil.x + 4, pil.y + 6, pil.w, pil.h, 8);
      ctx.fill();

      const grad = ctx.createLinearGradient(pil.x, pil.y, pil.x + pil.w, pil.y + pil.h);
      grad.addColorStop(0, "#354662");
      grad.addColorStop(1, "#1e2738");
      ctx.fillStyle = grad;
      this._roundRect(ctx, pil.x, pil.y, pil.w, pil.h, 8);
      ctx.fill();

      ctx.strokeStyle = "rgba(170, 195, 225, 0.35)";
      ctx.lineWidth = 2;
      this._roundRect(ctx, pil.x, pil.y, pil.w, pil.h, 8);
      ctx.stroke();

      ctx.strokeStyle = "rgba(182, 126, 255, 0.32)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pil.x + 8, pil.y + 8);
      ctx.lineTo(pil.x + pil.w * 0.55, pil.y + pil.h * 0.52);
      ctx.lineTo(pil.x + pil.w - 8, pil.y + pil.h - 8);
      ctx.stroke();
    }
  }

  _drawPortal(ctx, portal, t) {
    ctx.save();
    ctx.translate(portal.x, portal.y);

    if (portal.unlocked) {
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, portal.radius * 2.0);
      glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      glow.addColorStop(0.35, "rgba(74, 242, 208, 0.78)");
      glow.addColorStop(0.7, "rgba(182, 126, 255, 0.35)");
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, portal.radius * 2.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(t * 2.2);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, portal.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.rotate(-t * 4.4);
      ctx.strokeStyle = "#4af2d0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, portal.radius * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(15, 24, 42, 0.9)";
      ctx.beginPath();
      ctx.arc(0, 0, portal.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 190, 85, 0.5)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, portal.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(255, 190, 85, 0.75)";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("LOCKED", 0, 4);
    }

    ctx.restore();
  }

  _drawBumpers(ctx, bumpers) {
    for (const b of bumpers) {
      const seg = getBumperEndpoints(b);
      ctx.save();

      if (b.hitThisFrame) {
        ctx.shadowColor = "#4af2d0";
        ctx.shadowBlur = 16;
      }

      ctx.strokeStyle = "#263654";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.strokeStyle = b.hitThisFrame ? "#ffffff" : "#8be9ff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.fillStyle = "#ffbe55";
      ctx.beginPath();
      ctx.arc(seg.x1, seg.y1, 4, 0, Math.PI * 2);
      ctx.arc(seg.x2, seg.y2, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  _drawEmitters(ctx, emitters, t) {
    for (const em of emitters) {
      ctx.save();
      ctx.translate(em.x, em.y);
      ctx.rotate(em.angleDeg * DEG_TO_RAD);

      const pulse = 1 + Math.sin(t * 4) * 0.12;
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26 * pulse);
      glow.addColorStop(0, "#ffffff");
      glow.addColorStop(0.4, em.color);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#192842";
      ctx.strokeStyle = em.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -10);
      ctx.lineTo(14, 0);
      ctx.lineTo(-12, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  _drawFilters(ctx, filters, selectedIndex, hoveredIndex, t) {
    for (let i = 0; i < filters.length; i++) {
      const f = filters[i];
      const isSelected = i === selectedIndex;
      const isHovered = i === hoveredIndex;

      ctx.save();
      ctx.translate(f.x, f.y);

      // 16-notch 22.5-deg alignment compass ticks for hovered/selected filter
      if (isSelected || isHovered) {
        ctx.strokeStyle = isSelected ? "rgba(255, 190, 85, 0.42)" : "rgba(74, 242, 208, 0.32)";
        ctx.lineWidth = 1.2;
        for (let tick = 0; tick < 16; tick++) {
          const ang = (tick * 22.5) * DEG_TO_RAD;
          const rIn = f.radius + 4;
          const rOut = f.radius + (tick % 4 === 0 ? 11 : 7);
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
          ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
          ctx.stroke();
        }

        ctx.save();
        ctx.rotate(t * 1.2);
        ctx.strokeStyle = isSelected ? "#ffbe55" : "rgba(74, 242, 208, 0.72)";
        ctx.lineWidth = isSelected ? 2.2 : 1.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, f.radius + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = f.energized ? "rgba(74, 242, 208, 0.18)" : "rgba(13, 22, 38, 0.92)";
      ctx.beginPath();
      ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = f.energized ? "#4af2d0" : "#67849e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.rotate(f.visualAngleDeg * DEG_TO_RAD);

      ctx.strokeStyle = "rgba(232, 245, 242, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-f.radius + 5, 0);
      ctx.lineTo(f.radius - 5, 0);
      ctx.moveTo(0, -f.radius + 5);
      ctx.lineTo(0, f.radius - 5);
      ctx.stroke();

      this._drawFilterTip(ctx, f.radius, 0, f.beamColor || "#4af2d0", f.energized);

      if (f.isSplitter) {
        this._drawFilterTip(ctx, 0, f.radius, f.splitColor || "#b67eff", f.energized, Math.PI / 2);
      }

      ctx.restore();

      ctx.fillStyle = f.energized ? "#ffffff" : "#89a5bd";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isSelected ? "#ffbe55" : "rgba(232, 245, 242, 0.78)";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(f.isSplitter ? `#${i + 1} SPLIT` : `#${i + 1}`, 0, -f.radius - 14);

      ctx.restore();
    }
  }

  _drawFilterTip(ctx, x, y, color, energized, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = energized ? color : "#9cb4c9";
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-5, -6);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _drawLightBeams(ctx, optics, t) {
    if (!optics) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const seg of optics.segments) {
      ctx.strokeStyle = seg.color;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.globalAlpha = 0.68;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
      if (len > 20) {
        const count = Math.max(1, Math.floor(len / 95));
        for (let i = 0; i < count; i++) {
          const u = (t * 1.4 + i / count) % 1;
          const px = seg.x1 + (seg.x2 - seg.x1) * u;
          const py = seg.y1 + (seg.y2 - seg.y1) * u;
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(px, py, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    for (const sp of optics.sparks) {
      ctx.globalAlpha = 0.85;
      const r = sp.kind === "rebound" ? 11 : 9;
      const g = ctx.createRadialGradient(sp.x, sp.y, 1, sp.x, sp.y, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.45, sp.color);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawHazards(ctx, hazards, t) {
    for (const h of hazards) {
      if (h.mode === "moving") {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 92, 138, 0.28)";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(h.x1, h.y1);
        ctx.lineTo(h.x2, h.y2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(h.x, h.y);

      if (h.mode === "cycling") {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, h.radius + 7, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = h.isActive ? "#ff5c8a" : h.isWarning ? "#ffbe55" : "#8b6cc1";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, h.radius + 7, -Math.PI / 2, -Math.PI / 2 + h.cycleProgress * Math.PI * 2);
        ctx.stroke();
      }

      const drawR = h.radius * h.bloomScale;

      if (h.isActive) {
        const cloud = ctx.createRadialGradient(0, 0, 2, 0, 0, drawR * 1.45);
        cloud.addColorStop(0, "rgba(255, 190, 210, 0.92)");
        cloud.addColorStop(0.5, "rgba(255, 92, 138, 0.7)");
        cloud.addColorStop(1, "transparent");
        ctx.fillStyle = cloud;
        ctx.beginPath();
        ctx.arc(0, 0, drawR * 1.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff78a0";
        ctx.lineWidth = 2;
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + t * 1.8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * (drawR * 0.45), Math.sin(ang) * (drawR * 0.45));
          ctx.lineTo(Math.cos(ang) * (drawR * 1.05), Math.sin(ang) * (drawR * 1.05));
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = h.isWarning ? "rgba(255, 190, 85, 0.35)" : "rgba(139, 108, 193, 0.25)";
        ctx.beginPath();
        ctx.arc(0, 0, drawR * 1.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = h.isWarning ? "#ffbe55" : "#4b3869";
        ctx.strokeStyle = h.isWarning ? "#ffe0a3" : "#9b7bd4";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, drawR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (h.mode === "dormant") {
          ctx.fillStyle = "rgba(216, 200, 245, 0.78)";
          ctx.font = "700 9px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("DORMANT", 0, -drawR - 8);
        }
      }

      ctx.restore();
    }
  }

  _drawPlayer(ctx, player, t) {
    ctx.save();
    ctx.translate(player.x, player.y);

    if (player.invulnTimer > 0 && Math.floor(t * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    aura.addColorStop(0, "rgba(74, 242, 208, 0.45)");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    const bob = Math.sin(player.walkPhase) * 1.8;
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 10, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#19334d";
    ctx.strokeStyle = "#4af2d0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, bob, player.radius - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#5ef5b6";
    ctx.beginPath();
    ctx.arc(0, bob - 3, 8.5, Math.PI, 0);
    ctx.fill();

    const lx = Math.cos(player.facingAngle) * 10;
    const ly = Math.sin(player.facingAngle) * 10 + bob;
    ctx.fillStyle = "#ffbe55";
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawParticles(ctx, particles) {
    if (!particles.length) return;
    ctx.save();
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawFloatingTexts(ctx, floatingTexts) {
    if (!floatingTexts.length) return;
    ctx.save();
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    for (const ft of floatingTexts) {
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.3);
      ctx.fillStyle = "rgba(4, 8, 18, 0.8)";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
