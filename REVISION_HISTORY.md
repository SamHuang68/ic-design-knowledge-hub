# 修訂歷史（Revision History）

## v2.36.0 · 2026-12-27 · 第二十九輪蜂群精修（EDA 工具鏈校正、篩選後保留展開狀態、表格捲動區命名）

- **修改原因與內容**：
  1. **EDA 工具鏈校正**：
     - 先進製程門禁矩陣第 1 列「16–7nm FinFET」的雙重曝光著色，由「觸發導入」改為「強制簽核門禁」。原標示與同頁卡片「16nm 以下須強制執行著色分解」矛盾。依 193nm 浸潤式單次曝光極限計算：最小間距 = 2 × k1 × λ / NA = 2 × 0.25 × 193 / 1.35 ≈ 71.5nm，16nm 級最細金屬間距約 64nm，已低於此極限，必須拆版。
     - 後端 BE-06 類比與客製電路：Synopsys 模擬器「PrimeSim SPICE / CustomSim」改為「PrimeSim SPICE, PrimeSim XA (formerly CustomSim)」。CustomSim 已更名為 PrimeSim XA，原寫法會被誤認為 PrimeSim SPICE 的別名。
  2. **工具鏈篩選保留展開狀態**：切換供應商或製程節點篩選會重建所有卡片，已展開的說明與來源會全部收合。現在仍顯示的卡片會維持展開。
  3. **表格捲動區命名**：章節取捨表與術語表溢出時，報讀名稱原本都是「表格」。改用表格本身的名稱，並為章節取捨表補上中英文名稱。
  4. **版本同步**：版本號與頁首版本標籤同步至 `v2.36.0`／`v2.36`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.36.0）、`node --check` 19/19、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 內容依既有知識核對，未連線查證；來源網址未逐一開啟，本輪未以瀏覽器或報讀軟體實測。
  - 矩陣第 4 列 PERC 在 16–7nm 標為「觸發導入」，但卡片寫 16nm 至 2nm 為強制；各晶圓廠要求不同，未查證前保留原標示。

## v2.35.0 · 2026-12-27 · 第二十八輪蜂群精修（章節圖接線與標註、橫向捲動區鍵盤操作）

  1. **章節圖校正**：
     - Ch20 6T SRAM：交叉耦合原本以兩條交叉虛線表示，未接到反相器閘極。改為 Q 接到 PU2/PD2 閘極、QB 接到 PU1/PD1 閘極，並以圓點標示實際接點。
     - Ch18 BGR：V_REF 改由左側接入誤差放大器，路徑不再穿過其他連線。
     - Ch07 非同步 FIFO：Dual-Port RAM 移到寫入端控制器旁，寫入資料箭頭指向 RAM；Gray WrPtr 改由寫入控制器跨時脈域送往 2-FF 同步器，標註只有指標經過同步、RAM 資料不經過。
     - Ch08 UPF：由可關斷 0.75V 電源域跨到 0.90V 常開電源域的訊號，改為先經隔離單元 ISO 再經電位轉換器 LS 串接。
     - Ch23 晶圓圖圖例：漏電分級由 Bin 4 改為 Bin 5，與 Ch22 的 HB5: IDDQ/漏電 一致。
     - Ch22 晶圓圖：原本 21 顆晶粒中 17 顆通過（81.0%），與 HB1 86% 不符；改為 18 顆通過，18 / 21 = 85.7%。
     - Ch22 硬分級長條：原本三段寬度約為 75% / 13% / 11%，與標示的 86% / 8% / 6% 不符；改為依比例繪製。
  2. **橫向捲動區鍵盤操作**：手機或放大時需要左右捲動的圖框、流程條、階段圖與表格，在溢出時成為可 Tab 聚焦的具名區域，可用左右方向鍵捲動；不溢出時不加入 Tab 順序。
  3. **版本同步**：版本號與頁首版本標籤同步至 v2.35.0／v2.35。
  - 本輪蜂群在輸出達上限時中止，未升版、未回報；由協調者補上升版並驗證。

## v2.34.0 · 2026-12-27 · 第二十七輪蜂群精修（除錯案例用語、計算器單位與整數欄位、術語多字搜尋、高對比模式）

- **修改原因與內容**：
  1. **除錯案例校正**：
     - Ch12（中英文）：標題寫掃描鏈「擷取」（Capture）中斷，但內文是 `chain_test` 移位週期的失敗，與擷取階段無關。改為「移位資料錯誤」。
     - Ch16（中英文）：電源通孔的電遷移以平均電流判定，RMS 限制針對焦耳熱。`I_rms/I_max` 改為 `I_avg/I_max`；「超標 1.45 倍」易誤解為超出 145%，改為「達上限的 1.45 倍」。數值不變。
     - Ch23（英文）：根因是 RC 觸發的大型電晶體箝位，不靠 snapback 導通，「snapback trigger」改為「ESD clamp trigger voltage」，與中文一致。
     - Ch23（中英文）：加寬金屬匯流排降低的是匯流排電阻，不是「觸發阻抗」。
     - Ch21（英文）：現象漏譯 C4 焊球，已補上。
  2. **功耗計算器單位**：結果固定以 W 顯示三位小數，低功耗設計會失去有效位數。改為依大小切換 W／mW／µW。以 28nm IoT 預設為例：P_dyn = 0.08 × 1.2 nF × (1.0 V)² × 0.1 GHz = 9.6 mW，原顯示 0.010 W，現為 9.600 mW。
  3. **計算器整數欄位**：Repeater 段數輸入 2.5 時，欄位顯示 2.5 但以 3 計算；ADC 位元數可輸入小數，圖表標示卻取整數。兩欄現在都取整數，並在離開欄位時顯示實際採用的值。
  4. **術語表多字搜尋**：原本只比對完整詞組，字序不同或不相鄰就查無結果。現在完整詞組無結果時，改為比對所有單字，與全域搜尋一致。
  5. **高對比模式**：Windows 高對比會取代背景色，使選取狀態與進度條消失，SVG 文字也可能與底色相近。改用系統選取色標示目前項目與進度，SVG 維持原配色。
  6. **版本同步**：版本號與頁首版本標籤同步至 `v2.34.0`／`v2.34`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.34.0）、`node --check` 19/19、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 12 個除錯案例、18 項簽核門禁的中英文，以及 5 款計算器的公式與單位已閱讀；章節圖 SVG 文字只看了一部分。
  - 內容依既有知識核對，未連線查證；本輪未以瀏覽器或 Windows 高對比模式實測。

## v2.33.0 · 2026-12-27 · 第二十六輪蜂群精修（EDA 範本註解、分頁鍵盤操作、捲動外溢、語言標記）

- **修改原因與內容**：
  1. **EDA 範本校正**：
     - Ch22：STIL 範本宣告了 `rst_n`、`scan_en`，卻沒有波形定義，向量也未指定其值；掃描致能未拉高時不會移位。補上兩者的波形，並在向量中設為 1。
     - Ch21：註解寫 PTAP／STAP（序列測試埠），但下一行指令設定的是 64 條通道的 `ieee1838_fpp`。註解改為 Flexible Parallel Port（FPP），並註明序列存取才使用 PTAP／STAP。
     - Ch18：註解把 -40C 至 125C 稱為工業級範圍，但工業級通常指 -40C 至 85C。改為只寫實際掃描範圍。
     - Ch13（英文）：說明寫非同步時脈群組可「prevent false-path checks」，語意不通。改為避免兩時脈間的偽路徑被報為違規，與中文一致。
  2. **分頁鍵盤操作**：焦點在工具鏈或計算器分頁時，`Alt+←`／`Alt+→`（瀏覽器上一頁／下一頁）會被攔截成切換分頁，現已放行；並支援 `Home`／`End` 跳到首尾分頁。
  3. **計算器播報殘留**：切換計算器或語言後，播報區仍留有上一個計算器的結果。改為切換時一併清除，且不影響其他控制項的訊息。
  4. **捲動外溢**：搜尋結果與手機章節抽屜捲到盡頭時，會連帶捲動後方頁面，已限制在各自的清單內。
  5. **語言標記**：章節副標題、術語表中英文欄與首頁支柱英文副標補上 `lang`，讓螢幕閱讀器以正確語言朗讀。
  6. **列印**：隱藏計算器情境預設列的樣式選到不存在的類別名稱，已改正。
  7. **版本同步**：版本號與頁首版本標籤同步至 `v2.33.0`／`v2.33`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.33.0）、`node --check` 19/19、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 英文取捨表「最佳適用情境」欄、12 題快測、24 章 EDA 範本與首頁三軌章節對應已閱讀，除上列範本外未發現可確定的錯誤。
  - 內容依既有知識核對，未連線查證；範本未以 EDA 工具執行，本輪也未以瀏覽器或螢幕閱讀器實測。

## v2.32.0 · 2026-12-27 · 第二十五輪蜂群精修（階段範例圖數值核對、多分頁進度同步、螢幕閱讀器播報）

- **修改原因與內容**：
  1. **階段範例圖校正**（中英文同步）：
     - 階段 02：「管線延遲 = 2 時脈週期」只適用於 a、b。圖中 c 未經第一級暫存器，直接進入加法器，到 y 只需 1 個週期，改為分別標示。
     - 階段 03：副標題的「協定死鎖」改為「交握逾時」。圖中 GNT 在 C6 仍有回應，只是超過 `##[1:4]` 的期限，並非死鎖。
     - 階段 05：SDC 範例的 `create_clock` 缺少時脈來源、`set_max_transition` 缺少套用對象，補上 `[get_ports clk]` 與 `[current_design]`。
     - 階段 10：Shmoo 圖橫軸終點由 3.2 GHz 改為 3.1 GHz。六欄等距，第 1 欄 1.6、第 3 欄 2.2，每欄 (2.2 − 1.6) / 2 = 0.3，第 6 欄為 1.6 + 5 × 0.3 = 3.1。
     - 階段 10：晶圓圖的橘色晶粒原本沒有圖例，補上「慢速分級（仍為良品）」，與良率 63 / 69 = 91.3% 的算法一致。
  2. **多分頁進度同步**：同時開啟多個分頁時，較舊的分頁存檔會蓋掉其他分頁的已讀章節與自檢作答。現在各分頁會即時同步已讀、自檢與簽核勾選。
  3. **螢幕閱讀器播報**：工具鏈與計算器的整個面板原本都設為即時播報區，切換分頁會觸發整頁內容播報。改為只播報篩選摘要，以及停止輸入後的計算結果（含通過／違規）；分頁列與面板補上名稱及對應關係。
  4. **版本同步**：版本號與頁首版本標籤同步至 `v2.32.0`／`v2.32`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.32.0）、`node --check` 19/19、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 十張階段圖的數值標註、術語表英文定義、快測英文解析、首頁三軌章節對應與英文圖說已閱讀；英文取捨表的「最佳適用情境」欄只看了 Ch07、Ch08。
  - 階段 05 的 10.5 GE 取決於元件庫，無法由圖中資料驗算，維持原值。
  - 內容依既有知識核對，未連線查證；本輪未以瀏覽器、多分頁或螢幕閱讀器實測。

## v2.31.0 · 2026-12-27 · 第二十四輪蜂群精修（中文版內容核對、章節目錄亮顯、跳轉焦點、搜尋標示）

- **修改原因與內容**：
  1. **中文版內容校正**：
     - Ch18（中英文同步）：圖說的「三階迴路濾波器」改為「二階迴路濾波器（R1、C1、C2，構成三階迴路）」。R1 串聯 C1 再並聯 C2 的阻抗只有兩個極點，加上 VCO 的積分才是三階；Reference Spur 的預防措施同步改寫。
     - Ch04：章名與摘要的「硬體軟硬協同設計」改為「軟硬體協同設計」，與術語表一致；「硬體仿真器」改為全站通用的「硬體模擬器」。
     - Ch10：UVM 的 Universal 由「統一」改為「通用」，與術語表一致。
     - Ch13：「客製化模擬介面」改為「客製化類比介面」。原文為 analog，「模擬」在本站指 simulation。
     - Ch02、Ch06：synthesis 誤作「綜合」，改為「合成」。
     - Ch23：HTOL 的 Operating 由「動態」改為「操作」，「工藝變異」改為「製程變異」；Ch24：「完整流派」改為「完整流程」。
     - 首頁領域一（中英文同步）：Ch 01–12 沒有講解 FinFET／GAA 製程物理的章節，改列實際內容（產業分工、SoC 架構、CMOS 邏輯與時序）；中文標題的「製程架構」改為「系統架構」。
  2. **本章目錄亮顯**：往回捲時會停在後一段，頁尾的「權威來源」也因段落太短而無法亮顯。改為依目前捲動位置判斷，捲到頁尾時亮顯最後一段或剛點選的段落。
  3. **跳轉焦點**：由麵包屑、六大支柱快跳、章節頁的階段圖與簽核門禁按鈕跳轉後，鍵盤焦點移到目標卡片或項目，不再留在原處或遺失。
  4. **搜尋標示**：關鍵字標示與比對規則一致，忽略連字號與全形／半形差異，例如 `sign-off` 會標示 signoff。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.31.0`／`v2.31`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.31.0）、`node --check` 19/19、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 中文版 24 章、術語表中文定義、12 題快測與首頁角色卡已逐項閱讀，公式範例已重新驗算；階段範例圖的數值標註本輪未檢查。
  - 內容依既有知識核對，未連線查證；本輪未以瀏覽器或螢幕閱讀器實測。

## v2.30.0 · 2026-12-27 · 第二十三輪蜂群精修（EDA 範本指令歸屬、搜尋連字號與全形、對話框換頁、段落焦點）

- **修改原因與內容**：
  1. **EDA 範本校正**：
     - Ch11：標題寫 Conformal／Formality 通用，但內容是 Conformal 指令，只有 `set_top` 屬於 Formality。改標為 Conformal，並改用 `set_root_module alu_top -both`；讀取 `.lib` 補上 `-liberty`，網表改用 `-verilog`，並移除無法確認的 `report_verification -summary` 選項。
     - Ch12：掃描鏈插入與 ATPG 是兩套工具，原範本連續執行，且缺少讀入網表、建立模型與 `run_drc`，無法進入可加入故障的 TEST 模式。現分段標示工具並補齊步驟。
     - Ch15：標題寫 Innovus／Fusion Compiler 通用，但內容採 Synopsys 指令，並含 `create_pg_mesh`、`clock_opt -target_skew`、`route_opt -hold_fix` 等不屬於該工具的寫法。改為 ICC II／Fusion Compiler 的指令，並註明 Innovus 的對應指令名稱。
  2. **Ch07 CDC 約束**（中英文同步）：Vivado 的 `-datapath_only` 會一併關閉 hold 檢查，與 `-ignore_clock_latency` 並不等價。改稱「最接近的寫法」，並註明 ASIC 流程需另外處理 hold，例如 `set_false_path -hold`。
  3. **搜尋**：
     - 全域搜尋與術語表忽略連字號及全形／半形差異，例如 `sign-off` 可找到 signoff，`tapeout` 可找到 Tape-Out。
     - 全域搜尋結果支援 Page Up／Page Down，一次移動 7 筆，到頭尾即停。
  4. **對話框與焦點**：
     - 開著搜尋或圖解檢視器時按瀏覽器上一頁，或在檢視器上用 Ctrl+K 跳頁，對話框原本會繼續蓋住新頁面，現於換頁時關閉。
     - 從站內開啟章節段落（如搜尋結果的語法或案例）時，鍵盤焦點移到該段落，不再留在頁首。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.30.0`／`v2.30`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.30.0）、`node --check` 19/19、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - EDA 指令依既有知識核對，未連線查證，也未以實際工具執行；範本仍為概念示意。
  - 各章常見陷阱與術語定義只檢查英文版，未發現其他確定錯誤；首頁三軌學習路徑與角色卡未檢查。
  - 本輪未以瀏覽器或螢幕閱讀器實測。

