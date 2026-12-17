// Linux 系统编程 3D 机制演示 · 主程序
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Stage } from './kit.js';
import { SCENES } from './scenes.js';

const $ = (s) => document.querySelector(s);

// ---------------------------------------------------------------------------
// 渲染器 / 场景 / 相机
// ---------------------------------------------------------------------------
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04070e);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 600);
camera.position.set(0, 0.6, 23);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 6;
controls.maxDistance = 50;
controls.minPolarAngle = Math.PI * 0.12;
controls.maxPolarAngle = Math.PI * 0.88;
controls.target.set(0, 0, 0);
controls.update();

// 背景星点
(() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.4)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const count = 900;
  const arr = new Float32Array(count * 3);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    const u = rnd() * 2 - 1;
    const th = rnd() * Math.PI * 2;
    const rr = 60 + rnd() * 140;
    const s = Math.sqrt(1 - u * u);
    arr[i * 3] = Math.cos(th) * s * rr;
    arr[i * 3 + 1] = u * rr * 0.6;
    arr[i * 3 + 2] = Math.sin(th) * s * rr - 40;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({ color: 0x8aa9d8, size: 1.1, map: tex, sizeAttenuation: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(geo, mat));
})();

// ---------------------------------------------------------------------------
// 相机飞行
// ---------------------------------------------------------------------------
let tween = null;
function flyToPose(endPos, endTarget, dur = 950) {
  tween = {
    fromPos: camera.position.clone(),
    toPos: endPos.clone(),
    fromT: controls.target.clone(),
    toT: endTarget.clone(),
    t0: performance.now(),
    dur,
  };
}
function snapPose(pos, target) {
  tween = null;
  camera.position.copy(pos);
  controls.target.copy(target);
  controls.update();
}
controls.addEventListener('start', () => { tween = null; });

// ---------------------------------------------------------------------------
// 状态与场景加载
// ---------------------------------------------------------------------------
const tagsRoot = $('#tags-root');
const state = {
  sceneId: SCENES[0].id,
  step: 0,
  auto: false,
  autoClock: 0,
  stage: null,
  built: null,
  def: SCENES[0],
};

function disposeStage() {
  if (state.stage) {
    state.stage.dispose();
    state.stage = null;
  }
}

function loadScene(id, opts = {}) {
  const def = SCENES.find((s) => s.id === id) || SCENES[0];
  disposeStage();
  state.def = def;
  state.sceneId = def.id;
  state.auto = false;
  state.autoClock = 0;

  const stage = new Stage({ scene, camera, flyToPose, snapPose, tagsRoot });
  state.stage = stage;
  state.built = def.build(stage);

  const cam = state.built.cam || { pos: [0, 0.6, 23], target: [0, 0, 0] };
  snapPose(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.target));

  document.querySelectorAll('#scene-nav button').forEach((b) => {
    b.classList.toggle('active', b.dataset.scene === def.id);
  });

  applyStep(opts.step || 0, { snap: true, cam: true });
}

function applyStep(i, opts = {}) {
  const steps = state.built.steps;
  state.step = Math.max(0, Math.min(steps.length - 1, i));
  state.autoClock = 0;
  const step = steps[state.step];
  state.stage.clearTransient();
  step.enter(state.stage);
  if (step.cam && opts.cam !== false) {
    if (opts.snap) snapPose(new THREE.Vector3(...step.cam.pos), new THREE.Vector3(...step.cam.target));
    else state.stage.camera(step.cam.pos, step.cam.target, 950);
  }
  updateStepUI();
}

function updateStepUI() {
  const def = state.def;
  const steps = state.built.steps;
  const step = steps[state.step];
  const sp = $('#step-panel');
  sp.style.setProperty('--c', def.color);
  $('#sp-scene').textContent = def.title;
  $('#sp-count').textContent = `${state.step + 1} / ${steps.length}`;
  $('#sp-title').textContent = step.title;
  $('#sp-text').textContent = step.text;
  const dots = $('#sp-dots');
  dots.innerHTML = steps
    .map((_, i) => `<span class="${i === state.step ? 'cur' : i < state.step ? 'on' : ''}"></span>`)
    .join('');
  sp.querySelector('[data-act="prev"]').disabled = state.step === 0;
  sp.querySelector('[data-act="next"]').disabled = state.step === steps.length - 1;
  sp.querySelector('[data-act="auto"]').textContent = state.auto ? '暂停自动播放' : '自动播放';
}

