# 專業主題研究蜂群視覺設計系統規範（Research Swarm Design System）

本文件定義「專業主題研究蜂群控制台（Research Swarm Console）」與其衍生知識中心（如 **IC Design Knowledge Hub**）的淺色編輯工程美學規範，嚴格遵循高可讀性、克制層級、零深色大區塊（Rule 0003 淺色原則）、零 Emoji、零個人署名與 100% 離線自包含原則。

---

## 1. 核心視覺原則（Editorial Silicon-Light Identity）

1. **純淨淺色閱讀基座（Cleanroom Editorial Light）**：全站預設採用高明度淺色畫布（`#F6F8FA`）搭配純白卡片表層（`#FFFFFF`），確保長篇技術規格、流程圖、矩陣表與程式碼區塊在長時間閱讀與會議投影下皆清晰不刺眼。
2. **資訊層級取代裝飾（Hierarchy Over Decoration）**：以字級、字重、細框線（`1px`）與克制色碼區分研究階段、證據等級（`E1–E4`）與資安分級（`L1–L4`）；禁用霓虹發光、重陰影與無意義漸層。
3. **數值與識別碼紀律**：所有章節編號、權重分數、專家人數與頁數均套用 `font-variant-numeric: tabular-nums`；角色代碼、藍圖 ID、證據等級（`E1–E4`）、資安分級（`L1–L4`）與 CLI 指令一律使用等寬字體（`--font-mono`）。
4. **無障礙與響應式保護**：
   - 正文與次要文字對比度符合 **WCAG 2.1 AA（`>= 4.5:1`）**，標題與主數值達 **AAA（`>= 7.0:1`）**。
   - 所有互動元件支援 `:focus-visible` 外框與鍵盤操作，並尊重 `prefers-reduced-motion`。
   - 表格與矩陣容器在 390px 手機斷點下具橫向保護捲動，嚴禁全頁水平溢出。

---

## 2. 色彩系統（Editorial Light Color Tokens）

| 角色 | CSS Token | HEX / 值 | 用途說明 |
| :--- | :--- | :--- | :--- |
| 主畫布底色 | `--bg-canvas` | `#F6F8FA` | 全頁背景（微冷調工程紙白） |
| 卡片表層 | `--bg-surface` | `#FFFFFF` | 模組卡片、步進器、藍圖區、派工產生器 |
| 次要底層 | `--bg-surface-subtle` | `#EEF2F6` | 表頭、提示詞預覽區、標籤底色 |
| 互動懸停 | `--bg-surface-hover` | `#E3E9F0` | 按鈕與分頁 hover 狀態 |
| 主文字 | `--text-primary` | `#0F172A` | 主標題、指標數值、表頭文字 |
| 次文字 | `--text-secondary` | `#334155` | 內文、條列說明、階段準則 |
| 弱化文字 | `--text-muted` | `#526071` | 標籤、次要中繼資料、頁尾註記 |
| 主強調色 | `--accent-primary` | `#0F4C81` | 精密矽藍（選中狀態、主按鈕、雷達序列 A） |
| 次強調色 | `--accent-secondary` | `#9A4A1C` | 精密銅橘（領域專家標記、雷達序列 B） |
| 第三輔色 | `--accent-tertiary` | `#166534` | 驗證通過、E1 權威證據語意色 |
| 細分隔線 | `--border-subtle` | `#D8E0EA` | `1px` 結構框線與表格內線 |
| 強調邊框 | `--border-strong` | `#AEBBCB` | 輸入框、表頭底線與主要容器外框 |

---

## 3. 語意徽章規範（Semantic Badges）

| 類型 | CSS Class | 配色（前景 / 背景 / 邊框） | 語意用途 |
| :--- | :--- | :--- | :--- |
| **Core 角色** | `.badge-core` | `#0F4C81` / `#E8F1F8` / `#A8C7E2` | 6 位核心蜂群治理與整合角色 |
| **Specialist 專家** | `.badge-specialist` | `#9A4A1C` / `#FDF1E8` / `#E4B896` | 動態擴展之垂直領域研究專家 |
| **E1 / Verified** | `.badge-pass` | `#165B3E` / `#E6F4EC` / `#9ED0B6` | E1 一手權威來源、L1 公開、驗證通過 |
| **L2 / Caution** | `.badge-warn` | `#874E0C` / `#FAF0E1` / `#DFBA84` | L2 去識別化、條件式放行、待補證據 |
| **L3–L4 / Redline** | `.badge-hold` | `#992323` / `#FBEAEA` / `#E0A4A4` | L3/L4 機密 IP 強制離線紅線 |

---

## 4. 嚴格禁用項目（Anti-Patterns）

- 禁止使用任何 Emoji 或花俏圖示字型，一律使用清晰文字、數字編號與極簡單色內聯 SVG。
- 禁止載入外部字型 CDN 或任何中系軟體、腳本與服務；字型採用系統無襯線與等寬字型堆疊（`Inter`, `Segoe UI`, `Noto Sans TC`, `Microsoft JhengHei`, `Consolas`）。
- 禁止在頁面、元資料或程式碼註解中置入個人姓名、信箱或個人品牌署名。
