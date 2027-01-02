# 權威來源分級索引（Primary Source Index）

依 `research-methodology.md` 之證據分級紀律，本索引彙整 IC 設計知識庫（Pillars P1–P6）所依據之權威來源，分為：
- **E1（國際標準與頂尖學術論文）**：IEEE、Accellera、JEDEC、Arm AMBA、RISC-V International、UCIe Consortium 標準規範，以及 ISSCC、JSSC、DAC、ICCAD 等同儕審查文獻。
- **E2（權威教科書與專書）**：全球半導體產業與頂尖電機系所公認之標準教材與設計專書。
- **E3（一線實務與開源晶片專案）**：具完整矽驗證（Silicon-Proven）或量產級開放原始碼參考架構、開源 EDA 流程與公開 PDK。
- **E4（次級參考）**：一般技術部落格或整理文章，不得單獨作為技術規格或數值結論之依據（本表不收錄 E4）。

> **製程參數聲明**：所有涉及具體製程節點（如 FinFET / GAA 臨界電壓、漏電流密度、金屬層電阻電容、DRC 間距或 SRAM 位元胞面積）之數據均高度相依於特定晶圓廠 PDK 與簽署 NDA 之設計手冊；本知識庫絕不捏造未公開之 Foundry NDA 參數，凡涉及製程數值皆以公開教科書模型、開源 PDK（如 SKY130）或合理數量級示範並明確標註前提。

---

## 一、E1：國際標準與頂尖學術文獻（Standards & Peer-Reviewed Literature）

