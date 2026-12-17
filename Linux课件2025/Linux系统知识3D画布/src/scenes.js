// Linux 系统编程 3D 机制演示 · 八个章节场景
import * as THREE from 'three';

const MONO_FONT = '"Cascadia Mono","Consolas","JetBrains Mono",monospace';
function hexA(hex, a) {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
}
// 每个场景：build(stage) -> { cam, steps: [{ title, text, cam?, enter(st) }] }
// 场景内所有 3D 对象在 build 时创建，步骤通过 enter() 切换高亮、可见性与动画。

const C = {
  proc: '#3ddbd9', mem: '#6ea8ff', io: '#5be37d', fs: '#b9d96b',
  ipc: '#ff8a5c', sig: '#ff6b9d', thread: '#b48cff', elf: '#7dd3fc', ksys: '#ffd166',
};

function hide(el, on) { el.classList.toggle('hide', !!on); }
function show(el, on) { el.classList.toggle('hide', !on); }

// ---------------------------------------------------------------------------
// 场景 1：进程与 task_struct
// ---------------------------------------------------------------------------
function buildTask(st) {
  const c = C.proc;

  // 左侧：代码与数据
  const code = st.box({ pos: [-9.4, 2.2, 0], size: [3.6, 1.1, 1.0], color: '#57c785', opacity: 0.14 });
  const data = st.box({ pos: [-9.4, 0.8, 0], size: [3.6, 1.1, 1.0], color: C.mem, opacity: 0.14 });
  const stk = st.box({ pos: [-9.4, -0.6, 0], size: [3.6, 1.1, 1.0], color: C.thread, opacity: 0.14 });
  const newCode = st.box({ pos: [-9.4, 2.2, 0], size: [3.6, 1.1, 1.0], color: C.ksys, opacity: 0.16 });
  const newData = st.box({ pos: [-9.4, 0.8, 0], size: [3.6, 1.1, 1.0], color: C.ipc, opacity: 0.16 });
  newCode.setVisible(false);
  newData.setVisible(false);

  const tCode = st.tag([-9.4, 2.2, 0.8], '代码段 .text', { color: '#57c785' });
  const tData = st.tag([-9.4, 0.8, 0.8], '数据段 .data', { color: C.mem });
  const tStk = st.tag([-9.4, -0.6, 0.8], '堆 / 栈', { color: C.thread });
  const tNewCode = st.tag([-9.4, 2.2, 0.8], '新程序代码', { color: C.ksys, hidden: true });
  const tNewData = st.tag([-9.4, 0.8, 0.8], '新程序数据', { color: C.ipc, hidden: true });

  // 中间：task_struct
  const task = st.panel({
    pos: [0, 0, 0], width: 6.6, color: c, title: 'task_struct（PCB）',
    lines: [
      { id: 'pid', code: true, name: 'pid_t pid', desc: '进程标识符' },
      { id: 'state', code: true, name: 'long state', desc: '状态 R / S / D / T / Z' },
      { id: 'prio', code: true, name: 'int prio', desc: '调度优先级' },
      { id: 'mm', code: true, name: 'mm_struct *mm', desc: '地址空间' },
      { id: 'files', code: true, name: 'files_struct *files', desc: '打开文件表' },
      { id: 'sig', code: true, name: 'sigset_t pending', desc: '信号：未决 / 阻塞' },
      { id: 'parent', code: true, name: 'task_struct *parent', desc: '父子关系' },
      { id: 'stack', code: true, name: 'void *stack', desc: '内核栈' },
      { id: 'tasks', code: true, name: 'list_head tasks', desc: '任务链表' },
    ],
  });

  // 右侧：三个被指向的结构
  const mm = st.panel({
    pos: [8.3, 3.0, -0.6], width: 4.4, color: C.mem, title: 'mm_struct',
    lines: [
      { code: true, name: 'vm_area_struct *mmap', desc: '映射区' },
      { code: true, name: 'pgd_t *pgd', desc: '页目录' },
      { code: true, name: 'start_brk / brk', desc: '堆边界' },
      { code: true, name: 'start_stack', desc: '栈顶' },
    ],
  });
  const files = st.panel({
    pos: [8.3, -0.1, -0.6], width: 4.4, color: C.io, title: 'files_struct',
    lines: [
      { code: true, name: 'struct file *fd_array[]', desc: 'fd 指针数组' },
      { code: true, name: 'atomic_t count', desc: '引用计数' },
    ],
  });
  const sig = st.panel({
    pos: [8.3, -3.0, -0.6], width: 4.4, color: C.sig, title: 'signal / sighand',
    lines: [
      { code: true, name: 'sigset_t pending', desc: '未决信号' },
      { code: true, name: 'sigset_t blocked', desc: '阻塞信号' },
      { code: true, name: 'action[64]', desc: '处理函数' },
    ],
  });

  // 箭头：指针字段 → 右侧结构
  const aMm = st.arrow([task.anchor(3, 'right'), [4.9, 0.5, -0.3], mm.edge('left')], { color: C.mem, active: false });
  const aFiles = st.arrow([task.anchor(4, 'right'), [4.9, -0.2, -0.3], files.edge('left')], { color: C.io, active: false });
  const aSig = st.arrow([task.anchor(5, 'right'), [4.9, -0.8, -0.3], sig.edge('left')], { color: C.sig, active: false });
  st.tag([5.0, 0.72, -0.2], 'mm', { color: C.mem, hidden: true, cls: 'tag mono' });
  st.tag([5.0, 0.02, -0.2], 'files', { color: C.io, hidden: true, cls: 'tag mono' });
  st.tag([5.0, -0.62, -0.2], 'signal', { color: C.sig, hidden: true, cls: 'tag mono' });

  // 箭头：代码/数据 → task_struct
  const aCode = st.arrow([[-7.5, 1.5, 0.5], [-5.5, 1.9, 0.5], task.anchor(1, 'left')], { color: '#57c785', active: false });
  const aExec = st.arrow([[-7.5, 1.5, 0.5], [-5.5, 1.9, 0.5], task.anchor(1, 'left')], { color: C.ksys, active: false });
  aExec.setVisible(false);
  const tCodeLbl = st.tag([-5.6, 2.45, 0.5], '内核数据结构 ← 代码 + 数据', { color: c, hidden: true });

  // fork：子进程 task_struct
  const child = st.panel({
    pos: [0, -7.3, -1.2], width: 5.4, color: c, title: 'task_struct（子进程）',
    lines: [
      { id: 'cpid', code: true, name: 'pid_t pid', desc: '新的 PID' },
      { id: 'cstate', code: true, name: 'long state', desc: '复制父进程' },
      { id: 'cmm', code: true, name: 'mm_struct *mm', desc: '写时拷贝' },
      { id: 'cfiles', code: true, name: 'files_struct *files', desc: '复制 fd 表' },
      { name: 'fork(): 复制 PCB，父子共享代码', color: '#9fb8e0' },
    ],
  });
  child.setVisible(false);
  const aFork = st.arrow([task.edge('bottom'), [0, -4.4, -0.6], child.edge('top')], { color: c, active: false });
  aFork.setVisible(false);
  const tFork = st.tag([1.0, -4.2, -0.5], 'fork() 复制一份 PCB', { color: c, hidden: true });

  function reset() {
    code.setVisible(true); data.setVisible(true); stk.setVisible(true);
    [code, data, stk].forEach((b) => b.setActive(false));
    newCode.setVisible(false); newData.setVisible(false);
    show(tCode, true); show(tData, true); show(tStk, true);
    hide(tNewCode, true); hide(tNewData, true); hide(tCodeLbl, true);
    show(tFork, false);
    task.setHighlight(null); mm.setHighlight(null); files.setHighlight(null); sig.setHighlight(null);
    child.setVisible(false); child.setHighlight(null); aFork.setVisible(false); aFork.setActive(false);
    [aMm, aFiles, aSig, aCode].forEach((a) => a.setActive(false));
    aExec.setVisible(false); aExec.setActive(false);
  }

  const steps = [
    {
      title: '进程的两半',
      text: '进程 = 内核里的 task_struct（PCB）+ 它自己的代码和数据。内核用 task_struct 描述进程的一切；代码与数据被加载进内存，归这个进程使用。',
      cam: { pos: [0, 0.6, 23], target: [0, 0, 0] },
      enter() {
        reset();
        aCode.setActive(true);
        show(tCodeLbl, true);
        st.packet(aCode.curve, { color: '#57c785', dur: 1.4, loop: true });
        task.setHighlight('pid');
      },
    },
    {
      title: 'task_struct 里有什么',
      text: 'PCB 里记录了：标识（pid）、状态（R/S/D/T/Z）、优先级、地址空间指针 mm、打开文件表指针 files、信号（pending/blocked）、父子关系、内核栈和任务链表。',
      cam: { pos: [0, 0.2, 15.5], target: [0, 0, 0] },
      enter() {
        reset();
        aCode.setActive(true);
        st.highlightSeq(task, ['pid', 'state', 'prio', 'mm', 'files', 'sig', 'parent', 'stack', 'tasks'], 0.85);
      },
    },
    {
      title: '三个指针，连到三个世界',
      text: '三个指针字段把 task_struct 连到地址空间（mm_struct）、打开文件表（files_struct）和信号状态（signal / sighand）。进程的一切都由这些结构串起来。',
      cam: { pos: [2.0, 0.1, 23], target: [1.8, -0.3, 0] },
      enter() {
        reset();
        aMm.setActive(true); aFiles.setActive(true); aSig.setActive(true);
        show(st.tags.find((t) => t.el.textContent === 'mm').el, true);
        show(st.tags.find((t) => t.el.textContent === 'files').el, true);
        show(st.tags.find((t) => t.el.textContent === 'signal').el, true);
        st.packet(aMm.curve, { color: C.mem, dur: 1.3, loop: true });
        st.packet(aFiles.curve, { color: C.io, dur: 1.3, delay: 0.3, loop: true });
        st.packet(aSig.curve, { color: C.sig, dur: 1.3, delay: 0.6, loop: true });
        task.setHighlight('mm');
      },
    },
    {
      title: 'fork：复制一份 PCB',
      text: 'fork() 为子进程复制一份 task_struct：新的 PID、复制状态与文件描述符表；父子共享同一份代码，数据页靠写时拷贝。',
      cam: { pos: [0, -3.4, 27], target: [0, -3.4, 0] },
      enter() {
        reset();
        child.setVisible(true);
        aFork.setVisible(true);
        aFork.setActive(true);
        show(tFork, true);
        st.packet(aFork.curve, { color: c, dur: 1.5, loop: true });
        st.highlightSeq(child, ['cpid', 'cstate', 'cmm', 'cfiles'], 0.9);
      },
    },
    {
      title: 'exec：换掉程序',
      text: 'exec 把代码段、数据段和堆栈替换成新程序，然后从新的入口开始执行。进程本身不变——PID 不变，只换了“里面的程序”。',
      cam: { pos: [-8.2, 0.8, 15], target: [-8.2, 0.8, 0] },
      enter() {
        reset();
        code.setVisible(false); data.setVisible(false);
        show(tCode, false); show(tData, false);
        newCode.setVisible(true); newData.setVisible(true);
        newCode.setActive(true); newData.setActive(true);
        show(tNewCode, true); show(tNewData, true);
        aExec.setVisible(true);
        aExec.setActive(true);
        st.packet(aExec.curve, { color: C.ksys, dur: 1.3, loop: true });
        task.setHighlight('pid');
      },
    },
  ];

  return { cam: { pos: [0, 0.6, 23], target: [0, 0, 0] }, steps };
}

