# IC Design Front-End EDA 工具鏈深度研究報告（Track 1）

- **研究範疇**：數位 IC 設計前端（Front-End）七大核心階段之業界標準工具（Golden Standard）、三大商業 EDA 陣營（Synopsys、Cadence、Siemens EDA）與主流開源工具（Verilator、Yosys、Verible 等）格局分析
- **適用版本**：IC Design Knowledge Hub v1.2.0
- **產出資料檔**：`frontend-toolchain.json`
- **合規與來源紀律**：僅納入國際主流商業 EDA 供應商與開源社群工具，排除所有中系工具與來源；所有關鍵主張均附實測可存取之官方或權威產業連結並標示信心等級（高／中／低）。

---

## 總覽矩陣：數位前端七大階段 Golden Standard

| 順序 | 前端階段 | 對應章節 | Golden Standard（業界主流標準） | 信心等級 |
|---:|---|---|---|---|
| 1 | 系統架構探索、虛擬原型與高階合成（ESL） | ch02, ch03, ch04 | Synopsys Platform Architect & Virtualizer；Siemens Catapult HLS（HLS 細分市場） | 高 |
| 2 | RTL 靜態檢查（Lint）、CDC/RDC 與低功耗意圖（UPF） | ch05, ch06, ch07, ch08, ch11 | Synopsys VC SpyGlass（Lint/CDC/RDC）& VC LP；Cadence Jasper Superlint / CDC | 高 |
| 3 | 功能模擬（Simulation）與波形除錯（Waveform Debug） | ch09, ch10 | Synopsys VCS + Verdi（波形除錯事實標準）；Cadence Xcelium + Verisium Debug | 高 |
| 4 | 形式驗證（Formal Verification）與邏輯等價性檢查（LEC） | ch09, ch11 | Cadence Jasper（屬性形式驗證）& Conformal LEC；Synopsys Formality（LEC 雙雄） | 高 |
| 5 | 硬體加速模擬（Emulation）與 FPGA 原型驗證（Prototyping） | ch04, ch12 | Cadence Palladium Z 系列 + Protium；Synopsys ZeBu + HAPS；Siemens Veloce Strato | 高 |
| 6 | 可測性設計（DFT / ATPG / MBIST / IJTAG） | ch12, ch22 | Siemens EDA Tessent（EDT / ATPG / MBIST / IJTAG 絕對主導） | 高 |
| 7 | 邏輯合成（Logic Synthesis / RTL-to-Gate） | ch06, ch08, ch13 | Synopsys Design Compiler NXT / Fusion Compiler；Cadence Genus Synthesis Solution | 高 |

---

## 階段 1：系統架構探索、虛擬原型與高階合成（ESL）

- **對應章節**：`ch02`, `ch03`, `ch04`
- **信心等級**：高
- **Golden Standard**：Synopsys Platform Architect & Virtualizer（虛擬原型與架構效能建模）；Siemens Catapult HLS（C++/SystemC 高階合成）

