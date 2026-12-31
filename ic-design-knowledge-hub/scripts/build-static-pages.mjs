/**
 * @fileoverview Writes one plain HTML page per chapter and language (zh/ch01.html, en/ch01.html …),
 * a chapter list per language and sitemap.xml, from the same data as the interactive site.
 * Search engines, link previews and readers without JavaScript see only an empty shell there.
 * Run by build-hub-data.mjs; the output is not kept in Git.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

export const SITE_URL = 'https://samhuang68.github.io/ic-design-knowledge-hub/';

const TEXT = {
  zh: {
    dir: 'zh', htmlLang: 'zh-Hant', locale: 'zh_TW', site: 'IC Design Knowledge Hub 積體電路設計工程知識中心', index: '24 章目錄',
    other: 'English', open: '開啟互動版', openNote: '互動版另有全文搜尋、可放大的圖、計算器、自我檢測與簽核檢查表。',
    diagram: '工程架構圖', handoff: '輸入、流程與輸出交接', math: '公式與計算範例', vars: '變數：', example: '範例：',
    snippet: '工具語法範例', principles: '核心原理', tradeoffs: '方案取捨', cols: ['方案', '效能', '功耗', '面積／成本', '適用情境'],
    toc: '本章目錄', pitfalls: '常見陷阱', symptom: '症狀', cause: '根因', prevention: '預防', debug: '除錯案例',
    steps: ['觀察現象', '報表／波形線索', '根本原因', '修復與防再發門禁'], refs: '參考資料', further: '延伸閱讀與動手做',
    prev: '上一章', next: '下一章', prereq: '建議先讀：',
    lead: '從規格、RTL、驗證、合成、時序、佈局到封裝測試：24 章中英對照的 IC 設計教材。',
  },
  en: {
    dir: 'en', htmlLang: 'en', locale: 'en_US', site: 'IC Design Knowledge Hub', index: 'All 24 Chapters',
    other: '繁體中文', open: 'Open the Interactive Version', openNote: 'The interactive version adds full-text search, zoomable figures, calculators, self-check questions and a signoff checklist.',
    diagram: 'Engineering Schematic', handoff: 'Inputs, Flow, and Output Handoff', math: 'Equations and Worked Examples', vars: 'Variables: ', example: 'Example: ',
    snippet: 'Tool Syntax Example', principles: 'Core Principles', tradeoffs: 'Trade-offs', cols: ['Option', 'Performance', 'Power', 'Area / Cost', 'Best Use Case'],
    toc: 'On This Page', pitfalls: 'Common Pitfalls', symptom: 'Symptom', cause: 'Root Cause', prevention: 'Prevention', debug: 'Debug Case',
    steps: ['Observed Symptom', 'Report / Waveform Clue', 'Root Cause', 'Fix & Signoff Prevention'], refs: 'References', further: 'Further Reading and Practice',
    prev: 'Previous', next: 'Next', prereq: 'Read first: ',
    lead: 'A bilingual guide to chip design in 24 chapters: specification, RTL, verification, synthesis, timing, layout, packaging and test.',
  },
};

function esc(val) {
  return String(val ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Cuts a description at a sentence end, or else at a word (English) or a clause (Chinese), within
 * the length search results show. Spaces in Chinese only surround Latin words, so they do not count.
 */
function shorten(text, max) {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const end = Math.max(head.lastIndexOf('。'), head.lastIndexOf('. '));
  if (end > max / 2) return head.slice(0, end + 1);
  const isChinese = /\p{Script=Han}/u.test(head);
  const cut = isChinese ? Math.max(head.lastIndexOf('；'), head.lastIndexOf('，')) : head.lastIndexOf(' ');
  return `${head.slice(0, cut > max / 2 ? cut : max - 1)}…`;
}

/** Links of the interactive site: chapters go to the plain pages, other pages to the interactive ones. */
function plainUrl(url, lang) {
  const chapter = /^#(ch\d\d)(?:\?sec=(\w+))?/.exec(url);
  if (chapter) return `${chapter[1]}.html${chapter[2] ? `#ch-sec-${chapter[2]}` : ''}`;
  return url.startsWith('#') ? `../index.html${url}${url.includes('?') ? '&' : '?'}lang=${lang}` : url;
}