// ---------------------------------------------------------------------------
// 场景 2：进程地址空间与 mm_struct
// ---------------------------------------------------------------------------
function buildAddr(st) {
  const segs = [
    { id: 'text', box: [-7.2, -5.6, 0, 3.2, 1.2, 1.0], color: '#57c785', label: '代码段 .text' },
    { id: 'data', box: [-7.2, -4.6, 0, 3.2, 0.8, 1.0], color: C.mem, label: '数据段 .data' },
    { id: 'bss', box: [-7.2, -3.9, 0, 3.2, 0.6, 1.0], color: '#7dd3fc', label: 'BSS 段' },
    { id: 'heap', box: [-7.2, -2.5, 0, 3.2, 2.2, 1.0], color: C.thread, label: '堆 heap ↑' },
    { id: 'mmap', box: [-7.2, 0, 0, 3.2, 1.8, 1.0], color: '#f2b65a', label: 'mmap 映射区（动态库 / 共享内存）' },
    { id: 'stack', box: [-7.2, 1.9, 0, 3.2, 1.0, 1.0], color: C.sig, label: '栈 stack ↓' },
    { id: 'kernel', box: [-7.2, 4.65, 0, 3.2, 3.1, 1.0], color: C.ksys, label: '内核空间 3~4GB（所有进程共享）' },
  ];
  const segMap = {};
  for (const s of segs) {
    const [x, y, z, w, h, d] = s.box;
    segMap[s.id] = st.box({ pos: [x, y, z], size: [w, h, d], color: s.color, opacity: 0.13 });
    st.tag([x, y, z + 0.65], s.label, { color: s.color, cls: 'tag sm' });
  }

  const mm = st.panel({
    pos: [2.4, 2.0, -0.5], width: 6.6, color: C.mem, title: 'mm_struct：地址空间的说明书',
    lines: [
      { id: 'text', code: true, name: 'start_code / end_code', desc: '代码段边界' },
      { id: 'data', code: true, name: 'start_data / end_data', desc: '数据段边界' },
      { id: 'brk', code: true, name: 'start_brk / brk', desc: '堆的边界' },
      { id: 'stack', code: true, name: 'start_stack', desc: '栈顶' },
      { id: 'args', code: true, name: 'arg_start / arg_end', desc: '命令行参数' },
      { id: 'env', code: true, name: 'env_start / env_end', desc: '环境变量' },
      { id: 'mmap', code: true, name: 'vm_area_struct *mmap', desc: '映射区链表' },
      { id: 'pgd', code: true, name: 'pgd_t *pgd', desc: '页目录' },
    ],
  });

  // 字段 → 区间 的箭头
  const targets = [
    ['text', [-5.6, -5.6, 0]],
    ['data', [-5.6, -4.6, 0]],
    ['brk', [-5.6, -2.5, 0]],
    ['stack', [-5.6, 1.9, 0]],
    ['args', [-5.6, 2.3, 0]],
    ['env', [-5.6, 2.55, 0]],
    ['mmap', [-5.6, 0, 0]],
  ];
  const arrows = {};
  for (const [id, tp] of targets) {
    const idx = mm.lines.findIndex((l) => l.id === id);
    const from = mm.anchor(idx, 'left');
    const mid = [-1.6, (from.y + tp[1]) / 2, -0.3];
    const aColor = { text: '#57c785', data: C.mem, brk: C.thread, stack: C.sig, args: C.sig, env: C.sig, mmap: '#f2b65a' }[id] || C.mem;
    arrows[id] = st.arrow([from, mid, tp], { color: aColor, active: false });
  }
  // pgd → 虚拟地址拆分
  const pgdArrow = st.arrow([mm.anchor(7, 'left'), [0.6, 0.4, -0.3], [1.7, -2.8, 0]], { color: C.mem, active: false });

  // 堆/栈增长箭头
  const growUp = st.arrow([[-5.3, -3.5, 0.7], [-5.3, -1.6, 0.7]], { color: C.thread, active: false });
  const growDown = st.arrow([[-5.3, 2.55, 0.7], [-5.3, 1.6, 0.7]], { color: C.sig, active: false });

  // 虚拟地址拆分
  const b1 = st.box({ pos: [-0.6, -3.4, 0], size: [2.0, 0.9, 0.8], color: C.mem, opacity: 0.14 });
  const b2 = st.box({ pos: [1.6, -3.4, 0], size: [2.0, 0.9, 0.8], color: '#7dd3fc', opacity: 0.14 });
  const b3 = st.box({ pos: [4.0, -3.4, 0], size: [2.4, 0.9, 0.8], color: C.thread, opacity: 0.14 });
  st.tag([-0.6, -3.4, 0.55], '页目录索引 10 位', { color: C.mem });
  st.tag([1.6, -3.4, 0.55], '页表索引 10 位', { color: '#7dd3fc' });
  st.tag([4.0, -3.4, 0.55], '页内偏移 12 位', { color: C.thread });
  const tSplit = st.tag([1.7, -2.55, 0], '虚拟地址（32 位）= 10 + 10 + 12', { color: C.mem, cls: 'tag sm' });

  function reset() {
    for (const k in segMap) segMap[k].setActive(false);
    mm.setHighlight(null);
    for (const k in arrows) arrows[k].setActive(false);
    pgdArrow.setActive(false);
    growUp.setActive(false); growDown.setActive(false);
    [b1, b2, b3].forEach((b) => b.setActive(false));
  }

  const steps = [
    {
      title: '地址空间全貌',
      text: '每个进程都有独立的虚拟地址空间（32 位下 0~4GB）。从低地址到高地址依次是：代码段 .text、数据段 .data、BSS 段、堆、mmap 映射区、栈；最高的 1GB 是内核空间，所有进程共享同一份。',
      cam: { pos: [-2.2, -0.9, 22.7], target: [-2.2, -1.1, 0] },
      enter() { reset(); },
    },
    {
      title: '堆向上长，栈向下长',
      text: '堆（malloc / new）向高地址增长；栈向低地址增长，存放局部变量、返回地址和函数参数。两者相向增长，中间留出 mmap 映射区。',
      cam: { pos: [-7.4, 0.2, 15.5], target: [-7.2, -0.4, 0] },
      enter() {
        reset();
        segMap.heap.setActive(true);
        segMap.stack.setActive(true);
        growUp.setActive(true); growDown.setActive(true);
        st.packet(growUp.curve, { color: C.thread, dur: 1.3, loop: true });
        st.packet(growDown.curve, { color: C.sig, dur: 1.3, delay: 0.4, loop: true });
      },
    },
    {
      title: 'mm_struct 记着每一段的边界',
      text: 'mm_struct 是地址空间的“说明书”：start_code / end_code、start_data / end_data、start_brk / brk、start_stack、arg/env 的起止地址，以及 mmap 映射区链表和 pgd（页目录）。',
      cam: { pos: [0.6, -0.9, 22.7], target: [0.6, -1.1, 0] },
      enter() {
        reset();
        const ids = ['text', 'data', 'brk', 'stack', 'args', 'env', 'mmap', 'pgd'];
        const arrowOf = (id) => (id === 'pgd' ? pgdArrow : arrows[id] || arrows.stack);
        st.cycle(0.95, (n) => {
          const id = ids[n % ids.length];
          mm.setHighlight(id);
          for (const k in arrows) arrows[k].setActive(false);
          pgdArrow.setActive(false);
          const a = arrowOf(id);
          if (a) a.setActive(true);
        });
      },
    },
    {
      title: '虚拟地址怎么拆',
      text: '32 位虚拟地址被拆成三段：高 10 位查页目录，中间 10 位查页表，低 12 位是页内偏移（页大小 4KB = 2¹² 字节）。',
      cam: { pos: [1.7, -2.6, 14.5], target: [1.7, -3.2, 0] },
      enter() {
        reset();
        mm.setHighlight('pgd');
        pgdArrow.setActive(true);
        b1.setActive(true); b2.setActive(true); b3.setActive(true);
        st.packet(st.curve([[0.4, -2.0, 0.3], [0.4, -3.0, 0.3]]), { color: C.mem, dur: 1.0, loop: true, size: 0.16 });
        st.packet(st.curve([[2.6, -2.0, 0.3], [2.6, -3.0, 0.3]]), { color: '#7dd3fc', dur: 1.0, delay: 0.3, loop: true, size: 0.16 });
        st.packet(st.curve([[4.0, -2.0, 0.3], [4.0, -3.0, 0.3]]), { color: C.thread, dur: 1.0, delay: 0.6, loop: true, size: 0.16 });
      },
    },
    {
      title: 'pgd 指向页目录',
      text: 'mm_struct 的 pgd 保存页目录的地址。虚拟地址 → 页目录 → 页表 → 物理页框，下一页展开这个映射过程。',
      cam: { pos: [1.8, 0.4, 21], target: [1.2, 0.8, 0] },
      enter() {
        reset();
        mm.setHighlight('pgd');
        pgdArrow.setActive(true);
        st.packet(pgdArrow.curve, { color: C.mem, dur: 1.4, loop: true });
      },
    },
  ];

  return { cam: { pos: [-2.2, -0.9, 22.7], target: [-2.2, -1.1, 0] }, steps };
}

