# 研究憲章：IC Design Knowledge Hub

- **藍圖 ID**：`ic-design-knowledge-hub`
- **資安與 IP 分級**：`L1`（`offlineLocalOnly = False`）
- **蜂群編制**：共 **10 位 Subagents**（6 位核心角色 + 4 位動態領域專家）
- **研究摘要**：首發代表專案：從系統規格、RTL、驗證/DFT、合成/STA、實體設計 Signoff 到類比混合訊號、記憶體、先進封裝與矽後驗證，建構完整詳盡的積體電路設計知識中心。

## 一、蜂群角色與單一寫入責任區

### 核心角色（Core Roles）
- `research-director`
- `source-librarian`
- `knowledge-architect`
- `technical-synthesizer`
- `hub-integrator`
- `fact-qa-auditor`

### 動態領域專家池（Scalable Domain Specialists）
- `ic-arch-rtl-specialist` -> 單一寫入目錄：`02-domain-notes/ic-arch-rtl-specialist/`
- `ic-verification-dft-specialist` -> 單一寫入目錄：`02-domain-notes/ic-verification-dft-specialist/`
- `ic-synthesis-pnr-signoff-specialist` -> 單一寫入目錄：`02-domain-notes/ic-synthesis-pnr-signoff-specialist/`
- `ic-ams-memory-pkg-specialist` -> 單一寫入目錄：`02-domain-notes/ic-ams-memory-pkg-specialist/`

## 二、預期核心交付物

- 6 大支柱 24 章深度技術文件與結構化 JSON 資料集
- 中英對照 IC 設計權威術語表（Glossary）與三軌學習路徑
- SVG 工程流程／時序／架構圖解與互動式計算器（PPA / STA / RC / ENOB）
- 可離線瀏覽之 Editorial Light 靜態 Knowledge Hub 網站

## 三、首發專案章節總綱（6 大支柱 24 章）

### P1：IC 產業全景、設計流程與系統規格（主責：`ic-arch-rtl-specialist`）
- Ch 01：IC 設計產業分工（Fabless / Foundry / OSAT / IP / EDA）與完整晶片生命週期
- Ch 02：產品定義、PPA 目標分解（Performance / Power / Area）與系統架構探索
- Ch 03：SoC 系統架構：CPU/NPU/GPU、匯流排互連（AMBA AXI/CHI）與記憶體階層
- Ch 04：硬體軟硬協同設計（HW/SW Co-Design）、開源矽生態（RISC-V）與 IP 重用

### P2：數位前端設計、RTL 工程與低功耗架構（主責：`ic-arch-rtl-specialist`）
- Ch 05：CMOS 數位邏輯、組合／循序電路與有限狀態機（FSM）設計紀律
- Ch 06：可合成 RTL 設計（Verilog / SystemVerilog）、管線化（Pipeline）與微架構權衡
- Ch 07：跨時脈域（CDC）、跨重置域（RDC）與亞穩態（Metastability）防護
- Ch 08：低功耗設計方法學：Clock Gating、Power Gating、DVFS 與 UPF 規範

### P3：功能驗證、形式驗證與可測性設計（DFT）（主責：`ic-verification-dft-specialist`）
- Ch 09：驗證計畫、測試平台架構與 SystemVerilog Assertions（SVA）
- Ch 10：UVM 驗證方法學、約束隨機驗證（CRV）與覆蓋率收斂（Code / Functional Coverage）
- Ch 11：形式驗證（Formal Verification）、靜態檢查（Lint）與等價性驗證（LEC）
- Ch 12：硬體加速模擬（Emulation / FPGA Prototyping）與 DFT（Scan / ATPG / MBIST / JTAG）

### P4：邏輯合成、時序分析（STA）與實體設計 Signoff（主責：`ic-synthesis-pnr-signoff-specialist`）
- Ch 13：邏輯合成（Logic Synthesis）、Standard Cell Library（.lib）與 SDC 時序約束
- Ch 14：靜態時序分析（STA）：Setup / Hold、PVT Corner、OCV / AOCV / POCV 與時序收斂
- Ch 15：實體設計（P&R）：Floorplan、Power Grid、Placement、CTS 與 Routing
- Ch 16：實體驗證與 Tape-out Signoff：DRC / LVS / PEX、IR Drop、EM、SI 與 DFM

### P5：類比、混合訊號、記憶體與客製佈局（主責：`ic-ams-memory-pkg-specialist`）
- Ch 17：類比 IC 基礎：MOSFET 物理模型、小訊號分析、電流鏡、差動對與 Op-Amp
- Ch 18：核心類比與時脈模組：Bandgap Reference、LDO、PLL 與時脈產生器
- Ch 19：混合訊號介面：ADC / DAC 轉換器架構、ENOB 指標與高速 SerDes
- Ch 20：記憶體設計與客製佈局：SRAM / ROM / eNVM（OTP/MTP）、PDK、SPICE 與 Layout Matching

### P6：先進封裝、矽後驗證、量產測試與職涯圖譜（主責：`ic-ams-memory-pkg-specialist`）
- Ch 21：先進封裝與異質整合：Flip-Chip、2.5D/3D IC、CoWoS、Chiplet 與 UCIe 標準
- Ch 22：晶片量產測試（ATE）：Wafer Sort（CP）、Final Test（FT）、Binning 與良率分析
- Ch 23：矽後驗證與除錯（Silicon Bring-Up）：Shmoo Plot、特性量測（Char）與可靠度認證（HTOL/ESD）
- Ch 24：EDA 工具生態、AI 輔助 IC 設計（AI-EDA）與工程師角色能力地圖
