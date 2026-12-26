# Track 3 深度研究報告：先進製程必跑 EDA 簽核與驗證項目（7nm / 5nm / 3nm FinFET → 2nm GAA / BSPDN & 2.5D/3D-IC）

- **研究軌道**：Track 3（`eda-advanced-node-researcher`）
- **適用版本**：IC Design Knowledge Hub v1.2.0
- **涵蓋生態**：Synopsys、Cadence、Siemens EDA、Ansys（現併入 Synopsys 體系），以及 TSMC OIP（N3/N2/A16/3DFabric）、Intel Foundry（18A RibbonFET/PowerVia）、Samsung Foundry（SAFE-QEDA）公開認證公告。
- **合規聲明**：全份研究與工具清單零中國來源 EDA 工具、供應商或服務。

---

## 執行摘要

在 **28nm 以上成熟製程（Mature Nodes）**，單晶片（Monolithic）數位與類比設計多能依賴單次 DUV 微影、固定全局 OCV 降額（Flat Derate）、靜態 IR 壓降、幾何式 DRC/LVS，以及晶片與封裝分段獨立驗證完成流片。

然而當製程推進至 **7nm / 5nm / 3nm FinFET**、邁向 **2nm GAA 奈米片（Nanosheet）與背面供電（BSPDN，如 TSMC A16 Super Power Rail、Intel 18A PowerVia）**，並同步結合 **2.5D/3D-IC（CoWoS、SoIC、EMIB、Chiplet/UCIe）** 後，物理微縮與異質堆疊引發強烈的**多物理場耦合（電、熱、應力、微影隨機效應與長期老化）**。以下六大類驗證項目已從「選配最佳化」轉變為晶圓代工廠流片前**強制簽核門禁（Mandatory Tape-Out Signoff Gates）**。

| 順序 | 類別 | 製程門檻 | 領域 | 可信度 | 核心代表工具 |
|---|---|---|---|---|---|
| 1 | 多重曝光著色、EUV 微影／OPC／LFD 與 CMP 智慧填金屬 | ≤ 16nm / 7nm EUV / 3nm–2nm | Back-End | 高 | Siemens Calibre Multi-Patterning / SmartFill / LFD、Synopsys IC Validator |
| 2 | 統計變異意識時序（POCV/SOCV + LVF）與老化／自熱效應 | ≤ 16nm / 7nm–3nm FinFET / 2nm GAA | Back-End | 高 | Synopsys PrimeTime、Cadence Tempus、StarRC / Quantus |
| 3 | 動態 IR 壓降意識 STA、Fin／閘極級 EM 與背面供電（BSPDN） | ≤ 7nm / 3nm FinFET / 2nm–A16 BSPDN | Back-End | 高 | Ansys RedHawk-SC / Totem、Cadence Voltus、PrimeTime / Tempus |
| 4 | 全晶片 ESD、閂鎖效應與多電源域電氣可靠度（PERC） | ≤ 16nm / 7nm–2nm FinFET & GAA | Back-End | 高 | Siemens Calibre PERC、Ansys PathFinder-SC |
| 5 | 多電壓 UPF 形式驗證與低功耗意識等價性檢查 | ≤ 28nm SoC / 強制 ≤ 7nm–2nm | Front-End | 高 | Synopsys VC LP / VC Formal、Cadence Conformal Low Power |
| 6 | 2.5D/3D-IC 多物理場協同簽核與矽生命週期管理（SLM） | 2.5D/3D-IC CoWoS / SoIC / ≤ 5nm–2nm | System / Cross-Domain | 高 | Synopsys 3DIC Compiler / SLM、Ansys RedHawk-SC Electrothermal、Cadence Integrity 3D-IC、Siemens Calibre 3DSTACK / Tessent Multi-die |

---

## 六大先進製程必跑檢查深度解析

### 1. 多重曝光著色、EUV 微影／OPC／LFD 與 CMP 智慧填金屬（可信度：高）