// ---------------------------------------------------------------------------
// 场景 3：页表映射与缺页
// ---------------------------------------------------------------------------
function buildPaging(st) {
  const c = C.mem;

  // 虚拟页
  const vp = [
    st.box({ pos: [-9.4, 1.8, 0], size: [2.6, 1.0, 0.8], color: C.proc }),
    st.box({ pos: [-9.4, 0.4, 0], size: [2.6, 1.0, 0.8], color: C.proc }),
    st.box({ pos: [-9.4, -1.0, 0], size: [2.6, 1.0, 0.8], color: C.proc }),
  ];
  st.tag([-9.4, 1.8, 0.55], '虚拟页 0x00403', { color: C.proc });
  st.tag([-9.4, 0.4, 0.55], '虚拟页 0x00404', { color: C.proc, cls: 'tag sm' });
  st.tag([-9.4, -1.0, 0.55], '虚拟页 0x00405', { color: C.proc, cls: 'tag sm' });
  const vp3 = st.box({ pos: [-9.4, -2.9, 0], size: [2.6, 1.0, 0.8], color: C.sig });
  const tVp3 = st.tag([-9.4, -2.9, 0.55], '虚拟页 0x00A40（未映射）', { color: C.sig, cls: 'tag sm', hidden: true });
  vp3.setVisible(false);

  // 页目录 / 页表
  const pde = st.panel({
    pos: [-4.6, 2.9, 0], width: 4.0, color: C.mem, title: '页目录（一级页表）',
    lines: [{ id: 'pde100', code: true, name: 'PDE[100]', desc: '→ 页表 0x82' }],
  });
  const pte = st.panel({
    pos: [-4.6, -1.3, 0], width: 4.0, color: '#7dd3fc', title: '页表（二级页表）',
    lines: [
      { id: 'pte0', code: true, name: 'PTE[0]', desc: '→ 页框 0x1A0' },
      { id: 'pte1', code: true, name: 'PTE[1]', desc: '→ 0x1A1' },
      { id: 'pte5', code: true, name: 'PTE[5]', desc: '→ 页框 0x1A3 R/W' },
      { id: 'pte9', code: true, name: 'PTE[9]', desc: '（空）' },
    ],
  });

  // 物理页框网格 4×3
  const frames = [];
  const FX = 5.4, FY = 0.3;
  for (let r = 0; r < 3; r++) {
    for (let cc = 0; cc < 4; cc++) {
      const x = FX + (cc - 1.5) * 1.55;
      const y = FY + (1 - r) * 1.35;
      const color = r === 1 && cc === 2 ? '#b9d96b' : '#3a5a86';
      const b = st.box({ pos: [x, y, 0], size: [1.2, 0.95, 0.5], color, opacity: 0.12, edge: 0.5 });
      frames.push({ b, x, y, r, c: cc });
    }
  }
  const targetFrame = frames.find((f) => f.r === 1 && f.c === 2);
  const freeFrame = frames.find((f) => f.r === 2 && f.c === 3);
  st.tag([targetFrame.x, targetFrame.y, 0.45], '页框 0x1A3', { color: '#b9d96b', cls: 'tag sm' });
  const tFree = st.tag([freeFrame.x, freeFrame.y, 0.45], '空闲页框 0x1A7', { color: '#5be37d', cls: 'tag sm', hidden: true });
  st.tag([FX, 2.55, 0], '物理内存页框（4KB / 个）', { color: '#b9d96b', cls: 'tag sm' });

  // 箭头
  const a1 = st.arrow([[-8.0, 1.8, 0], [-7.3, 2.7, 0], pde.edge('left')], { color: C.proc, active: false });
  const a2 = st.arrow([pde.edge('bottom'), pte.edge('top')], { color: C.mem, active: false });
  const a3 = st.arrow([pte.anchor(2, 'right'), [0.4, -1.0, 0], [targetFrame.x, targetFrame.y, 0.2]], { color: '#7dd3fc', active: false });
  st.tag([-7.6, 2.95, 0], '高 10 位：查页目录', { color: C.proc, cls: 'tag sm' });
  st.tag([-2.7, 1.3, 0], '中 10 位：查页表', { color: C.mem, cls: 'tag sm' });
  st.tag([1.2, -0.55, 0], '页框号 + 低 12 位偏移', { color: '#7dd3fc', cls: 'tag sm' });

  // 缺页相关
  const aMiss = st.arrow([[-8.0, -2.9, 0], [-6.6, -2.4, 0], pte.anchor(3, 'left')], { color: C.sig, active: false });
  aMiss.setVisible(false);
  const tMiss = st.tag([-7.7, -2.15, 0], '缺页异常！', { color: C.sig, hidden: true });
  const tPte9 = st.tag([-4.6, -2.55, 0], 'PTE[9] → 页框 0x1A7（已建立）', { color: '#5be37d', cls: 'tag sm', hidden: true });
  const aFill = st.arrow([pte.anchor(3, 'right'), [2.2, -1.7, 0], [freeFrame.x, freeFrame.y, 0.2]], { color: '#5be37d', active: false });
  aFill.setVisible(false);

  function reset() {
    [a1, a2, a3, aMiss, aFill].forEach((a) => a.setActive(false));
    aMiss.setVisible(false); aFill.setVisible(false);
    [pde, pte].forEach((p) => p.setHighlight(null));
    vp3.setVisible(false); hide(tVp3, true); hide(tMiss, true); hide(tPte9, true); hide(tFree, true);
    frames.forEach((f) => f.b.setActive(false));
    vp.forEach((b) => b.setActive(false));
  }

  const steps = [
    {
      title: '虚拟地址 → 物理地址',
      text: 'CPU 访问的永远是虚拟地址。虚拟页要经过页目录、页表找到物理页框，真正的数据在物理内存里。',
      cam: { pos: [-1.2, 0.3, 23], target: [-1.2, 0.3, 0] },
      enter() { reset(); vp[0].setActive(true); },
    },
    {
      title: '第一步：查页目录',
      text: '虚拟地址高 10 位是页目录索引。根据 PDE[100] 找到页表所在的物理页。',
      cam: { pos: [-3.4, 2.4, 16], target: [-4.2, 2.3, 0] },
      enter() {
        reset();
        vp[0].setActive(true); a1.setActive(true);
        pde.setHighlight('pde100');
        st.packet(a1.curve, { color: C.proc, dur: 1.2, loop: true });
      },
    },
    {
      title: '第二步：查页表',
      text: '中间 10 位是页表索引。页表项 PTE 里保存着物理页框号以及权限位（读 / 写）。',
      cam: { pos: [-4.2, -0.9, 15], target: [-4.2, -1.2, 0] },
      enter() {
        reset();
        vp[0].setActive(true);
        pde.setHighlight('pde100');
        pte.setHighlight('pte5');
        a2.setActive(true);
        st.packet(a2.curve, { color: C.mem, dur: 1.0, loop: true });
      },
    },
    {
      title: '第三步：定位物理页框',
      text: '页表项给出物理页框号（0x1A3），加上低 12 位页内偏移，就定位到物理内存中的具体字节。',
      cam: { pos: [0.6, 0.4, 21], target: [0.6, 0.3, 0] },
      enter() {
        reset();
        vp[0].setActive(true);
        pde.setHighlight('pde100');
        pte.setHighlight('pte5');
        a3.setActive(true);
        targetFrame.b.setActive(true);
        st.packet(a3.curve, { color: '#7dd3fc', dur: 1.6, loop: true });
      },
    },
    {
      title: '缺页异常：分配页框、补页表项',
      text: '访问一个还没映射的虚拟页（PTE 为空）会触发缺页异常。内核分配一个空闲页框，把页框号写进页表项，再次访问就能正常读写了。',
      cam: { pos: [-1.6, -1.7, 21], target: [-1.0, -1.5, 0] },
      enter() {
        reset();
        vp3.setVisible(true); show(tVp3, true);
        vp3.setActive(true);
        pte.setHighlight('pte9');
        aMiss.setVisible(true); aMiss.setActive(true);
        st.packet(aMiss.curve, { color: C.sig, dur: 1.0, loop: false });
        st.after(1.1, () => {
          show(tMiss, true);
        });
        st.after(1.9, () => {
          show(tFree, true);
          freeFrame.b.setActive(true);
          show(tPte9, true);
          pte.setHighlight('pte9');
          aFill.setVisible(true); aFill.setActive(true);
          st.packet(aFill.curve, { color: '#5be37d', dur: 1.2, loop: true });
        });
      },
    },
  ];

  return { cam: { pos: [-1.2, 0.3, 23], target: [-1.2, 0.3, 0] }, steps };
}

