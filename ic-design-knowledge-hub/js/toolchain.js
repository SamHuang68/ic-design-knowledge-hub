/**
 * @fileoverview Bilingual (ZH/EN) interactive EDA Tool Chain workbench for
 * IC Design Knowledge Hub v1.2.0.
 * Renders 3 tabs: Front-End Tool Chain (7 stages), Back-End Tool Chain (7 stages),
 * and Advanced-Node Mandatory Extra Checks (<=7nm / GAA / 2nm BSPDN / 3D-IC).
 */

(function initToolchainModule(global) {
  'use strict';

  let activeTab = 'frontend';

  /**
   * Escapes HTML special characters.
   * @param {string} val Raw string.
   * @return {string} Safe HTML string.
   */
  function esc(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Renders a confidence badge in ZH or EN.
   * @param {string} conf Raw confidence ('高' | '中' | '低').
   * @param {boolean} isEn English flag.
   * @return {string} Badge HTML.
   */
  function renderConfBadge(conf, isEn) {
    const isHigh = conf === '高' || conf === 'High';
    const cls = isHigh ? 'badge-e1' : 'badge-e3';
    const label = isEn
      ? (isHigh ? 'Confidence: High' : 'Confidence: Medium')
      : `可信度：${conf || '高'}`;
    return `<span class="badge ${cls}">${esc(label)}</span>`;
  }

  /**
   * Renders Front-End or Back-End stage cards.
   * @param {!Array<!Object>} stages Stage array.
   * @param {string} prefix Stage prefix ('FE' | 'BE').
   * @param {boolean} isEn English flag.
   * @return {string} HTML markup.
   */
  function renderStages(stages, prefix, isEn) {
    return `
      <div class="tc-grid">
        ${stages.map((st) => {
          const title = isEn ? st.stageEn : st.stageZh;
          const sub = isEn ? st.stageZh : st.stageEn;
          const dom = isEn ? st.marketDominanceEn : st.marketDominanceZh;
          const v = st.vendors || {};
          const chChips = (st.chapters || []).map((cid) =>
            `<button type="button" class="track-chip" data-tc-jump="${esc(cid)}">${esc(cid.toUpperCase())}</button>`
          ).join('');
          const artifacts = (st.keyArtifacts || []).map((a) => `<code>${esc(a)}</code>`).join(' ');
          const srcs = (st.sources || []).slice(0, 3).map((s) =>
            `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`
          ).join(' · ');

          return `
            <article class="tc-card">
              <div class="tc-card-head">
                <div>
                  <div class="tc-meta-row">
                    <span class="badge badge-core">${prefix}-0${esc(st.order)}</span>
                    ${renderConfBadge(st.confidence, isEn)}
                  </div>
                  <h4>${esc(title)}</h4>
                  <div class="tc-sub">${esc(sub)}</div>
                </div>
                <div class="tc-chapters">${chChips}</div>
              </div>

              <div class="tc-golden-box">
                <div class="tc-golden-label">${isEn ? 'INDUSTRY GOLDEN STANDARD' : '業界事實標準（Golden Standard）'}</div>
                <div class="tc-golden-val">${esc(st.goldenStandard)}</div>
                <p class="tc-golden-desc">${esc(dom)}</p>
              </div>

              <div class="tc-vendors-grid">
                <div class="tc-vendor-cell">
                  <span class="tc-v-name">Synopsys</span>
                  <span class="tc-v-tools">${esc(v.synopsys || '—')}</span>
                </div>
                <div class="tc-vendor-cell">
                  <span class="tc-v-name">Cadence</span>
                  <span class="tc-v-tools">${esc(v.cadence || '—')}</span>
                </div>
                <div class="tc-vendor-cell">
                  <span class="tc-v-name">Siemens EDA</span>
                  <span class="tc-v-tools">${esc(v.siemens || '—')}</span>
                </div>
                <div class="tc-vendor-cell">
                  <span class="tc-v-name">${isEn ? 'Other / Open-Source' : '其他 / 開源工具'}</span>
                  <span class="tc-v-tools">${esc(v.otherOpen || '—')}</span>
                </div>
              </div>

              <div class="tc-foot">
                <div><strong>${isEn ? 'Artifacts:' : '關鍵檔案：'}</strong> ${artifacts}</div>
                ${srcs ? `<div class="tc-sources"><strong>${isEn ? 'Sources:' : '參考來源：'}</strong> ${srcs}</div>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  /**
   * Renders Advanced-Node mandatory extra tools and signoff checks.
   * @param {!Array<!Object>} checks Advanced check array.
   * @param {boolean} isEn English flag.
   * @return {string} HTML markup.
   */
  function renderAdvancedChecks(checks, isEn) {
    return `
      <div class="tc-adv-banner">
        <strong>${isEn ? 'MATURE NODE (28nm+) vs. ADVANCED NODE (≤7nm FinFET → 2nm GAA / BSPDN & 2.5D/3D-IC)' : '成熟製程（28nm+）vs. 先進製程（≤ 7nm FinFET → 2nm GAA / BSPDN 與 2.5D/3D-IC）邊界說明'}</strong>
        <p>${isEn
          ? 'Below 16nm/7nm, traditional deterministic corner checks and standalone DRC/LVS are no longer sufficient. Multi-patterning/EUV stochastics, statistical POCV/LVF, dynamic IR-aware timing, Fin/Gate-level EM, whole-chip ESD (PERC), and 3D thermal/warpage co-signoff become mandatory tape-out gates.'
          : '跨入 16nm / 7nm 以下節點後，傳統單一 Corner STA 與獨立 DRC/LVS 已無法保證一次流片成功。多重曝光／EUV 隨機缺陷、統計式 POCV/LVF、動態 IR-Aware 時序、Fin/Gate 級電遷移、全晶片 ESD/Latch-up（PERC）與 2.5D/3D-IC 熱力耦合皆升級為強制 Tape-Out 門禁。'}</p>
      </div>
      <div class="tc-grid">
        ${checks.map((ck) => {
          const title = isEn ? ck.titleEn : ck.titleZh;
          const sub = isEn ? ck.titleZh : ck.titleEn;
          const mature = isEn ? ck.matureNodePracticeEn : ck.matureNodePracticeZh;
          const adv = isEn ? ck.advancedRequirementEn : ck.advancedRequirementZh;
          const risk = isEn ? ck.failureRiskEn : ck.failureRiskZh;
          const tools = (ck.mandatoryTools || []).map((t) => `<span class="badge badge-core">${esc(t)}</span>`).join(' ');
          const srcs = (ck.sources || []).slice(0, 3).map((s) =>
            `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`
          ).join(' · ');

          return `
            <article class="tc-card tc-adv-card">
              <div class="tc-card-head">
                <div>
                  <div class="tc-meta-row">
                    <span class="badge badge-specialist">${esc(ck.nodeThreshold)}</span>
                    <span class="badge badge-core">${esc(ck.domainSide)}</span>
                    ${renderConfBadge(ck.confidence, isEn)}
                  </div>
                  <h4>${esc(ck.order)}. ${esc(title)}</h4>
                  <div class="tc-sub">${esc(sub)}</div>
                </div>
              </div>

              <div class="tc-compare-row">
                <div class="tc-compare-col tc-mature">
                  <div class="tc-col-label">${isEn ? 'Mature Node (28nm+) Baseline' : '成熟製程（28nm+）常規做法'}</div>
                  <p>${esc(mature)}</p>
                </div>
                <div class="tc-compare-col tc-advanced">
                  <div class="tc-col-label">${isEn ? 'Advanced-Node Mandatory Addition' : '先進製程追加必跑工具與物理原因'}</div>
                  <p>${esc(adv)}</p>
                </div>
              </div>

              <div class="tc-tools-row">
                <span class="tc-tools-label">${isEn ? 'Mandatory / Certified Tools:' : '業界必跑／認證工具：'}</span>
                <div class="tc-tools-pills">${tools}</div>
              </div>

              <div class="tc-risk-box">
                <strong>${isEn ? 'Tape-Out / Yield Risk if Skipped:' : '漏跑之流片／良率風險：'}</strong> ${esc(risk)}
              </div>

              ${srcs ? `<div class="tc-foot"><div class="tc-sources"><strong>${isEn ? 'Sources:' : '參考來源：'}</strong> ${srcs}</div></div>` : ''}
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  /**
   * Mounts or re-renders the EDA Tool Chain workbench.
   * @param {!HTMLElement} tabsEl Tab list container.
   * @param {!HTMLElement} panelEl Active panel container.
   * @param {!Object} toolchainData Unified toolchain data ({frontend, backend, advancedNode}).
   * @param {string} lang Active language ('zh' | 'en').
   * @param {function(string): void} onJumpChapter Callback to jump to chapter ID.
   */
  function mountToolchain(tabsEl, panelEl, toolchainData, lang, onJumpChapter) {
    if (!toolchainData) {
      panelEl.innerHTML = '<p style="color:#526071;">EDA Tool Chain dataset not loaded.</p>';
      return;
    }
    const isEn = lang === 'en';
    const fe = toolchainData.frontend || [];
    const be = toolchainData.backend || [];
    const adv = toolchainData.advancedNode || [];

    const tabs = [
      { id: 'frontend', label: isEn ? `Front-End Tool Chain (${fe.length} Stages)` : `Front-End 前端工具鏈（${fe.length} 階段）` },
      { id: 'backend', label: isEn ? `Back-End Tool Chain (${be.length} Stages)` : `Back-End 後端與簽核工具鏈（${be.length} 階段）` },
      { id: 'advanced', label: isEn ? `Advanced-Node Extra Checks (${adv.length} Gates)` : `先進製程追加工具與檢查（${adv.length} 大門禁）` },
    ];

    function renderActive() {
      tabsEl.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.setAttribute('aria-selected', btn.dataset.tcTab === activeTab ? 'true' : 'false');
      });

      if (activeTab === 'frontend') {
        panelEl.innerHTML = renderStages(fe, 'FE', isEn);
      } else if (activeTab === 'backend') {
        panelEl.innerHTML = renderStages(be, 'BE', isEn);
      } else {
        panelEl.innerHTML = renderAdvancedChecks(adv, isEn);
      }

      panelEl.querySelectorAll('[data-tc-jump]').forEach((btn) => {
        btn.addEventListener('click', () => onJumpChapter(btn.getAttribute('data-tc-jump')));
      });
    }

    tabsEl.innerHTML = tabs.map((t) => `
      <button type="button" class="filter-btn" role="tab" data-tc-tab="${t.id}" aria-selected="${t.id === activeTab ? 'true' : 'false'}">
        ${esc(t.label)}
      </button>
    `).join('');

    tabsEl.onclick = (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        activeTab = btn.dataset.tcTab;
        renderActive();
      }
    };

    renderActive();
  }

  global.IcToolchain = {
    mountToolchain: mountToolchain,
  };
}(window));