- **成熟製程（28nm+）常規做法**：多數關鍵層仍採單次沉浸式 DUV 曝光，設計團隊僅需執行常規幾何 DRC、晶圓廠後端規則式 OPC，以及基於金屬密度窗格的均勻假金屬填補（Dummy Fill）來維持化學機械平坦化（CMP）均勻性。
- **先進製程（≤ 16nm / 7nm EUV / 3nm–2nm）強制新增項目與物理原因**：
  1. **多重曝光分解與著色（DPT/MPT Coloring）**：即使 7nm 以下導入 EUV 降低部分光罩數，最微細金屬層與自對準多重曝光層仍存在嚴格的著色分解、拼接（Stitching）與同色／異色間距規則，未通過著色檢查即無法拆版。
  2. **EUV 微影友善設計（LFD）與 OPC 熱點模擬**：EUV 面臨光子隨機效應（Stochastic Effects）、光罩 3D 陰影（Mask 3D Shadowing）與邊緣放置誤差（EPE），必須於流片前以代工廠驗證的製程窗口模型執行微影熱點模擬，攔截橋接（Bridging）、夾斷（Pinching）與線端短路 [1][2]。
  3. **寄生電容意識 CMP 智慧填金屬（SmartFill）**：在 N3、N2P 與 A16 節點，假金屬不僅影響平坦化，更直接改變耦合電容與關鍵路徑時序；Calibre YieldEnhancer SmartFill 須與寄生萃取及 DRC 規則檔協同簽核 [1][2]。
- **公開認證證據**：Siemens EDA 於 2025 年 TSMC OIP 生態系統論壇宣布，Calibre nmDRC、nmLVS、xACT、YieldEnhancer SmartFill 與 Calibre Vision AI 已完成 TSMC N3、N2P 及 A16 認證，並支援 N2 區域獨立規則檢查（LSVRF） [1][2]。
- **漏跑失效風險**：著色衝突導致無法產生光罩資料、晶圓出現大量系統性微影橋接／斷線，或 CMP 碟陷與過大耦合電容導致時序與良率雙重崩跌。

---

### 2. 統計變異意識時序分析（POCV/SOCV + LVF）與老化／自熱效應（可信度：高）

- **成熟製程（28nm+）常規做法**：使用全局固定 OCV 降額係數（Flat OCV Derate）涵蓋片上變異，搭配標準 PVT 簽核角落即可收斂；元件老化與局部發熱通常併入粗略的靜態頻率餘裕。
- **先進製程（≤ 16nm / 7nm–3nm FinFET / 2nm GAA）強制新增項目與物理原因**：
  1. **POCV / SOCV 與 LVF 元件庫**：在 N3 FinFET 與 N2 GAA 奈米片節點 [3]，隨機摻雜起伏、線緣粗糙度等局部隨機變異占比大幅拉高。固定全局降額在多級路徑上過度悲觀，會扼殺 PPA；因此必須採用包含延遲與轉換時間平均值（μ）及標準差（σ）的 **LVF（Library Variation Format）** 模型，在 Synopsys PrimeTime（POCV）或 Cadence Tempus（SOCV）中執行統計時序簽核 [4]。
  2. **自熱效應（Self-Heating Effect, SHE）**：FinFET 與全環繞閘極（GAA）奈米片通道被介電質與閘極緊密包覆，熱傳導路徑嚴重受限。高切換率區塊會產生顯著局部溫升（T_local 遠高於環境溫度），改變載子遷移率與驅動電流，必須將功率熱圖導入時序引擎動態修正胞元延遲 [4]。
  3. **元件老化（BTI / HCI）壽命終期簽核**：長期偏壓與高電場應力造成臨界電壓漂移（NBTI/PBTI）與熱載子注入（HCI）退化，必須同時簽核「出廠零時（T0）」與「壽命終期（EOL）」時序角落。
- **漏跑失效風險**：若沿用固定降額會造成過度設計與面積浪費；若未跑 SHE 與老化簽核，晶片雖可通過出廠測試，卻會在資料中心或車用場域運行數月至數年後出現頻率衰退與間歇性時序錯誤。

---

### 3. 動態 IR 壓降意識 STA、Fin／閘極級 EM 與背面供電（BSPDN, 2nm/A16）（可信度：高）

