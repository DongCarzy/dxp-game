// 关卡会话:一次关卡尝试的全部状态(撤销/重做、拖拽、旋转、提示、卡关检测、结算)
import { Scene, invKey } from './scene.js';
import { Particles } from './render/particles.js';
import { COLOR_RGB } from './core/color.js';
import { loadLevelStats, saveLevelStats, saveProfile } from './storage.js';

const MAX_UNDO = 20;
export const STUCK_SECONDS = 90;

export function normalizeAngle(a) {
  a %= 360;
  if (a < 0) a += 360;
  return a;
}

export class PlaySession {
  constructor(level, app) {
    this.level = level;
    this.app = app;
    this.scene = new Scene(level);
    this.time = 0;
    this.undo = [];
    this.redo = [];
    this.selected = null;
    this.drag = null;
    this.ringDrag = null;
    this.hover = null;
    this.hintsUsed = 0;
    this.highlightInventoryUntil = 0;
    this.highlightKey = null;
    this.ghost = null;
    this.demo = null;
    this.invalid = null;
    this.complete = false;
    this.completeTime = 0;
    this.stars = 0;
    this.saved = false;
    this.stuck = false;
    this.lastChange = 0;
    this.lastCharge = 0;
    this.lastSig = '';
    this.seenColors = new Set();
    this.particles = new Particles();
    this.dustAcc = 0;
    this.sparkAcc = 0;
    this.prevCharges = this.scene.targets.map(() => 0);
    this.starSoundIdx = 0;
    this.inventoryRects = [];
    this.trail = []; // 光束颜色历史(用于新颜色判定)
    this.sandbox = this.scene.sandbox;
    this.celebrated = false;
    this.touch = false; // 触屏:拖拽时元件抬高到手指上方
  }

  /** 触屏下元件实际显示位置(手指上方 70px),鼠标下与指针重合 */
  partPos(x, y) {
    return this.touch ? { x, y: y - 70 } : { x, y };
  }

  // ---------- 撤销/重做 ----------
  commit(prevSnap) {
    const cur = JSON.stringify(this.scene.snapshot());
    if (cur === JSON.stringify(prevSnap)) return;
    this.undo.push(prevSnap);
    if (this.undo.length > MAX_UNDO) this.undo.shift();
    this.redo = [];
    if (this.sandbox) this.app.onSandboxChange?.();
  }
  undoAction() {
    if (!this.undo.length) return;
    this.redo.push(this.scene.snapshot());
    this.scene.restore(this.undo.pop());
    this.selected = null;
    this.app.audio.click();
    if (this.sandbox) this.app.onSandboxChange?.();
  }
  redoAction() {
    if (!this.redo.length) return;
    this.undo.push(this.scene.snapshot());
    this.scene.restore(this.redo.pop());
    this.selected = null;
    this.app.audio.click();
    if (this.sandbox) this.app.onSandboxChange?.();
  }

  // ---------- 旋转 ----------
  rotateSelected(deltaDeg) {
    const p = this.selected;
    if (!p) return;
    if (p.type === 'splitter') {
      this.app.showToast('分光棱镜的方向是固定的哦');
      return;
    }
    if (p.type === 'target') {
      this.app.showToast('花朵不需要转动');
      return;
    }
    if (p.type === 'wall') {
      this.app.showToast('石墙不需要转动');
      return;
    }
    const prev = this.scene.snapshot();
    p.angle = normalizeAngle(p.angle + deltaDeg);
    p.rotAnim = 0.3;
    this.scene.updateWorld();
    this.app.audio.rotate();
    this.commit(prev);
  }

  removeSelected() {
    const p = this.selected;
    if (!p) return;
    const prev = this.scene.snapshot();
    this.scene.removePart(p);
    this.selected = null;
    this.app.audio.pick();
    this.commit(prev);
  }

