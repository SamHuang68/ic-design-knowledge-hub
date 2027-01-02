# Track 2 電源完整性（Power Integrity, PI）：從 VRM 到電晶體

- 資安層級：L1，只用公開資料。查閱日期：2027-01-02。
- 證據分級沿用 `research-methodology.md`（E1–E4）。「讀取」欄說明實際開啟的是原件、摘要或二手轉述。
- 與既有章節的分工：第 15 章已講晶粒內電源網格與背面供電，第 16 章已講 IR Drop／EM 簽核，第 18 章已講 LDO，第 21 章已講封裝類型。本檔補上「整條供電路徑」以及各段的分工。

## 1. 摘要

1. PI 的目標可以寫成一個阻抗上限：Z_target = VDD × 允許漣波比例 ÷ 負載電流步階。以 0.8 V、5%、500 A 步階計算，上限只有 80 µΩ（第 3.1 節）。
2. 供電路徑的每一段只在某個頻帶有效。VRM 管低頻，電路板電容管中頻，封裝與晶粒電容管高頻。分界主要由各段之間的寄生電感決定，不是由電容的名稱決定。
3. 晶粒內的解法有上限。晶粒電容（C_die）與封裝電感（L_pkg）會形成諧振，也就是第一次下陷（first droop）。增加晶粒電容要付出面積與漏電；降低電感則必須改封裝。
4. 壓降的代價是保護帶（guardband）。已發表的量測顯示，GPU 電壓保護帶約 20%；POWER7 收回約一半保護帶後，晶片功耗少 20%，效能不變。
5. AI 加速器的核心電源軌已有公開的 1000 A 以上設計。電壓越低、功率越高，目標阻抗收緊得越快（與 V² 成正比、與 P 成反比）。
6. 垂直供電、中介層深溝槽電容與背面供電各修一段路徑，彼此不能互相取代。

## 2. 事實表

### 2.1 目標阻抗法

| # | 主張 | 數值與條件 | 級別 | 來源（年份） | 讀取 |
|---|---|---|---|---|---|
| A1 | 系統化設計方法的起源論文：先訂寬頻目標阻抗，再選 VRM、大容量電容與陶瓷電容來滿足，並以時域模擬檢查負載暫態 | 陶瓷電容的並聯數量主要由 ESR 與 ESL 決定 | E1 | Smith, Anderson, Forehand, Pelc, Roy, "Power distribution system design methodology and capacitor selection for modern CMOS technology," IEEE Trans. Adv. Packag., 22(3), 284–291（1999），DOI 10.1109/6040.784476；https://api.openalex.org/works/doi:10.1109/6040.784476 | 摘要（全文付費） |
| A2 | 「target impedance」一詞在 IEEE 文獻中更早見於 1998 年 Roy、Smith、Prymak 的論文，1999 年才成為完整方法 | 最簡定義：可容許電壓偏移 ÷ 最大負載電流變化 | E3 | Koether et al., "Determining the Requirements, Die vs. Package vs. Board: Multi-level PDN Design," DesignCon（2025）；https://suddendocs.samtec.com/notesandwhitepapers/samtec-dc25-paper-determining-the-requirements-die-vs-package-vs-board.pdf | 原件（附錄） |
| A3 | 原始方法的假設：線性非時變、最小相位、單一集總節點、單一 PDN 供應單一核心 | 同文指出：只用目標阻抗不夠，還要加計 VRM 雜訊、直流調節、IR drop 與其他電源軌的串擾 | E3 | 同 A2 | 原件 |
| A4 | 阻抗達標不等於電壓達標：同一個阻抗峰，偏移量隨電流波形不同而差很多 | 模擬：峰值 126 mΩ、Q 5.56、電流 0–2 A。單一步階 43 mV；諧振頻率弦波 124 mV；諧振頻率方波 158 mV（約 3.7 倍） | E3 | Sandler, "Target Impedance Limitations and Rogue Wave Assessments on PDN Performance," DesignCon（2015）；https://www.signalintegrityjournal.com/articles/788-target-impedance-limitations-and-rogue-wave-assessments-on-pdn-performance | 原件（網頁版） |
| A5 | 現代大電流核心電源軌的目標已到數十 µΩ | 2000 A 電源軌的 PDN 標示為 40 µΩ | E3 | Sandler et al., "Design, Simulation, and Validation Challenges of a Scalable 2000 Amp Core Power Rail," DesignCon（2024）；https://www.picotest.com/wp-content/uploads/2024/09/Design-Simulation-And-Validation-Challenges-2000-Amp-Core-Power-Rail-1.pdf | 原件（簡報） |
| A6 | 常用的電壓容許範圍 | 標稱電壓的 5–10%（經驗法則）；另一篇寫雜訊總額度常取 10%，其中約 2–3% 給直流壓降，其餘給暫態 | E3 | Zahner et al., arXiv 2611.21982（2026）https://arxiv.org/pdf/2611.21982；Yue et al., arXiv 2609.24904（2026）https://arxiv.org/pdf/2609.24904 | 原件（兩篇皆為預印本；前者註明投稿 IEEE 中） |

