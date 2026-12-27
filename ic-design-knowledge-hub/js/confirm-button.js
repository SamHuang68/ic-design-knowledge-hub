/**
 * @fileoverview Two-step confirmation for buttons that erase saved progress
 * (read chapters, self-check answers, signoff ticks) in IC Design Knowledge Hub.
 * The first click swaps the label for a question; a second click carries it out.
 */

(function initConfirmButtonModule(global) {
  'use strict';

  const ARMED_MS = 4000;
  const DOUBLE_CLICK_MS = 400;

  /**
   * Binds a two-step confirmation to a button.
   * @param {?HTMLElement} btn Target button.
   * @param {{needsConfirm: function(): boolean, question: function(): string,
   *     onConfirm: function(): void}} opts Whether there is anything to lose, the
   *     localized question, and the action to run.
   */
  function bind(btn, opts) {
    if (!btn) return;
    let idleLabel = '';
    let armedLabel = '';
    let armedAt = 0;
    let timer = 0;

    // A language switch may relabel the button; it then no longer asks the question
    const isArmed = () => armedLabel !== '' && btn.textContent === armedLabel;

    const disarm = () => {
      global.clearTimeout(timer);
      if (isArmed()) btn.textContent = idleLabel;
      const statusEl = document.getElementById('copy-status');
      if (statusEl && armedLabel && statusEl.textContent === armedLabel) statusEl.textContent = '';
      armedLabel = '';
      btn.classList.remove('is-confirming');
    };

    btn.addEventListener('click', () => {
      if (isArmed()) {
        if (Date.now() - armedAt < DOUBLE_CLICK_MS) return;
        disarm();
        opts.onConfirm();
        return;
      }
      disarm();
      if (!opts.needsConfirm()) {
        opts.onConfirm();
        return;
      }
      idleLabel = btn.textContent;
      armedLabel = opts.question();
      armedAt = Date.now();
      btn.textContent = armedLabel;
      btn.classList.add('is-confirming');
      const statusEl = document.getElementById('copy-status');
      if (statusEl) statusEl.textContent = armedLabel;
      timer = global.setTimeout(disarm, ARMED_MS);
    });
    btn.addEventListener('blur', disarm);
  }

  global.IcConfirmButton = { bind: bind };
}(typeof window !== 'undefined' ? window : globalThis));