- **成熟製程（28nm+）常規做法**：供電電壓較高、金屬線寬充裕，多以靜態 IR 壓降搭配頂層與中層金屬平均電流電遷移（EM）檢查為主；STA 通常假設全晶片處於固定最差供電電壓。
- **先進製程（≤ 7nm / 3nm FinFET / 2nm–A16 BSPDN）強制新增項目與物理原因**：
  1. **動態 IR 壓降意識 STA（IR-Aware STA）**：在低於 0.75V 的先進節點，僅數十毫伏的瞬態壓降即可造成顯著的閘延遲劣化。必須透過 Ansys RedHawk-SC 或 Cadence Voltus 計算向量／無向量動態壓降場，回灌至 PrimeTime／Tempus 針對每個實例的實際電壓重算時序 [5]。
  2. **Fin／奈米片接點與局部互連 EM**：微縮後局部接觸孔（Contact/Via）與底層金屬電流密度飆升，需檢查峰值（Peak）、均方根（RMS，影響焦耳熱）與平均（Average）電流 EM。
  3. **背面供電網路（BSPDN）多物理場簽核**：TSMC A16（Super Power Rail）與 Intel 18A（PowerVia）將供電金屬移至晶圓背面，透過垂直背面接點（如 VB / TSV）直連電晶體源極／汲極，雖然大幅降低整體 IR 壓降與正面繞線壅塞，但背面接觸點與埋入式電源軌的局部電流密度與熱流路徑截然不同 [5][6][7]。Ansys RedHawk-SC／Totem 與 Cadence Voltus 皆已針對 Intel 18A PowerVia 與 TSMC N2/A16 完成認證 [5][6][7]。
- **漏跑失效風險**：AI／HPC 晶片在峰值切換負載下出現局部電壓驟降導致靜默運算錯誤，或背面貫孔與微細接點因焦耳熱與電遷移提早斷路失效。

---

### 4. 全晶片 ESD、閂鎖效應與多電源域電氣可靠度驗證（Calibre PERC）（可信度：高）

- **成熟製程（28nm+）常規做法**：仰賴幾何式 DRC 檢查井區接觸（Well Tap）間距，並以人工或簡易腳本檢視 I/O 環的 ESD 鉗位電路配置。
- **先進製程（≤ 16nm / 7nm–2nm FinFET & GAA）強制新增項目與物理原因**：
  1. **薄閘極氧化層與複雜 ESD 路徑**：先進 FinFET／GAA 的氧化層耐壓視窗極窄，靜電放電瞬間的電壓過衝極易擊穿核心元件。單純幾何 DRC 缺乏電路拓撲資訊，必須使用 **Siemens Calibre PERC** 結合實體佈局與 SPICE 網表進行情境意識驗證，量測全晶片 ESD 放電路徑的點對點電阻（P2P）與峰值電流密度（CD），確保鉗位元件尺寸與電源匯流排足堪負荷 [8]。
  2. **多電源域電氣過壓（EOS）與跨網表檢查**：自動驗證不同電壓域間的訊號保護電路是否齊全，避免低壓核心電晶體承受高壓 I/O 應力 [8]。
  3. **攻擊者／受害者閂鎖（Latch-Up）與保護環驗證**：針對高風險切換節點（Aggressor）與敏感井區（Victim），自動檢查保護環寬度、偏壓連線與缺口，防止少數載子注入觸發寄生雙極電晶體（BJT）閂鎖 [8]。
- **公開認證證據**：Siemens Calibre PERC 已獲 TSMC N3E、N2/N2P（含雲端大規模分散式簽核）與 Intel Foundry 18A 認證 [1][8][9]。
- **漏跑失效風險**：晶片在封裝測試（HBM/CDM）階段即發生 ESD 擊穿報廢，或於系統上電時因跨電源域漏電或閂鎖效應造成永久性硬體損毀。

---

### 5. 多電壓 UPF 形式驗證與低功耗意識等價性檢查（前端進階檢查）（可信度：高）

- **成熟製程（28nm+）常規做法**：多數成熟節點控制晶片僅有單一或少數電源域，低功耗邏輯多以 RTL 動態模擬驗證，邏輯等價性檢查（LEC）多忽略電源切換狀態。
- **先進製程（≤ 28nm SoC，於 ≤ 7nm–2nm 為強制）新增項目與物理原因**：
  1. **IEEE 1801（UPF）靜態低功耗簽核**：先進節點靜態漏電與動態功耗壓力迫使 SoC 導入大量電源關斷域（Power-Gated Islands）與動態調壓調頻（DVFS）。前端必須在 RTL 階段即透過 **Synopsys VC LP** 或 **Cadence Conformal Low Power（CLP）** 讀入 UPF 電源意圖，靜態檢查所有跨電源域訊號是否正確插入隔離胞元（Isolation Cells）、位準轉換器（Level Shifters）、電源開關（Power Switches）與狀態保留暫存器（Retention Flops），並核對 Always-On 緩衝器路徑 [10][11][12]。
  2. **電源意識等價性檢查（PA-LEC）與形式驗證**：合成與佈局繞線工具自動插入低功耗元件後，必須透過 CLP 執行電源意識 LEC，確保跨電源狀態下閘級網表與 RTL 功能完全等價 [11]；並以 Synopsys VC Formal 數學證明上下電與休眠喚醒序列不存在死鎖或未初始化傳播（X-propagation）。
