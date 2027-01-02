# Track 3：從矽晶片到系統（From Silicon to System）

- 範圍：STCO／chip-package-board co-design 的定義、跨界問題的證據、現今系統規模、SI/PI 決策時點、角色分工。SI 物理見 track 1，PI 物理見 track 2。
- 機密等級：L1，只用公開資料。查閱日期：2027-01-02。
- 證據等級依 `research-methodology.md`：E1 標準、IEEE 藍圖與同儕審查論文；E2 教科書；E3 廠商文件、產業會議論文、公司公告；E4 次級報導（不可單獨支撐結論）。
- 標記：【廠商主張】廠商自行公布；【推導】由已引用數字計算；【工程判斷】沒有單一來源，不可當成引用事實；【讀圖】由圖表目視讀出，誤差約 ±1 個百分點。

## 1. 摘要

1. **晶片規格要靠整個系統才能兌現。** 最直接的證據是一項同儕審查實驗：同一款量產處理器，晶粒沒有更動，只把封裝上的去耦電容全部拆掉，就無法開機（F7）。
2. **有些問題只能在封裝層解決。** 28 Gbps 長距離鏈路的量測中，只在封裝腳位圖加一道接地腳牆，抖動餘裕（jitter margin）損失就由 20% 以上降到 10% 以下；論文指出這種串擾不會因 PCB 最佳化而改善（F8）。
3. **重新投片的原因包含電性問題。** 2024 年 Wilson Research Group 調查把 crosstalk、IR drop、power consumption、analog 都列為 respin 的成因類別，但沒有「封裝」或「電路板」類別（F4、F5）。因此它能證明電性問題會造成 respin，不能證明有多少比例來自封裝或電路板。
4. **DTCO 與 STCO 的差別在最佳化的範圍。** DTCO 讓製程與電路／標準單元一起最佳化；STCO 由系統需求往下推，連同系統分割、3D 整合與封裝一起決定。STCO 的範圍至今沒有統一定義（F1–F3）。
5. **愈早定案的項目，愈晚改愈貴。** 凸塊圖、封裝類型與疊構、電容預算、通道預算要在佈局前協同決定；簽核與 bring-up 只能檢查，不能補救錯誤的架構（第 4 節）。

## 2. 事實表

「閱讀」欄：「原文」為讀過一手文件；「次級」為只讀過他人轉述。

### 2.1 定義：DTCO、STCO、chip-package-board co-design

| # | 主張 | 數字／條件 | 等級 | 來源（年份） | 閱讀 |
| --- | --- | --- | --- | --- | --- |
| F1 | imec：DTCO 著重標準單元與 SRAM 的微縮；STCO 把 SoC 拆成子系統，各用最合適的製程，再以 3D 技術重新整合。3 nm 之後 DTCO 逐步走向 STCO | DTCO 約自 10 nm 節點起使用 | E3 | imec, A 3D technology toolbox in support of system-technology co-optimization (2019) https://www.imec-int.com/en/imec-magazine/imec-magazine-july-2019/a-3d-technology-toolbox-in-support-of-system-technology-co-optimization | 原文 |
| F1b | imec：STCO 由上而下，把未來系統的需求與瓶頸轉成技術要求，並銜接 DTCO 與系統應用。晶背供電是其例子之一 | 定性 | E3 | imec, Unlocking system scaling bottlenecks with STCO (2022) https://www.imec-int.com/en/articles/unlocking-system-scaling-bottlenecks-system-technology-co-optimization | 原文 |
| F2 | Arm：DTCO 是設計與製程協同以改善 PPAC；STCO 涵蓋系統架構、分割與工作負載，由工作負載分析開始。投影片並提醒不同團隊對 STCO 的理解不同 | 定性 | E3 | DTCO/STCO in the Era of Vertical Integration, IEDM Short Course (2023) https://iedm23.mapyourshow.com/mys_shared/iedm23/handouts/SC1.5_IEDM_2023_DTCO_STCO_YK.pdf | 原文 |
| F2b | Fraunhofer 等：STCO 概念不新，但仍在早期，沒有可直接使用的 CAD 方案，多為各工具的客製組合 | 定性 | E3 | System-Technology-Co-Optimisation: The Heterogeneous Design Methodology in the APECS Pilot Line (2025) https://www.apecs.eu/content/dam/apecs/publications/2025_MST_APECS_Paper2_STCO2.pdf | 原文 |
| F3 | IEEE HIR：傳統 IC 設計不考慮封裝與電路板；co-design 要消除這個斷點，在三個領域的實體與邏輯限制下，一起組合與最佳化 IC、封裝與 PCB | 定性；HIR 第 13 章 §13.2 | E1 | IEEE EPS Heterogeneous Integration Roadmap 2024, Ch. 13 Co-Design https://eps.ieee.org/wp-content/uploads/2025/11/HIR_2024_ch13_HIR_Co-Design.pdf | 原文 |
| F3b | 同章：即使每個元件各自最佳化，整個系統也不太可能達到同等的最佳化程度；層層加上 guard-band 會造成過度設計 | 定性；難題清單與 §13.4 | E1 | 同上 | 原文 |
| F3c | HIR 第 14 章：PI 分析要逐步併入 SI 分析，模型須能同時涵蓋多顆元件、封裝與 PCB，並支援電熱共同分析 | SI 模擬要解析皮秒級時間步；封裝 PI 關注約數十 MHz 到 GHz | E1 | HIR 2021, Ch. 14 Modeling and Simulation https://eps.ieee.org/wp-content/uploads/2025/11/ch14_sim.pdf | 原文 |
| F3d | 晶片、封裝、電路板之間有正式的資料交換標準 | 涵蓋專案管理、netlist、元件、設計規則、幾何五類資料；2020-01-27 發布 | E1 | IEEE 2401-2019 LSI-Package-Board Interoperable Design https://standards.ieee.org/ieee/2401/7268/ | 標準頁面（未讀標準全文） |