// ---------------------------------------------------------------------------
// 场景 4：文件 IO —— fd → struct file → inode → 数据块
// ---------------------------------------------------------------------------
function buildFileIO(st) {
  const taskP = st.panel({
    pos: [-10.4, 0.9, 0], width: 3.2, color: C.proc, title: 'task_struct',
    lines: [{ id: 'files', code: true, name: 'files_struct *files', desc: '' }],
  });
  const filesP = st.panel({
    pos: [-6.0, 0.9, 0], width: 4.7, color: C.io, title: 'files_struct（fd 表）',
    lines: [
      { id: 'fd0', code: true, name: 'fd 0', desc: '→ stdin（终端）' },
      { id: 'fd1', code: true, name: 'fd 1', desc: '→ stdout（终端）' },
      { id: 'fd2', code: true, name: 'fd 2', desc: '→ stderr（终端）' },
      { id: 'fd3', code: true, name: 'fd 3 ★', desc: '→ a.txt 的 struct file' },
      { id: 'fd4', code: true, name: 'fd 4', desc: '空闲' },
    ],
  });
  const fileP = st.panel({
    pos: [0.4, 0.9, 0], width: 4.9, color: C.io, title: 'struct file',
    lines: [
      { id: 'path', code: true, name: 'f_path', desc: '文件路径 a.txt' },
      { id: 'pos', code: true, name: 'f_pos', desc: '读写位置' },
      { id: 'flags', code: true, name: 'f_flags', desc: 'O_RDONLY' },
      { id: 'inode', code: true, name: 'f_inode *', desc: '→ struct inode' },
      { id: 'fop', code: true, name: 'f_op', desc: 'file_operations' },
    ],
  });
  const inodeP = st.panel({
    pos: [6.6, 0.9, 0], width: 4.9, color: C.fs, title: 'struct inode',
    lines: [
      { id: 'mode', code: true, name: 'i_mode', desc: '类型 + 权限' },
      { id: 'size', code: true, name: 'i_size', desc: '文件大小' },
      { id: 'block', code: true, name: 'i_block[]', desc: '数据块索引' },
      { id: 'nlink', code: true, name: 'i_nlink', desc: '硬链接计数 1' },
      { id: 'count', code: true, name: 'i_count', desc: '引用计数' },
    ],
  });
  const db0 = st.box({ pos: [11.8, 1.6, 0], size: [1.9, 1.0, 1.0], color: C.fs, opacity: 0.15 });
  const db1 = st.box({ pos: [11.8, 0.3, 0], size: [1.9, 1.0, 1.0], color: C.fs, opacity: 0.12 });
  st.tag([11.8, 1.6, 0.65], '数据块 0（4KB）', { color: C.fs, cls: 'tag sm' });
  st.tag([11.8, 0.3, 0.65], '数据块 1', { color: C.fs, cls: 'tag sm' });

  // 终端文件 / 目录项
  const ttyP = st.panel({
    pos: [0.4, -4.5, -0.6], width: 4.4, color: '#f2b65a', title: '',
    lines: [{ id: 'tty', code: true, name: '/dev/tty', desc: '终端设备文件' }],
  });
  const dirA = st.panel({
    pos: [6.6, -3.7, -0.6], width: 4.4, color: C.fs, title: '',
    lines: [{ id: 'da', code: true, name: '目录项 a.txt', desc: '→ inode 1234' }],
  });
  const dirB = st.panel({
    pos: [6.6, -5.1, -0.6], width: 4.4, color: C.fs, title: '',
    lines: [{ id: 'db', code: true, name: '目录项 b.txt', desc: '→ inode 1234' }],
  });
  dirA.setVisible(false);
  dirB.setVisible(false);

  // 箭头
  const aTF = st.arrow([taskP.anchor(0, 'right'), filesP.edge('left')], { color: C.proc, active: false });
  const aFd3 = st.arrow([filesP.anchor(3, 'right'), [-2.4, 0.9, 0], fileP.edge('left')], { color: C.io, active: false });
  const aFI = st.arrow([fileP.anchor(3, 'right'), [3.2, 0.9, -0.2], inodeP.edge('left')], { color: C.fs, active: false });
  const aID = st.arrow([inodeP.anchor(2, 'right'), [10.3, 1.2, -0.1], [10.8, 1.6, 0.2]], { color: C.fs, active: false });
  const aTty = st.arrow([filesP.anchor(1, 'right'), [-4.6, -3.2, -0.4], ttyP.edge('left')], { color: '#f2b65a', active: false });
  const aRedir = st.arrow([filesP.anchor(1, 'right'), [-4.4, 2.4, -0.5], [-2.2, 1.8, -0.4], fileP.edge('left')], { color: C.ksys, active: false });
  const aDirA = st.arrow([dirA.anchor(0, 'right'), [9.6, -3.5, -0.4], inodeP.edge('bottom')], { color: C.fs, active: false });
  const aDirB = st.arrow([dirB.anchor(0, 'right'), [9.6, -4.4, -0.4], inodeP.edge('bottom')], { color: C.fs, active: false });
  aDirA.setVisible(false);
  aDirB.setVisible(false);

  // 读数据流曲线：数据块 → inode → file → fd 表 → 进程
  const readCurve = st.curve([
    [11.8, 1.6, 0.5],
    [9.4, 1.2, 0.5],
    inodeP.anchor(2, 'right'),
    fileP.anchor(1, 'right'),
    filesP.anchor(3, 'left'),
    taskP.anchor(0, 'left'),
  ]);
  const tReadPath = st.tag([3.2, 2.3, 0.4], 'read(): 数据块 → inode → file → fd → 用户', { color: C.io, cls: 'tag sm', hidden: true });

  function reset() {
    [taskP, filesP, fileP, inodeP, ttyP].forEach((p) => p.setHighlight(null));
    [aTF, aFd3, aFI, aID, aTty, aRedir, aDirA, aDirB].forEach((a) => a.setActive(false));
    aRedir.setVisible(false);
    aDirA.setVisible(false); aDirB.setVisible(false);
    dirA.setVisible(false); dirB.setVisible(false);
    [db0, db1].forEach((b) => b.setActive(false));
    hide(tReadPath, true);
  }

  const steps = [
    {
      title: 'open：一条指针链',
      text: 'open("a.txt") 后内核返回 fd 3。fd 只是 files_struct.fd_array 的下标 → 指向 struct file → 指向 struct inode → i_block 指向磁盘数据块。',
      cam: { pos: [1.2, 0.4, 24], target: [1.2, 0.4, 0] },
      enter() {
        reset();
        [aTF, aFd3, aFI, aID].forEach((a) => a.setActive(true));
        filesP.setHighlight('fd3');
        st.packet(aTF.curve, { color: C.proc, dur: 1.4, loop: true });
        st.packet(aFd3.curve, { color: C.io, dur: 1.2, delay: 0.25, loop: true });
        st.packet(aFI.curve, { color: C.fs, dur: 1.2, delay: 0.5, loop: true });
        st.packet(aID.curve, { color: C.fs, dur: 1.2, delay: 0.75, loop: true });
      },
    },
    {
      title: 'fd 是最小可用的整数（0、1、2 已占）',
      text: '进程启动时默认就有 0 标准输入、1 标准输出、2 标准错误。新打开的文件分配“当前最小可用的整数”，这里是 3。关闭后的 fd 编号会被复用。',
      cam: { pos: [-6.2, 0.9, 13], target: [-6.0, 0.9, 0] },
      enter() {
        reset();
        filesP.setHighlight('fd0');
        st.highlightSeq(filesP, ['fd0', 'fd1', 'fd2', 'fd3', 'fd4'], 0.85);
      },
    },
    {
      title: 'struct file 记这一次打开，inode 记文件本身',
      text: 'struct file 记录“这一次打开”的状态：f_pos 读写位置、f_flags 打开标志、f_op 操作函数表；struct inode 记录文件本身的属性（i_mode、i_size）和 i_block 数据块索引。',
      cam: { pos: [3.2, 0.9, 15.5], target: [3.2, 0.9, 0] },
      enter() {
        reset();
        [aTF, aFd3, aFI, aID].forEach((a) => a.setActive(true));
        fileP.setHighlight('pos');
        inodeP.setHighlight('block');
        st.packet(aFI.curve, { color: C.fs, dur: 1.2, loop: true });
        st.packet(aID.curve, { color: C.fs, dur: 1.2, delay: 0.4, loop: true });
      },
    },
    {
      title: 'read：数据怎么流动',
      text: 'read(fd, buf, n)：内核从 i_block 指向的数据块取出数据，经内核缓冲区拷贝到用户缓冲区，并把 f_pos 向后移动 n 个字节。',
      cam: { pos: [1.2, 0.4, 24], target: [1.2, 0.4, 0] },
      enter() {
        reset();
        [aTF, aFd3, aFI, aID].forEach((a) => a.setActive(true));
        fileP.setHighlight('pos');
        inodeP.setHighlight('block');
        db0.setActive(true);
        show(tReadPath, true);
        st.packet(readCurve, { color: C.io, dur: 2.6, loop: true, size: 0.24 });
      },
    },
    {
      title: 'dup2：重定向就是改指针',
      text: 'dup2(filefd, 1) 关闭 1 号 fd 原来的指向（终端），让它改指向 a.txt 的 struct file。之后 printf 的输出就走文件——这就是输出重定向。',
      cam: { pos: [-3.2, -1.2, 18.5], target: [-3.2, -1.0, 0] },
      enter() {
        reset();
        filesP.setHighlight('fd1');
        ttyP.setHighlight('tty');
        aTty.setActive(false);
        aRedir.setVisible(true);
        aRedir.setActive(true);
        st.packet(aRedir.curve, { color: C.ksys, dur: 1.5, loop: true });
      },
    },
    {
      title: '硬链接：多个目录项，同一个 inode',
      text: '文件名在目录项里，不在 inode 里。两个目录项可以指向同一个 inode，i_nlink 计数加 1；删除一个文件名只是删掉目录项并让计数减 1。',
      cam: { pos: [6.6, -1.8, 17], target: [6.6, -1.8, 0] },
      enter() {
        reset();
        dirA.setVisible(true); dirB.setVisible(true);
        dirA.setHighlight('da'); dirB.setHighlight('db');
        aDirA.setVisible(true); aDirB.setVisible(true);
        aDirA.setActive(true); aDirB.setActive(true);
        inodeP.setHighlight('nlink');
        st.packet(aDirA.curve, { color: C.fs, dur: 1.4, loop: true });
        st.packet(aDirB.curve, { color: C.fs, dur: 1.4, delay: 0.4, loop: true });
      },
    },
  ];

  return { cam: { pos: [1.2, 0.4, 24], target: [1.2, 0.4, 0] }, steps };
}

