/**
 * @fileoverview Merges all Research Swarm specialist outputs (24 ZH chapters +
 * 24 EN chapters + 96 bilingual glossary terms) into unified JSON, a small
 * JS index with one JS file per chapter, the plain chapter pages and the sitemap, and runs
 * automated quality gates.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildStaticPages } from './build-static-pages.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const SWARM_PROJ = path.join(PROJECT_ROOT, 'research-swarm/projects/ic-design-knowledge-hub');
const HUB_ROOT = path.join(PROJECT_ROOT, 'ic-design-knowledge-hub');

const ZH_FILES = [
  '02-domain-notes/ic-arch-rtl-specialist/chapters-p1-p2.json',
  '02-domain-notes/ic-verification-dft-specialist/chapters-p3.json',
  '02-domain-notes/ic-synthesis-pnr-signoff-specialist/chapters-p4.json',
  '02-domain-notes/ic-ams-memory-pkg-specialist/chapters-p5-p6.json',
];

const EN_FILES = [
  '02-domain-notes-en/chapters-p1-p2-en.json',
  '02-domain-notes-en/chapters-p3-en.json',
  '02-domain-notes-en/chapters-p4-en.json',
  '02-domain-notes-en/chapters-p5-p6-en.json',
];

const GLOSSARY_ZH_FILE = path.join(SWARM_PROJ, '03-knowledge-architecture/glossary-master.json');
const GLOSSARY_EN_FILE = path.join(SWARM_PROJ, '03-knowledge-architecture/glossary-en.json');
const GLOSSARY_CHAPTERS_FILE = path.join(SWARM_PROJ, '03-knowledge-architecture/glossary-chapters.json');
const TOOLCHAIN_DIR = path.join(SWARM_PROJ, '02-domain-notes/eda-toolchain');

/**
 * Reads and parses a UTF-8 JSON file.
 * @param {string} filePath Absolute file path.
 * @return {!Object} Parsed JSON object.
 */
function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

/**
 * Main assembly and validation pipeline.
 */