可用於網站的區分（依 F1–F3 整理）：

| 名稱 | 一起決定的對象 | 典型問題 |
| --- | --- | --- |
| DTCO | 製程 ↔ 標準單元、SRAM、金屬堆疊 | 單元高度與繞線資源怎麼配合？ |
| STCO | 系統需求 ↔ 分割、製程選擇、3D／封裝技術 | 哪些功能拆成獨立晶粒，用什麼封裝接回來？ |
| Chip-package-board co-design | 已選定架構下的 IC ↔ 封裝 ↔ PCB 實作 | 凸塊、球位、疊構、去耦怎麼一起滿足 SI、PI 與散熱？ |

注意：第三列與 STCO 的上下關係是本筆記的整理【工程判斷】，各來源並未一致如此劃分。

### 2.2 證據：respin 與首次投片成功率

| # | 主張 | 數字／條件 | 等級 | 來源（年份） | 閱讀 |
| --- | --- | --- | --- | --- | --- |
| F4 | 2024 年首次投片成功率為調查 20 年來最低 | IC/ASIC 專案 14%；75% 專案落後原時程（歷史約 66%） | E3 | 2024 Wilson Research Group IC/ASIC functional verification trend report（Siemens EDA 委託）https://static.sw.cdn.siemens.com/siemens-disw-assets/public/1NyfMZJ3nuPhMGQCGFDITG/en-US/ic-asic-functional-verification-trend-report-wp-86424-d3.pdf | 原文（p.5–6） |
| F5 | 2024 年造成 respin 的瑕疵類別含多項電性成因（可複選，總和超過 100%，**不可相加**） | 【讀圖】analog 約 30%、crosstalk 約 15%、IR drops 約 15%、mixed-signal interface 約 15%、power consumption 約 14%；logic/functional 約 50%，仍居首（圖軸上限為 50%，實際值可能更高） | E3 | 同上，Figure 4 | 原文圖表 |
| F5b | 2022 年同一圖 | 【讀圖】analog 約 39%、power consumption 約 24%、crosstalk 約 14%、IR drops 約 12%、logic/functional 約 53%；首次投片成功率約 24% | E3 | Part 12: The 2022 Wilson Research Group Functional Verification Study (2023), Fig. 12-3 https://blogs.sw.siemens.com/verificationhorizons/2023/01/09/part-12-the-2022-wilson-research-group-functional-verification-study/ | 原文圖表 |
| F6 | 2026 年首次投片成功率再降 | 5%（2024 為 14.4%）；作者表示不能歸因於任何單一因素 | E3 | The 2026 Functional Verification Study (2026) https://blogs.sw.siemens.com/verificationhorizons/2026/09/08/the-2026-functional-verification-study/ | 原文 |
| F6b | 2026 年樣本數；受訪者招募方式自 2024 年起改變，跨年比較要加註 | 604 人（IC/ASIC 320、FPGA 284） | E3 | 2026 Functional Verification Study: Executive Findings (2026) https://verificationacademy.com/topics/planning-measurement-and-analysis/wrg-industry-data-and-trends/2026-functional-verification-study-executive-findings-paper/ | 摘要頁 |

