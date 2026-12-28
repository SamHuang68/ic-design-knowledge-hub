/**
 * @fileoverview Zero-dependency L2 headless browser smoke test for
 * IC Design Knowledge Hub v2.63.0.
 *
 * Uses Node.js built-in http, fetch, and WebSocket against local Edge/Chrome
 * CDP (--headless=new --remote-debugging-port=0) to verify:
 *   1. Core routes (#home, #ch01, #figures, #toolchain, #calculators, #glossary)
 *      with 0 console.error, 0 uncaught pageerror, 0 HTTP >= 400.
 *   2. Zero redundant /data/hub-data.json fetches (hub-data-bundle.js active).
 *   3. Language toggle (ZH -> EN -> ZH) and theme toggle (light -> litho-amber -> light)
 *      without errors and with hidden views cleared of stale language DOM.
 *   4. Real-browser SVG getBBox() geometry on #figures (after #home):
 *      - Stage 03 title vs. C0 tick non-overlap (ZH & EN)
 *      - Stage 06 ZH margin label contained within its gray band
 *      - Stage figure arrow markers present and uniquely defined
 *   5. #calculators STA default render and roving tabindex on tab switch.
 *   6. #ch01 & #ch24 silicon debug case card render and [data-case-mask-toggle] self-test toggle.
 *   7. #calculators?tab=sta&from=ch14&tClk=1.25&tComb=0.80 deep-link params & .calc-param-banner.
 *   8. #home portable progress IO buttons (#progress-export-btn, #progress-import-btn)
 *      and 3 visible .track-continue-btn controls.
 *   9. Search: chapter text, question words, partial matches, ranking of debug cases, and
 *      opening the matching block instead of the top of the chapter.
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
    assert(!redundantJsonFetch, 'Unexpected fetch to data/hub-data.json (hub-data-bundle.js should be used)');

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

    // d. Real-browser getBBox() geometry & marker checks on #figures (after #home)
    await cdp.evaluate(`window.location.hash = '#figures'; true;`);
    await waitForCondition(
      cdp,
      "document.querySelectorAll('#figures-gallery-root .stage-fig-card svg[role=\"img\"]').length === 10",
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

    const markerAudit = await cdp.evaluate(`(() => {
      const svgs = Array.from(document.querySelectorAll('#figures-gallery-root .stage-fig-card svg[role="img"]'));
      const missing = [];
      const duplicate = [];
      let totalRefs = 0;
      for (const svg of svgs) {
        const els = svg.querySelectorAll('[marker-end], [marker-start]');
        for (const el of els) {
          for (const attr of ['marker-end', 'marker-start']) {
            const val = el.getAttribute(attr) || '';
            const m = val.match(/url\\(#([^)]+)\\)/);
            if (!m) continue;
            totalRefs += 1;
            const id = m[1];
            const matches = document.querySelectorAll('#' + CSS.escape(id));
            if (matches.length === 0) missing.push(id);
            else if (matches.length > 1) duplicate.push(id);
          }
        }
      }
      return { totalRefs, missing, duplicate };
    })()`);
    assert(markerAudit.totalRefs > 0, 'Expected stage figure arrow marker references on #figures');
    assert(markerAudit.missing.length === 0, `Missing stage arrow markers: ${markerAudit.missing.join(', ')}`);
    assert(markerAudit.duplicate.length === 0, `Duplicate stage arrow marker IDs in DOM: ${markerAudit.duplicate.join(', ')}`);

    // Switch #figures to EN and verify Stage 03 in EN too, then restore ZH
    await cdp.evaluate(`document.querySelector('[data-lang-btn="en"]').click(); true;`);
    await waitForCondition(
      cdp,
      "document.documentElement.dataset.lang === 'en' && document.querySelectorAll('#figures-gallery-root .stage-fig-card svg[role=\"img\"]').length === 10",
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
    assert(calcInitial.tabs.length === 5, `Expected 5 calculator tabs, got ${calcInitial.tabs.length}`);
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

    // h. #home portable progress export/import buttons & 3 role-track continue buttons
    await cdp.evaluate(`window.location.hash = '#home'; true;`);
    await waitForCondition(
      cdp,
      "!document.getElementById('view-home').hidden && Boolean(document.getElementById('progress-export-btn')) && Boolean(document.getElementById('progress-import-btn')) && document.querySelectorAll('#view-home .track-continue-btn').length === 3",
      '#home renders progress export/import and 3 track continue buttons'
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
        ok: exportVisible && importVisible && trackBtns.length === 3 && visibleTracks === 3,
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
      return {
        status: document.querySelector('#globalSearchModal .search-modal-status').textContent,
        badges: Array.from(document.querySelectorAll('.search-modal-item .search-modal-badge'), (el) => el.textContent),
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
    ];
    for (const sc of searchCases) {
      const found = await searchFor(sc.query);
      assert(found.badges.slice(0, sc.within).includes(sc.badge), `Search "${sc.query}" should list ${sc.badge} in the top ${sc.within}: ${JSON.stringify(found)}`);
    }
    const partial = await searchFor('CPPR zzqx');
    assert(partial.badges.includes('CH 14') && /部分相符/.test(partial.status), `Search should label partial matches: ${JSON.stringify(partial)}`);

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
    // "ddr" also sits inside "Address", which must not win over a block about DDR
    await openChapter('DDR', 'CH 03');
    await waitForCondition(cdp, "window.location.hash.startsWith('#ch03?sec=') && /\\bDDR/i.test(document.activeElement.textContent)", 'search for DDR opens a block about DDR');
    await openChapter('ch 14', 'CH 14');
    await waitForCondition(cdp, "window.location.hash === '#ch14'", 'a chapter number opens the chapter top');

    // Final error-free assertions
    assert(consoleErrors.length === 0, `Console errors detected: ${JSON.stringify(consoleErrors)}`);
    assert(pageErrors.length === 0, `Uncaught page errors detected: ${JSON.stringify(pageErrors)}`);
    assert(httpErrors.length === 0, `HTTP >= 400 responses detected: ${JSON.stringify(httpErrors)}`);
    assert(serverInfo.serverErrors.length === 0, `Static server errors detected: ${JSON.stringify(serverInfo.serverErrors)}`);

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
      stageMarkerRefs: markerAudit.totalRefs,
      calcRovingTabindexOk: true,
      ch01CaseMaskToggleOk: caseToggleCheck.ok,
      ch24CaseMaskToggleOk: ch24CaseToggleCheck.ok,
      searchQueriesOk: searchCases.length + 4,
      calcDeeplinkParamsOk: calcDeeplinkCheck.ok,
      homeProgressAndTracksOk: homeControlsCheck.ok,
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
