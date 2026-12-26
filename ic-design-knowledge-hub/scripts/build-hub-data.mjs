/**
 * @fileoverview Merges all Research Swarm specialist outputs (24 chapters +
 * 72 bilingual glossary terms) into unified JSON and offline JS bundle for
 * IC Design Knowledge Hub, and performs automated schema & compliance checks.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const SWARM_PROJ = path.join(PROJECT_ROOT, 'research-swarm/projects/ic-design-knowledge-hub');
const HUB_ROOT = path.join(PROJECT_ROOT, 'ic-design-knowledge-hub');

const SPECIALIST_FILES = [
  '02-domain-notes/ic-arch-rtl-specialist/chapters-p1-p2.json',
  '02-domain-notes/ic-verification-dft-specialist/chapters-p3.json',
  '02-domain-notes/ic-synthesis-pnr-signoff-specialist/chapters-p4.json',
  '02-domain-notes/ic-ams-memory-pkg-specialist/chapters-p5-p6.json',
];

const GLOSSARY_FILE = path.join(SWARM_PROJ, '03-knowledge-architecture/glossary-master.json');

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
  for (const rel of SPECIALIST_FILES) {
    const abs = path.join(SWARM_PROJ, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing specialist output: ${abs}`);
    }
    const payload = readJson(abs);
    if (!Array.isArray(payload.chapters) || payload.chapters.length === 0) {
      throw new Error(`Empty chapters in ${rel}`);
    }
    for (const ch of payload.chapters) {
      allChapters.push(ch);
    }
  }

  // Sort by numeric chapter number 01..24
  allChapters.sort((a, b) => Number(a.number) - Number(b.number));

  const glossaryPayload = readJson(GLOSSARY_FILE);
  const glossary = glossaryPayload.terms || [];

  // Automated quality checks
  const issues = [];
  if (allChapters.length !== 24) {
    issues.push(`Expected 24 chapters, got ${allChapters.length}`);
  }
  const seenIds = new Set();
  for (const ch of allChapters) {
    if (seenIds.has(ch.id)) {
      issues.push(`Duplicate chapter id: ${ch.id}`);
    }
    seenIds.add(ch.id);
    if (!ch.corePrinciples || ch.corePrinciples.length < 3) {
      issues.push(`${ch.id}: corePrinciples < 3`);
    }
    if (!ch.equations || ch.equations.length < 1) {
      issues.push(`${ch.id}: equations < 1`);
    }
    if (!ch.flowSteps || ch.flowSteps.length < 4) {
      issues.push(`${ch.id}: flowSteps < 4`);
    }
    if (!ch.tradeoffs || ch.tradeoffs.length < 3) {
      issues.push(`${ch.id}: tradeoffs < 3`);
    }
    if (!ch.pitfalls || ch.pitfalls.length < 2) {
      issues.push(`${ch.id}: pitfalls < 2`);
    }
    if (!ch.references || ch.references.length < 2) {
      issues.push(`${ch.id}: references < 2`);
    }
  }

  if (glossary.length < 60) {
    issues.push(`Expected >= 60 glossary terms, got ${glossary.length}`);
  }

  const unified = {
    schemaVersion: 1,
    projectName: 'IC Design Knowledge Hub',
    generatedUtc: new Date().toISOString(),
    chapterCount: allChapters.length,
    glossaryCount: glossary.length,
    chapters: allChapters,
    glossary: glossary,
  };

  const outDataDir = path.join(HUB_ROOT, 'data');
  fs.mkdirSync(outDataDir, { recursive: true });
  const jsonOut = path.join(outDataDir, 'hub-data.json');
  fs.writeFileSync(jsonOut, JSON.stringify(unified, null, 2), 'utf8');

  const bundleOut = path.join(HUB_ROOT, 'js/hub-data-bundle.js');
  const bundleSrc = `/* Auto-generated unified dataset for offline file:// and HTTP viewing */\nwindow.IC_DESIGN_HUB_DATA = ${JSON.stringify(unified)};\n`;
  fs.writeFileSync(bundleOut, bundleSrc, 'utf8');

  // Also record deliverable pointer in Research Swarm 04-deliverables
  const delivNote = path.join(SWARM_PROJ, '04-deliverables/DELIVERABLE_INDEX.md');
  fs.writeFileSync(delivNote, [
    '# IC Design Knowledge Hub 交付索引',
    '',
    `- **正式網站入口**：\`${path.join(HUB_ROOT, 'index.html')}\``,
    `- **統一結構化資料**：\`${jsonOut}\``,
    `- **章節總數**：${allChapters.length} 章（6 大支柱）`,
    `- **雙語術語總數**：${glossary.length} 詞條`,
    `- **生成時間（UTC）**：${unified.generatedUtc}`,
  ].join('\n'), 'utf8');

  if (issues.length > 0) {
    console.error('BUILD WARNINGS/ISSUES:\n' + issues.map((x) => `  - ${x}`).join('\n'));
    process.exit(2);
  }
  console.log(`BUILD OK: ${allChapters.length} chapters, ${glossary.length} glossary terms -> ${jsonOut}`);
}

main();
