/**
 * @fileoverview Curated, standards-based EDA code, constraint, and report
 * snippets for key chapters of the IC Design Knowledge Hub.
 * Uses public textbook and IEEE/industry standard syntax only.
 */

(function(global) {
  'use strict';

  /**
   * @typedef {{
   *   format: string,
   *   title: {zh: string, en: string},
   *   caption: {zh: string, en: string},
   *   code: string
   * }} RawSnippetEntry
   */

  /**
   * @typedef {{
   *   title: string,
   *   format: string,
   *   caption: string,
   *   code: string
   * }} LocalizedSnippet
   */

  /** @const {!Object<string, !RawSnippetEntry>} */
  const SNIPPET_CATALOG = {
    ch06: {
      format: 'SystemVerilog (.sv)',
      title: {
        zh: '可合成兩級管線乘法累加器 (SystemVerilog RTL)',
        en: 'Synthesizable Two-Stage Pipeline MAC (SystemVerilog RTL)',
      },
      caption: {
        zh: '使用 always_ff 與非同步低態重置切分乘法與累加級，縮短關鍵路徑並避免推論出鎖存器。',
        en: 'Splits multiply and accumulate stages with always_ff and active-low async reset to shorten the critical path and avoid inferred latches.',
      },
      code: [
        'module pipe_mac #(parameter int W = 16) (',
        '  input  logic           clk, rst_n, valid_i,',
        '  input  logic [W-1:0]   a_i, b_i,',
        '  output logic [2*W-1:0] acc_o,',
        '  output logic           valid_o',
        ');',
        '  logic [2*W-1:0] prod_s1;',
        '  logic           vld_s1;',
        '  always_ff @(posedge clk or negedge rst_n) begin',
        '    if (!rst_n) {prod_s1, vld_s1, acc_o, valid_o} <= \'0;',
        '    else begin',
        '      prod_s1 <= a_i * b_i;                 // Stage 1: Multiply',
        '      vld_s1  <= valid_i;',
        '      if (vld_s1) acc_o <= acc_o + prod_s1; // Stage 2: Accumulate',
        '      valid_o <= vld_s1;',
        '    end',
        '  end',
        'endmodule',
      ].join('\n'),
    },

    ch07: {
      format: 'SystemVerilog (.sv)',
      title: {
        zh: '雙正反器 CDC 同步器與格雷碼指標轉換 (SystemVerilog)',
        en: 'Two-FF CDC Synchronizer and Gray-Code Pointer Conversion',
      },
      caption: {
        zh: '透過格雷碼確保每次指標遞增僅翻轉單一位元，再經雙級同步器降低跨時脈域亞穩態風險。',
        en: 'Ensures single-bit transitions per pointer increment via Gray coding, followed by a two-stage synchronizer to mitigate metastability across clock domains.',
      },
      code: [
        'module cdc_gray_sync #(parameter int AW = 4) (',
        '  input  logic        dst_clk, dst_rst_n,',
        '  input  logic [AW:0] bin,',
        '  output logic [AW:0] dst_gray_sync',
        ');',
        '  logic [AW:0] gray, sync_ff1, sync_ff2;',
        '',
        '  // Binary-to-Gray conversion (1-bit toggle per increment)',
        '  assign gray = bin ^ (bin >> 1);',
        '',
        '  // Two-FF synchronizer in destination clock domain',
        '  always_ff @(posedge dst_clk or negedge dst_rst_n) begin',
        '    if (!dst_rst_n) {sync_ff1, sync_ff2} <= \'0;',
        '    else            {sync_ff2, sync_ff1} <= {sync_ff1, gray};',
        '  end',
        '  assign dst_gray_sync = sync_ff2;',
        'endmodule',
      ].join('\n'),
    },

    ch08: {
      format: 'IEEE 1801 UPF (.upf)',
      title: {
        zh: 'IEEE 1801 UPF 電源域與低功耗意圖定義',
        en: 'IEEE 1801 UPF Power Domain and Low-Power Intent',
      },
      caption: {
        zh: '定義可斷電核心電源域，並宣告輸出隔離單元、電位轉換器與狀態保留暫存器的控制策略。',
        en: 'Defines a switchable core power domain and specifies isolation cells, level shifters, and state-retention registers with their control strategies.',
      },
      code: [
        '# IEEE 1801 UPF 2.1 Low-Power Intent (Conceptual Example)',
        'create_power_domain PD_TOP  -include_scope',
        'create_power_domain PD_CORE -elements {u_core}',
        '',
        'set_isolation iso_core_out -domain PD_CORE \\',
        '  -applies_to outputs -clamp_value 0 -location parent',
        'set_isolation_control iso_core_out -domain PD_CORE \\',
        '  -isolation_signal pmu_iso_en -isolation_sense high',
        '',
        'set_level_shifter ls_core_out -domain PD_CORE \\',
        '  -applies_to outputs -rule low_to_high -location parent',
        '',
        'set_retention ret_core_state -domain PD_CORE \\',
        '  -retention_power_net VDD_AON -retention_ground_net VSS',
        'set_retention_control ret_core_state -domain PD_CORE \\',
        '  -save_signal {pmu_save high} -restore_signal {pmu_restore high}',
      ].join('\n'),
    },

    ch09: {
      format: 'SystemVerilog Assertions (.sv)',
      title: {
        zh: 'SVA 匯流排交握協定斷言與覆蓋率檢查',
        en: 'SVA Handshake Protocol Assertion and Coverage',
      },
      caption: {
        zh: '以範圍延遲運算子驗證請求後 1 至 4 個時脈週期內必獲授權，並搭配 cover property 確認情境已被覆蓋。',
        en: 'Verifies that every request receives a grant within 1 to 4 clock cycles using ranged delay operators, paired with cover property to confirm coverage.',
      },
      code: [
        '// IEEE 1800 SystemVerilog Assertions (SVA) for Req/Gnt Handshake',
        'property p_req_to_gnt;',
        '  @(posedge clk) disable iff (!rst_n)',
        '  req |-> ##[1:4] gnt;',
        'endproperty',
        '',
        'a_req_to_gnt : assert property (@(posedge clk) disable iff (!rst_n) req |-> ##[1:4] gnt)',
        '  else $error("SVA_FAIL: req not granted within 1..4 cycles");',
        '',
        'c_req_to_gnt : cover property (p_req_to_gnt);',
        '',
        '// Ensure grant is never asserted without a recent active request',
        'a_no_spurious_gnt : assert property (',
        '  @(posedge clk) disable iff (!rst_n) gnt |-> $past(req, 1) || req',
        ');',
      ].join('\n'),
    },

    ch10: {
      format: 'UVM SystemVerilog (.sv)',
      title: {
        zh: 'UVM 交易項目與驅動器 run_phase 骨架',
        en: 'UVM Sequence Item and Driver run_phase Skeleton',
      },
      caption: {
        zh: '展示 IEEE 1800.2 UVM 中以 uvm_sequence_item 封裝受約束隨機交易，並由 driver 透過 seq_item_port 驅動至介面。',
        en: 'Demonstrates IEEE 1800.2 UVM constrained-random transaction modeling with uvm_sequence_item and driver TLM handshaking via seq_item_port.',
      },
      code: [
        'class bus_tx extends uvm_sequence_item;',
        '  rand bit [31:0] addr, wdata;',
        '  rand bit        write_en;',
        '  constraint c_aligned { addr[1:0] == 2\'b00; }',
        '  `uvm_object_utils(bus_tx)',
        'endclass',
        '',
        'class bus_driver extends uvm_driver #(bus_tx);',
        '  virtual bus_if vif;',
        '  task run_phase(uvm_phase phase);',
        '    forever begin',
        '      seq_item_port.get_next_item(req);',
        '      drive_transfer(req);          // Toggle vif pins per protocol',
        '      seq_item_port.item_done();',
        '    end',
        '  endtask',
        'endclass',
      ].join('\n'),
    },

    ch12: {
      format: 'DFT / ATPG Tcl (.tcl)',
      title: {
        zh: 'DFT 掃描鏈插入與 ATPG 向量產生腳本',
        en: 'DFT Scan Chain Insertion and ATPG Generation Script',
      },
      caption: {
        zh: '設定掃描時脈、重置與掃描致能訊號，執行 DRC 與掃描鏈縫合後，進行 Stuck-at 故障模型的自動測試向量產生。',
        en: 'Configures scan clock, reset, and scan-enable signals, runs DRC and scan stitching, and performs Stuck-at fault ATPG pattern generation.',
      },
      code: [
        '# Scan Configuration & Insertion (Standard DFT Flow)',
        'set_dft_signal -view existing_dft -type ScanClock  -port clk -timing {45 55}',
        'set_dft_signal -view existing_dft -type Reset      -port rst_n -active_state 0',
        'set_dft_signal -view spec         -type ScanEnable -port scan_en -active_state 1',
        'set_scan_configuration -chain_count 8 -style multiplexed_flip_flop',
        '',
        'create_test_protocol',
        'dft_drc',
        'insert_dft',
        'write_test_protocol -output top_scan.spf',
        '',
        '# ATPG Stuck-at Fault Generation',
        'set_faults -model stuck',
        'add_faults -all',
        'run_atpg -auto_compression',
        'report_summaries',
      ].join('\n'),
    },

    ch13: {
      format: 'SDC Timing Constraints (.sdc)',
      title: {
        zh: 'SDC 時序約束檔 (時脈、I/O 延遲與非同步時脈群組)',
        en: 'SDC Timing Constraints for Clocks and I/O Delays',
      },
      caption: {
        zh: '定義主時脈與周邊時脈週期、時脈不確定度、輸入輸出介面延遲，並宣告非同步時脈群組以防止跨時脈偽路徑誤報。',
        en: 'Defines primary and peripheral clock periods, clock uncertainty, I/O interface delays, and asynchronous clock groups to prevent false-path checks.',
      },
      code: [
        '# Synopsys Design Constraints (SDC) Example',
        'create_clock -name clk_core -period 2.000 [get_ports clk_core]',
        'create_clock -name clk_peri -period 8.000 [get_ports clk_peri]',
        '',
        'set_clock_uncertainty -setup 0.120 [get_clocks clk_core]',
        'set_clock_uncertainty -hold  0.040 [get_clocks clk_core]',
        'set_clock_transition  0.050        [all_clocks]',
        '',
        'set_input_delay  -clock clk_core -max 0.650 [get_ports {in_data[*]}]',
        'set_input_delay  -clock clk_core -min 0.150 [get_ports {in_data[*]}]',
        'set_output_delay -clock clk_core -max 0.550 [get_ports {out_data[*]}]',
        '',
        'set_clock_groups -asynchronous \\',
        '  -group [get_clocks clk_core] \\',
        '  -group [get_clocks clk_peri]',
      ].join('\n'),
    },

    ch14: {
      format: 'STA Timing Report (.rpt)',
      title: {
        zh: '靜態時序分析 Setup 路徑報告 (report_timing)',
        en: 'Static Timing Analysis Setup Path Report (report_timing)',
      },
      caption: {
        zh: '呈現資料發射與擷取路徑的逐級延遲拆解，包含暫存器 T_cq、組合邏輯 T_comb、時脈不確定度與最終裕度 (slack MET)。',
        en: 'Breaks down launch and capture path delays stage by stage, including flip-flop T_cq, combinational T_comb, clock uncertainty, and final slack (MET).',
      },
      code: [
        'Startpoint: u_src_reg (clk_core) | Endpoint: u_dst_reg (clk_core)',
        'Path Type:  max (Setup, ns)',
        'Point                                     Incr     Path',
        '-----------------------------------------------------------',
        'clock clk_core (rise edge)               0.000    0.000',
        'clock network delay (propagated)         0.320    0.320',
        'u_src_reg/Q (DFFX1)         [T_cq]       0.095    0.415 r',
        'u_alu/u_add/S (ADDFX2)      [T_comb]     0.680    1.095 f',
        'u_mux/Y (MX2X2)             [T_comb]     0.385    1.480 r',
        'data arrival time                                 1.480',
        'clock clk_core (rise edge)               2.000    2.000',
        'clock network delay (propagated)         0.310    2.310',
        'clock uncertainty                       -0.120    2.190',
        'library setup time                      -0.065    2.125',
        'data required time                                2.125',
        '-----------------------------------------------------------',
        'slack (MET)                                       0.645',
      ].join('\n'),
    },

    ch16: {
      format: 'DRC / LVS Signoff Deck (.svrf)',
      title: {
        zh: '實體簽核 DRC 規則檢查與 LVS 網表比對概念範本',
        en: 'Physical Verification DRC Rule and LVS Compare Deck',
      },
      caption: {
        zh: '展示金屬層最小線寬與間距 DRC 規則（數值僅為概念示意，實際依製程節點與 PDK 規則檔而定），以及 LVS 版圖對電路網表比對指令。',
        en: 'Illustrates metal minimum width and spacing DRC rules (illustrative values; actual thresholds depend on target process PDK) and LVS netlist comparison directives.',
      },
      code: [
        '// Conceptual DRC & LVS Signoff Deck (Illustrative PDK Values Only)',
        'LAYER M1 31',
        'LAYER VIA1 32',
        '',
        'DRC_M1_MIN_WIDTH {',
        '  @ "M1 minimum width check (node/PDK dependent)"',
        '  WIDTH M1 < 0.024',
        '}',
        'DRC_M1_MIN_SPACE {',
        '  @ "M1 minimum spacing check (node/PDK dependent)"',
        '  SPACE M1 < 0.028',
        '}',
        '// LVS Layout-vs-Schematic Netlist Compare',
        'LVS COMPARE CASE YES',
        'LVS REDUCE PARALLEL MOS YES',
        'LVS REPORT "top_signoff.lvs.rpt"',
      ].join('\n'),
    },

    ch20: {
      format: 'SPICE Netlist (.sp)',
      title: {
        zh: '差動對放大器與 PVT 角落 SPICE 模擬網表',
        en: 'Differential Pair and PVT Corner SPICE Simulation Deck',
      },
      caption: {
        zh: '使用標準 SPICE 語法載入製程角落模型，建立差動對與尾電流源網表，並執行交流小訊號掃頻與直流增益／單位增益頻寬量測。',
        en: 'Loads process corner models in standard SPICE syntax, builds a differential pair with tail current source, and runs AC sweep with DC gain and UGBW measurements.',
      },
      code: [
        '* Standard SPICE Differential Pair & PVT Corner Deck (Conceptual)',
        '.lib \'generic_pdk.lib\' ss_corner',
        '.temp 125',
        '.param vdd_val=0.85 cload=50f',
        'VDD  vdd  0  DC \'vdd_val\'',
        'IB   tail 0  DC 100u',
        'VINP inp  0  DC 0.45 AC 0.5',
        'VINN inn  0  DC 0.45 AC -0.5',
        'M1   outn inp tail 0 nmos_lv W=4u L=40n',
        'M2   outp inn tail 0 nmos_lv W=4u L=40n',
        'R1   vdd  outn 5k',
        'R2   vdd  outp 5k',
        'CL   outp outn \'cload\'',
        '.ac dec 20 1k 10G',
        '.meas ac dc_gain MAX  vdb(outp,outn)',
        '.meas ac ugbw    WHEN vdb(outp,outn)=0 FALL=1',
        '.end',
      ].join('\n'),
    },
  };

  /**
   * Returns a localized EDA snippet object for the given chapter ID, or null
   * if no snippet is defined for that chapter.
   *
   * @param {string} chapterId Chapter identifier (e.g. 'ch06', 'ch14').
   * @param {string=} lang Optional language code ('en' or 'zh'; defaults to 'zh').
   * @return {?LocalizedSnippet} Localized snippet or null.
   */
  function getSnippet(chapterId, lang) {
    if (typeof chapterId !== 'string') {
      return null;
    }
    const entry = SNIPPET_CATALOG[chapterId];
    if (!entry) {
      return null;
    }
    const locale = lang === 'en' ? 'en' : 'zh';
    return {
      title: entry.title[locale],
      format: entry.format,
      caption: entry.caption[locale],
      code: entry.code,
    };
  }

  global.IcEdaSnippets = {
    getSnippet: getSnippet,
  };
})(typeof window !== 'undefined' ? window : globalThis);