### 產業格局與主導地位分析
在先進 SoC 與多晶片（Multi-Die / Chiplet）設計中，晶片流片前 12 至 18 個月即須展開軟硬體協同設計（Shift-Left）。Synopsys 以 [Platform Architect](https://www.synopsys.com/verification/virtual-prototyping/platform-architect.html) 承接 SystemC/TLM-2.0 交易層級的互連頻寬、記憶體延遲與功耗效能分析，並以 [Virtualizer](https://www.synopsys.com/zh-tw/verification/virtual-prototyping.html) 建構虛擬原型開發套件（VDK），在車用電子（Automotive SoC）與大型行動處理器生態中長期居於主導地位。Cadence 則透過 [Helium Virtual and Hybrid Studio](https://www.cadence.com/en_US/home/explore/virtual-platform.html) 主打虛擬平台與 Palladium／Protium 硬體加速器的混合執行（Hybrid Prototyping），搭配 Perspec System Verifier 進行圖形化系統情境產生。在演算法硬體加速器的高階合成（HLS）領域，[Siemens Catapult HLS](https://www.siemens.com/en-us/products/ic/ic-design/high-level-synthesis-and-verification-platform/) 憑藉 C++/SystemC 至 RTL 的成熟 PPA 最佳化與等價驗證流程（搭配 SLEC），成為影像處理、AI 加速器與通訊演算法團隊的標竿工具。開源社群則以 Accellera SystemC 參考實作、QEMU 與 gem5 支援早期架構模擬與韌體開發。

### 主要交付產物
`.cpp`、`.h`（SystemC / TLM-2.0）、`.ipxact`（IEEE 1685）、虛擬原型套件（VDK）、架構效能與 PPA 預算報表。

---

## 階段 2：RTL 靜態檢查（Lint）、CDC/RDC 與低功耗意圖（UPF）

- **對應章節**：`ch05`, `ch06`, `ch07`, `ch08`, `ch11`
- **信心等級**：高
- **Golden Standard**：Synopsys VC SpyGlass（Lint / CDC / RDC）& VC LP；Cadence Jasper Superlint / CDC

### 產業格局與主導地位分析
RTL 簽核（RTL Signoff）的核心目標是在進入合成與動態模擬前，以靜態結構與輕量形式引擎消除不可合成語法、FSM 死結、跨時脈域（CDC）與非同步重置域（RDC）亞穩態風險，以及 IEEE 1801（UPF）多電源域隔離與電位轉換錯誤。[Synopsys VC SpyGlass](https://www.synopsys.com/zh-tw/verification/static-and-formal-verification/vc-spyglass.html) 承襲原 Atrenta SpyGlass 的深厚規則庫與主流晶圓廠／IP 供應商簽核認證，搭配 [VC SpyGlass CDC](https://www.synopsys.com/zh-tw/verification/static-and-formal-verification/vc-spyglass/vc-spyglass-cdc.html) 與 [VC LP](https://www.synopsys.com/verification/static-and-formal-verification.html) 形成最普及的 RTL 靜態與低功耗驗證標準，並導入機器學習雜訊抑制與根因分析（RCA）。[Cadence Jasper Static Verification Apps](https://www.cadence.com/en_US/home/tools/system-design-and-verification/formal-and-static-verification/jasper-static-verification-apps.html)（含 Superlint、CDC、RDC Apps）以原生形式引擎降低偽違規（False Violations），於深度形式簽核團隊具高黏著度。Siemens EDA 則提供 [Questa One CDC/RDC](https://www.siemens.com/en-us/products/ic/questa-one/design-solutions/clock-domain-crossing/) 與 Questa Lint，原生解析 RTL 與 UPF 並自動產生同步器協定斷言。開源領域中，由 CHIPS Alliance 維護的 [Verible](https://github.com/chipsalliance/verible) 提供高相容性的 SystemVerilog 語法風格檢查（Style Lint）、格式化與 LSP 支援，與 Verilator 內建 Lint 形成現代 CI 流程的輕量防線。

### 主要交付產物
`.sv` / `.v`、`.upf`（IEEE 1801）、`.sgdc`（SpyGlass Design Constraints）、`.waiver`（核准豁免檔）、Lint / CDC / RDC / LP Signoff 報告。

---

## 階段 3：功能模擬（Simulation）與波形除錯（Waveform Debug）

- **對應章節**：`ch09`, `ch10`
- **信心等級**：高
- **Golden Standard**：Synopsys VCS + Verdi；Cadence Xcelium + Verisium Debug

### 產業格局與主導地位分析
依據 [2024 Wilson Research Group IC/ASIC 功能驗證趨勢報告](https://resources.sw.siemens.com/en-US/white-paper-2024-wilson-research-group-ic-asic-functional-verification-trend-report/)，功能驗證持續佔據大型 ASIC 專案過半開發工時，且 SystemVerilog 與 UVM 為壓倒性主流方法學。商業模擬器呈現三強鼎立格局：[Synopsys VCS](https://www.synopsys.com/verification/simulation/vcs.html) 以原生多核編譯架構、約束隨機求解效能與低功耗／X-Propagation 支援穩居一線 SoC 大廠首選；更重要的是 [Synopsys Verdi](https://www.synopsys.com/zh-tw/taiwan/blog/using-ai-to-debug-more-quickly-and-accurately.html) 與其 FSDB（Fast Signal Database）格式已成為全業界跨模擬器的事實波形除錯標準，即便採用其他模擬器的團隊亦常輸出 FSDB 交由 Verdi 進行原始碼、電路圖與交易層級聯動追蹤。Cadence 以多核平行架構的 Xcelium 搭配 AI 輔助的 [Verisium Debug](https://www.cadence.com/en_US/home/tools/system-design-and-verification/ai-driven-verification/verisium-debug.html) 強化失敗分群與迴歸最佳化；Siemens EDA 則以 Questa Sim 搭配 [Questa Visualizer](https://www.siemens.com/en-us/products/ic/questa-one/debug-analysis/visualizer-debug/) 支撐超大型 SoC 模擬與模擬器波形除錯。開源生態方面，[Verilator](https://github.com/verilator/verilator)（由 CHIPS Alliance 治理，詳見[官方手冊](https://www.veripool.org/ftp/verilator_doc.pdf)）將可合成 SystemVerilog 編譯為高效率多執行緒 C++/SystemC，已廣泛用於 RISC-V 核心驗證與 Cocotb 協同模擬，搭配 GTKWave 或 Surfer 檢視 FST/VCD 波形。

### 主要交付產物
`.sv`（UVM Testbench / SVA）、`.fsdb`、`.shm`、`.wlf`、`.fst` / `.vcd`、`.ucdb` / `.vdb`（覆蓋率資料庫）。

---

## 階段 4：形式驗證（Formal Verification）與邏輯等價性檢查（LEC）

- **對應章節**：`ch09`, `ch11`
- **信心等級**：高
- **Golden Standard**：Cadence Jasper（屬性形式驗證）& Conformal LEC；Synopsys Formality（LEC 雙雄）

### 產業格局與主導地位分析
本階段明確區分為「RTL 屬性形式驗證（Property / Model Checking）」與「無向量邏輯等價性檢查（LEC）」兩條關鍵簽核軸線。在屬性形式驗證領域，[Cadence Jasper](https://www.cadence.com/en_US/home/tools/system-design-and-verification/formal-and-static-verification/jasper-static-verification-apps.html)（原 JasperGold）憑藉成熟的 App 生態（FPV、Connectivity、CSR、Security、X-Prop）與高度成熟的求解器調度，長期被公認為業界第一標準；[Synopsys VC Formal](https://www.synopsys.com/verification/static-and-formal-verification/vc-formal.html) 與 Siemens Questa Formal（整合原 OneSpin 技術）亦廣泛用於協定證明、安全漏洞驗證與深層錯誤搜尋。在 RTL-to-Gate 與 Gate-to-Gate（含 ECO 與低功耗插入後）的邏輯等價性簽核領域，市場由 [Synopsys Formality](https://www.synopsys.com/glossary/what-is-equivalence-checking.html) 與 [Cadence Conformal LEC](https://www.cadence.com/en_US/home/explore/logic-equivalence-checking.html) 雙雄壟斷——前者與 Design Compiler / Fusion Compiler 的 `.svf` 指導檔無縫銜接，後者則以獨立驗證引擎與強大的 ECO 輔助能力成為大量跨供應商簽核（Cross-Vendor Signoff）團隊的首選；Siemens 則以 FormalPro 與 Questa SLEC 專精於循序與高階合成等價性檢查。開源社群則以 YosysHQ 的 SymbiYosys（sby）搭配 Z3 / Bitwuzla SMT 求解器支援中小型模組形式驗證。

### 主要交付產物
`.sva`（SystemVerilog Assertions）、`.svf`（Formality Setup Guidance）、`.do`（Conformal 腳本）、反例波形（CEX）、LEC Signoff 報告。

---

## 階段 5：硬體加速模擬（Emulation）與 FPGA 原型驗證（Prototyping）

- **對應章節**：`ch04`, `ch12`
- **信心等級**：高
- **Golden Standard**：Cadence Palladium Z 系列 + Protium；Synopsys ZeBu + HAPS；Siemens Veloce Strato

### 產業格局與主導地位分析
隨著 AI 加速器、GPU 與十億級邏輯閘 SoC 興起，軟體模擬器（Hz 級）已無法在流片前完成作業系統開機、驅動程式與真實 AI 工作負載驗證，硬體輔助驗證（HAV）遂成為高階晶片必備基礎設施（參見 [SemiEngineering 硬體模擬趨勢分析](https://semiengineering.com/whats-next-for-emulation/)）。市場由三大巨頭高度集中並形成「模擬器（高除錯可見度、快速編譯）＋ FPGA 原型（近即時 MHz 速度、軟體堆疊驗證）」雙層互補架構：Cadence 的 **Palladium**（客製處理器陣列架構，Z2/Z3 系列）在資料中心級多使用者大型機房與快速編譯週期上口碑極佳，並與 **Protium** 共享統一編譯前端；Synopsys 以 [ZeBu Server / ZeBu EP 與 HAPS](https://www.synopsys.com/zh-tw/taiwan/blog/emulation-prototyping-for-ai-chip.html) 主打高吞吐量、AI/GPU 功耗分析與統一硬體平台，在商用 FPGA 原型驗證領域由 HAPS 占據極高裝機量；Siemens EDA 則以 **Veloce Strato / Veloce CS** 搭配 VirtuaLAB 與 Veloce Primo / proFPGA 提供涵蓋虛擬介面、功耗與確定性 ICE 的完整方案。由於超大規模多晶片分割與高速除錯硬體門檻極高，此階段目前無足以取代大型 SoC 驗證的純開源商業替代方案，小型設計多採 AMD/Intel 商用 FPGA 開發板搭配客製化移植流程。

### 主要交付產物
多 FPGA 分割編譯映像檔（Bitstreams）、Transactor / SCE-MI 模型、動態功耗追蹤波形（SAIF / FSDB）、OS 與韌體啟動驗證報告。

---

## 階段 6：可測性設計（DFT / ATPG / MBIST / IJTAG）

- **對應章節**：`ch12`, `ch22`
- **信心等級**：高
- **Golden Standard**：Siemens EDA Tessent（EDT / ATPG / MBIST / IJTAG）

### 產業格局與主導地位分析
DFT 是數位前端中單一供應商市佔優勢最為顯著的領域。[Siemens EDA Tessent](https://blogs.sw.siemens.com/tessent/2021/09/01/dft-and-the-competitive-edge-2/)（源自 Mentor Graphics）憑藉 Embedded Deterministic Test（EDT）掃描壓縮架構、階層式 DFT（Hierarchical DFT）、原生 IEEE 1687（IJTAG）自動化整合、車用功能安全（ISO 26262 In-System Test）以及 [Tessent RTL Pro](https://news.siemens.com/en-us/tessent-rtl-pro/) 的 Shift-Left RTL 測試性插入流程，在大型行動處理器、AI 加速器與車用 SoC 市場佔據壓倒性主導地位，實務上許多以 Synopsys 或 Cadence 進行合成與繞線的團隊仍指定導入 Tessent 進行 DFT 簽核。Synopsys 以 [TestMAX](https://www.synopsys.com/implementation-and-signoff/test-automation.html)（整合原 DFTMAX、TetraMAX 與 MBIST 技術）主打與 Design Compiler / Fusion Compiler 統一資料模型的實體感知測試插入；Cadence 則以 [Modus DFT Software Solution](https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/test-automation/modus-dft-software.html) 的 2D Elastic Compression 與實體感知測試點插入，深度整合於 Genus 與 Innovus 流程之中。開源領域於大型商用量產 ATPG/MBIST 尚無成熟替代工具，僅有少數教學級或研究性質工具（如 Fault）。

### 主要交付產物
`.stil` / `.wgl`（ATE 測試向量）、`.icl` / `.pdl`（IEEE 1687 IJTAG 網路與程序描述）、`.bsdl`（IEEE 1149.1 邊界掃描）、Scan Chain DEF、故障覆蓋率（Stuck-at / Transition Delay Fault）簽核報告。

---

## 階段 7：邏輯合成（Logic Synthesis / RTL-to-Gate）

- **對應章節**：`ch06`, `ch08`, `ch13`
- **信心等級**：高
- **Golden Standard**：Synopsys Design Compiler NXT / Fusion Compiler；Cadence Genus Synthesis Solution

### 產業格局與主導地位分析
邏輯合成將可合成 RTL（SystemVerilog/Verilog）依據標準元件庫（`.lib` / `.db`）與時序約束（`.sdc`）轉譯並最佳化為閘級網表（Gate-Level Netlist），是串接前端設計與後端實體實作的關鍵樞紐。自 1980 年代末以來，[Synopsys Design Compiler](https://www.synopsys.com/implementation-and-signoff/rtl-synthesis-test/design-compiler-nxt.html)（現行 DC NXT）長期主導邏輯合成市場，其指令語法、SDC 時序約束模型與拓撲感知（Topographical）技術已深刻塑形整個半導體產業的標準流程；在先進製程（5nm 以下）中，Synopsys 進一步推動 [Fusion Compiler](https://www.synopsys.com/implementation-and-signoff/physical-implementation/fusion-compiler.html) 統一 RTL-to-GDSII 資料模型，將物理合成與實體繞線引擎融合以提升 PPA 收斂效率。[Cadence Genus Synthesis Solution](https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/synthesis/genus-synthesis-solution.html) 憑藉大規模平行架構、物理感知最佳化與 Stylus Common UI，成為一線設計公司（特別是採用 Cadence Innovus 後端流程者）的主要競爭主力。Siemens EDA 則提供 [Oasys-RTL](https://resources.sw.siemens.com/en-US/fact-sheet-oasys-rtl/)，採 PlaceFirst 實體感知策略主攻超大容量區塊的早期佈局與合成探索。開源生態以 [Yosys](https://github.com/YosysHQ/yosys)（Yosys Open Synthesis Suite）為絕對核心，與 OpenROAD 及 SkyWater 130nm / IHP 130nm 開源 PDK 結合，廣泛應用於學術研究、RISC-V 開源流片與 FPGA 工具鏈。

### 主要交付產物
`.v`（Gate-Level Netlist）、`.sdc`（更新後時序約束）、`.ddc` / `.db`、`.svf`（LEC 指導檔）、`.def`（物理合成 Floorplan 資訊）、PPA（Timing / Area / Power）合成報告。

---

## 參考來源清單（編號索引）

1. Synopsys, *Platform Architect — System Architecture Exploration*: https://www.synopsys.com/verification/virtual-prototyping/platform-architect.html
2. Synopsys, *Virtual Prototyping & Virtualizer*: https://www.synopsys.com/zh-tw/verification/virtual-prototyping.html
3. Cadence, *Virtual Platforms & Helium Virtual and Hybrid Studio*: https://www.cadence.com/en_US/home/explore/virtual-platform.html
4. Siemens EDA, *Catapult High-Level Synthesis and Verification Platform*: https://www.siemens.com/en-us/products/ic/ic-design/high-level-synthesis-and-verification-platform/
5. Synopsys, *VC SpyGlass RTL Signoff Platform*: https://www.synopsys.com/zh-tw/verification/static-and-formal-verification/vc-spyglass.html
6. Synopsys, *VC SpyGlass CDC*: https://www.synopsys.com/zh-tw/verification/static-and-formal-verification/vc-spyglass/vc-spyglass-cdc.html
7. Synopsys, *Static and Formal Verification (VC LP / VC SpyGlass)*: https://www.synopsys.com/verification/static-and-formal-verification.html
8. Cadence, *Jasper Static Verification Apps (Superlint / CDC / RDC)*: https://www.cadence.com/en_US/home/tools/system-design-and-verification/formal-and-static-verification/jasper-static-verification-apps.html
9. Siemens EDA, *Questa One Clock-Domain Crossing (CDC/RDC)*: https://www.siemens.com/en-us/products/ic/questa-one/design-solutions/clock-domain-crossing/
10. CHIPS Alliance, *Verible SystemVerilog Developer Tools (GitHub)*: https://github.com/chipsalliance/verible
11. Synopsys, *VCS Functional Verification Solution*: https://www.synopsys.com/verification/simulation/vcs.html
12. Synopsys, *Verdi Automated Debug System & AI-Driven Debug*: https://www.synopsys.com/zh-tw/taiwan/blog/using-ai-to-debug-more-quickly-and-accurately.html
13. Cadence, *Verisium Debug — AI-Driven Verification*: https://www.cadence.com/en_US/home/tools/system-design-and-verification/ai-driven-verification/verisium-debug.html
14. Siemens EDA, *Questa One Visualizer Debug*: https://www.siemens.com/en-us/products/ic/questa-one/debug-analysis/visualizer-debug/
15. Siemens EDA / Wilson Research Group, *2024 IC/ASIC Functional Verification Trend Report*: https://resources.sw.siemens.com/en-US/white-paper-2024-wilson-research-group-ic-asic-functional-verification-trend-report/
16. Verilator Project (CHIPS Alliance), *Verilator GitHub Repository*: https://github.com/verilator/verilator
17. Veripool, *Verilator Official Documentation*: https://www.veripool.org/ftp/verilator_doc.pdf
18. Synopsys, *VC Formal Verification Solution*: https://www.synopsys.com/verification/static-and-formal-verification/vc-formal.html
19. Synopsys, *Equivalence Checking & Formality Overview*: https://www.synopsys.com/glossary/what-is-equivalence-checking.html
20. Cadence, *Conformal Logic Equivalence Checking (LEC)*: https://www.cadence.com/en_US/home/explore/logic-equivalence-checking.html
21. Synopsys, *ZeBu & HAPS Emulation and Prototyping for AI Chips*: https://www.synopsys.com/zh-tw/taiwan/blog/emulation-prototyping-for-ai-chip.html
22. Semiconductor Engineering, *What's Next For Emulation*: https://semiengineering.com/whats-next-for-emulation/
23. Siemens EDA, *Tessent DFT and the Competitive Edge*: https://blogs.sw.siemens.com/tessent/2021/09/01/dft-and-the-competitive-edge-2/
24. Siemens EDA, *Tessent RTL Pro Announcement*: https://news.siemens.com/en-us/tessent-rtl-pro/
25. Synopsys, *TestMAX Test Automation Solutions*: https://www.synopsys.com/implementation-and-signoff/test-automation.html
26. Cadence, *Modus DFT Software Solution*: https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/test-automation/modus-dft-software.html
27. Synopsys, *Design Compiler RTL Synthesis*: https://www.synopsys.com/implementation-and-signoff/rtl-synthesis-test/design-compiler-nxt.html
28. Synopsys, *Fusion Compiler RTL-to-GDSII Solution*: https://www.synopsys.com/implementation-and-signoff/physical-implementation/fusion-compiler.html
29. Cadence, *Genus Synthesis Solution*: https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/synthesis/genus-synthesis-solution.html
30. Siemens EDA, *Oasys-RTL Physical RTL Synthesis*: https://resources.sw.siemens.com/en-US/fact-sheet-oasys-rtl/
31. YosysHQ, *Yosys Open Synthesis Suite (GitHub)*: https://github.com/YosysHQ/yosys