- **漏跑失效風險**：斷電域輸出浮接訊號導致接收端產生巨大貫通短路電流（Crowbar Current）、跨電壓域訊號邏輯翻轉錯誤，或晶片進入深層休眠後無法喚醒，且此類架構缺陷無法靠韌體修補。

---

### 6. 2.5D/3D-IC 多物理場協同簽核與矽生命週期管理（SLM）（可信度：高）

- **成熟製程（28nm+）常規做法**：單晶片封裝採晶片設計團隊與封裝廠分段作業，散熱以簡化熱阻網路（Compact Thermal Model）估算，晶片測試止於出廠前自動測試機台（ATE）掃描。
- **先進製程（2.5D/3D-IC CoWoS / SoIC / ≤ 5nm–2nm）強制新增項目與物理原因**：
  1. **多物理場熱與熱機械翹曲應力協同簽核**：3D 堆疊（TSMC SoIC）與 2.5D 中介層（CoWoS、Intel EMIB）將多顆高功耗小晶片緊密整合，垂直熱阻劇增且異質材料熱膨脹係數（CTE）不匹配會引發顯著翹曲與機械應力（Warpage/Stress），進而影響載子遷移率與鍵合可靠度。必須使用 **Ansys RedHawk-SC Electrothermal** 耦合 **Synopsys 3DIC Compiler** 或 **Cadence Integrity 3D-IC** 進行跨晶片熱－電－應力協同簽核 [13][14][15][16]。
  2. **3D 實體系統驗證（3D LVS/DRC）與高速 Die-to-Die（UCIe）**：依循 TSMC **3Dblox** 開放標準，透過 **Siemens Calibre 3DSTACK** 驗證跨晶片微凸塊、矽穿孔（TSV）與混合鍵合（Hybrid Bonding）的對準、連線正確性與熱膨脹間距 [1][13]；並驗證 UCIe 晶片間高速介面的訊號完整性與電源完整性（SI/PI） [14]。
  3. **多晶片 DFT（Multi-Die DFT）與矽生命週期管理（SLM）**：堆疊內部裸晶缺乏直接外部接腳，必須導入 **Siemens Tessent Multi-die** 實現跨晶片與 UCIe 鏈路測試 [17]；同時於先進節點裸晶內嵌 **Synopsys SLM** 的 PVT（製程、電壓、溫度）與路徑延遲退化監控 IP，實現從晶圓良率爬坡到資料中心／車用現場的持續健康遙測與預防性維護 [18]。
- **漏跑失效風險**：高價已知良裸晶（KGD）於堆疊後因微凸塊錯位或混合鍵合翹曲開裂整顆報廢、系統運作時發生熱失控，或現場老化無法預警導致大規模運算節點故障。

---

## 跨晶圓代工廠公開認證生態對照（2025–2026 摘要）

| 晶圓代工平台 | 核心先進技術節點 | 認證關鍵 EDA 生態與重點（可信度：高） |
|---|---|---|
| **TSMC OIP / 3DFabric Alliance** | N3E/N3P、N2/N2P（GAA）、A16（Super Power Rail BSPDN）、CoWoS / SoIC / 3Dblox | Synopsys（3DIC Compiler、PrimeTime、SLM）、Cadence（Voltus、Tempus、Integrity 3D-IC）、Siemens（Calibre nmDRC/LVS/PERC/SmartFill/3DSTACK）、Ansys（RedHawk-SC Electrothermal）全線認證 [1][2][5][13][16]。 |
| **Intel Foundry** | Intel 18A / 18A-P（RibbonFET GAA + PowerVia BSPDN）、Intel 14A、EMIB / EMIB-T | Ansys RedHawk-SC/Totem/HFSS-IC Pro 完成 18A PowerVia 多物理場認證；Siemens Calibre nmPlatform 與 Solido 完成 PDK 認證；Cadence 與 Synopsys 完成 AI 驅動參考流程與 18A-P 認證 [6][7][9]。 |
| **Samsung Foundry SAFE™** | 3nm GAA、2nm GAA、2.5D/3D Cube 封裝 | 透過 **SAFE-QEDA** 品質認證機制，涵蓋 Synopsys、Cadence、Siemens EDA 與 Ansys 之 GAA 數位實作、簽核與先進封裝流程 [19]。 |