  // ---------- 指针交互 ----------
  pointerDown(x, y, opts = {}) {
    if (this.complete || this.demo) return false;
    this.touch = opts.touch === true;
    const scene = this.scene;
    if (this.selected) {
      const p = this.selected;
      const dist = Math.hypot(x - p.cx, y - p.cy);
      const R0 = scene.cell * 0.62;
      const R1 = scene.cell * 1.3;
      if (dist >= R0 - 4 && dist <= R1 + 12) {
        if (p.type !== 'splitter') {
          this.ringDrag = { startAngle: Math.atan2(y - p.cy, x - p.cx), startPartAngle: p.angle, prev: scene.snapshot() };
          this.app.audio.unlock();
        }
        return true;
      }
      const cell = scene.cellAt(x, y);
      if (cell && scene.partAt(cell.x, cell.y) === p) return true; // 圆环出现时,点元件本身不拖拽
      this.selected = null; // 点击圆环外空白处关闭圆环
    }
    // 背包
    const inv = this.inventoryRects.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (inv && inv.left > 0) {
      const pp = this.partPos(x, y);
      const g = scene.worldToGrid(pp.x, pp.y);
      const part = scene.addPart(inv.type, g.x, g.y, 0, inv.color || 0);
      part.floating = true;
      this.drag = { part, from: 'inventory', prev: scene.snapshot(), startX: x, startY: y, moved: true }; // 触屏:元件已在手指上方
      this.app.audio.pick();
      return true;
    }
    // 网格上的元件:按下,等待判断是点击还是拖拽
    const cell = scene.cellAt(x, y);
    if (cell) {
      const p = scene.partAt(cell.x, cell.y);
      if (p) {
        this.drag = { part: p, from: 'grid', origin: { x: p.x, y: p.y }, prev: scene.snapshot(), startX: x, startY: y, moved: false };
        return true;
      }
    }
    return false;
  }

  pointerMove(x, y) {
    const scene = this.scene;
    if (this.ringDrag && this.selected) {
      const p = this.selected;
      const step = this.app.settings.step;
      const a = Math.atan2(y - p.cy, x - p.cx);
      let delta = ((a - this.ringDrag.startAngle) * 180) / Math.PI;
      delta = Math.round(delta / step) * step;
      const na = normalizeAngle(this.ringDrag.startPartAngle + delta);
      if (na !== p.angle) {
        p.angle = na;
        p.rotAnim = 0.3;
        scene.updateWorld();
        this.app.audio.rotate();
      }
      return;
    }
    const d = this.drag;
    if (!d) return;
    if (!d.moved) {
      if (Math.hypot(x - d.startX, y - d.startY) < 8) return;
      d.moved = true;
      d.part.floating = true;
      this.selected = null;
      this.app.audio.pick();
    }
    const pp = this.partPos(x, y);
    const g = scene.worldToGrid(pp.x, pp.y);
    d.part.x = g.x;
    d.part.y = g.y;
    scene.updateWorld();
    const cx = Math.round(g.x);
    const cy = Math.round(g.y);
    this.hover = {
      inside: scene.isInsideGridFloat(g.x, g.y),
      x: cx,
      y: cy,
      valid: scene.inGrid(cx, cy) && scene.canPlace(cx, cy, d.part),
    };
  }

  pointerUp(x, y) {
    const scene = this.scene;
    if (this.ringDrag) {
      const prev = this.ringDrag.prev;
      this.ringDrag = null;
      this.commit(prev);
      return;
    }
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    this.hover = null;
    const part = d.part;

    if (!d.moved) {
      if (d.from === 'inventory') {
        // 点了一下背包但没有拖动:放回背包
        scene.removePart(part);
        return;
      }
      // 点击网格上的元件:打开/关闭旋转圆环
      this.selected = this.selected === part ? null : part;
      this.app.audio.click();
      return;
    }
    part.floating = false;
    // 放回背包区域
    const py = 720 - 140 - 10;
    const overInventory = y >= py && x >= scene.originX && x <= scene.originX + scene.cols * scene.cell;
    if (overInventory) {
      scene.removePart(part);
      this.app.audio.pick();
      this.commit(d.prev);
      return;
    }
    // 落点按元件显示位置(触屏在手指上方);"放回背包"按手指位置判断
    const pp = this.partPos(x, y);
    const g = scene.worldToGrid(pp.x, pp.y);
    const cx = Math.round(g.x);
    const cy = Math.round(g.y);
    if (scene.inGrid(cx, cy) && scene.canPlace(cx, cy, part)) {
      part.x = cx;
      part.y = cy;
      part.landAnim = 0.2;
      scene.updateWorld();
      this.app.audio.place();
      this.commit(d.prev);
      if (this.ghost && this.ghost.x === cx && this.ghost.y === cy) this.ghost = null;
    } else {
      // 无效放置:红色描边 + 抖动 + 弹回
      if (scene.inGrid(cx, cy)) this.invalid = { x: cx, y: cy, until: this.time + 0.4 };
      this.app.audio.invalid();
      if (d.from === 'grid') {
        part.x = d.origin.x;
        part.y = d.origin.y;
        part.shake = 0.2;
      } else {
        scene.removePart(part);
      }
      scene.updateWorld();
    }
  }

