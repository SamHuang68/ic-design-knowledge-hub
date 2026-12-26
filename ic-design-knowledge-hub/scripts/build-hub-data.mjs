/**
 * @fileoverview Merges all Research Swarm specialist outputs (24 ZH chapters +
 * 24 EN chapters + 72 bilingual glossary terms) into unified JSON and offline
 * JS bundle for IC Design Knowledge Hub v1.1.0, and runs automated quality gates.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
  }

  // Merge bilingual glossary
  const glossaryZh = readJson(GLOSSARY_ZH_FILE).terms || [];
  const glossaryEnDefs = fs.existsSync(GLOSSARY_EN_FILE) ? (readJson(GLOSSARY_EN_FILE).definitions || {}) : {};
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
    return { ...item, definitionEn: defEn || item.definition };
  });

  if (glossary.length < 60) {
    issues.push(`Expected >= 60 glossary terms, got ${glossary.length}`);
  }

  const unified = {
    schemaVersion: 2,
    version: '1.1.0',
    projectName: 'IC Design Knowledge Hub',
    generatedUtc: new Date().toISOString(),
    chapterCount: allChapters.length,
    enChapterCount: enChapterCount,
    glossaryCount: glossary.length,
    enGlossaryCount: enTermCount,
    chapters: allChapters,
    glossary: glossary,
  };

  const outDataDir = path.join(HUB_ROOT, 'data');
  fs.mkdirSync(outDataDir, { recursive: true });
  const jsonOut = path.join(outDataDir, 'hub-data.json');
  fs.writeFileSync(jsonOut, JSON.stringify(unified, null, 2), 'utf8');

  const bundleOut = path.join(HUB_ROOT, 'js/hub-data-bundle.js');
  const bundleSrc = `/* Auto-generated bilingual (ZH/EN) dataset for offline file:// and HTTP viewing */\nwindow.IC_DESIGN_HUB_DATA = ${JSON.stringify(unified)};\n`;
  fs.writeFileSync(bundleOut, bundleSrc, 'utf8');

  if (issues.length > 0) {
    console.error('BUILD ISSUES:\n' + issues.map((x) => `  - ${x}`).join('\n'));
    process.exit(2);
  }
  console.log(`BUILD OK v1.1.0: ${allChapters.length} ZH+EN chapters (${enChapterCount} EN), ${glossary.length} glossary terms (${enTermCount} EN) -> ${jsonOut}`);
}

main();
