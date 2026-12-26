/**
 * @fileoverview Main controller for IC Design Knowledge Hub.
 * Loads unified 24-chapter + 72-term dataset (HTTP JSON or offline bundle),
 * wires Flow Map, Chapter Reader, Calculators, Learning Tracks, Quiz, and Glossary.
 */

(function initHubApp(global) {
  'use strict';

  const PILLAR_LABELS = {
    all: '全部 24 章',
    P1: 'P1 產業與 SoC',
    P2: 'P2 數位 RTL 與低功耗',
    P3: 'P3 驗證與 DFT',
    P4: 'P4 合成、STA 與 P&R',
    P5: 'P5 類比、記憶體與佈局',
    P6: 'P6 封裝、ATE 與矽驗證',
  };

  const LEARNING_TRACKS = [
    {
      badge: 'Track A · 全景導覽',
      title: '新手與跨領域全景入門路線',
      desc: '適合剛接觸晶片設計的工程師、PM 或軟體背景者，快速建立從規格到量產晶片的完整心智模型。',
      chapters: ['ch01', 'ch02', 'ch03', 'ch06', 'ch10', 'ch14', 'ch15', 'ch21', 'ch22', 'ch24'],
    },
    {
      badge: 'Track B · 數位實戰',
      title: '數位 IC 設計、驗證與 Signoff 路線',
      desc: '深入 RTL 微架構、CDC/RDC 防護、UPF 低功耗、UVM/Formal/DFT 到邏輯合成、STA 與 P&R 收斂。',
      chapters: ['ch03', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16'],
    },
    {
      badge: 'Track C · 類比與矽後',
      title: '類比、混合訊號、記憶體與封裝測試路線',
      desc: '聚焦 MOSFET 小訊號、Op-Amp/Bandgap/PLL、ADC/SerDes、SRAM/eNVM 客製佈局、CoWoS/UCIe 與 Bring-up。',
      chapters: ['ch02', 'ch16', 'ch17', 'ch18', 'ch19', 'ch20', 'ch21', 'ch22', 'ch23'],
    },
  ];

  const QUIZ_ITEMS = [
    {
      pillar: 'P1',
      q: '在先進製程下，為何高效能運算晶片逐漸從超大單晶片（Monolithic SoC）轉向 Chiplet 與異質整合？',
      options: [
        '因為單晶片面積愈大時，受晶圓缺陷密度影響良率呈指數下降且逼近光罩尺寸上限（Reticle Limit）',
        '因為 Chiplet 不需要任何實體設計與時序驗證',
        '因為單晶片無法使用 AMBA AXI 匯流排',
      ],
      answer: 0,
      explain: '詳見 Ch 02 與 Ch 21：依 Poisson 良率模型 Y = exp(-D0·A)，超大晶粒會使良率驟降並受限於微影光罩面積上限；拆分小晶粒透過 CoWoS / UCIe 互連可顯著提升良率與異質整合彈性。',
    },
    {
      pillar: 'P2',
      q: '跨非同步時脈域（CDC）傳輸多位元匯流排（如 FIFO 讀寫指標）時，最標準的防護做法為何？',
      options: [
        '對每個位元分別直接加兩級 DFF 同步器即可',
        '改用 Gray Code 編碼後經兩級同步器傳遞，或搭配非同步 FIFO 與握手協議',
        '僅靠提高時脈頻率即可完全消除亞穩態',
      ],
      answer: 1,
      explain: '詳見 Ch 07：多位元二進位同時翻轉時，各路徑延遲差異會造成取樣出錯誤中間碼；Gray Code 每次僅翻轉 1 bit，搭配兩級同步器可確保同步值不是舊值就是新值。',
    },
    {
      pillar: 'P3',
      q: '在量產測試（DFT）中，掃描鏈（Scan Chain）搭配 ATPG 的核心工程價值為何？',
      options: [
        '將難以由外部接腳直接控制與觀察的內部循序邏輯，轉化為高度可控與可觀測的組合邏輯故障測試問題',
        '用來取代所有 RTL 功能驗證與 UVM 測試平台',
        '用來降低晶片動態操作功耗',
      ],
      answer: 0,
      explain: '詳見 Ch 12：Scan Chain 把正反器串接成移位暫存器，讓 ATPG 能以高故障覆蓋率（Fault Coverage）篩除製造過程造成的 Stuck-at 與 Transition 缺陷。',
    },
    {
      pillar: 'P4',
      q: '關於靜態時序分析（STA）中的 Hold Time 違規，下列哪一項敘述正確？',
      options: [
        '降低晶片操作頻率（拉長 T_clk）即可修復 Hold Violation',
        'Hold 檢查與時脈週期 T_clk 無關，即使降頻仍會失敗，必須在晶片 Tape-out 前透過插入延遲緩衝器或調整時脈偏斜徹底修復',
        'Hold 違規只會在最慢製程角（SS Corner）發生',
      ],
      answer: 1,
      explain: '詳見 Ch 14：Hold 檢查發生在同一時脈沿（0-cycle），方程式不含 T_clk，且通常在最快製程角（FF / 高壓 / 低溫）最嚴峻；流片後無法靠降頻補救，屬致命缺陷。',
    },
    {
      pillar: 'P5',
      q: '在類比客製佈局（Custom Layout）中，差動輸入對與電流鏡為何常採用 Common-Centroid（共質心）與 Dummy 元件排列？',
      options: [
        '為了縮短數位合成工具的執行時間',
        '為了抵銷晶圓線性製程梯度（如氧化層厚度、摻雜與溫度梯度）並確保邊界蝕刻環境一致，降低輸入偏移電壓（Offset）',
        '為了讓金屬繞線電阻最大化',
      ],
      answer: 1,
      explain: '詳見 Ch 17 與 Ch 20：類比電路高度依賴元件比例匹配（Matching）；Common-Centroid 可抵銷一階梯度，外圍 Dummy 元件可消除微影與蝕刻的邊界效應。',
    },
    {
      pillar: 'P6',
      q: '矽後驗證（Silicon Bring-Up）階段繪製 Shmoo Plot（例如電壓 V_DD 對頻率 f 的 Pass/Fail 二維圖）的主要目的為何？',
      options: [
        '用來檢視標準元件庫的面積利用率',
        '量測晶片在不同電壓、頻率與溫度條件下的實際操作邊界與裕度，並協助定位 Setup、Hold 或 IR Drop 失效特徵',
        '用來自動生成 RTL Verilog 程式碼',
      ],
      answer: 1,
      explain: '詳見 Ch 23：Shmoo Plot 可直觀呈現電壓-頻率牆（Wall）或凹洞（Hole），是區分時序路徑瓶頸、供電雜訊與 Hold 違規的核心除錯工具。',
    },
  ];

  /**
   * Escapes HTML special characters.
   * @param {string} val Input text.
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
   * Loads merged hub dataset from HTTP JSON or offline JS bundle.
   * @return {!Promise<!Object>} Hub dataset.
   */
  async function loadHubData() {
    try {
      const res = await fetch('./data/hub-data.json');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      if (global.IC_DESIGN_HUB_DATA) {
        return global.IC_DESIGN_HUB_DATA;
      }
      throw err;
    }
  }

  /**
   * Renders a full 7-layer chapter into the reader pane.
   * @param {!HTMLElement} readerEl Target reader container.
   * @param {!Object} ch Chapter object.
   */
  function renderChapter(readerEl, ch) {
    if (!ch) {
      readerEl.innerHTML = '<p style="color:#526071;">找不到符合篩選條件的章節，請調整關鍵字或切換支柱。</p>';
      return;
    }

    const eqHtml = (ch.equations || []).map((eq) => `
      <div class="equation-card">
        <strong>${esc(eq.name)}</strong>
        <div class="equation-formula">${esc(eq.formula)}</div>
        <p class="equation-meta"><strong>變數定義：</strong>${esc(eq.variables)}</p>
        <p class="equation-meta"><strong>數值範例：</strong>${esc(eq.workedExample)}</p>
      </div>
    `).join('');

    const tradeoffRows = (ch.tradeoffs || []).map((t) => `
      <tr>
        <td><strong>${esc(t.option)}</strong></td>
        <td>${esc(t.performance)}</td>
        <td>${esc(t.power)}</td>
        <td>${esc(t.area)}</td>
        <td>${esc(t.bestUseCase)}</td>
      </tr>
    `).join('');

    const pitfallHtml = (ch.pitfalls || []).map((p) => `
      <div class="pitfall-card">
        <strong>${esc(p.title)}</strong>
        <p><strong>現象：</strong>${esc(p.symptom)}</p>
        <p><strong>根因：</strong>${esc(p.rootCause)}</p>
        <p><strong>預防對策：</strong>${esc(p.prevention)}</p>
      </div>
    `).join('');

    const refHtml = (ch.references || []).map((r) => {
      const tierCls = r.tier === 'E1' ? 'badge-e1' : (r.tier === 'E2' ? 'badge-e2' : 'badge-e3');
      return `<li><span class="badge ${tierCls}">${esc(r.tier)}</span><span>${esc(r.citation)}</span></li>`;
    }).join('');

    readerEl.innerHTML = `
      <div class="reader-head">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="badge badge-core">Ch ${esc(ch.number)}</span>
          <span class="badge badge-specialist">${esc(ch.pillar)} · ${esc(PILLAR_LABELS[ch.pillar] || ch.pillar)}</span>
        </div>
        <h3>${esc(ch.titleZh)}</h3>
        <p class="reader-en">${esc(ch.titleEn)}</p>
        <p class="reader-tagline">${esc(ch.tagline)}</p>
        <p class="reader-summary">${esc(ch.summary)}</p>
      </div>

      <div class="reader-block">
        <h4>1. 定位與上下游交接契約（Context &amp; Handoff）</h4>
        <div class="handoff-grid">
          <div class="handoff-card">
            <h5>Upstream Inputs</h5>
            <ul>${(ch.handoff.upstreamInputs || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>
          <div class="handoff-card">
            <h5>Downstream Outputs</h5>
            <ul>${(ch.handoff.downstreamOutputs || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>
          <div class="handoff-card">
            <h5>Key Formats / Standards</h5>
            <ul>${(ch.handoff.keyFormats || []).map((x) => `<li><code>${esc(x)}</code></li>`).join('')}</ul>
          </div>
        </div>
      </div>

      <div class="reader-block">
        <h4>2. 核心物理與架構原理（Core Principles）</h4>
        <div class="principles-grid">
          ${(ch.corePrinciples || []).map((cp) => `
            <div class="principle-card">
              <strong>${esc(cp.heading)}</strong>
              <p>${esc(cp.explanation)}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="reader-block">
        <h4>3. 關鍵方程式與工程數值範例（Governing Equations）</h4>
        ${eqHtml}
      </div>

      <div class="reader-block">
        <h4>4. 標準工程流程與架構示意（Flow &amp; Diagram）</h4>
        ${global.IcDiagrams.renderChapterDiagram(ch.diagramSpec || {})}
        <ol class="flow-ol" style="margin-top:12px;">
          ${(ch.flowSteps || []).map((fs) => `<li><strong>${esc(fs.step)}</strong> — ${esc(fs.detail)}</li>`).join('')}
        </ol>
      </div>

      <div class="reader-block">
        <h4>5. PPA 與工程權衡矩陣（Engineering Trade-Offs）</h4>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>方案 / 策略</th>
                <th>效能 (Performance)</th>
                <th>功耗 (Power)</th>
                <th>面積 (Area)</th>
                <th>最佳適用情境</th>
              </tr>
            </thead>
            <tbody>${tradeoffRows}</tbody>
          </table>
        </div>
      </div>

      <div class="reader-block">
        <h4>6. 實務地雷與除錯模式（Real-World Pitfalls）</h4>
        ${pitfallHtml}
      </div>

      <div class="reader-block">
        <h4>7. 權威來源與證據分級（References）</h4>
        <ul class="ref-list">${refHtml}</ul>
      </div>
    `;
  }

  /**
   * Bootstraps the full Knowledge Hub UI.
   * @param {!Object} data Loaded dataset.
   */
  function bootstrap(data) {
    const chapters = data.chapters || [];
    const glossary = data.glossary || [];

    document.getElementById('kpi-chapter-count').textContent = `${chapters.length} 章`;
    document.getElementById('kpi-term-count').textContent = `${glossary.length} 詞條`;

    // State
    let activePillar = 'all';
    let chapterQuery = '';
    let activeChapterId = chapters[0] ? chapters[0].id : '';

    const pillarTabsEl = document.getElementById('pillar-tabs');
    const chapterListEl = document.getElementById('chapter-list');
    const chapterReaderEl = document.getElementById('chapter-reader');
    const chapterSearchEl = document.getElementById('chapter-search');

    function getFilteredChapters() {
      const q = chapterQuery.trim().toLowerCase();
      return chapters.filter((ch) => {
        if (activePillar !== 'all' && ch.pillar !== activePillar) {
          return false;
        }
        if (!q) {
          return true;
        }
        const hay = [
          ch.number, ch.titleZh, ch.titleEn, ch.tagline, ch.summary,
          (ch.handoff && ch.handoff.keyFormats ? ch.handoff.keyFormats.join(' ') : ''),
        ].join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
      });
    }

    function renderChapterLibrary() {
      const list = getFilteredChapters();
      if (list.length > 0 && !list.some((c) => c.id === activeChapterId)) {
        activeChapterId = list[0].id;
      }
      pillarTabsEl.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.setAttribute('aria-selected', btn.dataset.pillar === activePillar ? 'true' : 'false');
      });

      chapterListEl.innerHTML = list.map((ch) => `
        <button type="button" class="chapter-nav-btn" data-id="${esc(ch.id)}" aria-current="${ch.id === activeChapterId ? 'true' : 'false'}">
          <div class="chapter-nav-meta">
            <span>CH ${esc(ch.number)}</span>
            <span>${esc(ch.pillar)}</span>
          </div>
          <div class="chapter-nav-title">${esc(ch.titleZh)}</div>
        </button>
      `).join('');

      const selected = list.find((c) => c.id === activeChapterId) || null;
      renderChapter(chapterReaderEl, selected);
    }

    function jumpToChapter(chapterId) {
      activePillar = 'all';
      chapterQuery = '';
      chapterSearchEl.value = '';
      activeChapterId = chapterId;
      renderChapterLibrary();
      document.getElementById('chapters').scrollIntoView({ behavior: 'smooth' });
    }

    // 1. Flow Map
    global.IcDiagrams.renderMasterFlowMap(
      document.getElementById('flow-map-container'),
      (pillarId) => {
        activePillar = pillarId;
        chapterQuery = '';
        chapterSearchEl.value = '';
        renderChapterLibrary();
        document.getElementById('chapters').scrollIntoView({ behavior: 'smooth' });
      }
    );

    // 2. Pillar Tabs & Search
    pillarTabsEl.innerHTML = Object.keys(PILLAR_LABELS).map((key) => `
      <button type="button" class="filter-btn" role="tab" data-pillar="${key}" aria-selected="${key === 'all' ? 'true' : 'false'}">
        ${esc(PILLAR_LABELS[key])}
      </button>
    `).join('');

    pillarTabsEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        activePillar = btn.dataset.pillar;
        renderChapterLibrary();
      }
    });

    chapterListEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.chapter-nav-btn');
      if (btn) {
        activeChapterId = btn.dataset.id;
        renderChapterLibrary();
      }
    });

    chapterSearchEl.addEventListener('input', () => {
      chapterQuery = chapterSearchEl.value;
      renderChapterLibrary();
    });

    renderChapterLibrary();

    // 3. Calculators
    global.IcCalculators.mountCalculators(
      document.getElementById('calc-tabs'),
      document.getElementById('calc-panel')
    );

    // 4. Learning Tracks
    const tracksEl = document.getElementById('learning-tracks-grid');
    tracksEl.innerHTML = LEARNING_TRACKS.map((tr) => `
      <article class="track-card">
        <span class="badge badge-core">${esc(tr.badge)}</span>
        <h3>${esc(tr.title)}</h3>
        <p>${esc(tr.desc)}</p>
        <div class="track-chips">
          ${tr.chapters.map((cid) => `<button type="button" class="track-chip" data-jump="${cid}">${cid.toUpperCase()}</button>`).join('')}
        </div>
      </article>
    `).join('');

    tracksEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.track-chip');
      if (btn) {
        jumpToChapter(btn.dataset.jump);
      }
    });

    // 5. Quiz
    const quizEl = document.getElementById('quiz-container');
    const scoreEl = document.getElementById('quiz-score');
    const answers = {};

    function updateQuizScore() {
      const answered = Object.keys(answers).length;
      const correct = Object.keys(answers).filter((k) => answers[k] === QUIZ_ITEMS[Number(k)].answer).length;
      scoreEl.textContent = `已答 ${answered} / ${QUIZ_ITEMS.length} · 答對 ${correct}`;
    }

    quizEl.innerHTML = QUIZ_ITEMS.map((item, qIdx) => `
      <div class="quiz-card" data-qidx="${qIdx}">
        <span class="badge badge-specialist">${esc(item.pillar)}</span>
        <div class="quiz-q">${qIdx + 1}. ${esc(item.q)}</div>
        <div class="quiz-opts">
          ${item.options.map((opt, oIdx) => `
            <button type="button" class="quiz-opt-btn" data-q="${qIdx}" data-o="${oIdx}">${esc(opt)}</button>
          `).join('')}
        </div>
        <div class="quiz-feedback" id="quiz-fb-${qIdx}" hidden></div>
      </div>
    `).join('');

    quizEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.quiz-opt-btn');
      if (!btn) {
        return;
      }
      const qIdx = Number(btn.dataset.q);
      const oIdx = Number(btn.dataset.o);
      const item = QUIZ_ITEMS[qIdx];
      answers[qIdx] = oIdx;

      const card = btn.closest('.quiz-card');
      card.querySelectorAll('.quiz-opt-btn').forEach((b, idx) => {
        b.classList.remove('is-correct', 'is-wrong');
        if (idx === item.answer) {
          b.classList.add('is-correct');
        } else if (idx === oIdx && oIdx !== item.answer) {
          b.classList.add('is-wrong');
        }
      });

      const fb = document.getElementById(`quiz-fb-${qIdx}`);
      fb.hidden = false;
      fb.textContent = (oIdx === item.answer ? '正確：' : '解析：') + item.explain;
      updateQuizScore();
    });

    // 6. Glossary
    const glossFilterEl = document.getElementById('glossary-pillar-filter');
    const glossSearchEl = document.getElementById('glossary-search');
    const glossBodyEl = document.getElementById('glossary-tbody');
    let glossPillar = 'all';
    let glossQuery = '';

    glossFilterEl.innerHTML = Object.keys(PILLAR_LABELS).map((key) => `
      <button type="button" class="filter-btn" data-gpillar="${key}" aria-pressed="${key === 'all' ? 'true' : 'false'}">
        ${esc(key === 'all' ? '全部詞條' : PILLAR_LABELS[key])}
      </button>
    `).join('');

    function renderGlossary() {
      const q = glossQuery.trim().toLowerCase();
      glossFilterEl.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.dataset.gpillar === glossPillar ? 'true' : 'false');
      });

      const filtered = glossary.filter((t) => {
        if (glossPillar !== 'all' && t.pillar !== glossPillar) {
          return false;
        }
        if (!q) {
          return true;
        }
        return [t.term, t.abbr, t.zh, t.definition].join(' ').toLowerCase().indexOf(q) >= 0;
      });

      glossBodyEl.innerHTML = filtered.map((t) => {
        const tierCls = t.tier === 'E1' ? 'badge-e1' : (t.tier === 'E2' ? 'badge-e2' : 'badge-e3');
        const abbrPart = t.abbr ? ` <code>${esc(t.abbr)}</code>` : '';
        return `
          <tr>
            <td><strong>${esc(t.term)}</strong>${abbrPart}</td>
            <td>${esc(t.zh)}</td>
            <td><span class="badge badge-core">${esc(t.pillar)}</span></td>
            <td><span class="badge ${tierCls}">${esc(t.tier)}</span></td>
            <td>${esc(t.definition)}</td>
          </tr>
        `;
      }).join('');
    }

    glossFilterEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-btn');
      if (btn) {
        glossPillar = btn.dataset.gpillar;
        renderGlossary();
      }
    });

    glossSearchEl.addEventListener('input', () => {
      glossQuery = glossSearchEl.value;
      renderGlossary();
    });

    renderGlossary();
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadHubData()
      .then(bootstrap)
      .catch((err) => {
        const banner = document.getElementById('hub-error-banner');
        if (banner) {
          banner.hidden = false;
          banner.textContent = `無法載入知識庫資料：${err.message}`;
        }
      });
  });
}(window));
