/**
 * @fileoverview Zero-dependency L2 headless browser smoke test for
 * IC Design Knowledge Hub v2.64.0.
 *
 * Uses Node.js built-in http, fetch, and WebSocket against local Edge/Chrome
 * CDP (--headless=new --remote-debugging-port=0) to verify:
 *   1. Core routes (#home, #ch01, #figures, #toolchain, #calculators, #glossary)
 *      with 0 console.error, 0 uncaught pageerror, 0 HTTP >= 400.
 *   2. Zero redundant /data/hub-data.json fetches (hub-data-index.js active).
 *   3. Language toggle (ZH -> EN -> ZH) and theme toggle (light -> litho-amber -> light)
 *      without errors and with hidden views cleared of stale language DOM.
 *   4. Real-browser SVG getBBox() geometry on #figures (after #home):
 *      - Stage 03 title vs. C0 tick non-overlap (ZH & EN)
 *      - Stage 06 ZH margin label contained within its gray band
 *      - Stage figure arrow markers present and uniquely defined
 *   5. #calculators 6 tabs (incl. mtbf), STA default render, roving tabindex, and #calculators?tab=mtbf.
 *   6. #ch01 & #ch24 silicon debug case card render and [data-case-mask-toggle] self-test toggle.
 *   7. #calculators?tab=sta&from=ch14&tClk=1.25&tComb=0.80 deep-link params & .calc-param-banner.
 *   8. #home portable progress IO buttons (#progress-export-btn, #progress-import-btn),
 *      3 visible .track-continue-btn controls, .progress-io-status.is-error color, and 390px "fit" button.
 *   9. Search: chapter text, question words, partial matches, synonyms ("下線"),
 *      short-acronym word boundaries ("STIL" vs "still"), and SVG diagram labels ("VGA").
 *  10. Litho-amber SVG export on #home and #ch01 (XML validity, 0 var(--, solid background rect, CJK font fallback).
 *  11. @media print emulation (#hub-error-banner hidden, .is-search-target no outline, #ch09 code width within <pre>).
 *  12. A reload button and links to the plain pages when app.js or load-parts.js does not arrive.
 */

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');

// A CI runner's first browser start is cold and can take well over 10 s
const LAUNCH_TIMEOUT_MS = 45000;
const OVERALL_TIMEOUT_MS = 100000;
const CDP_CALL_TIMEOUT_MS = 10000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * Locates an installed Edge or Chrome executable on Windows (or Unix fallback).
 * @return {string} Absolute path to browser executable.
 */
function findBrowserExecutable() {
  const candidates = [
    process.env.SMOKE_BROWSER_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/microsoft-edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('No supported Edge or Chrome executable found. Set SMOKE_BROWSER_PATH to override.');
}

/**
 * Starts a local ephemeral-port HTTP server serving HUB_ROOT.
 * @return {!Promise<{server: !http.Server, baseUrl: string, requestedPaths: !Array<string>, serverErrors: !Array<string>}>}
 */
function startStaticServer() {
  return new Promise((resolve, reject) => {
    const requestedPaths = [];
    const serverErrors = [];

    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);
      requestedPaths.push(pathname);
      if (pathname === '/') pathname = '/index.html';

      const filePath = path.resolve(HUB_ROOT, '.' + pathname);
      if (!filePath.startsWith(HUB_ROOT + path.sep) && filePath !== HUB_ROOT) {
        serverErrors.push(`403 ${pathname}`);
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      fs.readFile(filePath, (err, data) => {
        if (err) {
          serverErrors.push(`404 ${pathname}`);
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
        requestedPaths,
        serverErrors,
      });
    });
  });
}

/**
 * Launches headless Edge/Chrome with an isolated profile and returns its CDP endpoint.
 * @param {string} browserPath Executable path.
 * @param {string} userDataDir Temporary profile directory.
 * @return {!Promise<{child: !import('node:child_process').ChildProcess, cdpPort: number}>}
 */
function launchBrowser(browserPath, userDataDir) {
  return new Promise((resolve, reject) => {
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--window-size=1440,900',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ];

    const child = spawn(browserPath, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderrBuf = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`Timed out waiting for DevTools URL. stderr:\n${stderrBuf}`));
      }
    }, LAUNCH_TIMEOUT_MS);

    child.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString('utf8');
      const match = stderrBuf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (match && !settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ child, cdpPort: Number(match[1]) });
      }
    });

    child.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });

    child.on('exit', (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Browser exited early (code=${code}). stderr:\n${stderrBuf}`));
      }
    });
  });
}

/**
 * Minimal CDP WebSocket client built on Node's native WebSocket.
 */
class CdpClient {
  /**
   * @param {string} wsUrl Page WebSocket debugger URL.
   */
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  /**
   * Opens the WebSocket connection.
   * @return {!Promise<void>}
   */
  connect() {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;

      const onOpen = () => {
        ws.removeEventListener('error', onError);
        resolve();
      };
      const onError = (ev) => {
        reject(new Error(`CDP WebSocket error: ${ev.message || 'connection failed'}`));
      };

      ws.addEventListener('open', onOpen, { once: true });
      ws.addEventListener('error', onError, { once: true });
      ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id && this.pending.has(msg.id)) {
          const { res, rej, timer } = this.pending.get(msg.id);
          clearTimeout(timer);
          this.pending.delete(msg.id);
          if (msg.error) {
            rej(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
          } else {
            res(msg.result);
          }
        } else if (msg.method) {
          const handlers = this.listeners.get(msg.method) || [];
          for (const fn of handlers) fn(msg.params || {});
        }
      });
    });
  }

  /**
   * Registers a CDP event listener.
   * @param {string} method CDP event name.
   * @param {function(!Object): void} handler Listener function.
   */
  on(method, handler) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(handler);
  }

  /**
   * Sends a CDP command and awaits its response.
   * @param {string} method CDP method name.
   * @param {!Object=} params Optional parameters.
   * @return {!Promise<!Object>}
   */
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP timeout on ${method}`));
      }, CDP_CALL_TIMEOUT_MS);
      this.pending.set(id, { res: resolve, rej: reject, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  /**
   * Evaluates a JS expression in the page and returns its JSON value.
   * @param {string} expression JS expression returning a JSON-serializable value.
   * @return {!Promise<*>}
   */
  async evaluate(expression) {
    const out = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (out.exceptionDetails) {
      const desc = out.exceptionDetails.exception?.description || out.exceptionDetails.text || 'Evaluation failed';
      throw new Error(`Page eval error: ${desc}`);
    }
    return out.result?.value;
  }

  /** Closes the WebSocket cleanly. */
  close() {
    for (const { timer, rej } of this.pending.values()) {
      clearTimeout(timer);
      rej(new Error('CDP client closed'));
    }
    this.pending.clear();
    if (this.ws && this.ws.readyState <= WebSocket.OPEN) {
      try {
        this.ws.close();
      } catch {
        // Ignore close errors during teardown
      }
    }
  }
}

/**
 * Sleeps for the specified milliseconds.
 * @param {number} ms Delay in ms.
 * @return {!Promise<void>}
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Polls a page predicate until truthy or timeout.
 * @param {!CdpClient} cdp Active CDP client.
 * @param {string} expr JS expression evaluating to boolean.
 * @param {string} desc Failure description.
 * @param {number=} timeoutMs Timeout in ms.
 */
async function waitForCondition(cdp, expr, desc, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ok = await cdp.evaluate(`Boolean(${expr})`);
    if (ok) return;
    await delay(80);
  }
  throw new Error(`Timed out waiting for: ${desc}`);
}

/**
 * Asserts a boolean condition with a clear message.
 * @param {*} cond Condition to check.
 * @param {string} message Failure message.
 */