使用限制：這是 EDA 廠商委託的問卷，重點是功能驗證。「power consumption」指功耗問題，不等於 PI；較接近 SI/PI 的是 crosstalk 與 IR drops。

### 2.3 證據：晶粒正常，卻受封裝、電路板或供電限制

| # | 主張 | 數字／條件 | 等級 | 來源（年份） | 閱讀 |
| --- | --- | --- | --- | --- | --- |
| F7 | 只拆除封裝去耦電容，量產處理器的壓降變大；全部拆除後因時序違規無法開機 | Intel Core 2 Duo，reset 觸發：原封裝壓降 150 mV，電容全拆後 350 mV；保留 3% 電容者仍通過穩定性測試，只有全拆者失敗 | E1 | Reddi et al., Voltage Smoothing, IEEE/ACM MICRO-43 (2010) https://skanev.org/papers/micro10vsmoothing.pdf | 原文 |
| F7b | 為了容忍少見的最差壓降，處理器長期保留電壓餘裕 | 最差情況餘裕約 14%；實測執行期壓降最大 9.6%，多數樣本在 4% 以內（881 次執行） | E1 | 同上 | 原文 |
| F8 | 封裝腳位圖的改變直接影響鏈路餘裕；此類封裝到 PCB 的耦合不因 PCB 最佳化而改善，晶片內補償對串擾也無效 | 28 Gbps 長距離鏈路，實驗室量測：無接地牆時抖動餘裕損失可超過 20%；加接地腳牆後低於 10%（TX-RX 腳距 1.4 mm → 2.2 mm） | E3 | Xilinx, Investigation of Package Crosstalk and Impact to 28Gbps Jitter, DesignCon (2016) https://www.xilinx.com/publications/events/designcon/2016/hong-shi-designcon2106-package-xtalk-impact-to-28gbps-jitter.pdf | 原文 |
| F8b | 同一晶片用不同封裝設計，通道損耗差距很大 | **模擬值**：56 Gbps VSR 通道總插入損耗約 20 dB（基準封裝）對 13 dB（最佳化封裝） | E3 | Xilinx, Co-Design for 1TB System Utilizing 28Gbps Transceivers, DesignCon (2015) https://www.xilinx.com/publications/events/designcon/2015/fr2paper-codesignfor1tbsystem-updated.pdf | 原文 |
| F9 | NVIDIA 公告：部分上一代筆電用 MCP 與 GPU 因晶粒／封裝材料組合偏弱，現場故障率偏高 | 提列 1.5 億至 2 億美元；公告當時未確定根因，並指系統散熱設計與使用型態也是因素 | E3（公司公告一手文件） | NVIDIA Form 8-K (2008-07-02) https://www.sec.gov/Archives/edgar/data/0001045810/000119312508145974/d8k.htm | 原文 |
| F10 | Intel 第 13／14 代桌上型處理器不穩定：弱點在核心內的時脈樹電路，高電壓與高溫會加速老化；四種觸發情境之一是主機板供電設定超出 Intel 指引 | 其餘三種與 Intel 自身的微碼／BIOS 有關；2024-09-25 | E3 | Intel, Desktop Instability Root Cause Update (2024) https://community.intel.com/t/intel-core-13th-and-14th-gen-desktop-instability-root-cause-update/127016 | 原文 |
| F11 | 板卡廠 EVGA 表示，RTX 3080 FTW3 原本的 6 顆 POSCAP 設計未通過實際應用測試，改版後才出貨，因而延後上市 | 改為 4 顆 POSCAP＋20 顆 MLCC；研發花費近一週 | E4 | HEXUS 轉述 EVGA 聲明 (2020) https://hexus.net/tech/news/graphics/145771-nvidia-partners-respond-geforce-rtx-3080-crash-issues/ | 次級 |

案例的正確用法：
- **F7、F8 是最強證據**，而且直接屬於 PI 與 SI。F7 是刻意破壞封裝的實驗，不是產品瑕疵；F8 是封裝設計比較，不是 respin 事件。
- **F9** 說明封裝材料與散熱會讓產品失效，但它是材料／熱機械可靠度問題，**不可寫成 SI/PI 失效**。
- **F10** 說明晶片與主機板的供電約定要一致，但弱點在晶粒內，**不可寫成「主機板造成」**。
- **F11** 有相反說法，見第 6 節。
- **沒有找到**「首批晶片因封裝 SI/PI 未達規格，只重做封裝就修復」且有一手公開紀錄的商業產品案例。網站應照實說明，不要暗示有。

