# IC Design Knowledge Hub v1.2.0 — Track 2 深度研究報告：Back-End EDA 工具鏈與晶圓代工簽核標準

- **研究軌道**：Track 2（Back-End Physical Design, Signoff, Analog/Custom & 2.5D/3D-IC Co-Design）
- **對應結構化資料**：[backend-toolchain.json](file:///C:/Users/Sam/AI-Workspace/projects/IC-Design/research-swarm/projects/ic-design-knowledge-hub/02-domain-notes/eda-toolchain/backend-toolchain.json)
- **涵蓋章節**：`ch08`、`ch14`、`ch15`、`ch16`、`ch17`、`ch18`、`ch19`、`ch20`、`ch21`、`ch23`、`ch24`
- **合規與來源原則**：僅納入 Synopsys（含 2025 年 7 月完成收購之 Ansys 產品線）、Cadence、Siemens EDA、Keysight 及成熟開源 EDA（OpenROAD、OpenSTA、Magic、KLayout、Netgen、ngspice、Xschem）；零中系 EDA 工具與服務，所有事實主張皆標註來源連結與信心等級（高／中／低）。

---

## 1. 執行摘要：為何 Back-End EDA 呈現「晶圓代工鎖定」的黃金標準格局

相較於 Front-End（RTL 撰寫、功能驗證）存在較高的工具替換彈性，IC 設計的 Back-End（實體實作至 Tape-out Signoff）呈現極度明顯的 **Foundry-Driven Golden Standard（晶圓代工驅動之黃金標準）** 現象（信心：高）。其核心驅動力來自 [TSMC Open Innovation Platform (OIP) EDA Alliance](https://www.tsmc.com/english/dedicatedFoundry/oip/eda_alliance) 等先進製程認證體系：

1. **規則檔與模型語法壁壘**：晶圓代工廠於 N3、N2、A16 等先進節點釋出製程設計套件（PDK）與設計規則手冊（DRM）時，不會對所有 EDA 供應商同步等距開發。例如 DRC/LVS/PERC 規則檔優先以 Siemens EDA Calibre 的專屬 SVRF/TVF 語法撰寫，類比 PCell 與回呼腳本則深度綁定 Cadence Virtuoso 的 OpenAccess/SKILL 生態（信心：高）。
2. **矽後相關性（Silicon Correlation）與 Tape-out 風險成本**：先進節點單次光罩與試產成本極高，設計公司與代工廠之間必須對「可製造、可運作」達成共同簽核基準。Synopsys PrimeTime（STA）、Synopsys StarRC（數位 PEX）、Siemens Calibre（DRC/LVS/PERC）與 Synopsys/Ansys RedHawk-SC（動態 IR Drop/EM）因累積數十年量產矽片驗證數據，成為跨公司與跨團隊交接的共同語言（信心：高）。
3. **2025 年產業結構劇變 — Synopsys 完成收購 Ansys**：2025 年 7 月 17 日，[Synopsys 正式完成對 Ansys 約 350 億美元的收購](https://investor.synopsys.com/news/news-details/2025/Synopsys-Completes-Acquisition-of-Ansys/default.aspx)，使原本獨立於 EDA 三巨頭之外的電源完整性與多物理場霸主（RedHawk-SC、Totem、HFSS）併入 Synopsys 體系，直接強化其在先進節點與 2.5D/3D-IC 領域對 Cadence（Voltus / Sigrity / Clarity / Celsius）與 Siemens EDA（mPower / Calibre 3DSTACK）的端到端整合優勢（信心：高）。

---

## 2. 七大 Back-End 階段深度解析與黃金標準機制

### Stage 1：實體設計與自動佈局繞線（Place and Route）
- **對應章節**：`ch15`、`ch24`
- **黃金標準**：Synopsys Fusion Compiler / IC Compiler II & Cadence Innovus（信心：高）
- **核心交付產物**：`.v`（Gate-level Netlist）、`.sdc`、`.upf`、`.lef`、`.def`、`.lib`、`.gds`、`.oasis`
- **業界主導機制**：
  - 在 TSMC N3、N2P、A16 等埃米與奈米片（GAA Nanosheet）製程上，線阻飆升與繞線壅塞使邏輯合成與實體佈局無法再割裂。[Synopsys Fusion Compiler](https://www.synopsys.com/implementation-and-signoff/physical-implementation/fusion-compiler.html) 透過單一資料模型（Unified Data Model）整合合成、佈局、時脈樹合成（CTS）與繞線，並於 [2025 年獲 TSMC A16 與 N2P 認證](https://investor.synopsys.com/news/news-details/2025/Synopsys-and-TSMC-Usher-In-Angstrom-Scale-Designs-with-Certified-EDA-Flows-on-Advanced-TSMC-A16-and-N2P-Processes/default.aspx)。
  - [Cadence Innovus Implementation System](https://www.cadence.com/en_US/home/company/newsroom/press-releases/pr/2019/cadence-digital-and-signoff-full-flow-and-custom-analog-tools-ce.html) 則憑藉大規模分散式運算與 Cerebrus AI 驅動參數探索，與 Fusion Compiler 形成高階 SoC P&R 的雙寡頭格局。
  - [Siemens EDA Aprisa](https://www.siemens.com/en-us/products/ic/offerings/) 主要定位於特定區塊級（Block-level）與階層式數位實作；開源領域則以 [OpenROAD](https://antmicro.com/asic-design-productivity/)（搭配 OpenLane）為代表，在成熟製程（如 SkyWater 130nm、IHP 130nm）與學術研究具高度價值，但尚無先進 FinFET/GAA 商業量產認證（信心：高）。

### Stage 2：靜態時序分析（STA）與訊號完整性（SI）簽核
- **對應章節**：`ch14`、`ch16`、`ch24`
- **黃金標準**：Synopsys PrimeTime / PrimeTime SI（信心：高）
- **核心交付產物**：`.lib`、`.db`、`.sdc`、`.spef`、`.sdf`、`.rpt`
- **業界主導機制**：
  - 在進階製程下，STA 必須精確建模跨晶片變異（POCV）、多輸入切換（MIS）與串擾延遲（Crosstalk Delta Delay）。[Synopsys PrimeTime](https://investor.synopsys.com/news/news-details/2025/Synopsys-and-TSMC-Usher-In-Angstrom-Scale-Designs-with-Certified-EDA-Flows-on-Advanced-TSMC-A16-and-N2P-Processes/default.aspx) 長年被全球主要 Foundry 與 IP 供應商作為標準元件庫（`.lib`）與時序收斂的黃金參考基準。
  - 即使晶片團隊在 P&R 階段選用 Cadence Innovus 與 [Cadence Tempus Timing Signoff Solution](https://www.cadence.com/en_US/home/company/newsroom/press-releases/pr/2019/cadence-digital-and-signoff-full-flow-and-custom-analog-tools-ce.html) 加速反覆迭代，許多大型 Fabless 與代工廠交接清單仍要求最終 Tape-out 前以 PrimeTime 跑過一次黃金簽核（Golden Signoff），以避免工具間延遲計算差異導致矽片時序違規（信心：高）。
  - 開源工具 **OpenSTA** 內建於 OpenROAD 流程中，支援標準 `.lib`/`.sdc`/`.spef` 語法，適合作為教學與開源晶片簽核引擎（信心：高）。

### Stage 3：寄生參數萃取（PEX / RC Extraction）
- **對應章節**：`ch14`、`ch16`、`ch20`
- **黃金標準**：Synopsys StarRC（數位 SoC）& Siemens Calibre xACT / xRC（類比與客製）（信心：高）
- **核心交付產物**：`.spef`、`.dspf`、`.spf`、`.itf`、`.nxtgrd`、`.qrcTechFile`
- **業界主導機制**：
  - 數位全晶片簽核由 **Synopsys StarRC** 主導，主因在於 Foundry 會第一時間針對新製程釋出經 3D 場解算器（Field Solver）校準的 StarRC 加密技術檔（`.nxtgrd`），且其輸出的 `.spef` 與 PrimeTime、RedHawk-SC 具有最高精度一致性（信心：高）。
  - 類比與高速客製電路（如 SerDes、PLL、SRAM）則極度依賴精確的電晶體幾何與耦合電容萃取，由於類比團隊普遍使用 [Siemens Calibre](https://www.siemens.com/en-us/products/ic/calibre-design/physical-verification/) 進行 LVS，順理成章採用 **Calibre xACT / xRC** 產生 `.dspf` 供 SPICE 後模擬；而 **Cadence Quantus (QRC)** 則在整合 Innovus/Tempus/Virtuoso 的純 Cadence 流程中提供高效率替代方案（信心：高）。
  - 開源流程由 **OpenRCX**（OpenROAD 內建）與 [Magic](https://opencircuitdesign.com/welcome.html) 承擔基本 RC 萃取功能（信心：高）。

### Stage 4：實體驗證與可製造性簽核（DRC / LVS / PERC / DFM）
- **對應章節**：`ch16`、`ch20`、`ch24`
- **黃金標準**：Siemens EDA Calibre（nmDRC、nmLVS、PERC、YieldEnhancer / SmartFill）（信心：高）
- **核心交付產物**：`.gds`、`.oasis`、`.svrf`、`.tvf`、`.cdl`、`DRC Results DB / SVDB (Calibre RVE)`
- **業界主導機制**：
  - [Siemens EDA Calibre](https://www.siemens.com/en-us/products/ic/calibre-design/physical-verification/) 是整個 IC 設計工具鏈中「最接近單一壟斷」的簽核關卡。其難以撼動的護城河在於 **Foundry Golden Rule Deck 生態**：TSMC 等主流代工廠將所有先進幾何限制、多重曝光（SAQP）、CMP 金屬密度填補規則與元件辨識邏輯，優先以 Calibre 專屬的 [SVRF（Standard Verification Rule Format）與 TVF](https://blogs.sw.siemens.com/calibre/2025/10/30/design-rule-checking-guide/) 編寫並加密發布。
  - 在靜電放電（ESD）與閂鎖效應（Latch-Up）等可靠度檢查上，[Calibre PERC](https://www.siemens.com/en-us/products/ic/calibre-design/reliability-verification/perc/) 亦為 TSMC 認證的標準引擎，並透過 [Calibre RealTime Custom](https://resources.sw.siemens.com/en-US/technical-paper-calibre-realtime-custom-drc-places-signoff-verification-into-the-custom-ic/) 直接嵌入 Virtuoso 等編輯器實現即時 DRC 檢查。
  - 雖然 Synopsys **IC Validator (ICV)** 與 Cadence **Pegasus (PVS)** 在 In-Design（佈局期間即時檢查）與雲端分散式加速上持續追趕，但最終交付 Foundry 光罩廠（Mask Shop）前，業界絕大多數案件仍以 Calibre Clean 作為最終放行依據（信心：高）。
  - 開源領域以 **KLayout**（高速 GDS/OASIS 檢視與 Ruby/Python DRC/LVS 腳本）、[Magic（DRC）與 Netgen（LVS）](https://opencircuitdesign.com/welcome.html) 構成完整驗證迴圈（信心：高）。

### Stage 5：電源完整性、動態壓降（IR Drop）與電遷移（EM）簽核
- **對應章節**：`ch08`、`ch16`、`ch23`
- **黃金標準**：Synopsys (Ansys) RedHawk-SC（數位）& Totem（類比／客製）（信心：高）
- **核心交付產物**：`.fsdb`、`.vcd`、`.saif`、`.def`、`.spef`、`.cpm`（Chip Power Model）、`.ctm`（Chip Thermal Model）
- **業界主導機制**：
  - 先進製程供電電壓降至 0.7V 以下，微小的動態壓降（Dynamic IR Drop）便會引發時序違規或功能失效，而高電流密度則加速導線電遷移（EM）老化。[RedHawk-SC](https://www.synopsys.com/implementation-and-signoff/signoff/redhawk-sc.html) 憑藉彈性雲端大數據架構（SeaScape）處理數十億節點的全晶片動態電源網格，[Totem](https://www.synopsys.com/implementation-and-signoff/signoff/totem.html) 則專精於電晶體級類比與記憶體巨集 EM/IR 驗證，兩者均長期獲得 [TSMC N3/N2/A16 認證](https://ansys.synopsys.com/zh-tw/news-center/press-releases/9-24-25-snps-tsmc-enable-2d-3d-design-solutions)。
  - [2025 年 7 月 Synopsys 完成收購 Ansys](https://investor.synopsys.com/news/news-details/2025/Synopsys-Completes-Acquisition-of-Ansys/default.aspx) 後，RedHawk-SC 與 Totem 進一步透過 CPM/CTM 模型與 Fusion Compiler、3DIC Compiler 緊密串聯，實現「左移（Shift-Left）」早期電源與熱收斂。
  - 主要競爭對手為 [Cadence Voltus IC Power Integrity Solution](https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/silicon-signoff/voltus-ic-power-integrity-solution.html)（數位）與 [Voltus-XFi](https://www.cadence.com/en_US/home/tools/custom-ic-analog-rf-design/power-integrity/voltus-xfi-custom-power-integrity-solution.html)（電晶體級客製，直接對標 Totem），以及 [Siemens EDA mPower](https://www.siemens.com/en-us/products/ic/offerings/)；開源領域則有 OpenROAD 的 **PDNSim** 提供基礎靜態 IR Drop 分析（信心：高）。

### Stage 6：類比與客製電路設計、SPICE 模擬與實體佈局
- **對應章節**：`ch17`、`ch18`、`ch19`、`ch20`
- **黃金標準**：Cadence Virtuoso Studio（設計環境）+ Spectre X / Synopsys PrimeSim HSPICE（模擬引擎）（信心：高）
- **核心交付產物**：`.oa`（OpenAccess）、`.sp` / `.scs`、`.cdl`、`.gds`、`.oasis`、`.il`（SKILL）
- **業界主導機制**：
  - **設計與佈局環境**：**Cadence Virtuoso Studio** 在類比、混合訊號（AMS）、RFIC 與 SRAM 客製佈局市場擁有壓倒性市佔。原因在於 Foundry 提供的客製 PDK、參數化元件（PCell）與驗證介面（ADE）皆優先針對 Virtuoso 的 OpenAccess 資料庫與 SKILL 語言開發，轉移成本極高。Synopsys **Custom Compiler** 雖以 Python/Tcl 與互通 PDK（iPDK）切入，仍屬挑戰者地位（信心：高）。
  - **SPICE 模擬引擎**：實務上 Virtuoso 使用者常依任務跨廠牌掛載模擬引擎——[Cadence Spectre X](https://www.cadence.com/en_US/home/tools/custom-ic-analog-rf-design/circuit-simulation/spectre-x-simulator.html) 具備最佳環境整合度與大規模平行化能力；[Synopsys PrimeSim HSPICE](https://www.synopsys.com/implementation-and-signoff/ams-simulation/primesim-hspice.html) 長期被公認為元件模型校準與標準元件特徵化的黃金精度標準，並搭配 [PrimeSim SPICE](https://www.synopsys.com/implementation-and-signoff/ams-simulation/primesim-spice.html) 處理大型混合訊號；**Siemens Analog FastSPICE (AFS)** 則以高速奈米精度在大型類比與記憶體驗證廣受青睞；高頻 RFIC 與微波領域則廣泛整合 [Keysight ADS](https://www.keysight.com/us/en/products/design-engineering-software/electronic-design-automation/advanced-design-system-ads.html) 與 RFPro 進行電磁場協同模擬（信心：高）。
  - **開源生態**：以 **Xschem**（電路圖）、**ngspice**（SPICE 模擬）、[Magic / KLayout](https://opencircuitdesign.com/welcome.html)（佈局）構成完整的開源類比設計鏈（信心：高）。

### Stage 7：封裝、載板與 2.5D/3D-IC 異質整合協同設計
- **對應章節**：`ch21`、`ch24`
- **黃金標準**：Synopsys 3DIC Compiler、Cadence Integrity 3D-IC / Allegro X & Siemens Calibre 3DSTACK（信心：高）
- **核心交付產物**：`.3dblox`、`.gds`、`.oasis`、`.mcm` / `.sip`、`.snp`（Touchstone S-Parameters）、`.ctm`、`.cpm`
- **業界主導機制**：
  - AI 加速器與 HPC 晶片高度仰賴 **TSMC 3DFabric**（CoWoS、InFO、TSMC-SoIC）與 **TSMC 3Dblox** 開放標準，傳統「晶片與封裝各自獨立設計」的模式已無法解決數十萬根微凸塊（Micro-bump）對齊、矽中介層繞線與 3D 堆疊散熱問題（信心：高）。
  - **協同規劃與多物理場分析**呈現雙強競逐：[Synopsys 3DIC Compiler](https://www.synopsys.com/implementation-and-signoff/3dic-design.html) 在收購 Ansys 後原生整合 RedHawk-SC Electrothermal 與電磁分析，並於 [2025 年深化 TSMC 3DFabric 認證](https://ansys.synopsys.com/zh-tw/news-center/press-releases/9-24-25-snps-tsmc-enable-2d-3d-design-solutions)；[Cadence Integrity 3D-IC](https://www.cadence.com/zh_TW/home/company/newsroom/press-releases/pr/2023/cadence-delivers-new-design-flows-based-on-the-integrity-3d-ic.html) 則結合深耕封裝與高速 PCB 市場的 **Allegro X** 與 **Sigrity X / Clarity / Celsius** 形成完整晶片到系統平台。
  - **跨晶粒實體驗證**：[Siemens EDA Calibre 3DSTACK](https://www.siemens.com/zh-tw/products/ic/calibre-design/calibre-3d-ic/3dstack/) 承襲 Calibre 在單晶粒的簽核權威，成為驗證跨晶粒連接性（System-level LVS）與 3D 堆疊對齊規則（3D DRC）的關鍵標準，並搭配 **Siemens Xpedition** 支援先進封裝與載板設計；高速通道與射頻封裝建模則常輔以 [Keysight ADS](https://www.keysight.com/us/en/products/design-engineering-software/electronic-design-automation/advanced-design-system-ads.html)（信心：高）。

---

## 3. 跨階段總覽對照表

| 階段 | 黃金簽核／主導標準 | 核心護城河 | 開源／替代定位 | 信心 |
| --- | --- | --- | --- | --- |
| 1. P&R | Synopsys Fusion Compiler & Cadence Innovus | 單一資料模型、AI 最佳化與 TSMC OIP 先進節點認證 | Siemens Aprisa；開源 OpenROAD | 高 |
| 2. STA / SI | Synopsys PrimeTime / PrimeTime SI | Foundry `.lib` 與 POCV/MIS 黃金校準基準 | Cadence Tempus；開源 OpenSTA | 高 |
| 3. PEX | Synopsys StarRC（數位）& Siemens Calibre xACT（類比） | Foundry 優先加密製程檔與 LVS/STA 精度相關性 | Cadence Quantus；開源 OpenRCX / Magic | 高 |
| 4. Physical Verification | Siemens Calibre（nmDRC / nmLVS / PERC） | 全球 Foundry 專屬 SVRF/TVF 黃金規則檔生態 | Synopsys ICV、Cadence Pegasus；開源 KLayout / Magic / Netgen | 高 |
| 5. PI / IR Drop / EM | Synopsys (Ansys) RedHawk-SC & Totem | 大規模動態電源網格精度與 2025 年併購後端到端整合 | Cadence Voltus / Voltus-XFi、Siemens mPower；開源 PDNSim | 高 |
| 6. Analog / Custom | Cadence Virtuoso + Spectre X / PrimeSim HSPICE | OpenAccess/SKILL 生態與 Foundry 優先 PDK/PCell | Synopsys Custom Compiler、Siemens AFS、Keysight ADS；開源 Xschem / ngspice | 高 |
| 7. Package & 2.5D/3D-IC | Synopsys 3DIC Compiler、Cadence Integrity 3D-IC / Allegro X & Calibre 3DSTACK | TSMC 3DFabric/3Dblox 認證與跨晶粒多物理場／實體簽核 | Siemens Xpedition、Keysight ADS；開源 KiCad（僅 PCB） | 高 |

---

## 4. 參考來源清單（Sources）

1. Synopsys — Fusion Compiler RTL-to-GDSII Product Page: https://www.synopsys.com/implementation-and-signoff/physical-implementation/fusion-compiler.html
2. Synopsys Investor Relations (2025) — Synopsys and TSMC Usher In Angstrom-Scale Designs with Certified EDA Flows on Advanced TSMC A16 and N2P Processes: https://investor.synopsys.com/news/news-details/2025/Synopsys-and-TSMC-Usher-In-Angstrom-Scale-Designs-with-Certified-EDA-Flows-on-Advanced-TSMC-A16-and-N2P-Processes/default.aspx
3. Cadence Newsroom — Cadence Digital and Signoff Full-Flow and Custom/Analog Tools Certified by TSMC: https://www.cadence.com/en_US/home/company/newsroom/press-releases/pr/2019/cadence-digital-and-signoff-full-flow-and-custom-analog-tools-ce.html
4. TSMC — Open Innovation Platform (OIP) EDA Alliance: https://www.tsmc.com/english/dedicatedFoundry/oip/eda_alliance
5. Siemens EDA — IC Design and Verification Offerings (Aprisa, mPower, Calibre): https://www.siemens.com/en-us/products/ic/offerings/
6. Siemens EDA — Calibre Physical Verification Platform (nmDRC / nmLVS): https://www.siemens.com/en-us/products/ic/calibre-design/physical-verification/
7. Siemens EDA Calibre Blog (2025) — Design Rule Checking (DRC) and SVRF Guide: https://blogs.sw.siemens.com/calibre/2025/10/30/design-rule-checking-guide/
8. Siemens EDA — Calibre PERC Reliability Verification: https://www.siemens.com/en-us/products/ic/calibre-design/reliability-verification/perc/
9. Siemens EDA Technical Paper — Calibre RealTime Custom DRC: https://resources.sw.siemens.com/en-US/technical-paper-calibre-realtime-custom-drc-places-signoff-verification-into-the-custom-ic/
10. Synopsys Investor Relations (July 17, 2025) — Synopsys Completes Acquisition of Ansys: https://investor.synopsys.com/news/news-details/2025/Synopsys-Completes-Acquisition-of-Ansys/default.aspx
11. Synopsys — RedHawk-SC Power Integrity and Reliability Signoff: https://www.synopsys.com/implementation-and-signoff/signoff/redhawk-sc.html
12. Synopsys — Totem Transistor-Level Power Integrity Signoff: https://www.synopsys.com/implementation-and-signoff/signoff/totem.html
13. Synopsys / Ansys Press Release (September 24, 2025) — Synopsys and TSMC Enable 2D and 3D-IC Design Solutions: https://ansys.synopsys.com/zh-tw/news-center/press-releases/9-24-25-snps-tsmc-enable-2d-3d-design-solutions
14. Cadence — Voltus IC Power Integrity Solution: https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/silicon-signoff/voltus-ic-power-integrity-solution.html
15. Cadence — Voltus-XFi Custom Power Integrity Solution: https://www.cadence.com/en_US/home/tools/custom-ic-analog-rf-design/power-integrity/voltus-xfi-custom-power-integrity-solution.html
16. Cadence — Spectre X Circuit Simulator: https://www.cadence.com/en_US/home/tools/custom-ic-analog-rf-design/circuit-simulation/spectre-x-simulator.html
17. Synopsys — PrimeSim HSPICE Golden Circuit Simulator: https://www.synopsys.com/implementation-and-signoff/ams-simulation/primesim-hspice.html
18. Synopsys — PrimeSim SPICE Circuit Simulator: https://www.synopsys.com/implementation-and-signoff/ams-simulation/primesim-spice.html
19. Keysight — Advanced Design System (ADS): https://www.keysight.com/us/en/products/design-engineering-software/electronic-design-automation/advanced-design-system-ads.html
20. Synopsys — 3DIC Compiler Multi-Die System Design: https://www.synopsys.com/implementation-and-signoff/3dic-design.html
21. Cadence Newsroom — Cadence Delivers New Design Flows Based on Integrity 3D-IC with TSMC 3DFabric and 3Dblox: https://www.cadence.com/zh_TW/home/company/newsroom/press-releases/pr/2023/cadence-delivers-new-design-flows-based-on-the-integrity-3d-ic.html
22. Siemens EDA — Calibre 3DSTACK Multi-Die Physical Verification: https://www.siemens.com/zh-tw/products/ic/calibre-design/calibre-3d-ic/3dstack/
23. Open Circuit Design — Magic, Netgen, and Open_PDKs: https://opencircuitdesign.com/welcome.html
24. Antmicro — OpenROAD Open-Source ASIC Design Productivity: https://antmicro.com/asic-design-productivity/
