# 專業主題研究方法論與證據治理標準（Research Methodology & Evidence Governance）

本文件為「專業主題研究蜂群（Research Swarm）」的權威方法論，規範所有研究員（含核心角色與動態領域專家）在來源分級、三角驗證、衝突裁決、未知項揭露與知識中心（Knowledge Hub）內容深度上的一致標準。

---

## 一、四級證據分級標準（Evidence Tiers E1–E4）

所有納入研究報告或知識庫的技術事實、物理公式、製程參數與市場數據，皆須標註其證據等級：

| 等級 | 定義 | 典型權威來源範例（以 IC 設計與半導體為例） | 使用規範 |
| :---: | :--- | :--- | :--- |
| **E1** | **一手權威標準與原始文獻** | IEEE 正式標準（IEEE 1800 SystemVerilog / 1801 UPF）、JEDEC / UCIe / PCIe / AMBA 公開規格、ISSCC / JSSC / DAC / ICCAD 經同儕審查論文、官方 PDK/EDA 公開手冊 | 作為基準事實與數值引用首選；須附標準編號或發表年份。 |
| **E2** | **經典教科書與權威專著** | Weste & Harris (*CMOS VLSI Design*)、Razavi (*Design of Analog CMOS Integrated Circuits*)、Rabaey (*Digital Integrated Circuits*)、Bhasker (*Static Timing Analysis*) | 適用於原理推導、架構分類、教學範例與設計權衡闡釋。 |
| **E3** | **一線工程實務與技術白皮書** | Foundry / EDA 廠商公開技術部落格、Hot Chips 簡報、開源晶片專案實作文件（OpenTitan / OpenROAD / Chipyard / SkyWater PDK） | 適用於實務流程、工具鏈銜接與常見除錯經驗；引述關鍵數值時應加註情境前提。 |
| **E4** | **次級綜述與推論假設** | 媒體報導、論壇經驗談、未經實測之類比推估 | **不可單獨作為核心工程結論依據**；若必須引用，須明確標示為「待驗證假設」或「產業估計」。 |

---

## 二、三角驗證與衝突裁決規則（Triangulation & Conflict Resolution）

1. **關鍵數值雙源核對**：凡涉及關鍵技術指標（例如先進節點 SRAM Bitcell 面積、典型時脈頻率、介面頻寬、功耗密度、驗證人力佔比），必須至少具備 2 份獨立 E1/E2 來源交叉印證，或清楚標示「單一來源 + 年份 + 製程前提」。
2. **公式量綱與邊界檢查**：所有推導公式（如 $P_{dyn} = \alpha C V_{DD}^2 f$、Setup/Hold Slack、Elmore Delay、$\text{ENOB} = (\text{SINAD} - 1.76) / 6.02$）須由 `fact-qa-auditor` 核對符號定義、物理單位與典型數量級範例。
3. **來源衝突不硬圓**：若不同權威來源對同一概念存在定義差異（例如業界對「Signoff」涵蓋項目或 Front-end / Back-end 邊界的組織分工差異），不得擅自抹平，應於文中並列說明「常見分類口徑與差異原因」。
4. **未知項與版本邊界誠實揭露（Unknowns Ledger）**：
   - 每個研究專案皆維護一份 `unknowns-ledger.md`。
   - 凡屬 Foundry 機密（如 TSMC N2 未公開實際參數）、缺乏公開基準或隨專案差異極大的數值，一律標示「依製程／Foundry NDA 而異，公開文獻僅提供趨勢範圍」，嚴禁虛構精確數字。

---

## 三、深度知識條目標準結構（Knowledge Hub Chapter Contract）

為確保 **IC Design Knowledge Hub** 與後續專業主題知識中心達到「一線工程師可查閱、跨領域學習者能建立全景直覺」的深度，每一章節預設須涵蓋以下七個結構化層次：

| 層次 | 區塊名稱 | 內容要求 |
| :---: | :--- | :--- |
| **1** | **定位與上下游介面（Context & Handoff）** | 說明本階段在完整工程鏈中的位置、上游輸入檔案（Inputs，例如 RTL / SDC / `.lib`）與下游交付物（Outputs，例如 Gate-Level Netlist / DEF / GDSII）。 |
| **2** | **核心物理與架構原理（Core Principles）** | 以因果鏈逐步解釋「為什麼需要這個步驟」與底層機制，搭配關鍵方程式與直覺類比。 |
| **3** | **標準流程與關鍵演算法（Flow & Methodology）** | 拆解實際工程執行步驟、核心工具扮演的角色與關鍵約束條件（Constraints）。 |
| **4** | **工程權衡矩陣（PPA & Engineering Trade-offs）** | 量化或結構化呈現效能（Performance）、功耗（Power）、面積（Area）、良率（Yield）與開發時程（TAT）之間的拉扯。 |
| **5** | **實務地雷與除錯模式（Pitfalls & Debug Patterns）** | 列出真實 Tape-out 或驗證現場最常踩的坑（如 Metastability、False Path 誤設、IR Drop 導致 Hold Violation、Antenna Effect）與預防對策。 |
| **6** | **互動示意圖與計算模型規格（Visual & Calculator Spec）** | 定義本章最適合搭配的工程圖解（Block Diagram / Timing Waveform / Cross-Section）與可操作計算器參數。 |
| **7** | **權威延伸閱讀與術語索引（References & Glossary）** | 列出 E1/E2 權威來源與本章引入的核心中英術語對照。 |

---

## 四、動態子代理擴編與收斂協議（Scalable Subagent Protocol）

Research Swarm 明確**不限於 5 個 subagent**，依主題跨度決定編制規模：

| 任務規模 | 建議總編制 | Core 角色 | Domain Specialists | 適用場景 |
| :--- | :---: | :---: | :---: | :--- |
| **聚焦專題研究** | 6–7 位 | 5–6 位 | 1–2 位 | 單一標準審查、特定演算法或單一模組深度剖析 |
| **大型專業知識中心** | **9–11 位** | **6 位** | **3–5 位** | **IC Design Knowledge Hub**、完整領域百科與互動學習平台 |
| **跨學科旗艦全景研究** | 12+ 位 | 6 位 | 6+ 位 | 跨硬體、軟體、法規、專利與商業供應鏈的複合型大型研究 |

### 避免多代理混亂的三條收斂鐵律
1. **單一寫入責任區（Single-Writer Partition）**：每位 `domain-specialist-*` 只寫入自己的 `02-domain-notes/<specialist-id>/` 子目錄，嚴禁互相覆寫他人草稿。
2. **統一術語表（Shared Glossary Authority）**：跨領域共享術語（如 PPA、Corner、Signoff、PDK）由 `knowledge-architect` 統一維護單一權威定義，各專家引用同一口徑。
3. **先完成再集中稽核（KISS 檢查成本上限）**：專家先完成分配章節的完整草稿，整合後由 `fact-qa-auditor` 執行一輪完整獨立稽核 → 作者修正必改項 → 一次再確認即放行，不逐段反覆停頓審批。