function linkList(links, lang) {
  return links.map((link) => `<a href="${esc(plainUrl(link.url, lang))}">${esc(link.label)}</a>`).join(' · ');
}

/** Runs the site's own figure, code and case scripts, so the pages cannot drift from it. */
function loadSiteScripts(hubRoot) {
  const sandbox = {
    addEventListener() {},
    document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
  };
  sandbox.window = sandbox;
  for (const name of ['svg-kit', 'figure-points', 'figure-steps', 'svg-frontend', 'svg-backend', 'svg-phone', 'svg-phone-chapters', 'diagrams', 'eda-snippets', 'chapter-scenarios', 'learning-paths']) {
    vm.runInNewContext(fs.readFileSync(path.join(hubRoot, `js/${name}.js`), 'utf8'), sandbox, { filename: `${name}.js` });
  }
  return sandbox;
}

function page({ lang, file, otherFile, title, description, hash, body, version }) {
  const t = TEXT[lang];
  const otherLang = lang === 'zh' ? 'en' : 'zh';
  const url = SITE_URL + file;
  const alternates = { zh: lang === 'zh' ? file : otherFile, en: lang === 'en' ? file : otherFile };
  return `<!DOCTYPE html>
<html lang="${t.htmlLang}" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="zh-Hant" href="${SITE_URL}${alternates.zh}">
  <link rel="alternate" hreflang="en" href="${SITE_URL}${alternates.en}">
  <link rel="alternate" hreflang="x-default" href="${SITE_URL}${alternates.zh}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="IC Design Knowledge Hub">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_URL}assets/img/og-cover.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="${t.locale}">
  <meta property="og:locale:alternate" content="${TEXT[otherLang].locale}">
  <meta name="twitter:card" content="summary_large_image">
  <script>
    try {
      if (localStorage.getItem('ic_hub_theme') === 'litho-amber') document.documentElement.dataset.theme = 'litho-amber';
    } catch (e) {}
  </script>
  <link rel="stylesheet" href="../css/design-system.css?v=${version}">
  <link rel="stylesheet" href="../css/views.css?v=${version}">
  <link rel="stylesheet" href="../css/layout-pro.css?v=${version}">
</head>
<body>
  <main class="static-page">
    <nav class="static-page-nav">
      <a href="index.html">${esc(t.site)} · ${esc(t.index)}</a>
      <a href="../${esc(otherFile)}" hreflang="${TEXT[otherLang].htmlLang}" lang="${TEXT[otherLang].htmlLang}">${esc(t.other)}</a>
    </nav>
${body}
    <p class="static-page-open"><a class="btn-primary" href="../index.html${hash}?lang=${lang}">${esc(t.open)}</a> ${esc(t.openNote)}</p>
  </main>
</body>
</html>
`;
}

