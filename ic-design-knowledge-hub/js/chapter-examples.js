/**
 * @fileoverview Calculator inputs for the chapters. Chapter pages need them for their
 * "try in calculator" link without loading the calculators themselves.
 */
(function initChapterExamples(global) {
  'use strict';

  /**
   * Values each chapter's calculator link loads: the numbers of its worked example, or an
   * illustrative set where the chapter has none (the banner then says so).
   * @const {!Object<string, {tab: string, params: !Object<string, number>, illustrative: (boolean|undefined)}>}
   */
  global.IcChapterExamples = {
    ch01: { tab: 'yield', params: { waferMm: 294, dieAreaMm2: 100, d0: 0.25 } },
    ch07: { tab: 'mtbf', params: { fClkGhz: 1.0, fDataMhz: 100, tauPs: 15, twPs: 20, trPs: 750 } },
    ch08: { tab: 'power', params: { alpha: 0.25, capNf: 2.0, vdd: 0.8, freqGhz: 1.5, ileakMa: 150 } },
    ch14: { tab: 'sta', params: { tClk: 1.0, tCq: 0.065, tComb: 0.56, tSetup: 0.04, tHold: 0.015, tSkew: -0.02, tUncert: 0.05 } },
    ch15: { tab: 'rc', params: { rPerMm: 2000, cPerMm: 200, lengthMm: 1.0, segments: 2, tBufPs: 25 } },
    ch16: { tab: 'rc', params: { rPerMm: 800, cPerMm: 250, lengthMm: 3.0, segments: 2 }, illustrative: true },
    ch17: { tab: 'adc', params: { bits: 12, sinad: 68.0, vref: 1.2 }, illustrative: true },
    ch19: { tab: 'adc', params: { bits: 12, sinad: 68.0, vref: 1.2 } },
    ch21: { tab: 'yield', params: { waferMm: 300, dieAreaMm2: 800, d0: 0.15, alpha: 3, chiplets: 4 } },
  };
}(window));
