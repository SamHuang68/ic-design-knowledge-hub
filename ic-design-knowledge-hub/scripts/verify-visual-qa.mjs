/**
 * @fileoverview Automated Stage 4 Visual, Bilingual & Zero-Downgrade QA Gate
 * for IC Design Knowledge Hub v2.64.0.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from './build-static-pages.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');

function main() {
  const sandbox = {
    console,
    addEventListener: () => {},
    setTimeout: () => 0,
    clearTimeout: () => {},
    document: {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ setAttribute: () => {}, appendChild: () => {}, textContent: '' }),
      head: { appendChild: () => {} },
    },
  };
  sandbox.window = sandbox;

  for (const rel of ['js/svg-kit.js', 'js/figure-points.js', 'js/figure-steps.js', 'js/svg-frontend.js', 'js/svg-backend.js', 'js/svg-phone.js', 'js/svg-phone-chapters.js', 'js/svg-phone-stages.js', 'js/stage-figures-fe.js', 'js/stage-figures-be.js', 'js/stage-figures-view.js', 'js/eda-snippets.js', 'js/chapter-scenarios.js', 'js/signoff-checklist.js', 'js/svg-inspector.js', 'js/diagrams.js', 'js/toolchain.js', 'js/chapter-examples.js', 'js/calculators.js', 'js/quiz-items.js', 'js/phase-overview.js', 'js/learning-paths.js', 'js/system-view.js', 'js/home-view.js']) {
    const src = fs.readFileSync(path.join(HUB_ROOT, rel), 'utf8');
    vm.runInNewContext(src, sandbox, { filename: rel });
  }

  /**
   * Audits an SVG markup string for duplicate id attributes and dangling url(#...) refs.
   * @param {string} label Diagnostic label.
   * @param {string} svgHtml Raw HTML/SVG string.
   * @return {{ids: !Array<string>, dupIds: !Array<string>, danglingRefs: !Array<string>}}
   */
  function auditSvgIds(label, svgHtml) {
    const ids = [];
    const dupIds = [];
    const idSet = new Set();
    for (const m of String(svgHtml || '').matchAll(/\bid="([^"]+)"/g)) {
      const id = m[1];
      ids.push(id);
      if (idSet.has(id)) dupIds.push(`${label}:${id}`);
      idSet.add(id);
    }
    const danglingRefs = [];
    for (const m of String(svgHtml || '').matchAll(/url\(\s*#([^)\s'"]+)\s*\)/g)) {
      if (!idSet.has(m[1])) danglingRefs.push(`${label}:url(#${m[1]})`);
    }
    return { ids, dupIds, danglingRefs };
  }

  const svgDupIds = [];
  const svgDanglingUrls = [];
  const svgCrossStageDupIds = [];

  // 1. Verify all 24 chapters have bespoke SVGs in ZH & EN (zero Han in EN)
  let okZh = 0;
  let okEn = 0;
  let enHan = 0;
  const uniqueEnSvgs = new Set();
  for (let i = 1; i <= 24; i += 1) {
    const id = 'ch' + String(i).padStart(2, '0');
    const sZh = sandbox.IcDiagrams.renderChapterDiagram(id, { type: 'schematic', title: id, caption: 'cap' }, 'zh');
    const sEn = sandbox.IcDiagrams.renderChapterDiagram(id, { type: 'schematic', title: id, caption: 'cap' }, 'en');
    if (sZh.includes('<svg')) {
      okZh += 1;
      const aZh = auditSvgIds(`${id}:zh`, sZh);
      svgDupIds.push(...aZh.dupIds);
      svgDanglingUrls.push(...aZh.danglingRefs);
    }
    if (sEn.includes('<svg')) {
      okEn += 1;
      uniqueEnSvgs.add(sEn.replace(/<div class="diagram-head-bar">[\s\S]*?<\/div>/, ''));
      const aEn = auditSvgIds(`${id}:en`, sEn);
      svgDupIds.push(...aEn.dupIds);
      svgDanglingUrls.push(...aEn.danglingRefs);
    }
    if (/\p{Script=Han}/u.test(sEn)) enHan += 1;
  }

  const extraFigures = ['zh', 'en'].map((lang) => sandbox.IcSvgFrontEnd.getExtraDiagram('ch06', lang));
  const extraFigureOk = extraFigures.every((fig) => fig.svg.includes('<svg') && fig.title && fig.caption)
    && !/\p{Script=Han}/u.test(JSON.stringify(extraFigures[1]));

  // 1a. Every figure has a phone drawing that carries each label of the wide one, in type phones can show
  const phoneFigureIssues = [];
  let phoneFigureCount = 0;
  // Phones stack the panels, so a caption may not tell them apart by left and right
  for (const chapter of JSON.parse(fs.readFileSync(path.join(HUB_ROOT, 'data/hub-data.json'), 'utf8')).chapters) {
    for (const c of [chapter, chapter.en]) {
      if (/左圖|右圖|\b(Left|Right):/.test(c.diagramSpec.caption)) phoneFigureIssues.push(`${chapter.id}: caption uses left/right`);
    }
  }
  const squash = (text) => text.replace(/\s+/g, '');
  const comparePhoneFigure = (name, wideSvg, svg) => {
    phoneFigureCount += 1;
    const wideLabels = Array.from(sandbox.IcSvgPhone.readLabels(wideSvg).labels);
    const have = Array.from(sandbox.IcSvgPhone.readLabels(svg).labels, squash);
    for (const label of wideLabels) {
      const at = have.indexOf(squash(label));
      if (at < 0) phoneFigureIssues.push(`${name}: missing "${label}"`);
      else have.splice(at, 1);
    }
    // Repeating a wide label is fine (ch07 names its clock domains in both halves); a new one is not
    const known = new Set(wideLabels.map(squash));
    const extras = have.filter((label) => !known.has(label));
    if (extras.length) phoneFigureIssues.push(`${name}: extra "${extras.join('", "')}"`);
    const sizes = Array.from(svg.matchAll(/font-size="([\d.]+)"/g), (m) => Number(m[1]));
    if (!sizes.length || Math.min(...sizes) < 11.5) phoneFigureIssues.push(`${name}: type below 11.5`);
  };
  // Step-by-step reading: both drawings mark every step of figure-steps.js and no other
  const figureSteps = sandbox.IcFigureSteps.STEPS;
  const steppedFigures = new Set();
  const compareSteps = (figureId, lang, svgs) => {
    const steps = figureSteps[figureId];
    if (steps) steppedFigures.add(figureId);
    const want = steps ? Array.from(steps, (_, n) => n + 1).join() : '';
    svgs.forEach((svg, n) => {
      const marks = new Set(Array.from(svg.matchAll(/data-(?:step|only)="([\d ]+)"/g), (m) => m[1].split(' ').map(Number)).flat());
      const have = Array.from(marks).filter(Boolean).sort((a, b) => a - b).join();
      if (have !== want) phoneFigureIssues.push(`${figureId} ${lang} ${n ? 'phone' : 'wide'}: marks steps ${have || 'none'} of ${want || 'none'}`);
    });
  };
  for (let i = 1; i <= 24; i += 1) {
    const id = 'ch' + String(i).padStart(2, '0');
    for (const lang of ['zh', 'en']) {
      const html = sandbox.IcDiagrams.renderChapterDiagram(id, { type: 'schematic', title: id, caption: 'cap' }, lang);
      const wide = html.split('fig-wide">').slice(1).map((part) => part.slice(0, part.indexOf('</svg>') + 6));
      const phone = html.split('fig-phone">').slice(1).map((part) => part.slice(0, part.indexOf('</svg>') + 6));
      if (!wide.length || wide.length !== phone.length) phoneFigureIssues.push(`${id} ${lang}: ${phone.length} phone drawings`);
      phone.forEach((svg, n) => {
        comparePhoneFigure(`${id} ${lang}`, wide[n], svg);
        compareSteps(n ? `${id}b` : id, lang, [wide[n], svg]);
      });
    }
  }
  const stagesOf = (lang) => [sandbox.IcStageFiguresFE, sandbox.IcStageFiguresBE].flatMap((figures) => Array.from(figures.getStages(lang)));
  const zhStages = stagesOf('zh');
  for (const lang of ['zh', 'en']) {
    stagesOf(lang).forEach((stage, n) => {
      const phone = sandbox.IcSvgPhone.getDiagram(stage.id, zhStages[n].svg, stage.svg);
      comparePhoneFigure(`${stage.id} ${lang}`, stage.svg, phone);
      compareSteps(stage.id, lang, [stage.svg, phone]);
    });
  }
  // Every figure states its point in both languages, in colours the wide drawing uses
  const TONE_TOKEN = { blue: '--accent-primary', green: '--accent-pass', copper: '--accent-secondary', red: '--accent-hold' };
  const figurePoints = sandbox.IcFigurePoints.POINTS;
  const drawings = { ch06b: sandbox.IcSvgFrontEnd.getExtraDiagram('ch06', 'zh').svg };
  for (let i = 1; i <= 24; i += 1) {
    const id = `ch${String(i).padStart(2, '0')}`;
    drawings[id] = (i <= 12 ? sandbox.IcSvgFrontEnd : sandbox.IcSvgBackEnd).getDiagram(id, 'zh');
  }
  zhStages.forEach((stage) => { drawings[stage.id] = stage.svg; });
  drawings.system = sandbox.IcSystemView.drawWide(false);
  const pointIds = Object.keys(drawings).concat('home', 'tc-frontend', 'tc-backend', 'tc-advanced');
  if (pointIds.slice().sort().join() !== Object.keys(figurePoints).sort().join()) phoneFigureIssues.push('figure-points.js: ids differ from the figures');
  pointIds.forEach((id) => {
    const [zh, en] = figurePoints[id] || ['', ''];
    const tones = [zh, en].map((text) => Array.from(text.matchAll(/\[(\w+)\|/g), (m) => m[1]));
    if (!zh || !en || /\p{Script=Han}/u.test(en) || tones[0].slice().sort().join() !== tones[1].slice().sort().join()) phoneFigureIssues.push(`${id}: point texts differ`);
    tones[0].forEach((tone) => {
      if (!TONE_TOKEN[tone] || (drawings[id] && !drawings[id].includes(TONE_TOKEN[tone]))) phoneFigureIssues.push(`${id}: point in ${tone}, drawing not`);
    });
  });
  for (const [figureId, steps] of Object.entries(figureSteps)) {
    if (!steppedFigures.has(figureId) || !steps.every((s) => s.length === 2 && s.every(Boolean))) phoneFigureIssues.push(`${figureId}: steps without a figure or a text`);
  }

  // 1b. Self-check questions: valid indexes, every chapter covered, and no giveaway in where the
  // correct option stands or in how long it is
  const quizIssues = [];
  const quizItems = sandbox.IcQuizItems;
  const quizPositions = [0, 0, 0];
  const quizLongest = { zh: 0, en: 0 };
  quizItems.forEach((item, i) => {
    const order = Array.from(item.order || [0, 1, 2]);
    if (order.slice().sort().join() !== '0,1,2' || !(item.answer in item.options.zh)) quizIssues.push(`item ${i}: order or answer`);
    quizPositions[order.indexOf(item.answer)] += 1;
    for (const lang of ['zh', 'en']) {
      const lengths = item.options[lang].map((text) => text.length);
      if (lengths.length !== 3 || !item.q[lang] || !item.explain[lang]) quizIssues.push(`item ${i}: ${lang} text`);
      if (lengths.every((n, o) => o === item.answer || n < lengths[item.answer])) quizLongest[lang] += 1;
    }
    if (/\p{Script=Han}/u.test(JSON.stringify([item.q.en, item.options.en, item.explain.en]))) quizIssues.push(`item ${i}: Han in EN`);
  });
  const quizChapters = new Set(quizItems.flatMap((item) => Array.from(item.chapters)));
  if (quizChapters.size !== 24) quizIssues.push(`covers ${quizChapters.size} chapters`);
  if (Math.max(...quizPositions) > quizItems.length / 2) quizIssues.push(`answer positions ${quizPositions.join('/')}`);
  if (Math.max(quizLongest.zh, quizLongest.en) > quizItems.length / 3) quizIssues.push(`longest option correct ${quizLongest.zh}/${quizLongest.en}`);

  // A case question needs its case, and the page texts state how many questions there are
  quizItems.forEach((item, i) => {
    if (item.isCase && (item.chapters.length !== 1 || !sandbox.IcChapterScenarios.getCase(item.chapters[0], 'zh'))) quizIssues.push(`item ${i}: no such debug case`);
  });
  for (const rel of ['index.html', 'js/app.js']) {
    if (!fs.readFileSync(path.join(HUB_ROOT, rel), 'utf8').includes(`題庫（${quizItems.length} 題`)) quizIssues.push(`${rel}: question count`);
  }
  if (!fs.readFileSync(path.join(HUB_ROOT, 'js/app.js'), 'utf8').includes(`Self-Check (${quizItems.length} Items`)) quizIssues.push('js/app.js: English question count');

  // Learning paths name real chapters; what to read first comes earlier, at most two chapters
  const pathIssues = [];
  const paths = sandbox.IcLearningPaths;
  const isChapter = (id) => /^ch(0[1-9]|1\d|2[0-4])$/.test(id);
  const pathList = [...paths.ROLES, ...paths.STARTS];
  if (new Set(pathList.map((item) => item.key)).size !== 7) pathIssues.push('path keys');
  pathList.forEach((item) => {
    if (!item.chapters.every(isChapter) || new Set(item.chapters).size !== item.chapters.length) pathIssues.push(item.key);
    if (/\p{Script=Han}/u.test(item.titleEn + item.descEn)) pathIssues.push(`${item.key}: Han in EN`);
  });
  Object.entries(paths.PREREQS).forEach(([id, list]) => {
    if (!isChapter(id) || list.length > 2 || !list.every(([ref, zh, en]) => isChapter(ref) && ref < id && zh && en && !/\p{Script=Han}/u.test(en))) pathIssues.push(`before ${id}`);
  });

  // 2. Verify IPO Strip & PPA Bars helpers
  // The strip must print long names in full instead of clipping them with an ellipsis
  const longName = 'Instantiate Certified Synchronization Primitives (Synchronizer Selection)';
  const ipoHtml = sandbox.IcDiagrams.renderHandoffStrip(
    { upstreamInputs: [`In ${longName}`], downstreamOutputs: [`Out ${longName}`], keyFormats: ['.sv'] },
    [{ step: `1. ${longName}`, detail: 'd' }],
    'en'
  );
  const ipoOk = [`In ${longName}`, `Out ${longName}`, `<span>${longName}`, '.sv'].every((s) => ipoHtml.includes(s))
    && !ipoHtml.includes('…');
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

  // 2b-1. Audit Stage Figures SVG <defs>/id uniqueness (intra-SVG & cross-stage) + url(#...)
  for (const [langKey, list] of [['zh', feZh.concat(beZh)], ['en', stageFigEnList]]) {
    const seenAcrossStages = new Set();
    for (const st of list) {
      const a = auditSvgIds(`${st.id}:${langKey}`, st.svg || '');
      svgDupIds.push(...a.dupIds);
      svgDanglingUrls.push(...a.danglingRefs);
      for (const id of a.ids) {
        if (seenAcrossStages.has(id)) {
          svgCrossStageDupIds.push(`${langKey}:${st.id}:${id}`);
        }
        seenAcrossStages.add(id);
      }
    }
  }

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
  const jsFiles = fs.readdirSync(path.join(HUB_ROOT, 'js'), { recursive: true })
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join('js', f));
  const allJs = jsFiles
    .map((f) => fs.readFileSync(path.join(HUB_ROOT, f), 'utf8'))
    .join('\n');

  const quizCollapsed = /<details\s+id="quiz-drawer"[^>]*>/.test(html)
    && !/<details\s+id="quiz-drawer"[^>]*\bopen\b/.test(html);
  const hasEmoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html + allJs);
  // The page's own address in its canonical link and preview tags loads nothing
  const cdnCount = (html.replaceAll(SITE_URL, '').match(/https?:\/\//g) || []).length;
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
    .filter((f) => !f.endsWith('hub-data-index.js') && !/chapters[\\/]/.test(f))
    .map((f) => fs.readFileSync(path.join(HUB_ROOT, f), 'utf8'))
    .join('\n');
  const usedUiClasses = new Set(
    Array.from(uiJs.matchAll(/(?<![\w-])(?:badge-[a-z][a-z0-9]*|tc-ch-chip|track-chip)(?![\w-])/g), (m) => m[0])
  );
  const unstyledUiClasses = Array.from(usedUiClasses)
    .filter((cls) => !new RegExp(`\\.${cls}(?![\\w-])`).test(cssFiles));

  // 3c. Wide drawings: type of 12 units or more, theme tokens instead of fixed colours
  const calcSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/calculators.js'), 'utf8');
  const wideFigureIssues = [];
  const auditWideFigure = (name, svg) => {
    const sizes = Array.from(svg.matchAll(/font-size="([\d.]+)"/g), (m) => Number(m[1]));
    if (!sizes.length || Math.min(...sizes) < 12) wideFigureIssues.push(`${name}: type below 12`);
    if (/(?:fill|stroke)="#/i.test(svg)) wideFigureIssues.push(`${name}: fixed colour`);
    if (/NaN|undefined|Infinity/.test(svg)) wideFigureIssues.push(`${name}: bad number`);
  };
  for (const lang of ['zh', 'en']) {
    for (let i = 1; i <= 24; i += 1) {
      const id = 'ch' + String(i).padStart(2, '0');
      auditWideFigure(`${id} ${lang}`, (i <= 12 ? sandbox.IcSvgFrontEnd : sandbox.IcSvgBackEnd).getDiagram(id, lang));
    }
    auditWideFigure(`ch06b ${lang}`, sandbox.IcSvgFrontEnd.getExtraDiagram('ch06', lang).svg);
    stagesOf(lang).forEach((stage) => auditWideFigure(`${stage.id} ${lang}`, stage.svg));
    auditWideFigure(`system ${lang}`, sandbox.IcSystemView.drawWide(lang === 'en'));
    auditWideFigure(`system phone ${lang}`, sandbox.IcSystemView.drawPhone(lang === 'en'));
    const flowMap = { innerHTML: '', querySelectorAll: () => [] };
    sandbox.IcDiagrams.renderMasterFlowMap(flowMap, lang, () => {});
    auditWideFigure(`home ${lang}`, flowMap.innerHTML);
    const pillars = Array.from(flowMap.innerHTML.matchAll(/data-pillar="(P\d)"/g), (m) => m[1]).sort().join('');
    if (pillars !== 'P1P2P3P4P4P4P5P6' || !flowMap.innerHTML.includes('data-tc-tab="advanced"')) wideFigureIssues.push(`home ${lang}: links ${pillars}`);
  }
  const calcUsesTokens = calcSrc.includes('var(--accent-primary') && !/(?:fill|stroke)="#0F4C81"/i.test(calcSrc);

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

  // 3f. Audit Toolchain SVG banners (<defs>/id uniqueness & no dangling url(#...))
  let toolchainSvgChecked = 0;
  if (sandbox.IcToolchain && typeof sandbox.IcToolchain.mountToolchain === 'function') {
    for (const langKey of ['zh', 'en']) {
      for (const tabId of ['frontend', 'backend', 'advanced']) {
        const tabsStub = { innerHTML: '', querySelectorAll: () => [], onclick: null, onkeydown: null };
        const panelStub = { innerHTML: '', setAttribute: () => {}, querySelector: () => null, querySelectorAll: () => [] };
        sandbox.IcToolchain.selectTab(tabId, true);
        sandbox.IcToolchain.mountToolchain(tabsStub, panelStub, hubData.toolchain, langKey, () => {});
        const svgMatch = panelStub.innerHTML.match(/<svg[\s\S]*?<\/svg>/);
        if (svgMatch) {
          toolchainSvgChecked += 1;
          const a = auditSvgIds(`tc-${tabId}:${langKey}`, svgMatch[0]);
          svgDupIds.push(...a.dupIds);
          svgDanglingUrls.push(...a.danglingRefs);
          auditWideFigure(`tc-${tabId} ${langKey}`, svgMatch[0]);
        }
      }
    }
  }

  // 3g. Verify calculators.js core logic (STA / Power / RC / MTBF) & v2.59.0 / v2.60.0 / v2.64.0 regression guards in VM
  let calcVmOk = false;
  let calcMtbfVmOk = false;
  let calcRovingTabindexOk = false;
  let calcPowerAxisDynamicOk = false;
  let calcRcUnitScaleOk = false;
  let calcApplyParamsOk = false;
  const calcLinkMismatches = [];
  const calcPhoneIssues = [];
  if (sandbox.IcCalculators && typeof sandbox.IcCalculators.mountCalculators === 'function') {
    const runCalc = (calcId, langKey) => {
      const chartBox = { innerHTML: '' };
      const resultsBox = { innerHTML: '', isConnected: false };
      const narrowBox = { innerHTML: '' };
      const briefBox = { innerHTML: '' };
      const boxes = { '#calc-chart-box': chartBox, '#calc-results-box': resultsBox, '.calc-chart-narrow': narrowBox, '.calc-brief': briefBox };
      const tabsStub = { innerHTML: '', querySelectorAll: () => [], onclick: null, onkeydown: null };
      const panelStub = {
        innerHTML: '',
        setAttribute: () => {},
        querySelector: (sel) => boxes[sel] || null,
        querySelectorAll: () => [],
      };
      sandbox.IcCalculators.selectTab(calcId);
      sandbox.IcCalculators.mountCalculators(tabsStub, panelStub, langKey);
      return { tabsHtml: tabsStub.innerHTML, panelHtml: panelStub.innerHTML, chartHtml: chartBox.innerHTML, resultsHtml: resultsBox.innerHTML, narrowHtml: narrowBox.innerHTML, briefHtml: briefBox.innerHTML };
    };
    const staRes = runCalc('sta', 'en');
    const pwrRes = runCalc('power', 'en');
    const rcRes = runCalc('rc', 'en');
    const allClean = [staRes, pwrRes, rcRes].every((r) =>
      r.chartHtml.includes('<svg')
      && r.resultsHtml.includes('calc-result-row')
      && !/\b(?:NaN|Infinity)\b/.test(r.chartHtml + r.resultsHtml)
    );
    // Phone charts say the same as the wide ones, and the line above the inputs repeats real results
    const chartLabels = (html) => Array.from(html.matchAll(/<text[^>]*>([^<]*)</g), (m) => m[1]).sort().join('|');
    for (const calcId of ['sta', 'power', 'rc', 'adc', 'yield', 'mtbf']) {
      for (const langKey of ['zh', 'en']) {
        const r = runCalc(calcId, langKey);
        const sizes = Array.from(r.narrowHtml.matchAll(/font-size="([\d.]+)"/g), (m) => Number(m[1]));
        const briefValues = Array.from(r.briefHtml.matchAll(/<strong[^>]*>([^<]*)</g), (m) => m[1]);
        if (!r.narrowHtml.includes('viewBox="0 0 280 ') || chartLabels(r.narrowHtml) !== chartLabels(r.chartHtml)) calcPhoneIssues.push(`${calcId} ${langKey}: chart text differs`);
        if (Math.min(...sizes) < 9.5) calcPhoneIssues.push(`${calcId} ${langKey}: type below 9.5`);
        if (!briefValues.length || !briefValues.every((value) => value && r.resultsHtml.includes(value))) calcPhoneIssues.push(`${calcId} ${langKey}: key results`);
      }
    }
    const staValuesOk = staRes.resultsHtml.includes('0.770 ns')
      && staRes.resultsHtml.includes('0.130 ns')
      && staRes.resultsHtml.includes('calc-status-pass');
    const pwrValuesOk = pwrRes.resultsHtml.includes('3.840 W')
      && pwrRes.resultsHtml.includes('0.144 W')
      && pwrRes.resultsHtml.includes('3.984 W');
    const rcValuesOk = rcRes.resultsHtml.includes('1600')
      && rcRes.resultsHtml.includes('400 fF')
      && rcRes.resultsHtml.includes('243.2 ps');
    calcVmOk = allClean && staValuesOk && pwrValuesOk && rcValuesOk;
    calcRovingTabindexOk = /id="calc-tab-sta"[^>]*tabindex="0"|tabindex="0"[^>]*id="calc-tab-sta"/.test(staRes.tabsHtml)
      && /tabindex="-1"/.test(staRes.tabsHtml);
    calcPowerAxisDynamicOk = !/>0W<\/text>/.test(calcSrc) && /axisUnit\.label/.test(calcSrc);
    calcRcUnitScaleOk = /yMax\s*>=\s*1000/.test(calcSrc) || /\bns\b/.test(calcSrc.slice(calcSrc.indexOf("id: 'rc'"), calcSrc.indexOf("id: 'adc'")));

    if (typeof sandbox.IcCalculators.applyParams === 'function') {
      const mountCurrentCalc = (langKey) => {
        const chartBox = { innerHTML: '' };
        const resultsBox = { innerHTML: '', isConnected: false };
        const tabsStub = { innerHTML: '', querySelectorAll: () => [], onclick: null, onkeydown: null };
        const panelStub = {
          innerHTML: '',
          setAttribute: () => {},
          querySelector: (sel) => (sel === '#calc-chart-box' ? chartBox : (sel === '#calc-results-box' ? resultsBox : null)),
          querySelectorAll: () => [],
        };
        sandbox.IcCalculators.mountCalculators(tabsStub, panelStub, langKey);
        return { panelHtml: panelStub.innerHTML, chartHtml: chartBox.innerHTML, resultsHtml: resultsBox.innerHTML };
      };
      sandbox.IcCalculators.applyParams('sta', { from: 'ch14', tClk: 1.25, tComb: 0.80 });
      const validApply = mountCurrentCalc('en');
      const validOk = validApply.chartHtml.includes('<svg')
        && validApply.resultsHtml.includes('0.920 ns')
        && validApply.resultsHtml.includes('0.230 ns')
        && !/\b(?:NaN|Infinity)\b/.test(validApply.chartHtml + validApply.resultsHtml);

      sandbox.IcCalculators.applyParams('sta', { from: 'ch14', tClk: 'bad', tComb: -999, tSetup: Infinity, tHold: NaN, bogusKey: 'xyz' });
      const invalidApply = mountCurrentCalc('en');
      const invalidOk = invalidApply.chartHtml.includes('<svg')
        && invalidApply.resultsHtml.includes('calc-result-row')
        && !/\b(?:NaN|Infinity)\b/.test(invalidApply.chartHtml + invalidApply.resultsHtml);

      calcApplyParamsOk = validOk && invalidOk;

      // v2.64.0: Verify 6th calculator (mtbf) Ch07 default 750 ps PASS & 450 ps FAIL
      const mtbfPass = runCalc('mtbf', 'en');
      const mtbfTrKeyMatch = mtbfPass.panelHtml.match(/value="750"[^>]*data-key="([^"]+)"|data-key="([^"]+)"[^>]*value="750"/);
      const mtbfTrKey = (mtbfTrKeyMatch && (mtbfTrKeyMatch[1] || mtbfTrKeyMatch[2])) || 'tR';
      sandbox.IcCalculators.applyParams('mtbf', { [mtbfTrKey]: 450 });
      const mtbfFail = mountCurrentCalc('en');
      const mtbfClean = [mtbfPass, mtbfFail].every((r) =>
        r.chartHtml.includes('<svg')
        && r.resultsHtml.includes('calc-result-row')
        && !/\b(?:NaN|Infinity)\b/.test(r.chartHtml + r.resultsHtml)
      );
      calcMtbfVmOk = mtbfClean
        && mtbfPass.resultsHtml.includes('calc-status-pass')
        && mtbfFail.resultsHtml.includes('calc-status-fail');

      // v2.70.0: a t_r longer than the clock period cannot be built with two flops, however large the MTBF
      sandbox.IcCalculators.applyParams('mtbf', { fClkGhz: 2, [mtbfTrKey]: 750 });
      const mtbfOver = mountCurrentCalc('en');
      calcMtbfVmOk = calcMtbfVmOk
        && mtbfOver.resultsHtml.includes('one clock period (500 ps)')
        && !mtbfOver.resultsHtml.includes('calc-status-pass')
        && !mtbfOver.chartHtml.includes('PASS');

      // Each chapter link must give the numbers printed in that chapter's worked example
      // (ch16 and ch17 have none)
      const linkNumbers = {
        ch01: [['613', '613'], ['477', '477']],
        ch05: [['0.000 ns', '370 ps']],
        ch13: [['24.000 mW', '24.0 mW'], ['9.600 mW', '9.6 mW']],
        ch08: [['0.480 W', '0.480 W'], ['0.120 W', '0.120 W']],
        ch14: [['0.265 ns', '265 ps']],
        ch15: [['152.0 ps', '152 ps']],
        ch19: [['11.00 bits', '11.00']],
        ch21: [['36.4 %', '36.4%'], ['75.1 %', '75.1%']],
      };
      for (const [chId, pairs] of Object.entries(linkNumbers)) {
        const example = sandbox.IcCalculators.getChapterExample(chId);
        sandbox.IcCalculators.applyParams(example.tab, { ...example.params, from: chId });
        const shown = mountCurrentCalc('en').resultsHtml;
        const chapter = hubData.chapters.find((c) => c.id === chId);
        const printed = [chapter, chapter.en].map((c) => c.equations.map((eq) => eq.workedExample).join(' '));
        for (const [calcText, chapterText] of pairs) {
          if (!shown.includes(calcText) || !printed.every((text) => text.includes(chapterText))) {
            calcLinkMismatches.push(`${chId}: ${calcText}`);
          }
        }
      }
    }
  }

  // 4. Split data, scripts loaded on demand, plain pages and the whole-flow table
  const loadingIssues = [];
  const pageSandbox = { document: { documentElement: { getAttribute: () => htmlVersion }, head: { appendChild: () => {} }, createElement: () => ({}) }, location: { hash: '' } };
  pageSandbox.window = pageSandbox;
  const loadPartsSrc = fs.readFileSync(path.join(HUB_ROOT, 'js/load-parts.js'), 'utf8').replace('global.IcParts = {', 'global.IcPartList = PARTS;\n  global.IcParts = {');
  vm.runInNewContext(loadPartsSrc, pageSandbox);
  vm.runInNewContext(fs.readFileSync(path.join(HUB_ROOT, 'js/hub-data-index.js'), 'utf8'), pageSandbox);
  for (const ch of hubData.chapters) {
    vm.runInNewContext(fs.readFileSync(path.join(HUB_ROOT, `js/chapters/${ch.id}.js`), 'utf8'), pageSandbox);
  }
  const rebuilt = JSON.parse(JSON.stringify(pageSandbox.IC_DESIGN_HUB_DATA));
  rebuilt.chapters.forEach((ch) => Object.assign(ch, pageSandbox.IC_DESIGN_HUB_CHAPTERS[ch.id]));
  const sorted = (value) => JSON.stringify(value, (key, val) => (val && typeof val === 'object' && !Array.isArray(val)
    ? Object.fromEntries(Object.entries(val).sort(([a], [b]) => (a < b ? -1 : 1))) : val));
  if (sorted(rebuilt) !== sorted(hubData)) loadingIssues.push('index and chapter files differ from hub-data.json');
  const listed = Array.from(html.matchAll(/src="\.\/js\/([\w/-]+)\.js\?v=([\d.]+)"/g), (m) => m[1]);
  const wanted = new Set(listed.concat(Array.from(pageSandbox.IcPartList.all)));
  const present = jsFiles.map((f) => f.replace(/\\/g, '/').replace(/^js\/|\.js$/g, ''));
  present.filter((name) => !wanted.has(name)).forEach((name) => loadingIssues.push(`${name}.js is never loaded`));
  wanted.forEach((name) => { if (!present.includes(name)) loadingIssues.push(`${name}.js is missing`); });
  const assetVersions = Array.from(html.matchAll(/(?:src|href)="\.\/(?:js|css)\/[^"]+"/g), (m) => m[0]);
  if (assetVersions.some((tag) => !tag.endsWith(`?v=${htmlVersion}"`))) loadingIssues.push('a script or style tag lacks the current version');
  if (!/<script async [^>]*load-parts\.js/.test(html)) loadingIssues.push('load-parts.js must be async: stalled in <head>, it would leave the page blank');

  const sitemap = fs.readFileSync(path.join(HUB_ROOT, 'sitemap.xml'), 'utf8');
  const staticPageCount = ['zh', 'en'].reduce((sum, lang) => sum
    + fs.readdirSync(path.join(HUB_ROOT, lang)).filter((name) => /^ch\d\d\.html$/.test(name)).length, 0);
  for (const lang of ['zh', 'en']) {
    for (const ch of hubData.chapters) {
      const file = `${lang}/${ch.id}.html`;
      const src = fs.readFileSync(path.join(HUB_ROOT, file), 'utf8');
      const text = lang === 'en' ? ch.en : ch;
      const escaped = (val) => val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const isComplete = [text.summary, ...text.corePrinciples.map((p) => p.explanation), ...text.equations.map((e) => e.workedExample),
        ...text.flowSteps.map((s) => s.detail), ...text.pitfalls.map((p) => p.prevention), ...text.tradeoffs.map((t) => t.bestUseCase),
        ...ch.references.map((r) => r.citation)].every((val) => src.includes(escaped(val)))
        && src.includes('<svg') && src.includes(`rel="canonical" href="${SITE_URL}${file}"`)
        && (src.match(/hreflang="(?:zh-Hant|en|x-default)" href="https/g) || []).length === 3
        && src.includes(`../index.html#${ch.id}?lang=${lang}`) && sitemap.includes(`<loc>${SITE_URL}${file}</loc>`);
      const localLinks = Array.from(src.matchAll(/href="(?!https?:|#)([^"#?]+)/g), (m) => m[1]);
      const broken = localLinks.filter((href) => !fs.existsSync(path.join(HUB_ROOT, lang, href)));
      if (!isComplete || broken.length) loadingIssues.push(`${file}: incomplete or broken links ${broken.join(' ')}`);
      const description = /<meta name="description" content="([^"]*)"/.exec(src)[1];
      if (lang === 'zh' && description.length < Math.min(60, escaped(text.summary).length)) loadingIssues.push(`${file}: description cut to ${description.length} characters`);
      const tocTargets = Array.from(src.matchAll(/href="#([^"]+)"/g), (m) => m[1]);
      if (tocTargets.length < 9 || tocTargets.some((id) => src.split(` id="${id}"`).length !== 2)) loadingIssues.push(`${file}: section links`);
      if (lang === 'en' && /\p{Script=Han}/u.test(src.replaceAll(escaped(ch.titleZh), '').replaceAll('繁體中文', ''))) loadingIssues.push(`${file}: Han`);
    }
  }

  // GitHub serves 404.html at any depth, so its links must be full paths
  const siteRoot = new URL(SITE_URL).pathname;
  Array.from(fs.readFileSync(path.join(HUB_ROOT, '404.html'), 'utf8').matchAll(/(?:href|src)="([^"#]+)/g), (m) => m[1])
    .filter((href) => !href.startsWith(siteRoot) || !fs.existsSync(path.join(HUB_ROOT, href.slice(siteRoot.length))))
    .forEach((href) => loadingIssues.push(`404.html: broken link ${href}`));

  const overview = { zh: sandbox.IcPhaseOverview.render('zh'), en: sandbox.IcPhaseOverview.render('en') };
  const overviewOk = ['zh', 'en'].every((lang) => (overview[lang].match(/<tr role="row">/g) || []).length === 13
    && signoffGates.every((g) => overview[lang].split(`<li>${g[lang].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</li>`).length === 2))
    && !/\p{Script=Han}/u.test(overview.en);

  const summary = {
    loadingIssues,
    staticPageCount,
    overviewOk,
    okZh,
    okEn,
    uniqueSvgCount: uniqueEnSvgs.size,
    enHan,
    ipoOk,
    ppaOk,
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
    quizCount: quizItems.length,
    quizIssues,
    pathIssues,
    extraFigureOk,
    phoneFigureCount,
    phoneFigureIssues,
    calcPhoneIssues,
    hasEmoji,
    cdnCount,
    undefinedCssVarCount: undefinedCssVars.size,
    undefinedCssVars: Array.from(undefinedCssVars),
    unstyledUiClasses,
    wideFigureIssueCount: wideFigureIssues.length,
    calcUsesTokens,
    htmlVersion,
    dataVersion: hubData.version,
    pillVersion,
    versionParityOk,
    homeEyebrowVersions,
    versionStringsOk,
    stagePaletteUsesTokens,
    printResetsSvgAndTable,
    toolchainSvgChecked,
    svgDupIdCount: svgDupIds.length,
    svgDanglingUrlCount: svgDanglingUrls.length,
    svgCrossStageDupIdCount: svgCrossStageDupIds.length,
    calcVmOk,
    calcMtbfVmOk,
    calcRovingTabindexOk,
    calcPowerAxisDynamicOk,
    calcRcUnitScaleOk,
    calcApplyParamsOk,
    calcLinkMismatches,
  };
  console.log(JSON.stringify(summary, null, 2));

  if (
    loadingIssues.length > 0 ||
    staticPageCount !== 48 ||
    !overviewOk ||
    okZh !== 24 ||
    okEn !== 24 ||
    uniqueEnSvgs.size !== 24 ||
    enHan !== 0 ||
    !ipoOk ||
    !ppaOk ||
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
    casesZh.length !== 24 ||
    casesEn.length !== 24 ||
    caseEnHan !== 0 ||
    !inspectorReady ||
    !quizCollapsed ||
    quizIssues.length > 0 ||
    pathIssues.length > 0 ||
    !extraFigureOk ||
    phoneFigureCount !== 70 ||
    phoneFigureIssues.length > 0 ||
    calcPhoneIssues.length > 0 ||
    hasEmoji ||
    cdnCount > 0 ||
    undefinedCssVars.size > 0 ||
    unstyledUiClasses.length > 0 ||
    wideFigureIssues.length > 0 ||
    !calcUsesTokens ||
    !versionParityOk ||
    !versionStringsOk ||
    !stagePaletteUsesTokens ||
    !printResetsSvgAndTable ||
    toolchainSvgChecked !== 6 ||
    svgDupIds.length > 0 ||
    svgDanglingUrls.length > 0 ||
    svgCrossStageDupIds.length > 0 ||
    !calcVmOk ||
    !calcMtbfVmOk ||
    !calcRovingTabindexOk ||
    !calcPowerAxisDynamicOk ||
    !calcRcUnitScaleOk ||
    !calcApplyParamsOk ||
    calcLinkMismatches.length > 0
  ) {
    if (wideFigureIssues.length) console.error('Wide figures:', wideFigureIssues);
    if (svgDupIds.length) console.error('Duplicate SVG IDs:', svgDupIds);
    if (svgDanglingUrls.length) console.error('Dangling SVG url(#...):', svgDanglingUrls);
    if (svgCrossStageDupIds.length) console.error('Cross-stage duplicate SVG IDs:', svgCrossStageDupIds);
    process.exit(2);
  }
}

main();