## v2.29.0 · 2026-12-27 · 第二十二輪蜂群精修（搜尋分類筆數、平板目錄焦點、列印按鈕、CDC 約束與晶圓圖格式校正）

- **修改原因與內容**：
  1. **全域搜尋**：
     - 分類按鈕顯示目前關鍵字在各類的筆數。選定分類後列出該類全部相符項目；原本一律只列 14 筆，72 條術語無法在搜尋視窗內看完。
     - 選定分類沒有結果、但其他分類有時，改為顯示其他分類的筆數；原訊息會誤稱全站查無資料。
     - 字母零散相符的模糊比對，只在全站沒有直接相符時才啟用，不再混入正常結果與筆數。
  2. **章節目錄抽屜（1024px 以下）**：
     - 目錄在 Tab 順序上排在整個頁首之後，開啟後要按多次 Tab 才到得了。現在開啟時焦點直接移到目前章節（其他頁面為第一章）。
     - 用 Tab 離開目錄時自動收合，焦點不再落到被遮住的內容；點背景關閉時焦點回到目錄按鈕。
  3. **列印**：首頁、階段圖、計算器、術語表與簽核清單的操作按鈕（含重設與二次確認）及計算器情境列不再印出。
  4. **簽核門禁第 18 項**：同時連到 Ch22（測試向量）與 Ch16（光罩 Checksum）；從 Ch16 開啟簽核門禁時也會標示此項。
  5. **內容校正**（中英文同步）：
     - Ch07、Ch14：`set_max_delay -datapath_only` 改為 `set_max_delay -ignore_clock_latency`。前者是 FPGA 工具 Vivado 的 XDC 選項，不適用於本站所述的 ASIC 合成與 STA 流程；`set_bus_skew` 同為 Vivado 指令，改為在 STA 報告檢查位元間偏斜，並註明兩者差異。
     - Ch22：晶圓圖格式由「KLARF / SECS-II」改為「SEMI G85 / E142」。KLARF 是缺陷檢測設備的結果檔，SECS-II 是設備通訊訊息標準，都不是 ATE 晶圓圖檔案格式。
     - 英文版 Ch09–Ch12、術語表與階段圖 02 的 sign-off 統一為全站通用的 signoff。
  6. **版本同步**：版本號與頁首版本標籤同步至 `v2.29.0`／`v2.29`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.29.0）、`node --check` 19/19、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 核心原理與交接檔案以英文版逐章閱讀，中文版只核對有修改的段落；工具指令與 SEMI 標準未連線查證。
  - 本輪未以瀏覽器、平板或實際列印測試。

## v2.28.0 · 2026-12-27 · 第二十一輪蜂群精修（章節段落連結、進度清除與二次確認、數值範例複核）

- **修改原因與內容**：
  1. **章節段落連結**：
     - 「本章目錄」的連結原為 `#ch-sec-math` 這類頁內錨點，路由無法辨識，在新分頁開啟會落到首頁；Ctrl／Cmd／Shift 點擊也被攔截。現改為 `#ch05?sec=math` 格式，8 個段落都能直接開啟。
     - 點選目錄後網址同步更新，可直接複製分享；章節沒有的段落則從章首開啟。原有的 `?sec=snippet`、`?sec=case` 照常可用。
  2. **進度清除**：
     - 已讀紀錄原本沒有清除方式。首頁進度條旁新增「清除紀錄」，有已讀章節時才顯示。
     - 自檢題庫與簽核檢查表的重設原本一按就清空且無法復原。三處現在都要再按一次確認，4 秒未按或焦點移開即取消；連點兩下不會誤觸。
     - 已讀數只計入有效章節，側邊欄與首頁的數字一致。
  3. **對應與標示**：
     - Ch12 的「對應 EDA 工具鏈」原本開啟硬體加速模擬卡片，但該章的階段圖、簽核門禁與除錯案例都屬 DFT，現改為開啟 DFT 卡片。
     - 中文首頁先進門禁卡片的「6 Gates」改為「6 項門禁」；語言按鈕加上語言標記與完整名稱提示。
  4. **內容複核（未發現需修正的數值）**：
     - 以英文版重新計算 24 章「核心方程式與數值範例」（中文版只對照檢索可見的部分），並核對 12 篇除錯案例可由文中數字推算的部分、18 項門禁、四廠牌產品名稱與三軌章節順序。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.28.0`／`v2.28`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.28.0）、`node --check` 19/19、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 簽核門禁第 18 項連到 Ch22，該章說明 STIL／WGL 測試向量；同項的光罩 Checksum 則寫在 Ch16，本輪未拆分。
  - 本輪未以瀏覽器或螢幕閱讀器實測；產品名稱未連線查證。

## v2.27.0 · 2026-12-27 · 第二十輪蜂群精修（圖解檢視器觸控與鍵盤、章內目錄標題、複製播報、階段圖與術語校正）

- **修改原因與內容**：
  1. **SVG 圖解檢視器**：
     - 觸控螢幕原本不能雙指縮放，第二指按下時圖還會跳位。現支援雙指縮放與平移，放開一指後可接續拖曳。
     - 滾輪縮放改以游標位置為中心；步進依滾動量計算，觸控板不再一滑就到上下限，水平滾動也不再誤觸縮小。
     - 檢視器攔截了瀏覽器的 Ctrl／Cmd 加 `+`、`-`、`0` 與 Alt 加方向鍵，現已放行。
     - 首頁主流程圖與工具鏈圖的節點複製到檢視器後仍可用 Tab 聚焦，按下卻沒有作用。現於檢視器與匯出檔移除按鈕語意。
     - 對話框補上名稱，縮放比例會通知螢幕閱讀器；中文圖名匯出時保留中文，不再只剩零散英數字。
  2. **章節頁**：
     - 「本章目錄」的語法範例與除錯案例名稱和章內標題不同，現共用同一組文字；圖解段落原本沒有標題，補上「工程架構圖解」。
     - 交接流程圖的 ARIA 標籤在中文介面仍為英文，已改為雙語。
  3. **複製與連結**：
     - 連續複製時狀態文字相同，螢幕閱讀器不會再次播報。現先清空再寫入，每次都會播報；術語表各複製鈕的名稱加上術語。
     - 首頁章節連結攔截了 Ctrl／Cmd／Shift 點擊，無法在新分頁或新視窗開啟，現已修正。
     - 首頁 P1–P6 快跳鈕只有代號，補上支柱名稱作為提示與無障礙名稱。
  4. **階段範例圖與主流程圖**：
     - 階段 03 的 SVA 長條為 127/128，寬度應為 204 × 127 ÷ 128 = 202.4，取 202 px；原為 194 px（約 95%）。
     - 階段 10 SoC 晶粒原標「N3 / FinFET / GAA」，改為「N3 FinFET / N2 GAA」。N3 為 FinFET，N2 才採用 GAA。
     - 階段 07 中文 CTS 說明「低偏斜」與英文 `Skew <15ps` 不一致，改為「偏斜 <15ps」。
     - 主流程圖 P5 英文「PDK Layout」與中文「客製佈局」不符，改為 Custom Layout；PDK 是佈局所用的套件，不是佈局類型。
  5. **術語表**（中英文同步）：
     - SNDR／ENOB：公式補上「SNDR 以 dB 計」。原文只說 SNDR 是功率比值，直接代入會算錯；例如 74 dB 時，(74 − 1.76) ÷ 6.02 = 12.0 位元。
     - JTAG：TRST 標為選用；IEEE Std 1149.1 的必要接腳為 TCK、TMS、TDI、TDO。
  6. **版本同步**：版本號與頁首版本標籤同步至 `v2.27.0`／`v2.27`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.27.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器、觸控裝置或螢幕閱讀器實測；上述標準與製程資訊未連線查證。

## v2.26.0 · 2026-12-27 · 第十九輪蜂群精修（PPA 長條改依明載等級、來源分級校正、複製回饋、主題首次繪製）

- **修改原因與內容**：
  1. **設計取捨的 PPA 長條**：
     - 原本以關鍵字猜測長度：Ch02 CPU 功耗「能耗極高」與「最高」類正面描述同為 88%；Ch19 SAR ADC 功耗「極低」中文為 34%，英文 `Ultra-low` 卻是 88%；驗證類章節的人力、授權描述也被畫成功耗與面積。
     - 現只採用取捨表開頭明載的等級（如「低至中」「中等」「最高」），分 7 級，寬度 = 級數 ÷ 7，並標出等級文字。中英文共用同一來源，長度一致。
     - 同一項目至少兩個選項有明載等級才顯示，因此目前只有 Ch04、Ch17、Ch18、Ch19、Ch21 有長條；其餘 19 章移除猜測的長條，取捨表內容不變。
     - `verify-visual-qa.mjs` 的 PPA 檢查改為驗證低 < 中 < 高，且自由敘述不得產生長條。
  2. **權威來源**（分級依 `sources-index.md`：E1 標準與同儕審查論文、E2 教科書、E3 一線實務）：
     - Ch02 Roofline（Communications of the ACM）與 Ch24 Mirhoseini（Nature）為期刊論文，E2 改為 E1。
     - Ch07 Cummings 為 SNUG 使用者會議論文，不是教科書，E2 改為 E3。
     - 《CMOS VLSI Design》第 4 版章名：Ch15 引用的第 13 章原寫 Power & Clock Distribution，改為 Special-Purpose Subsystems: Power Distribution & Clocks；Ch07 引用的第 10 章原寫 Synchronizers and Arbiters，改為 Sequential Circuit Design: Synchronizers。
     - Ch12 的 Bushnell & Agrawal 補上年份 2000，與 Ch22 引用同一本書的寫法一致。
  3. **技術內容**：
     - Ch17 Telescopic Cascode 原寫「免額外次極點」，改為「無第二級帶來的低頻次極點」；疊接節點仍有高頻次極點。中英文同步。
     - 工具鏈實體驗證卡片的關鍵檔案原列 `.rve`；RVE 是 Calibre 的結果檢視器，改列其讀取的 DRC 結果資料庫與 SVDB。
  4. **複製按鈕**：語法範本與術語表的複製失敗時原本沒有任何反應。現先改用選取複製，仍失敗則顯示「複製失敗」；結果同時通知螢幕閱讀器。
  5. **主題**：選用黃光主題時，重新整理會先出現亮色畫面，等資料載入後才切換。現於首次繪製前套用。
  6. **鍵盤操作與列印**：
     - 語法範本可用鍵盤聚焦並橫向捲動；「放大檢視」按鈕恢復焦點外框。
     - 列印時表格列、核心觀念卡、流程步驟與來源項目不再從中間跨頁切開。
  7. **版本同步**：版本號與頁首版本標籤同步至 `v2.26.0`／`v2.26`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.26.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器實測長條排版、複製備援與列印分頁；文獻資訊未連線查證。

## v2.25.0 · 2026-12-27 · 第十八輪蜂群精修（搜尋首選結果、已讀判定、窄螢幕導覽定位、工具卡片對應）

- **修改原因與內容**：
  1. **全域搜尋**：
     - 輸入關鍵字後，分組固定以章節在前，預設選取的第一筆未必是最相符的項目，按 Enter 可能開到次要結果。現依各組最佳相符分數排列分組，第一筆即為最高分項目；未輸入時的瀏覽順序不變。
     - 簽核檢查表的描述列出 STA、CoWoS、ATE，索引卻沒有這些字，標題中的「準備度」「門禁」也搜尋不到。現索引完整標題與 18 項門禁的中英文內容及工具名稱。
  2. **章節已讀標記**：
     - 原本一開啟章節就計為已讀，用 `[`／`]` 快速翻頁也會累計。現改為「權威來源」段落在畫面停留 1.2 秒才計入；先前保存的已讀紀錄不受影響。
     - 側邊目錄的已讀狀態原本只靠章號顏色區分，現加上圓點與螢幕閱讀器文字；被截斷的章名可由滑鼠提示看到全文。
  3. **平板與手機導覽**：
     - 頁首導覽列與章節流程定位帶可橫向捲動，但目前項目可能落在畫面外且沒有提示，現自動捲到可見位置。
     - 在抽屜目錄點選目前所在章節時，網址不變，抽屜原本不會關閉，現已修正。
  4. **章節對應的 EDA 工具卡片**：原本取清單中第一張含該章的卡片，三章因此開到次要主題，現改為：
     - Ch11 形式驗證與 LEC：由 Lint／CDC 改為 Formal／LEC。
     - Ch16 實體驗證與簽核：由 STA 改為實體驗證（DRC／LVS／PERC／DFM）。
     - Ch20 記憶體與客製佈局：由寄生萃取改為類比與客製設計。
  5. **功耗圖縱軸**：
     - 移除 0.05 W 的固定下限，低功耗曲線不再被壓平。28nm IoT 預設在 V_DD = 1.2 V 時，P = 0.08 × 1.2nF × 1.2² × 0.1GHz + 15mA × 1.2 = 13.824 + 18 = 31.824 mW，軸上限為 31.824 × 1.12 ≈ 35.6 mW（原為 56 mW）。
     - 刻度依軸上限選擇 W、mW 或 µW 與小數位數，避免中點因取整失準。
  6. **內容一致性**：
     - KGD 中文在快測第 12 題寫「已知良品晶粒」、術語表 Wafer Sort 定義寫「已知良品裸晶」，統一為全站使用的「已知良裸晶」。
     - Ch20 引用的《CMOS VLSI Design》第 4 版年份原寫 2011，與站內其他引用同一版本的 2010 不一致，統一為 2010。
  7. **版本同步**：版本號與頁首版本標籤同步至 `v2.25.0`／`v2.25`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.25.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器實測搜尋排序、已讀判定與窄螢幕捲動；文獻年份僅統一站內寫法，未連線查證。

## v2.24.0 · 2026-12-27 · 第十七輪蜂群精修（深層連結返回位置、術語對應章節、計算器單位與零裕度判定）

- **修改原因與內容**：
  1. **返回與重新整理時的閱讀位置**：網址帶有段落或卡片目標（如 `#home?open=signoff`、`#home?pillar=`、`#figures?stage=`、`#toolchain?card=`、`#chXX?sec=`）時，按上一頁或重新整理原本會再次捲到該目標。現優先還原該筆瀏覽歷史保存的位置，只有第一次開啟時才捲到目標；`?open=signoff&ch=chXX` 首次開啟的行為不變。
  2. **術語表章節連結**：
     - 原本依支柱一律連到該支柱第一章，例如 IR Drop 連到 Ch13、Shmoo Plot 連到 Ch21。現 72 筆術語各自連到實際說明的章節（IR Drop 為 Ch16、Shmoo Plot 為 Ch23），標籤同時顯示支柱與章號。
     - 對應表存於 `glossary-chapters.json`；資料重建時若有術語缺少有效章節即失敗。
  3. **工程計算器**：
     - STA：時序裕度恰為 0 時，浮點誤差可能誤判為違規。例如 T_clk = 0.3、T_cq = 0.1、T_comb = 0.2、其餘為 0，程式算得 0.3 - 0.30000000000000004 ≈ -5.6e-17，圖表顯示「Setup 違規 -0.000 ns」；現先四捨五入至 1e-6 ns 再判定。
     - 功耗圖：縱軸固定以 W 取一位小數，低功耗情境會失真。28nm IoT 預設的軸上限為 0.05 × 1.12 = 0.056 W，原標 0.1W 與 0.0W，現標 56mW 與 28mW。
     - 功耗圖標題補註「f 固定」：曲線與 -10% V_DD 節能比例只改變電壓，未同步降頻；英文版刪去 DVFS。
     - ADC：微伏單位 `uV` 改為 `µV`；對應章節移除 Ch20（記憶體與佈局），ENOB 與 SINAD 於 Ch19 說明。
     - 輸入值空白或超出範圍時，離開欄位後改為顯示實際採用的數值，避免畫面與計算結果不一致。
  4. **Ch21 範本校正**：該堆疊只有 SoC 與 HBM，Die-to-Die 檢查介面原寫 `ucie_x64`，改為 `hbm3e_phy`；HBM 採 JEDEC 專用介面，與章節圖一致。中文標題「熱阻」改為「熱簽核」，因範本未定義熱阻，執行的是熱簽核。
  5. **首頁先進製程卡片**：標示 6 項門禁卻只列 5 點，將合併的 UPF 與 3D-IC 拆開，與工具鏈頁的 6 項資料一致。
  6. **版本同步**：版本號與頁首版本標籤同步至 `v2.24.0`／`v2.24`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.24.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器實測返回位置與術語表標籤在窄螢幕的排版。

