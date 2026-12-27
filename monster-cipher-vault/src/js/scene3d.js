/*
 * 怪兽密码箱 —— CSS 3D 之外的 Three.js 增强（GDD 10.3，可选）
 * - 只替换主视觉区的宝箱与怪兽；插槽/键盘/历史仍为 DOM
 * - Three.js 优先从本地 vendor/three.min.js 加载（离线可用）；本地失败再回退 CDN；都不行则回退到 DOM 版本
 * - 像素比上限 1.5；简单插值动画；可拖动旋转主视觉
 */
(function (root) {
  'use strict';
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js';
  // 本地副本：与本文件同目录结构下的 ../vendor/three.min.js（相对 index.html 为 vendor/three.min.js）
  const LOCAL = (function () {
    try {
      const me = document.currentScript;
      if (me && me.src) return me.src.replace(/\/js\/scene3d\.js.*$/, '/vendor/three.min.js');
    } catch (e) { /* ignore */ }
    return 'vendor/three.min.js';
  })();
  const LOAD_TIMEOUT = 10000;

  let loading = null;

  function supported() {
    try {
      if (!root.WebGLRenderingContext) return false;
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch (e) {
      return false;
    }
  }

  function inject(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      let settled = false;
      const timer = setTimeout(() => done(new Error('timeout')), LOAD_TIMEOUT);
      function done(err) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        s.onload = s.onerror = null;
        if (err) reject(err);
        else if (root.THREE) resolve(root.THREE);
        else reject(new Error('THREE missing'));
      }
      s.onload = () => done(null);
      s.onerror = () => done(new Error('network'));
      document.head.appendChild(s);
    });
  }

  /** 懒加载 Three.js（全局 THREE），只加载一次；先本地，后 CDN */
  function load() {
    if (root.THREE) return Promise.resolve(root.THREE);
    if (loading) return loading;
    loading = inject(LOCAL)
      .catch(function () { return inject(CDN); })
      .catch(function (err) {
        loading = null;
        throw err;
      });
    return loading;
  }

  /* ---------------- 场景 ---------------- */
  function create(THREE, container, opts) {
    const o = opts || {};
    const INK = 0x431407;
    const COL = {
      wood: 0x92400e,
      woodLight: 0xb45309,
      metal: 0xfbbf24,
      cream: 0xfff7ed,
      panel: 0xfef3c7,
      gold: 0xffd166,
    };

    let disposed = false;
    let raf = 0;
    let paused = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 2.7, 8.4);
    camera.lookAt(0, 1.05, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.domElement.className = 'scene3d-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    // 工坊灯光：环境半球光 + 主方向光 + 暖色点光（开箱时点光变亮形成“金光”）
    const hemi = new THREE.HemisphereLight(0xfff7ed, 0xd97706, 0.6);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 0.55);
    sun.position.set(3, 6, 4);
    scene.add(sun);
    const bulb = new THREE.PointLight(0xfbbf24, 0.4, 14);
    bulb.position.set(0, 3.2, 2.5);
    scene.add(bulb);
    const glow = new THREE.PointLight(0xffd166, 0, 6);
    glow.position.set(1.1, 1.6, 0.2);
    scene.add(glow);

    // 地面：柔和的奶油色圆盘（接收阴影的视觉替代）
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.6, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 1 })
    );
    ground.position.y = -0.05;
    scene.add(ground);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const mat = (color, extra) =>
      new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.65, metalness: 0.05 }, extra || {}));
    const box = (w, h, d, material, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      m.position.set(x || 0, y || 0, z || 0);
      return m;
    };

    /* ---------- 宝箱 ---------- */
    const chest = new THREE.Group();
    chest.position.set(1.15, 0, 0);
    rootGroup.add(chest);

    const body = box(2.3, 1.25, 1.5, mat(COL.wood, { roughness: 0.75 }), 0, 0.625, 0);
    chest.add(body);
    // 木纹条纹
    for (let i = -1; i <= 1; i += 2) {
      chest.add(box(0.06, 1.2, 1.52, mat(0x7c2d12), i * 0.6, 0.625, 0));
    }
    // 金属带 + 锁
    const bandMat = mat(COL.metal, { metalness: 0.6, roughness: 0.35 });
    chest.add(box(0.3, 1.27, 1.54, bandMat, 0, 0.625, 0));
    const lock = box(0.36, 0.34, 0.14, bandMat, 0, 1.1, 0.8);
    chest.add(lock);
    // 眼睛（带表情）
    const eyeWhite = mat(COL.cream, { roughness: 0.3 });
    const eyeInk = mat(INK, { roughness: 0.4 });
    const eyes = [];
    for (let i = -1; i <= 1; i += 2) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), eyeWhite);
      e.position.set(i * 0.5, 0.78, 0.75);
      chest.add(e);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), eyeInk);
      p.position.set(i * 0.5, 0.78, 0.89);
      chest.add(p);
      eyes.push({ white: e, pupil: p, x: i * 0.5 });
    }
    // 箱内金色
    const inside = box(2.0, 0.1, 1.2, mat(COL.gold, { metalness: 0.7, roughness: 0.3, emissive: 0x6b4a00 }), 0, 1.22, 0);
    inside.visible = false;
    chest.add(inside);

    // 盖子：铰链在箱体后上沿
    const lid = new THREE.Group();
    lid.position.set(0, 1.25, -0.75);
    chest.add(lid);
    const lidMesh = box(2.34, 0.5, 1.54, mat(COL.woodLight, { roughness: 0.7 }), 0, 0.25, 0.77);
    lid.add(lidMesh);
    lid.add(box(0.32, 0.52, 1.56, bandMat, 0, 0.25, 0.77));
    lid.add(box(0.36, 0.3, 0.14, bandMat, 0, 0.05, 1.56));
    const lidTarget = { x: 0 };
    let lidAngle = 0;

    /* ---------- 怪兽（基础几何拼装） ---------- */
    const monster = new THREE.Group();
    monster.position.set(-1.75, 0, 0.3);
    monster.rotation.y = 0.35;
    rootGroup.add(monster);
    const mColor = (o.monsterColor && parseInt(o.monsterColor.replace('#', ''), 16)) || 0x3b82f6;
    const skinMat = mat(mColor, { roughness: 0.55 });
    const lightMat = mat(mColor, { roughness: 0.55 });
    lightMat.color.offsetHSL(0, -0.15, 0.22);
    const monsterId = o.monsterId || 'dino';

    const bodyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 24), skinMat);
    bodyMesh.position.y = 1.0;
    bodyMesh.scale.set(1, 1.12, 0.95);
    monster.add(bodyMesh);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 20), lightMat);
    belly.position.set(0, 0.78, 0.5);
    belly.scale.set(0.9, 1, 0.55);
    monster.add(belly);

    const mEyes = [];
    for (let i = -1; i <= 1; i += 2) {
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 16), eyeWhite);
      w.position.set(i * 0.34, 1.42, 0.72);
      monster.add(w);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), eyeInk);
      p.position.set(i * 0.34, 1.42, 0.94);
      monster.add(p);
      mEyes.push({ white: w, pupil: p });
    }
    // 嘴 / 舌头
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 20, Math.PI), eyeInk);
    mouth.position.set(0, 1.08, 0.86);
    mouth.rotation.set(Math.PI, 0, 0);
    monster.add(mouth);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.08), mat(0xfb7185, { roughness: 0.4 }));
    tongue.position.set(0, 0.86, 0.9);
    tongue.visible = false;
    monster.add(tongue);

    // 各怪兽的特征件
    if (monsterId === 'dino') {
      const spikeMat = mat(0x22c55e);
      for (let i = 0; i < 3; i++) {
        const s = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 10), spikeMat);
        s.position.set(0, 1.85 - i * 0.28, -0.45 - i * 0.12);
        s.rotation.x = -0.6;
        monster.add(s);
      }
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.2, 10), skinMat);
      tail.position.set(0.2, 0.45, -0.9);
      tail.rotation.set(1.3, 0, -0.5);
      monster.add(tail);
    } else if (monsterId === 'owl') {
      const hatMat = mat(0x78350f);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 24), mat(0x92400e));
      brim.position.set(0, 1.86, 0);
      monster.add(brim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.5, 24), hatMat);
      crown.position.set(0, 2.14, 0);
      monster.add(crown);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 24), mat(COL.metal, { metalness: 0.5 }));
      band.position.set(0, 1.96, 0);
      monster.add(band);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 10), mat(COL.metal));
      beak.position.set(0, 1.18, 0.95);
      beak.rotation.x = Math.PI / 2;
      monster.add(beak);
      mouth.visible = false;
      for (let i = -1; i <= 1; i += 2) {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), mat(0x92400e));
        wing.position.set(i * 0.9, 0.95, 0);
        wing.scale.set(0.45, 1.0, 0.8);
        monster.add(wing);
      }
    } else if (monsterId === 'bat') {
      // 倒挂：整体绕 Z 翻转，脚抓在上方横杆
      monster.rotation.z = Math.PI;
      monster.position.y = 2.9;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 12), mat(0x92400e));
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 2.95, 0.1);
      rootGroup.add(bar);
      const wingMat = mat(0x5b21b6);
      for (let i = -1; i <= 1; i += 2) {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.6, 4), wingMat);
        wing.position.set(i * 1.1, 1.0, 0);
        wing.rotation.set(0, 0, i * -1.2);
        wing.scale.set(1, 1, 0.22);
        monster.add(wing);
      }
      for (let i = -1; i <= 1; i += 2) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 10), skinMat);
        ear.position.set(i * 0.4, 1.9, 0.1);
        monster.add(ear);
      }
    } else if (monsterId === 'octopus') {
      const hatMat = mat(0x431407);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.09, 24), mat(0x92400e));
      brim.position.set(0, 1.84, 0);
      monster.add(brim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.52, 24), hatMat);
      crown.position.set(0, 2.12, 0);
      monster.add(crown);
      const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.1, 24), mat(COL.metal, { metalness: 0.5 }));
      trim.position.set(0, 1.93, 0);
      monster.add(trim);
      mouth.visible = false;
      // 独眼：中间一只大眼
      mEyes.forEach((e) => {
        e.white.visible = false;
        e.pupil.visible = false;
      });
      const bigEye = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), eyeWhite);
      bigEye.position.set(0, 1.38, 0.74);
      monster.add(bigEye);
      const bigPupil = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), eyeInk);
      bigPupil.position.set(0, 1.38, 1.08);
      monster.add(bigPupil);
      // 触手
      const tentacles = [];
      for (let i = 0; i < 6; i++) {
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.1, 10), skinMat);
        const a = (i / 6) * Math.PI - Math.PI / 2;
        t.position.set(Math.sin(a) * 0.7, 0.35, Math.cos(a) * 0.6 + 0.1);
        t.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5);
        monster.add(t);
        tentacles.push({ mesh: t, phase: i });
      }
      monster.userData.tentacles = tentacles;
    }

    /* ---------- 撒花粒子 ---------- */
    const particles = [];
    const particleGeo = new THREE.BoxGeometry(0.12, 0.12, 0.03);
    const particleMats = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xa855f7, 0xec4899].map(
      (c) => new THREE.MeshBasicMaterial({ color: c })
    );

    function burst(n) {
      for (let i = 0; i < n; i++) {
        const p = new THREE.Mesh(particleGeo, particleMats[i % particleMats.length]);
        p.position.set(1.15 + (Math.random() - 0.5) * 1.6, 1.8, (Math.random() - 0.5) * 1.2);
        p.userData.v = new THREE.Vector3((Math.random() - 0.5) * 2.4, 2.5 + Math.random() * 2.5, (Math.random() - 0.5) * 2.4);
        p.userData.life = 0;
        p.userData.spin = (Math.random() - 0.5) * 12;
        scene.add(p);
        particles.push(p);
      }
    }

    /* ---------- 交互：拖动旋转主视觉 ---------- */
    let dragging = false;
    let lastX = 0;
    let targetRotY = 0;
    let targetRotX = 0;
    const el = renderer.domElement;
    el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      targetRotY = Math.max(-0.9, Math.min(0.9, targetRotY + (e.clientX - lastX) * 0.01));
      lastX = e.clientX;
    });
    const stopDrag = () => (dragging = false);
    el.addEventListener('pointerup', stopDrag);
    el.addEventListener('pointercancel', stopDrag);
    el.addEventListener('pointerleave', stopDrag);

    /* ---------- 尺寸 ---------- */
    function resize() {
      const w = container.clientWidth || 320;
      const hgt = container.clientHeight || 232;
      camera.aspect = w / hgt;
      camera.updateProjectionMatrix();
      renderer.setSize(w, hgt, false);
    }
    resize();
    const ro = root.ResizeObserver ? new root.ResizeObserver(resize) : null;
    if (ro) ro.observe(container);
    else root.addEventListener('resize', resize);

    /* ---------- 动画状态 ---------- */
    const clock = new THREE.Clock();
    let mood = 'idle';
    let moodUntil = 0;
    let shakeUntil = 0;
    let shakeStart = 0;
    let winBurst = false;

    function setMood(name, ms) {
      mood = name || 'idle';
      moodUntil = clock.elapsedTime + (ms || 2400) / 1000;
    }

    function animate() {
      if (disposed) return;
      raf = root.requestAnimationFrame(animate);
      if (paused) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // 盖子角度插值
      lidAngle += (lidTarget.x - lidAngle) * Math.min(1, dt * 7);
      lid.rotation.x = lidAngle;
      inside.visible = lidAngle < -0.05;
      glow.intensity += ((lidTarget.x < -0.3 ? 2.2 : 0) - glow.intensity) * Math.min(1, dt * 5);

      // 怪兽待机：呼吸 + 眨眼 + 各自小动作
      const isBat = monsterId === 'bat';
      const baseY = isBat ? 2.9 : 0;
      const bob = Math.sin(t * 2.2) * 0.05;
      let y = baseY + (isBat ? -bob : bob);
      let rotZ = isBat ? Math.PI : 0;
      let rotY = 0.35;
      let tx = monster.position.x;
      if (mood === 'happy' && t < moodUntil) {
        y += Math.abs(Math.sin(t * 9)) * 0.35;
        rotY = Math.sin(t * 9) * 0.25;
      } else if (mood === 'sad' && t < moodUntil) {
        rotZ += Math.sin(t * 6) * 0.12;
      } else if (mood === 'silly' && t < moodUntil) {
        tx = -0.6; // 探头到箱子边
        y += 0.3;
        tongue.visible = Math.sin(t * 7) > -0.2;
      } else if (mood === 'think' && t < moodUntil) {
        rotY = Math.sin(t * 3) * 0.18;
      } else {
        tongue.visible = false;
      }
      monster.position.y += (y - monster.position.y) * Math.min(1, dt * 8);
      monster.position.x += (tx - monster.position.x) * Math.min(1, dt * 4);
      monster.rotation.z = rotZ;
      monster.rotation.y = rotY;
      const blink = t % 3 < 2.85 ? 1 : 0.1;
      mEyes.forEach((e) => e.white.scale.set(1, blink, 1));
      if (monster.userData.tentacles) {
        monster.userData.tentacles.forEach((tc) => {
          tc.mesh.rotation.z = Math.sin(t * 3 + tc.phase) * 0.25 - Math.sin((tc.phase / 6) * Math.PI - Math.PI / 2) * 0.5;
        });
      }

      // 箱子晃动
      if (t < shakeUntil) {
        const k = 1 - (shakeUntil - t) / Math.max(0.001, shakeUntil - shakeStart);
        chest.position.x = 1.15 + Math.sin(t * 40) * 0.1 * (1 - k * 0.5);
      } else {
        chest.position.x = 1.15;
      }

      // 拖动旋转回弹
      if (!dragging) {
        targetRotY *= 1 - Math.min(1, dt * 2);
        targetRotX *= 1 - Math.min(1, dt * 2);
      }
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * Math.min(1, dt * 6);

      // 粒子
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.userData.life += dt;
        p.userData.v.y -= 4 * dt;
        p.position.addScaledVector(p.userData.v, dt);
        p.rotation.x += p.userData.spin * dt;
        p.rotation.y += p.userData.spin * dt;
        if (p.userData.life > 2.6 || p.position.y < -0.5) {
          scene.remove(p);
          particles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    }
    animate();

    /* ---------- 对外接口 ---------- */
    const api = {
      open() {
        lidTarget.x = -Math.PI / 3; // 60°
        setMood('happy', 3000);
        if (!winBurst) {
          winBurst = true;
          burst(20);
        }
        after(600, () => burst(12));
      },
      half() {
        lidTarget.x = -0.6;
        setMood('silly', 2600);
      },
      shake() {
        shakeStart = clock.elapsedTime;
        shakeUntil = shakeStart + 0.7;
        setMood('sad', 2400);
      },
      setMood,
      reset() {
        lidTarget.x = 0;
        winBurst = false;
        glow.intensity = 0;
        mood = 'idle';
      },
      pause(v) {
        paused = !!v;
        if (!paused) clock.getDelta();
      },
      dispose() {
        disposed = true;
        root.cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        else root.removeEventListener('resize', resize);
        scene.traverse(function (obj) {
          if (obj.geometry) obj.geometry.dispose && obj.geometry.dispose();
          if (obj.material) {
            const ms = Array.isArray(obj.material) ? obj.material : [obj.material];
            ms.forEach((m) => m.dispose && m.dispose());
          }
        });
        renderer.dispose && renderer.dispose();
        if (el.parentNode) el.parentNode.removeChild(el);
      },
    };

    function after(ms, fn) {
      root.setTimeout(fn, ms);
    }

    // 首帧探针：有些环境能创建上下文但什么都画不出来（驱动残缺/无头模式），此时回退 DOM 版本
    try {
      renderer.render(scene, camera);
      const gl = renderer.getContext && renderer.getContext();
      if (gl && gl.readPixels) {
        const px = new Uint8Array(4);
        // 画面底部中央一定是地面圆盘（不透明），若该像素全透明说明渲染无效
        gl.readPixels(Math.floor((container.clientWidth || 320) / 2), Math.floor((container.clientHeight || 232) * 0.08), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        if (px[3] === 0 && px[0] === 0 && px[1] === 0 && px[2] === 0) {
          throw new Error('WebGL 渲染不可用');
        }
      }
    } catch (e) {
      api.dispose();
      throw e;
    }

    return api;
  }
  root.MCV = root.MCV || {};
  root.MCV.scene3d = { supported, load, create, LOCAL, CDN };
})(window);