| 編號 | 證據等級 | 來源名稱與版本 | 涵蓋支柱 / 章節 | 核心技術範疇與引用重點 |
| :---: | :---: | :--- | :--- | :--- |
| S-01 | E1 | **IEEE Std 1800-2023** — *IEEE Standard for SystemVerilog: Unified Hardware Design, Specification, and Verification Language* | P2, P3 | RTL 設計語法、可合成子集、SystemVerilog Assertions (SVA)、介面（Interface）與驗證語言核心標準。 |
| S-02 | E1 | **IEEE Std 1800.2-2020** (Accellera UVM 1.2 / 2020) — *IEEE Standard for Universal Verification Methodology Language Reference Manual* | P3 | 工業界標準動態驗證框架：Sequence、Driver、Monitor、Scoreboard、Register Abstraction Layer (RAL) 與覆蓋率驅動驗證。 |
| S-03 | E1 | **IEEE Std 1801-2024 (UPF 4.0)** — *IEEE Standard for Design and Verification of Low-Power, Energy-Aware Electronic Systems* | P1, P2, P4 | 電源域（Power Domain）、電源開關（Power Switch）、隔離單元（Isolation）、電位轉換器（Level Shifter）與保留暫存器（Retention）之低功耗意圖描述。 |
| S-04 | E1 | **IEEE Std 1149.1-2013** — *IEEE Standard for Test Access Port and Boundary-Scan Architecture (JTAG)* | P3, P6 | TAP 控制器狀態機、邊界掃描（Boundary Scan）、板級互連測試與晶片除錯存取介面標準。 |
| S-05 | E1 | **IEEE Std 1500-2022** — *IEEE Standard Testability Method for Embedded Core-based Integrated Circuits* | P3, P6 | 嵌入式核心測試封裝（Core Test Wrapper, WBR/WIR）、階層式 SoC 與 2.5D/3D Chiplet 測試隔離與壓縮架構。 |
| S-06 | E1 | **IEEE Std 1687-2014 (IJTAG)** — *IEEE Standard for Access and Control of Instrumentation Embedded within a Semiconductor Device* | P3, P6 | 晶片內部嵌入儀器（MBIST、PVT 感測器、SerDes 眼圖監測）之動態可重組掃描網路（SIB）存取標準。IEEE 網站自 2025-03-27 起列為 Inactive-Reserved。 |
| S-07 | E1 | **Arm AMBA Protocol Specifications** — *AXI5 / ACE5 (IHI 0022), CHI Issue E (IHI 0050), APB5 (IHI 0024)* | P1, P2 | 現代 SoC 晶片內匯流排與快取一致性協定、Burst 傳輸、Outstanding Transactions、QoS 與介面訊號交握規範。 |
| S-08 | E1 | **RISC-V Instruction Set Manual** — *Volume I: Unprivileged ISA & Volume II: Privileged Architecture (RISC-V International)* | P1, P2 | 開放指令集架構、特權模式（M/S/U）、CSR、中斷與虛擬記憶體分頁架構，作為 SoC 處理器微架構教學基準。 |
| S-09 | E1 | **UCIe 1.1 / 2.0 / 3.0 / 4.0 Specification** — *Universal Chiplet Interconnect Express Consortium* | P1, P5, P6 | 小晶片（Chiplet）裸晶對裸晶（Die-to-Die）實體層、協定層（PCIe/CXL/Streaming）、標準封裝與先進封裝（2.5D/3D）互連頻寬與測試規範。 |
| S-10 | E1 | **JEDEC JESD47N** — *Stress-Test-Driven Qualification of Integrated Circuits* | P6 | 積體電路量產可靠度驗證流程與抽樣準則，定義環境應力、壽命評估與失效率（FIT / DPM）計算框架。 |
| S-11 | E1 | **JEDEC JESD22 Series** — *Reliability Test Methods (HTOL JESD22-A108, TC JESD22-A104, uHAST JESD22-A118, Latch-Up JESD78)* | P6 | 高溫操作壽命（HTOL）、溫度循環（TC）、加速應力與 CMOS 閂鎖效應（Latch-Up）標準測試條件與判定門檻。 |
| S-12 | E1 | **ANSI/ESDA/JEDEC JS-001 (HBM) & JS-002 (CDM)** — *Electrostatic Discharge Sensitivity Testing* | P5, P6 | 人體放電模型（HBM）與元件充電模型（CDM）靜電放電測試波形、防護等級與 I/O Clamp 設計驗證標準。 |
| S-13 | E1 | **IEEE ISSCC & IEEE JSSC** — *International Solid-State Circuits Conference / Journal of Solid-State Circuits* | P1, P5, P6 | 類比／混合訊號、資料轉換器（ADC/DAC）、高速 SerDes、PLL、記憶體（SRAM/eNVM）與先進封裝領域最前沿之實測矽晶（Silicon-Measured）基準。 |
| S-14 | E1 | **ACM/IEEE DAC & ICCAD Proceedings** — *Design Automation Conference / International Conference on Computer-Aided Design* | P2, P3, P4 | 邏輯合成、靜態時序分析（POCV/SSTA）、實體繞線、形式驗證、IR Drop 與電子設計自動化（EDA）演算法權威發表平台。 |
| S-31 | E1 | **ISO 26262-5:2018 / ISO 26262-11:2018** — *Road Vehicles: Functional Safety (Hardware Level; Semiconductors)* | P3, P6 | 車用安全等級 ASIL、硬體指標（SPFM／LFM／PMHF）、診斷覆蓋率與系統內測試。標準全文需付費，本站數值依多份公開二手資料互相核對，未直接讀取標準內文。 |
| S-32 | E1 | **JEDEC JESD270-4A (HBM4)、JESD209-6 (LPDDR6)** — *High Bandwidth Memory / Low Power Double Data Rate* | P1, P6 | HBM4 的介面寬度、通道數、速率與堆疊容量；標準數值取自 JEDEC 公開新聞稿；HBM4 產品數值取自美光與三星新聞稿（廠商數字）。 |
| S-33 | E1 | **MITRE CWE** — *2025 CWE Most Important Hardware Weaknesses* | P1, P3, P6 | 重要硬體弱點清單（11 項）。Ch 04 引用其中 5 項並對到負責章節：CWE-1191、1234、1247、1262、1300。 |
| S-34 | E1 | **IEEE/ACM MICRO 2010（Voltage Smoothing）、MICRO 2011（Active Management of Timing Guardband）** | P4, P6 | 封裝去耦電容與電壓下陷的關係（Core 2 Duo 刻意拆除電容的實驗）；縮小電壓保護帶可省下的功耗（POWER7 實測）。 |

---

## 二、E2：權威教科書與工程專書（Authoritative Textbooks）