## v2.23.0 · 2026-12-27 · 第十六輪蜂群精修（階段圖卡片空白欄位修復、簽核清單雙語對齊、語言切換與返回狀態保留）

- **修改原因與內容**：
  1. **十階段範例圖卡片欄位空白**：
     - 資料欄位為 `inputLabel`／`actionLabel`／`outputLabel`／`goldenTool`，卡片卻讀取其他名稱，導致首頁與 `#figures` 的輸入、轉換動作、產出三欄只有標題沒有內容，Golden EDA 標籤也未出現。現已接上，10 張圖中英文皆顯示。
     - 搜尋索引有同樣問題，階段圖缺少說明，也無法以工具或交付物搜尋；現已補齊。
     - 英文版第 9 階段按鈕把 `Full-Custom` 的連字號當成分隔符，截成「Analog Full」，現已修正。
     - 較長的 EDA 標籤可換行，手機版卡片標題獨占一列，避免超出或擠壓。
     - `verify-visual-qa.mjs` 新增檢查：20 張卡片（10 張 × 中英）的三欄與 EDA 標籤都不得空白。
  2. **階段圖內容校正**：第 10 階段動作原寫封裝後進行「ATE 晶圓與 Shmoo 測試／ATE Sort」，改為「ATE 成品測試與 Shmoo／ATE Final Test」。晶圓針測在封裝前執行，同卡輸入也已是已知良裸晶；中文「良裸晶」同步改為「已知良裸晶」。
  3. **簽核清單校正**：
     - sg-16 工具原列 `Calibre`，改為 `Tessent MemoryBIST`；該項檢查 MBIST 與 BIRA／BISR，Calibre 是實體驗證工具。
     - 中英文對齊：sg-01 位寬截斷改為位寬不匹配；sg-07 英文補上遺漏時脈；sg-17 中文補上電源完整性、英文補上翹曲；sg-18 英文補上 STIL/WGL；英文導言補上 Analog。
  4. **EDA 範本說明校正**：
     - Ch04（中）：「近似時序延遲」改為「標註的時序延遲」。近似時序（AT）在 TLM-2.0 指 `nb_transport` 的編碼風格，範本使用的是 `b_transport`。
     - Ch19（英）：`cycle-to-cycle` 改為每週期取樣一次的隨機週期抖動。cycle-to-cycle jitter 是相鄰週期差，與模型的 period jitter 不同。
     - Ch20（中英）：標題刪去「保持／Hold」。網表的字線固定為 VDD，只量測讀取 SNM。
  5. **語言切換與返回時保留狀態**：
     - 網址帶有段落或卡片目標（如 `#home?pillar=`、`#figures?stage=`、`#toolchain?card=`）時，切換語言原本會捲回該目標，現維持目前閱讀位置。
     - 簽核清單的展開狀態、首頁領域篩選與階段圖雙欄版面，原本在切換語言或返回時重設；頁面高度改變也使閱讀位置還原失準，現予以保留。簽核清單的展開狀態在重新整理後也會保留。
  6. **無障礙**：首頁章節的已讀圓點補上 `role="img"`，讓已讀／未讀標籤可被輔助技術辨識；階段圖版面按鈕移除與變動文字重複的 `aria-pressed`。
  7. **版本同步**：版本號與頁首版本標籤同步至 `v2.23.0`／`v2.23`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.23.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器實測；階段圖卡片新顯示的文字在窄螢幕的換行情形待確認。

## v2.22.0 · 2026-12-27 · 第十五輪蜂群精修（實務地雷與引用文獻校正、返回閱讀位置、章節換頁標題）

- **修改原因與內容**：
  1. **實務地雷與取捨表校正**：
     - Ch16 天線效應（中英）：根因原寫「長條上層金屬」收集電荷，改為較低層金屬。電荷無處洩放，是因為通往驅動端擴散區的上層金屬尚未形成；原文也與同卡「跳線至高層金屬」的對策及 Ch20 說明矛盾。
     - Ch20 SRAM 自定時迴路（中）：現象原寫「SS 低溫高壓或低壓」，改為「SS 低溫或低壓」。位元線放電在低壓時才變慢，高壓不是此失效的典型條件；英文版原本即無「高壓」。
     - Ch15 利用率取捨（中英）：方案名稱原寫 `>75%`，同列建議卻是「可推至 70%–75%」，名稱統一為 70%–75%。
  2. **引用文獻校正**：
     - Ch16《VLSI Physical Design》第 2 版：原標「Ch. 8 Specialized Routing & DFM；Ch. 9 Verification & Signoff」，改為「Ch. 7 Specialized Routing；Ch. 8 Timing Closure」，與該書章名一致。
     - Ch24 OpenROAD：原論文標題與出處無法對應到實際論文，改為 Ajayi 等人於 DAC 2019 發表的「Toward an Open-Source Digital Flow: First Learnings from the OpenROAD Project」。
     - Ch01 SEMI E142：`Wafer Mapping` 改為標準名稱所用的 `Substrate Mapping`，與 Ch22 一致。
  3. **返回與重新整理時保留閱讀位置**：原本按瀏覽器上一頁／下一頁或重新整理都會跳回頁首。現於同一分頁內記錄每筆瀏覽歷史的捲動位置並還原；一般連結仍從頁首開始，指定段落或卡片的網址仍優先捲到該處。
  4. **章節導覽**：
     - 頁尾上一章／下一章原本只顯示章號，現加上章節標題；Ch01 的下一章固定靠右。
     - 側邊目錄的目前章節若在可視範圍外，自動捲動至可見位置。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.22.0`／`v2.22`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.22.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器實測返回位置與側邊目錄捲動；文獻章名與標題依既有知識核對，未連線查證。

## v2.21.0 · 2026-12-27 · 第十四輪蜂群精修（章節公式條件與交付物校正、工具鏈列印與鍵盤焦點）

- **修改原因與內容**：
  1. **章節公式與核心觀念校正**：
     - Ch17 Op-Amp（中英）：原文在 RHP Zero 已抵銷的前提下，稱 PM ≥ 60 度通常需 `f_p2 >= 2.2 * GBW`。2.2 倍對應的是 RHP Zero 位於 10 倍 GBW 的情況；零點抵銷後 PM = 90° - atan(GBW / f_p2)，下限為 tan(60°) ≈ 1.73 倍。範例仍取 2.2 倍，並註明是預留餘裕：90° - atan(1 / 2.2) ≈ 65.6°。gm2 與 Rz 數值不變。
     - Ch19 ADC（中英）：原文稱 74 dB 的抖動雜訊「低於」12-bit 量化雜訊。理想量化 SNR 為 6.02 × 12 + 1.76 = 74.0 dB，兩者相等，改為「不高於」，並補上合計 SNR 約 74 - 3 = 71 dB。
     - Ch22 測試（中英）：原文以覆蓋率 > 99.9% 對應 < 10 DPPM。Y = 0.80、T = 99.9% 時，DL = 1 - 0.80^0.001 ≈ 223 DPPM；要達 10 DPPM，1 - T = 1e-5 / 0.2231 ≈ 4.48e-5，即 T ≈ 99.996%。
     - Ch21 先進封裝（中）：負二項模型下缺陷機率不是「呈指數上升」，且機率以 1 為上限，改為「機率越高、良率越低」。
  2. **交付物校正**：
     - Ch16（中英）：最終版圖的 `OPC/DFM 修復` 改為 `DFM 熱點修復`。OPC 在交付 GDSII/OASIS 之後的光罩資料準備階段執行，與 Ch01 流程一致。
     - BE-01 P&R：關鍵檔案補上 `.scandef`，與 Ch13 輸出、Ch15 輸入一致。
  3. **後端流程圖標籤**：`GDS / OAS` 與 `CTM / CPM` 估算寬約 54 單位，超過簽核叢集與封裝區塊之間的 52 單位間距而壓到邊框，改為 `GDS/OAS`、`CTM/CPM`（約 42 單位）。
  4. **工具鏈頁列印、行動版與鍵盤操作**：
     - 列印時自動展開卡片內收合的說明、關鍵檔案、風險與來源，列印後還原。
     - 由流程圖跳到高於可視範圍的卡片時，改為對齊卡片頂端，避免標題被捲出畫面。
     - 流程圖節點的鍵盤焦點原本只有邊框略為加粗，現加上 2px 外框。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.21.0`／`v2.21`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.21.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器、實體手機或實際列印測試；標籤寬度依等寬字型估算。

## v2.20.0 · 2026-12-27 · 第十三輪蜂群精修（工具鏈交付物與先進門禁矩陣校正、平板側邊目錄修復、供應商篩選對比度）

- **修改原因與內容**：
  1. **EDA 工具鏈流程圖交付物校正**：
     - FE-06 DFT 交給 FE-07 合成的檔案原標 `Scan DEF`，改為 `DFT RTL`（DFT 交付含 .icl；標籤若寫成 DFT RTL/.icl 會超出流程圖空間，被下一個標籤遮住）。掃描鏈在合成階段串接後才會輸出 .scandef 並交給 P&R，與 Ch13、Ch15 的交付清單一致；合成站的關鍵檔案同步補上 `Scan DEF (.scandef)`。
     - FE-04 形式驗證的交付物原標 `.sva / .svf`，改為 `.sva / CEX`。.svf 由後面的合成站產生，供 Formality 比對使用，不會由 FE-04 往下交付。
  2. **先進製程門禁矩陣校正**：
     - 微影列 2nm 欄（英）：`High-NA / SmartFill` 改為 `LFD + SmartFill`，與中文「強制 LFD / 填金屬」及卡片內容一致；卡片未將 High-NA 列為 2nm 必要條件。
     - UPF 列 16–7nm 欄（中）：`低功耗等價檢查` 改為 `低功耗靜態檢查`；同格工具 VC LP 屬靜態規則檢查，不是等價性檢查。
     - 節點篩選：`≤ 3nm GAA` 改為 `≤ 3nm FinFET / GAA`，因 TSMC N3 仍為 FinFET；`2nm BSPDN` 改為 `2nm GAA / BSPDN`，因 2nm 級製程不一定採用背面供電（TSMC 自 A16 導入）。
  3. **平板側邊目錄**：
     - 在桌面寬度收合目錄後，旋轉或縮窄至 1024px 以下，抽屜會沿用寬度 0 與停用點擊的狀態而無法使用，現已還原寬度、捲動與點擊。
     - 跨越 1024px 斷點時關閉抽屜，並同步目錄按鈕的展開狀態。
  4. **對比度與鍵盤操作**：
     - 供應商篩選的非選取項目原以 0.42–0.45 透明度淡化，亮色主題的廠牌名稱對比約 2.1:1、工具名稱約 2.9:1，低於 WCAG AA 的 4.5:1。改用虛線框與次要文字色，計算值為亮色約 7.0:1、黃光約 7.7:1。
     - 程式碼行號移除 0.65 透明度，提高可讀性。
     - 由流程圖節點或章節連結跳到工具卡片時，鍵盤焦點一併移至該卡片。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.20.0`／`v2.20`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.20.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器或實體平板實測；對比度依色票計算。

## v2.19.0 · 2026-12-27 · 第十二輪蜂群精修（章節圖與階段圖標註校正、手機版取捨表、自檢題標示）

- **修改原因與內容**：
  1. **章節圖校正**：
     - Ch18 LDO：誤差放大器兩輸入端極性對調，V_REF 改接（-）、分壓回授改接（+）。圖中導通元件為 PMOS，本身反相，原接法會形成正回授。能隙參考的 `Process & Temp Invariant` 改為 `1st-Order TC Cancelled`，因一階補償無法消除製程變異與高階溫漂。
     - Ch07 非同步 FIFO：FULL 原標在讀取時脈域，改標於寫入端，讀取端只保留 EMPTY；讀指標補註須經 CLK_A 的 2-FF 同步。
     - Ch21 與階段圖 10：SoC 與 HBM 之間的連線原標 UCIe，改為 HBM PHY；HBM 採 JEDEC 定義的專用介面，UCIe 用於小晶片互連。
     - Ch02 Roofline：`GOPS/s` 重複計入「每秒」，改為 GOPS，峰值算力單位同步統一；對數座標上斜率固定為 1，`斜率 = 峰值頻寬` 改為 `效能 = I * 頻寬`。
     - Ch19：單一眼開口且 BER<1e-12 的眼圖標明為 NRZ，避免誤認為 PAM4。
     - Ch04：AXI4 不具硬體快取一致性，移除匯流排標註的 `Coherent`。
     - Ch03（中）：`時脈橋接` 改為 `NIU / 橋接`；Ch22（中）：`打線` 改為 `接合`，與同格 Flip-Chip／CoWoS 一致；Ch24（英）：`EDA Signoff Engines` 改為 `Commercial / Open EDA`，與中文及所列工具一致。
  2. **階段範例圖校正**：
     - 階段 01：功耗占比與各模組標示不符，依模組功耗重算：NPU 0.88／2.00 = 44%、CPU+PMU（0.35+0.08）／2.00 = 21.5%、SRAM 0.34／2.00 = 17%、DDR+IO（0.25+0.10）／2.00 = 17.5%，合計 100%。各模組合計恰為 2.00 W，目標由 `< 2.0 W` 改為 `<= 2.0 W`。
     - 階段 03：REQ 在 C1 時脈緣後才拉高，SVA 於 C2 緣首次取樣為高，`##[1:4]` 於 C2+4 = C6 緣到期，失敗點由 C5 改為 C6，違規視窗同步右移。英文標註直接顯示 `&gt;` 字樣的問題一併修正。
     - 階段 10：晶圓圖共 69 顆、失效 6 顆，63／69 = 91.3%，良率由 91.4% 改為 91.3%。
  3. **術語表**：SNDR（中）「基頻訊號功率」改為「基波訊號功率」，對應英文 fundamental，避免與 baseband 混淆。
  4. **行動版與無障礙**：
     - 640px 以下，章節頁的方案取捨表改為逐項堆疊並標示欄名，不必橫向捲動，並以 role 保留表格語意。
     - 640px 以下，計算器輸入框改為 16px，避免 iOS Safari 聚焦時放大頁面。
     - 自檢題作答後以文字標示「正確答案」與「你的答案」，不再只靠顏色區分。
  5. **檢查腳本**：階段圖重複跳脫檢查擴及 `&lt;`、`&gt;`、`&quot;` 與中文版。
  6. **版本同步**：版本號與頁首版本標籤同步至 `v2.19.0`／`v2.19`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.19.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器、實體手機或螢幕閱讀器實測。

