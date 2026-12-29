/**
 * @fileoverview Reading orders offered on the home page, and what to read before each chapter.
 * A chapter opened from a path carries its key in the address (#ch08?path=digital), so the end
 * of the chapter can lead to the next one on that path.
 */
(function initLearningPaths(global) {
  'use strict';

  /** Engineering roles, shown as cards. */
  const ROLES = [
    {
      key: 'architect',
      tag: 'TRACK 01',
      accent: 'var(--accent-primary)',
      titleZh: 'SoC 系統架構師',
      titleEn: 'SoC Architect',
      descZh: '聚焦 PPA 預算拆解、AMBA 互連、HW/SW 協同與 2.5D/Chiplet 異質整合。',
      descEn: 'Focuses on PPA budgeting, AMBA interconnect, HW/SW co-design, and 2.5D/Chiplet partitioning.',
      chapters: ['ch01', 'ch02', 'ch03', 'ch04', 'ch21'],
    },
    {
      key: 'digital',
      tag: 'TRACK 02',
      accent: 'var(--accent-pass)',
      titleZh: '數位前端與簽核工程師',
      titleEn: 'Digital Front-End & Signoff',
      descZh: '涵蓋可合成 RTL、CDC/UPF、UVM 覆蓋率、邏輯合成、STA 與 Tape-Out 簽核。',
      descEn: 'Covers synthesizable RTL, CDC/UPF, UVM closure, synthesis, STA, and tape-out signoff.',
      chapters: ['ch06', 'ch07', 'ch08', 'ch10', 'ch13', 'ch14', 'ch16'],
    },
    {
      key: 'analog',
      tag: 'TRACK 03',
      accent: 'var(--accent-secondary)',
      titleZh: '類比設計與矽後驗證工程師',
      titleEn: 'Analog & Silicon Bring-Up',
      descZh: '貫穿 Op-Amp/PLL、ADC/SerDes、SRAM/eNVM 佈局匹配、ATE 測試與 Shmoo 除錯。',
      descEn: 'Spans Op-Amp/PLL, ADC/SerDes, SRAM/eNVM layout matching, ATE testing, and Shmoo debug.',
      chapters: ['ch17', 'ch18', 'ch19', 'ch20', 'ch22', 'ch23'],
    },
    {
      key: 'verification',
      tag: 'TRACK 04',
      accent: 'var(--accent-warn)',
      titleZh: '功能驗證工程師',
      titleEn: 'Design Verification',
      descZh: '從 RTL 基礎與 CDC 出發，涵蓋驗證計畫、SVA、UVM 覆蓋率收斂、Formal/LEC 與 FPGA 原型驗證。',
      descEn: 'Starts from RTL basics and CDC, then covers planning, SVA, UVM coverage closure, Formal/LEC, and FPGA prototyping.',
      chapters: ['ch05', 'ch06', 'ch07', 'ch09', 'ch10', 'ch11', 'ch12'],
    },
    {
      key: 'physical',
      tag: 'TRACK 05',
      accent: 'var(--text-secondary)',
      titleZh: 'DFT 與實體設計工程師',
      titleEn: 'DFT & Physical Design',
      descZh: '串起時序基礎、掃描鏈與 ATPG、合成約束、STA、P&R 到 DRC/LVS 與 IR Drop 簽核。',
      descEn: 'Links timing basics, scan and ATPG, synthesis constraints, STA, and P&R to DRC/LVS and IR drop signoff.',
      chapters: ['ch05', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16'],
    },
  ];

  /** Starting points for readers without an IC engineering role, shown as one short row. */
  const STARTS = [
    {
      key: 'newcomer',
      titleZh: '剛接觸 IC 設計',
      titleEn: 'New to IC Design',
      descZh: '挑出 9 章，依序認識一顆晶片從分工、RTL、驗證到簽核與測試。',
      descEn: 'Nine chapters that follow a chip from industry roles and RTL through verification to signoff and test.',
      chapters: ['ch01', 'ch05', 'ch06', 'ch09', 'ch13', 'ch14', 'ch15', 'ch16', 'ch22'],
    },
    {
      key: 'software',
      titleZh: '有軟體背景',
      titleEn: 'Coming from Software',
      descZh: '先記住兩個差別：RTL 不是逐行執行，所有區塊同時動作；投片後的電路錯誤不能靠更新修正。',
      descEn: 'Two differences first: RTL does not run line by line, since every block works at once, and a circuit bug cannot be patched after tape-out.',
      chapters: ['ch04', 'ch05', 'ch06', 'ch09', 'ch10'],
    },
  ];

  /** At most two chapters to read first, each with the topic it is needed for. Always earlier ones. */
  const PREREQS = {
    ch02: [['ch01', '產業分工與晶片流程', 'industry roles and the chip flow']],
    ch03: [['ch02', 'PPA 目標分解', 'PPA budgeting']],
    ch06: [['ch05', 'Setup／Hold 與狀態機', 'setup/hold and state machines']],
    ch07: [['ch05', 'Setup／Hold', 'setup and hold'], ['ch06', 'RTL 寫法', 'RTL coding']],
    ch08: [['ch06', 'RTL 與管線化', 'RTL and pipelining']],
    ch09: [['ch06', 'RTL 寫法', 'RTL coding']],
    ch10: [['ch09', '驗證計畫與 SVA', 'verification planning and SVA']],
    ch11: [['ch06', 'RTL 寫法', 'RTL coding'], ['ch09', 'SVA 斷言', 'SVA assertions']],
    ch12: [['ch05', '正反器與循序電路', 'flip-flops and sequential circuits']],
    ch13: [['ch05', 'Setup／Hold', 'setup and hold'], ['ch06', 'RTL 寫法', 'RTL coding']],
    ch14: [['ch05', 'Setup／Hold', 'setup and hold'], ['ch13', 'SDC 時序約束', 'SDC timing constraints']],
    ch15: [['ch13', '網表與 SDC', 'netlist and SDC'], ['ch14', 'STA 與角點', 'STA and corners']],
    ch16: [['ch14', 'STA 與角點', 'STA and corners'], ['ch15', '佈局與繞線', 'placement and routing']],
    ch18: [['ch17', 'Op-Amp 與小訊號分析', 'op-amps and small-signal analysis']],
    ch19: [['ch17', 'Op-Amp 與小訊號分析', 'op-amps and small-signal analysis'], ['ch18', 'PLL 與基準電壓', 'PLLs and voltage references']],
    ch20: [['ch17', 'MOSFET 物理模型', 'MOSFET models']],
    ch21: [['ch01', '晶圓良率', 'wafer yield']],
    ch22: [['ch12', '掃描鏈與 ATPG', 'scan chains and ATPG']],
    ch23: [['ch14', 'STA 與角點', 'STA and corners'], ['ch22', 'ATE 測試', 'ATE testing']],
  };

  /**
   * @param {?string} key Path key from an address.
   * @param {string} chapterId Chapter being opened.
   * @return {?Object} The path, or null when there is none or the chapter is not on it.
   */
  function find(key, chapterId) {
    return ROLES.concat(STARTS).find((item) => item.key === key && item.chapters.includes(chapterId)) || null;
  }

  global.IcLearningPaths = { ROLES, STARTS, PREREQS, find };
}(window));
