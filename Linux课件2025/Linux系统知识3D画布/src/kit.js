// Linux 系统编程 3D 机制演示 · 场景工具箱
// 提供：画布文字面板（可高亮某一行）、3D 盒子、3D 曲线箭头、流动数据包、
//       HTML 叠加标签、时间线定时器、相机飞行。
import * as THREE from 'three';

const FONT = '"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Segoe UI",sans-serif';
const MONO = '"Cascadia Mono","Consolas","JetBrains Mono",monospace';

const PANEL_W = 520;   // 面板逻辑像素宽
const PANEL_PAD = 22;
const TITLE_H = 44;
const ROW_H = 36;

function hexA(hex, a) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

const sphereGeo = new THREE.SphereGeometry(1, 14, 10);

function makeGlowTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class Stage {
  constructor({ scene, camera, flyToPose, snapPose, tagsRoot }) {
    this.threeScene = scene;
    this.camera = camera;
    this.flyToPose = flyToPose;
    this.snapPose = snapPose;
    this.group = new THREE.Group();
    scene.add(this.group);
    this.transient = new THREE.Group();
    this.group.add(this.transient);

    this.updaters = [];
    this.transUpdaters = [];
    this.timers = [];
    this.now = 0;

    this.tagsRoot = tagsRoot;
    this.tagsLayer = document.createElement('div');
    this.tagsLayer.className = 'tags-layer';
    tagsRoot.appendChild(this.tagsLayer);
    this.tags = [];

    this.glowTex = makeGlowTexture();
  }

  // 注册每帧更新（持续到场景销毁）
  onUpdate(fn) { this.updaters.push(fn); }

  // 延时执行（步骤切换时自动清除）
  after(sec, fn) { this.timers.push({ at: performance.now() + sec * 1000, fn }); }

  // 延后 N 秒启动数据包等
  later(sec, fn) { this.after(sec, fn); }

  update(dt) {
    this.now += dt;
    for (const fn of this.updaters) fn(dt, this.now);
    for (const fn of this.transUpdaters) fn(dt, this.now);
    if (this.timers.length) {
      const tnow = performance.now();
      const due = this.timers.filter((t) => t.at <= tnow);
      if (due.length) {
        this.timers = this.timers.filter((t) => t.at > tnow);
        for (const t of due) t.fn();
      }
    }
  }

  updateTags(W, H) {
    const v = new THREE.Vector3();
    for (const t of this.tags) {
      if (t.pos.isObject3D) t.pos.getWorldPosition(v); else v.copy(t.pos);
      v.add(t.offset);
      v.project(this.camera);
      if (v.z > 1 || v.z < -1) { t.el.style.display = 'none'; continue; }
      const x = (v.x * 0.5 + 0.5) * W;
      const y = (-v.y * 0.5 + 0.5) * H;
      t.el.style.display = '';
      t.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }

  // ---------------- 3D 基础对象 ----------------

  // 3D 盒子（半透明填充 + 边线），返回带 setActive/setVisible 的控制器
  box({ pos, size, color = '#6ea8ff', opacity = 0.14, edge = 0.75, rot = null }) {
    const [w, h, d] = size;
    const geo = new THREE.BoxGeometry(w, h, d || 0.8);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    const egeo = new THREE.EdgesGeometry(geo);
    const emat = new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: edge, depthWrite: false });
    const lines = new THREE.LineSegments(egeo, emat);
    mesh.add(lines);
    this.group.add(mesh);
    const ctrl = {
      mesh, mat, emat, baseOpacity: opacity, baseEdge: edge,
      setActive(on) {
        mat.opacity = on ? Math.min(0.5, opacity + 0.26) : opacity;
        emat.opacity = on ? 1 : edge;
      },
      setVisible(v) { mesh.visible = v; },
      moveTo(x, y, z) { mesh.position.set(x, y, z); },
    };
    return ctrl;
  }

  /**
   * 文字面板：CanvasTexture 贴在平面上，正面朝向 +Z。
   * opts: { pos:[x,y,z], width: 世界单位宽, title, lines:[{id,name,desc,code,color} | string], color, opacity }
   * 返回控制器：{ group, setHighlight(id), anchor(i, side), width, height, visible }
   */
  panel(opts) {
    const color = opts.color || '#8fb8ff';
    const title = opts.title || '';
    const lines = (opts.lines || []).map((l) => (typeof l === 'string' ? { name: l } : l));
    const W = PANEL_W;
    const H = PANEL_PAD * 2 + (title ? TITLE_H : 0) + lines.length * ROW_H;
    const DPR = 2;
    const canvas = document.createElement('canvas');
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;

    let hl = null;
    const draw = (highlight) => {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // 背板
      ctx.fillStyle = opts.bg || 'rgba(8,13,24,0.94)';
      roundRect(ctx, 2, 2, W - 4, H - 4, 18);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = hexA(color, 0.55);
      ctx.stroke();
      let y = PANEL_PAD;
      if (title) {
        ctx.font = `700 26px ${FONT}`;
        ctx.fillStyle = '#f3f8ff';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillText(title, PANEL_PAD, y + 16);
        y += TITLE_H;
      }
      const any = highlight != null;
      for (const ln of lines) {
        const on = any && ln.id != null && ln.id === highlight;
        const cy = y + ROW_H / 2;
        if (on) {
          roundRect(ctx, PANEL_PAD - 10, y + 3, W - 2 * PANEL_PAD + 20, ROW_H - 6, 9);
          ctx.fillStyle = hexA(color, 0.24);
          ctx.fill();
          ctx.fillStyle = color;
          roundRect(ctx, PANEL_PAD - 10, y + 7, 5, ROW_H - 14, 2.5);
          ctx.fill();
        }
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.font = ln.code ? `600 23px ${MONO}` : `600 23px ${FONT}`;
        ctx.fillStyle = on ? '#ffffff' : any ? 'rgba(190,208,236,0.58)' : (ln.color || '#dce8fb');
        ctx.fillText(ln.name, PANEL_PAD, cy);
        if (ln.desc) {
          ctx.textAlign = 'right';
          ctx.font = `500 21px ${FONT}`;
          ctx.fillStyle = on ? 'rgba(255,255,255,0.95)' : any ? 'rgba(160,180,212,0.55)' : '#93a7c8';
          ctx.fillText(ln.desc, W - PANEL_PAD, cy);
        }
        y += ROW_H;
      }
      tex.needsUpdate = true;
    };
    draw(null);

    const worldW = opts.width || 6;
    const worldH = worldW * H / W;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldH), mat);
    const g = new THREE.Group();
    g.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
    g.add(mesh);

    // 立体背板 + 边线
    const backGeo = new THREE.BoxGeometry(worldW + 0.1, worldH + 0.1, 0.14);
    const back = new THREE.Mesh(backGeo, new THREE.MeshBasicMaterial({ color: 0x0a1322, transparent: true, opacity: 0.72, depthWrite: false }));
    back.position.z = -0.1;
    g.add(back);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(backGeo),
      new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.35, depthWrite: false })
    );
    edges.position.z = -0.1;
    g.add(edges);

    this.group.add(g);

    const worldPerPx = worldH / H;
    const ctrl = {
      group: g, mesh, mat, tex, width: worldW, height: worldH, lines,
      setHighlight(id) {
        if (hl === id) return;
        hl = id;
        draw(id);
      },
      setVisible(v) { g.visible = v; },
      // 第 i 行行中心的 world 坐标（side: 'left' | 'right' | 'center'）
      anchor(i, side = 'right') {
        const px = PANEL_PAD + (title ? TITLE_H : 0) + i * ROW_H + ROW_H / 2;
        const localY = worldH / 2 - px * worldPerPx;
        let localX = 0;
        if (side === 'right') localX = worldW / 2;
        else if (side === 'left') localX = -worldW / 2;
        return new THREE.Vector3(g.position.x + localX, g.position.y + localY, g.position.z);
      },
      // 面板整体左/右/上/下边缘中点
      edge(side = 'left') {
        const x = side === 'left' ? -worldW / 2 : side === 'right' ? worldW / 2 : 0;
        const y = side === 'top' ? worldH / 2 : side === 'bottom' ? -worldH / 2 : 0;
        return new THREE.Vector3(g.position.x + x, g.position.y + y, g.position.z);
      },
    };
    return ctrl;
  }

  // 生成平滑曲线（供数据包流动使用）
  curve(points) {
    const vecs = points.map((p) => (p.isVector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2])));
    return vecs.length === 2 ? new THREE.LineCurve3(vecs[0], vecs[1]) : new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.25);
  }

  // 3D 曲线箭头
  arrow(points, { color = '#8fb8ff', radius = 0.05, opacity = 0.9, head = 0.3, active = true } = {}) {
    const vecs = points.map((p) => (p.isVector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2])));
    const curve = vecs.length === 2 ? new THREE.LineCurve3(vecs[0], vecs[1]) : new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.25);
    const tube = new THREE.TubeGeometry(curve, 40, radius, 6, false);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity, depthWrite: false });
    const mesh = new THREE.Mesh(tube, mat);
    const g = new THREE.Group();
    g.add(mesh);
    // 箭头锥
    const tip = curve.getPoint(1);
    const prev = curve.getPoint(0.985);
    const dir = new THREE.Vector3().subVectors(tip, prev).normalize();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(head * 0.55, head, 14), mat);
    cone.position.copy(tip);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(cone);
    this.group.add(g);
    const ctrl = {
      group: g, curve, mat,
      setActive(on) {
        mat.opacity = on ? 0.95 : 0.16;
        mat.color.set(on ? color : '#4a5d7c');
      },
      setVisible(v) { g.visible = v; },
    };
    ctrl.setActive(active);
    return ctrl;
  }

  // 沿曲线流动的数据包（步骤切换时清除）
  packet(curve, { color = '#ffffff', dur = 1.4, delay = 0, loop = true, size = 0.2, onEnd } = {}) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.95 });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    mesh.scale.setScalar(size);
    // 柔光
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.glowTex, color: new THREE.Color(color), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.scale.setScalar(size * 5);
    mesh.add(halo);
    this.transient.add(mesh);
    let t = -delay;
    let done = false;
    const fn = (dt) => {
      if (done) return;
      t += dt;
      if (t < 0) { mesh.visible = false; return; }
      mesh.visible = true;
      if (loop) {
        const k = (t % dur) / dur;
        mesh.position.copy(curve.getPointAt(Math.min(1, k)));
      } else {
        const k = Math.min(1, t / dur);
        mesh.position.copy(curve.getPointAt(k));
        if (k >= 1) {
          done = true;
          mesh.removeFromParent();
          onEnd && onEnd();
        }
      }
    };
    this.transUpdaters.push(fn);
    return mesh;
  }

  // 在某个位置放一个静态小球（步骤切换时清除）
  dot(pos, { color = '#ffffff', size = 0.22, glow = true } = {}) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.setScalar(size);
    if (glow) {
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.glowTex, color: new THREE.Color(color), transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.scale.setScalar(4.6);
      mesh.add(halo);
    }
    this.transient.add(mesh);
    return mesh;
  }

  // 周期性回调（步骤切换时清除）：fn(轮次)
  cycle(interval, fn) {
    let t = 0; let i = 0; fn(0);
    this.transUpdaters.push((dt) => {
      t += dt;
      if (t >= interval) { t -= interval; i += 1; fn(i); }
    });
  }

  // 循环高亮面板的若干行
  highlightSeq(panel, ids, interval = 0.85) {
    let t = 0;
    let idx = 0;
    panel.setHighlight(ids[0]);
    const fn = (dt) => {
      t += dt;
      if (t >= interval) {
        t -= interval;
        idx = (idx + 1) % ids.length;
        panel.setHighlight(ids[idx]);
      }
    };
    this.transUpdaters.push(fn);
  }

  // HTML 叠加标签
  tag(pos, text, { color = '#8fb8ff', cls = 'tag', hidden = false, offset = [0, 0, 0] } = {}) {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = text;
    if (color) el.style.setProperty('--c', color);
    this.tagsLayer.appendChild(el);
    const p = pos.isObject3D ? pos : pos.isVector3 ? pos.clone() : new THREE.Vector3(pos[0], pos[1], pos[2]);
    const t = { pos: p, offset: new THREE.Vector3(offset[0], offset[1], offset[2]), el, hidden };
    if (hidden) el.classList.add('hide');
    this.tags.push(t);
    return el;
  }

  camera(pos, target, dur = 950) {
    this.flyToPose(new THREE.Vector3(pos[0], pos[1], pos[2]), new THREE.Vector3(target[0], target[1], target[2]), dur);
  }

  // 清空“本步骤”的临时对象与定时器（步骤切换时调用）
  clearTransient() {
    for (const c of [...this.transient.children]) {
      this.transient.remove(c);
      c.traverse((o) => {
        if (o.geometry && o.geometry !== sphereGeo) o.geometry.dispose();
        if (o.material) {
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach((m) => m.dispose());
        }
      });
    }
    this.transUpdaters = [];
    this.timers = [];
  }

  dispose() {
    this.clearTransient();
    this.threeScene.remove(this.group);
    this.group.traverse((o) => {
      if (o.geometry && o.geometry !== sphereGeo) o.geometry.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m) => {
          if (m.map && m.map !== this.glowTex) m.map.dispose();
          m.dispose();
        });
      }
    });
    this.glowTex.dispose();
    this.tagsLayer.remove();
    this.updaters = [];
  }
}

export { hexA, FONT, MONO };