## v2.18.0 · 2026-12-27 · 第十一輪蜂群精修（除錯案例與章節圖校正、搜尋視窗輸入法與鍵盤操作、手機版術語表）

- **修改原因與內容**：
  1. **除錯案例校正（中英同步）**：
     - Ch14：WNS 由 -38 ps 改為 -28 ps。P&R 餘裕 +12 ps，扣除 SI 22 ps 與 POCV 18 ps，12 - 22 - 18 = -28 ps。中文「階梯式 OCV」改為「級數型（stage-based）OCV」。
     - Ch06：讀取資料通道的 `RREADY` 由接收端 master 驅動、送往資料來源 slave，原文方向寫反。
  2. **章節圖校正**：
     - Ch23 Shmoo：0.95 V 原本只有 1.0、1.4 GHz 標為 Hold 失效，較高頻率反而通過。Hold 裕度與時脈週期無關，改為整列失效，與本章「與頻率無關的高壓失效」一致；圖例 `Hold Hole` 改為 `Hold Fail`。
     - Ch08 UPF：電源開關輸入原標 VDD_AO（0.90 V）、輸出卻為 0.75 V，但電源開關不具降壓功能，輸入改標 0.75 V；「消除靜態漏電」改為仍有電源開關與 RFF 漏電。
     - Ch13（英）：`SIGNOFF OUTPUTS` 改為 `SYNTHESIS OUTPUTS`，合成產物尚未簽核。
     - Ch22（中）：HB5 移除英文版沒有的「開短路」，改為「IDDQ/漏電」。
  3. **搜尋視窗（Ctrl+K）**：
     - 使用注音等輸入法選字時，Enter、方向鍵與 Esc 不再誤觸跳轉、移動選項或關閉視窗。
     - 結果的標題與說明原本接在同一行，改為上下兩行。
     - 切換分類後保留鍵盤焦點；在分類按鈕上按方向鍵會回到輸入框；結果項目不再逐一佔用 Tab 順序。
     - 重新查詢後清單回到頂端；同分時章節不再排到最後；分類列與結果清單的無障礙名稱隨語言切換，無結果時同步更新展開狀態。
  4. **術語表與程式碼**：
     - 640px 以下術語表改為逐條堆疊，不必橫向捲動即可閱讀定義，並以 role 保留表格語意；搜尋輸入框改為 16px，避免 iOS Safari 聚焦時放大頁面。
     - 列印時隱藏術語「複製」按鈕；語法高亮補上 `always_comb`、`typedef`、`enum`、`case` 等 SystemVerilog 關鍵字。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.18.0`／`v2.18`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.18.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器、實體手機、輸入法或螢幕閱讀器實測。

## v2.17.0 · 2026-12-27 · 第十輪蜂群精修（首頁版本單一來源、計算器與術語校正、階段切換鍵盤操作與流程圖無障礙修復）

- **修改原因與內容**：
  1. **首頁小標版本**：原本寫死並停留在 `v2.10.0`，改由資料集 `version` 產生；`verify-visual-qa.mjs` 新增 `versionStringsOk`，實際渲染中英文首頁小標，並與頁尾、頁面描述、README 及資料集版本比對。
  2. **內容校正（題庫 12 題、計算器 5 款、全景圖譜、術語表 72 條）**：
     - 良率計算器：「良品晶粒數 (KGD)」移除 KGD，因 KGD 指經測試確認的良品，Poisson 模型僅為估算。
     - RC 計算器：說明補上 0.38 rcL² 為 50% 延遲、0.5 rcL² 為 Elmore 一階時間常數，並註明結果不含 Repeater 本身延遲（中文結果列原本漏註）。
     - 全景圖譜：後端「7 階段簽核鏈」改為「7 階段工具鏈」，因七階段含 P&R、類比設計與封裝協同設計，並非全為簽核；「3D 熱力」改為「3D 熱分析」。
     - 術語 ESD（中英）：原定義寫成防護網路，改為先定義靜電放電現象，再說明防護；中文名稱由「靜電放電防護」改為「靜電放電」。
  3. **階段範例圖操作**：
     - 首頁切換階段後，鍵盤焦點與切換列捲動位置不再遺失；切換列支援左右方向鍵、Home、End，並補上分頁與面板的關聯。
     - 階段圖頁切換篩選或版面後保留焦點；視窗寬度 1200px 以上時，快速跳轉列改為 5 欄兩列，01–10 一次可見，較窄時維持橫向捲動。
  4. **流程圖與首頁無障礙**：全景圖譜與三張工具鏈流程圖內含可操作節點，卻標為 `role="img"`，會使輔助科技忽略節點，改為 `role="group"`；全景圖譜名稱隨語言切換；首頁統計按鈕移除覆蓋按鈕語意的 `listitem`。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.17.0`／`v2.17`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.17.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0（首頁小標中英文皆為 2.17.0）、research-swarm Validate PASSED。
- **已知限制**：
  - 本輪未以瀏覽器或螢幕閱讀器實測版面與鍵盤操作。

## v2.16.0 · 2026-12-27 · 第九輪蜂群精修（24 章英文與中文全文比對校正、窄螢幕頁首遮擋與章內目錄、SVG 匯出與程式碼列印修復）

- **修改原因與內容**：
  1. **章節內容校正（逐章比對中英文）**：
     - Ch07（英）：同源除頻時脈誤譯為 `mesochronous`（指同頻但相位未知），改為 `same-source integer-divided`。
     - Ch08（中英）：DVFS 範例的「總能量下降 36%」改為「動態能量」，並註明漏電能量須另計；V² 比例只適用於動態能量，降頻會拉長漏電時間。
     - Ch11（英）：`formal clock and reset definitions` 改為 `official ... files`，避免在形式驗證章節被誤讀為 Formal。
     - Ch12（英）：`zero timing violations and X-state leakage` 語意不清，改為兩者皆須為零的明確寫法。
     - Ch14（中）：RSS 誤譯「均方根」（RMS），改為「平方和開根號」；「跨音訊號干擾」改為「串音與訊號完整性」。
     - Ch17（中）：弱反轉區「單位面積寄生電容較大」改為以單位電流計；兩級 Op-Amp 適用負載由「大電阻」改為「電阻性」。
     - Ch19（中英）：`56G/112G+ Gbps` 重複標示單位，改為 56／112 Gbps。
     - Ch21（中英）：封裝良率由「逃逸率的乘積」改為「篩檢後確為良品機率的連乘積」；UCIe 能效範例註明 512 mW 為單一方向功耗，與分母的單向頻寬一致。
  2. **EDA 工具鏈與先進製程門禁校正**：
     - 微影門禁：「特徵尺寸遠小於波長」不適用於 13.5 nm EUV，中英文改以單次曝光解析極限描述。
     - 實體驗證階段英文名稱補上中文版已有的 PERC。
  3. **前端、行動版與無障礙修復**：
     - 1024px 以下頁首會換成多列，但版面仍以 58px 計算，造成側邊目錄頂端與跳轉標題被遮住；改為量測實際頁首高度（`--header-offset`），並以 `scroll-padding-top` 統一所有頁內跳轉，階段圖卡片一併受惠。
     - 1120px 以下原本沒有章內目錄，新增章首可展開的「本章目錄」。
     - 點選章內目錄後，鍵盤焦點會移至目標段落，不再停留於目錄。
  4. **匯出與列印修復**：
     - 匯出的 SVG 將 CSS 變數、字型與尺寸寫成實際值，避免不支援 CSS 變數的軟體遺失配色；改以 XML 序列化輸出。
     - 列印時程式碼範例自動換行，不再裁切長行。
  5. **版本同步**：版本號與頁首版本標籤同步至 `v2.16.0`／`v2.16`。
- **實際驗證結果**：
  - 資料重建（BUILD OK v2.16.0）、`node --check` 18/18、`verify-visual-qa.mjs` exit 0、research-swarm Validate PASSED。
  - 以無頭 Chrome 實機檢視：1440px 與 390px 下章內目錄跳轉後，目標段落頂端位於頁首下緣之下（1440px：76 對 58；390px：159 對 141），鍵盤焦點移至目標段落，窄螢幕的「本章目錄」跳轉後自動收合。
  - 視窗由 1440px 縮至 390px 時，頁首高度由 58px 變為 141px，`--header-offset` 同步為 141px。
  - 圖表檢視器：修正前 38 個「檢視」按鈕開啟的是 24×24 放大圖示而非圖表；修正後 38/38 顯示原圖表（Ch21 檢視器 viewBox 0 0 780 230）。匯出的 SVG 不含 `var(`，並帶有實際寬高與字型。
  - 列印 PDF 共 7 頁，程式碼長行改為換行，行號與各行程式碼同屬一行，換行後仍對齊。
  - Claude API 自我審查結論為 APPROVE；依其意見補上：頁首高度改變時重建章內目錄的 ScrollSpy、Ch08 漏電能量敘述改為可能增加或減少、Ch21 變數定義註明功耗與頻寬須採相同方向範圍。
- **已知限制**：
  - 瀏覽器檢視為無頭 Chrome，未在實體手機或 Safari／Firefox 上測試。

## v2.15.0 · 2026-12-27 · 第八輪蜂群精修（中文原理與地雷段落、術語表、除錯案例與簽核清單校正，1024px 目錄按鈕失效與無障礙名稱修復）

- **修改原因與內容**：
  1. **章節敘述校正（中英同步）**：
     - Ch03 AXI 死結根因：`RREADY` 由 Master 自己驅動，不是「對端」訊號；且規範允許 Slave 等到 `WVALID` 才拉高 `AWREADY`。改為 Master 等待 READY 才拉高 VALID 所致。
     - Ch08 ICG「負緣鎖存器」改為「低準位透通鎖存器」（Latch 為位準觸發）。
     - Ch14 `set_clock_groups -asynchronous` 與 `set_max_delay -datapath_only` 由「並用」改為擇一，因前者優先權較高會使後者失效。
     - Ch21 UCIe 鏈結訓練由 Die-to-Die Adapter 改歸 PHY；Adapter 負責鏈結狀態管理、參數協商、CRC 與重傳。
     - Ch23 Shmoo 的 Vmin 牆由「垂直」改為「水平」，與本章 X 軸頻率、Y 軸 VDD 的定義一致。
  2. **術語表校正**：SerDes 舉例移除 UCIe（屬並列式 D2D 介面）改列 USB；MBIST 不再宣稱以 March 測試唯讀 ROM；AXI5 中文「非對稱」改為「通道解耦式」；亞穩態縮寫不再誤列為 MTBF；CP 中文不再把 KGD 標註為「不良裸晶」；CTS 中英架構舉例一致。
  3. **除錯案例與簽核清單校正**：
     - Ch07 偏斜門檻由 `0.5 T_dst`（2 ns，1.4 ns 並未超過）改為 `0.5 T_src = 1.25 ns`；Ch08 湧浪倍率 1.8 改為 1.9（420／220 mA）；Ch16 壓降 14.2% 改為 14.1%（106 mV／0.75 V）；Ch12 Lockup Latch 改為低準位透通。
     - sg-13 將靜態與動態 IR Drop 門檻分列，與 Ch16 的動態 10% 門檻一致；sg-15 英文補上 3σ/6σ；sg-16 區分 BIRA（冗餘分析）與 BISR（修復）。
  4. **前端與無障礙修復**：
     - 視窗寬度恰為 1024px 時，JS 與 CSS 斷點不一致使目錄按鈕無反應；改用同一媒體查詢條件。
     - 主要控制項與地標的無障礙名稱隨語言切換，術語搜尋框補上名稱；簽核核取方塊只朗讀門禁文字，章節按鈕具明確用途名稱。
     - 簽核清單「重設勾選」與術語「重置篩選」後保留鍵盤焦點；`Cmd+[`／`Cmd+]` 等瀏覽器快捷鍵不再誤觸換章。
     - 頁內跳轉依 `prefers-reduced-motion` 決定捲動方式：一般情況維持平滑捲動，系統設定「減少動態效果」時改為立即定位（整合時修正原本對所有使用者停用平滑捲動的改動）。
  5. **版本同步**：版本號同步至 `v2.15.0`，頁首版本標籤由停留的 `v2.13` 更新為 `v2.15`，並納入 QA 版本一致性檢核。
- **實際驗證結果**：
  - `build-hub-data.mjs` 重建通過（24 章雙語、72 術語、7 FE / 7 BE / 6 Adv）；`node --check` 18/18 通過。
  - `verify-visual-qa.mjs` 通過（exit 0）；research-swarm Validate PASSED。
- **已知限制**：
  - Headless Chrome 瀏覽器複驗：1023／1024／1025px 目錄按鈕皆正常開關；一般情況頁內跳轉為 smooth，`prefers-reduced-motion: reduce` 時為 auto；無障礙名稱於繁中／英文正確切換。
  - 英文章節僅比對本輪修正處，未逐句對照全文。
  - 本機變更尚未提交或推送至遠端（待使用者確認）。

## v2.14.0 · 2026-12-27 · 第七輪蜂群精修（24 章數值範例驗算、EDA 範本與除錯案例校正、語言切換保留閱讀位置、自檢題庫章節連結與計算器入口補齊）