// ---------------------------------------------------------------------------
// 场景 5：Ext2 文件系统磁盘结构
// ---------------------------------------------------------------------------
function buildExt2(st) {
  const c = C.fs;

  // MBR 与分区
  const mbr = st.box({ pos: [-11.2, 1.7, 0], size: [1.7, 1.2, 1.0], color: C.ksys, opacity: 0.16 });
  const part = st.box({ pos: [-11.2, -0.4, 0], size: [1.7, 2.2, 1.0], color: c, opacity: 0.12 });
  st.tag([-11.2, 1.7, 0.65], 'MBR（512B）', { color: C.ksys, cls: 'tag sm' });
  st.tag([-11.2, -0.4, 0.65], '分区 1（ext2）', { color: c, cls: 'tag sm' });
  const aPart = st.arrow([[-10.3, -0.2, 0], [-8.6, 1.0, 0], [-4.9, 1.0, 0]], { color: c, active: false });

  // 块组内的块
  const blocks = [
    { id: 'boot', x: -4.2, w: 1.1, label: '引导块', color: '#7dd3fc' },
    { id: 'super', x: -2.6, w: 1.8, label: '超级块 Super', color: C.ksys },
    { id: 'gdt', x: -0.7, w: 1.4, label: 'GDT 块组描述符', color: C.ksys },
    { id: 'bbm', x: 0.9, w: 1.3, label: 'Block Bitmap', color: '#f2b65a' },
    { id: 'ibm', x: 2.4, w: 1.3, label: 'Inode Bitmap', color: '#f2b65a' },
    { id: 'itab', x: 4.1, w: 1.6, label: 'Inode Table', color: C.ipc },
    { id: 'data', x: 7.2, w: 3.6, label: 'Data Blocks（4KB）', color: c },
  ];
  const B = {};
  for (const b of blocks) {
    B[b.id] = st.box({ pos: [b.x, 1.0, 0], size: [b.w, 1.6, 1.2], color: b.color, opacity: 0.13 });
    st.tag([b.x, 2.35, 0], b.label, { color: b.color, cls: 'tag sm' });
  }
  st.tag([1.4, -0.55, 0], '一个块组 Group Block', { color: c, cls: 'tag sm' });

  // Inode 面板与目录项
  const inodeP = st.panel({
    pos: [3.0, -2.9, -0.5], width: 5.0, color: C.ipc, title: 'Inode（文件属性）',
    lines: [
      { id: 'mode', code: true, name: 'i_mode', desc: '类型 + 权限' },
      { id: 'size', code: true, name: 'i_size', desc: '文件大小' },
      { id: 'block', code: true, name: 'i_block[15]', desc: '数据块指针' },
      { id: 'links', code: true, name: 'i_links_count', desc: '引用计数' },
    ],
  });
  const dirP = st.panel({
    pos: [8.2, -2.9, -0.5], width: 4.4, color: c, title: '',
    lines: [{ id: 'dir', code: true, name: '目录项 a.txt', desc: '→ inode 12' }],
  });
  dirP.setVisible(false);

  const aInodeData = st.arrow([inodeP.anchor(2, 'right'), [6.2, -1.4, -0.3], [6.6, 0.2, 0]], { color: c, active: false });
  const aDirInode = st.arrow([dirP.anchor(0, 'left'), [6.3, -2.9, -0.3], inodeP.anchor(1, 'right')], { color: c, active: false });
  aDirInode.setVisible(false);

  // GDT → 位图 / inode 表
  const gBbm = st.arrow([[-0.7, 1.85, 0.4], [0.9, 2.05, 0.4]], { color: C.ksys, active: false });
  const gIbm = st.arrow([[-0.7, 1.85, 0.4], [1.6, 2.3, 0.4], [2.4, 2.05, 0.4]], { color: C.ksys, active: false });
  const gItab = st.arrow([[-0.7, 1.85, 0.4], [3.0, 2.45, 0.4], [4.1, 2.05, 0.4]], { color: C.ksys, active: false });

  const readCurve = st.curve([
    dirP.anchor(0, 'left'),
    [6.4, -2.9, -0.3],
    inodeP.anchor(1, 'right'),
    inodeP.anchor(2, 'right'),
    [6.6, 0.2, 0.2],
    [6.9, 1.0, 0.4],
  ]);

  function reset() {
    [mbr, part, inodeP, dirP].forEach((o) => o.setHighlight && o.setHighlight(null));
    [mbr, part].forEach((b) => b.setActive(false));
    Object.values(B).forEach((b) => b.setActive(false));
    [aPart, aInodeData, aDirInode, gBbm, gIbm, gItab].forEach((a) => a.setActive(false));
    aDirInode.setVisible(false);
    dirP.setVisible(false);
  }

  const steps = [
    {
      title: '从磁盘到分区',
      text: '磁盘最前面的 512 字节是 MBR：446 字节引导代码 + 64 字节分区表（4 个分区项）+ 2 字节结束标记。分区要使用，必须先格式化——这里格式化为 ext2 文件系统。',
      cam: { pos: [-6, 0.8, 22], target: [-6, 0.8, 0] },
      enter() {
        reset();
        mbr.setActive(true); part.setActive(true);
        aPart.setActive(true);
        st.packet(aPart.curve, { color: c, dur: 1.4, loop: true });
      },
    },
    {
      title: '一个分区 = 多个块组',
      text: 'ext2 把分区划分为若干块组 Group Block。每个块组依次是：引导块、超级块、块组描述符 GDT、Block Bitmap、Inode Bitmap、Inode Table、Data Blocks。',
      cam: { pos: [1.4, 1.0, 20], target: [1.4, 0.8, 0] },
      enter() {
        reset();
        const order = ['boot', 'super', 'gdt', 'bbm', 'ibm', 'itab', 'data'];
        order.forEach((id, i) => {
          st.after(0.15 + i * 0.65, () => B[id].setActive(true));
        });
      },
    },
    {
      title: '超级块与 GDT',
      text: '超级块记录整个文件系统的 inode 总数、block 总数、已用数量等全局信息；GDT 记录每个块组里位图、inode 表的起始块号和使用情况。',
      cam: { pos: [0.4, 1.0, 15], target: [0.4, 1.0, 0] },
      enter() {
        reset();
        B.super.setActive(true); B.gdt.setActive(true);
        B.bbm.setActive(true); B.ibm.setActive(true); B.itab.setActive(true);
        [gBbm, gIbm, gItab].forEach((a) => a.setActive(true));
        st.packet(gBbm.curve, { color: C.ksys, dur: 1.0, loop: true });
        st.packet(gIbm.curve, { color: C.ksys, dur: 1.0, delay: 0.3, loop: true });
        st.packet(gItab.curve, { color: C.ksys, dur: 1.0, delay: 0.6, loop: true });
      },
    },
    {
      title: '创建一个文件：分配 inode + 数据块 + 目录项',
      text: '写文件时：Inode Bitmap 找空闲 inode → Inode Table 填入 inode（属性 + i_block 指向数据块）→ Block Bitmap 找空闲块 → 写入 Data Blocks → 把目录项（文件名 → inode 号）写入目录的数据块。',
      cam: { pos: [1.6, 0.2, 20], target: [1.6, 0.2, 0] },
      enter() {
        reset();
        const seq = [
          [0.1, () => B.ibm.setActive(true)],
          [0.8, () => { B.itab.setActive(true); inodeP.setHighlight('block'); }],
          [1.5, () => B.bbm.setActive(true)],
          [2.2, () => B.data.setActive(true)],
          [2.9, () => {
            dirP.setVisible(true);
            dirP.setHighlight('dir');
            aDirInode.setVisible(true);
            aDirInode.setActive(true);
            inodeP.setHighlight('block');
            st.packet(aInodeData.curve, { color: c, dur: 1.3, loop: true });
          }],
        ];
        seq.forEach(([t, fn]) => st.after(t, fn));
      },
    },
    {
      title: '读取文件：目录项 → inode → 数据块',
      text: '文件名只在目录项里。内核按路径查目录项得到 inode 号 → 读取 Inode Table 中的 inode → 用 i_block[] 找到数据块 → 读出文件内容。',
      cam: { pos: [4.6, -0.8, 18], target: [4.6, -0.8, 0] },
      enter() {
        reset();
        dirP.setVisible(true);
        dirP.setHighlight('dir');
        aDirInode.setVisible(true); aDirInode.setActive(true);
        B.itab.setActive(true);
        inodeP.setHighlight('block');
        B.data.setActive(true);
        aInodeData.setActive(true);
        st.packet(readCurve, { color: c, dur: 2.4, loop: true, size: 0.24 });
      },
    },
  ];

  return { cam: { pos: [-2, 0.6, 24], target: [-2, 0.6, 0] }, steps };
}