function chapterBody(chapter, lang, site, prev, next) {
  const t = TEXT[lang];
  const text = lang === 'en' ? { ...chapter, ...chapter.en } : chapter;
  const titleOf = (ch) => (lang === 'en' ? ch.titleEn : ch.titleZh);
  const tocLinks = [];
  // Same ids as on the interactive page, which has no separate section for the pitfalls
  const section = (id, title, html) => {
    tocLinks.push(`<a href="#ch-sec-${id}">${esc(title)}</a>`);
    return `<section id="ch-sec-${id}" class="chapter-section"><h2>${esc(title)}</h2>${html}</section>`;
  };
  const snippet = site.IcEdaSnippets.getSnippet(chapter.id, lang);
  const debugCase = site.IcChapterScenarios.getCase(chapter.id, lang);
  const prereqs = site.IcLearningPaths.PREREQS[chapter.id] || [];
  const chapterRefs = (html) => html.replace(/\bCh (0[1-9]|1\d|2[0-4])\b/g, (ref, no) => (`ch${no}` === chapter.id ? ref : `<a href="ch${no}.html">${ref}</a>`));
  const smallTable = (table) => `<div class="table-wrap tradeoff-wrap"><table class="data-table tradeoff-table"><thead><tr>${table.cols.map((col) => `<th>${esc(col)}</th>`).join('')}</tr></thead>
      <tbody>${table.rows.map((row) => `<tr>${row.map((cell, idx) => (idx ? `<td data-label="${esc(table.cols[idx])}"><span>${chapterRefs(esc(cell))}</span></td>` : `<td><strong>${esc(cell)}</strong></td>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  const pagerLink = (ch, cls, label) => (ch
    ? `<a href="${ch.id}.html" class="pager-link ${cls}"><span class="pager-label">${esc(label)} · Ch ${esc(ch.number)}</span><span class="pager-title">${esc(titleOf(ch))}</span></a>` : '');

  const header = `<header class="chapter-hero-head"><span class="badge badge-core">Ch ${esc(chapter.number)}</span><h1>${esc(titleOf(chapter))}</h1>
      <p class="chapter-sub-en" lang="${lang === 'en' ? 'zh-Hant' : 'en'}">${esc(lang === 'en' ? chapter.titleZh : chapter.titleEn)}</p>
      <p class="chapter-tagline">${esc(text.tagline)}</p><p class="chapter-summary-note">${esc(text.summary)}</p>${prereqs.length ? `
      <p class="chapter-prereq"><strong>${esc(t.prereq)}</strong>${prereqs.map(([id, zh, en]) => `<a href="${id}.html">Ch ${id.slice(2)} ${esc(lang === 'en' ? en : zh)}</a>`).join(lang === 'en' ? ', ' : '、')}</p>` : ''}
      <p><a href="../index.html#${chapter.id}?lang=${lang}">${esc(t.open)} →</a></p></header>`;
  const sections = [
    section('diagram', t.diagram, site.IcDiagrams.renderChapterDiagram(chapter.id, text.diagramSpec, lang)),
    section('principles', t.principles, `<div class="principles-grid">${text.corePrinciples.map((item) => `<div class="principle-card${item.table ? ' has-table' : ''}"><h3 class="chapter-card-title">${esc(item.heading)}</h3>
      <p>${esc(item.explanation)}</p>${item.table ? smallTable(item.table) : ''}${item.links ? `<p class="ref-links">${linkList(item.links, lang)}</p>` : ''}</div>`).join('')}</div>`),
    section('ipo', t.handoff, `${site.IcDiagrams.renderHandoffLists(text.handoff, lang)}
      <ol class="flow-ol">${text.flowSteps.map((step) => `<li><strong>${esc(step.step)}</strong> — ${esc(step.detail)}</li>`).join('')}</ol>`),
    section('math', t.math, text.equations.map((eq) => `<div class="equation-card"><h3 class="chapter-card-title">${esc(eq.name)}</h3>
      <div class="equation-formula">${esc(eq.formula)}</div>
      <p class="equation-meta"><strong>${esc(t.vars)}</strong>${esc(eq.variables)}</p>
      <p class="equation-meta"><strong>${esc(t.example)}</strong>${esc(eq.workedExample)}</p></div>`).join('')),
    snippet ? section('snippet', t.snippet, `<div class="snippet-card"><div class="snippet-head"><strong>${esc(snippet.title)}</strong> <span class="badge badge-core">${esc(snippet.format)}</span></div>
      <pre class="snippet-code" tabindex="0"><code>${esc(snippet.code)}</code></pre><p class="snippet-caption">${esc(snippet.caption)}</p></div>`) : '',
    section('ppa', t.tradeoffs, `<div class="table-wrap tradeoff-wrap"><table class="data-table tradeoff-table"><thead><tr>${t.cols.map((col) => `<th>${esc(col)}</th>`).join('')}</tr></thead>
      <tbody>${text.tradeoffs.map((row) => `<tr><td><strong>${esc(row.option)}</strong></td>${[row.performance, row.power, row.area, row.bestUseCase]
        .map((cell, idx) => `<td data-label="${esc(t.cols[idx + 1])}">${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`),
    section('pitfalls', t.pitfalls, text.pitfalls.map((item) => `<div class="pitfall-card"><h3 class="chapter-card-title">${esc(item.title)}</h3><ul>
      <li><strong>${esc(t.symptom)}</strong> — ${esc(item.symptom)}</li><li><strong>${esc(t.cause)}</strong> — ${esc(item.rootCause)}</li>
      <li><strong>${esc(t.prevention)}</strong> — ${esc(item.prevention)}</li></ul></div>`).join('')),
    debugCase ? section('case', t.debug, `<article class="debug-case-card"><h3>${esc(debugCase.title)}</h3><p>${esc(debugCase.node)}</p><ol>
      ${[debugCase.symptom, debugCase.clue, debugCase.rootCause, debugCase.fix].map((line, idx) => `<li><strong>${esc(t.steps[idx])}</strong> — ${esc(line)}</li>`).join('')}</ol></article>`) : '',
    section('refs', t.refs, `<ul class="ref-list">${chapter.references.map((ref) => `<li><span class="badge badge-${esc(ref.tier.toLowerCase())}">${esc(ref.tier)}</span><span>${esc(ref.citation)}${ref.links ? ` ${linkList(ref.links, lang)}` : ''}</span></li>`).join('')}</ul>
      ${chapter.furtherReading ? `<h3 class="ref-further-title">${esc(t.further)}</h3><ul class="ref-list">${chapter.furtherReading.map((item) => `<li><span>${linkList([{
        label: lang === 'en' ? item.labelEn : item.labelZh, url: (lang === 'en' && item.urlEn) || item.url }], lang)}</span></li>`).join('')}</ul>` : ''}`),
  ];
  const pager = `${pagerLink(prev, '', t.prev)}${pagerLink(next, 'pager-next', t.next)}`;
  return [
    header,
    `<nav class="static-page-toc" aria-label="${esc(t.toc)}"><strong>${esc(t.toc)}</strong>${tocLinks.join('')}</nav>`,
    ...sections,
    `<footer class="chapter-pager">${pager}</footer>`,
  ].join('\n');
}

/**
 * @param {!Object} data Full hub dataset.
 * @param {string} hubRoot Site root the pages are written to.
 * @return {number} Number of chapter pages written.
 */
export function buildStaticPages(data, hubRoot) {
  const site = loadSiteScripts(hubRoot);
  const files = [];
  const write = (file, options) => {
    fs.writeFileSync(path.join(hubRoot, file), page({ ...options, file, version: data.version }), 'utf8');
    files.push(file);
  };

  for (const lang of ['zh', 'en']) {
    const t = TEXT[lang];
    const otherDir = lang === 'zh' ? 'en' : 'zh';
    const titleOf = (ch) => (lang === 'en' ? ch.titleEn : ch.titleZh);
    fs.mkdirSync(path.join(hubRoot, t.dir), { recursive: true });

    write(`${t.dir}/index.html`, {
      lang,
      otherFile: `${otherDir}/index.html`,
      title: `${t.index} | IC Design Knowledge Hub`,
      description: t.lead,
      hash: '#home',
      body: `<h1>${esc(t.site)}</h1><p>${esc(t.lead)}</p><ol class="static-page-list">${data.chapters.map((ch) => `<li><a href="${ch.id}.html">${esc(titleOf(ch))}</a><br>${esc(lang === 'en' ? ch.en.tagline : ch.tagline)}</li>`).join('')}</ol>`,
    });

    data.chapters.forEach((ch, idx) => {
      write(`${t.dir}/${ch.id}.html`, {
        lang,
        otherFile: `${otherDir}/${ch.id}.html`,
        title: `Ch ${ch.number}: ${titleOf(ch)} | IC Design Knowledge Hub`,
        description: shorten(lang === 'en' ? ch.en.summary : ch.summary, 155),
        hash: `#${ch.id}`,
        body: chapterBody(ch, lang, site, data.chapters[idx - 1], data.chapters[idx + 1]),
      });
    });
  }

  const urls = [''].concat(files).map((file) => `  <url><loc>${SITE_URL}${file}</loc></url>`).join('\n');
  fs.writeFileSync(path.join(hubRoot, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, 'utf8');
  return files.length - 2;
}