- **修改原因與內容**：
  1. **章節數值與敘述校正（`chapters-p3.json`、`chapters-p5-p6.json` 與對應英文檔）**：
     - Ch23 HTOL 範例：`AF_T` 由 78.1 改為 77.7，等效元件小時由 1.804e7 改為 1.795e7，FIT 由 50.8 改為 51.1（以原式與原參數重算）。
     - Ch10 隨機取樣範例：0.05% 事件跑 2,000 筆的命中機率僅約 63%（`1 - 0.9995^2000`），原文誤稱「高機率命中」；補上 95% 命中約需 6,000 筆。
     - Ch11 LEC 範例：非等價根因由「多週期約束」改為「don't-care 最佳化」，因 SDC 時序例外不改變布林函數；英文流程步驟 5 的「sequential equivalence checks」為「依序執行」之誤譯，易與 SLEC 混淆，已改寫。
  2. **EDA 範本校正（`js/eda-snippets.js`）**：
     - Ch10 `bus_tx` 補上建構子（`uvm_object_utils` 的 `create()` 會呼叫 `new(name)`，缺少時無法編譯）。
     - Ch03 IP-XACT 位址改用 `'h` 格式（`ipxact:` 命名空間自 IEEE 1685-2014 起採 SystemVerilog 運算式，`0x` 不合法）。
     - Ch09 `cover property` 改為直接覆蓋 `req ##[1:4] gnt` 序列，避免蘊含式空泛成立被誤認為已覆蓋。
     - Ch15、Ch21 中文說明對齊程式碼與英文版（電源網格、熱簽核目標；移除範本中不存在的電源環與翹曲條件）。
  3. **除錯案例校正（`js/chapter-scenarios.js`）**：
     - Ch14 干擾線由「同向切換」改為與受擾線反向切換（反向才會增加 Setup 延遲），中英同步。
     - Ch17 面積由 4 倍改為 16 倍、3-sigma 失調由 2.4 mV 改為 2.9 mV：依 Pelgrom 定律，4 倍面積僅能將 11.4 mV 降至 5.7 mV，無法達到 3 mV 規格。
  4. **讀者使用流程與無障礙（`js/app.js`、`js/calculators.js`、`css/views.css`）**：
     - 切換繁中／英文時保留章節段落位置、閱讀進度與鍵盤焦點，不再跳回頁首。
     - 自檢題庫解析中的「Ch NN」改為可點選連結，第 1 題良率出處由 Ch 02 更正為 Ch 01；答錯時以文字明示，不再只靠顏色，並補上 `aria-pressed` 與 `aria-describedby`。
     - Ch01 補上晶圓良率計算器入口、Ch05 補上 STA 計算器入口，計算器端同步列出對應章節。
  5. **版本同步**：版本號同步至 `v2.14.0`，並更新 `README.md` 停留在 `v2.10.0` 的版本標示。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 重建通過（`v2.14.0`，24 章雙語、72 術語、7 FE / 7 BE / 6 Adv）。
  - 全站 JS／MJS `node --check` 18/18 通過。
  - `node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 通過（exit 0）；research-swarm Validate PASSED。
- **已知限制**：
  - Headless Chrome 瀏覽器複驗：章節中段切換語言後仍停留在同一段落（`#ch14?sec=snippet` 由 1400 回到 1573／1401，前版會跳到 2805／2494）；`#glossary?pillar=P4` 與 `#calculators` 切換語言後位置不變；題庫答錯顯示「答錯，解析：」且 Ch 01 連結可跳至 `#ch01`；Ch01 出現「開啟晶圓良率計算器」入口。
  - EDA 範本未以商用工具編譯驗證。
  - 本機變更尚未提交或推送至遠端（待使用者確認）。

## v2.13.0 · 2026-12-27 · 第六輪蜂群精修（手機版工具鏈徽章換行、計算器輸入保留與短線座標軸、EDA 範本語法校正、缺漏樣式與鍵盤焦點修復）

- **修改原因與內容**：
  1. **手機版裁切與缺漏樣式修復（`css/views.css`、`css/design-system.css`、`js/app.js`）**：
     - 修正 `#toolchain` 卡片「業界標準」長徽章因 `white-space: nowrap` 撐寬卡片並遭裁切的缺陷：於 `max-width: 960px` 內讓 `.tc-meta-row`、`.tc-tools-pills` 徽章與篩選列摘要膠囊可換行，桌面版與其他徽章維持單行。
     - 補上 JS 已使用但 CSS 從未定義的 `.badge-warn`（除錯案例製程節點、簽核實體階段）與 `.tc-ch-chip`（先進門禁卡與首頁角色入口章節按鈕）樣式。
     - 章節「實務地雷」三欄標籤由硬編碼色碼改為主題變數，黃光主題同步。
  2. **計算器狀態與圖表修正（`js/calculators.js`）**：
     - 切換計算器分頁、語言或路由時保留使用者輸入與所選情境（僅存於記憶體，重新整理即還原），並新增「還原預設值」按鈕。
     - RC 延遲圖橫軸依線長選用 0.5／1／2／4 mm 刻度，修正 0.25 mm 短線情境擠在原點且線長誤標為 0.3 mm 的問題。
  3. **EDA 範本語法校正（`js/eda-snippets.js`）**：
     - Ch19 Verilog-AMS 補上 `constants.vams`（`` `M_PI `` 的定義來源）；Ch16 SVRF 改用 `INTERNAL`／`EXTERNAL` 尺寸檢查運算；Ch10 UVM driver 補上 `uvm_component_utils` 與建構子。
  4. **鍵盤焦點與 QA 門禁（`js/toolchain.js`、`js/app.js`、`scripts/verify-visual-qa.mjs`）**：
     - 工具鏈供應商／製程節點篩選、術語篩選與自檢選項重繪後，焦點回到原控制項，不再掉回頁面開頭。
     - QA 新增 `unstyledUiClasses` 檢核，攔截 JS 使用但 CSS 未定義的徽章與章節按鈕類別。
     - 版本號同步至 `v2.13.0`（含頁首版本標籤、`hub-data.json` 與 `hub-data-bundle.js`）。
- **實際驗證結果**：
  - 全站 JS／MJS `node --check` 18/18 通過。
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 重建通過（`v2.13.0`，24 章雙語、72 術語、7 FE / 7 BE / 6 Adv）。
  - `node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 通過（exit 0，含新增 `unstyledUiClasses` 為空）；research-swarm Validate PASSED。
  - Headless Chrome 瀏覽器複驗：360／390／414 px 繁中與英文 `#toolchain` 前端、後端、先進製程卡片徽章皆完整換行、無裁切；計算器切換分頁與語言後保留輸入 2.5，按「還原預設值」回到 1；RC 圖 0.25 mm 情境橫軸為 0.5 mm 並標示 `L=0.25 mm`。
- **已知限制**：
  - 本機變更尚未提交或推送至遠端（待使用者確認）。

## v2.12.0 · 2026-12-27 · 第五輪蜂群精修（Elmore RC 單位與 Setup/Hold 偏斜符號校正、SVA 斷言一致性、術語篩選與簽核門禁深層連結、後端與計算器 SVG 色票 Token 化與字級下限提升至 9px）

- **修改原因與內容**：
  1. **技術公式與 SVA 斷言校正（`chapters-p4.json`、`chapters-p4-en.json`、`chapters-p1-p2.json`、`chapters-p1-p2-en.json`、`js/eda-snippets.js`）**：
     - 修正 Ch15 分散式 RC Elmore 延遲變數定義中 `tau_wire` 單位由 `s` 改為 `fs`（`10^-15 s`，並註明換算至 `F` 時為 `s`），與 `r (ohm/um)`、`c (fF/um)`、`C_load (fF)` 一致（中英同步）。
     - 統一 Ch05 同步電路 Setup/Hold 公式為標準 STA 符號慣例 `T_skew = T_capture - T_launch`（`T_clk + T_skew >= ...` 與 `... >= t_hold + T_skew`），並同步更新中英文 `variables` 與 `workedExample`，與 Ch14 及 STA 計算器一致。
     - 修正 Ch09 `js/eda-snippets.js` 之 `a_req_to_gnt` 引用 `p_req_to_gnt`，並將 `a_no_spurious_gnt` 回溯視窗擴展為 `$past(req, 1..4)` 以對齊 `##[1:4]`。
  2. **資訊架構、狀態化深層連結與版本號對齊（`js/app.js`、`js/signoff-checklist.js`、`js/stage-figures-view.js`、`index.html`、`scripts/build-hub-data.mjs`）**：
     - 術語表 `#glossary` 支援 `pillar`（`P1..P6`）與 `tier`（`E1..E3`）網址雜湊同步，切換繁中／英文或重整時保留篩選狀態，同時維持 `#glossary?q=...` 深層連結重設行為。
     - 章節頁「Signoff Gates」跳轉改帶 `#home?open=signoff&ch=chXX`，於 `IcSignoffChecklist.focusChapterGates(chId)` 高亮該章節對應門禁並自動捲動至首筆項目。
     - 於 `#figures` 階段圖集上方新增 `01 -> 10` 快速跳轉導覽條（`.stage-pill-strip`），點選時呼叫 `focusStage()` 並同步更新 `#figures?stage=stXX`。
     - 同步頁尾 `footer_left`（`index.html`、`js/app.js`）、`data-version` 與 `build-hub-data.mjs` 版本至 `v2.12.0`。
  3. **後端／計算器 SVG 色票 Token 化、9px 字級下限與黃光主題精修（`js/svg-backend.js`、`js/stage-figures-be.js`、`js/calculators.js`、`js/svg-frontend.js`、`js/stage-figures-fe.js`、`js/toolchain.js`、`css/layout-pro.css`、`css/views.css`、`scripts/verify-visual-qa.mjs`）**：
     - 將 `svg-backend.js`、`stage-figures-be.js` 與 `calculators.js` 內 SVG 色票全面改為 CSS 變數搭配淺色 hex fallback，移除 `layout-pro.css` 在 `litho-amber` 主題對 SVG 的全域 `sepia()` 濾鏡（僅保留點陣圖），消除雙重染色。
     - 將 4 支 SVG 產生器中 312 處 `< 9px` 次級標註字級統一提升至 `9px`，並於 `verify-visual-qa.mjs` 將門禁收緊為 `< 9.0` 且新增 `beSvgUsesTokens` 檢核。
     - 修正 `toolchain.js` 卡片捲動高亮與 `views.css` 橫向捲動漸層遮罩在 `litho-amber` 主題的硬編碼色值，並補充 `.sg-item.is-highlighted` 樣式。
- **實際驗證結果**：
  - 待 `@qa-auditor` 執行 `build-hub-data.mjs`、全站 JS `node --check` 與 `verify-visual-qa.mjs` 完整驗證。
- **已知限制**：
  - 本機變更尚未提交或推送至遠端（待使用者確認）。

## v2.11.0 · 2026-12-27 · 第四輪蜂群精修（技術公式與 UPF 2.1 校正、狀態化子區段路由與跨頁階段延續、黃光主題 SVG 色票同步與最小字級提升）

- **修改原因與內容**：
  1. **技術公式與 EDA 語法校正（`chapters-p5-p6.json`、`chapters-p5-p6-en.json`、`chapters-p3.json`、`js/eda-snippets.js`）**：
     - 修正 Ch21 Die-to-Die 海岸線頻寬密度公式漏 `/ 8` 換算（`(N_lanes * DataRate) / (8 * L_edge)`），與 `workedExample` 一致，並補齊 `P_link (mW)` 與 `BW_total (Gbps)` 變數單位（中英同步）。
     - 修正 Ch12 中文版 `T_test`（整組測試向量集之總 ATE 執行時間）與 `N_pat`（測試向量筆數）變數定義，對齊公式與英文版。
     - 改寫 Ch08 `js/eda-snippets.js` 為標準 IEEE 1801 UPF 2.1 語法（使用 `create_supply_set`、`set_isolation` / `set_retention` 內嵌控制參數，移除棄用之 UPF 1.0 指令）。
  2. **資訊架構、狀態化路由與導覽連續性（`js/app.js`、`js/search-palette.js`、`js/stage-figures-view.js`）**：
     - 修正 `#glossary?q=...` 深層連結未重設殘留 `glossPillar` / `glossTier` 篩選導致空表的缺陷。
     - 支援狀態化章節子區段路由 `#chXX?sec=snippet|case`，解決 `Ctrl+K` 跳轉語法範例與除錯案例之捲動競態，以及切換雙語或重整時遺失定位的問題。
     - 首頁 10 階段圖卡「檢視全部 10 張圖」按鈕（`data-stage-view-all`）改帶 `#figures?stage=<activeStageId>`，銜接既有 `focusStage()` 保留階段脈絡。
  3. **500nm 黃光主題 SVG 色票同步、字級易讀性與 CSS Token 收斂（`js/svg-frontend.js`、`js/stage-figures-fe.js`、`js/diagrams.js`、`js/toolchain.js`、`css/design-system.css`、`css/layout-pro.css`、`css/views.css`、`index.html`、`scripts/build-hub-data.mjs`）**：
     - 將 `svg-frontend.js`、`stage-figures-fe.js` 的 `PALETTE` 以及 `diagrams.js`、`toolchain.js` 的 SVG 色票改用 CSS 變數搭配原淺色 hex fallback，淺色模式不變且切換 500nm 黃光主題時圖表同步。
     - 將 `diagrams.js` 與 `toolchain.js` 內次級 SVG 標註字級統一提升至 `>= 10px`，並為 `.tc-visual-banner` 與 `.ipo-strip-box` 加入純 CSS 橫向捲動陰影提示。
     - 於 `design-system.css` 新增 `--text-on-accent: #FFFFFF` 統一取代按鈕白字硬編碼；於 `layout-pro.css` `@media print` 以 `var(--border-subtle)` 取代硬編碼 `#CBD5E1`；版本號同步更新至 `v2.11.0`。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 重建通過（`v2.11.0`，24 章雙語、72 術語、7 FE / 7 BE / 6 Adv）。
  - 全站 18 支 JS／MJS 模組通過 `node --check`（18/18 通過，0 失敗）。
  - `node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` EXIT 0 全項通過（`okZh/En: 24/24`、`enHan: 0`、`stageFigZh/En: 10/10`、`snippetZh/En: 24/24`、`caseZh/En: 12/12`、`undefinedCssVarCount: 0`、`sub8SvgFontCount: 0`、`hasEmoji: false`、`cdnCount: 0`、`versionParityOk: true (2.11.0)`、`stagePaletteUsesTokens: true`、`printResetsSvgAndTable: true`）。
- **已知限制**：
  - 本機變更尚未提交或推送至遠端（待使用者確認）。

## v2.10.0 · 2026-12-27 · 第三輪蜂群精修（深層連結與無障礙修復、章節流程定位與精準工具卡跳轉、黃光主題與列印修復、EDA 語法技術校正）