// ---------------------------------------------------------------------------
// 场景 6：管道 IPC 与共享内存
// ---------------------------------------------------------------------------
function buildPipe(st) {
  const c = C.ipc;

  const parent = st.panel({
    pos: [-9.8, 1.8, 0], width: 4.2, color: c, title: '父进程',
    lines: [
      { id: 'p0', code: true, name: 'fd[0]', desc: '读端' },
      { id: 'p1', code: true, name: 'fd[1]', desc: '写端' },
    ],
  });
  const child = st.panel({
    pos: [9.8, 1.8, 0], width: 4.2, color: c, title: '子进程（fork 后）',
    lines: [
      { id: 'c0', code: true, name: 'fd[0]', desc: '读端' },
      { id: 'c1', code: true, name: 'fd[1]', desc: '写端' },
    ],
  });

  // 环形缓冲区：8 个槽
  const RCX = 0, RCY = 1.7, RR = 2.3;
  const slots = [];
  for (let k = 0; k < 8; k++) {
    const ang = -Math.PI / 2 + k * (Math.PI / 4);
    const x = RCX + Math.cos(ang) * RR;
    const y = RCY + Math.sin(ang) * RR;
    slots.push(st.box({ pos: [x, y, 0], size: [0.85, 0.6, 0.85], color: c, opacity: 0.14, edge: 0.65 }));
    slots[k].x = x; slots[k].y = y;
  }
  st.tag([RCX, 4.55, 0], 'pipe_inode_info：环形缓冲区', { color: c });
  st.tag([RCX, -1.25, 0], 'Buffer[16]：16 页 × 4KB（环形）', { color: c, cls: 'tag sm' });

  const pipeP = st.panel({
    pos: [0, -2.9, -0.5], width: 5.8, color: c, title: 'pipe_inode_info',
    lines: [
      { id: 'buffer', code: true, name: 'Buffer[16]', desc: '16 页 × 4KB 环形缓冲' },
      { id: 'ring', code: true, name: 'head / tail', desc: '写位置 / 读位置' },
      { id: 'wait', code: true, name: 'wait_queue', desc: '读 / 写阻塞与唤醒' },
      { id: 'size', code: true, name: 'pipe_size', desc: '默认 64KB' },
    ],
  });

  const aWrite = st.arrow([parent.anchor(1, 'right'), [-5.4, 2.8, 0], [-2.4, 1.7, 0]], { color: c, active: false });
  const aRead = st.arrow([[2.4, 1.7, 0], [5.4, 2.8, 0], child.anchor(0, 'left')], { color: c, active: false });
  st.tag([-4.9, 3.15, 0], 'write(fd[1])', { color: c, cls: 'tag sm' });
  st.tag([4.9, 3.15, 0], 'read(fd[0])', { color: c, cls: 'tag sm' });

  const tClosed = st.tag([-9.8, 3.2, 0], '写端已关闭', { color: '#ffd166', cls: 'tag sm', hidden: true });
  const tEof = st.tag([9.8, 3.2, 0], 'read() 返回 0（EOF）', { color: '#ffd166', cls: 'tag sm', hidden: true });

  // 共享内存演示（放在远处 x≈35，最后一步镜头飞过去）
  const SX = 35;
  const pA = st.panel({
    pos: [SX - 4.2, 2.4, 0], width: 4.0, color: C.mem, title: '进程 A 的页表',
    lines: [{ id: 'a', code: true, name: 'PTE[3]', desc: '→ 页框 7' }],
  });
  const pB = st.panel({
    pos: [SX - 4.2, -0.6, 0], width: 4.0, color: C.mem, title: '进程 B 的页表',
    lines: [{ id: 'b', code: true, name: 'PTE[3]', desc: '→ 页框 7' }],
  });
  const shmFrame = st.box({ pos: [SX + 3.6, 0.9, 0], size: [2.6, 2.4, 1.0], color: c, opacity: 0.16 });
  st.tag([SX + 3.6, 0.9, 0.7], '物理页框 7（共享）', { color: c });
  const aShA = st.arrow([pA.anchor(0, 'right'), [SX, 2.2, 0], [SX + 2.2, 1.4, 0]], { color: C.mem, active: false });
  const aShB = st.arrow([pB.anchor(0, 'right'), [SX, -0.4, 0], [SX + 2.2, 0.4, 0]], { color: C.mem, active: false });

  const writeSlots = [6, 7, 0];

  function reset() {
    parent.setHighlight(null); child.setHighlight(null); pipeP.setHighlight(null);
    [pA, pB].forEach((p) => p.setHighlight(null));
    [aWrite, aRead, aShA, aShB].forEach((a) => a.setActive(false));
    slots.forEach((s) => s.setActive(false));
    shmFrame.setActive(false);
    hide(tClosed, true); hide(tEof, true);
  }

  const steps = [
    {
      title: 'pipe()：内核里的一块缓冲区',
      text: 'pipe(fd) 让内核创建 pipe_inode_info——里面是一块环形缓冲区（Buffer[16]，每页 4KB）。同时给进程两个文件描述符：fd[0] 读端、fd[1] 写端。',
      cam: { pos: [-2.2, 0.8, 22], target: [-2.2, 0.6, 0] },
      enter() {
        reset();
        parent.setHighlight('p1');
        pipeP.setHighlight('buffer');
        aWrite.setActive(true);
        st.packet(aWrite.curve, { color: '#ffd166', dur: 1.5, loop: true });
      },
    },
    {
      title: 'fork 之后：父子共享同一个管道',
      text: 'fork 会复制父进程的文件描述符表：父子进程的 fd[0] / fd[1] 都指向同一个管道。所以匿名管道只能用于有亲缘关系的进程。',
      cam: { pos: [0, 1.0, 24], target: [0, 0.8, 0] },
      enter() {
        reset();
        child.setHighlight('c0');
        aWrite.setActive(true); aRead.setActive(true);
        st.packet(aWrite.curve, { color: '#ffd166', dur: 1.5, loop: true });
        st.packet(aRead.curve, { color: C.io, dur: 1.5, delay: 0.4, loop: true });
      },
    },
    {
      title: 'write：数据写进环形缓冲区',
      text: 'write(fd[1], ...) 把数据写入 Buffer 的 head 位置，然后 head 向后移动。缓冲区满且读端没关时，写操作会阻塞等待。',
      cam: { pos: [0, 0.8, 19], target: [0, 0.8, 0] },
      enter() {
        reset();
        parent.setHighlight('p1');
        pipeP.setHighlight('ring');
        aWrite.setActive(true);
        writeSlots.forEach((k, i) => {
          st.after(0.15 + i * 0.6, () => {
            st.packet(aWrite.curve, {
              color: '#ffd166', dur: 1.1, loop: false,
              onEnd: () => {
                slots[k].setActive(true);
                st.dot([slots[k].x, slots[k].y, 0.45], { color: '#ffd166', size: 0.18 });
              },
            });
          });
        });
      },
    },
    {
      title: 'read：从缓冲区读走数据',
      text: 'read(fd[0], ...) 从 tail 位置取走数据，tail 向后移动。缓冲区空且写端没关时，读操作会阻塞等待。',
      cam: { pos: [0, 0.8, 19], target: [0, 0.8, 0] },
      enter() {
        reset();
        child.setHighlight('c0');
        pipeP.setHighlight('ring');
        writeSlots.forEach((k) => {
          slots[k].setActive(true);
          st.dot([slots[k].x, slots[k].y, 0.45], { color: '#ffd166', size: 0.18 });
        });
        aRead.setActive(true);
        writeSlots.forEach((k, i) => {
          const curve = st.curve([
            [slots[k].x, slots[k].y, 0.45],
            [2.6, 2.4, 0.2],
            child.anchor(0, 'left'),
          ]);
          st.after(0.2 + i * 0.6, () => {
            st.packet(curve, {
              color: C.io, dur: 1.1, loop: false,
              onEnd: () => slots[k].setActive(false),
            });
          });
        });
      },
    },
    {
      title: '关闭写端：read 返回 0（EOF）',
      text: '所有写端关闭后，read 读完剩余数据再读返回 0（EOF）。反过来，如果所有读端都关闭，写端再写会收到 SIGPIPE 信号。',
      cam: { pos: [0, 0.8, 20], target: [0, 0.8, 0] },
      enter() {
        reset();
        parent.setHighlight('p1');
        show(tClosed, true);
        show(tEof, true);
        aRead.setActive(true);
        child.setHighlight('c0');
      },
    },
    {
      title: '对比：共享内存（最快的 IPC）',
      text: '共享内存：shmget 创建物理内存，shmat 把它映射进两个进程各自的页表——两个页表项指向同一个物理页框。进程直接读写同一块内存，不用拷贝，所以速度最快；但要自己用信号量做同步。',
      cam: { pos: [SX, 0.6, 18], target: [SX, 0.6, 0] },
      enter() {
        reset();
        pA.setHighlight('a'); pB.setHighlight('b');
        shmFrame.setActive(true);
        aShA.setActive(true); aShB.setActive(true);
        st.packet(aShA.curve, { color: C.mem, dur: 1.4, loop: true });
        st.packet(aShB.curve, { color: C.mem, dur: 1.4, delay: 0.4, loop: true });
      },
    },
  ];

  return { cam: { pos: [-2.2, 0.8, 22], target: [-2.2, 0.6, 0] }, steps };
}

