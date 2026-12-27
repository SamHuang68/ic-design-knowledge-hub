/**
 * @fileoverview Automated Stage 4 Visual, Bilingual & Zero-Downgrade QA Gate
 * for IC Design Knowledge Hub v1.4.0.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');

function main() {
  const sandbox = { console };
  sandbox.window = sandbox;

  for (const rel of ['js/svg-frontend.js', 'js/svg-backend.js', 'js/stage-figures-fe.js', 'js/stage-figures-be.js', 'js/eda-snippets.js', 'js/svg-inspector.js', 'js/diagrams.js']) {
    const src = fs.readFileSync(path.join(HUB_ROOT, rel), 'utf8');
    vm.runInNewContext(src, sandbox, { filename: rel });
  }

  // 1. Verify all 24 chapters have bespoke SVGs in ZH & EN (zero Han in EN)
  let okZh = 0;
  let okEn = 0;
  let enHan = 0;
  const uniqueEnSvgs = new Set();
  for (let i = 1; i <= 24; i += 1) {
    const id = 'ch' + String(i).padStart(2, '0');
    const sZh = sandbox.IcDiagrams.renderChapterDiagram(id, { type: 'schematic', title: id, caption: 'cap' }, 'zh');
    const sEn = sandbox.IcDiagrams.renderChapterDiagram(id, { type: 'schematic', title: id, caption: 'cap' }, 'en');
    if (sZh.includes('<svg')) okZh += 1;
    if (sEn.includes('<svg')) {
      okEn += 1;
      uniqueEnSvgs.add(sEn.replace(/<div class="diagram-head-bar">[\s\S]*?<\/div>/, ''));
    }
    if (/\p{Script=Han}/u.test(sEn)) enHan += 1;
  }

  // 2. Verify IPO Strip & PPA Bars helpers
  const ipoOk = sandbox.IcDiagrams.renderHandoffStrip(
    { upstreamInputs: ['Spec'], downstreamOutputs: ['RTL'], keyFormats: ['.sv'] },
    [{ step: '1. Arch', detail: 'd' }],
    'en'
  ).includes('<svg');
  const ppaOk = sandbox.IcDiagrams.renderPpaBars(
    [{ option: 'Opt A', performance: 'High', power: 'Low', area: 'Medium' }],
    'en'
  ).includes('ppa-vis-card');

  // 2b. Verify all 10 Stage Example Figures in ZH & EN (zero Han in EN)
  const feZh = sandbox.IcStageFiguresFE.getStages('zh');
  const beZh = sandbox.IcStageFiguresBE.getStages('zh');
  const feEn = sandbox.IcStageFiguresFE.getStages('en');
  const beEn = sandbox.IcStageFiguresBE.getStages('en');
  const stageFigZh = feZh.concat(beZh).filter((s) => s.svg && s.svg.includes('<svg')).length;
  const stageFigEnList = feEn.concat(beEn);
  const stageFigEn = stageFigEnList.filter((s) => s.svg && s.svg.includes('<svg')).length;
  const stageFigEnHan = stageFigEnList.filter((s) => /\p{Script=Han}/u.test(JSON.stringify(s))).length;

  // 2c. Verify 16 Industry EDA Snippets in ZH & EN
  const snippetIds = [
    'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch12',
    'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch19', 'ch20', 'ch23',
  ];
  const snippetZhCount = snippetIds.filter((id) => Boolean(sandbox.IcEdaSnippets.getSnippet(id, 'zh'))).length;
  const snippetEnList = snippetIds.map((id) => sandbox.IcEdaSnippets.getSnippet(id, 'en')).filter(Boolean);
  const snippetEnHan = snippetEnList.filter((s) => /\p{Script=Han}/u.test(JSON.stringify(s))).length;
  const snippetListCount = sandbox.IcEdaSnippets.listSnippets('en').length;
  const inspectorReady = Boolean(sandbox.IcSvgInspector && typeof sandbox.IcSvgInspector.init === 'function');

  // 3. Verify static compliance & collapsed quiz drawer
  const html = fs.readFileSync(path.join(HUB_ROOT, 'index.html'), 'utf8');
  const allJs = ['js/svg-frontend.js', 'js/svg-backend.js', 'js/eda-snippets.js', 'js/svg-inspector.js', 'js/diagrams.js', 'js/toolchain.js', 'js/calculators.js', 'js/search-palette.js', 'js/app.js']
    .map((f) => fs.readFileSync(path.join(HUB_ROOT, f), 'utf8'))
    .join('\n');

  const quizCollapsed = /<details\s+id="quiz-drawer"[^>]*>/.test(html)
    && !/<details\s+id="quiz-drawer"[^>]*\bopen\b/.test(html);
  const hasEmoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html + allJs);
  const cdnCount = (html.match(/https?:\/\//g) || []).length;
  const toolchainHasSvg = fs.readFileSync(path.join(HUB_ROOT, 'js/toolchain.js'), 'utf8').includes('<svg');
  const calcHasSvg = fs.readFileSync(path.join(HUB_ROOT, 'js/calculators.js'), 'utf8').includes('<svg');

  const summary = {
    okZh,
    okEn,
    uniqueSvgCount: uniqueEnSvgs.size,
    enHan,
    ipoOk,
    ppaOk,
    toolchainHasSvg,
    calcHasSvg,
    stageFigZh,
    stageFigEn,
    stageFigEnHan,
    snippetZhCount,
    snippetEnCount: snippetEnList.length,
    snippetListCount,
    snippetEnHan,
    inspectorReady,
    quizCollapsed,
    hasEmoji,
    cdnCount,
  };
  console.log(JSON.stringify(summary, null, 2));

  if (
    okZh !== 24 ||
    okEn !== 24 ||
    uniqueEnSvgs.size !== 24 ||
    enHan !== 0 ||
    !ipoOk ||
    !ppaOk ||
    !toolchainHasSvg ||
    !calcHasSvg ||
    stageFigZh !== 10 ||
    stageFigEn !== 10 ||
    stageFigEnHan !== 0 ||
    snippetZhCount !== 16 ||
    snippetEnList.length !== 16 ||
    snippetListCount !== 16 ||
    snippetEnHan !== 0 ||
    !inspectorReady ||
    !quizCollapsed ||
    hasEmoji ||
    cdnCount > 0
  ) {
    process.exit(2);
  }
}

main();