### 2.2 頻率分工與第一次下陷

| # | 主張 | 數值與條件 | 級別 | 來源（年份） | 讀取 |
|---|---|---|---|---|---|
| B1 | VRM 的有效範圍 | DC 到 VRM 切換頻率，目前常見約 1 MHz（上限說法不一，見第 4 節） | E3 | arXiv 2611.21982（2026） | 原件 |
| B2 | 電路板的大容量電容與近端陶瓷電容 | 約 0.1–100 MHz；同文另寫主機板電容的用處到約 10 MHz 為止，原因是電路板、插座與電容本身的電感 | E3 | 同 B1 | 原件 |
| B3 | 封裝電容主要影響的頻段 | 增加封裝電容，可壓低 2–10 MHz（第二次下陷）的阻抗；縮短封裝電容到晶粒的電感，可壓低 100 MHz 附近（第一次下陷）的阻抗。以兩種測試封裝量測比較 | E1 | Min et al., "Embedded Capacitors in the Next Generation Processor," ECTC, 1225–（2013）；https://s3.wp.wsu.edu/uploads/sites/238/2014/10/Embedded-Capacitors-in-the-Next-Generation-Processor.pdf | 原件（作者單位為 Intel） |
| B4 | 晶粒電容 | 約 10 MHz 以上開始接手 | E3 | 同 B1 | 原件 |
| B5 | 三次下陷的成因。第一次：封裝與晶粒電感對晶粒電容。第二次：插座與封裝電感對封裝電容。第三次：電路板電感對電路板電容 | 第一次下陷通常在 50–200 MHz；第二、三次的幅度較小 | E1 | Kim et al., "AUDIT: Stress Testing the Automatic Way," MICRO（2012）；https://lca.ece.utexas.edu/pubs/young_micro12.pdf | 原件 |
| B6 | 三次下陷的時間尺度 | 第一次約數 ns，通常最深；第二次約數百 ns；第三次約數 µs。該文的大型 GPU 級 PDN 模型（晶粒 23.5 mm × 23.5 mm）第一次諧振在 30 MHz | E1 | "Modeling and Analysis of Power Supply Noise Tolerance with Fine-grained GALS Adaptive Clocks," ASYNC（2016）；https://research.nvidia.com/sites/default/files/pubs/2016-05_Modeling-and-Analysis/Camera_Submit_ASYNC2016.pdf | 原件（模擬） |
| B7 | 為何不能只靠晶粒內電容 | 加晶粒電容要付晶粒面積與漏電；降低封裝電感有效，但傳統封裝本身就占了大部分電感，只換低電感電容效果有限 | E1 | 同 B3；B5 亦指出面積與漏電限制 | 原件 |
| B8 | 重複的電流變化比單次步階更危險 | 在諧振頻率上重複的高低功耗切換會逐次累積；實測的諧振壓力程式比一般基準測試程式更早失效：zeusmp 可再低 125 mV 才失效（AMD Bulldozer 四模組處理器） | E1 | 同 B5 | 原件（硬體量測） |

### 2.3 壓降的代價