// ---------------------------------------------------------------------------
// 场景 7：信号 —— 产生、保存、递达
// ---------------------------------------------------------------------------
function makeBitsGrid(st, { pos, size, color, label }) {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S; canvas.height = S;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false })
  );
  mesh.position.set(pos[0], pos[1], pos[2]);
  st.group.add(mesh);
  const draw = (set) => {
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = 'rgba(8,13,24,0.92)';
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = hexA(color, 0.7);
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, S - 4, S - 4);
    const pad = 16, gap = 5;
    const cell = (S - pad * 2 - gap * 7) / 8;
    for (let n = 1; n <= 64; n++) {
      const i = n - 1;
      const cx = pad + (i % 8) * (cell + gap);
      const cy = pad + Math.floor(i / 8) * (cell + gap);
      const on = set.includes(n);
      ctx.fillStyle = on ? color : 'rgba(30,45,70,0.85)';
      ctx.fillRect(cx, cy, cell, cell);
      ctx.fillStyle = on ? '#04070e' : 'rgba(140,162,196,0.75)';
      ctx.font = `${on ? '700' : '500'} ${Math.round(cell * 0.42)}px ${MONO_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), cx + cell / 2, cy + cell / 2 + 1);
    }
    tex.needsUpdate = true;
  };
  draw([]);
  st.tag(pos, label, { color, cls: 'tag sm' });
  return {
    mesh,
    setBits(arr) { draw(arr); },
    setActive(on) { mesh.material.opacity = on ? 1 : 0.55; },
  };
}

function buildSignal(st) {
  const c = C.sig;

  const sender = st.box({ pos: [-8.4, 4.0, 0], size: [3.6, 1.0, 0.8], color: c, opacity: 0.16 });
  st.tag([-8.4, 4.0, 0.55], 'kill(pid, SIGINT)', { color: c, cls: 'tag mono' });
  const proc = st.box({ pos: [-8.4, 0.8, 0], size: [3.6, 1.6, 0.8], color: C.proc, opacity: 0.14 });
  st.tag([-8.4, 0.8, 0.55], '进程用户态代码', { color: C.proc });
  const handler = st.box({ pos: [7.9, 0.8, 0], size: [3.8, 1.6, 0.8], color: C.ksys, opacity: 0.15 });
  st.tag([7.9, 0.8, 0.55], '信号处理函数 handler', { color: C.ksys });

  const signalP = st.panel({
    pos: [-1.8, 2.2, -0.5], width: 5.0, color: c, title: 'task_struct → signal',
    lines: [
      { id: 'blocked', code: true, name: 'sigset_t blocked', desc: '阻塞信号集' },
      { id: 'pending', code: true, name: 'sigset_t pending', desc: '未决信号集' },
      { id: 'handler', code: true, name: 'sighand->action[64]', desc: '处理函数表' },
    ],
  });

  const pendingGrid = makeBitsGrid(st, { pos: [3.0, 2.9, 0], size: 2.4, color: c, label: 'pending 未决位图（1~64）' });
  const blockedGrid = makeBitsGrid(st, { pos: [3.0, -0.5, 0], size: 2.4, color: '#ffd166', label: 'blocked 阻塞位图（1~64）' });

  const aSend = st.arrow([[-8.4, 3.45, 0.3], [-5.2, 2.6, -0.2], signalP.edge('left')], { color: c, active: false });
  st.tag([-5.8, 2.95, 0.2], '产生信号', { color: c, cls: 'tag sm' });
  const aPend = st.arrow([signalP.edge('right'), [1.75, 2.4, 0.1]], { color: c, active: false });
  const aExec = st.arrow([[4.3, 2.9, 0.3], [5.6, 2.0, 0.3], [6.6, 1.4, 0.3], [5.9, 0.8, 0.3]], { color: C.ksys, active: false });
  st.tag([5.6, 1.7, 0.2], '递达：执行 handler', { color: C.ksys, cls: 'tag sm' });
  const aReturn = st.arrow([[5.9, 0.0, 0.5], [1.0, -2.5, 0.5], [-6.4, -0.3, 0.5], [-6.4, 0.0, 0.3]], { color: C.mem, active: false });
  st.tag([0.6, -2.75, 0.4], 'sigreturn：返回内核态，恢复上下文', { color: C.mem, cls: 'tag sm' });

  function reset() {
    signalP.setHighlight(null);
    pendingGrid.setBits([]); blockedGrid.setBits([]);
    pendingGrid.setActive(false); blockedGrid.setActive(false);
    [aSend, aPend, aExec, aReturn].forEach((a) => a.setActive(false));
    [sender, proc, handler].forEach((b) => b.setActive(false));
  }

  const steps = [
    {
      title: '信号是什么',
      text: '信号是操作系统发给进程的异步通知，编号 1~64（31 个普通信号 + 31 个实时信号）。进程收到信号后有默认（SIG_DFL）、忽略（SIG_IGN）、自定义处理函数三种处理方式；SIGKILL、SIGSTOP 不能忽略或捕获。',
      cam: { pos: [0, 0.8, 22], target: [0, 0.6, 0] },
      enter() { reset(); signalP.setHighlight('handler'); },
    },
    {
      title: '产生：kill(pid, SIGINT)',
      text: '信号可以由 kill / raise / abort、终端按键（Ctrl+C 发 SIGINT、Ctrl+\\ 发 SIGQUIT）、软件条件（alarm 产生 SIGALRM）、硬件异常（除零 SIGFPE、越界 SIGSEGV）产生。',
      cam: { pos: [-3.2, 2.2, 19], target: [-3.2, 2.0, 0] },
      enter() {
        reset();
        signalP.setHighlight('pending');
        aSend.setActive(true);
        pendingGrid.setActive(true);
        st.packet(aSend.curve, { color: c, dur: 1.3, loop: true });
        st.after(1.0, () => pendingGrid.setBits([2]));
      },
    },
    {
      title: '保存：pending 未决位图',
      text: '内核为每个进程维护 pending 位图：收到但还没处理的信号记录在这里。普通信号只占 1 位、不排队（同一个信号送来多次也只记一次）；实时信号才会排队。图中第 2 位被置 1。',
      cam: { pos: [2.6, 2.6, 13.5], target: [2.6, 2.4, 0] },
      enter() {
        reset();
        signalP.setHighlight('pending');
        pendingGrid.setActive(true);
        pendingGrid.setBits([2]);
      },
    },
    {
      title: '阻塞：blocked 阻塞位图',
      text: 'sigprocmask 可以把信号加入 blocked（阻塞）集合。被阻塞的信号会一直停在 pending 里，暂时不递达——阻塞不等于忽略：解除阻塞后它仍会递达。',
      cam: { pos: [2.2, -0.6, 14.5], target: [2.2, 0.4, 0] },
      enter() {
        reset();
        signalP.setHighlight('blocked');
        pendingGrid.setActive(true);
        pendingGrid.setBits([2]);
        blockedGrid.setActive(true);
        blockedGrid.setBits([2]);
      },
    },
    {
      title: '解除阻塞：可以递达了',
      text: '内核在从内核态返回用户态之前，检查 pending & ~blocked：发现 SIGINT 可以递达，于是准备执行它对应的处理函数。',
      cam: { pos: [1.4, 0.6, 22], target: [1.4, 0.6, 0] },
      enter() {
        reset();
        signalP.setHighlight('pending');
        pendingGrid.setActive(true);
        pendingGrid.setBits([2]);
        blockedGrid.setActive(true);
        blockedGrid.setBits([]);
        aPend.setActive(true);
        aExec.setActive(true);
        handler.setActive(true);
        st.packet(aExec.curve, { color: C.ksys, dur: 1.8, loop: true });
      },
    },
    {
      title: '执行 handler，再 sigreturn',
      text: '进程回到用户态执行 handler；handler 返回时通过 sigreturn 回到内核态，恢复被信号打断的上下文，进程继续往下执行。',
      cam: { pos: [0.4, 0.2, 22], target: [0.4, 0.2, 0] },
      enter() {
        reset();
        signalP.setHighlight('handler');
        pendingGrid.setActive(true);
        pendingGrid.setBits([]);
        blockedGrid.setActive(true);
        blockedGrid.setBits([]);
        handler.setActive(true);
        aReturn.setActive(true);
        st.packet(aReturn.curve, { color: C.mem, dur: 2.4, loop: true, size: 0.24 });
      },
    },
  ];

  return { cam: { pos: [0, 0.8, 22], target: [0, 0.6, 0] }, steps };
}

// ---------------------------------------------------------------------------
// 场景 8：线程与互斥锁
// ---------------------------------------------------------------------------
function buildThread(st) {
  const c = C.thread;

  const frame = st.box({ pos: [-3.6, 0.2, 0], size: [8.6, 6.4, 2.0], color: c, opacity: 0.04, edge: 0.35 });
  st.tag([-3.6, 3.75, 0], '进程（共享地址空间）', { color: c });
  const tA = st.box({ pos: [-5.4, 1.7, 0], size: [3.0, 1.2, 1.0], color: c, opacity: 0.15 });
  const tB = st.box({ pos: [-5.4, -1.3, 0], size: [3.0, 1.2, 1.0], color: c, opacity: 0.15 });
  st.tag([-5.4, 2.45, 0.6], '线程 A（独立栈 / 寄存器 / TID）', { color: c, cls: 'tag sm' });
  st.tag([-5.4, -0.55, 0.6], '线程 B（独立栈 / 寄存器 / TID）', { color: c, cls: 'tag sm' });
  const shared = st.box({ pos: [-1.2, 0.2, 0], size: [2.6, 3.6, 1.0], color: C.proc, opacity: 0.1 });
  st.tag([-1.2, -1.9, 0.6], '共享：代码 / 数据 / 堆 / fd 表', { color: C.proc, cls: 'tag sm' });

  const countBox = st.box({ pos: [4.6, 1.6, 0], size: [3.2, 1.4, 1.0], color: C.io, opacity: 0.15 });
  st.tag([4.6, 2.5, 0.6], '临界资源：共享变量 count', { color: C.io, cls: 'tag sm' });
  const countTag = st.tag([4.6, 1.1, 0.6], 'count = 0', { color: C.io });
  const lockBox = st.box({ pos: [4.6, -1.8, 0], size: [3.2, 1.2, 1.0], color: C.ksys, opacity: 0.15 });
  st.tag([4.6, -1.0, 0.6], '互斥锁 mutex', { color: C.ksys, cls: 'tag sm' });
  const lockTag = st.tag([4.6, -2.0, 0.6], 'mutex = 0（未加锁）', { color: C.ksys });
  const waitTag = st.tag([4.6, -3.0, 0.6], '线程 B 尝试加锁 → 失败，阻塞等待', { color: C.sig, cls: 'tag sm', hidden: true });
  const condTag = st.tag([1.4, -1.6, 0.6], '同步：条件变量 wait / signal', { color: C.thread, cls: 'tag sm', hidden: true });

  const aA = st.arrow([[-3.9, 1.9, 0.4], [-0.4, 2.6, 0.4], [1.2, 1.6, 0.4], [2.95, 1.6, 0.4]], { color: c, active: false });
  const aB = st.arrow([[-3.9, -1.1, 0.4], [-0.4, -1.9, 0.4], [1.2, 1.2, 0.4], [2.95, 1.6, 0.4]], { color: C.sig, active: false });
  st.tag([-1.0, 3.15, 0.3], '线程 A', { color: c, cls: 'tag sm' });
  st.tag([-1.0, -2.55, 0.3], '线程 B', { color: C.sig, cls: 'tag sm' });

  function reset() {
    [tA, tB, shared, countBox, lockBox].forEach((b) => b.setActive(false));
    [aA, aB].forEach((a) => a.setActive(false));
    countTag.textContent = 'count = 0';
    lockTag.textContent = 'mutex = 0（未加锁）';
    hide(waitTag, true); hide(condTag, true);
  }

  const steps = [
    {
      title: '线程共享什么、独立什么',
      text: '线程是进程内的执行流，是 CPU 调度的基本单位。同一进程的线程共享地址空间、堆、全局变量和文件描述符表；每个线程有自己的栈、寄存器、线程 ID 和 errno。',
      cam: { pos: [-2.6, 0.2, 22], target: [-2.6, 0.2, 0] },
      enter() {
        reset();
        tA.setActive(true); tB.setActive(true); shared.setActive(true);
      },
    },
    {
      title: '竞态：读-改-写被切走',
      text: '两个线程同时对 count 做 ++：A 读到 0、B 也读到 0；A 写回 1；B 再写回 1 —— 两次 ++ 结果却只加了 1，这就是竞态条件。',
      cam: { pos: [0.6, 0.6, 22], target: [0.6, 0.6, 0] },
      enter() {
        reset();
        aA.setActive(true); aB.setActive(true);
        st.packet(aA.curve, { color: c, dur: 1.6, loop: true });
        st.packet(aB.curve, { color: C.sig, dur: 1.6, loop: true });
        countTag.textContent = 'count = 0';
        st.after(0.9, () => { countTag.textContent = 'A 读到 0，B 也读到 0'; });
        st.after(1.8, () => { countTag.textContent = 'A 写回：count = 1'; });
        st.after(2.7, () => { countTag.textContent = 'B 写回：count = 1（覆盖！）'; });
      },
    },
    {
      title: '加锁：原子交换 xchg',
      text: '互斥锁本质是一个内存变量。线程 A 执行原子交换 xchg(&mutex, 1)，把 0 换成 1 成功进入临界区；线程 B 再交换时读到 1，加锁失败，阻塞等待。',
      cam: { pos: [1.2, -0.4, 22], target: [1.2, -0.2, 0] },
      enter() {
        reset();
        tA.setActive(true); lockBox.setActive(true); countBox.setActive(true);
        countTag.textContent = 'count = 0';
        st.after(0.5, () => { lockTag.textContent = 'mutex = 1（线程 A 已加锁）'; show(waitTag, true); });
        aA.setActive(true);
        st.packet(aA.curve, { color: c, dur: 1.5, loop: true });
      },
    },
    {
      title: '解锁与唤醒',
      text: '线程 A 离开临界区，执行 unlock 把 mutex 置回 0 并唤醒等待的线程 B；B 交换成功（mutex 变成 1），进入临界区。',
      cam: { pos: [1.2, -0.6, 22], target: [1.2, -0.4, 0] },
      enter() {
        reset();
        tB.setActive(true); lockBox.setActive(true); countBox.setActive(true);
        countTag.textContent = 'count = 1';
        lockTag.textContent = 'mutex = 0（A 解锁）';
        st.after(0.4, () => {
          lockTag.textContent = 'mutex = 1（线程 B 加锁）';
          waitTag.textContent = '线程 B 被唤醒，进入临界区';
          show(waitTag, true);
        });
        aB.setActive(true);
        st.after(0.4, () => st.packet(aB.curve, { color: C.sig, dur: 1.5, loop: true }));
      },
    },
    {
      title: '互斥 vs 同步',
      text: '互斥：保证同一时刻只有一个线程访问临界资源（互斥锁）。同步：保证线程按顺序执行——条件不成立就等待，条件成立时被 signal 唤醒（条件变量）。',
      cam: { pos: [0.6, 0.2, 22], target: [0.6, 0.2, 0] },
      enter() {
        reset();
        tA.setActive(true); tB.setActive(true); shared.setActive(true);
        aA.setActive(true); aB.setActive(true);
        st.after(0.1, () => show(condTag, true));
        st.packet(aA.curve, { color: c, dur: 1.7, loop: true });
        st.packet(aB.curve, { color: C.sig, dur: 1.7, delay: 0.5, loop: true });
      },
    },
  ];

  return { cam: { pos: [-2.6, 0.2, 22], target: [-2.6, 0.2, 0] }, steps };
}

// ---------------------------------------------------------------------------
// 场景清单
// ---------------------------------------------------------------------------
export const SCENES = [
  { id: 'task', title: '进程与 task_struct', color: C.proc, build: buildTask },
  { id: 'addr', title: '地址空间与 mm_struct', color: C.mem, build: buildAddr },
  { id: 'paging', title: '页表映射与缺页', color: C.mem, build: buildPaging },
  { id: 'fileio', title: '文件 IO 指针链', color: C.io, build: buildFileIO },
  { id: 'ext2', title: 'Ext2 文件系统', color: C.fs, build: buildExt2 },
  { id: 'pipe', title: '管道与共享内存', color: C.ipc, build: buildPipe },
  { id: 'signal', title: '信号：产生·保存·递达', color: C.sig, build: buildSignal },
  { id: 'thread', title: '线程与互斥锁', color: C.thread, build: buildThread },
];