  // ---------- 提示 ----------
  /** 解法中尚未被玩家放在对应格子的第一件元件 */
  firstMissingSolution() {
    for (const s of this.level.solution) {
      const placed = this.scene.parts.some((p) => p.type === s.type && (p.color || 0) === (s.color || 0) && p.x === s.x && p.y === s.y);
      if (!placed) return s;
    }
    return null;
  }

  useHint(n) {
    if (this.demo || this.sandbox) return;
    this.hintsUsed = Math.max(this.hintsUsed, n);
    this.app.audio.hint();
    const app = this.app;
    if (n === 1) {
      const s = this.firstMissingSolution();
      const key = invKey(s ? s.type : this.level.inventory[0].type, s ? s.color : this.level.inventory[0].color);
      this.highlightKey = key;
      this.highlightInventoryUntil = this.time + 3;
      app.showToast('看看背包里闪动的元件');
    } else if (n === 2) {
      const s = this.firstMissingSolution();
      if (s) {
        let gx = s.x + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.5 ? 0 : 1);
        let gy = s.y + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.5 ? 0 : 1);
        const sc = this.scene;
        if (!sc.inGrid(gx, gy) || sc.fixedAt(gx, gy) || sc.partAt(gx, gy)) {
          gx = s.x;
          gy = s.y;
        }
        this.ghost = { type: s.type, color: s.color || 0, x: gx, y: gy, until: this.time + 10 };
        app.showToast('虚线轮廓的位置附近试试看');
      }
    } else if (n === 3) {
      this.demo = { until: this.time + 3, saved: this.scene.snapshot() };
      this.scene.restore(this.level.solution);
      this.scene.parts.forEach((p) => (p.ghost = true));
      this.ghost = null;
      this.selected = null;
      app.showToast('看,光是这样走的');
    }
    app.closeHintPanel();
  }

  previewStars() {
    if (this.sandbox) return 0;
    let s = 1;
    if (this.hintsUsed === 0) {
      s = 2;
      if (this.scene.parts.length <= this.level.starParts) s = 3;
    }
    return s;
  }

  // ---------- 每帧 ----------
  update(dt) {
    this.time += dt;
    const scene = this.scene;
    const app = this.app;

    if (this.demo && this.time >= this.demo.until) {
      scene.restore(this.demo.saved);
      this.demo = null;
    }
    const prevBloom = scene.targets.map((t) => t.blooming);
    scene.update(dt);
    const tr = scene.traceResult;

    // 新颜色时刻(Aha 反馈)
    for (const t of scene.targets) {
      const c = t.receivedColor;
      if (c && (this.level.newColorMoment || []).includes(c) && !this.seenColors.has(c)) {
        this.seenColors.add(c);
        app.showToast(`哇!出现了${({ 3: '黄', 5: '紫', 6: '青', 7: '白' })[c] || '新的'}色的光!`, 2.5);
        app.audio.newColor();
        this.particles.colorPop(t.cx, t.cy, COLOR_RGB[c]);
      }
    }

    // 花朵:绽放事件、蓄力光尘、射入光晕
    scene.targets.forEach((t, i) => {
      if (t.blooming && !prevBloom[i]) {
        this.particles.bloomBurst(t.cx, t.cy, COLOR_RGB[t.requiredColor]);
        app.audio.bloom();
        for (const o of scene.targets) {
          if (o !== t && !o.blooming) {
            const dx = t.cx - o.cx;
            const dy = t.cy - o.cy;
            const l = Math.hypot(dx, dy) || 1;
            o.nod = 1;
            o.nodDx = dx / l;
            o.nodDy = dy / l;
          }
        }
      }
      if (!t.blooming && t.charge > 0) {
        this.dustAcc += dt;
        while (this.dustAcc > 0.07) {
          this.dustAcc -= 0.07;
          this.particles.chargeDust(t.cx, t.cy, COLOR_RGB[t.requiredColor]);
        }
      }
      if (t.hitColors.length && Math.random() < dt * 8) {
        this.particles.hitMote(t.cx, t.cy, COLOR_RGB[t.hitColors[0]]);
      }
    });

    // 滤色玻璃吸收颜色的火花
    for (const j of tr.joints) {
      if (j.kind === 'filter' && j.absorbed) {
        this.sparkAcc += dt;
        if (this.sparkAcc > 0.08) {
          this.sparkAcc = 0;
          this.particles.filterSpark(j.x, j.y, COLOR_RGB[j.absorbed]);
        }
      }
    }

    // 拖拽中的元件衰减动画
    for (const p of scene.parts) {
      if (p.shake > 0) p.shake -= dt;
    }

    // 卡关检测:90 秒内无蓄力增长且光路无变化
    const sig = scene.lightSignature();
    if (sig !== this.lastSig) {
      this.lastSig = sig;
      this.lastChange = this.time;
    }
    if (scene.targets.some((t, i) => t.charge > this.prevCharges[i])) this.lastCharge = this.time;
    this.prevCharges = scene.targets.map((t) => t.charge);
    this.stuck = !this.sandbox && !this.complete && this.time - Math.max(this.lastChange, this.lastCharge) > STUCK_SECONDS;

    // 光束嗡鸣
    let mask = 0;
    for (const s of tr.segments) mask |= s.color;
    const maxCharge = scene.targets.reduce((m, t) => (t.blooming ? m : Math.max(m, t.charge)), 0);
    app.audio.setHum(mask, maxCharge);

    // 沙盒:全部花朵开放只庆祝一次,不弹结算
    if (this.sandbox) {
      if (!this.celebrated && scene.targets.length && scene.isComplete() && scene.allBloomingTime >= 1.0) {
        this.celebrated = true;
        app.showToast('全部花朵都开放了!试试分享给朋友吧', 3);
        app.audio.complete();
        this.particles.rise(1280, 720);
      }
      if (!scene.isComplete()) this.celebrated = false;
      this.particles.update(dt);
      return;
    }
    // 通关
    if (!this.complete && scene.isComplete() && scene.allBloomingTime >= 1.0) {
      this.complete = true;
      this.completeTime = 0;
      this.selected = null;
      this.stars = this.previewStars();
      this.saveResult();
      app.audio.complete();
      this.particles.rise(1280, 720);
    }
    if (this.complete) {
      this.completeTime += dt;
      const idx = Math.floor((this.completeTime - 0.5) / 0.25);
      if (idx >= 0 && idx < this.stars && idx >= this.starSoundIdx) {
        this.starSoundIdx = idx + 1;
        app.audio.star(idx);
      }
    }
    this.particles.update(dt);
  }

  saveResult() {
    const id = this.level.levelId;
    const st = loadLevelStats(id);
    st.stars = Math.max(st.stars || 0, this.stars);
    st.bestParts = st.bestParts == null ? this.scene.parts.length : Math.min(st.bestParts, this.scene.parts.length);
    st.hintsUsed = st.completed ? Math.min(st.hintsUsed || 0, this.hintsUsed) : this.hintsUsed;
    st.completed = true;
    saveLevelStats(id, st);
    this.app.levelStats[id] = st;
    const profile = this.app.profile;
    profile.totalStars = this.app.levels.reduce((a, l) => a + (this.app.levelStats[l.levelId]?.stars || 0), 0);
    saveProfile(profile);
  }
}