---

## 編號來源清單

1. Siemens Digital Industries Software, *Siemens collaborates with TSMC on N2/N2P, N3, A16 and 3DFabric certifications (OIP 2025)*: https://news.siemens.com/en-us/siemens-tsmc-oip-2025/
2. Siemens Digital Industries Software, *Siemens expands TSMC certifications for N2P, A16 and Calibre Vision AI (OIP NA 2025)*: https://news.siemens.com/en-us/siemens-tsmc-oip-na-2025/
3. TSMC Research, *Logic Technology Research (FinFET & GAA Nanosheet)*: https://research.tsmc.com/english/research/logic/publish-time-1.html
4. Synopsys, *PrimeTime Timing Signoff Solution*: https://www.synopsys.com/implementation-and-signoff/signoff/primetime.html
5. EE Times Asia, *Cadence and TSMC Expand Certified AI and HPC Flows Across Advanced Nodes, Chiplets and 3D-IC*: https://www.eetasia.com/cadence-and-tsmc-expand-certified-ai-and-hpc-flows-across-advanced-nodes-chiplets-and-3d-ic/
6. Ansys / Synopsys Newsroom, *Ansys Multiphysics Signoff Solutions Certified for Intel 18A PowerVia and RibbonFET*: https://ansys.synopsys.com/zh-tw/news-center/press-releases/4-29-25-anss-intel-18a-cert
7. Cadence Community Corporate News, *Cadence Certifies AI-Driven Reference Flows for Intel 18A-P and Intel 14A*: https://community.cadence.com/cadence_blogs_8/b/corporate-news/posts/cadence-certifies-ai-driven-reference-flows-for-intel-18a-p-and-intel-14a
8. Siemens EDA, *Calibre PERC Reliability Verification Platform*: https://www.siemens.com/en-us/products/ic/calibre-design/reliability-verification/perc/
9. Siemens Digital Industries Software, *Siemens and Intel Foundry 18A PDK & Calibre Certification (2025)*: https://news.siemens.com/en-us/siemens-intel-foundry-2025/
10. Synopsys, *VC LP Static Low-Power Verification Datasheet*: https://www.synopsys.com/content/dam/synopsys/verification/datasheets/vc-lp-ds.pdf
11. Cadence, *Conformal Low Power Datasheet*: https://www.cadence.com/en_US/home/resources/datasheets/encounter-conformal-low-power-ds.html
12. Accellera, *Low Power Verification with IEEE 1801 UPF*: https://www.accellera.org/images/resources/videos/Low_Power_with_UPF_2013.pdf
13. TSMC, *TSMC 3DFabric Technology Overview*: https://esg.tsmc.com/en-US/articles/285
14. Synopsys, *3DIC Compiler Multi-Die Design Platform*: https://www.synopsys.com/zh-tw/implementation-and-signoff/3dic-design.html
15. Synopsys / Ansys, *RedHawk-SC Electrothermal Multi-Physics Signoff*: https://www.synopsys.com/zh-tw/implementation-and-signoff/signoff/redhawk-sc-electrothermal.html
16. Cadence, *What is 3D-IC & Integrity 3D-IC Platform*: https://www.cadence.com/zh_TW/home/explore/what-is-3dic.html
17. Siemens EDA, *Tessent Multi-Die DFT Solution*: https://www.siemens.com/zh-tw/products/ic/tessent/test/multi-die/
18. Synopsys, *Silicon Lifecycle Management (SLM) Solutions*: https://www.synopsys.com/solutions/silicon-lifecycle-management.html
19. Samsung Semiconductor, *Samsung Foundry SAFE™ EDA Ecosystem*: https://semiconductor.samsung.com/foundry/safe/eda/