- **修改原因與內容**：
  1. **功能與無障礙缺陷修復（`js/app.js`、`js/stage-figures-view.js`、`js/home-view.js`、`js/diagrams.js`）**：
     - 修復 `.skip-link`（`#app-main`）點擊時觸發 Hash Router 並將使用者強制跳回 `#home` 的缺陷；於 `app.js` 攔截 `.skip-link` 點擊並於 `renderRoute()` 加入防禦性判斷。
     - 於 `IcStageFigures` 新增並匯出 `focusStage(stageId)`：跨頁跳轉 `#figures?stage=stXX` 時，若目標卡片遭 `activeGalleryFilter`（`fe`/`be`）隱藏會自動重設為 `all` 並重繪、平滑捲動與外框高亮；同步補齊首頁領域 I 階段圖入口 `scrollToId: 'stage-fig-card-st01'`。
     - 擴展 Home Command Atlas SVG `viewBox`（`1052x406` → `1052x420`）並將 Lane 2/3 與回饋軌下移 `+14px`，將 `Metal / Cell ECO` 弧線與獨立白底膠囊置於跨通道空間，徹底消除與 `Verified RTL + SDC + DFT` 文字重疊。
  2. **流程理解度與精準跨視圖導覽（`js/app.js`、`js/home-view.js`、`js/search-palette.js`、`css/layout-pro.css`）**：
     - 章節頁「對應 EDA 工具鏈」按鈕改依 `data.toolchain.*.chapters` 查找精準工具卡片 ID，透過 `#toolchain?tab=...&card=...` 直達對應卡片並高亮。
     - 章節頁麵包屑支柱改為可點擊 `#home?pillar=P1..P6`（匯出 `IcHomeView.focusPillarCard`），並於麵包屑下方新增單列 `P1 → P6` Spec-to-Silicon 流程定位帶（`.chapter-flow-ribbon`，標示 `aria-current="step"` 與上游／下游狀態）。
     - 對齊雙語導覽口徑（`UI_I18N.en.nav_glossary = 'Glossary & Quiz'`），並調整 `Ctrl+K` 預設精選配額納入 `case`（除錯案例）與 `adv-gate`（先進製程門禁），使 7 大搜尋分類第一眼全數可見。
  3. **500nm 黃光主題一致性、列印模式與視覺精修（`js/stage-figures-view.js`、`js/home-view.js`、`js/toolchain.js`、`css/layout-pro.css`、`css/views.css`、`css/design-system.css`）**：
     - 將 `SIDE_PALETTES`、`PILLAR_META`、`ROLE_ENTRIES` 與先進門禁卡之硬編碼 Cleanroom Blue 色碼全數改為 CSS 自訂屬性（`var(--accent-*)`），消除切換至 500nm 黃光主題時的冷藍滲漏。
     - `.stage-pill-strip` 新增捲動引導遮罩，並於切換階段時自動將目前選中膠囊捲入可視區。
     - 修復 `@media print`：解除 SVG 與 `.data-table` 的 `min-width` 裁切、開放容器 `overflow: visible`、移除 `.chapter-section` 整塊 `break-inside: avoid` 消除大面積空白頁、並隱藏互動控制項與檢視器對話框。
     - 優化先進製程演進矩陣 `.tc-svg-row` 懸停回饋（僅高亮首欄標題避免 6 格疊影）、補上 Back-End 匯流節點圓點 `(262, 96)`，並將 `.svg-inspect-trigger` 設為 `position: sticky; right: 0`。
  4. **EDA 語法技術校正、死碼清理、QA 門禁與版本同步（`js/eda-snippets.js`、`js/home-view.js`、`index.html`、`scripts/build-hub-data.mjs`、`scripts/verify-visual-qa.mjs`、`README.md`）**：
     - 修正 `ch19` Verilog-AMS VCO 範本：改以 `@(cross(phase, +1))` + `$rdist_normal` + `$bound_step` 正確建構暫態週期抖動（取代無法於暫態模擬生效之 `white_noise()` 實數賦值）。
     - 對齊 `ch01`（晶片生命週期里程碑與 GDPW 清單）、`ch02`（產品定義與 PPA 目標預算）與 `ch05`（可合成兩段式 SystemVerilog Moore FSM）語法範本，維持 24/24 雙語完整覆蓋且 EN 零漢字。
     - 移除 `home-view.js` 未使用的 88 行死碼 `buildHeroSiliconArtSvg()`；於 `verify-visual-qa.mjs` 新增 `stagePaletteUsesTokens` 與 `printResetsSvgAndTable` 靜態檢查；更新版本至 `v2.10.0` 並同步 `README.md`。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 重建通過（`v2.10.0`，24 章雙語、72 術語、7 FE / 7 BE / 6 Adv）。
  - 全部 18 支 JS／MJS 模組通過 `node --check`。
  - `node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 全項通過（`uniqueSvgCount: 24`, `snippetZh/En: 24/24`, `stageFigZh/En: 10/10`, `caseZh/En: 12/12`, `signoffGateCount: 18`, `enHan: 0`, `undefinedCssVarCount: 0`, `sub8SvgFontCount: 0`, `hasEmoji: false`, `cdnCount: 0`, `versionParityOk: true`, `stagePaletteUsesTokens: true`, `printResetsSvgAndTable: true`）。
- **已知限制**：
  - 本機變更尚未提交或推送至遠端（待 `@qa-auditor` 完成獨立驗證與使用者確認）。

## v2.9.0 · 2026-12-27 · 第二輪蜂群全站精修（狀態化 Hash 路由、無障礙導覽與 ScrollSpy、EDA 語法與計算器邊界修正、Command Atlas 與黃光視覺對齊）

- **修改原因與內容**：
  1. **狀態化 Hash 子路由、深層連結與跨視圖閉環（`js/app.js`、`js/toolchain.js`、`js/calculators.js`、`js/home-view.js`、`index.html`）**：
     - 支援可選 Hash 查詢參數（`#toolchain?tab=...&card=...`、`#calculators?tab=...`、`#glossary?q=...`、`#figures?stage=...`、`#home?open=signoff`），同時 100% 向下相容既有純路由。
     - 新增 `IcToolchain.focusCard(cardId)`，跳轉目標卡片若被先進製程節點濾鏡隱藏會自動重設為全部並高亮捲動；跳轉至 `#signoff-checklist-drawer` 時自動展開 `<details>`。
     - `#glossary` 新增即時筆數統計列（`顯示 X / 72 筆術語`）與「重置篩選」按鈕及空狀態重設，並清除殘留查詢。
     - 章節頁 `.chapter-cross-bar` 新增對應 Tape-Out 簽核門禁快捷連結（`簽核門禁 (N) ->`）；首頁領域 II（`st06`）與領域 III（`st09`）補上十階段範例圖直達連結。
  2. **全域 `Ctrl+K` 搜尋鍵盤無障礙與篩選體驗修正（`js/search-palette.js`）**：
     - 修正搜尋對話框內 `Enter` 攔截邏輯，讓 Tab 聚焦至分類膠囊或關閉按鈕時正常觸發按鈕。
     - 狀態列動態顯示已選分類名稱與該分類筆數，無結果時提供一鍵「顯示全部分類」按鈕，且空白重新開啟時自動重設分類篩選。
  3. **路由導向、無障礙焦點、鍵盤分頁與章節 TOC ScrollSpy（`index.html`、`js/app.js`、`js/toolchain.js`、`js/calculators.js`、`css/layout-pro.css`）**：
     - 新增視覺隱藏 Skip Link（`.skip-link`）、動態依路由／章節更新 `document.title`、於導覽列與側邊欄啟用項補上 `aria-current="page"`、切頁時安全移動焦點至 `#app-main`。
     - 行動版側邊欄初始同步 `aria-expanded` 並支援 `Escape` 關閉；工具鏈與計算器面板加上 `role="tabpanel"` 與 `ArrowLeft`/`ArrowRight` 鍵盤切換；章節頁右側黏性 TOC 加入輕量 `IntersectionObserver` ScrollSpy 亮顯。
  4. **EDA 語法技術修正、計算器邊界處理與先進製程節點匹配補全（`js/eda-snippets.js`、`js/calculators.js`、`js/toolchain.js`）**：
     - `ch07` CDC 範本改為來源時脈域先暫存格雷碼指標（`src_gray_q`）再跨雙級同步器以消除組合毛刺；`ch18` 修正為 CMOS Op-Amp（Kuijk）Bandgap 並更正 SPICE PNP 腳位順序（`C B E`）；`ch20` 6T SRAM SNM 網表改為明確 `VSWEEP` 開迴路 VTC 掃描以符合 SPICE 語法。
     - 功耗計算器 DVFS 曲線依輸入 `[vddLow, vdd]` 動態縮放電壓軸與刻度；ADC 計算器針對 `< 1 mV` LSB 自動換算 `uV`/`nV`、對齊 `lossBits` 邊界與等距刻度避免標籤重疊；修正 RC 英文標籤與晶圓良率中文說明口徑。
     - 補全先進製程節點濾鏡 `3nm` 與 `2nm` 正則（納入 `7nm–2nm` 與 `2nm`），確保 `adv-upf-formal-lp` 與 `adv-esd-latchup-perc` 強制門禁不遺漏。
  5. **Command Atlas 英文排版、SVG 互動回饋與黃光主題一致性（`js/diagrams.js`、`js/toolchain.js`、`css/views.css`、`css/layout-pro.css`、`scripts/build-hub-data.mjs`、`scripts/verify-visual-qa.mjs`）**：
     - 調整 Command Atlas 先進製程卡片英文文案與字級、圖例右緣對齊與 P6 標題字級，消除英文模式右下角擁擠。
     - 補齊 `.flow-node polygon`（Signoff 菱形）、`.flow-tc-jump` 與 `.tc-svg-node` 的 `:hover`/`:focus-visible` 樣式；將 `.home-hero-svg` 納入 500nm 黃光濾鏡並將工具鏈橫幅 SVG 外框背景改為 `transparent`。
     - 統一版本號至 `2.9.0` 並重建 `data/hub-data.json` 與 `js/hub-data-bundle.js`。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 重建通過（`v2.9.0`，24 章雙語、72 術語、7 FE / 7 BE / 6 Adv）。
  - 全部 18 支 JS／MJS 模組通過 `node --check`。
  - `node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 全項通過（`uniqueSvgCount: 24`, `snippetZh/En: 24/24`, `stageFigZh/En: 10/10`, `caseZh/En: 12/12`, `signoffGateCount: 18`, `enHan: 0`, `undefinedCssVarCount: 0`, `sub8SvgFontCount: 0`, `hasEmoji: false`, `cdnCount: 0`, `versionParityOk: true`）。
- **已知限制**：
  - 本機變更尚未提交或推送至遠端（待 `@qa-auditor` 完成 Phase 3 獨立驗證與使用者確認）。

## v2.8.0 · 2026-12-27 · 第一輪蜂群全站對齊與閉環優化（EDA 語法重排、跨頁導覽閉環、168 筆全域搜尋、黃光主題與 QA 門禁強化）

- **修改原因與內容**：
  1. **EDA 語法範本全面對齊（`js/eda-snippets.js`）**：修正 `ch17`–`ch24` 偏移錯位，將差動對 SPICE（`ch17`）、SerDes/PLL Verilog-AMS（`ch19`）、6T SRAM SNM（`ch20`）、2.5D/3D-IC CoWoS IEEE 1838（`ch21`）與 IEEE 1450 STIL（`ch22`）歸位，並新增 `ch18` Brokaw Bandgap 溫漂 SPICE、`ch23` 矽後驗證 Shmoo 掃描腳本與 `ch24` AI-EDA 多目標 PPA 最佳化腳本（維持 24/24 全章雙語覆蓋、EN 零漢字）。
  2. **修復全站跨視圖導覽與互動缺陷（`js/signoff-checklist.js`、`js/app.js`、`js/home-view.js`、`index.html`）**：
     - 修正 Tape-Out 簽核表 `sg-13`–`sg-18` 章節連結偏移（對應 `ch16`、`ch15`、`ch17`、`ch20`、`ch21`、`ch22`）。
     - 修正章節頁 `CH_CALC_MAP`、`btn-ch-figures` 直達對應階段圖卡片（`stage-fig-card-st01..10`）與首頁三大領域計算器連結之 `calcTab` 參數傳遞。
     - 補回首頁 3 軌角色導向快速入口（`ROLE_ENTRIES`）；側邊欄新增三大領域群組標籤（`.sidebar-domain-label`）；章節頁新增同支柱章節切換列（`.chapter-sibling-bar`）；術語表支柱徽章改為可點擊跳轉至該支柱首章。
     - 修復 `<dialog>` 開啟時 `[`/`]` 快捷鍵誤觸、`navigate('toolchain')` 重複渲染、移除無效 `#btn-diagram-zoom` 綁定，並補上行動版 `.sidebar-backdrop` 遮罩與 `aria-expanded` 同步。
  3. **工具鏈、計算器與全域搜尋閉環（`advanced-node-checks.json`、`js/toolchain.js`、`js/calculators.js`、`js/search-palette.js`）**：
     - 為 6 項先進製程門禁補齊 `chapters` 關聯並渲染可點擊章節跳轉標籤。
     - 為 5 款工程計算器加上對應理論章節跳轉列（`.calc-related-chapters`）、物理輸入下限／上限防呆（保留負 `tSkew`）與 CSS 變數主題相容色。
     - `Ctrl+K` 全域搜尋擴充至 **168 筆**（納入 5 款工程計算器與 18 項 Tape-Out 簽核表，新增「計算器與簽核」分類篩選）。
  4. **主題一致性、SVG 可讀性與 QA 門禁強化（`css/*.css`、`js/svg-*.js`、`scripts/build-hub-data.mjs`、`scripts/verify-visual-qa.mjs`）**：
     - 統一版本號至 `2.8.0` 並重建 `data/hub-data.json` 與 `js/hub-data-bundle.js`。
     - 清除未定義 CSS 變數、統一亮色／黃光語法高亮與圖表協調濾鏡，並將章節 SVG 最小字級提升至 `>= 8.0`。
     - 強化 `verify-visual-qa.mjs`：全量掃描 `js/*.js` 零表情符號、檢查 `css/*.css` 零未定義變數、SVG 字級 `>= 8.0`、簽核表／先進製程章節 ID 合法性與版本一致性。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 重建通過（v2.8.0）。
  - 修改之全部 JS 模組通過 `node --check`；待 `@qa-auditor` 執行 Phase 3 完整 QA 與實機驗證。
- **已知限制**：
  - 本機變更尚未提交或推送至遠端（待統整與使用者確認）。

## v2.7.0 · 2026-12-27 · 三路專家蜂群優化：12 篇實務矽除錯案例、先進製程目標節點篩選器、162 筆搜尋與 SVG 排版精修

- **修改原因與內容**：
  1. **12 篇雙語實務矽除錯與設計審查案例（`js/chapter-scenarios.js`）**：涵蓋 6 大支柱各 2 篇（`ch02`, `ch06`, `ch07`, `ch08`, `ch10`, `ch12`, `ch14`, `ch15`, `ch16`, `ch17`, `ch21`, `ch23`），採四格結構（觀察現象 → 報表／波形線索 → 根本原因 → 修復與防再發門禁），完整掛載至章節頁、右側黏性 TOC 與 `Ctrl+K` 全域搜尋（索引擴充至 **162 筆**，新增「除錯案例 / Debug Cases」分類篩選）。
  2. **先進製程目標節點互動篩選器（`js/toolchain.js`）**：於 `#toolchain` 先進製程分頁新增 5 顆製程節點篩選膠囊（`全部先進節點 (6)` / `≤ 7nm EUV / FinFET` / `≤ 3nm GAA` / `2nm BSPDN` / `2.5D / 3D-IC`）與即時適用門禁計數徽章；點擊矩陣圖內任一項目自動重設篩選並捲動至該卡片。
  3. **SVG 排版斷詞與間距精修（`js/diagrams.js`、`js/svg-backend.js`）**：
     - 放寬 IPO 流程圖節點寬度（`stepW: 126 → 148`）並升級英文詞界換行，消除單字腰斬與過度省略。
     - 將 `ch14` STA 時序窗的 `發射緣 / 擷取緣` 標籤移至獨立頂部徽章列並下移波形軌道，消除標籤與虛線／框線擁擠。