| 編號 | 證據等級 | 來源名稱與版本 | 涵蓋支柱 / 章節 | 核心技術範疇與引用重點 |
| :---: | :---: | :--- | :--- | :--- |
| S-15 | E2 | **Neil H. E. Weste & David Money Harris**, *CMOS VLSI Design: A Circuits and Systems Perspective*, 4th Edition (Pearson) | P1, P2, P4, P5 | CMOS 電路設計聖經：涵蓋邏輯努力（Logical Effort）、時序模型、功耗估算、時脈分配、SRAM 陣列與標準元件佈局基礎。 |
| S-16 | E2 | **Behzad Razavi**, *Design of Analog CMOS Integrated Circuits*, 2nd Edition (McGraw-Hill) | P5 | 類比 IC 設計權威教材：MOSFET 小訊號模型、差動放大器、電流鏡、頻率響應、雜訊分析、運算放大器補償與能隙參考電壓源（Bandgap）。 |
| S-17 | E2 | **Jan M. Rabaey, Anantha Chandrakasan & Borivoje Nikolić**, *Digital Integrated Circuits: A Design Perspective*, 2nd Edition (Prentice Hall) | P1, P2, P4, P5 | 數位積體電路經典：深次微米互連寄生效應（Elmore Delay）、動態與靜態功耗、算術單元架構與時序電路設計原則。 |
| S-18 | E2 | **J. Bhasker & Rakesh Chadha**, *Static Timing Analysis for Nanometer Designs: A Practical Approach* (Springer) | P4 | 靜態時序分析（STA）實務聖經：SDC 約束語法、Setup/Hold 檢查、多週期／虛假路徑、CRPR、OCV/AOCV/POCV 與跨時脈域時序收斂。 |
| S-19 | E2 | **Laung-Terng Wang, Cheng-Wen Wu & Xiaoqing Wen**, *VLSI Test Principles and Architectures: Design for Testability* (Morgan Kaufmann) | P3, P6 | 可測試性設計（DFT）權威專書：故障模型（Stuck-At / Transition）、掃描鏈、ATPG 演算法、測試壓縮、Logic BIST、Memory BIST 與邊界掃描。 |
| S-20 | E2 | **Adel S. Sedra, Kenneth C. Smith, Tony Chan Carusone & Vincent Gaudet**, *Microelectronic Circuits*, 8th Edition (Oxford University Press) | P5 | 半導體元件物理與基本電子電路：PN 接面、MOSFET 物理方程式、偏壓網路、基本放大器拓撲與回授穩定度理論。 |
| S-21 | E2 | **R. Jacob Baker**, *CMOS: Circuit Design, Layout, and Simulation*, 4th Edition (Wiley-IEEE Press) | P4, P5 | 實戰導向 CMOS 電路與實體佈局：SPICE 模擬技巧、短通道效應、匹配佈局、資料轉換器與記憶體感測放大器設計。 |
| S-22 | E2 | **Alan Hastings**, *The Art of Analog Layout*, 2nd Edition (Prentice Hall) | P4, P5 | 類比實體佈局權威：共質心（Common-Centroid）、交叉指狀（Interdigitation）、虛擬元件（Dummy）、防護環（Guard Ring）與寄生電容／電阻匹配。 |
| S-23 | E2 | **Tony Chan Carusone, David A. Johns & Kenneth W. Martin**, *Analog Integrated Circuit Design*, 2nd Edition (Wiley) | P5 | 混合訊號系統深入教材：鎖相迴路（PLL）、時脈資料回復（CDR）、SAR / Pipeline / Delta-Sigma ADC 與切換電容電路設計。 |
| S-24 | E2 | **William J. Dally & John W. Poulton**, *Digital Systems Engineering* (Cambridge University Press) | P2, P5, P6 | 高速訊號完整性與互連工程：傳輸線效應、反射與串音（Crosstalk）、電源分配網路（PDN）、同步化器（Synchronizer）與高速 SerDes 通道設計。 |

---

## 三、E3：一線實務與開源晶片專案（Open Silicon & Industry Practice）

