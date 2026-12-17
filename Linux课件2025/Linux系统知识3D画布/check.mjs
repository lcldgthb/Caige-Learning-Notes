// 校验：场景清单、构建产物
import { SCENES } from './src/scenes.js';
import { existsSync, statSync } from 'node:fs';

const errors = [];
const ids = new Set();
for (const s of SCENES) {
  if (ids.has(s.id)) errors.push(`重复场景 id: ${s.id}`);
  ids.add(s.id);
  if (typeof s.build !== 'function') errors.push(`场景 ${s.id} 缺少 build 函数`);
  if (!s.title) errors.push(`场景 ${s.id} 缺少标题`);
}
console.log(`场景数: ${SCENES.length}`);
SCENES.forEach((s, i) => console.log(`  ${i + 1}. ${s.title}（${s.id}）`));

const dist = 'dist/Linux系统编程3D画布.html';
if (!existsSync(dist)) errors.push('构建产物不存在，请先运行 node build.mjs');
else console.log(`单文件产物: ${dist}（${(statSync(dist).size / 1024).toFixed(0)} KB）`);

if (errors.length) {
  console.error('\n发现问题:');
  errors.forEach((e) => console.error(' - ' + e));
  process.exit(1);
}
console.log('\n校验通过 ✓');