- **實際驗證結果**：
  - 全部 16 支 JS 模組通過 `node --check`；`node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 全項通過（`uniqueSvgCount: 24`, `snippetZh/En: 24/24`, `caseZh/En: 12/12`, `caseEnHan: 0`, `signoffGateCount: 18`, `stageFigDoubleEscaped: 0`, `enHan: 0`, `hasEmoji: false`, `cdnCount: 0`）。
  - VM 驗證先進製程 5 顆節點篩選器回傳準確覆蓋數（`all: 6/6`, `7nm: 5/6`, `3nm: 5/6`, `2nm: 4/6`, `3dic: 3/6`）且 EN 模式零漢字。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v2.6.0 · 2026-12-27 · 三大矽工程領域重組排版與 4 張無塵室專屬等角視覺圖

- **修改原因與內容**：
  1. **新增 4 張原創無塵室風格矽工程視覺圖（`ic-design-knowledge-hub/assets/img/`，100% 離線本機資產、零文字雜訊、淺色無塵室色盤）**：
     - `hero-silicon-wafer.jpg`：300mm 晶圓剖面與放大 SoC 處理器晶片等角主視覺。
     - `domain-frontend-rtl.jpg`：領域一（前端架構、RTL 資料路徑、時脈樹與數位驗證波形）等角剖面視覺圖。
     - `domain-backend-signoff.jpg`：領域二（GAA 奈米片電晶體與多層銅金屬繞線堆疊）等角剖面視覺圖。
     - `domain-analog-cowos.jpg`：領域三（2.5D CoWoS 矽中介層、HBM 堆疊、微凸塊與類比探針）等角剖面視覺圖。
  2. **重新分組排版為「三大核心工程領域」（`js/home-view.js`、`css/layout-pro.css`）**：
     - **領域一 · 前端架構、RTL 與驗證（Ch 01–12）**：整合 `P1`、`P2`、`P3`（3 欄）+ 前端視覺圖 + Front-End EDA / 階段圖 / 功耗計算器直達連結。
     - **領域二 · 後端實體實現、時序與先進簽核（Ch 13–16）**：整合 `P4` + 新增「先進製程必跑六大追加簽核門禁」摘要卡（2 欄）+ 後端 GAA/BEOL 視覺圖 + Back-End / 先進製程矩陣 / STA & RC 計算器連結。
     - **領域三 · 類比、記憶體、先進封裝與量產（Ch 17–24）**：整合 `P5`、`P6`（2 欄）+ 2.5D CoWoS 視覺圖 + 封裝工具 / ADC & 良率計算器 / 雙語術語連結。
     - 新增互動式「領域篩選列」（全部三大領域 / I / II / III），點擊 Command Atlas 任一支柱節點自動展開並平滑捲動定位；500nm 黃光主題自動套用暖色濾鏡以融合畫面。
- **實際驗證結果**：
  - 全部 15 支 JS 模組通過 `node --check`；`verify-visual-qa.mjs` 全項通過。
  - 本機 HTTP 實測 4 張視覺圖皆回傳 `HTTP 200`（538 KB–672 KB）；Node VM 渲染實測確認 `imgs: 4`, `domains: 3`, `pillars: 6`, `chLinks: 24`, `enHan: 0`（零能力降規、EN 模式零漢字）。
- **已知限制**：
  - 本輪即時瀏覽器截圖連線時因本機 Chrome 遠端偵錯埠未開啟（`DevToolsActivePort ENOENT`）未擷取即時截圖，已改採 4 張生成圖直接目視審查 + HTTP/VM 實測驗證。
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v2.5.0 · 2026-12-27 · 專業工程排版重構（統一內容邊線、雙欄首屏、單行側邊欄、扁平章節面與手機抽屜修復）

- **修改原因與內容**：
  1. **根因診斷**：實機 Chromium 截圖稽核發現部分 `home-view.js` / `app.js` 產出之 class 缺少對應樣式、多層容器重複內距導致左緣錯位（`x=292` vs `x=320` vs `x=352.7`）、手機版側邊欄 `is-drawer-open` class 不一致造成 `51.2px` 遮擋，以及首屏圖文上下堆疊、階段膠囊 3 列按鈕牆、章節雙重編號（`1. 1.`）等問題。
  2. **新增統一專業版面層（`css/layout-pro.css`）**：
     - 建立單一內容左緣（`--view-max: 1200px`、`--gutter: 40px`，桌機全區對齊 `x=304px`）、統一字級尺度、移除冗餘陰影堆疊，採白底閱讀面配淡灰側邊導覽列。
     - **首頁（`#home`）**：重建 7:5 雙欄編輯式首屏（左側標題、CTA 與分隔線行內統計連結；右側晶圓／SoC 示意圖）、單列可橫向捲動十階段膠囊列、6 大支柱卡片垂直章節清單。
     - **章節頁（`#ch01`–`#ch24`）**：移除外層雙重卡片框線改為扁平文章閱讀面、將 4 顆跨視圖按鈕改為俐落分隔線文字連結列、消除 `.flow-ol` 雙重編號、擴展 `renderHandoffStrip` IPO 流程圖為雙行換行結構。
     - **工具鏈與計算器（`#toolchain` / `#calculators`）**：平衡卡片標題與標準徽章權重、擴大 Front-End SVG 底部邊距並精簡 `→ BE` 標籤。
     - **手機版（`390×844`）**：統一 `app.js` 與 CSS 抽屜 class（`is-drawer-open` / `is-sidebar-collapsed`），修復側邊欄遮擋問題，達成零溢位與零裁切。
- **實際驗證結果**：
  - 實機 Chromium 桌機（`1440×900`）與手機（`390×844`）前後對照驗收全部通過：全頁左緣統一 `x=304px`、側邊欄單行對齊（`32.2px`）、手機版側邊欄零遮擋、零 Console 錯誤、零橫向溢位。
  - 全部 15 支 JS 模組通過 `node --check`，`node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 全項通過。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v2.4.0 · 2026-12-27 · 連續 20 輪旗艦級工程優化（24/24 EDA 語法高亮、18 項 Tape-Out 簽核表、計算器 15 情境、供應商濾鏡、150 筆分類搜尋與實機 QA 精修）

- **20 輪優化總覽（Wave 1–5 / R01–R20）**：
  - **Wave 1（R01–R04）**：補齊最後 8 章 L1 業界標準語法範本（`ch01` PPA YAML、`ch02` BSIM-CMG `.model`、`ch03` IEEE 1685 IP-XACT XML、`ch04` SystemC TLM-2.0、`ch18` Metal-Only ECO TCL、`ch21` 6T SRAM SNM SPICE、`ch22` SerDes/PLL Verilog-AMS、`ch24` IEEE 1450 STIL），達成 **24/24 全章 100% 覆蓋**；並內建純 JS 零依賴語法高亮與行號（`IcEdaSnippets.highlightCode`）。
  - **Wave 2（R05–R08）**：新增 18 項業界必過 **Tape-Out 簽核準備度互動檢查表**（`js/signoff-checklist.js`，`localStorage` 持久化）；為 24 章加上跨視圖連結列（對應 EDA 工具鏈、十階段圖解、對應計算器直達 `IcCalculators.selectTab`）；為 5 款計算器新增 15 組真實製程工程預設情境（3nm/5nm/7nm/28nm 與 Reticle-Limit 800mm² 等）。
  - **Wave 3（R09–R12）**：SVG 檢視器新增鍵盤快捷鍵（`+`/`-`/`0`/方向鍵平移）；`#figures` 十階段圖解新增單欄詳圖／雙欄速覽切換與卡片錨點 ID；新增 `@media print` 乾淨工程規格列印模式與列印按鈕。
  - **Wave 4（R13–R16）**：`Ctrl+K` 全域搜尋擴充至 **150 筆索引** 並加入分類篩選膠囊（全部／章節／階段圖／EDA 語法／工具鏈／術語）；`#glossary` 新增 E1–E3 證據等級篩選與一鍵複製術語；`#toolchain` 新增 **EDA 供應商堆疊濾鏡高亮**（Synopsys / Cadence / Siemens EDA / Ansys & Keysight）與即時涵蓋率徽章；`#home` 統整單一 3 軌角色導向工程閱讀卡。
  - **Wave 5（R17–R20）**：響應式與 `:focus-visible` 無障礙強化；自動化 QA 腳本新增 24/24 語法、語法高亮、18 簽核門禁與雙重跳脫回歸檢查；實機 Chromium 1440×900 巡檢全部 7 大功能區全通過，並針對實機發現的 4 項視覺微瑕（重複角色軌道區塊、重複放大按鈕、術語表分隔線換行與搜尋欄寬度、搜尋彈窗長字換行）完成根因精修。
- **實際驗證結果**：
  - 全部 15 支 JS 模組通過 `node --check`；`node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 全項通過（`uniqueSvgCount: 24`, `snippetZhCount: 24`, `snippetEnCount: 24`, `highlightCodeReady: true`, `signoffGateCount: 18`, `stageFigDoubleEscaped: 0`, `enHan: 0`, `quizCollapsed: true`, `hasEmoji: false`, `cdnCount: 0`）。
  - 實機 Chromium 瀏覽器驗證通過（零 Console 錯誤、零水平溢位），並於修正 4 項視覺微瑕後重驗自動化門禁全綠。
- **發布狀態**：依使用者明確授權（「連續做20倫優化 再一次推上」），一次推送 `v2.3.0` + `v2.4.0` 至 `origin/main` 並驗證 GitHub Pages 線上實測 `HTTP 200`。

## v2.3.0 · 2026-12-27 · 全站 SVG 縮放平移檢視器、16 章 EDA 語法範本、142 筆全域檢索與 SVG 排版精修

- **修改原因與內容**：
  1. **全站互動式 SVG 圖解檢視器（`js/svg-inspector.js`）**：為全站所有工程圖表容器（`#home` Command Atlas、`#figures` 10 階段範例圖、`#ch01`–`#ch24` 24 章架構圖、`#toolchain` 3 張工具鏈流程圖、`#calculators` 5 款即時曲線圖）加上無遮擋頂部「放大檢視 / Inspect」按鈕，開啟原生 `<dialog>` 全螢幕檢視器，支援滾輪縮放（50%–300%）、滑鼠拖曳平移、重設與 `.svg` 檔案匯出。
  2. **擴充 L1 業界標準 EDA 語法範本至 16 章（`js/eda-snippets.js`）**：新增 `ch05`（AMBA AXI4-Lite SV Interface）、`ch11`（RTL-to-Gate Formal LEC TCL）、`ch15`（P&R Floorplan/CTS/Route TCL）、`ch17`（Dynamic IR Drop & EM Signoff TCL）、`ch19`（Liberty `.lib` NLDM 查表）與 `ch23`（2.5D/3D-IC CoWoS & IEEE 1838 測試與熱約束）。
  3. **升級全域 `Ctrl+K` 指令搜尋至 142 筆索引（`js/search-palette.js`）**：除既有 24 章、20 項工具鏈與 72 術語外，納入 10 張階段範例圖（`FIG 01`–`10`）與 16 份 EDA 語法範本（`CODE`），點選後直接跳轉並平滑捲動至對應語法區或階段圖卡。
  4. **實機瀏覽器 QA 發現之 SVG 排版與跳脫字元精修**：
     - 修復 `stage-figures-be.js` Stage 06 STA `80 ps / -45` 間距與 `svg-backend.js` `ch14` `T_su`/`T_hd` 白底標籤。
     - 調整 `toolchain.js` Front-End 管線卡片寬度與工具精簡名稱，消除底部省略號截斷。
     - 修復 `stage-figures-fe.js` 中 3 處 `t(isEn, ...)` 雙重跳脫 `&amp;` 字元問題（Surface Scan 全數清零），並將「放大檢視」按鈕改為圖表上方右對齊靜態列以避免遮擋圖內標題。
- **實際驗證結果**：
  - 全部 14 支 JS 模組通過 `node --check`；`node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 全項通過（`uniqueSvgCount: 24`, `stageFigZh/En: 10/10`, `snippetZh/En: 16/16`, `inspectorReady: true`, `enHan: 0`, `quizCollapsed: true`, `hasEmoji: false`, `cdnCount: 0`）。
  - 實機 Chromium 瀏覽器（1440×900）驗證 `#ch15`、`#toolchain`、`#figures`、`Ctrl+K` 142 筆搜尋跳轉至 `#ch05`、SVG 縮放檢視器（100% → 125%）與 EN 切換皆通過且零 Console 錯誤、零水平溢位；針對瀏覽器回報之按鈕重疊與 `&amp;` 問題已採根因修復並完成 Surface Scan。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v2.2.0 · 2026-12-27 · 達成 24/24 全章獨立 SVG、10 章業界語法範例與實機瀏覽器 QA 缺陷修復

- **修改原因與內容**：
  1. **24/24 全章 100% 獨立工程 SVG**：補齊最後 3 章專屬圖解（`ch04` HW/SW Co-Design & RISC-V、`ch06` 5 級 RTL Pipeline 與 Forwarding/Hazard Stall、`ch10` UVM Agent/Scoreboard 與 Coverage 閉環），達成全站 24/24 獨立專屬雙語 SVG。
  2. **10 章實務業界語法與檔案範例**（`js/eda-snippets.js`）：為 `ch06`（SystemVerilog）、`ch07`（CDC/Gray）、`ch08`（UPF）、`ch09`（SVA）、`ch10`（UVM）、`ch12`（DFT/ATPG）、`ch13`（SDC）、`ch14`（PrimeTime `report_timing`）、`ch16`（DRC/LVS）與 `ch20`（SPICE）新增可一鍵複製之標準語法範例卡，並同步收錄至右側黏性「本章目錄」。
  3. **實機瀏覽器視覺與互動 QA 修復**（1440×900 實測 6 大路由與控制項）：
     - 修復 `Ctrl+K` 全域搜尋視窗結果項標題與副標橫向串接與水平捲軸問題（改為垂直堆疊與自動換行）。
     - 移除 `#home` 十階段圖解區重複標題與按鈕。
     - 修正 Command Atlas 主流程圖底部回饋虛線壓字與右緣重疊問題（改走右側外緣並加白底標籤框）。
     - 統一全站版本標示（導覽列 `v2.2`、首頁與頁尾 `v2.2.0`）。
- **實際驗證結果**：
  - 實機瀏覽器驗證全 6 路由（`#home`、`#figures`、`#ch14`、`#toolchain`、`#calculators`、`#glossary`）、EN 切換、500nm 黃光切換、`Ctrl+K` 搜尋皆通過且零 Console 錯誤、零橫向溢位。
  - `node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 通過（`uniqueSvgCount: 24`, `stageFigZh: 10`, `stageFigEn: 10`, `snippetZhCount: 10`, `snippetEnCount: 10`, EN 零漢字）；全部 13 個 JS 模組通過 `node --check`。
- **已知限制**：
  - 本機提交完成（含 `v2.1.0` 與 `v2.2.0` 共 2 個待推送提交），尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v2.1.0 · 2026-12-27 · 新增十階段具體範例圖解（Stage 01–10 Visual Worked Examples）

- **修改原因與內容**：
  1. 啟動 3 路平行視覺繪圖蜂群，將 IC 設計十個核心階段（`01 Spec/SoC`、`02 RTL 程式碼→電路`、`03 UVM 波形與 SVA 抓蟲`、`04 DFT 掃描鏈與故障偵測`、`05 邏輯合成 RTL→Standard Cells`、`06 STA 違規與修復前後對比`、`07 P&R 四步驟演進`、`08 Calibre DRC/LVS/IR Drop 實例`、`09 類比差動對→Common-Centroid 佈局`、`10 CoWoS 2.5D + Wafer Map & Shmoo`）全部製成高可讀、具體易懂的雙語工程範例 SVG 圖（`js/stage-figures-fe.js`、`js/stage-figures-be.js`）。
  2. 新增互動切換與總覽檢視器 `js/stage-figures-view.js`，同步內嵌於 `#home` 全景首頁並開設獨立 `#figures`（「階段範例圖」）專頁，每張圖皆附 `輸入 → 轉換動作 → 產出` 邏輯帶、業界標準 EDA 工具徽章與直達對應章節按鈕。
