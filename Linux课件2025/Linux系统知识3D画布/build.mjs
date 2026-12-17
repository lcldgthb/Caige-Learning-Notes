// 构建脚本：把 Three.js + 应用源码 + CSS 内联成一个可离线双击打开的 HTML
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');

const result = await build({
  entryPoints: [join(src, 'app.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['es2020'],
  write: false,
  legalComments: 'none',
  logLevel: 'warning',
});

const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\/script');
const css = readFileSync(join(src, 'style.css'), 'utf8');
const tpl = readFileSync(join(src, 'template.html'), 'utf8');

const html = tpl.replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => js);

mkdirSync(join(root, 'dist'), { recursive: true });
const out = join(root, 'dist', 'Linux系统编程3D画布.html');
writeFileSync(out, html, 'utf8');
console.log(`构建完成: ${out}`);
console.log(`单文件大小: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