## 3. 現今系統規模（廠商文件）

| # | 對象 | 數字／條件 | 等級 | 來源（年份） | 閱讀 |
| --- | --- | --- | --- | --- | --- |
| F12 | NVIDIA DGX GB200 NVL72 機櫃 | 72 顆 GPU＋36 顆 CPU；約 120 kW；8 個電源櫃，N+N 備援；匯流排標稱 50–51 V DC【廠商主張】 | E3 | NVIDIA DGX GB Rack Scale Systems User Guide, Hardware（持續更新）https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html | 原文 |
| F12b | 同款機櫃的互連 | NVLink 每 GPU 1.8 TB/s、全櫃 130 TB/s；5,000 條以上銅纜；匯流排額定 1,400 A【廠商主張】 | E3 | NVIDIA Contributes GB200 NVL72 Designs to OCP (2024) https://developer.nvidia.com/blog/nvidia-contributes-nvidia-gb200-nvl72-designs-to-open-compute-project/ | 原文 |
| F12c | 同款機櫃的記憶體 | 13.4 TB HBM3E，576 TB/s【廠商主張】 | E3 | NVIDIA GB200 NVL72 產品頁 https://www.nvidia.com/en-gb/data-center/gb200-nvl72/ | 原文 |
| F13 | NVIDIA Blackwell Ultra GPU | 2 顆接近光罩極限的晶粒，晶粒間 10 TB/s；288 GB HBM3E、8 TB/s；最高 1,400 W；18 條 NVLink，雙向合計 1,800 GB/s【廠商主張】 | E3 | Inside NVIDIA Blackwell Ultra (2025) https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era/ | 原文 |
| F14 | AMD Instinct MI355X 模組 | 8 顆 XCD＋2 顆 IOD＋8 個 12-Hi HBM3E 堆疊；288 GB、最高 8 TB/s；1,400 W 直接液冷；7 條 Infinity Fabric，每條 36 Gbps【廠商主張】 | E3 | AMD ROCm docs, MI350 Series microarchitecture https://rocm.docs.amd.com/en/develop/reference/gpu-arch/mi350.html | 原文 |

可示範的換算：
- 【推導】機櫃電流：120 kW ÷ 50 V = 2,400 A（匯流排各段總和，不是單一截面的電流；電源櫃分散供電，所以與 1,400 A 額定值沒有矛盾的直接證據）。
- 【推導】晶片電流：假設核心電壓 0.8 V（**教學假設，非廠商數字**），1,400 W ÷ 0.8 V = 1,750 A。若允許 3% 漣波，目標阻抗約為 24 mV ÷（1,750 A × 50% 瞬變）≈ 27 µΩ。50% 與 3% 也是教學假設。
- 【推導】MI355X 一個模組內有 8 + 2 = 10 顆邏輯晶粒與 8 個 HBM 堆疊，都要在同一個封裝內供電、互連與散熱。

## 4. SI/PI 決策時點：早期定案、簽核檢查、bring-up 量測

可引用的時點依據：

| # | 主張 | 等級 | 來源 |
| --- | --- | --- | --- |
| F15 | 封裝取捨要在系統設計階段先找出並評估；co-design 範圍要在佈局與簽核前對齊，否則隨設計推進，再配合封裝與電路板就要付出昂貴取捨。早期平面規劃加上早期凸塊圖與球位圖，可在三個領域快速評估 | E1 | HIR 2024 Ch. 13 §13.2（同 F3） |
| F15b | 封裝型式要在早期決定；前期探索（pathfinding）的輸入往往不完整也不精確 | E1 | 同上 |
| F15c | 各 IP 的供電網路須在早期設計階段規劃；透過中介層或矽橋連接電源可共用去耦電容，但也可能增加雜訊耦合 | E1 | HIR 2024 Ch. 13 §13.8 Power Integrity Analysis |
| F15d | 2.5D 流程先分割，再做晶片與封裝的共同平面規劃及互連分析，接著時序與 DC/AC 分析，封裝與小晶片並行設計；共同分析不通過就退回重做 | E1 | HIR 2024 Ch. 13 Figure 7 |
| F16 | **電路板能修的頻段有限**：AMD Versal 的 PCB 電容有效範圍約 100 kHz 到 15–20 MHz；更低由穩壓器主導，更高由封裝電容主導。超過此頻段的問題，加 PCB 電容幫助不大 | E3 | AMD, Versal PDN Model User Guide (2024) https://www.xilinx.com/content/dam/xilinx/support/download/2024-2/device-models/pdn/Versal_PDN_Model_User_Guide.pdf（原文 p.9） |
| F17 | 各團隊只依假設的邊界條件設計，會造成過度設計（多餘金屬層、電容）或設計不足（功能失效、時程延誤）【廠商主張】 | E3 | System-Aware Full-Chip Power Integrity And Reliability，Semiconductor Engineering 贊助文章 (2015) https://semiengineering.com/system-aware-full-chip-power-integrity-and-reliability/ |

