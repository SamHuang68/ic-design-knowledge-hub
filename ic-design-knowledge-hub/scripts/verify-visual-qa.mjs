/**
 * @fileoverview Automated Stage 4 Visual, Bilingual & Zero-Downgrade QA Gate
 * for IC Design Knowledge Hub v2.52.0.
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

  for (const rel of ['js/svg-frontend.js', 'js/svg-backend.js', 'js/stage-figures-fe.js', 'js/stage-figures-be.js', 'js/stage-figures-view.js', 'js/eda-snippets.js', 'js/chapter-scenarios.js', 'js/signoff-checklist.js', 'js/svg-inspector.js', 'js/diagrams.js', 'js/home-view.js']) {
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
  // Bars must follow the stated level (low < moderate < high) and skip free-form sentences
  const ppaHtml = sandbox.IcDiagrams.renderPpaBars(
    [
      { option: 'Opt A', performance: '高頻設計', power: '低（說明）', area: '小' },
      { option: 'Opt B', performance: '面積小', power: '中等', area: '見說明' },
      { option: 'Opt C', performance: '延遲低', power: '極高，說明', area: '大（說明）' },
    ],
    'en'
  );
  const ppaWidths = (cls) => Array.from(ppaHtml.matchAll(new RegExp(`${cls}" style="width:(\\d+)%`, 'g')), (m) => Number(m[1]));
  const ppaPower = ppaWidths('ppa-pwr');
  const ppaOk = ppaHtml.includes('ppa-vis-card')
    && ppaWidths('ppa-perf').length === 0
    && ppaWidths('ppa-area').length === 2
    && ppaPower.length === 3 && ppaPower[0] < ppaPower[1] && ppaPower[1] < ppaPower[2]
    && !/\p{Script=Han}/u.test(ppaHtml);

  // 2b. Verify all 10 Stage Example Figures in ZH & EN (zero Han in EN)
  const feZh = sandbox.IcStageFiguresFE.getStages('zh');
  const beZh = sandbox.IcStageFiguresBE.getStages('zh');
  const feEn = sandbox.IcStageFiguresFE.getStages('en');
  const beEn = sandbox.IcStageFiguresBE.getStages('en');
  const stageFigZh = feZh.concat(beZh).filter((s) => s.svg && s.svg.includes('<svg')).length;
  const stageFigEnList = feEn.concat(beEn);
  const stageFigEn = stageFigEnList.filter((s) => s.svg && s.svg.includes('<svg')).length;
  const stageFigEnHan = stageFigEnList.filter((s) => /\p{Script=Han}/u.test(JSON.stringify(s))).length;
  const stageFigDoubleEscaped = feZh.concat(beZh, stageFigEnList)
    .filter((s) => /&amp;(?:amp|lt|gt|quot);/.test(s.svg || '')).length;

  // 2b-2. Rendered stage cards must show non-empty input / action / output text and an EDA badge
  const countCompleteStageCards = (lang) => {
    const stub = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
    sandbox.IcStageFigures.renderFullGallery(stub, lang);
    return stub.innerHTML.split('<article class="stage-fig-card"').slice(1).filter((card) => {
      const cells = Array.from(card.matchAll(/<div class="stage-io-cell">[\s\S]*?<span>([^<]*)<\/span>/g), (m) => m[1].trim());
      return cells.length === 3 && cells.every(Boolean) && /Golden EDA: \S/.test(card);
    }).length;
  };
  const stageCardsComplete = ['zh', 'en'].map(countCompleteStageCards);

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

  // 3. Verify static compliance, CSS tokens, SVG font legibility, version parity & chapter links
  const html = fs.readFileSync(path.join(HUB_ROOT, 'index.html'), 'utf8');
  const hubData = JSON.parse(fs.readFileSync(path.join(HUB_ROOT, 'data/hub-data.json'), 'utf8'));
  const jsFiles = fs.readdirSync(path.join(HUB_ROOT, 'js'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join('js', f));
  const allJs = jsFiles
    .map((f) => fs.readFileSync(path.join(HUB_ROOT, f), 'utf8'))
    .join('\n');

  const quizCollapsed = /<details\s+id="quiz-drawer"[^>]*>/.test(html)
    && !/<details\s+id="quiz-drawer"[^>]*\bopen\b/.test(html);
  const hasEmoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html + allJs);
  const cdnCount = (html.match(/https?:\/\//g) || []).length;
  const toolchainHasSvg = fs.readFileSync(path.join(HUB_ROOT, 'js/toolchain.js'), 'utf8').includes('<svg');
  const calcHasSvg = fs.readFileSync(path.join(HUB_ROOT, 'js/calculators.js'), 'utf8').includes('<svg');

  // 3b. Undefined CSS custom properties check across css/*.css
  const cssFiles = fs.readdirSync(path.join(HUB_ROOT, 'css'))
    .filter((f) => f.endsWith('.css'))
    .map((f) => fs.readFileSync(path.join(HUB_ROOT, 'css', f), 'utf8'))
    .join('\n');
  const definedCssVars = new Set();
  for (const m of (cssFiles + '\n' + allJs + '\n' + html).matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) {
    definedCssVars.add(m[1]);
  }
  const undefinedCssVars = new Set();
  for (const m of cssFiles.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)) {
    if (!definedCssVars.has(m[1])) {
      undefinedCssVars.add(m[1]);
    }
  }

  // 3b-2. Badge / chip classes emitted by UI scripts must have a CSS rule
  const uiJs = jsFiles
    .filter((f) => !f.endsWith('hub-data-bundle.js'))
    .map((f) => fs.readFileSync(path.join(HUB_ROOT, f), 'utf8'))
    .join('\n');
  const usedUiClasses = new Set(
    Array.from(uiJs.matchAll(/(?<![\w-])(?:badge-[a-z][a-z0-9]*|tc-ch-chip|track-chip)(?![\w-])/g), (m) => m[0])
  );
  const unstyledUiClasses = Array.from(usedUiClasses)
    .filter((cls) => !new RegExp(`\\.${cls}(?![\\w-])`).test(cssFiles));

  // 3c. Minimum SVG font-size >= 9.0 check across chapter & stage diagrams
  let sub9SvgFontCount = 0;
  const svgFeSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/svg-frontend.js'), 'utf8');
  const svgBeSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/svg-backend.js'), 'utf8');
  const stageFeSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/stage-figures-fe.js'), 'utf8');
  const stageBeSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/stage-figures-be.js'), 'utf8');
  const calcSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/calculators.js'), 'utf8');
  const svgSources = [svgFeSrc, svgBeSrc, stageFeSrc, stageBeSrc].join('\n');
  for (const m of svgSources.matchAll(/font-size="([0-9]+(?:\.[0-9]+)?)"/g)) {
    if (parseFloat(m[1]) < 9.0) {
      sub9SvgFontCount += 1;
    }
  }
  const beSvgUsesTokens = [svgBeSrc, stageBeSrc, calcSrc].every((src) =>
    src.includes('var(--accent-primary') && !/(?:fill|stroke)="#0F4C81"/i.test(src)
  );

  // 3d. Chapter ID validity in signoff-checklist.js & toolchain.advancedNode + version parity
  const validChId = (id) => /^ch(?:0[1-9]|1\d|2[0-4])$/.test(String(id || ''));
  const signoffGates = (sandbox.IcSignoffChecklist && typeof sandbox.IcSignoffChecklist.listGates === 'function')
    ? sandbox.IcSignoffChecklist.listGates()
    : [];
  const invalidSignoffChCount = signoffGates.filter((g) => !validChId(g.ch)).length;
  const advChecks = (hubData.toolchain && hubData.toolchain.advancedNode) || [];
  const advWithValidChapters = advChecks.filter((ck) =>
    Array.isArray(ck.chapters) && ck.chapters.length > 0 && ck.chapters.every(validChId)
  ).length;
  const htmlVerMatch = html.match(/data-version="([^"]+)"/);
  const htmlVersion = htmlVerMatch ? htmlVerMatch[1] : '';
  const pillMatch = html.match(/class="version-pill[^"]*">v([\d.]+)</);
  const pillVersion = pillMatch ? pillMatch[1] : '';
  const versionParityOk = Boolean(htmlVersion && hubData.version && htmlVersion === hubData.version
    && pillVersion === htmlVersion.split('.').slice(0, 2).join('.'));

  // 3d-2. Rendered home eyebrow + every other published version string must match the dataset
  const renderHomeEyebrowVersion = (lang) => {
    const stub = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
    sandbox.IcHomeView.render(stub, hubData, lang, new Set(), {});
    const m = stub.innerHTML.match(/<span class="eyebrow">[^<]* v(\d+\.\d+\.\d+)<\/span>/);
    return m ? m[1] : '';
  };
  const homeEyebrowVersions = ['zh', 'en'].map(renderHomeEyebrowVersion);
  const appSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/app.js'), 'utf8');
  const readmeSrc = fs.readFileSync(path.resolve(HUB_ROOT, '../README.md'), 'utf8');
  const collectVersions = (src, re) => Array.from(src.matchAll(re), (m) => m[1]);
  const versionGroups = [
    homeEyebrowVersions,
    collectVersions(html, /Knowledge Hub v(\d+\.\d+\.\d+)/g),
    collectVersions(appSrc, /footer_left: '[^']*v(\d+\.\d+\.\d+)/g),
    collectVersions(readmeSrc, /\*\*版本\*\*：`v(\d+\.\d+\.\d+)`/g),
  ];
  const versionStringsOk = versionGroups.every((group) =>
    group.length > 0 && group.every((v) => v === hubData.version)
  );

  // 3e. v2.10.0 Theme token fidelity & @media print clipping guard
  const stageViewSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/stage-figures-view.js'), 'utf8');
  const sidePalettesMatch = stageViewSrc.match(/const SIDE_PALETTES = \{[\s\S]*?\};/);
  const sidePalettesBlock = sidePalettesMatch ? sidePalettesMatch[0] : '';
  const stagePaletteUsesTokens = sidePalettesBlock.includes('var(--') && !/#0B4A7E/i.test(sidePalettesBlock);

  const viewsCssSrc = fs.readFileSync(path.join(HUB_ROOT, 'css/views.css'), 'utf8');
  const printBlockMatch = viewsCssSrc.match(/@media print\s*\{[\s\S]*$/);
  const printBlock = printBlockMatch ? printBlockMatch[0] : '';
  const printResetsSvgAndTable = /svg\s*\{[\s\S]*?min-width:\s*0/.test(printBlock)
    && /\.data-table\s*\{[\s\S]*?min-width:\s*0/.test(printBlock);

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
    stageCardsComplete,
    snippetZhCount,
    snippetEnCount: snippetEnList.length,
    snippetListCount,
    snippetEnHan,
    highlightCodeReady,
    signoffGateCount,
    invalidSignoffChCount,
    advWithValidChapters,
    caseZhCount: casesZh.length,
    caseEnCount: casesEn.length,
    caseEnHan,
    inspectorReady,
    quizCollapsed,
    hasEmoji,
    cdnCount,
    undefinedCssVarCount: undefinedCssVars.size,
    undefinedCssVars: Array.from(undefinedCssVars),
    unstyledUiClasses,
    sub9SvgFontCount,
    beSvgUsesTokens,
    htmlVersion,
    dataVersion: hubData.version,
    pillVersion,
    versionParityOk,
    homeEyebrowVersions,
    versionStringsOk,
    stagePaletteUsesTokens,
    printResetsSvgAndTable,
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
    stageCardsComplete.some((n) => n !== 10) ||
    snippetZhCount !== 24 ||
    snippetEnList.length !== 24 ||
    snippetListCount !== 24 ||
    snippetEnHan !== 0 ||
    !highlightCodeReady ||
    signoffGateCount !== 18 ||
    invalidSignoffChCount !== 0 ||
    advWithValidChapters !== advChecks.length ||
    casesZh.length !== 12 ||
    casesEn.length !== 12 ||
    caseEnHan !== 0 ||
    !inspectorReady ||
    !quizCollapsed ||
    hasEmoji ||
    cdnCount > 0 ||
    undefinedCssVars.size > 0 ||
    unstyledUiClasses.length > 0 ||
    sub9SvgFontCount > 0 ||
    !beSvgUsesTokens ||
    !versionParityOk ||
    !versionStringsOk ||
    !stagePaletteUsesTokens ||
    !printResetsSvgAndTable
  ) {
    process.exit(2);
  }
}

main();