| # | 主張 | 數值與條件 | 級別 | 來源（年份） | 讀取 |
|---|---|---|---|---|---|
| C1 | GPU 電壓保護帶的直接量測 | 兩代架構的市售 GPU 約 20%；完全移除時節能最多 25%。電壓雜訊對最低工作電壓的影響大於製程與溫度變異 | E1 | Leng et al., "Safe Limits on Voltage Reduction Efficiency in GPUs," MICRO（2015），DOI 10.1145/2830772.2830811；https://api.openalex.org/works?search=Safe%20limits%20on%20voltage%20reduction%20efficiency%20in%20GPUs&per-page=1 | 摘要 |
| C2 | POWER7 保護帶收回約 50% | 電壓低 113–140 mV，晶片功耗少 20%，系統功耗少 18%，效能不變（SPEC CPU2006、3864 MHz、四顆處理器的伺服器） | E1 | Lefurgy et al., "Active Management of Timing Guardband to Save Energy in POWER7," MICRO（2011），DOI 10.1145/2155620.2155622；https://pdfs.semanticscholar.org/dc53/b42c845d70bd1b749e764a8c1bdf7ad716fa.pdf | 原件（作者會議簡報） |
| C3 | 同研究的上限（幾乎移除全部保護帶） | 晶片功耗少 24%，系統功耗少 21%；硬體可在約 5 ns 內降頻 7% 以因應快速下陷 | E1 | 同 C2 | 原件（簡報） |
| C4 | POWER7+ 的後續報告（收益數字較小，衡量範圍也不同） | VDD 電源軌功耗少 11%（SPEC CPU2006），效能損失可忽略 | E1 | Lefurgy et al., IEEE Micro 33(4), 35–45（2013），DOI 10.1109/MM.2013.52；https://api.openalex.org/works?search=Active%20Management%20of%20Timing%20Guardband%20to%20Save%20Energy%20in%20POWER7&per-page=2 | 摘要 |
| C5 | 22 nm 測試晶片：10% 下陷時，自適應時脈相對傳統設計的收益 | 1.0 V：吞吐量 +14%、能量 −3%；0.6 V：+31%、−15%。電壓越低，代價越大 | E1 | Bowman et al., Symp. VLSI Circuits, 94–95（2012），DOI 10.1109/VLSIC.2012.6243806；https://api.openalex.org/works/doi:10.1109/VLSIC.2012.6243806 | 摘要 |
| C6 | 16 nm 的同類量測 | 0.9 V：吞吐量 +13%、能量 −5%；0.6 V：+30%、−13%。同一晶圓的 109 顆晶粒，至少救回 10% 下陷所造成吞吐量損失的 90% | E1 | Bowman et al., IEEE JSSC 51(1), 8–17（2016；線上 2015），DOI 10.1109/JSSC.2015.2473655；https://api.openalex.org/works/doi:10.1109/JSSC.2015.2473655 | 摘要 |
| C7 | 近年伺服器處理器（IBM Telum II／z17，5.5 GHz）仍在收回保護帶 | 感測下陷並限流後，壓降約減半；連同錯誤復原等機制，晶片功耗少 18%、系統少 10%，平均限流低於 0.5% | E3 | Semiconductor Engineering 對 ISSCC 2025 論文 8.1 等的整理（2025）；https://semiengineering.com/ibms-tellum-ii-voltage-guard-band-reduction/ | 二手轉述；JSSC 正式論文（DOI 10.1109/JSSC.2025.3621731）只讀到摘要，摘要無數字 |

### 2.4 電流與功率

| # | 對象 | 公開數值 | 級別 | 來源（年份） | 讀取 |
|---|---|---|---|---|---|
| D1 | 機器學習 ASIC 核心電源軌 | 0.8 V、超過 1000 A，48 V 輸入，兩級轉換 | E1 | Gan, "Vertical Power Delivery for 1000 Amps Machine Learning ASICs," IEEE APEC, 906–909（2024），DOI 10.1109/APEC48139.2024.10509290；https://api.openalex.org/works/doi:10.1109/APEC48139.2024.10509290 | 摘要 |
| D2 | Cerebras WSE（晶圓級） | 總電流 20,000 A，約 0.8 V；系統約 20 kW | E3 | IEEE Spectrum（約 2020，發表日期未核對）；https://spectrum.ieee.org/cerebrass-giant-chip-will-smash-deep-learnings-speed-barrier | 原件（媒體報導，引述廠商） |
| D3 | 第二代 Intel Xeon Scalable，TDP 205 W | 輸入軌 VCCIN 標稱約 1.8 V：持續電流 112 A，最大 228 A（最長 2 ms）；封裝峰值功率 413 W。此為內建穩壓器的輸入，不是核心軌電流 | E1 | Intel 資料手冊 338845-001US，表 2-13、2-14（2019）；https://www.intel.com/content/dam/www/public/us/en/documents/datasheets/2nd-gen-xeon-scalable-datasheet-vol-1.pdf | 原件 |
| D4 | NVIDIA H100 SXM | TDP 最高 700 W（可設定） | E3 | NVIDIA 產品頁；https://www.nvidia.com/en-us/data-center/h100/ | 原件 |
| D5 | NVIDIA B200（HGX B200） | 每顆 TDP 最高 1000 W（可設定） | E3 | NVIDIA Blackwell Architecture Technical Brief V1.1（2024）；https://catalogone.com/wp-content/uploads/2024/06/NVIDIA-Blackwell-Technical-Brief.pdf | 原件，但為經銷商網站的鏡像；官方網址未找到 |
| D6 | Tesla Dojo 訓練模組 | 每模組 15 kW，供電與散熱走垂直方向，資料走水平方向 | E3 | Hot Chips 34 簡報（2022）；https://hc34.hotchips.org/assets/program/conference/day2/Machine%20Learning/HotChips_tesla_dojo_uarch.pdf | 原件 |
| D7 | 處理器電流趨勢 | 預估 2028 年達 2000 A 以上、電流密度 3 A/mm² 以上；供電電壓由約 1 V 降到約 0.6–0.8 V；閒置到滿載的電流變化率可達 2000 A/µs 以上 | E3 | arXiv 2611.21982（2026） | 原件（預印本，轉引他人） |

