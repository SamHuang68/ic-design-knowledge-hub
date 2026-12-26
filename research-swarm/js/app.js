/**
 * @fileoverview Main controller for Research Swarm Console.
 * Loads research-blueprints.json (with offline file:// fallback) and wires
 * stage stepper, IC Design Knowledge Hub pillar filters, radar comparison, and
 * dynamic /swarm prompt generator.
 */

(function initResearchSwarmApp(global) {
  'use strict';

  /**
   * Loads blueprint data from JSON via fetch, falling back to offline bundle
   * when opened directly from the local filesystem (file://).
   * @return {!Promise<!Object>} Resolved dataset.
   */
  async function loadSwarmData() {
    try {
      const response = await fetch('./research-blueprints.json');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (err) {
      if (global.RESEARCH_SWARM_FALLBACK) {
        return global.RESEARCH_SWARM_FALLBACK;
      }
      throw err;
    }
  }

  /**
   * Builds a ready-to-paste /swarm prompt from current form inputs.
   * @param {!Object} blueprint Selected blueprint.
   * @param {string} projectName Project title.
   * @param {string} securityTier Security tier (L1..L4).
   * @param {!Array<string>} extraSpecialists Additional specialist IDs.
   * @param {string} workdir Workspace directory path.
   * @return {{prompt: string, totalAgents: number, allSpecialists: !Array<string>}}
   */
  function buildSwarmPrompt(blueprint, projectName, securityTier, extraSpecialists, workdir) {
    const allSpecialists = blueprint.specialists.concat(extraSpecialists);
    const offlineOnly = securityTier === 'L3' || securityTier === 'L4';
    const coreList = offlineOnly
      ? ['research-director', 'knowledge-architect', 'technical-synthesizer', 'fact-qa-auditor']
      : ['research-director', 'source-librarian', 'knowledge-architect', 'technical-synthesizer', 'hub-integrator', 'fact-qa-auditor'];
    const totalAgents = coreList.length + allSpecialists.length;

    const securityLine = offlineOnly
      ? `${securityTier}（強制 offline-local，嚴禁任何外部搜尋、雲端 API 或機密關鍵字外傳）`
      : `${securityTier}（允許公開一手文獻檢索；嚴禁引入中系軟體、模型或服務）`;

    const specialistLines = allSpecialists
      .map((sp, i) => `  ${i + 1}. ${sp}：專責該垂直技術軸線之深度研究、公式推導、工程權衡與實務陷阱。`)
      .join('\n');

    const prompt = [
      `/swarm 請啟動「專業主題研究蜂群（Research Swarm）」執行專案「${projectName}」，嚴格遵守 research-swarm/ 目錄下之權威規範（SWARM_PLAYBOOK.md、research-methodology.md、research-blueprints.json、design-system.md）。`,
      '',
      '【專案輸入】',
      `- 專案名稱：${projectName}`,
      `- 選用藍圖 ID：${blueprint.id}`,
      `- 資安分級與模式：${securityLine}`,
      `- 蜂群總編制：${totalAgents} Subagents（${coreList.length} 位核心角色 + ${allSpecialists.length} 位動態領域專家）`,
      `- 專案工作目錄：${workdir}`,
      '',
      '【核心角色（Core Roles）】',
      coreList.map((role, i) => `  ${i + 1}. ${role}`).join('\n'),
      '',
      '【動態領域專家池（Scalable Domain Specialists）】',
      specialistLines,
      '',
      '【強制規範】',
      '- 繁體中文詳盡撰寫搭配精準英文專業術語，英文主標題採 Title Case。',
      '- 每筆關鍵技術數據標註 E1–E4 證據等級與出處，無公開確證處誠實登錄於 unknowns-ledger.md。',
      '- 遵循 KISS（先完成完整階段成果，再由 fact-qa-auditor 集中稽核一輪 + 一次再確認）。',
      '- 零個人姓名、零 Emoji、零中系依賴；淺色編輯工程美學（Rule 0003）。',
    ].join('\n');

    return { prompt, totalAgents, allSpecialists };
  }

  /**
   * Initializes all interactive sections after data loads.
   * @param {!Object} data Loaded research swarm dataset.
   */
  function bootstrap(data) {
    const R = global.ResearchRenderers;

    // 1. Pipeline Stepper
    const stepperEl = document.getElementById('stage-stepper');
    const detailEl = document.getElementById('stage-detail-container');
    let activeStageIdx = 0;

    function selectStage(idx) {
      activeStageIdx = idx;
      const tabs = stepperEl.querySelectorAll('.stage-tab');
      tabs.forEach((btn, i) => {
        btn.setAttribute('aria-selected', i === activeStageIdx ? 'true' : 'false');
      });
      R.renderStageDetail(detailEl, data.pipelineStages[activeStageIdx]);
    }

    stepperEl.innerHTML = data.pipelineStages.map((stage, idx) => `
      <button type="button" class="stage-tab" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-idx="${idx}">
        <span class="stage-tab-code">${R.escapeHtml(stage.code)}</span>
        <span class="stage-tab-title">${R.escapeHtml(stage.title)}</span>
      </button>
    `).join('');

    stepperEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.stage-tab');
      if (btn) {
        selectStage(Number(btn.dataset.idx));
      }
    });
    selectStage(0);

    // 2. Role Evolution
    R.renderRoleEvolution(document.getElementById('role-evolution-body'), data.roleEvolution);

    // 3. Flagship IC Design Knowledge Hub Pillars + Specialist Filter
    const filterBar = document.getElementById('specialist-filter-bar');
    const pillarsGrid = document.getElementById('flagship-pillars-grid');
    const specialistIds = Array.from(new Set(data.flagshipProject.pillars.map((p) => p.specialist)));
    const filterOptions = [{ id: 'all', label: '全部 6 大支柱（24 章）' }]
      .concat(specialistIds.map((id) => ({ id: id, label: id })));

    let activeSpecialist = 'all';

    function updatePillars() {
      filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.dataset.specialist === activeSpecialist ? 'true' : 'false');
      });
      R.renderFlagshipPillars(pillarsGrid, data.flagshipProject.pillars, activeSpecialist);
    }

    filterBar.innerHTML = filterOptions.map((opt) => `
      <button type="button" class="filter-btn" data-specialist="${R.escapeHtml(opt.id)}" aria-pressed="${opt.id === 'all' ? 'true' : 'false'}">
        ${R.escapeHtml(opt.label)}
      </button>
    `).join('');

    filterBar.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        activeSpecialist = btn.dataset.specialist;
        updatePillars();
      }
    });
    updatePillars();

    // 4. Blueprints & Dual Radar Compare
    R.renderBlueprints(document.getElementById('blueprints-grid'), data.blueprints);

    const selectA = document.getElementById('compare-a');
    const selectB = document.getElementById('compare-b');
    const optionsHtml = data.blueprints
      .map((bp) => `<option value="${R.escapeHtml(bp.id)}">${R.escapeHtml(bp.name)} (${bp.recommendedSubagents} Agents)</option>`)
      .join('');
    selectA.innerHTML = optionsHtml;
    selectB.innerHTML = optionsHtml;
    selectA.value = data.blueprints[0].id;
    selectB.value = data.blueprints[1].id;

    function updateComparison() {
      const bpA = data.blueprints.find((b) => b.id === selectA.value) || data.blueprints[0];
      const bpB = data.blueprints.find((b) => b.id === selectB.value) || data.blueprints[1];
      global.ResearchRadarChart.renderRadarChart(
        document.getElementById('radar-container'),
        data.radarDimensions,
        bpA,
        bpB
      );
      document.getElementById('compare-th-a').textContent = bpA.name;
      document.getElementById('compare-th-b').textContent = bpB.name;
      document.getElementById('compare-table-body').innerHTML = data.radarDimensions.map((dim) => {
        const a = Number(bpA.scores[dim.key] || 0);
        const b = Number(bpB.scores[dim.key] || 0);
        const diff = a - b;
        const sign = diff > 0 ? '+' : '';
        return `
          <tr>
            <td><strong>${R.escapeHtml(dim.label)}</strong></td>
            <td class="tabular-nums">${a}</td>
            <td class="tabular-nums">${b}</td>
            <td class="tabular-nums">${sign}${diff}</td>
          </tr>
        `;
      }).join('');
    }

    selectA.addEventListener('change', updateComparison);
    selectB.addEventListener('change', updateComparison);
    updateComparison();

    // 5. /swarm Dispatch Generator
    const genBlueprint = document.getElementById('gen-blueprint');
    const genName = document.getElementById('gen-project-name');
    const genSecurity = document.getElementById('gen-security');
    const genExtra = document.getElementById('gen-extra-specialists');
    const genWorkdir = document.getElementById('gen-workdir');
    const genSummary = document.getElementById('gen-summary');
    const promptOutput = document.getElementById('prompt-output');
    const copyBtn = document.getElementById('copy-prompt-btn');

    genBlueprint.innerHTML = optionsHtml;
    genBlueprint.value = data.blueprints[0].id;

    function updateGenerator() {
      const bp = data.blueprints.find((b) => b.id === genBlueprint.value) || data.blueprints[0];
      const extras = genExtra.value
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      const result = buildSwarmPrompt(
        bp,
        genName.value.trim() || bp.name,
        genSecurity.value,
        extras,
        genWorkdir.value.trim() || '.\\projects\\research-topic'
      );
      promptOutput.textContent = result.prompt;
      genSummary.textContent = `目前配置：共 ${result.totalAgents} 位 Subagents（領域專家 ${result.allSpecialists.length} 位）· 資安等級 ${genSecurity.value}`;
    }

    genBlueprint.addEventListener('change', () => {
      const bp = data.blueprints.find((b) => b.id === genBlueprint.value);
      if (bp) {
        genSecurity.value = bp.defaultSecurityTier;
        if (bp.id === 'ic-design-knowledge-hub') {
          genName.value = 'IC Design Knowledge Hub';
        } else {
          genName.value = bp.name;
        }
      }
      updateGenerator();
    });

    [genName, genSecurity, genExtra, genWorkdir].forEach((el) => {
      el.addEventListener('input', updateGenerator);
      el.addEventListener('change', updateGenerator);
    });
    updateGenerator();

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(promptOutput.textContent);
        copyBtn.textContent = '已複製';
        setTimeout(() => {
          copyBtn.textContent = '複製指令';
        }, 1500);
      } catch (err) {
        copyBtn.textContent = '請手動選取複製';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadSwarmData()
      .then(bootstrap)
      .catch((err) => {
        const banner = document.getElementById('data-error-banner');
        if (banner) {
          banner.hidden = false;
          banner.textContent = `無法載入 research-blueprints.json：${err.message}`;
        }
      });
  });
}(window));
