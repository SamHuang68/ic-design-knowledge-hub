/**
 * @fileoverview Authentic public L1 silicon engineering debug and design review
 * case studies mapped to all 24 chapters of the IC Design Knowledge Hub, plus
 * an interactive self-test masking toggle for root-cause deduction practice.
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
    ch01: {
      zh: {
        title: '晶圓針測良率達標但封裝終測分級崩跌與熱阻交接缺口',
        node: '5nm FinFET / FCBGA',
        symptom: '晶片於晶圓針測（CP）良率達 86.6%（每片 300 mm 晶圓 500 顆粗估晶粒中產出 433 顆良品），但交由 OSAT 封裝後執行高溫終測（FT，環境溫度 65 C）時，28% 晶粒無法通過 2.4 GHz Bin-1 規格而降級或報廢。',
        clue: '300 mm 晶圓 A = 1.2 cm^2、D0 = 0.12/cm^2 推算 CP 良率 86.6%（433 顆）；FT Bin-1 有效良率驟降至 62.4%（312 顆，單顆有效成本暴增 38.8%）；實測封裝熱阻 theta_JA = 14.5 C/W（Fabless PPA 簽核假設 10.0 C/W），3.5 W 功耗下溫升達 50.8 C，結溫約 115.8 C（超過 105 C 結溫上限；依簽核假設只會到 100.0 C）。',
        rootCause: 'Fabless 與 OSAT 之間缺乏封裝熱阻與供電網路模型的正式交接門禁：前期 PPA 簽核僅以理想散熱片 10.0 C/W 估算，未反映量產載板 14.5 C/W 造成 15.8 C 額外結溫升幅，導致高溫漏電與延遲同時超出 2.4 GHz 時序邊界。',
        fix: '於設計定案（Tape-Out）前的跨廠交接清單納入 OSAT 實測封裝熱／電模型（DELPHI / IBIS），並於 CP 與 FT 之間建立關聯篩選（guardband）與聯合良率成本模型；對本批產品優化載板散熱銅層與導熱介面材料將 theta_JA 壓回 10.5 C/W 以內（同條件下結溫約 101.8 C）。',
      },
      en: {
        title: 'Wafer-Sort Yield Pass Masked by Final-Test Binning Fallout and Thermal Handoff Gap',
        node: '5nm FinFET / FCBGA',
        symptom: 'Wafer sort (CP) achieves 86.6% yield (433 good dies out of 500 gross dies on a 300 mm wafer), yet OSAT hot final test (FT, 65 C ambient) rejects 28% of CP-passing units from the 2.4 GHz Bin-1 grade into downgrade or scrap.',
        clue: '300 mm wafer A = 1.2 cm^2, D0 = 0.12/cm^2 yields 86.6% at CP (433 dies); effective Bin-1 yield drops to 62.4% (312 dies, raising effective Bin-1 die cost by 38.8%); measured package theta_JA = 14.5 C/W vs. 10.0 C/W assumed in Fabless PPA signoff, producing a 50.8 C rise at 3.5 W and a junction temperature of about 115.8 C (above the 105 C Tj limit; the signoff assumption predicted only 100.0 C).',
        rootCause: 'No formal Fabless-to-OSAT handoff gate locked the production package thermal and PDN models: early PPA signoff assumed an idealized 10.0 C/W package, missing 15.8 C of extra junction heating on the production substrate that pushed high-temperature leakage and path delay past the 2.4 GHz timing boundary.',
        fix: 'Mandate OSAT-validated thermal/electrical package models (DELPHI/IBIS) in the pre-tape-out cross-vendor handoff checklist and maintain a joint CP-to-FT binning cost model; upgrade substrate thermal copper planes and TIM to pull theta_JA back below 10.5 C/W (about 101.8 C junction temperature under the same conditions).',
      },
    },

    ch02: {
      zh: {
        title: 'NPU 持續推論觸發熱節流與外部記憶體頻寬牆',
        node: '5nm FinFET SoC',
        symptom: '架構探索階段以 ESL/SystemC 模擬持續 8 TOPS 推論負載時，系統於 120 ms 後因溫度超標降頻至 4.9 TOPS，且 LPDDR5 通道利用率持續飽和在 94%。',
        clue: 'NPU MAC 利用率僅 61%；片外 DRAM 讀取流量達 34.2 GB/s（架構規劃的流量上限為 28.0 GB/s），以約 12 pJ/bit 計約耗 3.3 W；晶片功耗 9.8 W 超過 8.0 W TDP。',
        rootCause: '權重駐留（Weight-Stationary）卷積切塊使片上 SRAM 暫存區配置偏小（僅 1.5 MB），導致權重反覆自外部 DRAM 重抓，I/O 與 PHY 搬移能耗（約 12 pJ/bit）衝破封裝散熱上限。',
        fix: '將雙緩衝片上 SRAM 擴大至 3 MB 並導入 2:4 結構化權重稀疏壓縮，使片外 DRAM 流量降低 48%（省下約 1.6 W），稀疏化同時減少 MAC 運算（再省約 0.8 W），總功耗由 9.8 W 壓回 7.4 W；於架構 PPA 簽核關卡明訂 ESL 外部記憶體頻寬上限。',
      },
      en: {
        title: 'Sustained NPU Inference Thermal Throttling and Memory Bandwidth Wall',
        node: '5nm FinFET SoC',
        symptom: 'Architecture-stage ESL/SystemC profiling shows sustained 8 TOPS inference dropping to 4.9 TOPS after 120 ms due to thermal throttling, while LPDDR5 channel utilization saturates at 94%.',
        clue: 'NPU MAC utilization = 61%; off-chip DRAM read traffic = 34.2 GB/s vs. the 28.0 GB/s architecture traffic budget, costing about 3.3 W at ~12 pJ/bit; total die power = 9.8 W vs. 8.0 W TDP.',
        rootCause: 'Weight-stationary convolution tiling under-sized the local SRAM scratchpad (1.5 MB), forcing repeated external DRAM weight refetches whose I/O and PHY energy (~12 pJ/bit) exceeded the package thermal envelope.',
        fix: 'Expand the double-buffered on-chip SRAM scratchpad to 3 MB and adopt 2:4 structured weight sparsity compression, cutting off-chip DRAM traffic by 48% (about 1.6 W saved) while sparsity also removes MAC work (about 0.8 W more), bringing total power from 9.8 W down to 7.4 W; lock an ESL memory-traffic ceiling in the architecture PPA signoff gate.',
      },
    },

    ch03: {
      zh: {
        title: 'SoC 共享互連隊頭阻塞導致高優先權 ISP 即時掉幀',
        node: '5nm FinFET SoC',
        symptom: '4K60 影像管線（ISP）與 GPU/NPU 併發存取雙通道 LPDDR5-6400 時，雖然 ISP 已設為最高 AXI 優先權（ARQoS = 14），仍於每 10 秒出現 2 至 3 次行緩衝區欠載（underflow）與畫面撕裂。',
        clue: 'LPDDR5-6400 雙通道峰值頻寬 25.6 GB/s（有效頻寬約 19.2 GB/s），併發需求達 20.5 GB/s（ISP 6.0 GB/s + GPU/NPU 14.5 GB/s）；ISP 讀取尾延遲飆升至 480 ns（規格上限 120 ns），共享 32 槽讀佇列被 GPU/NPU 長突發佔滿 100%。',
        rootCause: 'AXI 互連至記憶體控制器僅設單一共享未決交易佇列（32 槽）且未對盡力而為（Best-Effort）主控端進行未決交易限流，GPU/NPU 的 256 B 長突發在 DRAM 列衝突時填滿全部 32 槽，使高 ARQoS 的 ISP 請求遭遇隊頭阻塞（Head-of-Line Blocking）。',
        fix: '於互連入口新增各主控端信用／未決交易限流器（將 GPU/NPU 上限鎖定為 20 槽、為即時 ISP 保留 8 槽專屬高優先虛擬通道），將盡力而為突發長度限制在 64 B（延遲 120 ns 時，20 槽 × 64 B 會把 GPU/NPU 流量壓到約 10.7 GB/s，低於其 14.5 GB/s 需求，這是保住 ISP 即時性的代價），並以 SystemC/TLM-2.0 最壞尾延遲（< 100 ns）作為架構 QoS 簽核門檻。',
      },
      en: {
        title: 'Shared Interconnect Head-of-Line Blocking Causing Real-Time ISP Frame Drops',
        node: '5nm FinFET SoC',
        symptom: 'Under concurrent 4K60 ISP camera/display streaming and GPU/NPU traffic over dual-channel LPDDR5-6400, the ISP suffers 2 to 3 line-buffer underflows and frame tears every 10 seconds despite holding the highest AXI priority (ARQoS = 14).',
        clue: 'Dual-channel LPDDR5-6400 peak = 25.6 GB/s (~19.2 GB/s usable) vs. 20.5 GB/s aggregate demand (ISP 6.0 GB/s + GPU/NPU 14.5 GB/s); ISP read tail latency spikes to 480 ns (limit <= 120 ns) with all 32 entries of the shared read queue occupied by GPU/NPU bursts.',
        rootCause: 'The AXI-to-DDR interconnect used a single shared 32-entry outstanding read queue without per-master throttling; during DRAM row-conflict stalls, 256 B GPU/NPU best-effort bursts saturated all 32 slots and inflicted head-of-line blocking on high-ARQoS ISP reads.',
        fix: 'Add per-initiator outstanding-transaction credit shapers (capping GPU/NPU to 20 slots while reserving an 8-slot high-priority virtual channel for real-time ISP), limit best-effort bursts to 64 B (at 120 ns latency, 20 slots x 64 B hold GPU/NPU traffic to about 10.7 GB/s, below its 14.5 GB/s demand, which is the price of protecting the ISP), and enforce worst-case tail latency (< 100 ns) in SystemC/TLM-2.0 QoS signoff.',
      },
    },

    ch04: {
      zh: {
        title: '軟硬體暫存器位址契約漂移與 RISC-V MMIO 寫入亂序',
        node: '7nm RISC-V SoC',
        symptom: '虛擬平台（QEMU/SystemC）通過全部 1,000 次 DMA 韌體測試，但轉至 FPGA 原型與 RTL 協同模擬時，約 1.5% 的傳輸因描述子指標錯亂而失敗，且輪詢狀態暫存器恆回傳 0。',
        clue: '韌體標頭檔 dma_regs.h 讀取 DMA_STATUS 位址 0x0008，但升級後的 IP v2.1 RTL 已將其移至 0x000C（4-byte 偏移）；波型同時顯示 RISC-V 寫入 DESC_ADDR（0x0010）與 CTRL_START（0x0004）因未下 fence ow, ow 而經橋接器亂序抵達。',
        rootCause: 'C 標頭檔與虛擬平台模型以人工維護而非由單一 SystemRDL/IP-XACT 真值源自動產生，導致 IP 改版後出現 4-byte 契約漂移；同時 MMIO 區段被誤設為可緩衝一般記憶體且驅動遺漏記憶體屏障，使 CTRL_START 早於 DESC_ADDR 生效。',
        fix: '導入 SystemRDL / IP-XACT 單一真值源於 CI 自動同步產生 RTL CSR、C 標頭檔與虛擬平台模型；將 RISC-V MMIO 區段設為不可緩衝裝置記憶體（PMA/PMP），於啟動 DMA 前補入 fence ow, ow，並於軟硬體協同簽核納入 CSR 偏移自檢測試。',
      },
      en: {
        title: 'HW/SW Register-Map Drift and RISC-V MMIO Posted-Write Reordering',
        node: '7nm RISC-V SoC',
        symptom: 'Virtual-platform (QEMU/SystemC) co-simulation passes all 1,000 DMA firmware tests, yet FPGA prototyping and RTL co-simulation fail ~1.5% of transfers with corrupted descriptor pointers while status polling constantly reads zero.',
        clue: 'Firmware header dma_regs.h polls DMA_STATUS at 0x0008, whereas upgraded IP v2.1 RTL relocated it to 0x000C (4-byte offset drift); waveforms also show RISC-V writes to DESC_ADDR (0x0010) and CTRL_START (0x0004) arriving out of order across the posted-write bridge without fence ow, ow.',
        rootCause: 'Firmware C headers and virtual-platform models were hand-edited instead of generated from a single SystemRDL/IP-XACT source, leaving a 4-byte contract mismatch after the IP v2.1 update; meanwhile, mapping MMIO as bufferable memory without an ordering fence let CTRL_START overtake DESC_ADDR.',
        fix: 'Establish SystemRDL/IP-XACT as the single source of truth to auto-generate RTL CSRs, C headers, and VP models in CI; configure MMIO regions as non-bufferable device memory (PMA/PMP), insert fence ow, ow before CTRL_START, and gate HW/SW signoff on automated CSR offset verification.',
      },
    },

    ch05: {
      zh: {
        title: 'RTL 合成推斷隱性鎖存器、寬度截斷與 FSM 非法狀態鎖死',
        node: '12nm FinFET',
        symptom: 'RTL 功能模擬通過全部定向封包測試，但合成後閘級模擬在封包長度計數路徑出現 -140 ps 時序違規，且當封包超過 255 位元組或於 WAIT_ACK 狀態遭遇異常中止脈衝時，控制器永久鎖死。',
        clue: '合成報表警告 always_comb 內推斷出 8-bit 透明鎖存器 next_state_cfg，並警告 10-bit 和 pkt_len + hdr_bytes = 260 指派給 8-bit byte_cnt 會截斷為 4；3-bit 二進位編碼 FSM 有 5 個合法狀態（3 個未定義編碼）且缺少 default 分支。',
        rootCause: '組合邏輯區塊 always_comb 未於開頭給定預設值，合成器為維持原值而推斷出非預期鎖存器（破壞同步 Setup/Hold 假設）；未顯式對齊運算元位元寬度造成 260 mod 256 = 4 的靜默截斷；FSM 缺少安全 default 回復使非法編碼淪為死胡同。',
        fix: '於 always_comb 頂部統一賦予安全預設值、補齊 default: next_state = S_IDLE，並啟用所用 ASIC 合成工具的安全狀態機設定，再於合成後網表確認非法狀態的回復邏輯沒有被最佳化掉（fsm_safe_state 是 Vivado 的 FPGA 合成屬性，不適用於此流程）；將長度計數器與加法運算元統一顯式宣告為 10-bit；於 RTL Lint 與合成簽核門禁強制要求零鎖存器與零寬度截斷警告。',
      },
      en: {
        title: 'Inferred Synthesis Latch, Bit-Width Truncation, and Unreachable FSM Lockup',
        node: '12nm FinFET',
        symptom: 'RTL simulation passes all directed packet tests, yet post-synthesis gate-level simulation fails timing by -140 ps on the packet-length path and locks up permanently when packets exceed 255 bytes or receive an unexpected abort pulse during WAIT_ACK.',
        clue: 'Synthesis warns of an inferred 8-bit transparent latch on next_state_cfg inside always_comb, and of the 10-bit sum pkt_len + hdr_bytes = 260 truncated to 8-bit byte_cnt = 4; 3-bit binary FSM defines 5 legal states (3 unused encodings) with no default branch.',
        rootCause: 'Incomplete conditional assignments inside always_comb forced synthesis to infer unintended transparent latches (breaking synchronous setup/hold assumptions), implicit sizing silently wrapped 260 mod 256 = 4, and omitting a default recovery branch turned unused binary encodings into permanent trap states.',
        fix: 'Assign safe defaults at the top of every always_comb block, add default: next_state = S_IDLE, turn on the safe-FSM setting of your ASIC synthesis tool and check in the post-synthesis netlist that the recovery logic for illegal states is still there (fsm_safe_state is a Vivado attribute for FPGAs and does not apply to this flow), explicitly size the length path to 10 bits, and enforce zero inferred-latch and zero width-truncation warnings in RTL lint and synthesis signoff.',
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

    ch09: {
      zh: {
        title: 'SVA 斷言被靜默停用與耦合記分板掩蓋連續封包尾拍遺失',
        node: '5nm FinFET SoC',
        symptom: 'AXI-Stream 封包排程器的 2,400 組 UVM 回歸回報 100% 測試通過與 100% 斷言零失敗，但矽片開機執行背對背零氣泡（zero-bubble）封包突發時，每筆尾拍（TLAST）皆遭遺失。',
        clue: '斷言報告顯示 p_tlast_valid 錄得 0 次失敗、0 次非空真通過，14,820 次嘗試全部列為停用（disabled），至多在重置期間出現少量空真通過（vacuous pass）；原因是 disable iff (!rst_n) 誤寫為 disable iff (rst_n)（極性反轉）。記分板同時直接讀取驅動器內部拍數計數器，未獨立監控腳位協定。',
        rootCause: 'SVA 的 disable iff 重置極性寫反，使斷言在晶片正常運作期間（rst_n = 1）全程被靜默停用，零失敗只代表沒有檢查過；三種結果要分開看：停用（disabled）是 disable iff 成立、該次嘗試不評估，空真通過（vacuous）是前提未發生，非空真通過（non-vacuous）才是真的檢查過；同時自檢記分板與激勵驅動器共用錯誤假設，導致 1 週期過早拉低 TLAST 的 RTL 缺陷完全逃過檢查。',
        fix: '修正為 disable iff (!rst_n) 並為每條關鍵 SVA 補上對應 cover property，於 vPlan 簽核強制要求非空真命中數大於 0；將黃金參考模型徹底解耦為僅觀測被動腳位監控器（Monitor），並導入 RTL 故障注入（負向測試）確認記分板與斷言能確實報錯。',
      },
      en: {
        title: 'Silently Disabled SVA and Coupled Scoreboard Masking Back-to-Back Packet Tail Drops',
        node: '5nm FinFET SoC',
        symptom: 'A 2,400-test UVM regression on an AXI-Stream packet scheduler reports 100% test pass and 0 assertion failures, yet silicon bring-up drops the final beat (TLAST) on every back-to-back zero-bubble packet burst.',
        clue: 'Assertion report shows p_tlast_valid with 0 failures, 0 non-vacuous passes, and 14,820 disabled attempts (at most a few vacuous passes during reset) because disable iff (!rst_n) was inverted as disable iff (rst_n); meanwhile, the scoreboard read the driver internal beat counter instead of independently decoding pin-level protocol signals.',
        rootCause: 'Inverted reset polarity in SVA disable iff silently disabled the checker whenever rst_n = 1 during active operation, so zero failures only meant nothing was checked (disabled = the disable iff condition holds and the attempt is not evaluated; vacuous = the antecedent never occurs; non-vacuous = the property was really checked), while a scoreboard coupled to the stimulus driver masked a 1-cycle premature TLAST deassertion.',
        fix: 'Correct the guard to disable iff (!rst_n), pair every critical SVA with a cover property enforcing non-vacuous hit count > 0 in vPlan signoff, decouple the golden reference model to observe only passive monitor transactions, and run negative RTL fault-injection tests to prove failures are caught.',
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

    ch11: {
      zh: {
        title: '形式驗證 19 週期反例揭露仲裁器死結與 LEC 萬用字元漏檢 ECO',
        node: '3nm GAA',
        symptom: '定向與隨機模擬連跑 50,000 週期皆無當機，但形式屬性驗證（FPV）在第 19 週期即給出 4 埠循環仲裁器永久餓死的反例（CEX）；另一次手動 ECO 後 Conformal LEC 顯示等價，卻於硬體模擬重置階段功能異常。',
        clue: 'FPV 活性斷言 req[i] |-> s_eventually gnt[i] 於深度 19 失敗（lock_en 中止與 mask_ptr 自埠 3 繞回埠 0 同週期發生）；LEC 日誌出現 2 個未映射關鍵點（eco_rst_sync_reg）被舊版 dofile 的 add ignored outputs 萬用字元規則靜默略過。',
        rootCause: '仲裁器在鎖定突發異常中止且指標繞回同週期未清除優先權遮罩，使 4 個遮罩位元全歸零而永久凍結授權（動態隨機極難同時命中該 19 週期事件序列）；LEC 則因過寬的忽略規則把新增 ECO 重置暫存器排除於等價比對之外。',
        fix: '於鎖定中止時無條件重置優先權遮罩，並以無界 FPV 完整證明活性（s_eventually）與互斥性（$onehot0(gnt)）；刪除 LEC dofile 中所有寬鬆萬用字元忽略規則，於 ECO 簽核門禁強制要求 100% 關鍵點映射且零未驗證／中止點。',
      },
      en: {
        title: '19-Cycle Formal Counterexample Exposing Arbiter Deadlock and LEC Wildcard ECO Escape',
        node: '3nm GAA',
        symptom: 'Directed and random simulations run 50,000 cycles without hanging, yet Formal Property Verification (FPV) produces a 19-cycle counterexample (CEX) of permanent starvation in a 4-port round-robin arbiter; separately, post-ECO Conformal LEC reports Equivalent while emulation fails reset initialization.',
        clue: 'FPV liveness assertion req[i] |-> s_eventually gnt[i] fails at depth 19 when lock_en aborts on the same cycle mask_ptr wraps from port 3 to port 0; LEC logs show 2 unmapped key points (eco_rst_sync_reg) silently masked by a legacy wildcard add ignored outputs rule.',
        rootCause: 'The arbiter failed to clear its priority mask when a locked burst aborted concurrently with pointer wraparound, leaving all 4 mask bits at zero and freezing grants forever; in LEC, an overly broad wildcard ignore rule excluded the newly added ECO reset registers from equivalence checking.',
        fix: 'Unconditionally reset the priority mask on lock abort and prove unbounded FPV liveness (s_eventually) and mutual exclusion ($onehot0(gnt)); strip wildcard ignore rules from LEC dofiles and gate ECO signoff on 100% mapped key points with zero unmapped or aborted points.',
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

    ch13: {
      zh: {
        title: 'SDC 誤設 False Path 與多週期 Hold 約束錯誤導致全速矽片失效',
        node: '5nm FinFET',
        symptom: '邏輯合成與靜態時序分析（STA）簽核皆顯示 0 違規，但量產矽片於 1.25 GHz 全速過渡延遲（Transition-Delay）ATPG 與系統開機實測時，在快、慢製程角分別出現控制狀態錯亂與資料穿透。',
        clue: '同源 PLL 衍生之 clk_sys（1.25 GHz，週期 800 ps）至 clk_cfg（625 MHz，週期 1600 ps）整組時脈被誤下 set_false_path，遮蔽一條 32 層組合邏輯路徑（實際到達 1040 ps，對 800 ps 擷取視窗為 WNS = -240 ps）；另一條 2 週期資料路徑設了 set_multicycle_path 2 -setup 卻誤配 set_multicycle_path 2 -hold（應為 1），將 Hold 檢查推至 -800 ps 而掩蓋 FFG/0.88V/-40C 下 -55 ps 之 Hold 違規。',
        rootCause: '過寬的跨時脈組 set_false_path 使合成工具放棄最佳化真正的同步衍生控制路徑，且誤將多週期 Hold 乘數寫成 2 而非 1，導致快製程角矽片發生同週期 Hold 穿透，直到全速 ATPG 與實片上電才暴露。',
        fix: '移除整組時脈之 set_false_path，改以接腳層級 set_max_delay -ignore_clock_latency 僅約束經核可的非同步 CDC 同步器入口，並另行處理該路徑的 hold（例如 set_false_path -hold）；將多週期 Hold 修正為 set_multicycle_path 1 -hold，並於合成前納入 check_timing 約束稽核與帶 SDF 反標之全速 ATPG 閘級模擬。',
      },
      en: {
        title: 'Erroneous SDC False Path and Multicycle Hold Mismatch Causing At-Speed Silicon Failure',
        node: '5nm FinFET',
        symptom: 'Logic synthesis and STA signoff report zero timing violations, yet production silicon fails 1.25 GHz at-speed transition-delay ATPG and system bring-up with control corruption at slow corners and data shoot-through at fast corners.',
        clue: 'A blanket set_false_path between PLL-derived clk_sys (1.25 GHz, 800 ps period) and clk_cfg (625 MHz, 1600 ps period) masked a 32-level synchronous path arriving at 1040 ps (WNS = -240 ps against the 800 ps launch-to-capture window); separately, a 2-cycle datapath paired set_multicycle_path 2 -setup with an erroneous set_multicycle_path 2 -hold (should be 1), shifting the hold check to -800 ps and hiding a -55 ps hold violation at FFG/0.88V/-40C.',
        rootCause: 'Over-broad clock-pair false-path exceptions prevented synthesis from optimizing a genuine synchronous control path, while setting the multicycle hold multiplier to 2 instead of 1 hid same-edge hold shoot-through until at-speed silicon and ATPG exposed both defects.',
        fix: 'Replace clock-pair set_false_path with pin-scoped set_max_delay -ignore_clock_latency strictly on verified CDC synchronizer inputs, handle hold on those paths separately (for example with set_false_path -hold), correct the multicycle hold exception to set_multicycle_path 1 -hold, and gate synthesis on check_timing constraint audits plus SDF-annotated at-speed ATPG gate simulation.',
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
        symptom: '兩級米勒補償運算放大器於佈局後 Spectre AC 與蒙地卡羅模擬顯示：階躍響應出現振鈴，FF/-40C 下相位邊限僅 31 度（規格 >= 60 度），且 3-sigma 輸入偏移電壓達 11.4 mV（規格 <= 3 mV）。',
        clue: 'FF/-40C 相位邊限 PM = 31 deg：增益頻寬積 gm1 / (2*pi*C_c) 約 10 MHz，右半平面零點 f_z = gm2 / (2*pi*C_c) = 18 MHz，次極點約 16.5 MHz；MC 3-sigma V_os = 11.4 mV 伴隨 18% 電流鏡失配。',
        rootCause: 'gm2 只有 gm1 的約 1.8 倍，使米勒補償電容 C_c 前饋路徑的右半平面（RHP）零點離增益頻寬積太近；佈局後寄生電容又拉低次極點，兩者合計吃掉約 59 度，只剩 31 度（零點的影響取決於 gm2/gm1 的比值，不是轉導的絕對大小）。同時輸入差動對與電流鏡採用最小通道長度，承受顯著 Pelgrom 臨界電壓失配與梯度效應。',
        fix: '於 C_c 串聯調零電阻 R_z（或改採 Cascode 補償）將 RHP 零點推向無窮遠或左半平面；固定的 R_z 不會跟著 1/gm2 變動，所以要重跑全部 PVT 角點確認；將輸入對與電流鏡 W*L 面積放大為 16 倍（依 Pelgrom 定律隨機失配降為 1/4），並採用共質心交叉佈局與虛擬指（dummy fingers）抑制梯度，使 PM >= 60 度且 3-sigma 偏移電壓 <= 2.9 mV。',
      },
      en: {
        title: 'Two-Stage Op-Amp Phase-Margin Collapse and Input Offset Drift',
        node: '28nm CMOS',
        symptom: 'Post-layout Spectre AC and Monte Carlo simulations of a two-stage Miller-compensated op-amp show step-response ringing with only 31 deg of phase margin at FF/-40C (spec >= 60 deg) and 3-sigma input offset reaching 11.4 mV (spec <= 3 mV).',
        clue: 'PM = 31 deg at FF/-40C: gain-bandwidth product gm1 / (2*pi*C_c) is about 10 MHz, the RHP zero f_z = gm2 / (2*pi*C_c) is at 18 MHz, and the second pole is at about 16.5 MHz; MC 3-sigma V_os = 11.4 mV with 18% current-mirror mismatch.',
        rootCause: 'gm2 was only about 1.8 times gm1, which put the right-half-plane (RHP) zero from the feedforward path through Miller capacitor C_c too close to the gain-bandwidth product. Post-layout parasitics then lowered the second pole, and together they cost about 59 degrees, leaving only 31. The effect of the zero depends on the ratio gm2/gm1, not on how large gm is. In addition, minimum-length input pair and mirror devices suffered severe Pelgrom threshold mismatch and layout gradients.',
        fix: 'Add a series nulling resistor R_z with C_c (or use cascode compensation) to push the RHP zero to infinity/LHP, re-run every PVT corner because a fixed R_z does not track 1/gm2, scale input-pair and mirror W*L area by 16x (Pelgrom: random mismatch drops to 1/4), and use common-centroid interdigitated layout with dummy fingers to suppress gradients, achieving PM >= 60 deg and 3-sigma offset <= 2.9 mV.',
      },
    },

    ch18: {
      zh: {
        title: '整數型 PLL 阻尼比過低引發抖動峰化與無外接電容 LDO 瞬態振鈴',
        node: '28nm CMOS',
        symptom: '由片上無外接電容 LDO（0.9 V）供電之 2.0 GHz 整數型 PLL 於數位邏輯切換負載時，實測均方根週期抖動由 1.2 ps 飆升至 14.8 ps（規格 <= 3.0 ps），且頻譜分析儀在偏移載波約 560 kHz 處觀測到明顯旁波帶突波。',
        clue: 'PLL 參數 f_ref = 50 MHz、除頻比 N = 40、I_cp = 100 uA、K_vco = 200 MHz/V、迴路濾波器 C1 = 40 pF 與 R1 = 2.0 kohm，算得自然頻率 f_n = 563 kHz、阻尼比 zeta = 0.14，導致 11.3 dB 抖動峰化（規格 <= 2.0 dB）；同時無外接電容 LDO 在 5 mA 輕載時相位邊限跌至 24 度，5 mA 至 25 mA 負載階躍產生 115 mV 壓降與 600 kHz 振鈴。',
        rootCause: '迴路濾波電阻 R1 過小使二階迴路嚴重欠阻尼，在 563 kHz 形成高達 11.3 dB 的抖動增益峰；恰好供電給 VCO 的無外接電容 LDO 在輕載下輸出極點內移造成相位邊限崩潰，其 600 kHz 電源振鈴直接調變 VCO 並經由 PLL 峰化放大。',
        fix: '將 PLL 迴路濾波電阻 R1 由 2.0 kohm 調升至 15.0 kohm（將阻尼比由 0.14 提高至 1.06、抖動峰化壓至 1.1 dB 以下），並於無外接電容 LDO 導入自適應米勒補償使 0.5 mA 至 30 mA 全負載相位邊限 >= 62 度、瞬態壓降 < 35 mV，最終將 PLL 均方根抖動壓回 1.6 ps。',
      },
      en: {
        title: 'Under-Damped Integer-N PLL Jitter Peaking Amplified by Capless LDO Load-Transient Ringing',
        node: '28nm CMOS',
        symptom: 'A 2.0 GHz integer-N PLL powered by an on-chip capless LDO (0.9 V) suffers RMS period jitter spiking from 1.2 ps to 14.8 ps (spec <= 3.0 ps) during digital load steps, with prominent spectral spurs observed around a 560 kHz carrier offset.',
        clue: 'With f_ref = 50 MHz, N = 40, I_cp = 100 uA, K_vco = 200 MHz/V, C1 = 40 pF, and R1 = 2.0 kohm, the loop yields natural frequency f_n = 563 kHz and damping ratio zeta = 0.14, producing 11.3 dB jitter peaking (spec <= 2.0 dB); meanwhile, the capless LDO phase margin collapses to 24 deg at 5 mA light load, ringing at 600 kHz with 115 mV droop on a 5 mA to 25 mA step.',
        rootCause: 'An under-sized loop resistor R1 left the second-order PLL severely under-damped with an 11.3 dB peaking resonance at 563 kHz, while light-load output-pole migration collapsed the capless LDO phase margin, injecting 600 kHz supply ringing directly into the VCO right on top of the PLL peaking band.',
        fix: 'Increase loop filter resistor R1 from 2.0 kohm to 15.0 kohm (raising zeta from 0.14 to 1.06 and cutting jitter peaking below 1.1 dB), add adaptive Miller compensation to the capless LDO for >= 62 deg phase margin across 0.5 mA to 30 mA load and < 35 mV transient droop, pulling RMS PLL jitter down to 1.6 ps.',
      },
    },

    ch19: {
      zh: {
        title: '112G PAM4 通道插入損耗過高與 DFE 錯誤傳播導致 FEC 後封包遺失',
        node: '5nm FinFET',
        symptom: '112 Gbps PAM4（56 GBaud，1 UI = 17.86 ps）高速鏈路於系統實測中，預 FEC 位元錯誤率（Pre-FEC BER）為 1.8e-4（低於 KP4 RS(544, 514) 隨機錯誤門檻 2.4e-4），但後 FEC 封包錯誤率（FER）卻惡化至約 1e-8（規格 < 1e-12）。',
        clue: '通道在 28 GHz 奈奎斯特頻率之插入損耗達 -34.5 dB（超出 -28.0 dB 預算 6.5 dB）；CTLE 與 TX-FFE 飽和後迫使接收端 DFE 第一抽頭係數 h1 拉高至 0.78，錯誤統計顯示每次切片誤判平均連帶約 4 個 PAM4 符元出錯（單抽頭 DFE、無交錯，錯誤延續機率約 0.74；5 個 PAM4 符元合為 1 個 10-bit RS 符元），多個短突發落在同一碼字時，RS 符元錯誤數就會超過 RS(544, 514) 每碼字 15 個的更正上限。',
        rootCause: '過高的通道插入損耗迫使等化器過度依賴高係數 DFE 第一抽頭（h1 = 0.78），當雜訊引起單次切片誤判時，錯誤透過回授路徑連鎖擴散為短突發錯誤（Burst Error）；同一碼字累積多個短突發，使 RS 符元錯誤數的分布尾端變厚，超過 KP4 FEC 每碼字 15 個符元更正能力的機率，比同一 BER 的隨機錯誤高出約六個數量級。',
        fix: '於收發端啟用格雷碼預編碼（1/(1+D) mod 4）切斷 DFE 錯誤傳播鏈，將等化負擔重新分配至 ADC-FFE 與 CTLE 並將 DFE h1 上限鎖定於 <= 0.45；同步優化封裝／PCB 貫孔殘段與低損耗介質將 28 GHz 插入損耗拉回 <= -27.5 dB，使預 FEC BER 降至 < 2.0e-5 且後 FEC FER < 1e-15。',
      },
      en: {
        title: '112G PAM4 Channel Insertion Loss and DFE Error Propagation Causing Post-FEC Frame Loss',
        node: '5nm FinFET',
        symptom: 'A 112 Gbps PAM4 (56 GBaud, 1 UI = 17.86 ps) SerDes link measures a pre-FEC BER of 1.8e-4 (below the 2.4e-4 random-error threshold of KP4 RS(544, 514) FEC), yet post-FEC frame error rate (FER) degrades to about 1e-8 against a < 1e-12 specification.',
        clue: 'Channel insertion loss at the 28 GHz Nyquist frequency reaches -34.5 dB (6.5 dB worse than the -28.0 dB budget); once CTLE and TX-FFE saturate, RX DFE tap-1 climbs to h1 = 0.78, and error statistics show each slicer error dragging along a burst of about 4 PAM4 symbols on average (single-tap DFE, no interleaving, continuation probability about 0.74; 5 PAM4 symbols form one 10-bit RS symbol). When several short bursts land in the same codeword, the RS symbol error count passes the 15-symbol correction limit of RS(544, 514).',
        rootCause: 'Excessive Nyquist channel loss forced equalization onto a heavy DFE first tap (h1 = 0.78), so isolated slicer errors fed back into short burst errors; several bursts in one codeword fatten the tail of the RS symbol error count, making more than 15 errors roughly six orders of magnitude more likely than random errors at the same pre-FEC BER.',
        fix: 'Enable Gray-coded precoding (1/(1+D) mod 4) across TX/RX to break DFE error propagation, shift equalization headroom back to ADC-FFE and CTLE while capping DFE h1 <= 0.45, and remove PCB via stubs to recover 28 GHz insertion loss to <= -27.5 dB, achieving pre-FEC BER < 2.0e-5 and post-FEC FER < 1e-15.',
      },
    },

    ch20: {
      zh: {
        title: '6T SRAM 低壓慢 N 快 P 角（SF）寫入邊限崩潰與缺少寫入輔助電路致 Vmin 飆升',
        node: '5nm FinFET',
        symptom: '16 MB 片上 6T SRAM 快取於矽後量測時，讀取功能可穩定運作至 0.58 V，但寫入操作在 SF/-40C 角落（慢 NMOS、快 PMOS）於 0.71 V 即開始出現隨機位元無法翻轉（較目標 Vmin = 0.60 V 劣化 +110 mV），且故障位元數耗盡內建 8 條冗餘行。',
        clue: '在 0.60 V 與 SF/-40C 下執行重要性取樣蒙地卡羅模擬，1:1:1 單鰭高密度位元胞之寫入邊限平均值 mu_WM = 128 mV、標準差 sigma_WM = 26 mV，寫入裕度僅 4.92-sigma（對應單胞失敗率 4.3e-7，16 MB 共 1.34e8 位元預期產生約 58 顆寫入失敗位元，遠低於 6.0-sigma 量產門檻）。',
        rootCause: '5nm FinFET 鰭片寬度量化使 1:1:1 高密度 6T 位元胞無法透過類比寬度比微調拉高存取電晶體強度；在慢 NMOS／快 PMOS（SF）且低溫（-40C）下，PMOS 上拉強於 NMOS 存取電晶體，加上設計未配置寫入輔助電路，導致低壓寫入邊限跌破 6-sigma 統計良率門檻。',
        fix: '導入負位元線（NBL）寫入輔助電路於寫入瞬間將位元線下拉 -120 mV（或搭配陣列 VDD 暫態降壓 100 mV 弱化 PMOS 上拉），將 0.60 V 下寫入邊限由 4.92-sigma 提升至 6.8-sigma，使實片 Vmin 降至 0.57 V 並於簽核納入 FS/SF/-40C/125C 之 6-sigma 統計驗證。',
      },
      en: {
        title: '6T SRAM Write-Margin Collapse at SF Corner and Missing Write-Assist Driving Vmin Inflation',
        node: '5nm FinFET',
        symptom: 'Post-silicon characterization of a 16 MB 6T SRAM cache passes read operations down to 0.58 V, yet write failures emerge at 0.71 V under SF/-40C, slow NMOS with fast PMOS (+110 mV above the 0.60 V Vmin target), exhausting all 8 spare redundancy columns.',
        clue: 'Importance-sampling Monte Carlo at 0.60 V and SF/-40C on the 1:1:1 single-fin high-density bitcell shows mean write margin mu_WM = 128 mV and sigma_WM = 26 mV, yielding only 4.92-sigma margin (4.3e-7 bitcell fail rate, or ~58 failing bits across 1.34e8 bits, well short of the 6.0-sigma yield target).',
        rootCause: 'FinFET width quantization prevented ratioed sizing on the 1:1:1 bitcell; at Slow-NMOS/Fast-PMOS (SF) and cold temperature (-40C), the strengthened PMOS pull-up overpowered the weakened NMOS pass-gate without write-assist circuitry, collapsing low-voltage writeability below 6-sigma.',
        fix: 'Integrate negative-bitline (NBL) write-assist pulling the bitline to -120 mV during write (or transient array VDD collapse of 100 mV to weaken the pull-up), lifting 0.60 V write margin from 4.92-sigma to 6.8-sigma and pulling silicon Vmin to 0.57 V, backed by 6-sigma MC signoff across FS/SF/-40C/125C.',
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

    ch22: {
      zh: {
        title: '量產 Scan 測試高切換率引發動態壓降與良率過殺（Overkill）',
        node: '5nm FinFET',
        symptom: '成熟量產批於 ATE 終測執行 1.0 GHz 全速過渡延遲掃描測試時出現 14.2% 良率損失，但將該批掃描失敗晶粒送入系統級功能測試（SLT）卻有 91.5% 完全通過，證實高達 13.0% 總產出遭誤判報廢（Overkill）。',
        clue: '正常任務模式切換率為 12%，動態壓降僅 48 mV（占 0.75 V 之 6.4%，符合 <= 8% 預算）；但未限流之 LOC 掃描擷取向量觸發 46% 同步翻轉率（任務模式之 3.8 倍），使局部動態壓降飆升至 152 mV（20.3%，有效 VDD 跌至 0.598 V，較任務模式多掉 104 mV），導致路徑延遲增加約 24%（+190 ps）；ATE 將 VDD 調高 +100 mV 即立即救回 91% 失敗晶粒。',
        rootCause: 'ATPG 測試向量為追求壓縮與覆蓋率而填入過多高翻轉隨機位元，且所有時脈域於擷取週期同步脈衝，產生遠超任務模式之瞬態電流與動態 IR 壓降，使無缺陷良品在測試中發生假性 Setup 違規而遭過殺。',
        fix: '啟用低功耗 ATPG：設定擷取翻轉率上限，採用以擷取為目標的填值（如 preferred fill），並讓該次擷取用不到的時脈閘控單元（ICG）保持關斷、不送出時脈，將掃描擷取翻轉率壓至 18% 以下（相鄰位元填值主要降低移位功耗，對擷取的效果有限且不保證）；改採分域錯開（one-hot）時脈擷取脈衝，並於 ATE 測試程式釋出前對最壞 ATPG 向量執行 RedHawk-SC 動態壓降簽核，成功挽回 +12.8% 量產良率。',
      },
      en: {
        title: 'High-Toggle Scan Test Dynamic IR-Drop Causing Production Yield Overkill',
        node: '5nm FinFET',
        symptom: 'A mature production lot loses 14.2% yield during 1.0 GHz at-speed transition-delay scan on ATE final test, yet 91.5% of those scan-failing dies pass system-level test (SLT), confirming 13.0% of total wafer output is false-reject overkill.',
        clue: 'Mission-mode switching activity is 12% with 48 mV dynamic IR droop (6.4% of 0.75 V, within the 8% budget), whereas unconstrained LOC scan capture drives a 46% toggle rate (3.8x mission mode), spiking local droop to 152 mV (20.3%, effective VDD = 0.598 V, 104 mV worse than mission mode) and adding ~24% (+190 ps) path delay; raising ATE VDD by +100 mV immediately recovers 91% of failing units.',
        rootCause: 'Compressed ATPG patterns filled don\'t-care bits aggressively while pulsing multiple clock domains concurrently during capture, creating a dynamic IR droop far beyond mission-mode PDN sizing and inducing false setup failures on healthy silicon.',
        fix: 'Enable low-power ATPG: set a capture toggle limit, use capture-oriented fill (such as preferred fill), and keep the clock gates that the capture does not need closed so those flops get no clock, to hold the scan capture toggle rate below 18% (adjacent fill mainly lowers shift power; its effect on capture is limited and not guaranteed). Also stagger capture clocks across domains (one-hot domain pulsing), and enforce vector-based RedHawk-SC dynamic IR signoff on worst-case ATPG patterns prior to ATE release, recovering +12.8% production yield.',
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

    ch24: {
      zh: {
        title: '強化學習巨集擺放代理目標失真導致預測線長更短卻實作 DRC 暴增',
        node: '5nm FinFET SoC',
        symptom: '強化學習（RL）巨集擺放模型產出之平面規劃（Floorplan）在代理指標上將半周線長（HPWL）縮短 11.4%（4.82 m 降至 4.27 m），但交付 Innovus/ICC2 執行實體繞線後卻爆發 3,420 筆詳細繞線 DRC 違規（人工基準為 0），WNS 亦自 +18 ps 惡化至 -165 ps。',
        clue: 'RL 策略將 24 顆 SRAM 巨集緊密圍成中央環並僅留 10 um 狹窄通道，完全忽略 M2/M3 接腳存取密度與電源網格對齊；其擁塞代理預測器係以 16nm 單次曝光區塊訓練（域內 R^2 = 0.88），遷移至 5nm EUV 多重曝光規則時發生分佈外漂移（R^2 跌至 0.31），將實際 21.4% GRC 溢位低估為 1.8%。',
        rootCause: '代理獎勵函數（HPWL 與未校準的舊製程擁塞模型）出現目標駭客效應（Goodhart 定律），模型學會透過極端壓縮巨集間距換取較短估算線長，卻因訓練集缺乏 5nm 接腳存取與繞線擁塞真值，導致實體實作全面崩潰與 2.4 倍返工時程。',
        fix: '以 5nm 繞線後真值資料重訓擁塞與接腳存取代理模型，在搜尋空間強制納入巨集保護環與最小通道寬度（>= 40 um）硬約束，並導入人機協同（HITL）快速試繞線與 STA 閉環篩選，明訂以實作後 DRC = 0 與 WNS >= 0 ps 作為 AI 平面規劃採納門檻。',
      },
      en: {
        title: 'Reinforcement-Learning Macro Placement Proxy-Reward Misalignment Causing Detailed-Route DRC Explosion',
        node: '5nm FinFET SoC',
        symptom: 'An RL-based macro floorplanning agent cuts proxy half-perimeter wirelength (HPWL) by 11.4% (4.82 m down to 4.27 m) against the human baseline, yet full P&R in Innovus/ICC2 fails with 3,420 detailed-route DRC violations (baseline = 0) and degrades WNS from +18 ps to -165 ps.',
        clue: 'The RL policy packed 24 SRAM macros into a tight central ring with 10 um channels while ignoring M2/M3 pin-access density and power-grid alignment; its congestion surrogate was trained on 16nm single-patterning blocks (in-distribution R^2 = 0.88) and drifted out of distribution on 5nm EUV multi-patterning rules (R^2 = 0.31), predicting 1.8% GRC overflow vs. actual 21.4%.',
        rootCause: 'Goodhart-law reward hacking on an uncalibrated proxy objective (HPWL plus a 16nm-trained congestion estimator) encouraged extreme macro packing that scored well in proxy space but violated 5nm pin-access and routing rules, driving 2.4x rework turnaround time.',
        fix: 'Retrain the surrogate reward model on 5nm post-route ground-truth pin-access and congestion labels, enforce hard macro-halo and minimum channel-width (>= 40 um) constraints in the action space, and wrap candidate selection in human-in-the-loop (HITL) fast trial-route/STA checkpoints gated on post-route DRC = 0 and WNS >= 0 ps.',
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

  /** @const {!Object<string, {hide: string, reveal: string, hint: string}>} */
  const MASK_LABELS = {
    zh: {
      hide: '遮罩根因自測',
      reveal: '揭曉根因與修復',
      hint: '已進入自測模式：請依上方現象與線索推演根因，再點擊「揭曉根因與修復」對照答案。',
    },
    en: {
      hide: 'Hide Root Cause',
      reveal: 'Reveal Root Cause',
      hint: 'Self-test mode active: deduce the root cause from the symptom and clues above, then click "Reveal Root Cause" to check your analysis.',
    },
  };

  /**
   * Detects the active UI language from the document root element.
   *
   * @return {string} 'en' or 'zh'.
   */
  function getActiveLang() {
    if (typeof document !== 'undefined' && document.documentElement) {
      const docLang = (document.documentElement.lang || '').toLowerCase();
      if (docLang.startsWith('en')) {
        return 'en';
      }
    }
    return 'zh';
  }

  /**
   * Injects the self-test mask toggle button and masked guidance hint into any
   * unenhanced `.debug-case-card` elements while keeping the default view
   * fully expanded.
   *
   * @param {(!Document|!Element)=} root Optional DOM subtree to scan.
   */
  function enhanceCaseCards(root) {
    if (typeof document === 'undefined') {
      return;
    }
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
    const cards = scope.querySelectorAll('.debug-case-card');
    if (!cards.length) {
      return;
    }
    const locale = getActiveLang();
    const labels = MASK_LABELS[locale];

    cards.forEach((card) => {
      if (!card.querySelector('[data-case-mask-toggle]')) {
        const head = card.querySelector('.debug-case-head');
        if (head) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'case-mask-btn';
          btn.setAttribute('data-case-mask-toggle', '');
          btn.setAttribute('aria-pressed', 'false');
          btn.textContent = labels.hide;
          head.appendChild(btn);
        }
      }

      if (!card.querySelector('.case-masked-hint')) {
        const hint = document.createElement('p');
        hint.className = 'case-masked-hint';
        hint.setAttribute('role', 'note');
        hint.setAttribute('aria-live', 'polite');
        hint.hidden = !card.classList.contains('case-is-masked');
        hint.textContent = labels.hint;
        card.appendChild(hint);
      }
    });
  }

  /**
   * Toggles `.case-is-masked` on the owning `.debug-case-card` and synchronizes
   * button `aria-pressed`, label text, hint visibility, and answer step ARIA.
   *
   * @param {!Element} btn Clicked `[data-case-mask-toggle]` button element.
   */
  function toggleCaseMask(btn) {
    const card = btn.closest('.debug-case-card');
    if (!card) {
      return;
    }
    const locale = getActiveLang();
    const labels = MASK_LABELS[locale];
    const isMasked = card.classList.toggle('case-is-masked');

    btn.setAttribute('aria-pressed', isMasked ? 'true' : 'false');
    btn.textContent = isMasked ? labels.reveal : labels.hide;

    const hint = card.querySelector('.case-masked-hint');
    if (hint) {
      hint.hidden = !isMasked;
      hint.textContent = labels.hint;
    }

    const steps = card.querySelectorAll('.debug-case-step');
    steps.forEach((step, idx) => {
      const isAnswer = Boolean(step.querySelector('.is-cause, .is-fix')) || idx >= 2;
      if (isAnswer) {
        step.setAttribute('aria-hidden', isMasked ? 'true' : 'false');
      }
    });
  }

  /**
   * Registers a single idempotent document-level click delegate and DOM
   * observer so dynamically rendered case cards receive the self-test toggle
   * without modifying `app.js`.
   */
  function initCaseMaskDelegation() {
    if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') {
      return;
    }
    if (global.__icCaseMaskBound) {
      return;
    }
    global.__icCaseMaskBound = true;

    document.addEventListener('click', (event) => {
      const target = event.target;
      const btn = target && typeof target.closest === 'function'
        ? target.closest('[data-case-mask-toggle]')
        : null;
      if (!btn) {
        return;
      }
      toggleCaseMask(btn);
    });

    const runEnhance = () => enhanceCaseCards(document);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runEnhance, { once: true });
    } else {
      runEnhance();
    }

    if (typeof MutationObserver === 'function' && document.documentElement) {
      const observer = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i += 1) {
          const added = mutations[i].addedNodes;
          for (let j = 0; j < added.length; j += 1) {
            const node = added[j];
            if (node && node.nodeType === 1) {
              if (
                (typeof node.matches === 'function' && node.matches('.debug-case-card')) ||
                (typeof node.querySelector === 'function' && node.querySelector('.debug-case-card'))
              ) {
                enhanceCaseCards(document);
                return;
              }
            }
          }
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  initCaseMaskDelegation();

  global.IcChapterScenarios = {
    getCase: getCase,
    listCases: listCases,
    enhanceCaseCards: enhanceCaseCards,
  };
})(typeof window !== 'undefined' ? window : globalThis);
