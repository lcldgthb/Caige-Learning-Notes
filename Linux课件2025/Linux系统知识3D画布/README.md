# Linux 系统编程 · 3D 机制演示

用 3D 场景把 Linux 系统编程的核心机制“演”出来：进程与 `task_struct` 的组成、地址空间各段与 `mm_struct` 字段、页表映射到物理页框（含缺页）、文件 IO 的指针链（fd → struct file → inode → 数据块）、Ext2 磁盘结构、管道环形缓冲与共享内存、信号位图产生→保存→递达、线程互斥锁的加锁/等待/唤醒。

单文件、完全离线：双击 `dist/Linux系统编程3D画布.html` 用 Chrome / Edge 打开即可。

## 八个章节（顶部导航或数字键 1–8 切换）

| # | 章节 | 演示内容 |
|---|---|---|
| 1 | 进程与 task_struct | 进程 = `task_struct` + 代码/数据；PCB 9 个字段；`mm` / `files` / `signal` 三个指针连到三个结构；fork 复制 PCB；exec 替换程序 |
| 2 | 地址空间与 mm_struct | 0~4GB 竖向地址柱：text / data / bss / heap / mmap / stack / 内核空间；堆↑栈↓；`mm_struct` 各字段与区间一一对应；32 位虚拟地址 10+10+12 拆分；pgd 指向页目录 |
| 3 | 页表映射与缺页 | 虚拟页 → 页目录 → 页表 → 物理页框（4×3 页框网格）；数据包沿路径流动；访问未映射页触发缺页异常 → 分配空闲页框 → 补页表项 |
| 4 | 文件 IO 指针链 | `task_struct` → `files_struct.fd_array`（0/1/2/3 最小可用 fd）→ `struct file` → `struct inode` → 数据块；read 数据流；dup2 重定向；硬链接两个目录项指向同一 inode |
| 5 | Ext2 文件系统 | MBR 512B 与分区；块组：引导块、超级块、GDT、Block/Inode Bitmap、Inode Table、Data Blocks；创建文件的分配顺序；读取文件：目录项 → inode → 数据块 |
| 6 | 管道与共享内存 | 父子进程 fd[0]/fd[1] → 内核 `pipe_inode_info` 环形缓冲（8 槽示意）；write 写入、read 读出、关闭写端 EOF；远处演示共享内存：两个页表指向同一物理页框 |
| 7 | 信号：产生·保存·递达 | kill(pid, SIGINT) 产生信号；`pending` / `blocked` 8×8 位图（1~64 号信号）；阻塞暂不递达；解除阻塞后执行 handler；sigreturn |
| 8 | 线程与互斥锁 | 进程框内两线程共享地址空间/堆/fd 表、各自独立栈；竞态（count 覆盖）；xchg 原子加锁、阻塞等待、解锁唤醒；互斥 vs 同步 |

每个章节由多个**步骤**组成：每步有说明文字、3D 高亮、数据包沿箭头流动、镜头飞行；支持上一步 / 下一步 / 自动播放。

## 交互速查

| 操作 | 效果 |
|---|---|
| 左键拖拽 | 旋转 3D 场景 |
| 滚轮 | 缩放 |
| 右键拖拽 | 平移 |
| 顶部章节按钮 / 数字键 1–8 | 切换章节 |
| `←` / `→` 或底部按钮 | 上一步 / 下一步 |
| 空格 | 自动播放 / 暂停（每步约 5 秒） |
| `R` | 重置本场景视角 |

URL 直达：`?scene=task&step=3`、`?scene=pipe&step=5`、`&auto=1`（章节 id：task / addr / paging / fileio / ext2 / pipe / signal / thread）。

## 目录结构

```
Linux系统知识3D画布/
├─ src/
│  ├─ kit.js         3D 工具箱：文字面板（可高亮行）、3D 盒子、曲线箭头、数据包、HTML 标签、时间线定时器、相机飞行
│  ├─ scenes.js      八个章节场景：所有 3D 对象与每步的动画脚本
│  ├─ app.js         渲染器、章节/步骤调度、顶部导航与底部步骤面板、自动播放、键盘
│  ├─ style.css      界面样式
│  ├─ template.html  页面骨架
│  └─ data.js        V1 知识图谱的数据文件（V2 已不使用，保留备查）
├─ build.mjs         esbuild 打包 + 内联 → 单文件 HTML
├─ check.mjs         校验场景清单与构建产物
├─ shot.sh           无头 Chrome 截图脚本（开发自检用）
├─ shots/            开发过程中的验证截图
├─ dist/
│  └─ Linux系统编程3D画布.html   ← 最终课件（双击打开）
└─ package.json
```

## 怎么改 / 加内容

- 每个章节是一个函数（如 `buildTask(st)`），返回 `{ cam, steps }`：
  - `st.panel({ pos, width, title, lines })`：结构体面板，`setHighlight(行 id)` 高亮某行，`anchor(i, 'left'|'right')` 取某行的世界坐标（给箭头用）。
  - `st.box({ pos, size, color })`：3D 盒子，`setActive(true)` 高亮。
  - `st.arrow([点...], { color })`：3D 曲线箭头，`setActive(true/false)` 切换亮/暗，`.curve` 可喂给数据包。
  - `st.packet(curve, { color, dur, loop })`：沿曲线流动的数据包（步骤切换自动清除）。
  - `st.tag(pos, text, { color, hidden })`：跟随 3D 位置的 HTML 标签；`hidden` 时后续用 `el.classList.remove('hide')` 显示。
  - `st.after(sec, fn)`：延时执行；`st.cycle(sec, fn)`：循环回调（步骤切换自动清除）。
  - `st.camera(pos, target)`：镜头飞行。
- 步骤：`{ title, text, cam: { pos, target }, enter(st) { ... } }`。`enter` 内先恢复该步需要的可见性/高亮状态，再启动该步动画（每一步自包含，可前后跳转）。
- 修改后在工程目录运行 `node check.mjs` 与 `node build.mjs` 重新生成单文件。

## 验证记录

- 八个章节全部通过无头 Chrome 加载检查（无控制台报错）。
- 已截图验证的关键步骤：task 第一步 / 三指针 / fork / exec，addr 全貌 / mm_struct 字段联动，paging 查页目录 / 查页表 / 缺页分配，fileio open 链 / read 数据流，ext2 创建文件，pipe write / read / 共享内存，signal 保存 pending，thread 竞态 / 加锁，见 `shots/v2-*.png`。

## 内容来源

- `Linux系统复习导图.png`（task_struct / mm_struct / files_struct / pipe_inode_info / runqueue 等结构与字段）
- `Linux系统编程markdown格式/` 1~11 讲课件（进程、地址空间、IO、Ext 文件系统、进程间通信、信号、线程互斥与同步）
- 第一版范围为 Linux 系统编程，未包含网络编程。
