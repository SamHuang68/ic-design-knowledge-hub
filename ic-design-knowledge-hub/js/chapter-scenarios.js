/**
 * @fileoverview Authentic public L1 silicon engineering debug and design review
 * case studies mapped to 12 core chapters of the IC Design Knowledge Hub.
 * All cases rely strictly on textbook, IEEE, and public industry engineering
 * principles without proprietary foundry NDA data.
 */

(function(global) {
  'use strict';

  /**
   * @typedef {{
   *   title: string,
   *   node: string,
   *   symptom: string,
   *   clue: string,
   *   rootCause: string,
   *   fix: string
   * }} CaseContent
   */

  /**
   * @typedef {{
   *   zh: !CaseContent,
   *   en: !CaseContent
   * }} RawCaseEntry
   */

  /**
   * @typedef {{
   *   chapterId: string,
   *   title: string,
   *   node: string,
   *   symptom: string,
   *   clue: string,
   *   rootCause: string,
   *   fix: string
   * }} LocalizedCase
   */

  /** @const {!Object<string, !RawCaseEntry>} */
  const CASE_CATALOG = {
    ch02: {
      zh: {
        title: 'NPU 持續推論觸發熱節流與外部記憶體頻寬牆',
        node: '5nm FinFET SoC',
        symptom: '架構探索階段以 ESL/SystemC 模擬持續 8 TOPS 推論負載時，系統於 120 ms 後因溫度超標降頻至 4.9 TOPS，且 LPDDR5 通道利用率持續飽和在 94%。',
        clue: 'NPU MAC 利用率僅 61%；片外 DRAM 讀取流量達 34.2 GB/s（熱預算上限為 28.0 GB/s）；晶片功耗 9.8 W 超過 8.0 W TDP。',
        rootCause: '權重駐留（Weight-Stationary）卷積切塊使片上 SRAM 暫存區配置偏小（僅 1.5 MB），導致權重反覆自外部 DRAM 重抓，I/O 與 PHY 搬移能耗（約 12 pJ/bit）衝破封裝散熱上限。',
        fix: '將雙緩衝片上 SRAM 擴大至 3 MB 並導入 2:4 結構化權重稀疏壓縮，使片外 DRAM 流量降低 48%、總功耗壓回 7.4 W；於架構 PPA 簽核關卡明訂 ESL 外部記憶體頻寬上限。',
      },
      en: {
        title: 'Sustained NPU Inference Thermal Throttling and Memory Bandwidth Wall',
        node: '5nm FinFET SoC',
        symptom: 'Architecture-stage ESL/SystemC profiling shows sustained 8 TOPS inference dropping to 4.9 TOPS after 120 ms due to thermal throttling, while LPDDR5 channel utilization saturates at 94%.',
        clue: 'NPU MAC utilization = 61%; off-chip DRAM read traffic = 34.2 GB/s vs. 28.0 GB/s thermal-budgeted cap; total die power = 9.8 W vs. 8.0 W TDP.',
        rootCause: 'Weight-stationary convolution tiling under-sized the local SRAM scratchpad (1.5 MB), forcing repeated external DRAM weight refetches whose I/O and PHY energy (~12 pJ/bit) exceeded the package thermal envelope.',
        fix: 'Expand the double-buffered on-chip SRAM scratchpad to 3 MB and adopt 2:4 structured weight sparsity compression, cutting off-chip DRAM traffic by 48% and holding total power at 7.4 W; lock an ESL memory-traffic ceiling in the architecture PPA signoff gate.',
      },
    },

    ch06: {
      zh: {
        title: 'AXI 交錯匯流排 Ready-Valid 組合迴路與關鍵路徑爆表',
        node: '5nm FinFET',
        symptom: '1.6 GHz 邏輯合成階段於 AXI 讀取資料仲裁器出現超過 210 ps 的時序違規，且 RTL Lint 回報跨主從端握手的零延遲組合迴路警告。',
        clue: '合成 WNS = -218 ps，橫跨 29 層組合邏輯（arb_grant -> mux_sel -> m_rready -> s_rready）；Lint 報錯 COMB_LOOP 於 axi_xbar_u0。',
        rootCause: '讀取資料通道的 RREADY 由接收端 master 驅動，卻以純組合邏輯穿越 crossbar 送回資料來源 slave，同時仲裁邏輯又依賴 valid && ready，違反 AXI 介面輸入與輸出間不得有組合路徑的規範，並將三級管線邏輯串成單一關鍵路徑。',
        fix: '在跨模組 ready/valid 介面插入雙槽 Skid Buffer（Register Slice）切斷組合反壓路徑，將仲裁授權與 rready 解耦，並在 RTL Lint 簽核規則中禁止跨界 valid-to-ready 組合路徑。',
      },
      en: {
        title: 'Combinational Ready-Valid Loop and Critical-Path Timing Explosion in AXI Crossbar',
        node: '5nm FinFET',
        symptom: 'Logic synthesis at 1.6 GHz fails setup timing by more than 210 ps on the AXI read-data arbiter, while RTL lint reports a zero-delay combinational loop across master/slave handshakes.',
        clue: 'SYN WNS = -218 ps across 29 logic levels (arb_grant -> mux_sel -> m_rready -> s_rready); lint flags COMB_LOOP on axi_xbar_u0.',
        rootCause: 'RREADY, driven by the receiving master, was forwarded combinationally through the crossbar to the source slave while arbitration was gated on valid && ready. This violated the AXI rule against combinational paths between interface inputs and outputs and merged three pipeline stages into one combinational path.',
        fix: 'Insert a two-entry skid buffer (register slice) on the ready/valid boundary to break combinational backpressure, decouple arbitration grant from rready, and enforce an RTL lint signoff rule blocking combinational valid-to-ready paths.',
      },
    },

    ch07: {
      zh: {
        title: '非同步跨時脈匯流排資料錯亂與重置域鎖死',
        node: '7nm SoC',
        symptom: '帶時序反標的閘級模擬與矽片壓力測試中，從 400 MHz PHY 時脈跨越至 250 MHz 核心時脈的 12-bit 狀態匯流排出現約百萬分之一的封包標頭錯誤，且熱重置時偶發 FSM 鎖死。',
        clue: 'SpyGlass CDC 報錯 AC_COHERENCE01 於 stat_bus[11:0]（位元間偏斜 1.4 ns > 0.5 T_src = 1.25 ns）；RDC 報錯 RDC_CORRUPT_OBSERVED 於 async_rst_n 釋放瞬間。',
        rootCause: '對二進位編碼的多位元匯流排逐位使用獨立 2-FF 同步器，造成目的端時脈邊緣取樣產生位元重聚偏斜；同時跨時脈域未經同步的重置釋放導致 FSM 各暫存器在不同週期脫離重置。',
        fix: '將多位元狀態匯流排改為格雷碼非同步 FIFO（或 req/ack mux-hold 同步架構），為每個目的時脈域配置「非同步觸發、同步釋放」的專屬重置同步器，並要求 CDC/RDC 簽核零未審查一致性豁免。',
      },
      en: {
        title: 'Multi-Bit Bus Reconvergence Corruption and Reset-Domain Lockup',
        node: '7nm SoC',
        symptom: 'Timing-annotated gate-level simulation and silicon stress testing exhibit 1-in-10^6 packet header corruption on a 12-bit status bus crossing from a 400 MHz PHY clock to a 250 MHz core clock, plus sporadic FSM lockup during warm reset.',
        clue: 'SpyGlass CDC flags AC_COHERENCE01 on stat_bus[11:0] (bit skew = 1.4 ns > 0.5 T_src = 1.25 ns); RDC flags RDC_CORRUPT_OBSERVED on async_rst_n deassertion.',
        rootCause: 'Placing independent 2-FF synchronizers on each bit of a binary-coded multi-bit bus introduced reconvergence skew across destination clock edges, while an unsynchronized reset release caused FSM flops to exit reset on different cycles.',
        fix: 'Replace per-bit 2-FF synchronizers with a Gray-coded asynchronous FIFO (or req/ack mux-hold synchronizer), deploy per-domain reset synchronizers (async assert, sync deassert), and require zero unwaived coherence violations in CDC/RDC signoff.',
      },
    },

    ch08: {
      zh: {
        title: '電源域喚醒階段之 X 態傳播與湧浪電流尖峰',
        node: '3nm GAA',
        symptom: '以 VCS NLP 執行 UPF 低功耗模擬時，NPU 電源域斷電瞬間將未知態（X）傳入常開（AON）中斷控制器；動態 IR 模擬則顯示喚醒瞬間出現達規格上限 1.9 倍的湧浪電流尖峰。',
        clue: 'UPF_ISO_MISSING 於 pd_npu/irq_out -> pd_aon；Header Power Switch 同步導通造成峰值湧浪電流 420 mA（規格上限 220 mA）與 95 mV VDD 壓降。',
        rootCause: 'UPF 遺漏可切換電源域輸出至 AON 域的隔離單元（set_isolation），使浮接節點在接收端引發短路穿透電流；且所有電源開關同時開啟，未採用分段弱／強導通順序。',
        fix: '於所有可切換至 AON 跨界補齊 UPF Clamp-Low 隔離單元，將 Header Switch 改為菊花鏈分段喚醒（先弱開關預充電、確認 ack 後再開啟主開關），並在 Tape-out 前強制通過 check_mv_design 與低功耗閘級模擬。',
      },
      en: {
        title: 'X-Propagation and Inrush Current Spike During Power-Domain Wake-Up',
        node: '3nm GAA',
        symptom: 'UPF-aware simulation (VCS NLP) reports unknown (X) states propagating into the always-on (AON) interrupt controller when the NPU domain powers down, while dynamic IR analysis flags an inrush current spike at 1.9x the spec limit during wake-up.',
        clue: 'UPF_ISO_MISSING on pd_npu/irq_out -> pd_aon; simultaneous header-switch enable produces 420 mA peak inrush (limit = 220 mA) and 95 mV VDD droop.',
        rootCause: 'A switchable-to-AON output lacked a UPF isolation strategy (set_isolation), letting floating inputs trigger crowbar current in AON receivers, while enabling all header switches concurrently bypassed staggered pre-charge sequencing.',
        fix: 'Add UPF clamp-low isolation cells on all switchable-to-AON crossings, sequence header switches in a staggered trickle-then-main daisy chain with ack handshake, and mandate clean check_mv_design and power-aware gate simulation before tape-out.',
      },
    },

    ch10: {
      zh: {
        title: '約束隨機回歸漏測快取一致性競爭情境',
        node: '5nm FinFET',
        symptom: '夜間 UVM 回歸已達 98.4% 程式碼行覆蓋率並通過 10,000 組隨機種子，但在硬體模擬開機測試執行併發 DMA 寫入與 CPU 驅逐時，出現無預警 L2 快取陳舊資料錯誤。',
        clue: '功能覆蓋率群組 cg_snoop_race 之交叉區間 (snoop_inv && wb_evict_same_line) 命中數為 0；基底約束 c_addr_align 排除了 4 KB 邊界別名位址。',
        rootCause: '基礎 UVM sequence item 的位址對齊約束過於嚴格，使隨機激勵無法製造同一快取組的位址衝突，因此從未在某一髒快取行被驅逐回寫時，同時對該行發出 snoop invalidation，導致高行覆蓋率下仍存在關鍵一致性盲區。',
        fix: '放寬位址約束並導入加權熱區集合衝突（hot-set aliasing）分布，補寫針對性測試與 JasperGold 形式驗證斷言檢查 snoop/eviction 順序，並以一致性競爭交叉覆蓋率 100% 作為驗證簽核門檻。',
      },
      en: {
        title: 'Cache-Coherency Race Condition Escaping Constrained-Random Regression',
        node: '5nm FinFET',
        symptom: 'Nightly UVM regressions reach 98.4% line coverage and pass 10,000 random seeds, yet an emulation boot workload hits silent L2 cache stale-data corruption under concurrent DMA writes and CPU evictions.',
        clue: 'Functional covergroup cg_snoop_race bin (snoop_inv && wb_evict_same_line) = 0 hits; base constraint c_addr_align excluded 4 KB boundary aliasing.',
        rootCause: 'An overly restrictive address-alignment constraint in the base UVM sequence item kept random stimulus from creating same-set address conflicts, so a snoop invalidation never hit a dirty line while that line was being evicted and written back, masking a coherency race behind high code coverage.',
        fix: 'Relax address constraints with weighted hot-set aliasing profiles, add directed tests and formal (JasperGold) assertions verifying snoop/eviction ordering, and gate verification signoff on 100% cross-coverage of coherency race bins.',
      },
    },

    ch12: {
      zh: {
        title: 'ATPG 移位模式 Hold 違規導致掃描鏈移位資料錯誤',
        node: '5nm FinFET',
        symptom: '佈局後掃描鏈驗證在 100 MHz 移位頻率下，64 條壓縮掃描鏈中有 4 條出現固定向量比對失敗，使 Stuck-at 故障覆蓋率由 99.1% 驟降至 84.3%。',
        clue: 'Tessent ATPG chain_test 於 chain_17 第 142 個移位週期發生不符；PrimeTime 掃描移位模式顯示 clk_a 至 clk_b 跨界 Hold WNS = -45 ps。',
        rootCause: '跨時脈域串接的掃描鏈在域交界處未插入低準位透通的 Lockup Latch，導致移位模式下跨時脈偏斜造成 Hold 穿透（shoot-through），破壞移位測試向量。',
        fix: '在每處跨時脈域與跨分支掃描鏈交界插入 Scan Lockup Latch，收緊快製程角（FFG/0.9V/-40C）的掃描移位 Hold 簽核，並於 ATPG 向量交付前完成帶時序反標的串列與並列掃描鏈模擬。',
      },
      en: {
        title: 'ATPG Shift-Mode Hold Violations Corrupting Scan-Chain Shift Data',
        node: '5nm FinFET',
        symptom: 'Post-layout scan-chain verification at 100 MHz shift frequency fails deterministically on 4 of 64 compressed scan chains, dropping stuck-at fault coverage from 99.1% to 84.3%.',
        clue: 'Tessent ATPG chain_test mismatch on chain_17 at shift cycle 142; PrimeTime scan-shift mode Hold WNS = -45 ps between clk_a and clk_b domain flops.',
        rootCause: 'A scan chain stitched across two clock domains omitted an active-low (transparent-low) lockup latch at the domain boundary, allowing inter-domain clock skew during shift mode to cause hold shoot-through and corrupt shifted patterns.',
        fix: 'Insert scan lockup latches at every inter-domain and inter-branch scan boundary, tighten scan-shift hold closure across fast corners (FFG/0.9V/-40C), and run timing-annotated serial and parallel scan-chain simulations before ATPG handoff.',
      },
    },

    ch14: {
      zh: {
        title: '串擾增量延遲與 POCV 變異引發簽核 Setup 違規',
        node: '3nm GAA',
        symptom: '繞線後於 SSG/0.675V/125C 執行 PrimeTime SI 簽核時，一條在 P&R 估算為 +12 ps 餘裕的 2.2 GHz CPU 執行路徑出現嚴重 Setup 違規。',
        clue: 'exe_alu_u0/res_reg[31]/D 發生 WNS = -28 ps（+12 - 22 - 18），其中 M4 受擾線受 3 條平行干擾線耦合增加 +22 ps SI delta-delay，並疊加 18 ps POCV 3-sigma 路徑變異。',
        rootCause: '高電阻 M4 長距離最小間距平行走線同時耦合三條與其反向切換的干擾線（Miller 效應使 Setup 路徑延遲增加），且 P&R 階段採用的級數型（stage-based）OCV 低估了 7 級短邏輯路徑的實際 POCV 統計變異。',
        fix: '將受擾線改走具備雙倍間距與遮蔽的 M5/M6 層並放大驅動單元以降低輸出阻抗，於 Innovus/ICC2 開啟 POCV 與 SI 感知繞線後最佳化，並在 PrimeTime SI 驗證全簽核角零違規。',
      },
      en: {
        title: 'Signoff Setup Violation Driven by Crosstalk Delta-Delay and POCV Margin',
        node: '3nm GAA',
        symptom: 'Post-route PrimeTime SI signoff at SSG/0.675V/125C fails setup on a 2.2 GHz CPU execution path that appeared +12 ps clean during P&R timing estimation.',
        clue: 'WNS = -28 ps (+12 - 22 - 18) on exe_alu_u0/res_reg[31]/D due to +22 ps SI delta-delay on an M4 victim net (3 parallel aggressors) plus 18 ps POCV 3-sigma path derate.',
        rootCause: 'Long minimum-spacing parallel routing on high-resistance M4 coupled three aggressors switching opposite to the victim net (the Miller effect adds setup-path delay), while stage-based OCV during P&R under-predicted actual POCV sigma variation on the shallow 7-stage path.',
        fix: 'Promote the victim net to double-spacing shielded M5/M6 routing, upsize the victim driver to lower effective output resistance, enable POCV and SI-aware post-route optimization in Innovus/ICC2, and verify clean PrimeTime SI signoff across all corners.',
      },
    },

    ch15: {
      zh: {
        title: 'SRAM 巨集通道繞線壅塞與時脈樹偏斜失控',
        node: '5nm FinFET',
        symptom: '詳細繞線在兩顆 SRAM 巨集之間的窄通道內出現超過 1,800 筆 DRC 短路並中止，同時 CTS 回報全域時脈偏斜達 78 ps（目標 30 ps）且時脈緩衝器面積膨脹 14%。',
        clue: '24 um 寬 SRAM 通道內 M3/M4 GRC 溢位達 18.6%；CTS 最大延遲 410 ps、偏斜 78 ps，Hold 修正緩衝器數量暴增 32%。',
        rootCause: '兩顆大型 SRAM 巨集的接腳面相對擺放且通道僅留 24 um，導致水平繞線軌嚴重不足，迫使標準單元與時脈幹道繞行巨集外圍。',
        fix: '將巨集改為背對背擺放使接腳朝向開闊核心區，將巨集間通道放寬至 60 um 以上並設 60% 密度上限阻擋區，再以 NDR 遮蔽重跑 H-Tree/Mesh CTS，將偏斜壓回 24 ps 以內並清零繞線短路。',
      },
      en: {
        title: 'Macro-Channel Routing Congestion and Clock-Tree Skew Explosion',
        node: '5nm FinFET',
        symptom: 'Detailed routing aborts with over 1,800 DRC shorts inside a narrow channel between two SRAM macros, while CTS reports 78 ps global skew (vs. 30 ps target) and 14% clock-buffer area overhead.',
        clue: 'M3/M4 GRC overflow = 18.6% inside a 24 um SRAM channel; CTS max latency = 410 ps, skew = 78 ps, hold-buffer count +32%.',
        rootCause: 'Placing two large SRAM macros with pin edges facing each other across an under-sized 24 um channel starved horizontal routing tracks, forcing standard cells and clock trunks to detour around macro halos.',
        fix: 'Re-orient macros back-to-back with pin edges facing open core logic, widen inter-macro channels to at least 60 um with 60% partial placement blockages, and re-run H-tree/mesh CTS with NDR shielding to pull skew below 24 ps and clear all shorts.',
      },
    },

    ch16: {
      zh: {
        title: '動態 IR 壓降引發時序失敗與電源通孔電遷移超標',
        node: '3nm GAA',
        symptom: '向量驅動動態 IR 簽核（RedHawk-SC）在 NPU MAC 峰值切換時檢出 14.1% 局部壓降，同時電遷移（EM）簽核回報 M2-M3 電源通孔平均電流密度達上限的 1.45 倍。',
        clue: '動態 VDD 壓降達 106 mV（占 0.75 V 之 14.1%，規格上限 <= 8%）；時脈閘控叢集處 VIA23 之 I_avg/I_max = 1.45x。',
        rootCause: '高切換率時脈閘控單元與 MAC 暫存器集中擺放於同一標準單元列，周圍局部去耦電容不足且電源連接僅採單孔通孔，導致同步時脈邊緣出現局部電流瓶頸。',
        fix: '以 Cell Padding 分散高切換暫存器叢集、於峰值切換熱區補入局部 MIM/MOS 去耦電容、將 M1-M4 電源連接升級為多孔冗餘通孔陣列，並在 GDSII 凍結前重驗 IR 壓降（< 6.5%）與 EM（< 0.85x）。',
      },
      en: {
        title: 'Dynamic IR-Drop Timing Failure and Power-Via Electromigration Overshoot',
        node: '3nm GAA',
        symptom: 'Vector-based dynamic IR signoff (RedHawk-SC) flags a 14.1% local voltage droop during peak NPU MAC toggling, while electromigration (EM) signoff reports average current density at 1.45x the limit on M2-to-M3 power vias.',
        clue: 'Dynamic VDD droop = 106 mV (14.1% of 0.75 V, limit <= 8%); power EM VIA23 I_avg/I_max = 1.45x at clock-gating cluster.',
        rootCause: 'High-activity clock-gating cells and MAC registers clustered in a single placement row with sparse local decap and single-cut power vias, creating a localized current bottleneck on simultaneous clock edges.',
        fix: 'Spread high-switching register clusters with cell padding, insert localized MIM/MOS decap near peak-toggle hot spots, upgrade M1-M4 power staples to redundant multi-cut via arrays, and re-verify IR droop (< 6.5%) and EM (< 0.85x) prior to GDSII freeze.',
      },
    },

    ch17: {
      zh: {
        title: '兩級運算放大器相位邊限崩潰與輸入偏移漂移',
        node: '28nm CMOS',
        symptom: '兩級米勒補償運算放大器於佈局後 Spectre AC 與蒙地卡羅模擬顯示：階躍響應出現振鈴，FF/-40C 下相位邊限自 62 度跌至 31 度，且 3-sigma 輸入偏移電壓達 11.4 mV（規格 <= 3 mV）。',
        clue: 'FF/-40C 相位邊限 PM = 31 deg（受右半平面零點 f_z = gm2 / (2*pi*C_c) = 18 MHz 拖累）；MC 3-sigma V_os = 11.4 mV 伴隨 18% 電流鏡失配。',
        rootCause: '米勒補償電容 C_c 的前饋路徑引入右半平面（RHP）零點，在高轉導角嚴重侵蝕相位邊限；同時輸入差動對與電流鏡採用最小通道長度，承受顯著 Pelgrom 臨界電壓失配與梯度效應。',
        fix: '於 C_c 串聯調零電阻 R_z（或改採 Cascode 補償）將 RHP 零點推向無窮遠或左半平面，將輸入對與電流鏡 W*L 面積放大為 16 倍（依 Pelgrom 定律隨機失配降為 1/4），並採用共質心交叉佈局與虛擬指（dummy fingers）抑制梯度，使 PM >= 60 度且 3-sigma 偏移電壓 <= 2.9 mV。',
      },
      en: {
        title: 'Two-Stage Op-Amp Phase-Margin Collapse and Input Offset Drift',
        node: '28nm CMOS',
        symptom: 'Post-layout Spectre AC and Monte Carlo simulations of a two-stage Miller-compensated op-amp show step-response ringing with phase margin collapsing from 62 deg to 31 deg at FF/-40C and 3-sigma input offset reaching 11.4 mV (spec <= 3 mV).',
        clue: 'PM = 31 deg at FF/-40C due to an RHP zero at f_z = gm2 / (2*pi*C_c) = 18 MHz; MC 3-sigma V_os = 11.4 mV with 18% current-mirror mismatch.',
        rootCause: 'The feedforward path through Miller capacitor C_c introduced a right-half-plane (RHP) zero that degraded phase margin at high-gm corners, while minimum-length input pair and mirror devices suffered severe Pelgrom threshold mismatch and layout gradients.',
        fix: 'Add a series nulling resistor R_z with C_c (or use cascode compensation) to push the RHP zero to infinity/LHP, scale input-pair and mirror W*L area by 16x (Pelgrom: random mismatch drops to 1/4), and use common-centroid interdigitated layout with dummy fingers to suppress gradients, achieving PM >= 60 deg and 3-sigma offset <= 2.9 mV.',
      },
    },

    ch21: {
      zh: {
        title: 'UCIe 晶片間通道眼圖閉合與微凸塊熱翹曲疲勞',
        node: '2.5D CoWoS / UCIe',
        symptom: '16 GT/s 矽中介層通道 SI 模擬顯示邊緣通道垂直眼高跌破 32 mV；熱機械有限元素分析（FEA）同時預警 500 次溫度循環後，角落微凸塊與 C4 焊球存在疲勞裂紋風險。',
        clue: 'UCIe lane-23 於 8 GHz 插入損耗達 -5.8 dB、遠端串擾 FEXT = -24 dB（規格 <= -30 dB）；-40C 至 125C 循環下角落微凸塊等價應力超標 +38%。',
        rootCause: '高密度矽中介層走線於外緣通道未配置交錯接地回流線，導致遠端串擾大幅升高；同時矽中介層與大型有機載板的熱膨脹係數（CTE）失配加上不對稱 Chiplet 佈局，使翹曲應力集中於晶粒四角。',
        fix: '於矽中介層強制採用 1:1 訊號／接地交錯走線並做等長匹配，導入低應力底部填充膠、對稱 Chiplet 佈局與角落虛擬微凸塊，並在載板定案前鎖定 SI 眼圖遮罩與翹曲 FEA 聯合簽核。',
      },
      en: {
        title: 'UCIe Die-to-Die Eye Closure and Micro-Bump Thermal Warpage Fatigue',
        node: '2.5D CoWoS / UCIe',
        symptom: 'Interposer SI simulation at 16 GT/s per lane shows vertical eye height collapsing below 32 mV on outer lanes, while thermo-mechanical FEA flags solder-fatigue crack risk on corner micro-bumps and C4 bumps after 500 thermal cycles.',
        clue: 'UCIe lane-23 insertion loss = -5.8 dB at 8 GHz, FEXT = -24 dB (spec <= -30 dB); corner micro-bump von Mises stress +38% across -40C to 125C cycling.',
        rootCause: 'Dense silicon-interposer routing omitted interleaved ground-return shielding on outer UCIe lanes, elevating far-end crosstalk (FEXT), while CTE mismatch between silicon interposer, large organic substrate, and asymmetric chiplet placement concentrated warpage strain at die corners.',
        fix: 'Enforce 1:1 signal-to-ground interleaved routing with length matching on the silicon interposer, adopt low-stress underfill, symmetric chiplet floorplanning, and dummy corner micro-bumps, and require joint SI eye-mask and warpage FEA signoff before substrate release.',
      },
    },

    ch23: {
      zh: {
        title: 'Shmoo 圖反向溫度效應電壓牆與 HBM ESD 箝位觸發過慢',
        node: '5nm FinFET SoC',
        symptom: '矽後 ATE Bring-Up 量測在 0.68 V / -20C 出現陡峭的 Vmin 頻率失敗牆（但在 85C 可通過），且 2 kV HBM ESD 認證時高速 GPIO 接腳漏電暴增 15 mA。',
        clue: 'Shmoo Vmin 於 -20C 為 0.74 V，高於 85C 之 0.66 V（反向溫度效應 RTD）；TLP I-V 曲線顯示 ESD 箝位觸發電壓 V_t1 = 4.2 V，超過閘極氧化層崩潰點 3.8 V。',
        rootCause: '低電壓與低溫（-20C）下臨界電壓上升壓過載子遷移率增益，暴露出餘裕不足的 SRAM 讀取輔助時序路徑；另方面 GPIO ESD 匯流排金屬阻抗過高，延遲 RC 觸發大型箝位電晶體動作而傷及氧化層。',
        fix: '於供電低於 -20C 實測 Vmin（0.74 V）時啟用自適應 SRAM 讀取輔助升壓，並於後續改版將低壓 SSG/-40C 納入簽核角；加寬 ESD 電源箝位金屬匯流排使匯流排電阻低於 1.2 ohm，並重測 TLP 箝位視窗（< 3.2 V）後再執行 HTOL/ESD 認證。',
      },
      en: {
        title: 'Shmoo-Plot Reverse-Temperature Wall and HBM ESD Clamp Failure',
        node: '5nm FinFET SoC',
        symptom: 'Post-silicon ATE bring-up reveals a sharp Vmin-vs-frequency wall at 0.68 V / -20C (passing at 85C), and 2 kV HBM ESD qualification fails with a 15 mA leakage jump on a high-speed GPIO pad.',
        clue: 'Shmoo Vmin = 0.74 V at -20C vs. 0.66 V at 85C (reverse temperature dependence); TLP I-V curve shows ESD clamp trigger voltage V_t1 = 4.2 V exceeding 3.8 V gate-oxide breakdown.',
        rootCause: 'At low VDD and cold temperature (-20C), threshold-voltage increase outweighed carrier-mobility gain (reverse temperature dependence), exposing an under-margined SRAM read-assist path; excessive metal resistance in the ESD bus delayed the RC-triggered bigFET clamp past oxide breakdown.',
        fix: 'Enable adaptive SRAM read-assist boost whenever VDD is below the measured -20C Vmin (0.74 V) and add low-voltage SSG/-40C signoff corners for future spins; widen the ESD power-clamp metal bus to hold bus resistance below 1.2 ohm and re-verify the TLP clamping window (< 3.2 V) prior to HTOL/ESD re-qualification.',
      },
    },
  };

  /**
   * Returns a localized real-world engineering case study for the given chapter
   * ID, or null if no case study is registered for that chapter.
   *
   * @param {string} chapterId Chapter identifier (e.g. 'ch02', 'ch14').
   * @param {string=} lang Optional language code ('en' or 'zh'; defaults to 'zh').
   * @return {?LocalizedCase} Localized case study object or null.
   */
  function getCase(chapterId, lang) {
    if (typeof chapterId !== 'string') {
      return null;
    }
    const entry = CASE_CATALOG[chapterId];
    if (!entry) {
      return null;
    }
    const locale = lang === 'en' ? 'en' : 'zh';
    const data = entry[locale];
    return {
      chapterId: chapterId,
      title: data.title,
      node: data.node,
      symptom: data.symptom,
      clue: data.clue,
      rootCause: data.rootCause,
      fix: data.fix,
    };
  }

  /**
   * Returns all registered chapter case studies in sorted chapter order.
   * Includes bilingual title fields to support unified search indexing.
   *
   * @param {string=} lang Optional language code ('en' or 'zh'; defaults to 'zh').
   * @return {!Array<!Object>} Array of localized case study metadata objects.
   */
  function listCases(lang) {
    const locale = lang === 'en' ? 'en' : 'zh';
    return Object.keys(CASE_CATALOG)
      .sort()
      .map((chapterId) => {
        const entry = CASE_CATALOG[chapterId];
        const data = entry[locale];
        return {
          chapterId: chapterId,
          titleZh: entry.zh.title,
          titleEn: entry.en.title,
          title: data.title,
          node: data.node,
          symptom: data.symptom,
          clue: data.clue,
          rootCause: data.rootCause,
          fix: data.fix,
        };
      });
  }

  global.IcChapterScenarios = {
    getCase: getCase,
    listCases: listCases,
  };
})(typeof window !== 'undefined' ? window : globalThis);
