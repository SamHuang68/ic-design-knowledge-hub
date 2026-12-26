/**
 * @fileoverview 5-axis SVG Radar Chart renderer for Research Swarm Console.
 * Renders two blueprint series in Editorial Light style without external libraries.
 */

(function initRadarModule(global) {
  'use strict';

  /**
   * Computes polygon vertex coordinates on a polar radar grid.
   * @param {number} cx Center X coordinate.
   * @param {number} cy Center Y coordinate.
   * @param {number} radius Axis radius.
   * @param {number} index Axis index (0-based).
   * @param {number} total Total number of axes.
   * @return {{x: number, y: number}} Point coordinates.
   */
  function polarPoint(cx, cy, radius, index, total) {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  }

  /**
   * Formats an array of points into an SVG polygon points string.
   * @param {!Array<{x: number, y: number}>} points Vertex list.
   * @return {string} SVG points string.
   */
  function toPointsAttr(points) {
    return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }

  /**
   * Renders a dual-series 5-axis SVG radar chart inside the target container.
   * @param {!HTMLElement} container Target DOM element.
   * @param {!Array<{key: string, label: string}>} dimensions Radar dimensions.
   * @param {!Object} seriesA First blueprint object.
   * @param {!Object} seriesB Second blueprint object.
   */
  function renderRadarChart(container, dimensions, seriesA, seriesB) {
    const size = 320;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = 104;
    const levels = [20, 40, 60, 80, 100];
    const total = dimensions.length;

    const gridPolygons = levels.map((lvl) => {
      const r = (maxR * lvl) / 100;
      const pts = dimensions.map((_, idx) => polarPoint(cx, cy, r, idx, total));
      return `<polygon points="${toPointsAttr(pts)}" fill="none" stroke="#D8E0EA" stroke-width="1"></polygon>`;
    }).join('');

    const axisLines = dimensions.map((dim, idx) => {
      const outer = polarPoint(cx, cy, maxR, idx, total);
      const labelPos = polarPoint(cx, cy, maxR + 24, idx, total);
      const anchor = Math.abs(labelPos.x - cx) < 10
        ? 'middle'
        : (labelPos.x > cx ? 'start' : 'end');
      return `
        <line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="#D8E0EA" stroke-width="1"></line>
        <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + 4).toFixed(1)}" text-anchor="${anchor}" font-size="11.5" font-weight="600" fill="#334155">${dim.label}</text>
      `;
    }).join('');

    const ptsA = dimensions.map((dim, idx) => {
      const val = Number(seriesA.scores[dim.key] || 0);
      return polarPoint(cx, cy, (maxR * val) / 100, idx, total);
    });

    const ptsB = dimensions.map((dim, idx) => {
      const val = Number(seriesB.scores[dim.key] || 0);
      return polarPoint(cx, cy, (maxR * val) / 100, idx, total);
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width: 340px;" role="img" aria-label="研究藍圖五維度雷達圖">
        ${gridPolygons}
        ${axisLines}
        <polygon points="${toPointsAttr(ptsA)}" fill="rgba(15, 76, 129, 0.16)" stroke="#0F4C81" stroke-width="2"></polygon>
        <polygon points="${toPointsAttr(ptsB)}" fill="rgba(154, 74, 28, 0.14)" stroke="#9A4A1C" stroke-width="2" stroke-dasharray="5 3"></polygon>
      </svg>
      <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center;font-size:12px;color:#334155;margin-top:6px;">
        <span><strong style="color:#0F4C81;">—</strong> ${seriesA.name}</span>
        <span><strong style="color:#9A4A1C;">--</strong> ${seriesB.name}</span>
      </div>
    `;
  }

  global.ResearchRadarChart = {
    renderRadarChart: renderRadarChart,
  };
}(window));