### 2.5 跨越邊界的三種做法

| # | 做法 | 修的是哪一段 | 數值與條件 | 級別 | 來源（年份） | 讀取 |
|---|---|---|---|---|---|---|
| F1 | 中介層深溝槽電容（DTC） | 把大電容放到晶粒正下方，繞過大部分封裝電感，對付第一次下陷 | CoWoS，300 nF/mm²。與沒有 DTC 相比，邏輯核心的 PDN 阻抗低 93%、第一次下陷低 72%；HBM2E PHY 的 VDDQ 同步切換雜訊低 62% | E1 | Chen et al., ECTC, 380–385（2020），DOI 10.1109/ECTC32862.2020.00068；https://api.openalex.org/works?search=Logic-HBM2E%20Power%20Delivery%20System%20on%20CoWoS%20Deep%20Trench%20Capacitor&per-page=2 | 摘要；摘要未說明是模擬或量測 |
| F2 | 同上，元件本身 | 同上 | 最高 340 nF/mm²，合計約 68 µF；漏電低於 1 fA/µm²（1.35 V、105 °C） | E1 | "Integrated Deep Trench Capacitor in Si Interposer for CoWoS Heterogeneous Integration," IEDM, 19.5.1–19.5.4（2019），DOI 10.1109/IEDM19573.2019.8993498；https://api.openalex.org/works/doi:10.1109/IEDM19573.2019.8993498 | 摘要 |
| F3 | 晶圓對晶圓接合的供電晶粒（含 DTC） | 電容緊貼運算晶粒 | Graphcore Bow 相對前代：效能最多 +40%、每瓦效能最多 +16%，峰值功率範圍相同。廠商自報，且歸因於供電晶粒 | E3 | Graphcore（2022）；https://www.graphcore.ai/posts/the-wow-factor-graphcore-systems-get-huge-power-and-efficiency-boost | 原件 |
| F4 | 垂直供電（VPD） | 縮短電路板上的橫向大電流路徑 | 1000 A 時 I²R 損失比橫向設計少 70% | E1 | 同 D1 | 摘要 |
| F5 | 垂直供電的頻率效果 | 只改善低頻反諧振 | VRM 由 50 mm 外移到晶粒正下方，迴路電感由 3.36 nH 降到 1.77 nH（約減半）；中、高頻阻抗幾乎不變 | E3 | arXiv 2611.21982，表 V、圖 21–22（2026） | 原件（模擬） |
| F6 | 背面供電 | 晶粒內的電阻路徑 | 埋入式電源軌配正面供電：IR drop 降為約 1/1.7；配背面供電：約 1/7。皆為 CPU 設計的模擬，不是矽晶片量測 | E3 | imec（網頁未核對年份，所引 CPU 研究為 IEDM 2019）；https://www.imec-int.com/en/articles/how-power-chips-backside | 原件 |
| F7 | 背面供電，矽晶片測試 | 同上 | PowerVia 測試晶片：平台電壓下陷改善超過 30%、頻率 +6%（站上第 15 章已引用，此處只補一手連結） | E3 | Intel（2023）；https://download.intel.com/newsroom/archive/2025/en-us-2023-06-05-powervia-test-shows-industryleading-performance.pdf | 原件 |