逐階段表。「先定案」與「檢查」欄有來源者標 F 編號，其餘為【工程判斷】；「太晚發現要重做什麼」整欄為【工程判斷】，依據是哪一層含有錯誤的結構。

| 階段 | 這時要定案 | 這時要檢查 | 太晚發現要重做什麼 |
| --- | --- | --- | --- |
| 1. 系統規格與架構 | 功耗與瞬變電流預算、鏈路速率與可容許的總通道損耗、晶粒分割、封裝類型（F15、F15b） | 用粗略模型確認每層預算加起來可行 | 分割或封裝類型選錯：架構、晶片與封裝全部重來 |
| 2. 平面規劃與 pathfinding | 凸塊圖、球位圖、電源／接地凸塊比例、SerDes 與 HBM PHY 的晶粒邊緣位置（F15） | 晶片與封裝共同平面規劃、初步 IR drop、初步通道損耗（F15d） | 改凸塊圖：晶片頂層與封裝疊構都要改；投片前是時程損失，投片後是封裝加光罩改版 |
| 3. 封裝與電路板初步設計 | 封裝與 PCB 疊構、材料、各層去耦預算（晶粒／封裝／PCB）、穩壓器位置（F15c、F16） | 各頻段的 PDN 阻抗、繞線前通道模擬 | 晶粒內電容不足：投片後要改光罩。封裝電容不足：要改封裝。PCB 電容不足：通常可在板上修正 |
| 4. 實體實作 | 電源網格、晶粒內電容擺放、封裝繞線、PCB 佈局 | 每次凸塊或封裝改版後重新抽取模型 | 在此階段發現仍可修改資料庫，代價主要是時程 |
| 5. 簽核（對應本站 sg-09、sg-13、sg-17） | 凍結晶片、封裝與 PCB 模型版本 | 含封裝模型的動態 IR drop、完整通道眼圖／BER、電熱共同分析 | 簽核只能攔截，無法補救凸塊數量或疊構不足；須退回階段 2 或 3 |
| 6. Bring-up 與特性量測 | 無；此時只剩可調項目：電壓、頻率、等化係數、穩壓器設定 | 量測 PDN 阻抗、壓降與抖動，並與模擬比對（F18） | 依序嘗試：韌體與設定 → PCB 換料或改版 → 封裝改版 → 金屬層改版 → 全層改版 |
| 7. 系統整合與量產 | 板級供電設定規範、散熱條件 | 不同主機板、電源與工作負載下的餘裕 | F10 顯示供電設定超出指引會成為觸發條件；F9 顯示封裝與散熱問題在現場才出現時，代價是保固與更換 |

教學重點：修正的代價由**錯誤所在的層**決定，不由發現它的人決定。

| 錯誤所在的層 | 可用的修正 | 相對代價【工程判斷】 |
| --- | --- | --- |
| 設定（電壓、等化、時脈） | 韌體或 BIOS 更新 | 最低，但常以效能或功耗交換 |
| PCB | 更換電容、調整穩壓器、電路板改版 | 低至中；只在 PCB 有效的頻段內有用（F16） |
| 封裝 | 改腳位、疊構、封裝電容後重新製造 | 中至高；腳位一改，PCB 也要跟著改 |
| 晶粒 | 金屬層或全層光罩改版 | 最高；且凸塊改動會連帶封裝改版 |

## 5. 角色分工（依責任，不依職稱）

| 角色 | 主要責任 | 交給下一層的資料 |
| --- | --- | --- |
| 晶片 PI | 電源網格、晶粒內去耦、動態 IR drop、電源凸塊需求 | 晶片電源模型（電流、晶粒電容與電阻） |
| 晶片 SI／介面電路 | I/O 與 SerDes 規格、等化能力、晶片內串擾 | I/O 行為模型（IBIS／IBIS-AMI） |
| 封裝 SI/PI | 凸塊到球位的繞線、疊構、封裝電容、串擾與諧振 | 封裝 S 參數／RLC 模型 |
| 電路板 SI/PI | PCB 疊構、走線與導孔、PCB 電容、穩壓器介面 | PCB 通道與 PDN 模型 |
| 系統／平台 | 總預算分配、機櫃供電、散熱、量測比對、跨層取捨 | 規格、驗收條件與量測回饋 |

