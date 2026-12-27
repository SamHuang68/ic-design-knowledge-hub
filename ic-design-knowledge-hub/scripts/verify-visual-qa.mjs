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

  for (const rel of ['js/svg-frontend.js', 'js/svg-backend.js', 'js/stage-figures-fe.js', 'js/stage-figures-be.js', 'js/eda-snippets.js', 'js/chapter-scenarios.js', 'js/signoff-checklist.js', 'js/svg-inspector.js', 'js/diagrams.js']) {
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
  const stageFigDoubleEscaped = stageFigEnList.filter((s) => /&amp;amp;/.test(s.svg || '')).length;

  // 2c. Verify 24/24 Industry EDA Snippets in ZH & EN + Syntax Highlighter + 18-Gate Signoff Checklist
  const snippetIds = Array.from({ length: 24 }, (_, idx) => 'ch' + String(idx + 1).padStart(2, '0'));
  const snippetZhCount = snippetIds.filter((id) => Boolean(sandbox.IcEdaSnippets.getSnippet(id, 'zh'))).length;
  const snippetEnList = snippetIds.map((id) => sandbox.IcEdaSnippets.getSnippet(id, 'en')).filter(Boolean);
  const snippetEnHan = snippetEnList.filter((s) => /\p{Script=Han}/u.test(JSON.stringify(s))).length;
  const snippetListCount = sandbox.IcEdaSnippets.listSnippets('en').length;
  const highlightCodeReady = Boolean(
    sandbox.IcEdaSnippets.highlightCode &&
    sandbox.IcEdaSnippets.highlightCode('module a; // comment').includes('code-line')
  );
  const signoffGateCount = sandbox.IcSignoffChecklist ? sandbox.IcSignoffChecklist.getGateCount() : 0;
  const casesZh = sandbox.IcChapterScenarios ? sandbox.IcChapterScenarios.listCases('zh') : [];
  const casesEn = sandbox.IcChapterScenarios
    ? casesZh.map((c) => sandbox.IcChapterScenarios.getCase(c.chapterId, 'en')).filter(Boolean)
    : [];
  const caseEnHan = casesEn.filter((c) => /\p{Script=Han}/u.test(JSON.stringify(c))).length;
  const inspectorReady = Boolean(sandbox.IcSvgInspector && typeof sandbox.IcSvgInspector.init === 'function');

  // 3. Verify static compliance & collapsed quiz drawer
  const html = fs.readFileSync(path.join(HUB_ROOT, 'index.html'), 'utf8');
  const allJs = ['js/svg-frontend.js', 'js/svg-backend.js', 'js/eda-snippets.js', 'js/chapter-scenarios.js', 'js/signoff-checklist.js', 'js/svg-inspector.js', 'js/diagrams.js', 'js/toolchain.js', 'js/calculators.js', 'js/search-palette.js', 'js/app.js']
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
    stageFigDoubleEscaped,
    snippetZhCount,
    snippetEnCount: snippetEnList.length,
    snippetListCount,
    snippetEnHan,
    highlightCodeReady,
    signoffGateCount,
    caseZhCount: casesZh.length,
    caseEnCount: casesEn.length,
    caseEnHan,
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
    stageFigDoubleEscaped !== 0 ||
    snippetZhCount !== 24 ||
    snippetEnList.length !== 24 ||
    snippetListCount !== 24 ||
    snippetEnHan !== 0 ||
    !highlightCodeReady ||
    signoffGateCount !== 18 ||
    casesZh.length !== 12 ||
    casesEn.length !== 12 ||
    caseEnHan !== 0 ||
    !inspectorReady ||
    !quizCollapsed ||
    hasEmoji ||
    cdnCount > 0
  ) {
    process.exit(2);
  }
}

main();