## 3. 推導與算例

### 3.1 目標阻抗

假設：VDD = 0.8 V（D1）；允許漣波 5%（A6 的下緣）；負載步階 = 滿載 1000 A 的 50%（**本檔假設**，實際值要由工作負載量測）。

- 允許偏移 = 0.8 V × 0.05 = 0.040 V = 40 mV
- 電流步階 = 1000 A × 0.5 = 500 A
- Z_target = 0.040 ÷ 500 = 8.0 × 10⁻⁵ Ω = **80 µΩ**
- 電源軌改為 2000 A，其他不變：0.040 ÷ 1000 = **40 µΩ**，與 A5 公開的 2000 A 設計值相同。該來源沒有列出漣波與步階假設，因此這只是量級相符，不是驗證。

縮放關係：步階 = k × P ÷ V，代入後 Z_target = r × V² ÷ (k × P)。同樣功率下，電壓由 1.0 V 降到 0.7 V，目標阻抗變成 0.49 倍；功率再加倍，變成 0.245 倍。

限制：A3 的集總、線性假設；A4 的波形問題。工程上的意思是，除了壓低阻抗，還要讓曲線平坦並有足夠阻尼，再用時域最壞波形檢查。

### 3.2 第一次下陷的諧振頻率

f = 1 ÷ (2π√(L × C))

**示意例（數值為教學用，不代表任何產品）**：沿用第 16 章算例的 L_pkg = 1.2 pH，配 C_die = 5 µF。

- L × C = 1.2 × 10⁻¹² × 5 × 10⁻⁶ = 6.0 × 10⁻¹⁸；平方根 = 2.449 × 10⁻⁹ s
- f = 1 ÷ (2π × 2.449 × 10⁻⁹) ≈ **65 MHz**，落在 B5 的 50–200 MHz 內
- 特性阻抗 Z₀ = √(L ÷ C) = √(2.4 × 10⁻⁷) ≈ 0.49 mΩ，約為 3.1 節 80 µΩ 目標的 6 倍
- 只靠加電容把 Z₀ 壓到 80 µΩ，需要 C = L ÷ Z₀² = 1.2 × 10⁻¹² ÷ 6.4 × 10⁻⁹ ≈ 188 µF；以 F2 的 340 nF/mm² 計，約 550 mm² 的溝槽電容。電感若減半，所需電容也減半。

**用已發表模型核對**：B6 的集總模型，每條封裝支路 2.83 pH、凸塊 0.0045 pH，電源與地各一條，迴路電感 = 2 × 2.8345 = 5.669 pH；晶粒電容 5 µF。f = 1 ÷ (2π√(5.669 × 10⁻¹² × 5 × 10⁻⁶)) ≈ 29.9 MHz，與該文的 30 MHz 相符。（PDF 抽字時電容單位符號遺失，µF 是依此吻合結果推定，引用前請目視原圖 8。）

### 3.3 各段電容能撐多久

C 所需 = ΔI × t ÷ ΔV，以 500 A 步階、40 mV 偏移計算（理想電容，忽略 ESR、ESL 與上一級同時補進的電流）：

| 下一級接手前的時間 | 所需電容 | 對照 |
|---|---|---|
| 1 ns | 12.5 µF | 已大於 3.2 節模型的 5 µF 晶粒電容（只能撐 0.4 ns） |
| 10 ns | 125 µF | F2 的 68 µF 中介層電容約撐 5.4 ns |
| 1 µs（約 1 MHz VRM 的一個切換週期） | 12,500 µF | 只有電路板等級的電容裝得下 |

結論：晶粒負責最初的 ns 內，之後必須由中介層、封裝、電路板、VRM 依序接手。任何一段接不上，晶粒端都會看到下陷。這就是 PI 必須跨晶片、封裝、電路板共同設計的原因。

### 3.4 電壓降低 5% 對動態功耗的影響

P_dyn = α × C × V² × f。頻率不變時，(0.95)² = 0.9025，動態功耗少 **9.75%**。同理，電壓低 10% 少 19%，低 20% 少 36%。

- 漏電、記憶體與 I/O 不按同一比例變化，所以整體節省會不同。C1 的保護帶約 20%，但節能最多 25%，低於純 V² 推得的 36%。
- 若把改善用在提高頻率而不是降壓，功耗不會同步下降；兩種收益不能重複計算。

### 3.5 由功率估算電流（估計值）

