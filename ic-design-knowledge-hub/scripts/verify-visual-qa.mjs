/**
 * @fileoverview Automated Round 5 Visual & Structural QA gate for IC Design Knowledge Hub.
 * Verifies all 24 chapters render bespoke SVGs in ZH/EN (zero Han in EN),
 * quiz drawer is collapsed by default, and zero Emoji / external CDN links exist.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');

function main() {
  const sandbox = {};
  sandbox.window = sandbox;

  for (const rel of ['js/svg-frontend.js', 'js/svg-backend.js', 'js/diagrams.js']) {
    const src = fs.readFileSync(path.join(HUB_ROOT, rel), 'utf8');
    vm.runInNewContext(src, sandbox, { filename: rel });
  }

  let okZh = 0;
  let okEn = 0;
  let enHan = 0;
  for (let i = 1; i <= 24; i += 1) {
    const id = 'ch' + String(i).padStart(2, '0');
    const sZh = sandbox.IcDiagrams.renderChapterDiagram(id, { type: 'schematic', title: id, caption: 'cap' }, 'zh');
    const sEn = sandbox.IcDiagrams.renderChapterDiagram(id, { type: 'schematic', title: id, caption: 'cap' }, 'en');
    if (sZh.includes('<svg')) okZh += 1;
    if (sEn.includes('<svg')) okEn += 1;
    if (/\p{Script=Han}/u.test(sEn)) enHan += 1;
  }

  const html = fs.readFileSync(path.join(HUB_ROOT, 'index.html'), 'utf8');
  const feSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/svg-frontend.js'), 'utf8');
  const beSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/svg-backend.js'), 'utf8');
  const quizCollapsed = /<details\s+id="quiz-drawer"[^>]*>/.test(html)
    && !/<details\s+id="quiz-drawer"[^>]*\bopen\b/.test(html);
  const hasEmoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html + feSrc + beSrc);
  const cdnCount = (html.match(/https?:\/\//g) || []).length;

  const summary = { okZh, okEn, enHan, quizCollapsed, hasEmoji, cdnCount };
  console.log(JSON.stringify(summary, null, 2));

  if (okZh !== 24 || okEn !== 24 || enHan !== 0 || !quizCollapsed || hasEmoji || cdnCount > 0) {
    process.exit(2);
  }
}

main();