| 編號 | 證據等級 | 來源名稱與版本 | 涵蓋支柱 / 章節 | 核心技術範疇與引用重點 |
| :---: | :---: | :--- | :--- | :--- |
| S-25 | E3 | **OpenTitan (lowRISC)** — *Open-Source Silicon Root of Trust (Earl Grey Tape-Out Reference)* | P1, P2, P3, P6 | 工業級開源安全晶片專案：提供完整 SystemVerilog RTL、DV（UVM）驗證計畫、形式驗證、CDC/RDC 簽核規範與量產級文件結構。 |
| S-26 | E3 | **The OpenROAD Project & OpenSTA** — *Autonomous RTL-to-GDSII Open-Source EDA Flow* | P4 | 開源實體設計流程參考：完整涵蓋 Floorplan、Placement、CTS、Routing、寄生萃取與靜態時序分析（OpenSTA），清楚呈現 `.def` / `.lef` / `.lib` / `.sdc` / `.spef` / `.gds` 資料流。 |
| S-27 | E3 | **UC Berkeley Chipyard** — *Agile RISC-V SoC Design Framework (Rocket Chip, BOOM, Gemmini)* | P1, P2, P3 | 現代 SoC 敏捷架構與產生器框架：展示處理器核、TileLink/AXI 互連、加速器整合與軟硬體模擬驗證流程。 |
| S-28 | E3 | **SkyWater SKY130 Open-Source PDK** — *Google / SkyWater Technology 130nm CMOS Process Design Kit* | P4, P5 | 首個可量產之公開 CMOS PDK：提供標準元件庫（`.lib` / `.lef`）、SPICE 模型（BSIM4）、DRC/LVS 規則與金屬堆疊結構，供非 NDA 教學範例引用。 |
| S-29 | E3 | **OpenHW Group CORE-V** — *Industrial-Grade Open-Source RISC-V Cores & Verification Environments* | P1, P2, P3 | 產學界合作之量產級處理器核心（CV32E40P 等）與完整 UVM 驗證環境，體現商用矽片等級之簽核標準。 |
| S-30 | E3 | **Hot Chips: A Symposium on High Performance Chips** (IEEE Computer Society) | P1, P6 | 一線大廠量產級處理器、AI 加速器、HBM 整合與 2.5D/3D Chiplet 先進封裝（CoWoS、EMIB、Hybrid Bonding）系統架構第一手實務資料。 |
| S-35 | E3 | **IEEE P802.3dj／P802.3ck 工作小組公開文件** — *Key Motions 2024、Host Budget 2023、Package Trace vs. COM 2018* | P5, P6 | 晶粒到晶粒 40 dB 損耗目標、主機端預算、封裝走線長度對 COM 的影響。屬工作目標、提案與模擬；IEEE Std 802.3dj-2026 已於 2026-12-09 核准，正文未讀。 |
| S-36 | E3 | **DesignCon 2022** — *224 Gb/s PAM4 End-to-End Channel Solutions* | P5, P6 | 224 Gb/s PAM4 通道的端到端損耗分配（作者提案）。 |
| S-37 | E3 | **AMD Versal PDN Model User Guide (2024)、imec STCO 專文 (2022)** | P4, P6 | 電路板電容的有效頻段；系統與製程協同最佳化（STCO）的範圍說明。 |

---

## 四、支柱覆蓋矩陣（Pillar-to-Source Coverage Matrix）

| 知識支柱 | 核心主題 | E1 來源編號 | E2 來源編號 | E3 來源編號 |
| :--- | :--- | :--- | :--- | :--- |
| **P1** | SoC 架構、規格定義、PPA 與互連協定 | S-03, S-07, S-08, S-09, S-13 | S-15, S-17 | S-25, S-27, S-29, S-30 |
| **P2** | RTL 設計、FSM、CDC/RDC 與低功耗（UPF） | S-01, S-03, S-07, S-08, S-14 | S-15, S-17, S-24 | S-25, S-27, S-29 |
| **P3** | 功能驗證（UVM/SVA/Formal）與 DFT/ATPG/MBIST | S-01, S-02, S-04, S-05, S-06, S-14 | S-19 | S-25, S-27, S-29 |
| **P4** | 邏輯合成、SDC/STA、PnR、CTS 與實體簽核（DRC/LVS/PEX/IR/EM） | S-03, S-14 | S-15, S-17, S-18, S-21, S-22 | S-26, S-28 |
| **P5** | 類比／混合訊號、高速介面（PLL/ADC/SerDes）、記憶體與 PDK | S-09, S-12, S-13 | S-15, S-16, S-20, S-21, S-22, S-23, S-24 | S-28 |
| **P6** | 先進封裝（CoWoS/Chiplet/UCIe）、ATE 測試（CP/FT）與可靠度（HTOL/ESD） | S-04, S-05, S-06, S-09, S-10, S-11, S-12, S-13 | S-19, S-24 | S-25, S-30 |