- **實際驗證結果**：
  - 全部 12 個 JS 模組通過 `node --check`；VM 測試驗證 10/10 階段範例圖在 ZH 與 EN 模式下皆輸出有效 `<svg>` 且 EN 模式零中文字符、零 Emoji、零外部 CDN。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v2.0.0 · 2026-12-27 · 網站蜂群架構躍升：多視圖 App-Shell 專業工程知識平台

- **修改原因與內容**：
  1. 參照 `Semiconductor Knowledge Hub` 專業知識網站基準，將單頁捲動式 Prototype 全面升級為 **多視圖 Hash-Routed App-Shell 專業工程知識平台**（`#home`、`#ch01`–`#ch24`、`#toolchain`、`#calculators`、`#glossary`）。
  2. **設計系統與雙淺色主題**（`css/design-system.css`、`css/views.css`）：建立無塵室亮色（Cleanroom Precision Light）與 500nm 黃光微影濾光（Litho Amber Light，100% 符合 Rule 0003 淺色原則）切換、頂部閱讀進度條、可收合 6 大支柱 24 章側邊目錄欄與列印樣式。
  3. **獨立全寬章節頁與黏性「本章目錄」**（`js/app.js`）：每章擁有獨立網址（`#ch01`–`#ch24`）、麵包屑導覽、右側黏性 TOC、全寬專屬工程 SVG（支援放大）、視覺化 IPO 管線帶、公式範例、PPA 視覺條、3 欄水平因果地雷卡，並支援 `[` / `]` 鍵盤前後翻章。
  4. **全域即時搜尋指令面板**（`js/search-palette.js`）：支援 `Ctrl+K` / `/` 跨 24 章（中英）、20 項 EDA 工具鏈與 72 筆術語即時檢索與鍵盤直達跳轉。
  5. **旗艦全景首頁**（`js/home-view.js`）：編輯式矽工程主視覺、Command Atlas 閉環總圖與 6 大支柱 24 章視覺目錄網格。
- **實際驗證結果**：
  - 全部 9 個 JS 模組通過 `node --check`；`scripts/verify-visual-qa.mjs` 通過 24/24 章雙語 SVG、EN 零漢字、Quiz 預設收合、零 Emoji、零外部 CDN。
  - 零降規對帳（Rule 0009）：既有 24 章、21 套獨立 SVG、20 項 EDA 工具鏈、5 款即時圖表計算器、72 詞條、12 題預設收合自檢、ZH/EN 雙語切換與離線自包含 100% 保留。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v1.4.0 · 2026-12-27 · 四階段全景圖表優先重構（首屏全景、工具鏈視覺圖、5 大即時計算器圖表、章節 IPO/PPA 視覺化）

- **修改原因與內容**：
  1. **Stage 1（首屏全景化 + Command Atlas 主流程圖）**：將 Hero 壓縮為單列 Command Strip（標題＋4 顆 KPI 膠囊），使全景總圖直接進入首屏；升級 `js/diagrams.js` 主流程圖補齊段間交接徽章（`Arch Spec` / `RTL+UPF` / `Verified RTL+SDC+DFT` / `Netlist` / `GDSII`）、`P5 類比` 匯入 `P4 P&R` 連接、Tape-Out Signoff 菱形關卡、3 條工程回饋閉環（RTL/SDC ECO、Metal/Cell ECO、Bring-Up 良率回饋）及先進製程垂直注入刻度；調整頁面動線為 `全景總圖 → 24 章圖譜 → EDA 工具鏈 → 圖表計算器 → 底部參考抽屜`。
  2. **Stage 2（工具鏈 3 大視覺圖 + 5 款計算器即時 SVG 圖表）**：`js/toolchain.js` 依頁籤置頂加入 Front-End 7 站管線圖、Back-End 匯聚簽核與 3D-IC 流圖、以及「`28nm+ → 16–7nm → 5–3nm EUV → 2nm GAA/BSPDN/3D-IC`」6 門禁演進階梯矩陣圖（點擊節點捲動至對應卡片）；`js/calculators.js` 為全部 5 款計算器加入隨輸入即時重繪的 SVG 圖表（STA 時序裕度條、CMOS 佔比條與 $V_{DD}^2$ 曲線、RC $L^2$ 與 Repeater 曲線、ADC ENOB 量尺、Poisson 良率曲線與 Chiplet/SoC 面積標記）。
  3. **Stage 3（24 章「圖先文後」與因果視覺化）**：左側目錄縮窄至 236px、章節標頭精簡為單列＋上下章箭頭、圖解支援點擊放大；預設頁籤改為「專屬 SVG → 視覺化 IPO 交接管線帶 → 步驟與精簡背景」；`原理與公式` 公式置頂、`PPA 與地雷` 新增 PPA 視覺方向條與 3 欄水平因果鏈（現象 → 根因 → 預防）；拆分並補齊 `ch11`（Formal/LEC）、`ch18`（Bandgap/LDO/PLL）、`ch22`（ATE CP/FT Binning）與 `ch24`（AI-EDA/職涯圖譜）之獨立雙語工程 SVG。
  4. **Stage 4（擴充 QA 與零降規對帳）**：擴充 `scripts/verify-visual-qa.mjs` 全面驗證 24 章獨立雙語 SVG、IPO 帶、PPA 條、主流程圖、工具鏈圖、5 款計算器圖、Quiz 預設收合與零個資／零 Emoji 合規。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/verify-visual-qa.mjs` 全數通過；全部 7 個 JS 模組通過 `node --check`。
  - 零降規對帳（Rule 0009）：24 章、72 詞條、20 工具鏈項目、5 計算器、12 題預設收合自檢、全站 ZH/EN 即時切換與離線自包含 100% 保留。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v1.3.0 · 2026-12-26 · 五輪蜂群視覺與流程重構（圖示優先、減字分頁、Quiz 預設收合）

- **修改原因與內容**：
  1. **Round 1（多軌全景流程圖）**：重構 `js/diagrams.js` 主流程圖為三軌矽實現架構圖（上軌 Front-End、中軌 Back-End 與封測、下軌類比平行軸與先進製程強制門禁），點選即可直接切換章節或 EDA 工具鏈頁籤。
  2. **Round 2（24 章專屬工程 SVG 圖庫）**：由 2 位平行 SVG 繪圖專家建立 `js/svg-frontend.js`（Ch 01–12）與 `js/svg-backend.js`（Ch 13–24），共 16 套專屬工程架構／波形／剖面／電路／Shmoo 圖解，全部支援繁中／英文雙語標籤。
  3. **Round 3（圖示優先分頁規格書）**：重構章節閱讀器（`js/app.js`），將專屬工程 SVG 圖置頂呈現，並將原 7 節垂直長文收斂為 4 個規格書頁籤（`流程與交接` / `原理與公式` / `PPA 與地雷` / `權威來源`），大幅降低文字密度且完整保留所有技術內容。
  4. **Round 4（工具鏈精簡化與 Quiz 收合）**：精簡 `js/toolchain.js` 卡片為「業界標準 + 四廠牌速查」，詳述與來源改為按需展開；將非核心教育性質之 Quiz 完整收合於預設關閉的 `<details id="quiz-drawer">` 抽屜中，術語表亦預設精簡呈現 12 筆並支援一鍵展開全部 72 筆。
  5. **Round 5（自動化 QA 驗證）**：驗證全部 24 章雙語 SVG 渲染（英文零漢字）、全部 7 個 JS 模組語法、Quiz 預設收合與零個資／零 Emoji 合規。
- **實際驗證結果**：
  - 全部 7 個 JS 模組通過 `node --check`；24/24 章在 ZH 與 EN 模式下皆輸出有效專屬 `<svg>`（EN 零漢字）。
  - `index.html` 確認 `<details id="quiz-drawer">` 預設收合（無 `open` 屬性），零 Emoji、零個人姓名、零外部 CDN。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者確認後推送）。

## v1.2.0 · 2026-12-26 · 新增深度研究 EDA 工具鏈（Front-End / Back-End / 先進製程追加簽核）

- **修改原因與內容**：
  1. 執行 3 路平行 Deep Research 研究蜂群（共 74 筆一手官方與產業來源，零中系 EDA 工具），系統性盤點 Synopsys（含 2025 年併購 Ansys）、Cadence、Siemens EDA、Keysight 與開源 EDA（Verilator / Yosys / OpenROAD / KLayout / Magic）之工具選項與業界事實標準。
  2. 新增雙語（繁中／英文）互動專區 **`#toolchain`**（`js/toolchain.js`），切分為三大檢視頁籤：
     - **Front-End 前端工具鏈（7 階段）**：ESL/VP、Lint/CDC/RDC/UPF、Simulation/Debug（Verdi）、Formal/LEC（Jasper / Conformal / Formality）、Emulation/FPGA（Palladium / ZeBu / Veloce）、DFT（Tessent）與 Logic Synthesis。
     - **Back-End 後端與簽核工具鏈（7 階段）**：P&R（Fusion Compiler / Innovus）、STA/SI（PrimeTime）、PEX（StarRC / Calibre xACT）、Physical Verification（Calibre nmDRC/nmLVS/PERC 壓倒性標準）、Power Integrity/IR/EM（RedHawk-SC / Totem / Voltus）、Analog/Custom（Virtuoso / Spectre X / PrimeSim HSPICE）與 Package/3D-IC。
     - **先進製程追加工具與簽核門禁（6 大類別）**：對照成熟製程（28nm+）與先進製程（≤ 7nm FinFET → 2nm GAA / BSPDN 與 2.5D/3D-IC），涵蓋 Multi-Patterning/EUV/LFD/SmartFill、POCV/LVF 與 BTI/HCI/SHE、IR-Aware STA 與 BSPDN、全晶片 ESD/Latch-up（Calibre PERC）、多電壓域 UPF Formal（VC LP / CLP）及 3D-IC 熱力翹曲／3D LVS／SLM。
  3. 升級 `scripts/build-hub-data.mjs`（`schemaVersion: 3`），自動合併 3 份工具鏈 JSON 並驗證英文欄位零中文字符。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 通過（24 ZH+EN 章、72 詞條、7 FE / 7 BE / 6 Adv 工具鏈）。
  - 全部 5 個 JS 模組通過 `node --check`；自動化合規掃描零 Emoji、零個人姓名、零中系工具、零外部 CDN。
- **已知限制**：
  - 本機提交完成，尚未推送至遠端或重新部署 GitHub Pages（待使用者授權後推送）。

## v1.1.0 · 2026-12-26 · 全站繁中／英文雙語切換與互動體驗升級

- **修改原因與內容**：
  1. 啟動 5 路平行 Research Swarm 雙語專家子代理，完成全部 **24 章完整英文工程內文**（`02-domain-notes-en/chapters-p*-en.json`）與 **72 筆英文術語定義**（`03-knowledge-architecture/glossary-en.json`），零中文混雜、完整保留所有公式與數值範例。
  2. 於 [index.html](ic-design-knowledge-hub/index.html) 頂部導覽列新增 **繁中 / EN 即時切換器**（`localStorage` 記憶偏好），同步雙語化全站介面、流程圖、24 章 7 層內容、5 款互動計算器、三軌學習路徑、隨堂快測與 72 筆術語表。
  3. 優化工程視覺與閱讀體驗：於 `js/diagrams.js` 依章節類型提供專屬工程 SVG 圖解（Timing 波形、Architecture 匯流排、Cross-Section 堆疊、Circuit 模組、Flow 管線）；新增章節閱讀進度追蹤（`localStorage`）、上下章快速導覽、`/` 鍵盤搜尋快捷鍵，並將隨堂快測擴充為每支柱 2 題共 **12 題雙語實務檢核**（含重置按鈕）。
  4. 升級 `scripts/build-hub-data.mjs` 合併 24 章中英內容與 72 筆中英術語（`schemaVersion: 2`），強制驗證 24/24 EN 章節與 72/72 EN 術語零缺漏且零中文字符。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 通過（24 ZH+EN 章、72 ZH+EN 詞條、0 中文字符混入英文資料）。
  - 全 JS 模組通過 `node --check`；自動化合規掃描 0 Emoji、0 個人姓名、0 外部 CDN。
  - GitHub Actions `verify` + `deploy` 與線上網址實測通過。
- **已知限制**：
  - 尚未執行跨瀏覽器多尺寸視覺截圖回歸。

## v1.0.0 · 2026-12-26 · 首版建立 Research Swarm 與 IC Design Knowledge Hub

- **修改原因與內容**：
  1. 參照既有網頁蜂群與專業簡報蜂群，建立彈性擴編之 **Research Swarm**（`research-swarm/`），採「6 位核心角色 + 動態 N 位垂直領域專家」架構、6 階段管線（S0–S5）、E1–E4 證據分級、L1–L4 資安紅線、離線互動控制台與 PowerShell 輔助腳本。
  2. 以 10 Subagents 編制（6 Core + 4 IC Design 垂直專家）完成首發專案 **IC Design Knowledge Hub**（`ic-design-knowledge-hub/`）：6 大支柱 24 章 7 層結構解析、30 筆 E1–E3 權威來源、72 筆中英術語表、端到端互動流程圖、5 款工程計算器、三軌學習路徑與 6 題隨堂快測。
  3. 納入獨立稽核員 3 項微調（`ch16.titleEn` 統一為 `Tape-Out`、`calculators.js` JSDoc 修正與除零防呆），並新增 `.github/workflows/deploy.yml` 支援 GitHub Pages 自動驗證與部署。
- **實際驗證結果**：
  - `node ic-design-knowledge-hub/scripts/build-hub-data.mjs` 通過（24 章、72 詞條、0 缺漏）。
  - 所有 JS 模組（`research-swarm/js/*.js` 與 `ic-design-knowledge-hub/js/*.js`）通過 `node --check`。
  - `research-swarm-helper.ps1` 之 `SyncFallback`、`Status`、`Init`、`Validate` 全數通過。
  - 自動化合規掃描：0 Emoji、0 個人姓名、0 外部 CDN、0 中系依賴。
  - 獨立唯讀子代理 `fact-qa-auditor`（Same-Vendor Isolated Review）抽查 7 章 14 條方程式並以 Python 重算、驗證全部 5 款計算器，判定 **PASS（0 P0 缺陷）**。
- **已知限制**：
  - 尚未以瀏覽器執行多尺寸實機視覺截圖測試。
  - Ch 20 記憶體與製程參數嚴守 L1 公開教科書層級，不包含 Foundry NDA 實測數據。
- **發布狀態**：首版提交與 GitHub Pages 發布（完整 Commit SHA 與線上部署網址見該次發布回報）。