I = P ÷ V。D4、D5 的功率有官方文件，**核心電壓沒有官方公開值**；以下假設 0.7–0.8 V，並假設全部功率都在核心軌，因此是偏高的粗估，實際還要扣除 HBM、I/O 與轉換損失。

- 700 W：700 ÷ 0.8 = 875 A；700 ÷ 0.7 = 1000 A
- 1000 W：1000 ÷ 0.8 = 1250 A；1000 ÷ 0.7 ≈ 1429 A

交叉檢查 D2：20,000 A × 0.8 V = 16 kW，低於系統的 20 kW，合理。

路徑電阻的影響（示意）：1000 A 流經 50 µΩ，壓降 50 mV，已超過 40 mV 的全部額度；損失 1000² × 50 × 10⁻⁶ = 50 W。

### 3.6 三種做法不能互相取代

| 問題 | 中介層 DTC | 垂直供電 | 背面供電 |
|---|---|---|---|
| 電路板橫向 I²R 損失 | 無直接幫助 | 主要效益（F4） | 無直接幫助 |
| 低頻反諧振 | 有限 | 改善（F5） | 無直接幫助 |
| 第一次下陷（封裝電感對晶粒電容） | 主要效益（F1） | 幾乎不變（F5） | 不處理封裝電感；F7 的平台下陷改善屬單一測試晶片結果 |
| 晶粒內 IR drop 與繞線擁塞 | 無直接幫助 | 無直接幫助 | 主要效益（F6） |
| 新增代價 | 中介層面積與製程 | 高度受限、底部散熱、尚無共通標準（arXiv 2611.21982） | 見第 15、16 章 |

表中沒有標示編號的格子（「無直接幫助」「有限」等）是依物理路徑所做的推論，不是來源原文。

## 4. 未解決或互相衝突的項目

1. **第一次下陷頻率不一**：50–200 MHz（B5）、約 100 MHz（B3）、30 MHz（B6 模型）。三者的 L、C 不同，晶粒電容越大頻率越低。站上應寫「約數十到數百 MHz，依封裝與晶粒而定」，不要只寫 100 MHz。
2. **VRM 有效上限不一**：B1 寫到切換頻率約 1 MHz。搜尋摘要中的 Intel／Altera FPGA 供電指南另有約 10 kHz、50 kHz、50–150 kHz 等值，但文件回應 403 或已移除，未能開啟。切換頻率也不等於控制迴路頻寬，所以 1 MHz 應視為上限。
3. **電路板電容上限**：同一篇（B2）同時寫 100 MHz 與 10 MHz，可能分指不同電容與不同觀測位置，原文未說明。
4. **POWER7 的數字有兩組**：簡報寫 50% 保護帶時低 113–140 mV、晶片功耗少 20%；摘要寫低 137–152 mV、功耗少 24%。24% 對應簡報的「0% 保護帶」。引用時要寫明是哪一種設定。
5. **PowerVia 頻率增益**：Intel 新聞稿為 6%；EE Journal（https://www.eejournal.com/article/intel-and-movellus-develop-different-fixes-for-ic-voltage-droop/）寫 6.7%，並寫下陷改善約 30%。站上沿用 6% 即可。
6. **DTC 的 72%／93%**：只讀到摘要，不確定是模擬或量測。阻抗降 93% 但下陷只降 72%，可用來說明兩者不是一比一。另有媒體對 2019 年論文報導不同的下陷比例，網站連不上，未採用。
7. **垂直供電的電感表**：F5 論文列出 1 MHz 虛部阻抗 18.903 與 10.362 mΩ，換算為 3.01 與 1.65 nH，和表列的 3.36 與 1.77 nH 有約 7–11% 差異。「約減半」的結論不受影響。
8. **未能核實，不建議上站**：Dojo 模組 18,000 A（轉述頁 403，Hot Chips 簡報只見 15 kW）；AMD MI300X 與 MI355X 功耗（官網逾時）；NVIDIA 任何產品的官方核心電壓與峰值電流；A5 簡報中「NVIDIA 產品約 1500 A」屬講者說法；TSMC 官網對 CoWoS 深溝槽電容的說明（403）。
9. **付費牆**：A1、C1、C4–C6、D1、F1、F2 只讀到 OpenAlex 收錄的摘要，上站前若要引用摘要以外的細節，須取得全文。依方法論的雙源規則，F1、F4 目前為單一來源，引用時要附年份與條件。
