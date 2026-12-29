/**
 * @fileoverview Self-check questions, shown in the glossary view and at the end of the chapters
 * they cover. Those with `isCase` ask for the root cause of the chapter's debug case and stand
 * right before it instead.
 *
 * Saved answers are option indexes (`ic_hub_quiz_v11`), so the array position of a question and
 * the index of its correct option must never change. To move an option on screen, change
 * `order`; to add a question, append it at the end.
 *
 * @typedef {{
 *   pillar: string,
 *   chapters: !Array<string>,
 *   order: (!Array<number>|undefined),
 *   isCase: (boolean|undefined),
 *   q: {zh: string, en: string},
 *   options: {zh: !Array<string>, en: !Array<string>},
 *   answer: number,
 *   explain: {zh: string, en: string},
 * }}
 */
(function(global) {
  'use strict';

  global.IcQuizItems = [
    {
      pillar: 'P1', chapters: ['ch01', 'ch21'], order: [1, 2, 0], answer: 0,
      q: { zh: '為何高效能運算晶片從超大單晶片轉向 Chiplet？', en: 'Why are high-performance chips shifting from monolithic SoCs to Chiplets?' },
      options: {
        zh: ['大晶粒良率低，且單顆尺寸受光罩上限限制', '拆成小晶粒後，晶粒之間的介面不需再做時序簽核', '跨晶粒傳輸的延遲與功耗比晶片內走線更低'],
        en: ['Large dies yield poorly and are capped by the reticle limit', 'Once the design is split, die-to-die interfaces need no timing signoff', 'Die-to-die links have lower latency and power than on-chip wires'],
      },
      explain: {
        zh: '詳見 Ch 01 與 Ch 21：依 Poisson 模型 Y = exp(-D0·A)，晶粒愈小單顆良率愈高；封裝前先篩出良品（KGD）再以 CoWoS/UCIe 互連，只需報廢壞的小晶粒，並可避開光罩上限。代價是跨晶粒介面的延遲與功耗較高，而且仍須簽核。',
        en: 'See Ch 01 & Ch 21: By the Poisson model Y = exp(-D0·A), smaller dies yield better individually. Screening for known good dies before CoWoS/UCIe assembly scraps only the bad small dies, and splitting avoids the reticle limit. The cost is higher die-to-die latency and power, and those interfaces still need signoff.',
      },
    },
    {
      pillar: 'P1', chapters: ['ch02'], order: [1, 0, 2], answer: 0,
      q: { zh: 'Roofline 模型中，運算強度低於 Ridge Point 時的瓶頸為何？', en: 'In the Roofline model, what limits performance below the Ridge Point?' },
      options: {
        zh: ['記憶體頻寬（Memory-Bound）', '峰值算力（Compute-Bound）', '指令解碼寬度（Frontend-Bound）'],
        en: ['Memory bandwidth (Memory-Bound)', 'Peak compute rate (Compute-Bound)', 'Instruction decode width (Frontend-Bound)'],
      },
      explain: {
        zh: '詳見 Ch 02：Ridge Point 左側受記憶體頻寬限制，右側才受峰值算力限制。應優先優化資料重用（Tiling / SRAM）或提升 HBM 頻寬。',
        en: 'See Ch 02: Memory bandwidth limits the region left of the Ridge Point; peak compute limits only the right side. Optimize data reuse (tiling/SRAM) or boost memory bandwidth.',
      },
    },
    {
      pillar: 'P2', chapters: ['ch07'], order: [1, 0, 2], answer: 1,
      q: { zh: '跨非同步時脈域（CDC）傳輸多位元指標的標準防護為何？', en: 'What is the standard protection for multi-bit pointers across async CDC boundaries?' },
      options: {
        zh: ['每個二進位位元各自加一組雙級同步器', '轉成 Gray Code 後再過雙級同步器', '把同步器由兩級加長到三級以上，再直接傳送'],
        en: ['Give every binary bit its own 2-FF synchronizer', 'Convert to Gray code, then use 2-FF synchronizers', 'Lengthen the synchronizer from two stages to three or more'],
      },
      explain: {
        zh: '詳見 Ch 07：Gray Code 每次僅變動 1 bit，可避免多 bit 偏斜造成錯誤中間碼。加長同步器只能再降低亞穩態機率，不能讓多個位元在同一拍到齊。',
        en: 'See Ch 07: Gray code changes 1 bit per step, preventing incoherent multi-bit sampling. A longer synchronizer only lowers the metastability risk further; it cannot make several bits arrive in the same cycle.',
      },
    },
    {
      pillar: 'P2', chapters: ['ch08'], order: [1, 0, 2], answer: 0,
      q: { zh: 'UPF 電源域斷電輸出送往常開域前須插入何種元件？', en: 'What UPF cell must sit between a power-gated domain output and an always-on receiver?' },
      options: {
        zh: ['Isolation Cell（隔離單元）', 'Level Shifter（電壓位準轉換器）', 'Retention Register（保持暫存器）'],
        en: ['Isolation Cell', 'Level Shifter', 'Retention Register'],
      },
      explain: {
        zh: '詳見 Ch 08：Isolation Cell 鉗位浮接輸出，防止短路電流與 X 態傳播。Level Shifter 處理兩域的電壓差，Retention Register 在斷電期間保存狀態，兩者都不會鉗位浮接輸出。',
        en: 'See Ch 08: Isolation cells clamp floating nets to prevent crowbar current and X-propagation. Level shifters handle voltage differences and retention registers keep state during power-down; neither clamps a floating output.',
      },
    },
    {
      pillar: 'P3', chapters: ['ch12'], order: [2, 1, 0], answer: 0,
      q: { zh: 'DFT 掃描鏈（Scan Chain）搭配 ATPG 的核心價值為何？', en: 'What is the core engineering value of Scan Chains + ATPG in DFT?' },
      options: {
        zh: ['讓內部正反器可控制、可觀測，用來篩出製造缺陷', '在流片前找出 RTL 的功能錯誤，減少 UVM 模擬量', '讓記憶體陣列在晶片內自行產生測試向量並比對結果'],
        en: ['Makes internal flip-flops controllable and observable to screen manufacturing defects', 'Finds RTL functional bugs before tape-out, so less UVM simulation is needed', 'Lets memory arrays generate their own test patterns and compare the results on chip'],
      },
      explain: {
        zh: '詳見 Ch 12：Scan Chain 把內部循序邏輯轉成可控制、可觀測的組合邏輯測試，讓 ATPG 能以高覆蓋率篩除製造缺陷。功能錯誤仍由驗證負責；記憶體陣列的自我測試是 MBIST。',
        en: 'See Ch 12: Scan chains turn sequential logic into a controllable, observable combinational test, so ATPG can screen manufacturing faults with high coverage. Functional bugs remain the job of verification, and memory self-test is MBIST.',
      },
    },
    {
      pillar: 'P3', chapters: ['ch10', 'ch11'], order: [0, 1, 2], answer: 0,
      q: { zh: '為何 Formal Verification 與 UVM 模擬在先進 SoC 驗證中是互補的？', en: 'Why are Formal Verification and UVM Simulation complementary in SoC verification?' },
      options: {
        zh: ['Formal 窮舉證明控制邏輯，UVM 涵蓋長週期系統情境', 'Formal 負責長週期系統情境，UVM 負責窮舉整個狀態空間', 'Formal 檢查合成後網表的時序，UVM 檢查 RTL 的功能'],
        en: ['Formal proves control logic exhaustively; UVM covers long system scenarios', 'Formal runs long system scenarios; UVM enumerates the whole state space', 'Formal checks the timing of the synthesized netlist; UVM checks RTL function'],
      },
      explain: {
        zh: '詳見 Ch 10 與 Ch 11：Formal 證明仲裁器/FIFO/LEC，UVM 驗證端到端系統資料流。Formal 的狀態空間會隨深度爆炸，不適合長週期情境；時序由 STA 檢查。',
        en: 'See Ch 10 & Ch 11: Formal proves arbiters/FIFOs/LEC while UVM covers system-level transactions. The formal state space explodes with depth, so it does not suit long scenarios; timing is checked by STA.',
      },
    },
    {
      pillar: 'P4', chapters: ['ch14'], order: [0, 2, 1], answer: 1,
      q: { zh: '關於 STA 中的 Hold Time 違規，下列哪一項正確？', en: 'Which statement about STA Hold Time violations is correct?' },
      options: {
        zh: ['降低時脈頻率就能修復，因為每個週期變長了', '與時脈週期無關，流片前須加延遲緩衝器或調整偏斜', '在 SS Corner 最嚴重，因為此時元件與連線延遲都最大'],
        en: ['Lowering the clock frequency fixes them, because every cycle gets longer', 'They do not depend on T_clk; add delay buffers or adjust skew before tape-out', 'They are worst at the SS corner, because cell and wire delays are largest there'],
      },
      explain: {
        zh: '詳見 Ch 14：Hold 為 0-cycle 檢查且通常在 FF Corner 最嚴峻，流片後無法降頻補救。',
        en: 'See Ch 14: Hold is a 0-cycle check (usually worst at the FF corner); silicon with hold failures fails at any frequency.',
      },
    },
    {
      pillar: 'P4', chapters: ['ch16'], order: [2, 0, 1], answer: 0,
      q: { zh: '動態 IR Drop 過大為何會直接引發晶片功能失效？', en: 'Why can excessive dynamic IR Drop cause functional silicon failure?' },
      options: {
        zh: ['局部電壓下降使元件變慢，原本收斂的路徑變成違規', '供電金屬線被大電流逐漸沖斷，使電源域永久失去供電', '局部電壓下降使元件變快，短路徑因此出現 Setup 違規'],
        en: ['Local supply droop slows cells, so paths that met timing now fail', 'High current gradually breaks the power metal, so the domain loses supply for good', 'Local supply droop speeds up cells, so short paths now fail setup'],
      },
      explain: {
        zh: '詳見 Ch 16：壓降會增加元件與時脈延遲，使通過 STA 的路徑在實機違規；需透過 Power Grid 強化、Decap 與 IR-Aware STA 聯動簽核解決。金屬線被電流逐漸沖斷是電遷移（EM），屬於長期可靠度問題。',
        en: 'See Ch 16: Droop adds cell and clock delay, so STA-clean paths fail on silicon. It is mitigated via power grid reinforcement, decaps, and IR-aware STA signoff. Metal worn away by current is electromigration (EM), a long-term reliability problem.',
      },
    },
    {
      pillar: 'P5', chapters: ['ch17', 'ch20'], order: [1, 2, 0], answer: 1,
      q: { zh: '類比客製佈局為何採用 Common-Centroid 與 Dummy 元件？', en: 'Why do analog layouts use Common-Centroid and Dummy devices?' },
      options: {
        zh: ['縮小匹配元件的總面積，並降低閘極的寄生電容', '抵銷線性梯度，並讓邊緣元件的蝕刻環境一致', '隔離基板雜訊，並避免寄生 PNPN 結構導通'],
        en: ['Shrink the matched devices and lower their gate parasitic capacitance', 'Cancel linear gradients and give edge devices the same etch surroundings', 'Block substrate noise and keep the parasitic PNPN structure from turning on'],
      },
      explain: {
        zh: '詳見 Ch 17 與 Ch 20：類比差動對與電流鏡高度依賴元件匹配以壓低輸入偏移。Common-Centroid 與 Dummy 反而會增加面積；隔離基板雜訊與防止 Latch-up 靠的是 Guard Ring。',
        en: 'See Ch 17 & Ch 20: Cancels gradients and boundary effects to minimize offset and mismatch. Both techniques cost extra area; substrate isolation and latch-up protection come from guard rings.',
      },
    },
    {
      pillar: 'P5', chapters: ['ch20'], order: [2, 1, 0], answer: 0,
      q: { zh: '依 Pelgrom 定律，要將隨機 Vth 失配標準差縮小一半，面積 W·L 須如何調整？', en: 'By Pelgrom’s law, how must W·L area change to halve random Vth mismatch?' },
      options: {
        zh: ['放大為 4 倍', '放大為 2 倍', '放大為 √2 倍'],
        en: ['Increase area by 4x', 'Increase area by 2x', 'Increase area by √2x'],
      },
      explain: {
        zh: '詳見 Ch 20：失配與 1/√(W·L) 成正比，σ 減半需 4x 面積。',
        en: 'See Ch 20: Mismatch scales as 1/√(W·L), so halving σ requires 4x area.',
      },
    },
    {
      pillar: 'P6', chapters: ['ch23'], order: [0, 1, 2], answer: 1,
      q: { zh: '矽後驗證繪製 Shmoo Plot（V_DD vs. 頻率）的主要目的為何？', en: 'What is the main purpose of a Shmoo Plot (VDD vs. frequency) in Silicon Bring-Up?' },
      options: {
        zh: ['量測各腳位的漏電流，篩出受 ESD 損傷的晶片', '找出可工作的電壓與頻率範圍，並辨識失效特徵', '統計整片晶圓的良品分布，找出製程偏移的區域'],
        en: ['Measure pin leakage currents and screen out chips damaged by ESD', 'Find the working voltage and frequency range and recognize failure signatures', 'Map good dies across the wafer and locate areas of process drift'],
      },
      explain: {
        zh: '詳見 Ch 23：Shmoo 牆與凹洞能清楚區分時序、Hold 與供電雜訊問題。整片晶圓的良品分布看的是 Wafer Map。',
        en: 'See Ch 23: Shmoo walls and holes pinpoint timing, hold, and power-delivery failures. Good-die distribution across a wafer is read from the wafer map.',
      },
    },
    {
      pillar: 'P6', chapters: ['ch22'], order: [0, 1, 2], answer: 0,
      q: { zh: '量產測試為何須在封裝前先做 Wafer Sort（CP）？', en: 'Why is Wafer Sort (CP) performed before packaging and Final Test?' },
      options: {
        zh: ['先剔除不良晶粒，避免浪費後續封裝成本', '封裝後無法再量測電性，只能在晶圓階段測試', 'CP 能涵蓋全部規格，通過後就不必再做 FT'],
        en: ['Rejects bad dies early, so no packaging cost is spent on them', 'Packaged parts can no longer be measured, so all testing happens on the wafer', 'CP covers every specification, so parts that pass can skip Final Test'],
      },
      explain: {
        zh: '詳見 Ch 22：KGD（已知良裸晶）是 CoWoS 與多晶片封裝良率與成本關鍵防線，CP 也即時回饋晶圓良率圖。封裝後仍要做 FT，因為封裝本身會引入缺陷，高速項目也多在封裝後量測。',
        en: 'See Ch 22: Known Good Die (KGD) screening prevents compounding multi-die assembly loss, and CP feeds back the wafer yield map. Final Test is still needed: packaging adds its own defects, and most high-speed tests run on packaged parts.',
      },
    },
    {
      pillar: 'P1', chapters: ['ch03'], answer: 1,
      q: { zh: 'L1 命中 4 cycles、缺失率 5%；L2 存取 14 cycles、局部缺失率 20%；DRAM 180 cycles。平均記憶體存取時間（AMAT）為何？', en: 'L1 hits in 4 cycles with a 5% miss rate; L2 takes 14 cycles with a 20% local miss rate; DRAM takes 180 cycles. What is the average memory access time (AMAT)?' },
      options: {
        zh: ['5.8 cycles', '6.5 cycles', '40.7 cycles'],
        en: ['5.8 cycles', '6.5 cycles', '40.7 cycles'],
      },
      explain: {
        zh: '詳見 Ch 03：AMAT = 4 + 0.05 × (14 + 0.20 × 180) = 6.5 cycles。算成 5.8 是漏了 L2 的存取時間；算成 40.7 是把 L2 的局部缺失率 20% 當成占全部存取的比例。',
        en: 'See Ch 03: AMAT = 4 + 0.05 × (14 + 0.20 × 180) = 6.5 cycles. Getting 5.8 means the L2 access time was left out; getting 40.7 means applying the 20% local L2 miss rate to all accesses.',
      },
    },
    {
      pillar: 'P1', chapters: ['ch04'], answer: 0,
      q: { zh: '某任務純軟體需 120 μs。改用加速器後：驅動設定 8 μs、DMA 搬移 10 μs、硬體運算 6 μs、中斷與喚醒 16 μs。實際加速比為何？', en: 'A task takes 120 μs in software. On an accelerator: 8 μs driver setup, 10 μs DMA, 6 μs compute, 16 μs interrupt and wake-up. What is the effective speedup?' },
      options: {
        zh: ['3 倍', '7.5 倍', '20 倍'],
        en: ['3x', '7.5x', '20x'],
      },
      explain: {
        zh: '詳見 Ch 04：120 / (8 + 10 + 6 + 16) = 3 倍。20 倍只算硬體運算，7.5 倍漏了設定與中斷開銷；把多筆任務合併提交，才能分攤這些固定開銷。',
        en: 'See Ch 04: 120 / (8 + 10 + 6 + 16) = 3x. The 20x figure counts compute only, and 7.5x leaves out setup and interrupt overhead; batching tasks spreads those fixed costs.',
      },
    },
    {
      pillar: 'P2', chapters: ['ch05'], answer: 2,
      q: { zh: '兩個正反器直接相連：t_cq,min = 18 ps、t_hold = 15 ps，接收端時脈晚到 35 ps。Hold 裕度為何？', en: 'Two flip-flops connect directly: t_cq,min = 18 ps, t_hold = 15 ps, and the capture clock arrives 35 ps late. What is the hold slack?' },
      options: {
        zh: ['+38 ps', '+3 ps', '−32 ps'],
        en: ['+38 ps', '+3 ps', '−32 ps'],
      },
      explain: {
        zh: '詳見 Ch 05：Hold 裕度 = 18 − 15 − 35 = −32 ps，須插入延遲緩衝器。接收端時脈晚到對 Setup 有利，對 Hold 不利；算成 +38 是把偏斜的正負號弄反，算成 +3 是漏了偏斜。',
        en: 'See Ch 05: Hold slack = 18 − 15 − 35 = −32 ps, so delay buffers are needed. A late capture clock helps setup but hurts hold; +38 has the skew sign reversed, and +3 leaves the skew out.',
      },
    },
    {
      pillar: 'P2', chapters: ['ch06'], answer: 0,
      q: { zh: '總組合延遲 3.2 ns、每級正反器開銷 0.2 ns 的資料路徑，均勻切成 4 級管線後，時脈週期與總延遲為何？', en: 'A datapath has 3.2 ns of combinational delay and 0.2 ns of register overhead per stage. Split evenly into 4 pipeline stages, what are the clock period and total latency?' },
      options: {
        zh: ['週期 1.0 ns，總延遲 4.0 ns', '週期 0.85 ns，總延遲 3.4 ns', '週期 0.8 ns，總延遲 3.2 ns'],
        en: ['Period 1.0 ns, latency 4.0 ns', 'Period 0.85 ns, latency 3.4 ns', 'Period 0.8 ns, latency 3.2 ns'],
      },
      explain: {
        zh: '詳見 Ch 06：週期 = 3.2 / 4 + 0.2 = 1.0 ns，總延遲 = 4 × 1.0 = 4.0 ns。每一級都要付一次正反器開銷，所以管線化提高吞吐量，但總延遲會變長。',
        en: 'See Ch 06: Period = 3.2 / 4 + 0.2 = 1.0 ns; latency = 4 × 1.0 = 4.0 ns. Every stage pays the register overhead once, so pipelining raises throughput but lengthens total latency.',
      },
    },
    {
      pillar: 'P3', chapters: ['ch09'], answer: 1,
      q: { zh: '模擬中斷言 A |-> B 的前提 A 從未成立，報告會如何判定？', en: 'In a simulation the antecedent A of the assertion A |-> B never occurs. How is it reported?' },
      options: {
        zh: ['判定為失敗，因為 B 從來沒有被檢查到', '判定為通過，須另外確認 A 曾經發生', '判定為未定值（X），模擬器會停止並要求補上激勵'],
        en: ['As a failure, because B was never checked', 'As a pass, so a cover property must confirm that A occurred', 'As unknown (X); the simulator stops and asks for more stimulus'],
      },
      explain: {
        zh: '詳見 Ch 09：這是空洞通過（Vacuous Pass）。斷言全數通過不代表已驗證，每條關鍵斷言都要搭配 cover property，並把零觸發的斷言列為簽核阻擋項。',
        en: 'See Ch 09: This is a vacuous pass. A report full of passing assertions does not prove anything was exercised, so pair every key assertion with a cover property and block signoff on assertions that never triggered.',
      },
    },
    {
      pillar: 'P4', chapters: ['ch13'], answer: 0,
      q: { zh: '對一條路徑只設 set_multicycle_path 2 -setup，沒有設對應的 -hold，會發生什麼事？', en: 'A path gets set_multicycle_path 2 -setup without the matching -hold. What happens?' },
      options: {
        zh: ['Hold 檢查晚一個週期而過嚴，出現大量假性違規', 'Hold 檢查自動放寬一個週期，真實違規因此被遮蔽', '該路徑移出檢查，Setup 與 Hold 都不再分析'],
        en: ['The hold check moves one cycle later and becomes too strict, giving false violations', 'The hold check relaxes by one cycle automatically, so real violations are hidden', 'The path leaves the analysis, so neither setup nor hold is checked any more'],
      },
      explain: {
        zh: '詳見 Ch 13：Hold 檢查預設跟著 Setup 的擷取緣移動，所以要再設 set_multicycle_path 1 -hold 移回原位；否則工具會為假性違規插入多餘的緩衝器。完全移出檢查的是 set_false_path。',
        en: 'See Ch 13: The hold check follows the setup capture edge by default, so set_multicycle_path 1 -hold is needed to move it back; otherwise the tool inserts needless buffers for false violations. It is set_false_path that removes a path from analysis.',
      },
    },
    {
      pillar: 'P4', chapters: ['ch15'], answer: 1,
      q: { zh: '一條 1 mm 導線的本徵 RC 延遲為 200 ps。在正中央插入一顆延遲 25 ps 的 Repeater，總延遲約為多少？', en: 'A 1 mm wire has 200 ps of intrinsic RC delay. With one 25 ps repeater inserted at its midpoint, what is the total delay?' },
      options: {
        zh: ['75 ps', '125 ps', '225 ps'],
        en: ['75 ps', '125 ps', '225 ps'],
      },
      explain: {
        zh: '詳見 Ch 15：導線延遲與長度平方成正比，每段長度減半後延遲降為 50 ps，兩段合計 100 ps，加上 Repeater 25 ps 為 125 ps。算成 75 是只算一段，算成 225 是以為切段不會縮短導線延遲。',
        en: 'See Ch 15: Wire delay grows with length squared, so each half-length segment takes 50 ps; two segments plus the 25 ps repeater give 125 ps. Getting 75 counts one segment only, and 225 assumes that splitting does not shorten the wire delay.',
      },
    },
    {
      pillar: 'P5', chapters: ['ch18'], answer: 2,
      q: { zh: 'PLL 的迴路頻寬設得過窄，會造成什麼結果？', en: 'What happens when the loop bandwidth of a PLL is set too narrow?' },
      options: {
        zh: ['參考時脈雜訊與 Spur 更容易傳到輸出，抖動變大', '鎖定後的輸出頻率會偏離參考頻率的 N 倍', 'VCO 低頻相位雜訊壓不下來，鎖定時間也變長'],
        en: ['More reference noise and spurs reach the output, so jitter grows', 'After lock, the output frequency drifts away from N times the reference', 'Low-frequency VCO phase noise is poorly suppressed and lock takes longer'],
      },
      explain: {
        zh: '詳見 Ch 18：迴路對參考雜訊是低通，對 VCO 雜訊是高通。頻寬過窄壓不住 VCO 雜訊，過寬則讓參考雜訊與 Spur 通過。只要鎖定，平均輸出頻率就是參考頻率的 N 倍。',
        en: 'See Ch 18: The loop is low-pass for reference noise and high-pass for VCO noise. Too narrow leaves VCO noise in place; too wide lets reference noise and spurs through. While locked, the average output frequency is N times the reference.',
      },
    },
    {
      pillar: 'P5', chapters: ['ch19'], answer: 0,
      q: { zh: '一顆 12-bit ADC 實測 SINAD = 68.0 dB，有效位元數（ENOB）約為多少？', en: 'A 12-bit ADC measures SINAD = 68.0 dB. What is its effective number of bits (ENOB)?' },
      options: {
        zh: ['11.0 bits', '11.3 bits', '12.0 bits'],
        en: ['11.0 bits', '11.3 bits', '12.0 bits'],
      },
      explain: {
        zh: '詳見 Ch 19：ENOB = (68.0 − 1.76) / 6.02 ≈ 11.0 bits。算成 11.3 是漏減 1.76 dB；12 bits 是標稱解析度，實測雜訊與失真會讓有效位元數更低。',
        en: 'See Ch 19: ENOB = (68.0 − 1.76) / 6.02 ≈ 11.0 bits. Getting 11.3 means the 1.76 dB term was left out; 12 bits is the nominal resolution, and measured noise and distortion lower the effective figure.',
      },
    },
    {
      pillar: 'P6', chapters: ['ch24'], answer: 2,
      q: { zh: 'AI 工具產生了一份 SDC 約束，時序報告也全部通過。進入簽核前還需要什麼？', en: 'An AI tool generated the SDC constraints, and the timing report is clean. What is still needed before signoff?' },
      options: {
        zh: ['不需再檢查，時序全部通過已證明約束正確', '換另一個 AI 模型再產生一份，兩份內容一致即可', '逐條審查例外路徑，並用確定性工具檢查約束'],
        en: ['Nothing more; a clean timing report proves the constraints are right', 'A second set from another AI model; matching results are enough', 'A review of every timing exception, plus a deterministic constraint check'],
      },
      explain: {
        zh: '詳見 Ch 24：錯誤的 False Path 會把違規移出報告，所以報告通過不能證明約束正確。AI 負責探索與加速，簽核仍須靠人工審查與確定性工具。',
        en: 'See Ch 24: A wrong false path removes violations from the report, so a clean report cannot prove the constraints. AI speeds up exploration; signoff still rests on human review and deterministic tools.',
      },
    },
    // Taken from the debug cases; shown ahead of the case instead of at the end of the chapter
    {
      pillar: 'P2', chapters: ['ch07'], isCase: true, answer: 1,
      q: { zh: '壓力測試中，12-bit 狀態匯流排跨時脈域後，約每百萬次出現一次錯誤的值。CDC 報告指出位元間偏斜 1.4 ns，超過上限 1.25 ns。最可能的根本原因是什麼？', en: 'In stress tests, a 12-bit status bus shows a wrong value about once per million transfers after a clock-domain crossing. The CDC report lists 1.4 ns of skew between bits, above the 1.25 ns limit. What is the most likely root cause?' },
      options: {
        zh: ['同步器只有兩級，亞穩態來不及收斂', '各位元各自同步，不會在同一拍到齊', '目的端時脈較慢，有些狀態值沒有取樣到'],
        en: ['The synchronizers have only two stages, too few to settle', 'Each bit is synchronized on its own, so bits arrive in different cycles', 'The destination clock is slower, so some status values are never sampled'],
      },
      explain: {
        zh: '詳見 Ch 07 除錯案例：線索是位元之間的偏斜。二進位匯流排逐位過同步器，各位元早晚差一拍，就會組成從未送出的值。加長同步器只能降低單一位元的亞穩態機率；漏取樣只會少看到幾個值，不會產生錯誤的值。',
        en: 'See the Ch 07 debug case: the clue is the skew between bits. When each bit of a binary bus has its own synchronizer, bits land a cycle apart and form a value that was never sent. More stages only lower the metastability risk of a single bit, and missed samples skip values without creating wrong ones.',
      },
    },
    {
      pillar: 'P3', chapters: ['ch09'], isCase: true, answer: 0,
      q: { zh: '2,400 組回歸全部通過、斷言零失敗，矽片卻在連續封包時遺失尾拍。斷言報告中，檢查尾拍的斷言有 14,820 次「停用」、0 次非空真通過。最可能的根本原因是什麼？', en: 'All 2,400 regression tests pass with zero assertion failures, yet silicon drops the last beat of back-to-back packets. In the report, the assertion that checks this beat shows 14,820 disabled attempts and 0 non-vacuous passes. What is the most likely root cause?' },
      options: {
        zh: ['disable iff 的重置極性寫反，等於沒有檢查', '測試沒有送出封包，斷言的前提一直沒有成立', '斷言失敗被改成只發警告，回歸仍算通過'],
        en: ['The reset polarity in disable iff is inverted, so nothing was checked', 'The tests sent no packets, so the assertion never saw its antecedent', 'Assertion failures were downgraded to warnings, so the tests still passed'],
      },
      explain: {
        zh: '詳見 Ch 09 除錯案例：「停用」表示 disable iff 的條件成立，那一次不評估。前提沒有成立會記為空真通過，不是停用；只發警告時，報告仍會有失敗次數。所以零失敗之外，還要看非空真通過的次數。',
        en: 'See the Ch 09 debug case: "disabled" means the disable iff condition held, so the attempt was not evaluated. A missing antecedent counts as a vacuous pass, not as disabled, and a failure reduced to a warning would still be counted as a failure. Zero failures means little without non-vacuous passes.',
      },
    },
    {
      pillar: 'P3', chapters: ['ch11'], isCase: true, answer: 2,
      q: { zh: '手動 ECO 新增了重置暫存器。LEC 回報等價，硬體模擬卻在重置階段出錯；日誌裡有 2 個未映射關鍵點，名稱正是新增的暫存器。最可能的根本原因是什麼？', en: 'A manual ECO added reset registers. LEC reports equivalence, but emulation fails during reset. The log contains 2 unmapped key points, named after the new registers. What is the most likely root cause?' },
      options: {
        zh: ['比對時漏設 test_mode=0，兩邊處在不同的功能模式', '合成把未定義的 X 值固定成常數，兩邊功能因此不同', '過寬的忽略規則，把新暫存器排除在比對之外'],
        en: ['test_mode=0 was not set, so the two sides ran in different functional modes', 'Synthesis turned undefined X values into constants, so the functions differ', 'An overly broad ignore rule left the new registers out of the comparison'],
      },
      explain: {
        zh: '詳見 Ch 11 除錯案例：未映射的點沒有比對過，「等價」只代表其餘的點等價。漏設測試模式或 X 值差異，通常會以不匹配點的形式出現，不會讓新暫存器從比對中消失。簽核時要確認未映射點為零。',
        en: 'See the Ch 11 debug case: unmapped points were never compared, so "equivalent" covers only the others. A missing test-mode constant or an X-value difference usually shows up as non-equivalent points; it does not make new registers drop out of the comparison. Signoff needs zero unmapped points.',
      },
    },
    {
      pillar: 'P4', chapters: ['ch13'], isCase: true, answer: 0,
      q: { zh: '合成與 STA 都是零違規，矽片跑 1.25 GHz 全速測試卻失敗。出錯路徑介於同一個 PLL 產生的兩個時脈之間，訊號 1040 ps 才到達，可用視窗只有 800 ps。最可能的根本原因是什麼？', en: 'Synthesis and STA report zero violations, yet silicon fails at-speed test at 1.25 GHz. The failing path runs between two clocks from the same PLL; data arrives at 1040 ps and the window is 800 ps. What is the most likely root cause?' },
      options: {
        zh: ['過寬的 False Path 把這條路徑移出檢查', '兩個時脈互不同步，路徑上缺少 CDC 同步器', '元件庫的慢速角點太樂觀，低估了路徑延遲'],
        en: ['An over-broad false path removed this path from the checks', 'The two clocks are asynchronous and the path lacks a CDC synchronizer', 'The slow-corner library is too optimistic and underestimates the path delay'],
      },
      explain: {
        zh: '詳見 Ch 13 除錯案例：超出視窗 240 ps 卻沒有列為違規，代表工具根本沒有檢查。同一個 PLL 產生的時脈彼此同步，不能用整組 set_false_path 排除。若只是角點太樂觀，差距通常不會這麼大，路徑也仍會列在報告裡。',
        en: 'See the Ch 13 debug case: a path 240 ps over its window that raises no violation was never checked. Clocks from one PLL are synchronous, so a clock-pair set_false_path must not cover them. An optimistic corner rarely explains a gap this large, and the path would still be in the report.',
      },
    },
    {
      pillar: 'P4', chapters: ['ch14'], isCase: true, answer: 2,
      q: { zh: '一條 2.2 GHz 路徑在 P&R 估算時還有 +12 ps 餘裕，在 SSG、125 °C 簽核時變成 −28 ps。報告列出 +22 ps 的 SI delta-delay，另有 18 ps 的 POCV 變異。變差最多的那一項，最可能的根本原因是什麼？', en: 'A 2.2 GHz path had +12 ps of slack in P&R but shows −28 ps at signoff (SSG, 125 °C). The report lists +22 ps of SI delta-delay and 18 ps of POCV variation. What is the most likely root cause of the larger item?' },
      options: {
        zh: ['時脈樹偏斜過大，擷取時脈提早到達', '溫度反轉使臨界電壓升高，驅動電流不足', '長距離平行的鄰線反向切換，拖慢了訊號'],
        en: ['Excessive clock-tree skew makes the capture clock arrive early', 'Temperature inversion raises the threshold voltage and weakens the drive', 'Long parallel neighbors switching the other way slow the signal'],
      },
      explain: {
        zh: '詳見 Ch 14 除錯案例：SI delta-delay 指的就是串擾。鄰線反向切換時，耦合電容的影響加倍（Miller 效應），Setup 路徑因此變慢。偏斜會列在時脈路徑；溫度反轉在低溫角點才明顯，而這裡是 125 °C。',
        en: 'See the Ch 14 debug case: SI delta-delay is crosstalk. When neighbors switch the other way, the coupling capacitance counts about twice (the Miller effect), which slows a setup path. Skew would appear in the clock path, and temperature inversion matters at cold corners, not at 125 °C.',
      },
    },
    {
      pillar: 'P4', chapters: ['ch16'], isCase: true, answer: 1,
      q: { zh: 'NPU 峰值切換時，某處電壓下降 106 mV（14.1%，上限 8%）；同一處的時脈閘控叢集旁，電源通孔的電流密度達上限的 1.45 倍。最可能的根本原因是什麼？', en: 'When the NPU toggles at its peak, one spot droops by 106 mV (14.1%; the limit is 8%). Beside the clock-gating cluster at that spot, power vias carry 1.45 times the current-density limit. What is the most likely root cause?' },
      options: {
        zh: ['整顆晶片的電源網格太疏，靜態壓降過大', '高切換單元擠在一起，去耦電容與通孔不足', '封裝電感與晶片電容共振，整個電源域一起擺盪'],
        en: ['The power grid is too sparse across the chip, so static IR drop is high', 'High-activity cells are packed together with too little decap and too few vias', 'Package inductance resonates with die capacitance, so the whole domain swings'],
      },
      explain: {
        zh: '詳見 Ch 16 除錯案例：異常只在峰值切換時出現，而且壓降與電遷移集中在同一處，指向局部的電流瓶頸。網格太疏時，其他區域與靜態壓降也會超標；封裝共振會影響整個電源域。',
        en: 'See the Ch 16 debug case: the problem appears only at peak toggling, and droop and electromigration share one spot, which points to a local current bottleneck. A sparse grid would also fail static IR drop elsewhere, and package resonance would affect the whole domain.',
      },
    },
    {
      pillar: 'P5', chapters: ['ch20'], isCase: true, answer: 0,
      q: { zh: '16 MB SRAM 讀取到 0.58 V 仍正常，寫入卻在 0.71 V 就開始失敗，而且出現在慢 NMOS、快 PMOS 的 −40 °C 角落。最可能的根本原因是什麼？', en: 'A 16 MB SRAM reads correctly down to 0.58 V, but writes start failing at 0.71 V, in the slow-NMOS, fast-PMOS corner at −40 °C. What is the most likely root cause?' },
      options: {
        zh: ['上拉 PMOS 勝過存取 NMOS，又沒有寫入輔助', '感測放大器失配過大，把正確的資料讀成錯的', '下拉 NMOS 太弱，讀取時位元胞的資料被翻轉'],
        en: ['The pull-up PMOS beats the access NMOS, and there is no write assist', 'Sense-amplifier mismatch is too large, so correct data is read wrongly', 'The pull-down NMOS is too weak, so reading a cell flips its data'],
      },
      explain: {
        zh: '詳見 Ch 20 除錯案例：寫入時，存取 NMOS 要勝過上拉 PMOS 才能把節點拉低，慢 NMOS、快 PMOS 正好相反。感測放大器失配與讀取干擾都會先在讀取時失敗，但這裡讀取到 0.58 V 仍正常。',
        en: 'See the Ch 20 debug case: to write a cell, the access NMOS must beat the pull-up PMOS, and a slow-NMOS, fast-PMOS corner works against that. Sense-amplifier mismatch and read disturb would show up in reads first, but reads still work at 0.58 V.',
      },
    },
    {
      pillar: 'P6', chapters: ['ch21'], isCase: true, answer: 1,
      q: { zh: '16 GT/s 的 UCIe 通道模擬中，外緣通道的眼高跌破 32 mV。該通道插入損耗 −5.8 dB，遠端串擾 −24 dB，規格要求不高於 −30 dB。最可能的根本原因是什麼？', en: 'In simulation of a 16 GT/s UCIe link, the outer lanes drop below 32 mV of eye height. Such a lane shows −5.8 dB of insertion loss and −24 dB of far-end crosstalk, where the limit is −30 dB. What is the most likely root cause?' },
      options: {
        zh: ['通道走線太長，插入損耗把訊號衰減掉', '外緣走線缺少交錯的接地線，互相干擾', '角落微凸塊因翹曲而裂開，接觸電阻變大'],
        en: ['The lanes are too long, so insertion loss removes the signal', 'The outer lanes lack interleaved ground wires and disturb each other', 'Corner micro-bumps cracked from warpage, raising contact resistance'],
      },
      explain: {
        zh: '詳見 Ch 21 除錯案例：超出規格的是遠端串擾，而且發生在外緣通道，那裡正好沒有配置交錯接地。若主因是長度造成的損耗，等長的內側通道也會一起變差。微凸塊疲勞是同一案例的另一個問題，要經過多次溫度循環才會出現。',
        en: 'See the Ch 21 debug case: the item outside its limit is far-end crosstalk, and it occurs on the outer lanes, where the interleaved ground wires were left out. Loss from length would also hurt the inner lanes of equal length. Micro-bump fatigue is a separate problem in the same case and needs many thermal cycles to appear.',
      },
    },
  ];
})(window);