function nextStep() {
  if (!state.built) return;
  if (state.step < state.built.steps.length - 1) applyStep(state.step + 1);
  else if (state.auto) { state.auto = false; updateStepUI(); }
}
function prevStep() {
  if (!state.built) return;
  if (state.step > 0) applyStep(state.step - 1);
}
function toggleAuto() {
  if (!state.built) return;
  state.auto = !state.auto;
  state.autoClock = 0;
  if (state.auto && state.step === state.built.steps.length - 1) applyStep(0);
  updateStepUI();
}
function resetCamera() {
  const cam = state.built.cam || { pos: [0, 0.6, 23], target: [0, 0, 0] };
  flyToPose(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.target), 800);
}

// ---------------------------------------------------------------------------
// UI：章节导航与步骤面板
// ---------------------------------------------------------------------------
const nav = $('#scene-nav');
nav.innerHTML = SCENES.map(
  (s, i) => `<button data-scene="${s.id}" style="--c:${s.color}" title="${s.title}"><span class="num">${i + 1}</span>${s.title}</button>`
).join('');
nav.addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-scene]');
  if (b) loadScene(b.dataset.scene);
});

const sp = $('#step-panel');
sp.addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'prev') prevStep();
  else if (act === 'next') nextStep();
  else if (act === 'auto') toggleAuto();
  else if (act === 'reset') resetCamera();
});

window.addEventListener('keydown', (ev) => {
  const tag = ev.target && ev.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (ev.key === 'ArrowRight') { ev.preventDefault(); nextStep(); }
  else if (ev.key === 'ArrowLeft') { ev.preventDefault(); prevStep(); }
  else if (ev.key === ' ') { ev.preventDefault(); toggleAuto(); }
  else if (ev.key === 'r' || ev.key === 'R') resetCamera();
  else if (/^[1-8]$/.test(ev.key)) {
    const i = parseInt(ev.key, 10) - 1;
    if (SCENES[i]) loadScene(SCENES[i].id);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------------------------------------------------------------------------
// 主循环
// ---------------------------------------------------------------------------
const timer = new THREE.Timer();
timer.connect(document);
let booted = false;

function animate() {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const now = performance.now();

  if (tween) {
    const k = Math.min(1, (now - tween.t0) / tween.dur);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(tween.fromPos, tween.toPos, e);
    controls.target.lerpVectors(tween.fromT, tween.toT, e);
    if (k >= 1) tween = null;
  }
  controls.update(dt);

  if (state.stage) {
    state.stage.update(dt);
    state.stage.updateTags(window.innerWidth, window.innerHeight);
  }

  // 自动播放
  if (state.auto && state.built && !tween) {
    state.autoClock += dt;
    const steps = state.built.steps;
    if (state.autoClock > 5.0) {
      if (state.step < steps.length - 1) applyStep(state.step + 1);
      else { state.auto = false; updateStepUI(); }
    }
  }

  renderer.render(scene, camera);
  if (!booted) {
    booted = true;
    const boot = $('#boot');
    boot.classList.add('done');
    setTimeout(() => boot.remove(), 600);
  }
}

// ---------------------------------------------------------------------------
// 启动与 URL 参数：?scene=task&step=1&auto=1
// ---------------------------------------------------------------------------
const q = new URLSearchParams(location.search);
const startScene = SCENES.find((s) => s.id === q.get('scene')) || SCENES[0];
const startStep = parseInt(q.get('step') || '0', 10) || 0;
loadScene(startScene.id, { step: startStep });
if (q.get('auto') === '1') { state.auto = true; updateStepUI(); }

window.__linux3d = {
  state, camera, controls, renderer, scene,
  loadScene, applyStep, nextStep, prevStep, toggleAuto, resetCamera,
};

renderer.setAnimationLoop(animate);
