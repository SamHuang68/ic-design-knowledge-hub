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
    ch01: {
      format: 'YAML (.yaml)',
      title: {
        zh: '半導體晶片全生命週期里程碑與晶圓良率目標清單 (YAML)',
        en: 'Semiconductor Chip Lifecycle Milestones & Wafer Yield Target Manifest (YAML)',
      },
      caption: {
        zh: '串聯 Fabless 設計、Foundry 300mm 晶圓代工、OSAT 封測與量產良率里程碑（Spec Freeze → RTL Freeze → Tape-Out → Bring-Up → MP）。',
        en: 'Links Fabless design, Foundry 300mm wafer fabrication, OSAT assembly/test, and ramp milestones (Spec Freeze -> RTL Freeze -> Tape-Out -> Bring-Up -> MP).',
      },
      code: [
        '# Semiconductor Value Chain & Full Chip Lifecycle Manifest (Conceptual)',
        'program:',
        '  codename: phoenix_soc_a0',
        '  model: fabless_foundry_osat',
        '  wafer_diameter_mm: 300',
        '  edge_exclusion_mm: 3.0',
        '  die_size_mm: [6.0, 6.0]',
        '  defect_density_d0_cm2: 0.12',
        '  target_wafer_yield_pct: 95.8',
        'milestones:',
        '  - { gate: spec_freeze,  owner: architecture, deliverable: "arch_spec_v1.pdf" }',
        '  - { gate: rtl_freeze,   owner: digital_fe,   deliverable: "rtl_upf_sdc_tag" }',
        '  - { gate: tape_out,     owner: physical_be,  deliverable: "signoff_gds_oasis" }',
        '  - { gate: silicon_a0,   owner: post_si_ate,  deliverable: "shmoo_qual_report" }',
        '  - { gate: mass_prod,    owner: foundry_osat, deliverable: "kgd_ft_yield_ramp" }',
      ].join('\n'),
    },

    ch02: {
      format: 'YAML (.yaml)',
      title: {
        zh: '產品定義、PPA 目標預算與子系統面積／功耗拆解規格 (YAML)',
        en: 'Product Definition, PPA Target Budget & Subsystem Allocation Spec (YAML)',
      },
      caption: {
        zh: '於架構探索階段定義目標製程節點、工作頻率、功耗封套、晶片面積與熱設計上限，並將面積與功耗預算拆解至各子系統。',
        en: 'Defines target process node, operating frequency, power envelope, die area, and thermal ceiling during architecture exploration, with per-subsystem budgets.',
      },
      code: [
        '# SoC Product Definition & PPA Target Budget (Conceptual Spec)',
        'project:',
        '  name: edge_ai_soc_v1',
        '  process_node: "5nm_class_finfet"',
        '  package: "fcbga_15x15mm"',
        'ppa_targets:',
        '  core_freq_ghz: 2.40',
        '  vdd_nom_v: 0.75',
        '  tdp_budget_w: 8.5',
        '  leakage_max_mw: 180',
        '  die_area_max_mm2: 36.0',
        '  tj_max_c: 105',
        'subsystems:',
        '  - { name: cpu_cluster, cores: 4, area_pct: 28, power_pct: 32 }',
        '  - { name: npu_array,   macs: 4096, area_pct: 38, power_pct: 42 }',
        '  - { name: sram_l2_mb,  size: 8,    area_pct: 22, power_pct: 14 }',
      ].join('\n'),
    },

    ch03: {
      format: 'IEEE 1685 IP-XACT (.xml)',
      title: {
        zh: 'IEEE 1685 IP-XACT SoC 記憶體映射與暫存器描述檔 (.xml)',
        en: 'IEEE 1685 IP-XACT SoC Register & Memory Map Descriptor (.xml)',
      },
      caption: {
        zh: '以標準 IP-XACT XML 宣告周邊位址區塊的基底位址、區間大小、匯流排寬度與暫存器偏移量，供軟硬體自動化產生標頭檔與驗證模型。',
        en: 'Declares peripheral baseAddress, range, bus width, and register offset in IEEE 1685 IP-XACT XML for automated header and verification model generation.',
      },
      code: [
        '<!-- IEEE 1685 IP-XACT SoC Memory Map & Register Descriptor -->',
        '<ipxact:memoryMap>',
        '  <ipxact:name>soc_peri_map</ipxact:name>',
        '  <ipxact:addressBlock>',
        '    <ipxact:name>uart0_regs</ipxact:name>',
        '    <ipxact:baseAddress>\'h40010000</ipxact:baseAddress>',
        '    <ipxact:range>\'h1000</ipxact:range>',
        '    <ipxact:width>32</ipxact:width>',
        '    <ipxact:register>',
        '      <ipxact:name>CTRL</ipxact:name>',
        '      <ipxact:addressOffset>\'h0</ipxact:addressOffset>',
        '      <ipxact:size>32</ipxact:size>',
        '      <ipxact:access>read-write</ipxact:access>',
        '    </ipxact:register>',
        '  </ipxact:addressBlock>',
        '</ipxact:memoryMap>',
      ].join('\n'),
    },

    ch04: {
      format: 'SystemC TLM-2.0 (.cpp)',
      title: {
        zh: 'SystemC TLM-2.0 阻塞傳輸 (b_transport) 軟硬體協同模擬交易',
        en: 'SystemC TLM-2.0 Blocking Transport (b_transport) HW/SW Co-Sim Transaction',
      },
      caption: {
        zh: '展示 IEEE 1666 SystemC TLM-2.0 目標端以 b_transport 處理通用交易封包、檢查位址邊界並回傳標註的時序延遲。',
        en: 'Demonstrates an IEEE 1666 SystemC TLM-2.0 target handling a generic payload in b_transport with bounds checking and annotated timing delay.',
      },
      code: [
        '// IEEE 1666 SystemC TLM-2.0 Blocking Transport (HW/SW Co-Sim)',
        '#include <systemc>',
        '#include <tlm.h>',
        '',
        'void dma_target::b_transport(tlm::tlm_generic_payload& trans,',
        '                             sc_core::sc_time& delay) {',
        '  uint64_t addr = trans.get_address();',
        '  uint8_t* ptr  = trans.get_data_ptr();',
        '  unsigned len  = trans.get_data_length();',
        '  if (addr + len > MEM_SIZE) {',
        '    trans.set_response_status(tlm::TLM_ADDRESS_ERROR_RESPONSE);',
        '    return;',
        '  }',
        '  if (trans.is_write()) std::memcpy(&mem_[addr], ptr, len);',
        '  else                  std::memcpy(ptr, &mem_[addr], len);',
        '  delay += sc_core::sc_time(10, sc_core::SC_NS);',
        '  trans.set_response_status(tlm::TLM_OK_RESPONSE);',
        '}',
      ].join('\n'),
    },

    ch05: {
      format: 'SystemVerilog FSM (.sv)',
      title: {
        zh: '可合成兩段式 SystemVerilog 有限狀態機 (Moore FSM, always_ff + always_comb)',
        en: 'Synthesizable Two-Always SystemVerilog Moore FSM (always_ff + always_comb)',
      },
      caption: {
        zh: '採用強型別 enum 狀態編碼、獨立 always_ff 狀態暫存器與 always_comb 預設賦值，確保零無意鎖存器（Latch-Free）且易於靜態時序與形式驗證收斂。',
        en: 'Uses strongly typed enum state encoding, separate always_ff state register, and always_comb default assignments to guarantee latch-free synthesis and clean STA/formal closure.',
      },
      code: [
        'module req_ack_fsm (',
        '  input  logic clk, rst_n, req, done,',
        '  output logic busy, ack',
        ');',
        '  typedef enum logic [1:0] { S_IDLE, S_RUN, S_DONE } state_e;',
        '  state_e state_q, state_d;',
        '',
        '  always_ff @(posedge clk or negedge rst_n) begin',
        '    if (!rst_n) state_q <= S_IDLE;',
        '    else        state_q <= state_d;',
        '  end',
        '',
        '  always_comb begin',
        '    state_d = state_q;  busy = 1\'b0;  ack = 1\'b0;',
        '    unique case (state_q)',
        '      S_IDLE: if (req)  state_d = S_RUN;',
        '      S_RUN:  begin busy = 1\'b1; if (done) state_d = S_DONE; end',
        '      S_DONE: begin ack  = 1\'b1; state_d = S_IDLE; end',
        '      default: state_d = S_IDLE;',
        '    endcase',
        '  end',
        'endmodule',
      ].join('\n'),
    },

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
        '// Summing N products needs ceil(log2(N)) guard bits; GUARD = 8 covers 256',
        'module pipe_mac #(parameter int W = 16, parameter int GUARD = 8) (',
        '  input  logic                 clk, rst_n, valid_i, clear_i,',
        '  input  logic [W-1:0]         a_i, b_i,',
        '  output logic [2*W+GUARD-1:0] acc_o,',
        '  output logic                 valid_o',
        ');',
        '  logic [2*W-1:0] prod_s1;',
        '  logic           vld_s1, clr_s1;',
        '  always_ff @(posedge clk or negedge rst_n) begin',
        '    if (!rst_n) {prod_s1, vld_s1, clr_s1, acc_o, valid_o} <= \'0;',
        '    else begin',
        '      prod_s1 <= a_i * b_i;                 // Stage 1: Multiply',
        '      vld_s1  <= valid_i;',
        '      clr_s1  <= clear_i;                   // Clear travels with its data',
        '      if (clr_s1)      acc_o <= vld_s1 ? prod_s1 : \'0; // Start a new sum',
        '      else if (vld_s1) acc_o <= acc_o + prod_s1; // Stage 2: Accumulate',
        '      valid_o <= vld_s1;',
        '    end',
        '  end',
        'endmodule',
      ].join('\n'),
    },

    ch07: {
      format: 'SystemVerilog (.sv)',
      title: {
        zh: '源域暫存格雷碼與雙正反器 CDC 同步器 (SystemVerilog)',
        en: 'Source-Registered Gray Pointer and Two-FF CDC Synchronizer',
      },
      caption: {
        zh: '先於來源時脈域將二進位指標轉為格雷碼並暫存以消除組合邏輯毛刺，再經目的時脈域雙級同步器降低亞穩態風險。',
        en: 'Registers the Gray-coded pointer in the source clock domain first to eliminate combinational glitches, then passes it through a destination two-FF synchronizer to mitigate metastability.',
      },
      code: [
        'module cdc_gray_sync #(parameter int AW = 4) (',
        '  input  logic        src_clk, src_rst_n,',
        '  input  logic        dst_clk, dst_rst_n,',
        '  input  logic [AW:0] bin,',
        '  output logic [AW:0] dst_gray_sync',
        ');',
        '  logic [AW:0] src_gray_q, sync_ff1, sync_ff2;',
        '',
        '  // Register Gray-coded pointer in source domain (glitch-free CDC launch)',
        '  always_ff @(posedge src_clk or negedge src_rst_n) begin',
        '    if (!src_rst_n) src_gray_q <= \'0;',
        '    else            src_gray_q <= bin ^ (bin >> 1);',
        '  end',
        '',
        '  // Two-FF synchronizer in destination clock domain',
        '  always_ff @(posedge dst_clk or negedge dst_rst_n) begin',
        '    if (!dst_rst_n) {sync_ff1, sync_ff2} <= \'0;',
        '    else            {sync_ff2, sync_ff1} <= {sync_ff1, src_gray_q};',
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
        zh: '定義可斷電核心電源域，並宣告輸出隔離單元、電位轉換器與狀態保留暫存器的控制策略。範例使用 UPF 2.1 語法；現行標準是 IEEE 1801-2024（UPF 4.0），實作前請確認工具支援的版本。',
        en: 'Defines a switchable core power domain and specifies isolation cells, level shifters, and state-retention registers with their control strategies. The example uses UPF 2.1 syntax; the current standard is IEEE 1801-2024 (UPF 4.0), so check which version your tools support.',
      },
      code: [
        '# IEEE 1801 UPF 2.1 Low-Power Intent (Conceptual Example)',
        'create_supply_set ss_aon',
        'create_supply_set ss_core',
        '# Retention latches need a supply compatible with the main latch: 0.75 V, never switched off',
        'create_supply_set ss_core_ret',
        '',
        'create_power_domain PD_TOP  -include_scope -supply {primary ss_aon}',
        'create_power_domain PD_CORE -elements {u_core} -supply {primary ss_core}',
        '',
        'set_isolation iso_core_out -domain PD_CORE \\',
        '  -applies_to outputs -clamp_value 0 -location parent \\',
        '  -isolation_supply_set ss_aon \\',
        '  -isolation_signal pmu_iso_en -isolation_sense high',
        '',
        'set_level_shifter ls_core_out -domain PD_CORE \\',
        '  -applies_to outputs -rule low_to_high -location parent',
        '',
        'set_retention ret_core_state -domain PD_CORE \\',
        '  -retention_supply_set ss_core_ret \\',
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
        'a_req_to_gnt : assert property (p_req_to_gnt)',
        '  else $error("SVA_FAIL: req not granted within 1..4 cycles");',
        '',
        '// Cover the sequence itself so idle (vacuous) cycles are not mistaken for coverage',
        'c_req_to_gnt : cover property (',
        '  @(posedge clk) disable iff (!rst_n) req ##[1:4] gnt',
        ');',
        '',
        '// Ensure grant is never asserted without a recent active request (matching ##[1:4])',
        'a_no_spurious_gnt : assert property (',
        '  @(posedge clk) disable iff (!rst_n) gnt |-> ($past(req, 1) || $past(req, 2) || $past(req, 3) || $past(req, 4))',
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
        zh: '展示 IEEE 1800.2 UVM 中以 uvm_sequence_item 封裝受約束隨機交易，並由 driver 從 uvm_config_db 取得虛擬介面，再透過 seq_item_port 驅動至介面。',
        en: 'Demonstrates IEEE 1800.2 UVM constrained-random transaction modeling with uvm_sequence_item and a driver that gets its virtual interface from uvm_config_db and handshakes via seq_item_port.',
      },
      code: [
        'class bus_tx extends uvm_sequence_item;',
        '  rand bit [31:0] addr, wdata;',
        '  rand bit        write_en;',
        '  constraint c_aligned { addr[1:0] == 2\'b00; }',
        '  `uvm_object_utils(bus_tx)',
        '  function new(string name = "bus_tx");',
        '    super.new(name);',
        '  endfunction',
        'endclass',
        '',
        'class bus_driver extends uvm_driver #(bus_tx);',
        '  `uvm_component_utils(bus_driver)',
        '  virtual bus_if vif;',
        '  function new(string name, uvm_component parent);',
        '    super.new(name, parent);',
        '  endfunction',
        '  // Top module, before run_test(): uvm_config_db#(virtual bus_if)::set(null, "*", "vif", bus_vif);',
        '  function void build_phase(uvm_phase phase);',
        '    super.build_phase(phase);',
        '    if (!uvm_config_db#(virtual bus_if)::get(this, "", "vif", vif))',
        '      `uvm_fatal("NOVIF", "bus_if not set in uvm_config_db")',
        '  endfunction',
        '  task run_phase(uvm_phase phase);',
        '    forever begin',
        '      seq_item_port.get_next_item(req);',
        '      drive_transfer(req);          // Write this task: toggle vif pins per protocol',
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
        '# Tool 1: Scan Insertion (Synopsys DFT Compiler / TestMAX DFT)',
        'set_dft_signal -view existing_dft -type ScanClock  -port clk -timing {45 55}',
        'set_dft_signal -view existing_dft -type Reset      -port rst_n -active_state 0',
        'set_dft_signal -view spec         -type ScanEnable -port scan_en -active_state 1',
        'set_scan_configuration -chain_count 8 -style multiplexed_flip_flop',
        '',
        'create_test_protocol',
        'dft_drc',
        'insert_dft',
        'write -format verilog -hierarchy -output top_scan.v',
        'write_test_protocol -output top_scan.spf',
        '',
        '# Tool 2: Stuck-at ATPG (Synopsys TetraMAX / TestMAX ATPG)',
        'read_netlist stdcell.v -library',
        'read_netlist top_scan.v',
        'run_build_model top',
        'run_drc top_scan.spf',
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
        en: 'SDC Timing Constraints (Clocks, I/O Delays & Asynchronous Clock Groups)',
      },
      caption: {
        zh: '定義主時脈與周邊時脈週期、時脈不確定度、輸入輸出介面延遲，並宣告非同步時脈群組以防止跨時脈偽路徑誤報。',
        en: 'Defines primary and peripheral clock periods, clock uncertainty, I/O interface delays, and asynchronous clock groups so that false paths between the two clocks are not reported as violations.',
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
        '# -min = min board delay - hold time of the external device, so often negative',
        'set_output_delay -clock clk_core -min -0.100 [get_ports {out_data[*]}]',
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
        '  INTERNAL M1 < 0.024',
        '}',
        'DRC_M1_MIN_SPACE {',
        '  @ "M1 minimum spacing check (node/PDK dependent)"',
        '  EXTERNAL M1 < 0.028',
        '}',
        '// LVS Layout-vs-Schematic Netlist Compare',
        'LVS COMPARE CASE YES',
        'LVS REDUCE PARALLEL MOS YES',
        'LVS REPORT "top_signoff.lvs.rpt"',
      ].join('\n'),
    },

    ch17: {
      format: 'SPICE Netlist (.sp)',
      title: {
        zh: '差動對放大器 SPICE 模擬網表（單一 PVT 角點）',
        en: 'Differential Pair SPICE Simulation Deck (One PVT Corner)',
      },
      caption: {
        zh: '使用標準 SPICE 語法載入製程角模型，建立差動對與尾電流源網表，並執行交流小訊號掃頻與直流增益／單位增益頻寬量測。此檔只跑 SS／125°C／0.85 V 一個角點，其餘角點要換製程角、溫度與電壓另外執行。',
        en: 'Loads process corner models in standard SPICE syntax, builds a differential pair with tail current source, and runs AC sweep with DC gain and UGBW measurements. This deck covers one corner only (SS / 125°C / 0.85 V); run the others separately with their own process corner, temperature, and voltage.',
      },
      code: [
        '* Standard SPICE Differential Pair Deck, One PVT Corner (Conceptual)',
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

    ch18: {
      format: 'SPICE Netlist (.sp)',
      title: {
        zh: 'CMOS 運算放大器 (Kuijk) 能隙參考電壓源溫漂掃描網表 (.sp)',
        en: 'CMOS Op-Amp (Kuijk) Bandgap Reference Temperature Sweep SPICE Deck (.sp)',
      },
      caption: {
        zh: '以運算放大器強制 Vx = Vy，結合 CTAT (V_EB) 與 PTAT (Delta-V_EB) 分支建構 Kuijk 能隙參考源，執行 -40C 至 125C 溫度掃描量測 ppm/C 溫漂。',
        en: 'Uses an op-amp to force Vx = Vy and sums CTAT (V_EB) and PTAT (Delta-V_EB) branches in a Kuijk CMOS bandgap reference, sweeping -40C to 125C to measure ppm/C drift.',
      },
      code: [
        '* CMOS Op-Amp (Kuijk) Bandgap Reference Temperature Sweep (SPICE)',
        '.lib \'generic_pdk.lib\' tt_corner',
        '.param vdd_val=1.8 r1=10k r2=105k',
        'VDD   vdd   0   DC \'vdd_val\'',
        '* Op-Amp forces Vx = Vy; diode-connected substrate PNP (C B E order)',
        'XAMP  vx    vy  vbg vdd 0 ideal_opamp',
        'R_A   vbg   vx  \'r2\'',
        'R_B   vbg   vy  \'r2\'',
        'R_PT  vy    ve2 \'r1\'',
        'Q1    0     0   vx  pnp_1x  M=1',
        'Q2    0     0   ve2 pnp_1x  M=8',
        '* Sweep temperature from -40C to 125C in 1C steps',
        '.dc temp -40 125 1',
        '.meas dc vbg_nom FIND v(vbg) AT=27',
        '.meas dc vbg_pp  PP   v(vbg) FROM=-40 TO=125',
        '.meas dc tc_ppm  PARAM=\'1e6 * vbg_pp / (vbg_nom * 165)\'',
        '.end',
      ].join('\n'),
    },

    ch19: {
      format: 'Verilog-AMS (.vams)',
      title: {
        zh: '高速 SerDes / PLL 壓控振盪器行為時脈與暫態抖動模型 (.vams)',
        en: 'High-Speed SerDes / PLL Behavioral VCO & Transient Jitter Model (.vams)',
      },
      caption: {
        zh: '以 Accellera Verilog-AMS 透過 @(cross(...)) 逐週期取樣 $rdist_normal 週期抖動並搭配 $bound_step 控制暫態步長，精確模擬鎖相迴路與高速串列收發器之時域隨機抖動。',
        en: 'Models random period jitter, sampled once per cycle, in Accellera Verilog-AMS using @(cross(...)), $rdist_normal, and $bound_step for mixed-signal PLL and high-speed SerDes time-domain simulation.',
      },
      code: [
        '// Accellera Verilog-AMS Behavioral VCO with Transient Period Jitter',
        '`include "constants.vams"',
        '`include "disciplines.vams"',
        '',
        'module pll_vco_behav #(parameter real F0 = 10.0e9, KVCO = 1.2e9,',
        '                       parameter real JITTER_RMS = 0.35e-12,',
        '                       parameter integer SEED = 17) (',
        '  input  electrical vctrl,',
        '  output electrical clk_out',
        ');',
        '  integer seed;',
        '  real freq, phase, period_nom, jitter_dt, freq_eff;',
        '  analog begin',
        '    @(initial_step) begin',
        '      seed = SEED;  jitter_dt = 0.0;',
        '    end',
        '    freq       = F0 + KVCO * V(vctrl);',
        '    period_nom = 1.0 / max(freq, 1.0e6);',
        '    @(cross(phase, +1))',
        '      jitter_dt = $rdist_normal(seed, 0.0, JITTER_RMS);',
        '    freq_eff = 1.0 / max(period_nom + jitter_dt, 0.5 * period_nom);',
        '    $bound_step(0.05 * period_nom);',
        '    phase = idtmod(freq_eff, 0.0, 1.0, -0.5);',
        '    V(clk_out) <+ 0.4 * sin(2.0 * `M_PI * phase);',
        '  end',
        'endmodule',
      ].join('\n'),
    },

    ch20: {
      format: 'SPICE Netlist (.sp)',
      title: {
        zh: '6T SRAM 位元單元讀取靜態雜訊邊限 (Read SNM) 蝴蝶曲線網表 (.sp)',
        en: '6T SRAM Bitcell Read Static Noise Margin (SNM) Butterfly SPICE Deck',
      },
      caption: {
        zh: '斷開 6T SRAM 雙反相器閉迴路並以獨立 VSWEEP 掃描兩側傳輸曲線（VTC），設定讀取偏壓後疊繪蝴蝶曲線以萃取讀取 SNM。',
        en: 'Breaks the 6T SRAM cross-coupled loop and sweeps both half-cell VTCs with an explicit VSWEEP source under read bias to plot the butterfly curve and extract Read SNM.',
      },
      code: [
        '* 6T SRAM Bitcell Read SNM Butterfly Curve Deck (Open-Loop VTC Sweep)',
        '.lib \'generic_pdk.lib\' tt_corner',
        '.temp 25',
        '.param vdd=0.80',
        'VDD    vdd  0  DC \'vdd\'',
        'VWL    wl   0  DC \'vdd\'',
        'VBL    bl   0  DC \'vdd\'',
        'VBLB   blb  0  DC \'vdd\'',
        'VSWEEP vin  0  DC 0',
        '* Half-cell 1 (swept input vin -> output q) + pass-gate access transistor',
        'MP1    q    vin vdd vdd pmos_sram W=60n L=20n',
        'MN1    q    vin 0   0   nmos_sram W=90n L=20n',
        'MPG1   bl   wl  q   0   nmos_sram W=65n L=20n',
        '* Half-cell 2 (swept input vin -> output qb) + pass-gate access transistor',
        'MP2    qb   vin vdd vdd pmos_sram W=60n L=20n',
        'MN2    qb   vin 0   0   nmos_sram W=90n L=20n',
        'MPG2   blb  wl  qb  0   nmos_sram W=65n L=20n',
        '* DC sweep of VSWEEP to trace both VTC halves for butterfly SNM extraction',
        '.dc VSWEEP 0 0.80 0.005',
        '.probe dc v(q) v(qb)',
        '.end',
      ].join('\n'),
    },

    ch11: {
      format: 'Formal LEC Script (.tcl)',
      title: {
        zh: 'RTL-to-Gate 邏輯等價驗證 (LEC) 黃金與實作比對流程',
        en: 'RTL-to-Gate Logic Equivalence Checking (LEC) Golden vs Revised Flow',
      },
      caption: {
        zh: '載入標準元件庫、RTL 黃金設計與合成後閘級網表，套用掃描測試約束並執行 Compare Point 映射與非等價點檢查。',
        en: 'Loads cell libraries, Golden RTL, and Revised gate netlist, constrains test/scan pins, maps compare points, and proves functional equivalence.',
      },
      code: [
        '# Formal Logic Equivalence Checking (Conceptual, Cadence Conformal Tcl Style)',
        'read_library -both -liberty generic_stdcell.lib',
        'read_design -golden  -sv      rtl/alu_top.sv',
        'read_design -revised -verilog netlist/alu_top_synth.v',
        'set_root_module alu_top -both',
        '',
        '# Constrain DFT scan mode off during functional equivalence proof',
        'add_pin_constraints 0 scan_en -revised',
        'add_ignored_outputs scan_out  -revised',
        '',
        'set_system_mode lec',
        'map_key_points',
        'add_compared_points -all',
        'compare',
        'report_verification            ;# Target: 0 Non-Equivalent, 0 Abort',
      ].join('\n'),
    },

    ch15: {
      format: 'P&R Flow Script (.tcl)',
      title: {
        zh: '數位後端 P&R 佈局規劃、時脈樹合成與繞線核心指令',
        en: 'Digital Back-End P&R Floorplan, CTS, and Detailed Routing Flow',
      },
      caption: {
        zh: '串接核心利用率與電源網格規劃、時脈樹緩衝器建立、全域／細部繞線與 post-route 時序優化，最後輸出 DEF 與 GDSII。',
        en: 'Chains floorplan utilization, power mesh, clock tree synthesis, routing, and post-route optimization before streaming out DEF and GDSII.',
      },
      code: [
        '# Digital P&R Core Flow (Conceptual, Synopsys ICC II / Fusion Compiler Style)',
        '# Cadence Innovus uses other commands: place_opt_design, ccopt_design, routeDesign',
        'initialize_floorplan -core_utilization 0.68 -core_offset {20 20 20 20}',
        'create_pg_mesh_pattern pg_mesh -layers {',
        '  {{horizontal_layer: M7} {width: 1.0} {spacing: interleaving} {pitch: 12.0}}',
        '  {{vertical_layer: M8}   {width: 1.0} {spacing: interleaving} {pitch: 12.0}}',
        '}',
        'set_pg_strategy pg_core -core -pattern {{name: pg_mesh} {nets: {VDD VSS}}}',
        'compile_pg -strategies pg_core',
        '',
        'place_opt                           ;# Timing- & congestion-driven placement',
        'set_clock_tree_options -clocks [all_clocks] -target_skew 0.025  ;# ns (25 ps)',
        'clock_opt                           ;# CTS and post-CTS optimization',
        'route_auto -max_detail_route_iterations 20',
        'route_opt                           ;# Post-route setup/hold & SI closure',
        '',
        'write_def out/soc_core.def',
        'write_gds -merge_files {stdcell.gds} out/soc_core.gds',
      ].join('\n'),
    },

    ch21: {
      format: 'IEEE 1838 / 3D-IC (.tcl)',
      title: {
        zh: '2.5D/3D-IC CoWoS 晶片堆疊熱簽核與 Die-to-Die 測試約束',
        en: '2.5D/3D-IC CoWoS Die-Stack Thermal & Die-to-Die Test Constraints',
      },
      caption: {
        zh: '針對 2.5D/3D-IC 封裝，定義晶粒間微凸塊 (uBump) 測試存取包裝 (IEEE 1838)、各晶粒功耗密度圖與熱簽核目標。',
        en: 'Defines die-to-die micro-bump test access wrappers (IEEE 1838), per-die power density maps, and thermal signoff targets for 2.5D/3D-IC packages.',
      },
      code: [
        '# 2.5D/3D-IC CoWoS & IEEE 1838 Conceptual Signoff Setup',
        'define_die_stack -interposer si_interposer_65nm {',
        '  {die_soc  -power_map soc_tile.pmap  -tj_max 105C}',
        '  {die_hbm0 -power_map hbm3e_0.pmap   -tj_max  95C}',
        '}',
        '',
        '# IEEE 1838 Flexible Parallel Port (FPP); serial access uses the PTAP/STAP instead',
        'set_3d_test_wrapper -die die_soc -protocol ieee1838_fpp -lanes 64',
        'check_d2d_timing    -interface hbm3e_phy -lane_skew_max 15ps',
        'run_thermal_signoff -ambient 45C -report out/3dic_hotspot.rpt',
      ].join('\n'),
    },

    ch22: {
      format: 'IEEE 1450 STIL (.stil)',
      title: {
        zh: 'IEEE 1450 STIL ATE 掃描測試向量與 Shmoo 時序規格 (.stil)',
        en: 'IEEE 1450 STIL ATE Scan Vector & Shmoo Sweep Specification (.stil)',
      },
      caption: {
        zh: '以 IEEE 1450 STIL 標準語法定義自動測試機台腳位方向、週期與波形表 (WaveformTable)，提供晶圓針測與 Shmoo 掃描向量基底。',
        en: 'Defines ATE signal directions, period, WaveformTable timing edges, and scan burst vectors in IEEE 1450 STIL for wafer sort and Shmoo sweeps.',
      },
      code: [
        '// IEEE 1450 STIL ATE Scan Pattern & Timing Specification',
        'STIL 1.0;',
        'Signals {',
        '  "clk" In; "rst_n" In; "scan_en" In;',
        '  "scan_in" In; "scan_out" Out;',
        '}',
        '// A Shmoo sweep changes per; every edge below scales with it',
        'Spec "shmoo_spec" {',
        '  Category "nominal" { per = \'40ns\'; }',
        '}',
        'Timing "shmoo_tset" {',
        '  WaveformTable "wft_scan" {',
        '    Period \'per\';',
        '    Waveforms {',
        '      "clk"      { P { \'0ns\' D; \'per*0.375\' U; \'per*0.625\' D; } }',
        '      "rst_n"    { 01 { \'0ns\' D/U; } }',
        '      "scan_en"  { 01 { \'0ns\' D/U; } }',
        '      "scan_in"  { 01 { \'0ns\' D/U; } }',
        '      "scan_out" { LH { \'per*0.8\' L/H; } }',
        '    }',
        '  }',
        '}',
        'PatternBurst "scan_set" { PatList { "scan_burst"; } }',
        'PatternExec "shmoo_run" {',
        '  Category "nominal";',
        '  Timing "shmoo_tset";',
        '  PatternBurst "scan_set";',
        '}',
        'Pattern "scan_burst" {',
        '  W "wft_scan";',
        '  // One shift cycle: reset released, scan enabled',
        '  V { "rst_n"=1; "scan_en"=1; "clk"=P; "scan_in"=1; "scan_out"=H; }',
        '}',
      ].join('\n'),
    },

    ch23: {
      format: 'Post-Si Bring-Up (.py)',
      title: {
        zh: '矽後驗證 Shmoo Plot (V_DD vs. 頻率) 自動化掃描腳本 (.py)',
        en: 'Post-Silicon Bring-Up Shmoo Plot (VDD vs. Frequency) Sweep Script (.py)',
      },
      caption: {
        zh: '於實驗室驗證平台循序掃描核心電壓與操作頻率，每個操作點都先重置並等電壓穩定再測，記錄通過／失敗矩陣以定位 Setup 牆、Hold 失效或動態 IR Drop 凹洞。',
        en: 'Sweeps core supply voltage and PLL clock frequency on a lab bring-up bench, resetting the chip and letting the supply settle at every point, to log a pass/fail Shmoo matrix for diagnosing Setup walls, Hold failures, and IR-drop holes.',
      },
      code: [
        '# Post-Silicon Bring-Up 2D Shmoo Sweep (Conceptual Lab Script)',
        'vdd_grid_mv = [700, 725, 750, 775, 800, 825, 850, 900, 950]',
        'freq_grid_mhz = [1200, 1400, 1600, 1800, 2000, 2200]',
        '',
        'def run_shmoo(psu, pll, dut, jtag_bist):',
        '    for vdd in reversed(vdd_grid_mv):       # High VDD on top, as in the figure',
        '        row = []',
        '        for freq in freq_grid_mhz:',
        '            dut.assert_reset()              # A crash here must not fail the next point',
        '            psu.set_voltage("VDD_CORE", vdd / 1000.0)',
        '            psu.wait_settled("VDD_CORE")',
        '            pll.lock_frequency("CLK_CORE", freq)',
        '            dut.release_reset_and_init()',
        '            passed = jtag_bist.run_pattern("mbist_and_atpg_burst")',
        '            row.append("P" if passed else ".")',
        '        print(f"{vdd:4d}mV | " + " ".join(row))',
      ].join('\n'),
    },

    ch24: {
      format: 'AI-EDA Tcl Hook (.tcl)',
      title: {
        zh: 'AI 輔助設計空間探索 (AI-EDA) 多目標 PPA 最佳化腳本 (.tcl)',
        en: 'AI-Assisted Design Space Exploration (AI-EDA) Multi-Objective PPA Hook (.tcl)',
      },
      caption: {
        zh: '定義 AI-EDA 探索引擎的目標權重（WNS/TNS、總功耗、標準元件面積）與可調超參數空間，自動化迭代合成與 P&R 收斂。',
        en: 'Configures AI-EDA exploration objectives (WNS/TNS, total power, standard-cell area) and tunable synthesis/P&R knob ranges for closed-loop PPA optimization.',
      },
      code: [
        '# AI-EDA Multi-Objective PPA Exploration Config (Conceptual Flow)',
        'set_exploration_space -name soc_npu_dse {',
        '  -knob floorplan.utilization   -range {0.62 0.74}',
        '  -knob cts.target_skew_ps      -range {15 35}',
        '  -knob opt.vt_mix_policy       -choices {balanced low_leakage high_perf}',
        '}',
        '',
        'set_ppa_objective -weights {wns 0.40 tns 0.25 total_power 0.25 area 0.10}',
        'set_guardrail     -max_drc_count 0 -max_ir_drop_pct 4.5',
        'run_ai_dse        -episodes 32 -parallel_workers 8 -export out/pareto.csv',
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

  /**
   * Returns all registered EDA snippets in chapter order for search indexing.
   * @param {string=} lang Optional language code ('en' or 'zh').
   * @return {!Array<!Object>} Array of snippet metadata objects.
   */
  function listSnippets(lang) {
    const locale = lang === 'en' ? 'en' : 'zh';
    return Object.keys(SNIPPET_CATALOG)
      .sort()
      .map((chapterId) => {
        const entry = SNIPPET_CATALOG[chapterId];
        return {
          chapterId: chapterId,
          format: entry.format,
          titleZh: entry.title.zh,
          titleEn: entry.title.en,
          captionZh: entry.caption.zh,
          captionEn: entry.caption.en,
          title: entry.title[locale],
          caption: entry.caption[locale],
        };
      });
  }

  /**
   * Escapes HTML special characters for safe innerHTML rendering.
   *
   * @param {string} text Raw text segment.
   * @return {string} HTML-escaped string.
   */
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Single-pass tokenizer regex for highlighting comments, strings, keywords,
   * and numeric literals across EDA/HDL/config languages without external libs.
   *
   * @const {!RegExp}
   */
  const TOKEN_REGEX = new RegExp(
    [
      '(?<comment>\\/\\*[\\s\\S]*?\\*\\/|\\/\\*[\\s\\S]*$|\\/\\/.*$|<!--.*?-->|(?<!#)#(?:\\s.*|$))',
      '(?<string>"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])+\')',
      '(?<keyword>(?:^|(?<=\\s))\\.(?:lib|temp|param|ac|dc|tran|meas|model|subckt|ends|end)\\b|\\b(?:module|endmodule|interface|endinterface|modport|parameter|input|output|inout|logic|bit|int|real|void|unsigned|class|endclass|extends|rand|constraint|virtual|task|endtask|function|endfunction|begin|end|always_ff|always_comb|always|typedef|enum|unique|case|endcase|default|posedge|negedge|if|else|assign|property|endproperty|assert|cover|disable|iff|forever|return|analog|electrical|white_noise|cell|pin|timing|STIL|Signals|Timing|WaveformTable|Period|Waveforms|PatternBurst|PatternExec|PatList|Pattern|Spec|Category|LAYER|INTERNAL|EXTERNAL|LVS)\\b)',
      '(?<number>\\b(?:\\d+\'[bBdDhHoO][0-9a-fA-F_xXzZ]+|0[xX][0-9a-fA-F_]+|\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?(?:[fFpPnNuUmMkKgGtT]|ps|ns|us|ms|Hz|kHz|MHz|GHz|mV|V|mW|W|mA|uA|pF|fF|pct|C)?)\\b)',
    ].join('|'),
    'g'
  );

  /**
   * Highlights raw EDA/HDL/config code into safe HTML with numbered line rows.
   * Escapes all HTML entities and wraps comments, strings, keywords, and
   * numeric literals in `<span class="tok-...">` elements.
   *
   * @param {string} code Raw source code string.
   * @return {string} Safe highlighted HTML markup with `.code-line` rows.
   */
  function highlightCode(code) {
    if (typeof code !== 'string' || code.length === 0) {
      return '';
    }

    const lines = code.replace(/\r\n?/g, '\n').split('\n');
    let inBlockComment = false;

    const renderedLines = lines.map((line, index) => {
      const lineNum = index + 1;
      let cursor = 0;
      let out = '';

      if (inBlockComment) {
        const endIdx = line.indexOf('*/');
        if (endIdx === -1) {
          return (
            '<span class="code-line"><span class="code-ln">' +
            lineNum +
            '</span><span class="tok-comment">' +
            escapeHtml(line) +
            '</span></span>'
          );
        }
        const closedPart = line.slice(0, endIdx + 2);
        out += '<span class="tok-comment">' + escapeHtml(closedPart) + '</span>';
        cursor = endIdx + 2;
        inBlockComment = false;
      } else if (/^\s*\*(?!\/)/.test(line)) {
        return (
          '<span class="code-line"><span class="code-ln">' +
          lineNum +
          '</span><span class="tok-comment">' +
          escapeHtml(line) +
          '</span></span>'
        );
      }

      const segment = line.slice(cursor);
      TOKEN_REGEX.lastIndex = 0;
      let lastIndex = 0;
      let match;

      while ((match = TOKEN_REGEX.exec(segment)) !== null) {
        if (match.index > lastIndex) {
          out += escapeHtml(segment.slice(lastIndex, match.index));
        }
        const tokenText = match[0];
        const groups = match.groups || {};
        let cls = '';
        if (groups.comment !== undefined) {
          cls = 'tok-comment';
          if (tokenText.startsWith('/*') && !tokenText.endsWith('*/')) {
            inBlockComment = true;
          }
        } else if (groups.string !== undefined) {
          cls = 'tok-string';
        } else if (groups.keyword !== undefined) {
          cls = 'tok-keyword';
        } else if (groups.number !== undefined) {
          cls = 'tok-number';
        }
        out += cls
          ? '<span class="' + cls + '">' + escapeHtml(tokenText) + '</span>'
          : escapeHtml(tokenText);
        lastIndex = TOKEN_REGEX.lastIndex;
      }

      if (lastIndex < segment.length) {
        out += escapeHtml(segment.slice(lastIndex));
      }

      return (
        '<span class="code-line"><span class="code-ln">' +
        lineNum +
        '</span>' +
        out +
        '</span>'
      );
    });

    return renderedLines.join('\n');
  }

  global.IcEdaSnippets = {
    getSnippet: getSnippet,
    listSnippets: listSnippets,
    highlightCode: highlightCode,
  };
})(typeof window !== 'undefined' ? window : globalThis);