function assert(cond, message) {
  if (!cond) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

/**
 * Terminates a browser child process cleanly on Windows and Unix.
 * @param {?import('node:child_process').ChildProcess} child Child process.
 */
function killBrowserProcess(child) {
  if (!child || child.exitCode !== null) return;
  try {
    child.kill();
  } catch {
    // Fallback below
  }
  if (process.platform === 'win32' && child.pid) {
    try {
      spawnSync('taskkill', ['/F', '/T', '/PID', String(child.pid)], { stdio: 'ignore' });
    } catch {
      // Ignore if already exited
    }
  }
}

/**
 * Runs the full L2 headless browser smoke suite.
 * @return {!Promise<void>}
 */
async function runSmokeTest() {
  const browserPath = findBrowserExecutable();
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'ic-hub-smoke-'));
  let serverInfo = null;
  let browserChild = null;
  let cdp = null;

  const overallTimer = setTimeout(() => {
    killBrowserProcess(browserChild);
    console.error(`Smoke test exceeded overall timeout (${OVERALL_TIMEOUT_MS}ms).`);
    process.exit(1);
  }, OVERALL_TIMEOUT_MS);
  overallTimer.unref();

  try {
    serverInfo = await startStaticServer();
    const launched = await launchBrowser(browserPath, tmpProfile);
    browserChild = launched.child;

    const targetsRes = await fetch(`http://127.0.0.1:${launched.cdpPort}/json/list`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
    assert(pageTarget, 'No debuggable page target returned by CDP /json/list');

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();

    const consoleErrors = [];
    const pageErrors = [];
    const httpErrors = [];
    const networkUrls = [];

    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        const text = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        consoleErrors.push(text || 'console.error');
      }
    });
    cdp.on('Runtime.exceptionThrown', (p) => {
      const ex = p.exceptionDetails;
      pageErrors.push(ex?.exception?.description || ex?.text || 'Uncaught exception');
    });
    cdp.on('Network.requestWillBeSent', (p) => {
      if (p.request?.url) networkUrls.push(p.request.url);
    });
    cdp.on('Network.responseReceived', (p) => {
      if (p.response && p.response.status >= 400) {
        httpErrors.push(`${p.response.status} ${p.response.url}`);
      }
    });

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    // a. Initial load on #home and sequential traversal of all core routes
    await cdp.send('Page.navigate', { url: `${serverInfo.baseUrl}/#home` });
    await waitForCondition(
      cdp,
      "document.getElementById('view-home') && !document.getElementById('view-home').hidden && document.getElementById('view-home').innerHTML.length > 200",
      '#home view rendered'
    );

    const routeChecks = [
      { hash: '#home', viewId: 'view-home' },
      { hash: '#ch01', viewId: 'view-chapter' },
      { hash: '#figures', viewId: 'view-figures' },
      { hash: '#toolchain', viewId: 'view-toolchain' },
      { hash: '#calculators', viewId: 'view-calculators' },
      { hash: '#glossary', viewId: 'view-glossary' },
    ];

    for (const rc of routeChecks) {
      await cdp.evaluate(`window.location.hash = ${JSON.stringify(rc.hash)}; true;`);
      await waitForCondition(
        cdp,
        `(() => { const el = document.getElementById(${JSON.stringify(rc.viewId)}); return el && !el.hidden && el.textContent.trim().length > 40; })()`,
        `route ${rc.hash} renders #${rc.viewId}`
      );
    }

    // b. Verify zero redundant hub-data.json fetches
    const redundantJsonFetch = networkUrls.some((u) => /\/data\/hub-data\.json(?:\?|$)/.test(u))
      || serverInfo.requestedPaths.some((p) => p.endsWith('/data/hub-data.json'));
    assert(!redundantJsonFetch, 'Unexpected fetch to data/hub-data.json (hub-data-index.js should be used)');

    // c. Language toggle (ZH -> EN -> ZH) & Theme toggle (light -> litho-amber -> light)
    // Switch back to #home first so toolchain/calculators/glossary are hidden views
    await cdp.evaluate(`window.location.hash = '#home'; true;`);
    await waitForCondition(
      cdp,
      "!document.getElementById('view-home').hidden",
      'return to #home before language/theme switch'
    );

    await cdp.evaluate(`document.querySelector('[data-lang-btn="en"]').click(); true;`);
    await waitForCondition(cdp, "document.documentElement.dataset.lang === 'en'", 'switch to EN');
    const staleHiddenInEn = await cdp.evaluate(`(() => {
      const ids = ['toolchain-tabs', 'toolchain-panel', 'calc-tabs', 'calc-panel', 'glossary-pillar-filter', 'glossary-status-bar', 'glossary-tbody', 'quiz-container'];
      return ids.filter((id) => {
        const el = document.getElementById(id);
        return el && el.innerHTML.trim().length > 0;
      });
    })()`);
    assert(
      staleHiddenInEn.length === 0,
      `Hidden views still contain stale DOM after ZH->EN switch: ${staleHiddenInEn.join(', ')}`
    );

    await cdp.evaluate(`document.querySelector('[data-lang-btn="zh"]').click(); true;`);
    await waitForCondition(cdp, "document.documentElement.dataset.lang === 'zh'", 'switch back to ZH');

    await cdp.evaluate(`document.querySelector('[data-theme-btn="litho-amber"]').click(); true;`);
    await waitForCondition(cdp, "document.documentElement.dataset.theme === 'litho-amber'", 'switch to litho-amber');
    await cdp.evaluate(`document.querySelector('[data-theme-btn="light"]').click(); true;`);
    await waitForCondition(cdp, "document.documentElement.dataset.theme === 'light'", 'switch back to light');

    // v2.79.0 The selected signoff gate keeps white text on a dark fill, in both themes
    await cdp.evaluate(`window.location.hash = '#home'; true;`);
    await waitForCondition(cdp, "!document.getElementById('view-home').hidden && document.querySelector('.flow-node .flow-gate')", '#home shows the signoff gate');
    const gateCheck = await cdp.evaluate(`(() => {
      const root = document.documentElement;
      const luminance = (rgb) => {
        const [r, g, b] = rgb.match(/[\\d.]+/g).slice(0, 3).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const before = root.dataset.theme;
      const ratios = ['light', 'litho-amber'].flatMap((theme) => {
        root.dataset.theme = theme;
        return [...document.querySelectorAll('.flow-node .flow-gate')].map((gate) => {
          const node = gate.closest('.flow-node');
          gate.style.transition = 'none';
          node.classList.add('is-selected');
          const [text, fill] = [getComputedStyle(node.querySelector('text')).fill, getComputedStyle(gate).fill].map(luminance);
          node.classList.remove('is-selected');
          return (Math.max(text, fill) + 0.05) / (Math.min(text, fill) + 0.05);
        });
      });
      root.dataset.theme = before;
      return ratios;
    })()`);
    assert(gateCheck.length >= 2 && gateCheck.every((ratio) => ratio >= 4.5), `Selected SIGNOFF gate is unreadable: ${JSON.stringify(gateCheck)}`);

    // v2.79.0 Labels of the figures (v2.80.0: also the home map and the toolchain drawings) stay apart even with a wide fallback font (DejaVu Sans on Linux, Verdana here)
    // The drawings arrive in the background (js/load-parts.js), so wait for all of them first
    await cdp.evaluate(`['ch01', 'ch13', 'figures', 'home', 'toolchain'].forEach((part) => window.IcParts.load(part)); true;`);
    await waitForCondition(cdp, "['ch01', 'ch13', 'figures', 'home', 'toolchain'].every((part) => window.IcParts.isReady(part))", 'all figure scripts', 20000);
    const labelClash = await cdp.evaluate(`(() => {
      const wide = (lang) => {
        const map = {};
        for (let n = 1; n <= 24; n += 1) {
          const id = 'ch' + String(n).padStart(2, '0');
          map[id] = window.IcSvgFrontEnd.getDiagram(id, lang) || window.IcSvgBackEnd.getDiagram(id, lang);
          const extra = window.IcSvgFrontEnd.getExtraDiagram(id, lang);
          if (extra) map[id + 'b'] = extra.svg || extra;
        }
        [...window.IcStageFiguresFE.getStages(lang), ...window.IcStageFiguresBE.getStages(lang)].forEach((s) => { map[s.id] = s.svg; });
        return map;
      };
      const zh = wide('zh');
      const en = wide('en');
      const host = document.body.appendChild(document.createElement('div'));
      host.innerHTML = '<style>.label-probe text, .label-probe tspan { font-family: Verdana, "DejaVu Sans" !important; }</style>';
      const hits = [];
      let count = 0;
      // A label set in lines counts line by line
      const lines = (t) => { const spans = [...t.querySelectorAll('tspan')]; return (spans.length > 1 ? spans : [t]).map((e) => [e.textContent, e.getBoundingClientRect()]); };
      let steps = 0;
      const check = (id, lang, w, svg, at) => {
        const box = host.appendChild(document.createElement('div'));
        box.className = 'label-probe';
        box.style.cssText = 'position:absolute;left:0;top:0;width:' + w + 'px';
        box.innerHTML = svg;
        box.querySelector('svg').style.minWidth = '0';
        // A step view (v2.81.0) shows extra parts; text under one of their opaque rectangles is out of sight
        if (at) box.querySelectorAll('[data-only]').forEach((el) => { if (el.dataset.only.split(' ').includes(at)) el.removeAttribute('display'); });
        const patches = at ? [...box.querySelectorAll('[data-only] rect')].filter((e) => { const c = getComputedStyle(e); return /^rgb\\(/.test(c.fill) && Number(c.fillOpacity) === 1 && Number(c.opacity) === 1; }).map((e) => [e, e.getBoundingClientRect()]).filter(([, b]) => b.width > 0) : [];
        const covered = (t) => { const a = t.getBoundingClientRect(); return patches.some(([e, b]) => (t.compareDocumentPosition(e) & 4) && b.left <= a.left + 2 && b.right >= a.right - 2 && b.top <= a.top + 5 && b.bottom >= a.bottom - 5); };
        const texts = [...box.querySelectorAll('text')].filter((t) => !covered(t)).flatMap((t, n) => lines(t).map(([s, b]) => [s, b, n])).filter(([s, b]) => s.trim() && b.width > 0);
        texts.forEach(([s, a, n], i) => texts.slice(i + 1).forEach(([t, b, m]) => {
          if (n === m) return;
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 5) hits.push(id + (at ? ' step ' + at : '') + ' ' + lang + ' ' + w + ': ' + s + ' / ' + t);
        }));
        const own = at ? [] : [...new Set([...box.querySelectorAll('[data-only]')].flatMap((el) => el.dataset.only.split(' ')))].filter((n) => n !== '0');
        if (at) steps += 1; else count += 1;
        box.remove();
        own.forEach((n) => check(id, lang, w, svg, n));
      };
      [['zh', zh], ['en', en]].forEach(([lang, set]) => {
        Object.keys(set).forEach((id) => {
          check(id, lang, 880, set[id]);
          check(id, lang, 320, window.IcSvgPhone.getDiagram(id, zh[id], set[id]));
        });
        const page = document.createElement('div');
        page.innerHTML = '<div></div>';
        window.IcDiagrams.renderMasterFlowMap(page.firstChild, lang, () => {}, () => {});
        const drawn = [['home', page.querySelector('.fig-wide'), page.querySelector('.fig-phone')]];
        ['frontend', 'backend', 'advanced'].forEach((tab) => {
          const panel = document.createElement('div');
          window.IcToolchain.selectTab(tab, true);
          window.IcToolchain.mountToolchain(document.createElement('div'), panel, window.IC_DESIGN_HUB_DATA.toolchain, lang, () => {}, () => {});
          drawn.push([tab, ...panel.querySelectorAll('.tc-visual-banner')]);
        });
        check('system', lang, 880, window.IcSystemView.drawWide(lang === 'en'));
        check('system', lang, 320, window.IcSystemView.drawPhone(lang === 'en'));
        window.IcToolchain.selectTab('frontend', true);
        drawn.forEach(([id, large, small]) => {
          check(id, lang, 880, large.querySelector('svg').outerHTML);
          check(id, lang, 320, small.querySelector('svg').outerHTML);
        });
      });
      host.remove();
      return { count, steps, hits };
    })()`);
    assert(labelClash.count === 160 && labelClash.steps > 0 && labelClash.hits.length === 0, `Figure labels overlap: ${JSON.stringify(labelClash)}`);

    // v2.77.0 Step-by-step reading: forward by button and arrow key, then back to the untouched figure
    await cdp.evaluate(`window.location.hash = '#ch06'; true;`);
    await waitForCondition(cdp, "document.querySelector('.fig-stepped #chapter-diagram-box')", '#ch06 offers steps');
    const stepCheck = await cdp.evaluate(`(() => {
      const box = document.querySelector('#chapter-diagram-box').closest('.fig-stepped');
      const svg = box.querySelector('.fig-wide svg[role="img"]');
      const state = () => [box.dataset.at, svg.querySelectorAll('.is-off').length > 0, svg.querySelectorAll('[data-only]:not([display])').length > 0,
        box.querySelector('.fig-steps-text').textContent];
      box.querySelector('.fig-steps-start').focus();
      box.querySelector('.fig-steps-start').click();
      const first = state();
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const second = state();
      box.querySelector('.fig-steps-all').click();
      const whole = state();
      const on = (s, n) => s[0] === n && s[1] && s[2];
      return { ok: on(first, '1') && on(second, '2') && first[3] !== second[3] && whole[0] === '0' && !whole[1] && !whole[2], first, second, whole };
    })()`);
    assert(stepCheck.ok, `Step-by-step figure failed: ${JSON.stringify(stepCheck)}`);

    // d. Real-browser getBBox() geometry & marker checks on #figures (after #home)
    await cdp.evaluate(`window.location.hash = '#figures'; true;`);
    await waitForCondition(
      cdp,
      "document.querySelectorAll('#figures-gallery-root .fig-wide svg[role=\"img\"]').length === 10",
      '#figures renders all 10 stage SVGs'
    );

    const checkStage03 = async (langLabel) => {
      const res = await cdp.evaluate(`(() => {
        const svg = document.querySelector('#stage-fig-card-st03 svg[role="img"]');
        if (!svg) return { ok: false, reason: 'st03 svg missing' };
        const texts = Array.from(svg.querySelectorAll('text'));
        const titleEl = texts.find((t) => /UVM/i.test(t.textContent || ''));
        const c0El = texts.find((t) => (t.textContent || '').trim() === 'C0');
        if (!titleEl || !c0El) return { ok: false, reason: 'title or C0 text missing' };
        const a = titleEl.getBBox();
        const b = c0El.getBBox();
        const overlap = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
        return { ok: !overlap, titleBox: a, c0Box: b, titleText: titleEl.textContent };
      })()`);
      assert(res.ok, `Stage 03 (${langLabel}) title overlaps C0 tick: ${JSON.stringify(res)}`);
      return res;
    };

    const st03Zh = await checkStage03('ZH');

    const st06Zh = await cdp.evaluate(`(() => {
      const svg = document.querySelector('#stage-fig-card-st06 svg[role="img"]');
      if (!svg) return { ok: false, reason: 'st06 svg missing' };
      const rects = Array.from(svg.querySelectorAll('rect'));
      const band = rects.find((r) => {
        const x = parseFloat(r.getAttribute('x') || '0');
        const w = parseFloat(r.getAttribute('width') || '0');
        const h = parseFloat(r.getAttribute('height') || '0');
        return x >= 640 && w >= 30 && w <= 140 && h >= 150;
      });
      if (!band) return { ok: false, reason: 'st06 gray margin band rect not found' };
      const bandBox = band.getBBox();
      const texts = Array.from(svg.querySelectorAll('text'));
      const marginTexts = texts.filter((t) => {
        const tb = t.getBBox();
        const cx = tb.x + tb.width / 2;
        return tb.y >= bandBox.y - 4 && tb.y <= bandBox.y + 32 && cx >= bandBox.x && cx <= bandBox.x + bandBox.width;
      });
      if (!marginTexts.length) return { ok: false, reason: 'st06 margin label text not found' };
      const overflows = marginTexts.filter((t) => {
        const tb = t.getBBox();
        return tb.x < bandBox.x - 0.5 || (tb.x + tb.width) > (bandBox.x + bandBox.width) + 0.5;
      }).map((t) => ({ text: t.textContent, box: t.getBBox() }));
      return { ok: overflows.length === 0, bandBox, checkedCount: marginTexts.length, overflows };
    })()`);
    assert(st06Zh.ok, `Stage 06 (ZH) margin label exceeds gray band: ${JSON.stringify(st06Zh)}`);

    // Arrowheads are plain shapes, so none can lose its marker; every id a figure refers to is there once
    const markerAudit = await cdp.evaluate(`(() => {
      const svgs = Array.from(document.querySelectorAll('#figures-gallery-root .fig-wide svg[role="img"]'));
      const arrows = svgs.reduce((sum, svg) => sum + svg.querySelectorAll('.fig-arrow').length, 0);
      const refs = svgs.flatMap((svg) => [...svg.outerHTML.matchAll(/url\\(#([^)]+)\\)/g)].map((m) => m[1]));
      const broken = refs.filter((id) => document.querySelectorAll('#' + CSS.escape(id)).length !== 1);
      return { arrows, broken };
    })()`);
    assert(markerAudit.arrows > 20, `Expected arrowheads on the stage figures, found ${markerAudit.arrows}`);
    assert(markerAudit.broken.length === 0, `Missing or repeated ids in the stage figures: ${markerAudit.broken.join(', ')}`);

    // Switch #figures to EN and verify Stage 03 in EN too, then restore ZH
    await cdp.evaluate(`document.querySelector('[data-lang-btn="en"]').click(); true;`);
    await waitForCondition(
      cdp,
      "document.documentElement.dataset.lang === 'en' && document.querySelectorAll('#figures-gallery-root .fig-wide svg[role=\"img\"]').length === 10",
      '#figures re-rendered in EN'
    );
    const st03En = await checkStage03('EN');
    await cdp.evaluate(`document.querySelector('[data-lang-btn="zh"]').click(); true;`);
    await waitForCondition(cdp, "document.documentElement.dataset.lang === 'zh'", 'restore ZH');

    // e. #calculators STA default render & roving tabindex
    await cdp.evaluate(`window.location.hash = '#calculators'; true;`);
    await waitForCondition(
      cdp,
      "document.querySelector('#calc-panel svg[role=\"img\"]') && document.querySelectorAll('#calc-results-box .calc-result-row').length >= 4",
      '#calculators STA default rendered'
    );

    const calcInitial = await cdp.evaluate(`(() => {
      const svg = document.querySelector('#calc-panel svg[role="img"]');
      const box = svg ? svg.getBoundingClientRect() : { width: 0, height: 0 };
      const text = document.getElementById('calc-results-box')?.textContent || '';
      const tabs = Array.from(document.querySelectorAll('#calc-tabs [role="tab"]')).map((t) => ({
        id: t.id,
        selected: t.getAttribute('aria-selected'),
        tabindex: t.getAttribute('tabindex'),
      }));
      return { svgW: box.width, svgH: box.height, hasBadNum: /\\b(?:NaN|Infinity)\\b/.test(text), tabs };
    })()`);
    assert(calcInitial.svgW > 100 && calcInitial.svgH > 50, `STA SVG did not render visibly: ${JSON.stringify(calcInitial)}`);
    assert(!calcInitial.hasBadNum, 'STA calculator rendered NaN/Infinity');
    assert(calcInitial.tabs.length === 6, `Expected 6 calculator tabs, got ${calcInitial.tabs.length}`);
    for (const tab of calcInitial.tabs) {
      const expectedIdx = tab.selected === 'true' ? '0' : '-1';
      assert(tab.tabindex === expectedIdx, `Initial roving tabindex mismatch on ${tab.id}: ${JSON.stringify(tab)}`);
    }

    // Click second tab (power) and verify roving tabindex updates
    await cdp.evaluate(`document.getElementById('calc-tab-power').click(); true;`);
    await waitForCondition(
      cdp,
      "document.getElementById('calc-tab-power').getAttribute('aria-selected') === 'true'",
      'calculator switched to power tab'
    );
    const calcAfterSwitch = await cdp.evaluate(`(() => {
      return Array.from(document.querySelectorAll('#calc-tabs [role="tab"]')).map((t) => ({
        id: t.id,
        selected: t.getAttribute('aria-selected'),
        tabindex: t.getAttribute('tabindex'),
      }));
    })()`);
    for (const tab of calcAfterSwitch) {
      const expectedIdx = tab.selected === 'true' ? '0' : '-1';
      assert(tab.tabindex === expectedIdx, `Post-click roving tabindex mismatch on ${tab.id}: ${JSON.stringify(tab)}`);
    }

    // Click 6th tab (mtbf) and verify SVG & results render cleanly
    await cdp.evaluate(`document.getElementById('calc-tab-mtbf').click(); true;`);
    await waitForCondition(
      cdp,
      "document.getElementById('calc-tab-mtbf').getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('#calc-panel svg[role=\"img\"]')) && document.querySelectorAll('#calc-results-box .calc-result-row').length >= 2",
      'calculator switched to mtbf tab'
    );
    const mtbfTabCheck = await cdp.evaluate(`(() => {
      const svg = document.querySelector('#calc-panel svg[role="img"]');
      const box = svg ? svg.getBoundingClientRect() : { width: 0, height: 0 };
      const resultsBox = document.getElementById('calc-results-box');
      const text = resultsBox ? resultsBox.textContent || '' : '';
      return {
        ok: box.width > 100 && box.height > 50 && !/\\b(?:NaN|Infinity)\\b/.test(text) && Boolean(resultsBox && resultsBox.querySelector('.calc-status-pass')),
        svgW: box.width,
        svgH: box.height,
      };
    })()`);
    assert(mtbfTabCheck.ok, `MTBF tab render check failed: ${JSON.stringify(mtbfTabCheck)}`);

    // f. #ch01 newly added silicon debug case card & mask self-test toggle
    await cdp.evaluate(`window.location.hash = '#ch01'; true;`);
    await waitForCondition(
      cdp,
      "!document.getElementById('view-chapter').hidden && Boolean(document.querySelector('#ch-sec-case .debug-case-card')) && Boolean(document.querySelector('[data-case-mask-toggle]'))",
      '#ch01 renders silicon debug case card and mask toggle'
    );

    const caseToggleCheck = await cdp.evaluate(`(() => {
      const card = document.querySelector('#ch-sec-case .debug-case-card');
      const btn = document.querySelector('[data-case-mask-toggle]');
      if (!card || !btn) return { ok: false, reason: 'missing card or toggle' };
      const initialMasked = card.classList.contains('case-is-masked');
      const initialPressed = btn.getAttribute('aria-pressed');
      btn.click();
      const afterOnMasked = card.classList.contains('case-is-masked');
      const afterOnPressed = btn.getAttribute('aria-pressed');
      btn.click();
      const afterOffMasked = card.classList.contains('case-is-masked');
      const afterOffPressed = btn.getAttribute('aria-pressed');
      return {
        ok: !initialMasked && initialPressed === 'false'
          && afterOnMasked && afterOnPressed === 'true'
          && !afterOffMasked && afterOffPressed === 'false',
        initialMasked,
        initialPressed,
        afterOnMasked,
        afterOnPressed,
        afterOffMasked,
        afterOffPressed,
      };
    })()`);
    assert(caseToggleCheck.ok, `#ch01 debug case mask toggle mismatch: ${JSON.stringify(caseToggleCheck)}`);

    // f2. #ch24 batch-2 silicon debug case card & mask self-test toggle
    await cdp.evaluate(`window.location.hash = '#ch24'; true;`);
    await waitForCondition(
      cdp,
      "!document.getElementById('view-chapter').hidden && Boolean(document.querySelector('#ch-sec-case .debug-case-card')) && Boolean(document.querySelector('[data-case-mask-toggle]'))",
      '#ch24 renders silicon debug case card and mask toggle'
    );

    const ch24CaseToggleCheck = await cdp.evaluate(`(() => {
      const card = document.querySelector('#ch-sec-case .debug-case-card');
      const btn = document.querySelector('[data-case-mask-toggle]');
      if (!card || !btn) return { ok: false, reason: 'missing card or toggle' };
      const initialMasked = card.classList.contains('case-is-masked');
      const initialPressed = btn.getAttribute('aria-pressed');
      btn.click();
      const afterOnMasked = card.classList.contains('case-is-masked');
      const afterOnPressed = btn.getAttribute('aria-pressed');
      btn.click();
      const afterOffMasked = card.classList.contains('case-is-masked');
      const afterOffPressed = btn.getAttribute('aria-pressed');
      return {
        ok: !initialMasked && initialPressed === 'false'
          && afterOnMasked && afterOnPressed === 'true'
          && !afterOffMasked && afterOffPressed === 'false',
        initialMasked,
        initialPressed,
        afterOnMasked,
        afterOnPressed,
        afterOffMasked,
        afterOffPressed,
      };
    })()`);
    assert(ch24CaseToggleCheck.ok, `#ch24 debug case mask toggle mismatch: ${JSON.stringify(ch24CaseToggleCheck)}`);

    // g. #calculators deep-link with URL params & source banner
    await cdp.evaluate(`window.location.hash = '#calculators?tab=sta&from=ch14&tClk=1.25&tComb=0.80'; true;`);
    await waitForCondition(
      cdp,
      "(() => { const p = document.getElementById('calc-panel'); const tClk = p && p.querySelector('input[data-key=\"tClk\"]'); return p && !document.getElementById('view-calculators').hidden && tClk && Math.abs(parseFloat(tClk.value) - 1.25) < 1e-6 && Boolean(p.querySelector('.calc-param-banner')); })()",
      '#calculators deep-link populates tClk=1.25 and displays .calc-param-banner'
    );

    const calcDeeplinkCheck = await cdp.evaluate(`(() => {
      const panel = document.getElementById('calc-panel');
      const tClkEl = panel?.querySelector('input[data-key="tClk"]');
      const tCombEl = panel?.querySelector('input[data-key="tComb"]');
      const banner = panel?.querySelector('.calc-param-banner');
      const resultsText = document.getElementById('calc-results-box')?.textContent || '';
      const bannerBox = banner ? banner.getBoundingClientRect() : { width: 0, height: 0 };
      const tClkVal = tClkEl ? parseFloat(tClkEl.value) : NaN;
      const tCombVal = tCombEl ? parseFloat(tCombEl.value) : NaN;
      return {
        ok: Math.abs(tClkVal - 1.25) < 1e-6
          && Math.abs(tCombVal - 0.8) < 1e-6
          && bannerBox.width > 0
          && bannerBox.height > 0
          && !/\\b(?:NaN|Infinity)\\b/.test(resultsText),
        tClkVal,
        tCombVal,
        bannerWidth: bannerBox.width,
        bannerHeight: bannerBox.height,
      };
    })()`);
    assert(calcDeeplinkCheck.ok, `#calculators deep-link params/banner check failed: ${JSON.stringify(calcDeeplinkCheck)}`);

    // g2. #calculators?tab=mtbf direct route renders MTBF SVG & results cleanly
    await cdp.evaluate(`window.location.hash = '#calculators?tab=mtbf'; true;`);
    await waitForCondition(
      cdp,
      "!document.getElementById('view-calculators').hidden && document.getElementById('calc-tab-mtbf')?.getAttribute('aria-selected') === 'true' && Boolean(document.querySelector('#calc-panel svg[role=\"img\"]'))",
      '#calculators?tab=mtbf direct route renders MTBF'
    );
    const mtbfDirectCheck = await cdp.evaluate(`(() => {
      const svg = document.querySelector('#calc-panel svg[role="img"]');
      const box = svg ? svg.getBoundingClientRect() : { width: 0, height: 0 };
      const resultsBox = document.getElementById('calc-results-box');
      const text = resultsBox ? resultsBox.textContent || '' : '';
      return {
        ok: box.width > 100 && box.height > 50
          && document.querySelectorAll('#calc-results-box .calc-result-row').length >= 2
          && !/\\b(?:NaN|Infinity)\\b/.test(text),
        svgW: box.width,
        svgH: box.height,
      };
    })()`);
    assert(mtbfDirectCheck.ok, `#calculators?tab=mtbf direct route check failed: ${JSON.stringify(mtbfDirectCheck)}`);

    // h. #home portable progress export/import buttons & 5 role-track continue buttons
    await cdp.evaluate(`window.location.hash = '#home'; true;`);
    await waitForCondition(
      cdp,
      "!document.getElementById('view-home').hidden && Boolean(document.getElementById('progress-export-btn')) && Boolean(document.getElementById('progress-import-btn')) && document.querySelectorAll('#view-home .track-continue-btn').length === 5",
      '#home renders progress export/import and 5 track continue buttons'
    );

    const homeControlsCheck = await cdp.evaluate(`(() => {
      const isVisible = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const st = window.getComputedStyle(el);
        return r.width > 0 && r.height > 0 && st.display !== 'none' && st.visibility !== 'hidden';
      };
      const exportBtn = document.getElementById('progress-export-btn');
      const importBtn = document.getElementById('progress-import-btn');
      const trackBtns = Array.from(document.querySelectorAll('#view-home .track-continue-btn'));
      const exportVisible = isVisible(exportBtn);
      const importVisible = isVisible(importBtn);
      const visibleTracks = trackBtns.filter(isVisible).length;
      return {
        ok: exportVisible && importVisible && trackBtns.length === 5 && visibleTracks === 5,
        exportVisible,
        importVisible,
        trackBtnCount: trackBtns.length,
        visibleTracks,
      };
    })()`);
    assert(homeControlsCheck.ok, `#home progress IO or track continue buttons check failed: ${JSON.stringify(homeControlsCheck)}`);

    // i. Search finds chapter text and opens the block that matched
    const searchFor = async (query) => cdp.evaluate(`(() => {
      const input = document.querySelector('#globalSearchModal .search-modal-input');
      input.value = ${JSON.stringify(query)};
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const items = Array.from(document.querySelectorAll('.search-modal-item'));
      return {
        status: document.querySelector('#globalSearchModal .search-modal-status').textContent,
        badges: items.map((el) => el.querySelector('.search-modal-badge')?.textContent || ''),
        topText: items.slice(0, 5).map((el) => el.textContent || '').join(' | '),
      };
    })()`);
    await cdp.evaluate(`window.IcSearchPalette.open(); true;`);
    const searchCases = [
      { query: 'TDDB', badge: 'CH 16', within: 2 },
      { query: 'NLDM', badge: 'CH 13', within: 1 },
      { query: '什麼是 STA', badge: 'CH 14', within: 5 },
      { query: 'blocking vs nonblocking', badge: 'CH 06', within: 3 },
      { query: '類比電路', badge: 'FIG 09', within: 1 },
      { query: 'finfet', badge: 'GLOSSARY', within: 5 },
      { query: 'ch14', badge: 'CH 14', within: 1 },
      { query: '製程設計套件（PDK）', badge: 'CH 01', within: 1 },
      { query: '布局', badge: 'CH 20', within: 3 },
      { query: '布線', badge: 'CH 15', within: 3 },
      { query: '門控時鐘', badge: 'CH 08', within: 1 },
      { query: '亞穩定', badge: 'CH 07', within: 1 },
      { query: '晶圓測試', badge: 'CH 22', within: 3 },
      { query: 'CWE-1234', badge: 'CH 04', within: 2 },
      { query: 'AI 代理', badge: 'CH 24', within: 2 },
      { query: '時鐘樹', badge: 'CH 15', within: 6 },
    ];
    for (const sc of searchCases) {
      const found = await searchFor(sc.query);
      assert(found.badges.slice(0, sc.within).includes(sc.badge), `Search "${sc.query}" should list ${sc.badge} in the top ${sc.within}: ${JSON.stringify(found)}`);
    }
    const partial = await searchFor('CPPR zzqx');
    assert(partial.badges.includes('CH 14') && /部分相符/.test(partial.status), `Search should label partial matches: ${JSON.stringify(partial)}`);

    // Chinese typed without spaces is split, says so, and lists the topic first
    const splitCases = [
      { query: '保持時間違規', first: '保持時間' },
      { query: '保持時間違例', first: '保持時間' },
      { query: '帶隙參考', first: '能隙參考' },
      { query: '下線流程', first: 'Tape-out' },
      { query: '時脈樹合成流程', first: '時脈樹合成' },
      { query: '晶圓測試流程', first: 'Wafer Sort' },
      { query: '跨時脈域同步', first: '跨時脈域' },
      { query: 'CDC同步器設計方法', first: 'CDC' },
    ];
    for (const sc of splitCases) {
      const found = await searchFor(sc.query);
      const marked = await cdp.evaluate(`Array.from(document.querySelector('.search-modal-item .search-modal-title')?.querySelectorAll('mark') || [], (el) => el.textContent)`);
      assert(/分開搜尋/.test(found.status) && marked.includes(sc.first), `Search "${sc.query}" should list ${sc.first} first: ${JSON.stringify({ found, marked })}`);
    }
    const yieldHit = await searchFor('良率提升方法');
    assert(yieldHit.badges[0] === 'CH 22', `A common word in a title should not outrank the topic: ${JSON.stringify(yieldHit)}`);
    const nothing = await searchFor('天氣預報');
    assert(!nothing.badges.length && /查無/.test(nothing.status), `Search should still find nothing for unrelated words: ${JSON.stringify(nothing)}`);

    // i2. v2.64.0 search synonyms ("下線"), short-acronym word boundaries ("STIL"), and SVG diagram labels ("VGA")
    const synonymHit = await searchFor('下線');
    assert(
      synonymHit.badges.length > 0 && (synonymHit.badges.includes('CH 22') || /Tape-Out|設計定案|簽核|下線/i.test(synonymHit.topText)),
      `Search synonym "下線" should return Tape-Out / Ch22 / signoff hits: ${JSON.stringify(synonymHit)}`
    );

    const vgaHit = await searchFor('VGA');
    assert(vgaHit.badges.includes('CH 19'), `Search "VGA" should hit CH 19 diagram: ${JSON.stringify(vgaHit)}`);

    await searchFor('溫度反轉');
    await cdp.evaluate(`document.querySelector('.search-modal-item').click(); true;`);
    await waitForCondition(
      cdp,
      "window.location.hash === '#ch14?sec=principles&item=2' && document.activeElement.matches('.principle-card') && document.activeElement.textContent.includes('溫度反轉')",
      'search result opens the matching principle card'
    );
    const openChapter = async (query, badge) => {
      await cdp.evaluate(`window.IcSearchPalette.open(); true;`);
      await searchFor(query);
      await cdp.evaluate(`Array.from(document.querySelectorAll('.search-modal-item')).find((el) => el.querySelector('.search-modal-badge').textContent === '${badge}').click(); true;`);
    };
    // A result of a split query opens at the block its second line shows
    await openChapter('保持時間違規', 'CH 05');
    await waitForCondition(cdp, "window.location.hash.startsWith('#ch05?sec=') && document.activeElement.textContent.includes('保持時間')", 'split search opens a block about 保持時間');
    // "ddr" also sits inside "Address", which must not win over a block about DDR
    await openChapter('DDR', 'CH 03');
    await waitForCondition(cdp, "window.location.hash.startsWith('#ch03?sec=') && /\\bDDR/i.test(document.activeElement.textContent)", 'search for DDR opens a block about DDR');

    // "STIL" must not jump to an equation block that only contains "still"
    await cdp.evaluate(`window.IcSearchPalette.open(); true;`);
    const stilFound = await searchFor('STIL');
    const stilTargetBadge = ['CH 12', 'CH 22'].find((b) => stilFound.badges.includes(b));
    assert(stilTargetBadge, `Search "STIL" should hit CH 12 or CH 22: ${JSON.stringify(stilFound)}`);
    await cdp.evaluate(`Array.from(document.querySelectorAll('.search-modal-item')).find((el) => el.querySelector('.search-modal-badge')?.textContent === ${JSON.stringify(stilTargetBadge)}).click(); true;`);
    const stilChPrefix = '#' + stilTargetBadge.toLowerCase().replace(/\s+/g, '');
    await waitForCondition(
      cdp,
      `window.location.hash.startsWith(${JSON.stringify(stilChPrefix)}) && Boolean(document.querySelector('.is-search-target'))`,
      `search for STIL jumps inside ${stilTargetBadge}`
    );
    const stilCheck = await cdp.evaluate(`(() => {
      const target = document.querySelector('.is-search-target') || document.activeElement;
      const text = target ? target.textContent || '' : '';
      const hasStilWord = /\\bSTIL\\b/i.test(text);
      const isEquationOnlyStill = Boolean(target && target.closest('.equation-card') && !hasStilWord && /\\bstill\\b/i.test(text));
      return { ok: hasStilWord && !isEquationOnlyStill, hash: window.location.hash, hasStilWord, isEquationOnlyStill };
    })()`);
    assert(stilCheck.ok, `Search "STIL" jumped to non-STIL / still block: ${JSON.stringify(stilCheck)}`);

    // "VGA" opens Ch19 diagram section
    await openChapter('VGA', 'CH 19');
    await waitForCondition(
      cdp,
      "window.location.hash.startsWith('#ch19?sec=diagram')",
      'search for VGA jumps to #ch19?sec=diagram'
    );

    await openChapter('ch 14', 'CH 14');
    await waitForCondition(cdp, "window.location.hash === '#ch14'", 'a chapter number opens the chapter top');

    // j. v2.64.0 litho-amber SVG export QA on #home and #ch01
    await cdp.evaluate(`document.querySelector('[data-theme-btn="litho-amber"]').click(); true;`);
    await waitForCondition(cdp, "document.documentElement.dataset.theme === 'litho-amber'", 'switch to litho-amber for SVG export');

    await cdp.evaluate(`(() => {
      window.__origBlob = window.Blob;
      window.__origAnchorClick = HTMLAnchorElement.prototype.click;
      window.__capturedSvgs = [];
      window.Blob = class CapturedBlob extends window.__origBlob {
        constructor(parts, opts) {
          super(parts, opts);
          if (opts && typeof opts.type === 'string' && opts.type.includes('image/svg+xml')) {
            window.__capturedSvgs.push((parts || []).map((p) => String(p)).join(''));
          }
        }
      };
      HTMLAnchorElement.prototype.click = function () {
        if (this.hasAttribute('download')) return;
        return window.__origAnchorClick.call(this);
      };
      return true;
    })()`);

    let svgExportResults = [];
    try {
      const exportTargets = [
        { hash: '#home', waitExpr: "!document.getElementById('view-home').hidden && Boolean(document.querySelector('#home-flow-map-box svg[viewBox]'))", selector: '#home-flow-map-box svg[viewBox]' },
        { hash: '#ch01', waitExpr: "!document.getElementById('view-chapter').hidden && Boolean(document.querySelector('#view-chapter .diagram-svg-wrap svg[viewBox]'))", selector: '#view-chapter .diagram-svg-wrap svg[viewBox]' },
      ];
      for (const target of exportTargets) {
        await cdp.evaluate(`window.location.hash = ${JSON.stringify(target.hash)}; true;`);
        await waitForCondition(cdp, target.waitExpr, `${target.hash} SVG ready for export`);
        const check = await cdp.evaluate(`(() => {
          const prevCount = window.__capturedSvgs.length;
          const svg = document.querySelector(${JSON.stringify(target.selector)});
          if (!svg || !window.IcSvgInspector) return { ok: false, reason: 'missing svg or inspector' };
          window.IcSvgInspector.openForSvg(svg);
          const modal = document.getElementById('icSvgInspectorModal');
          const exportBtn = modal && modal.querySelector('[data-insp-act="export"]');
          if (!exportBtn) return { ok: false, reason: 'missing export button' };
          exportBtn.click();
          if (modal && typeof modal.close === 'function' && modal.open) modal.close();
          if (window.__capturedSvgs.length <= prevCount) return { ok: false, reason: 'no svg blob captured' };
          const markup = window.__capturedSvgs[window.__capturedSvgs.length - 1];
          const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
          const parserErrors = doc.querySelectorAll('parsererror').length;
          const hasUnresolvedVar = markup.includes('var(--');
          const hasAmberPalette = /#(?:fffdf7|fbf6e8|f3ead3|8a4a08|f7e8cc|1f190d|433722|dfd2b5)/i.test(markup);
          const hasCjkFontFallback = /Noto Sans TC|Microsoft JhengHei/i.test(markup);
          const rootSvg = doc.documentElement;
          const vb = (rootSvg.getAttribute('viewBox') || '').trim().split(/[\\s,]+/).map(Number);
          const vbW = vb.length === 4 ? vb[2] : 0;
          const vbH = vb.length === 4 ? vb[3] : 0;
          const directRects = Array.from(rootSvg.children).filter((el) => el.localName === 'rect');
          const hasSolidBgRect = directRects.some((r) => {
            const fill = (r.getAttribute('fill') || '').trim().toLowerCase();
            if (!fill || fill === 'none' || fill === 'transparent') return false;
            const wAttr = (r.getAttribute('width') || '').trim();
            const hAttr = (r.getAttribute('height') || '').trim();
            const wOk = wAttr === '100%' || (vbW > 0 && parseFloat(wAttr) >= vbW * 0.99);
            const hOk = hAttr === '100%' || (vbH > 0 && parseFloat(hAttr) >= vbH * 0.99);
            return wOk && hOk;
          });
          return {
            route: ${JSON.stringify(target.hash)},
            ok: parserErrors === 0 && !hasUnresolvedVar && hasAmberPalette && hasSolidBgRect && hasCjkFontFallback,
            parserErrors,
            hasUnresolvedVar,
            hasAmberPalette,
            hasSolidBgRect,
            hasCjkFontFallback,
          };
        })()`);
        assert(check.ok, `Litho-amber SVG export check failed on ${target.hash}: ${JSON.stringify(check)}`);
        svgExportResults.push(check);
      }
    } finally {
      await cdp.evaluate(`(() => {
        if (window.__origBlob) window.Blob = window.__origBlob;
        if (window.__origAnchorClick) HTMLAnchorElement.prototype.click = window.__origAnchorClick;
        delete window.__origBlob;
        delete window.__origAnchorClick;
        delete window.__capturedSvgs;
        return true;
      })()`);
      await cdp.evaluate(`document.querySelector('[data-theme-btn="light"]').click(); true;`);
      await waitForCondition(cdp, "document.documentElement.dataset.theme === 'light'", 'restore light theme after SVG export');
    }

    // k. v2.64.0 @media print emulation (#hub-error-banner, .is-search-target, #ch09 .snippet-code code)
    await cdp.evaluate(`window.location.hash = '#ch09'; true;`);
    await waitForCondition(
      cdp,
      "!document.getElementById('view-chapter').hidden && Boolean(document.querySelector('#view-chapter .snippet-code code'))",
      '#ch09 snippet rendered for @media print check'
    );
    let printMediaCheck = null;
    try {
      await cdp.evaluate(`(() => {
        const banner = document.getElementById('hub-error-banner');
        if (banner) {
          banner.textContent = 'Test error banner';
          banner.hidden = false;
        }
        const target = document.querySelector('#view-chapter .principle-card') || document.querySelector('#view-chapter .snippet-code');
        if (target) target.classList.add('is-search-target');
        return true;
      })()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      printMediaCheck = await cdp.evaluate(`(() => {
        const banner = document.getElementById('hub-error-banner');
        const bannerDisplay = banner ? window.getComputedStyle(banner).display : '';
        const target = document.querySelector('.is-search-target');
        const targetOutline = target ? window.getComputedStyle(target).outlineStyle : '';
        const pre = document.querySelector('#view-chapter .snippet-code');
        const code = pre && pre.querySelector('code');
        const preW = pre ? pre.getBoundingClientRect().width : 0;
        const codeW = code ? code.getBoundingClientRect().width : 0;
        return {
          ok: bannerDisplay === 'none' && targetOutline === 'none' && preW > 0 && codeW <= preW + 1,
          bannerDisplay,
          targetOutline,
          preW,
          codeW,
        };
      })()`);
      assert(printMediaCheck.ok, `@media print check failed on #ch09: ${JSON.stringify(printMediaCheck)}`);
    } finally {
      await cdp.send('Emulation.setEmulatedMedia', { media: '' });
      await cdp.evaluate(`(() => {
        const banner = document.getElementById('hub-error-banner');
        if (banner) {
          banner.hidden = true;
          banner.textContent = '';
        }
        document.querySelectorAll('.is-search-target').forEach((el) => el.classList.remove('is-search-target'));
        return true;
      })()`);
    }

    // l. v2.64.0 .progress-io-status.is-error color & 390px "fit" ("看全圖") inspector button
    await cdp.evaluate(`window.location.hash = '#home'; true;`);
    await waitForCondition(
      cdp,
      "!document.getElementById('view-home').hidden && Boolean(document.getElementById('progress-io-status')) && Boolean(document.querySelector('#home-flow-map-box svg[viewBox]'))",
      '#home ready for error color and 390px fit check'
    );
    const errorColorCheck = await cdp.evaluate(`(() => {
      const statusEl = document.getElementById('progress-io-status');
      if (!statusEl) return { ok: false, reason: 'missing #progress-io-status' };
      const prevHidden = statusEl.hidden;
      const prevHadErr = statusEl.classList.contains('is-error');
      statusEl.hidden = false;
      statusEl.classList.add('is-error');
      const errColor = window.getComputedStyle(statusEl).color;

      const probeHold = document.createElement('span');
      probeHold.style.color = 'var(--accent-hold)';
      const probeMuted = document.createElement('span');
      probeMuted.style.color = 'var(--text-muted)';
      document.body.appendChild(probeHold);
      document.body.appendChild(probeMuted);
      const holdColor = window.getComputedStyle(probeHold).color;
      const mutedColor = window.getComputedStyle(probeMuted).color;
      probeHold.remove();
      probeMuted.remove();

      statusEl.hidden = prevHidden;
      if (!prevHadErr) statusEl.classList.remove('is-error');
      return {
        ok: Boolean(errColor) && errColor === holdColor && errColor !== mutedColor,
        errColor,
        holdColor,
        mutedColor,
      };
    })()`);
    assert(errorColorCheck.ok, `.progress-io-status.is-error color check failed: ${JSON.stringify(errorColorCheck)}`);

    let mobileFitCheck = null;
    try {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 390,
        height: 844,
        deviceScaleFactor: 1,
        mobile: true,
      });
      await cdp.evaluate(`window.location.hash = '#ch01'; true;`);
      await waitForCondition(
        cdp,
        "Boolean(document.querySelector('#view-chapter #ch-sec-diagram svg[role=\"img\"]'))",
        '#ch01 diagram ready at 390px'
      );
      mobileFitCheck = await cdp.evaluate(`(() => {
        const svg = document.querySelector('#view-chapter #ch-sec-diagram svg[role="img"]');
        if (!svg || !window.IcSvgInspector) return { ok: false, reason: 'missing ch01 svg or inspector' };
        window.IcSvgInspector.openForSvg(svg);
        const modal = document.getElementById('icSvgInspectorModal');
        const fitBtn = modal && modal.querySelector('[data-insp-act="fit"]');
        const pctEl = modal && modal.querySelector('#svg-insp-pct');
        const fitVisible = Boolean(fitBtn && !fitBtn.hidden);
        if (fitBtn) fitBtn.click();
        const pctAfterFit = pctEl ? pctEl.textContent : '';
        if (modal && typeof modal.close === 'function' && modal.open) modal.close();
        return { ok: fitVisible && pctAfterFit === '100%', fitVisible, pctAfterFit };
      })()`);
      assert(mobileFitCheck.ok, `390px inspector "fit" ("看全圖") check failed: ${JSON.stringify(mobileFitCheck)}`);
    } finally {
      await cdp.send('Emulation.clearDeviceMetricsOverride');
    }

    // l. A linked term opens its definition card; the chapter-end self-check saves the answer
    await cdp.evaluate(`window.location.hash = '#ch03'; true;`);
    await waitForCondition(cdp, "document.querySelectorAll('#view-chapter .gloss-term').length > 3", '#ch03 links glossary terms');
    const termCardCheck = await cdp.evaluate(`(() => {
      document.querySelector('#view-chapter .gloss-term').click();
      const card = document.getElementById('gloss-card');
      const opened = Boolean(card && card.matches(':popover-open') && card.querySelector('.gloss-card-def').textContent.length > 20);
      if (opened) card.hidePopover();
      return { ok: opened && location.hash === '#ch03', hash: location.hash };
    })()`);
    assert(termCardCheck.ok, `Glossary term card check failed: ${JSON.stringify(termCardCheck)}`);
    const chapterQuizCheck = await cdp.evaluate(`(() => {
      document.querySelector('#chapter-quiz .quiz-opt-btn[data-q="12"][data-o="1"]').click();
      const saved = JSON.parse(localStorage.getItem('ic_hub_quiz_v11') || '{}');
      const marked = document.querySelectorAll('#chapter-quiz .quiz-opt-btn.is-correct').length;
      return { ok: saved[12] === 1 && marked === 1, saved, marked };
    })()`);
    assert(chapterQuizCheck.ok, `Chapter self-check failed: ${JSON.stringify(chapterQuizCheck)}`);

    // The question about a debug case stands before it, and the answer keeps the reader in place
    await cdp.evaluate(`window.location.hash = '#ch11?sec=case'; true;`);
    await waitForCondition(cdp, "document.querySelectorAll('#ch-sec-case #chapter-case-quiz .quiz-opt-btn').length === 3", '#ch11 shows its case question');
    const caseQuizCheck = await cdp.evaluate(`(() => {
      const box = document.getElementById('chapter-case-quiz');
      const before = Boolean(box.compareDocumentPosition(document.querySelector('.debug-case-card')) & Node.DOCUMENT_POSITION_FOLLOWING);
      box.querySelector('.quiz-opt-btn[data-o="2"]').click();
      const saved = JSON.parse(localStorage.getItem('ic_hub_quiz_v11') || '{}');
      return {
        ok: before && saved[24] === 2 && box.querySelectorAll('.is-correct').length === 1 && box.contains(document.activeElement)
          && !document.querySelector('#chapter-quiz [data-q="24"]') && document.querySelectorAll('.debug-case-step').length === 4,
        before, saved,
      };
    })()`);
    assert(caseQuizCheck.ok, `Case question failed: ${JSON.stringify(caseQuizCheck)}`);

    // Learning paths: from the home page to the next chapter of the path, kept by the page's own section links
    await cdp.evaluate(`window.location.hash = '#home'; true;`);
    await waitForCondition(cdp, "document.querySelectorAll('#view-home .start-item').length === 3", '#home shows three starting points');
    await cdp.evaluate(`document.querySelector('#view-home .start-chip[href^="#ch10?path=software"]').click(); true;`);
    await waitForCondition(cdp, "location.hash === '#ch10?path=software' && Boolean(document.querySelector('.path-pager a[href=\"#home\"]'))", 'last chapter of a path says so');
    await cdp.evaluate(`window.location.hash = '#ch08?path=digital'; true;`);
    await waitForCondition(cdp, "Boolean(document.querySelector('.path-pager a[href=\"#ch10?path=digital\"]'))", 'Ch 08 leads to Ch 10 on the digital path');
    const pathCheck = await cdp.evaluate(`(() => {
      const pager = [...document.querySelectorAll('.chapter-pager a')].map((a) => a.getAttribute('href'));
      const prereq = [...document.querySelectorAll('.chapter-prereq a')].map((a) => a.getAttribute('href'));
      document.querySelector('.chapter-toc .toc-link[data-toc-target="ch-sec-ppa"]').click();
      return { ok: pager.join() === '#ch07?path=digital,#ch09' && prereq.join() === '#ch06' && location.hash === '#ch08?sec=ppa&path=digital', pager, prereq, hash: location.hash };
    })()`);
    assert(pathCheck.ok, `Learning path check failed: ${JSON.stringify(pathCheck)}`);
    await cdp.evaluate(`window.location.hash = '#ch09?path=digital'; true;`);
    await waitForCondition(cdp, "document.querySelector('.chapter-pager a')?.getAttribute('href') === '#ch08' && !document.querySelector('.path-pager')", 'a chapter off the path ignores it');

    // Reading layout: figure text stays readable at laptop and tablet widths, the principles follow
    // the figure, and a contents list stays in reach at every width
    const setWidth = (width, height) => cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    for (const [width, height, isFloating] of [[390, 844, true], [768, 1024, true], [1280, 800, false], [1440, 900, false], [1920, 1000, false]]) {
      await setWidth(width, height);
      await cdp.evaluate(`window.location.hash = '#ch06?sec=ppa'; window.dispatchEvent(new Event('hashchange')); true;`);
      await waitForCondition(cdp, "document.querySelector('.toc-link.is-active')?.getAttribute('data-toc-target') === 'ch-sec-ppa'", `#ch06 opens its trade-offs at ${width}px`);
      const layoutCheck = await cdp.evaluate(`(() => {
        const sizes = [...document.querySelectorAll('#ch-sec-diagram svg[role="img"]')].filter((svg) => svg.checkVisibility()).flatMap((svg) => {
          const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          return [...svg.querySelectorAll('text')].map((el) => parseFloat(getComputedStyle(el).fontSize) * scale);
        });
        const order = [...document.querySelectorAll('#view-chapter .chapter-section')].map((el) => el.id);
        const listed = [...document.querySelectorAll('.toc-float .toc-link')].map((el) => el.getAttribute('data-toc-target'));
        return {
          minFont: Math.min(...sizes),
          order: order.join(),
          isListed: order.join() === listed.join(),
          floating: document.querySelector('.toc-float').checkVisibility(),
          sidebar: document.querySelector('.chapter-toc').checkVisibility(),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      })()`);
      assert(layoutCheck.minFont >= 9 && layoutCheck.isListed && layoutCheck.order.startsWith('ch-sec-diagram,ch-sec-principles,')
        && layoutCheck.floating === isFloating && layoutCheck.sidebar === !isFloating && layoutCheck.overflow <= 0,
      `Chapter layout at ${width}px failed: ${JSON.stringify(layoutCheck)}`);
    }
    await setWidth(390, 844);
    const floatTocCheck = await cdp.evaluate(`(async () => {
      const toc = document.querySelector('.toc-float');
      const settle = () => new Promise((resolve) => setTimeout(resolve, 300));
      await settle();
      toc.querySelector('summary').click();
      const opened = toc.open;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      const escaped = !toc.open && document.activeElement === toc.querySelector('summary');
      toc.querySelector('summary').click();
      toc.querySelector('[data-toc-target="ch-sec-math"]').click();
      const jumped = !toc.open && location.hash === '#ch06?sec=math' && document.activeElement.id === 'ch-sec-math';
      return { ok: opened && escaped && jumped, opened, escaped, jumped };
    })()`);
    assert(floatTocCheck.ok, `Floating chapter contents failed: ${JSON.stringify(floatTocCheck)}`);
    // A laptop zoomed to 400% leaves little height, and the list must still show some links
    await setWidth(320, 167);
    const shortTocCheck = await cdp.evaluate(`(() => {
      const toc = document.querySelector('.toc-float');
      toc.querySelector('summary').click();
      const nav = toc.querySelector('nav').getBoundingClientRect();
      const onTop = document.elementFromPoint(nav.left + nav.width / 2, nav.top + 30);
      toc.open = false;
      return { ok: nav.top >= 0 && nav.height >= 70 && toc.contains(onTop), top: nav.top, height: nav.height };
    })()`);
    assert(shortTocCheck.ok, `Floating chapter contents in a short window failed: ${JSON.stringify(shortTocCheck)}`);
    // Phones: stage figures and calculator charts have their own drawings, and the key results stay
    // under the header while the last input is on screen; paper gets the wide drawings
    await setWidth(390, 844);
    for (const [hash, svgSelector, count] of [['#figures', '.stage-fig-canvas svg[role="img"]', 10], ['#calculators?tab=rc', '.calc-chart-box svg[role="img"]', 2]]) {
      await cdp.evaluate(`window.location.hash = '${hash}'; true;`);
      await waitForCondition(cdp, `[...document.querySelectorAll('${svgSelector}')].filter((svg) => svg.checkVisibility()).length === ${count}`, `${hash} phone drawings`);
      const phoneCheck = await cdp.evaluate(`(() => {
        const sizes = [...document.querySelectorAll('${svgSelector}')].filter((svg) => svg.checkVisibility()).flatMap((svg) => {
          const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          return [...svg.querySelectorAll('text')].map((el) => parseFloat(getComputedStyle(el).fontSize) * scale);
        });
        return { minFont: Math.min(...sizes), overflow: document.documentElement.scrollWidth - innerWidth };
      })()`);
      assert(phoneCheck.minFont >= 9 && phoneCheck.overflow <= 0, `${hash} on a phone failed: ${JSON.stringify(phoneCheck)}`);
    }
    const briefCheck = await cdp.evaluate(`(() => {
      const inputs = document.querySelectorAll('.calc-field input');
      const last = inputs[inputs.length - 1];
      window.scrollTo({ top: scrollY + last.getBoundingClientRect().top - 260, behavior: 'instant' });
      const brief = document.querySelector('.calc-brief');
      const before = brief.textContent;
      last.value = '60';
      last.dispatchEvent(new Event('input', { bubbles: true }));
      const box = brief.getBoundingClientRect();
      const header = document.querySelector('.app-header').getBoundingClientRect();
      return { gap: box.top - header.bottom, height: box.height, same: brief.textContent === before, isHidden: brief.getAttribute('aria-hidden') === 'true' };
    })()`);
    assert(briefCheck.gap >= 0 && briefCheck.gap < 12 && briefCheck.height > 20 && briefCheck.height < 70 && briefCheck.isHidden, `Key results on a phone failed: ${JSON.stringify(briefCheck)}`);
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    assert(await cdp.evaluate("document.querySelector('.calc-chart-wide').checkVisibility() && !document.querySelector('.calc-chart-narrow').checkVisibility() && !document.querySelector('.calc-brief').checkVisibility()"), 'Calculators should print the wide chart');
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    await cdp.evaluate(`window.location.hash = '#ch06'; true;`);
    await waitForCondition(cdp, "document.querySelector('.toc-float')?.checkVisibility()", '#ch06 again after the calculators');

    // Laptop, top of the chapter: the sidebar list starts below the figure, so the floating one stands in
    await setWidth(1280, 800);
    await cdp.evaluate("window.scrollTo({ top: 0, behavior: 'instant' }); true;");
    await waitForCondition(cdp, "document.querySelector('.toc-float').checkVisibility()", 'a contents list at the top of a chapter on a laptop');

    // Narrow glossary tables turn into cards on screen only; chapter chips are large enough to press
    await setWidth(1040, 800);
    await cdp.evaluate(`window.location.hash = '#glossary'; true;`);
    await waitForCondition(cdp, "getComputedStyle(document.querySelector('#glossary-tbody tr') || document.body).display === 'grid'", 'glossary cards at 1040px');
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    assert(await cdp.evaluate("getComputedStyle(document.querySelector('#glossary-tbody tr')).display === 'table-row'"), 'The glossary should print as a table');
    await cdp.send('Emulation.setEmulatedMedia', { media: '' });
    await cdp.evaluate(`window.location.hash = '#calculators'; true;`);
    await waitForCondition(cdp, "document.querySelectorAll('#view-calculators .tc-ch-chip').length > 0", 'calculator chapter chips');
    assert(await cdp.evaluate("[...document.querySelectorAll('#view-calculators .tc-ch-chip')].every((el) => el.getBoundingClientRect().height >= 24)"), 'Calculator chapter chips are under 24px high');
    await setWidth(320, 700);
    await cdp.evaluate(`window.location.hash = '#ch09?lang=en'; true;`);
    await waitForCondition(cdp, "document.documentElement.lang === 'en' && document.querySelector('.chapter-pager a')?.getAttribute('href')?.startsWith('#ch08')", '#ch09 in English at 320px');
    assert(await cdp.evaluate('document.documentElement.scrollWidth <= innerWidth'), '#ch09 in English scrolls sideways at 320px');
    await cdp.evaluate(`window.location.hash = '#ch09?lang=zh'; true;`);
    await waitForCondition(cdp, "document.documentElement.lang !== 'en'", 'back to Chinese');
    await cdp.send('Emulation.clearDeviceMetricsOverride');

    // m. Each page opened first, with nothing fetched ahead, shows the same as with every script
    // loaded; a script missing from its list in load-parts.js would show up here
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: "Object.defineProperty(navigator, 'connection', { value: { saveData: true } });",
    });
    const readView = `(() => {
      const view = [...document.querySelectorAll('.app-view')].find((el) => !el.hidden);
      return JSON.stringify({ id: view.id, nodes: view.querySelectorAll('*').length, text: view.textContent });
    })()`;
    const coldRoutes = ['home', 'ch05', 'ch14', 'figures', 'toolchain', 'calculators', 'glossary'];
    for (const route of coldRoutes) {
      await cdp.send('Page.navigate', { url: `${serverInfo.baseUrl}/?cold=${route}#${route}` });
      await waitForCondition(
        cdp,
        `location.search === '?cold=${route}' && Boolean(window.IcParts) && [...document.querySelectorAll('.app-view')].some((el) => !el.hidden)`,
        `cold open of #${route}`
      );
      if (route.startsWith('ch')) {
        // The sections below the opening screen are laid out one by one once the page has shown
        await waitForCondition(cdp, "!document.querySelector('.chapter-rest.is-deferred')", `all of #${route} laid out`);
      }
      const coldView = await cdp.evaluate(readView);
      const isPartial = await cdp.evaluate("!window.IcParts.isReady('all')");
      assert(isPartial, `Cold open of #${route} had fetched every script already`);
      await cdp.evaluate(`window.IcParts.load('all').then(() => { window.dispatchEvent(new Event('hashchange')); window.__isFull = true; }); true;`);
      await waitForCondition(cdp, 'window.__isFull === true', `every script loaded on #${route}`);
      assert(coldView === await cdp.evaluate(readView), `#${route} opened first lacks something its scripts should provide`);
    }

    // A key press ends the wait, so End reaches the real end of the page
    await cdp.send('Page.navigate', { url: `${serverInfo.baseUrl}/?key=1#ch05` });
    await waitForCondition(cdp, "location.search === '?key=1' && document.querySelector('.chapter-rest:not(.is-deferred)')", '#ch05 laid out');
    await cdp.evaluate("document.querySelector('.chapter-rest').classList.add('is-deferred'); true;");
    await cdp.evaluate("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' })); true;");
    assert(await cdp.evaluate("!document.querySelector('.chapter-rest.is-deferred')"), 'A key press leaves chapter sections waiting');

    // Final error-free assertions
    assert(consoleErrors.length === 0, `Console errors detected: ${JSON.stringify(consoleErrors)}`);
    assert(pageErrors.length === 0, `Uncaught page errors detected: ${JSON.stringify(pageErrors)}`);
    assert(httpErrors.length === 0, `HTTP >= 400 responses detected: ${JSON.stringify(httpErrors)}`);
    assert(serverInfo.serverErrors.length === 0, `Static server errors detected: ${JSON.stringify(serverInfo.serverErrors)}`);

    // A plain page keeps its reading position on reload. After the error checks above, as plain pages name no
    // icon and the browser then asks for a favicon.ico that is not there
    await setWidth(390, 844);
    await cdp.send('Page.navigate', { url: `${serverInfo.baseUrl}/zh/ch12.html` });
    await waitForCondition(cdp, "document.readyState === 'complete' && document.getElementById('ch-sec-ppa')", 'plain page of ch12');
    const readTop = "Math.round(document.getElementById('ch-sec-ppa').getBoundingClientRect().top)";
    await cdp.evaluate("document.getElementById('ch-sec-ppa').scrollIntoView({ behavior: 'instant' }); window.__isOld = true; true;");
    const topBefore = await cdp.evaluate(readTop);
    await new Promise((resolve) => { setTimeout(resolve, 1200); });
    await cdp.send('Page.reload');
    await waitForCondition(cdp, "!window.__isOld && document.readyState === 'complete' && window.scrollY > 0", 'plain page reload');
    await new Promise((resolve) => { setTimeout(resolve, 300); });
    const topAfter = await cdp.evaluate(readTop);
    assert(Math.abs(topAfter - topBefore) <= 2, `Plain page moved on reload: ${topBefore} -> ${topAfter}`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');

    // n. Scripts that do not arrive. After the error checks above, as blocked downloads log errors
    const startCases = [
      { blocked: 'js/app.js', isFailure: true },
      { blocked: 'js/load-parts.js', isFailure: true },
      { blocked: 'js/quiz-items.js', isFailure: true },
      { blocked: 'js/hub-data-index.js', isFailure: false }, // app.js reads data/hub-data.json instead
    ];
    for (const sc of startCases) {
      await cdp.send('Network.setBlockedURLs', { urls: [`*${sc.blocked}*`] });
      await cdp.send('Page.navigate', { url: `${serverInfo.baseUrl}/?blocked=${sc.blocked}#home` });
      await waitForCondition(
        cdp,
        `location.search.includes('${sc.blocked}') && document.readyState === 'complete' && document.getElementById('hub-loading').hidden`,
        `loading note gone without ${sc.blocked}`
      );
      const start = await cdp.evaluate(`(() => {
        const note = document.getElementById('hub-load-failure');
        return {
          isFailure: !note.hidden && note.getBoundingClientRect().height > 0,
          links: [...note.querySelectorAll('a')].map((a) => a.getAttribute('href')),
          hasPage: !document.getElementById('view-home').hidden && document.getElementById('view-home').innerHTML.length > 200,
        };
      })()`);
      assert(start.isFailure === sc.isFailure && start.hasPage === !sc.isFailure && start.links.length === 2,
        `Start without ${sc.blocked}: ${JSON.stringify(start)}`);
    }
    consoleErrors.length = 0; // The blocked starts log why they failed

    console.log(JSON.stringify({
      status: 'PASS',
      browser: path.basename(browserPath),
      routesVerified: routeChecks.map((r) => r.hash),
      consoleErrors: consoleErrors.length,
      pageErrors: pageErrors.length,
      httpErrors: httpErrors.length,
      redundantHubDataJsonFetch: redundantJsonFetch,
      staleHiddenViewsAfterLangSwitch: staleHiddenInEn.length,
      stage03OverlapCheck: { zh: st03Zh.ok, en: st03En.ok },
      stage06ZhMarginFit: st06Zh.ok,
      stageArrowCount: markerAudit.arrows,
      calcRovingTabindexOk: true,
      calcMtbfTabAndDirectOk: mtbfTabCheck.ok && mtbfDirectCheck.ok,
      ch01CaseMaskToggleOk: caseToggleCheck.ok,
      ch24CaseMaskToggleOk: ch24CaseToggleCheck.ok,
      searchQueriesOk: searchCases.length + splitCases.length + 9,
      calcDeeplinkParamsOk: calcDeeplinkCheck.ok,
      homeProgressAndTracksOk: homeControlsCheck.ok,
      lithoAmberSvgExportOk: svgExportResults.every((r) => r.ok),
      printMediaEmulationOk: Boolean(printMediaCheck && printMediaCheck.ok),
      progressIoErrorColorOk: errorColorCheck.ok,
      termCardOk: termCardCheck.ok,
      chapterQuizOk: chapterQuizCheck.ok,
      coldRoutesVerified: coldRoutes.length,
      blockedStartsVerified: startCases.length,
      mobile390FitBtnOk: Boolean(mobileFitCheck && mobileFitCheck.ok),
    }, null, 2));
  } finally {
    clearTimeout(overallTimer);
    if (cdp) cdp.close();
    killBrowserProcess(browserChild);
    if (serverInfo?.server) {
      await new Promise((resolve) => serverInfo.server.close(() => resolve()));
    }
    try {
      fs.rmSync(tmpProfile, { recursive: true, force: true });
    } catch {
      // Ignore Windows temp file lock residue
    }
  }
}

runSmokeTest().catch((err) => {
  console.error('SMOKE TEST FAILED:', err?.stack || err?.message || err);
  process.exit(1);
});