此表為【工程判斷】整理，公司之間的劃分不同。公開職缺可佐證的部分：

- **F18（E3，原文）**：NVIDIA 封裝電源完整性職缺，責任涵蓋晶粒／封裝、電路板、托盤到機櫃，包含訂定阻抗與壓降目標、與設計團隊共同決定凸塊／球位圖與去耦、並以實驗室量測比對模擬。https://jobs.nvidia.com/careers/job/893393996684
- **F19（E3，原文）**：NVIDIA 電源完整性協同設計職缺，負責訂定產品級電壓雜訊目標並在出貨時簽核、主導矽／封裝／電路板／平台的取捨、處理 bring-up 中最嚴重的雜訊問題，並把量測結果回饋下一代設計。https://jobs.nvidia.com/careers/job/893395199924
- **F20（E3，原文）**：Meta 的 SI/PI 職缺偏向系統與 PCB：審查疊構、配置高速訊號與供電層、繞線前後模擬、實測 PDN 阻抗並比對。https://resourcecenter.emc.ieee.org/member-resources/job-listings/signal-integrity-and-power-integrity-engineer
- F18 與 F19 已停止收件，頁面可能下架；引用時寫「公開職缺描述」並附查閱日期。

結論：SI/PI 的工作從訂規格一直延伸到出貨後回饋，不是投片前的一個檢查步驟。本站 18 道簽核關卡中，封裝級 SI/PI 只集中在 sg-17，新頁面可補上它之前的決策與之後的量測。

## 6. 未解決或互相矛盾的項目

1. **STCO 定義不一**：imec 強調由系統往下推與 3D 重新整合；Arm 強調架構、分割與工作負載；另有論文把它用在單元層級的 3D 結構（只見搜尋摘要，未讀原文）。網站應寫「常見用法」。查閱的 2022 IRDS More Moore 章節只有 DTCO，全文搜尋不到 STCO（https://irds.ieee.org/images/files/pdf/2022/2022IRDS_MM.pdf）；其他 IRDS 章節未逐一查證。
2. **RTX 3080 電容案例說法相反**：EVGA 認為自家 6 顆 POSCAP 設計未通過測試；NVIDIA 則表示電容配置依設計而定，不代表品質好壞，且驅動 456.55 後使用者回報當機減少（次級：https://wccftech.com/nvidia-official-response-geforce-rtx-30-series-crashes-issues-sp-cap-vs-mlcc-groupings/）。兩方原始聲明都沒有讀到，屬 E4，**不建議當主要案例**。
3. **Blackwell 光罩變更**：NVIDIA 只說明為改善生產良率而修改 GPU 光罩，沒有說明技術原因（https://www.sec.gov/Archives/edgar/data/1045810/000104581024000262/q2fy25cfocommentary.htm，原文）。不可寫成封裝或 SI/PI 問題。
4. **2026 年 respin 成因百分比**：公開網頁沒有 crosstalk 或 IR drop 的 2026 年數值；完整資料在 Data Atlas，未取得。F5 只能標為 2024 年。
5. **HBM 堆疊數**：Blackwell Ultra 頁面的內文寫 8 個 12-Hi 堆疊，更新註記卻寫 12 個堆疊，自相矛盾；本表不列堆疊數。GB200 的每 GPU 堆疊數也沒有讀到一手文件。
6. **MI355X 鏈路速率**：ROCm 文件為每條 36 Gbps；搜尋結果顯示 AMD datasheet 為 38.4 Gbps，但該 PDF 無法開啟，未能確認。引用時二擇一並註明文件。
7. **NVL72 銅纜**：NVIDIA 的 OCP 文章稱主動式銅纜，DGX 使用手冊稱被動式銅纜背板。網站只寫「銅纜」。另外未讀到 NVLink 單通道速率的一手文件，不列數字。
8. **改版成本與時程**：沒有找到可靠的公開數字能並列比較 PCB、封裝與光罩改版；第 4 節的相對代價是工程判斷，不可加上金額或週數。搜尋摘要另見載板供需吃緊、交期拉長的報導（E4，未讀原文），因此不要斷言封裝改版一定比金屬層改版快。