function main() {
  const allChapters = [];
  for (const rel of ZH_FILES) {
    const abs = path.join(SWARM_PROJ, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing ZH specialist output: ${abs}`);
    }
    const payload = readJson(abs);
    for (const ch of (payload.chapters || [])) {
      allChapters.push(ch);
    }
  }
  allChapters.sort((a, b) => Number(a.number) - Number(b.number));

  // Load EN chapter overlays
  const enMap = new Map();
  for (const rel of EN_FILES) {
    const abs = path.join(SWARM_PROJ, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing EN specialist output: ${abs}`);
    }
    const payload = readJson(abs);
    for (const chEn of (payload.chapters || [])) {
      enMap.set(chEn.id, chEn);
    }
  }

  const issues = [];
  if (allChapters.length !== 24) {
    issues.push(`Expected 24 ZH chapters, got ${allChapters.length}`);
  }

  let enChapterCount = 0;
  for (const ch of allChapters) {
    const enData = enMap.get(ch.id);
    if (!enData) {
      issues.push(`Missing EN translation for ${ch.id}`);
    } else {
      if (/\p{Script=Han}/u.test(JSON.stringify(enData))) {
        issues.push(`EN translation for ${ch.id} contains Han characters`);
      }
      ch.en = enData;
      enChapterCount += 1;
    }
    if (!ch.corePrinciples || ch.corePrinciples.length < 3) issues.push(`${ch.id}: corePrinciples < 3`);
    if (!ch.equations || ch.equations.length < 1) issues.push(`${ch.id}: equations < 1`);
    if (!ch.flowSteps || ch.flowSteps.length < 4) issues.push(`${ch.id}: flowSteps < 4`);
    if (!ch.tradeoffs || ch.tradeoffs.length < 3) issues.push(`${ch.id}: tradeoffs < 3`);
    if (!ch.pitfalls || ch.pitfalls.length < 2) issues.push(`${ch.id}: pitfalls < 2`);
    if (!ch.references || ch.references.length < 2) issues.push(`${ch.id}: references < 2`);
    for (const link of [...(ch.references || []).flatMap((r) => r.links || []), ...(ch.furtherReading || [])]) {
      if (!/^(?:https?:\/\/\S+|#ch\d\d(?:\?sec=\w+)?)$/.test(link.url || '') || !(link.label || (link.labelZh && link.labelEn))) {
        issues.push(`${ch.id}: reference link needs a label and a web or chapter address: ${JSON.stringify(link)}`);
      }
    }
  }

  // Merge bilingual glossary
  const glossaryZh = readJson(GLOSSARY_ZH_FILE).terms || [];
  const glossaryEnDefs = fs.existsSync(GLOSSARY_EN_FILE) ? (readJson(GLOSSARY_EN_FILE).definitions || {}) : {};
  const glossaryChapters = readJson(GLOSSARY_CHAPTERS_FILE).chapters || {};
  const chapterIds = new Set(allChapters.map((ch) => ch.id));
  let enTermCount = 0;
  const glossary = glossaryZh.map((item) => {
    const defEn = glossaryEnDefs[item.term];
    if (!defEn) {
      issues.push(`Missing EN glossary definition for "${item.term}"`);
    } else {
      if (/\p{Script=Han}/u.test(defEn)) {
        issues.push(`EN glossary definition for "${item.term}" contains Han characters`);
      }
      enTermCount += 1;
    }
    const chapter = glossaryChapters[item.term];
    if (!chapterIds.has(chapter)) {
      issues.push(`Missing or invalid chapter for glossary term "${item.term}"`);
    }
    return { ...item, chapter, definitionEn: defEn || item.definition };
  });

  if (glossary.length < 60) {
    issues.push(`Expected >= 60 glossary terms, got ${glossary.length}`);
  }

  // Merge EDA Tool Chain (Front-End, Back-End, Advanced-Node)
  const feTc = readJson(path.join(TOOLCHAIN_DIR, 'frontend-toolchain.json'));
  const beTc = readJson(path.join(TOOLCHAIN_DIR, 'backend-toolchain.json'));
  const advTc = readJson(path.join(TOOLCHAIN_DIR, 'advanced-node-checks.json'));

  const toolchain = {
    frontend: (feTc.stages || []).sort((a, b) => Number(a.order) - Number(b.order)),
    backend: (beTc.stages || []).sort((a, b) => Number(a.order) - Number(b.order)),
    advancedNode: (advTc.checks || []).sort((a, b) => Number(a.order) - Number(b.order)),
  };

  if (toolchain.frontend.length < 7) issues.push(`Expected >= 7 frontend toolchain stages, got ${toolchain.frontend.length}`);
  if (toolchain.backend.length < 7) issues.push(`Expected >= 7 backend toolchain stages, got ${toolchain.backend.length}`);
  if (toolchain.advancedNode.length < 6) issues.push(`Expected >= 6 advanced-node checks, got ${toolchain.advancedNode.length}`);

  for (const st of [...toolchain.frontend, ...toolchain.backend]) {
    if (/\p{Script=Han}/u.test(String(st.stageEn || '') + String(st.marketDominanceEn || ''))) {
      issues.push(`Toolchain stage ${st.id} has Han characters in EN fields`);
    }
  }
  for (const ck of toolchain.advancedNode) {
    if (/\p{Script=Han}/u.test(String(ck.titleEn || '') + String(ck.matureNodePracticeEn || '') + String(ck.advancedRequirementEn || '') + String(ck.failureRiskEn || ''))) {
      issues.push(`Advanced check ${ck.id} has Han characters in EN fields`);
    }
  }

  const unified = {
    schemaVersion: 3,
    version: '2.76.1',
    projectName: 'IC Design Knowledge Hub',
    generatedUtc: new Date().toISOString(),
    chapterCount: allChapters.length,
    enChapterCount: enChapterCount,
    glossaryCount: glossary.length,
    enGlossaryCount: enTermCount,
    toolchainCounts: {
      frontend: toolchain.frontend.length,
      backend: toolchain.backend.length,
      advancedNode: toolchain.advancedNode.length,
    },
    toolchain: toolchain,
    chapters: allChapters,
    glossary: glossary,
  };

  const outDataDir = path.join(HUB_ROOT, 'data');
  fs.mkdirSync(outDataDir, { recursive: true });
  const jsonOut = path.join(outDataDir, 'hub-data.json');
  fs.writeFileSync(jsonOut, JSON.stringify(unified, null, 2), 'utf8');

  // The same data for the pages, as scripts so that file:// works: an index with chapter titles
  // only, and one file per chapter with the rest
  const INDEX_FIELDS = ['id', 'number', 'pillar', 'titleZh', 'titleEn'];
  const chapterDir = path.join(HUB_ROOT, 'js/chapters');
  fs.mkdirSync(chapterDir, { recursive: true });
  const indexChapters = allChapters.map((ch) => {
    const entries = Object.entries(ch);
    const text = Object.fromEntries(entries.filter(([key]) => !INDEX_FIELDS.includes(key)));
    fs.writeFileSync(path.join(chapterDir, `${ch.id}.js`),
      `/* Auto-generated bilingual (ZH/EN) text of ${ch.id} */\n(window.IC_DESIGN_HUB_CHAPTERS = window.IC_DESIGN_HUB_CHAPTERS || {}).${ch.id} = ${JSON.stringify(text)};\n`, 'utf8');
    return Object.fromEntries(entries.filter(([key]) => INDEX_FIELDS.includes(key)));
  });
  fs.writeFileSync(path.join(HUB_ROOT, 'js/hub-data-index.js'),
    `/* Auto-generated bilingual (ZH/EN) index: glossary, toolchain and chapter titles */\nwindow.IC_DESIGN_HUB_DATA = ${JSON.stringify({ ...unified, chapters: indexChapters })};\n`, 'utf8');

  if (issues.length > 0) {
    console.error('BUILD ISSUES:\n' + issues.map((x) => `  - ${x}`).join('\n'));
    process.exit(2);
  }
  const pageCount = buildStaticPages(unified, HUB_ROOT);
  console.log(`BUILD OK v2.76.1: ${allChapters.length} ZH+EN chapters, ${glossary.length} glossary terms, EDA toolchain (${toolchain.frontend.length} FE / ${toolchain.backend.length} BE / ${toolchain.advancedNode.length} Adv), ${pageCount} static chapter pages -> ${jsonOut}`);
}

main();
