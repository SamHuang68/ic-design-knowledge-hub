/**
 * @fileoverview Bilingual (ZH/EN) interactive EDA Tool Chain workbench for
 * IC Design Knowledge Hub v1.3.0.
 * Streamlined visual-first matrix: Golden Standard + 4-vendor strip visible at
 * a glance, with rationale, failure risks, and primary sources in collapsible details.
 */

(function initToolchainModule(global) {
  'use strict';

  let activeTab = 'frontend';
  let rerenderFn = null;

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
   * Renders Front-End or Back-End compact tool matrix cards.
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
                    <span class="badge badge-e1">${isEn ? 'Golden:' : '業界標準：'} ${esc(st.goldenStandard)}</span>
                  </div>
                  <h4>${esc(title)}</h4>
                </div>
                <div class="tc-chapters">${chChips}</div>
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
                  <span class="tc-v-name">${isEn ? 'Other / Open' : '其他 / 開源'}</span>
                  <span class="tc-v-tools">${esc(v.otherOpen || '—')}</span>
                </div>
              </div>

              <details class="tc-details">
                <summary>${isEn ? 'Standard rationale, artifacts & sources' : '展開：業界標準原因、檔案格式與來源'}</summary>
                <div class="tc-details-body">
                  <div>${esc(dom)}</div>
                  <div><strong>${isEn ? 'Artifacts:' : '關鍵檔案：'}</strong> ${artifacts}</div>
                  ${srcs ? `<div class="tc-sources"><strong>${isEn ? 'Sources:' : '來源：'}</strong> ${srcs}</div>` : ''}
                </div>
              </details>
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
      <div class="tc-grid">
        ${checks.map((ck) => {
          const title = isEn ? ck.titleEn : ck.titleZh;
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
                  </div>
                  <h4>${esc(ck.order)}. ${esc(title)}</h4>
                </div>
              </div>

              <div class="tc-tools-row">
                <div class="tc-tools-pills">${tools}</div>
              </div>

              <div class="tc-compare-row">
                <div class="tc-compare-col tc-mature">
                  <div class="tc-col-label">${isEn ? 'Mature (28nm+)' : '成熟製程（28nm+）'}</div>
                  <p>${esc(mature)}</p>
                </div>
                <div class="tc-compare-col tc-advanced">
                  <div class="tc-col-label">${isEn ? 'Advanced-Node Mandatory' : '先進製程強制追加'}</div>
                  <p>${esc(adv)}</p>
                </div>
              </div>

              <details class="tc-details">
                <summary>${isEn ? 'Failure risk if skipped & primary sources' : '展開：漏跑風險與官方來源'}</summary>
                <div class="tc-details-body">
                  <div class="tc-risk-box" style="margin:0;">
                    <strong>${isEn ? 'Risk:' : '失效風險：'}</strong> ${esc(risk)}
                  </div>
                  ${srcs ? `<div class="tc-sources"><strong>${isEn ? 'Sources:' : '來源：'}</strong> ${srcs}</div>` : ''}
                </div>
              </details>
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
   * @param {!Object} toolchainData Unified toolchain data.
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
      { id: 'frontend', label: isEn ? `Front-End (${fe.length})` : `Front-End 前端（${fe.length}）` },
      { id: 'backend', label: isEn ? `Back-End (${be.length})` : `Back-End 後端（${be.length}）` },
      { id: 'advanced', label: isEn ? `Advanced-Node Gates (${adv.length})` : `先進製程追加門禁（${adv.length}）` },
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

    rerenderFn = renderActive;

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

  /**
   * Programmatically activates a toolchain tab (used by Flow Map clicks).
   * @param {string} tabId Target tab ('frontend' | 'backend' | 'advanced').
   */
  function selectTab(tabId) {
    if (tabId === 'frontend' || tabId === 'backend' || tabId === 'advanced') {
      activeTab = tabId;
      if (typeof rerenderFn === 'function') {
        rerenderFn();
      }
    }
  }

  global.IcToolchain = {
    mountToolchain: mountToolchain,
    selectTab: selectTab,
  };
}(window));
