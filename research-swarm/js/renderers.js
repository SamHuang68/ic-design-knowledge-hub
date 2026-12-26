/**
 * @fileoverview DOM rendering helpers for Research Swarm Console.
 * Keeps UI rendering modular and safely escapes dynamic strings.
 */

(function initRenderersModule(global) {
  'use strict';

  /**
   * Escapes HTML special characters to prevent markup injection.
   * @param {string} value Raw text value.
   * @return {string} Escaped text.
   */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Returns a semantic CSS badge class for an L1-L4 security tier.
   * @param {string} tier Security tier (L1..L4).
   * @return {string} Badge CSS class.
   */
  function securityBadgeClass(tier) {
    if (tier === 'L1') {
      return 'badge-pass';
    }
    if (tier === 'L2') {
      return 'badge-warn';
    }
    return 'badge-hold';
  }

  /**
   * Renders the detail panel for the currently selected pipeline stage.
   * @param {!HTMLElement} container Target detail container.
   * @param {!Object} stage Selected pipeline stage object.
   */
  function renderStageDetail(container, stage) {
    const ownersHtml = stage.owners
      .map((owner) => {
        const cls = owner.indexOf('specialist') >= 0 ? 'badge-specialist' : 'badge-core';
        return `<span class="badge ${cls}">${escapeHtml(owner)}</span>`;
      })
      .join(' ');

    const renderList = (items) => items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');

    container.innerHTML = `
      <div class="stage-detail-card">
        <div class="stage-detail-top">
          <div>
            <h3>${escapeHtml(stage.code)} · ${escapeHtml(stage.title)}</h3>
            <div class="stage-detail-en">${escapeHtml(stage.titleEn)}</div>
          </div>
          <div>${ownersHtml}</div>
        </div>
        <p style="margin:0;color:#334155;">${escapeHtml(stage.goal)}</p>
        <div class="stage-detail-cols">
          <div class="detail-box">
            <h4>進入條件（Entry Criteria）</h4>
            <ul>${renderList(stage.entryCriteria)}</ul>
          </div>
          <div class="detail-box">
            <h4>完成條件（Exit Criteria）</h4>
            <ul>${renderList(stage.exitCriteria)}</ul>
          </div>
          <div class="detail-box">
            <h4>必要交付物（Deliverables）</h4>
            <ul>${renderList(stage.deliverables)}</ul>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Renders the Web -> Presentation -> Research role evolution table rows.
   * @param {!HTMLElement} tbody Target tbody element.
   * @param {!Array<!Object>} roles Role evolution list.
   */
  function renderRoleEvolution(tbody, roles) {
    tbody.innerHTML = roles.map((role) => {
      const badgeCls = role.tier === 'Scalable' ? 'badge-specialist' : 'badge-core';
      return `
        <tr>
          <td class="tabular-nums"><strong>${escapeHtml(role.index)}</strong></td>
          <td><code>${escapeHtml(role.webRole)}</code></td>
          <td><code>${escapeHtml(role.presentationRole)}</code></td>
          <td>
            <code>${escapeHtml(role.researchRole)}</code><br>
            <span style="font-size:13px;color:#334155;">${escapeHtml(role.titleZh)}</span>
          </td>
          <td><span class="badge ${badgeCls}">${escapeHtml(role.tier)} · ${escapeHtml(role.scaling)}</span></td>
          <td>
            ${escapeHtml(role.responsibility)}<br>
            <span style="font-size:12px;color:#526071;">主責階段：<code>${escapeHtml(role.stages)}</code></span>
          </td>
        </tr>
      `;
    }).join('');
  }

  /**
   * Renders the flagship IC Design Knowledge Hub pillars and chapters.
   * @param {!HTMLElement} container Target grid container.
   * @param {!Array<!Object>} pillars Pillar definitions.
   * @param {string} activeSpecialist Selected specialist filter ('all' or id).
   */
  function renderFlagshipPillars(container, pillars, activeSpecialist) {
    const filtered = activeSpecialist === 'all'
      ? pillars
      : pillars.filter((p) => p.specialist === activeSpecialist);

    container.innerHTML = filtered.map((pillar) => `
      <article class="pillar-card">
        <div class="pillar-head">
          <span class="pillar-code">${escapeHtml(pillar.code)} · 4 Chapters</span>
          <span class="badge badge-specialist">${escapeHtml(pillar.specialist)}</span>
        </div>
        <h3>${escapeHtml(pillar.title)}</h3>
        <p class="pillar-en">${escapeHtml(pillar.titleEn)}</p>
        <ul class="chapter-list">
          ${pillar.chapters.map((ch) => `<li>${escapeHtml(ch)}</li>`).join('')}
        </ul>
      </article>
    `).join('');
  }

  /**
   * Renders the 6 reusable research blueprint cards.
   * @param {!HTMLElement} container Target grid container.
   * @param {!Array<!Object>} blueprints Blueprint list.
   */
  function renderBlueprints(container, blueprints) {
    container.innerHTML = blueprints.map((bp, idx) => `
      <article class="blueprint-card ${idx === 0 ? 'is-flagship' : ''}">
        <div class="blueprint-meta">
          <span class="badge ${securityBadgeClass(bp.defaultSecurityTier)}">${escapeHtml(bp.defaultSecurityTier)}</span>
          <span class="badge badge-core tabular-nums">${escapeHtml(bp.recommendedSubagents)} Subagents (${escapeHtml(bp.coreSubagents)} Core + ${escapeHtml(bp.specialistSubagents)} Specialists)</span>
        </div>
        <h3>${escapeHtml(bp.name)}</h3>
        <p class="blueprint-summary">${escapeHtml(bp.summary)}</p>
        <div class="blueprint-specialists">
          <strong>領域專家池：</strong>${bp.specialists.map((s) => `<code>${escapeHtml(s)}</code>`).join(' ')}
        </div>
      </article>
    `).join('');
  }

  global.ResearchRenderers = {
    escapeHtml: escapeHtml,
    renderStageDetail: renderStageDetail,
    renderRoleEvolution: renderRoleEvolution,
    renderFlagshipPillars: renderFlagshipPillars,
    renderBlueprints: renderBlueprints,
  };
}(window));
