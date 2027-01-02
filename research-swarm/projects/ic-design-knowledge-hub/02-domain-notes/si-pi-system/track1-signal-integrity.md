# Track 1：訊號完整性（SI）——從電晶體到另一顆晶片

- 安全分級：L1 公開知識。查閱日期：2027-01-02。
- 與既有章節的分工：ch14、ch16 已講晶片內串音與簽核；ch19 已講 PAM4 眼高為 NRZ 的 1/3（約 9.5 dB）與等化器；ch21 已講 UCIe、HBM4 的版本與頻寬。本檔只補「跨晶片、封裝、電路板的預算、疊加與交接」。
- 標示方式：「原件」指已打開該文件本身並讀到數字；「二手」指讀到的是別人轉述標準的內容；「推導」指由前面已引用的數字計算，算式附在旁邊。

## 一、摘要（可直接改寫成網站文字）

1. **一條長距離高速鏈路，可以容許訊號振幅在奈奎斯特頻率只剩約百分之一。** 224G 等級的長距離電氣鏈路以「晶片到晶片最多 40 dB」為總預算（F1、F2）。40 dB 換算成振幅是 10^(-40/20) = 0.01。這筆預算由兩端封裝、兩端電路板、導通孔與錫球、連接器、纜線共用，任何一方多花，其他方就要少花。
2. **封裝不是配角。** 在一份總和恰好 40 dB 的公開分配裡，兩端封裝走線用掉 7.4 dB，垂直轉換（封裝垂直結構、錫球、電路板導通孔）再用掉 6.0 dB，合計約三分之一（F3）。
3. **損耗合格不等於鏈路合格。** IEEE 802.3ck 的草案摘要把 28 dB 損耗標為「建議值」，另外列出通道操作餘裕（Channel Operating Margin, COM）至少 3 dB 與反射指標（F6）。公開案例中，兩條損耗約 28 dB 的通道，COM 一條為 5.9 與 3.5 dB，另一條只有 1.9 與 1.1 dB（F7）。
4. **電路板自己合格，換一顆封裝就可能失敗。** 在 27 條模擬通道裡，有 19 條的板級損耗不超過 28 dB。搭配 12 mm 封裝走線時 19 條全部達到 3 dB COM；只把封裝走線換成 30 mm，就剩 3 條（F8）。這是「每一段都要有人負責，整條也要有人負責」最直接的公開證據。
5. **距離縮短後，問題變了，沒有消失。** UCIe 的先進封裝通道只有 2 mm，HBM 中介層走線約 5 到 7 mm，損耗只有幾 dB，但走線極密、單端傳輸，主要敵人變成串音與電源雜訊（F14 到 F18）。

## 二、事實表

### A. 端到端損耗預算與分配

| 編號 | 主張 | 數字與條件 | 等級 | 來源（年份） | 閱讀方式 |
|---|---|---|---|---|---|
| F1 | IEEE P802.3dj 每通道 200 Gb/s 的背板與銅纜目標 | 晶粒到晶粒插入損耗 ≤ 40 dB，於 53.125 GHz | E1 | IEEE P802.3dj Key Motions（2024-03）https://www.ieee802.org/3/dj/projdoc/KeyMotions_3dj_240314.pdf | 原件（工作小組決議，不是最終標準條文） |
| F2 | OIF CEI-224G 各距離等級，凸塊到凸塊、於奈奎斯特頻率 | XSR 約 15 dB（50 mm）；VSR 32 dB（220 mm、1 個連接器）；MR 35 dB（500 mm、1 個連接器）；LR 40 dB（1000 mm、2 個連接器） | E3 | OCP 2024 簡報〈Paths to 448 Gbps〉中的 CEI-224G 整理表（2024-10）https://146a55aca6f00848c565-a7635525d40ac1c70300198708936b4e.ssl.cf1.rackcdn.com/images/35ae8b4c1eb19b4db54821db539921539acc14ef.pdf | 二手（OIF 董事會成員整理，當時規格未定案） |
| F2b | OIF 展示的 LR 鏈路 | 於 56 GHz，通道超過 25 dB、晶粒到晶粒 40 dB；兩者差額來自通道以外的部分 | E3 | OIF CEI Interoperability Demo, OFC 2026 https://www.oiforum.com/wp-content/uploads/CEI-Rolling-Deck.pdf | 原件（展示簡報） |
| F3 | 224G 長距離鏈路的一種完整分配，於 53 GHz，總和 40 dB | 封裝走線 3.7 dB ×2（各 30 mm）；電路板走線 5.8 dB ×2（各 5 吋）；封裝垂直＋錫球＋電路板導通孔共 6.0 dB；1 m 纜線＋2 個連接器 15 dB | E3 | 〈224Gbps-PAM4 End-to-End Channel Solutions for High-Density Networking System〉DesignCon 2022，圖 1 與表 I https://www.signalintegrityjournal.com/ext/resources/2022/06/08/224G_PAM4_End-to-End_Channel_Solutions_Jiang.pdf | 原件（作者提案，非標準配額） |
| F4 | P802.3dj 銅纜的主機端分配示例；40 dB 中對稱情況為主機 11.5＋纜線 17＋主機 11.5 | 低損主機 6.5 dB（封裝 3.9、BGA 轉換 0.5、電路板 2.1）；一般主機 11.5 dB（5／0.5／6，約 4.28 吋走線）；高損主機 16.5 dB（9／0.5／7，約 5 吋走線） | E3 | 〈A Baseline Proposal To Enable More Flexible Architectures and Longer Reach 200Gb/Lane Passive Copper Cables〉P802.3dj（2023-11）https://www.ieee802.org/3/dj/public/23_11/tracy_3dj_01a_2311.pdf | 原件（工作小組提案；文件註明分項是示例） |
| F5 | PCIe 6.0.1 通道預算 | 總計 32 dB，於 16 GHz；根端系統側約 23.5 dB；非根端（例如附加卡）8.5 dB，其中封裝 4.6 dB；系統電路板走線約剩 15.7 dB | E3 | 〈How the Doubling of Interconnect Bandwidth with PCI Express 6.0 Impacts IP Electrical Validation〉Tektronix／Synopsys（2022）https://www.synopsys.com/dw/doc.php/wp/How_the_Doubling_of_Interconnect_Bandwidth_with_PCIe_6.0_Impacts_IP_Electrical_Validation_wp.pdf | 二手（PCI-SIG 規格限會員取得） |
| F5b | PCIe 7.0 通道預算 | 約 36 dB，於 32 GHz，焊墊到焊墊；建議電路板走線每吋低於 1.0 dB | E3 | 〈PCIe 7.0 at 128 GT/s: PAM4 Validation in Real CEM Channels〉Signal Integrity Journal（2026-10）https://www.signalintegrityjournal.com/articles/4349-pcie-70-at-128-gt-s-pam4-validation-in-real-cem-channels | 二手 |

推導：
- **F3 加總**：3.7×2 + 5.8×2 + 6.0 + 15 = 40.0 dB。封裝走線 7.4/40 = 18.5%；電路板走線 11.6/40 = 29%；垂直轉換 6/40 = 15%；纜線與連接器 15/40 = 37.5%。
- **F5 剩餘**：23.5 − 15.7 = 7.8 dB，需容納根端封裝與附加卡連接器。一個第三方計算工具拆成根端封裝 6.3 dB 與連接器 1.5 dB（https://www.interconnix.com/tools/mcio-insertion-loss-calculator ，E4，只作對照，不建議上站）。
- **封裝每毫米損耗（F13 的參數）**：以 8.686×(γ0 + a1√f + a2·f) 計算，於 53.125 GHz 為 Class A 0.153 dB/mm、Class B 0.184 dB/mm。Class A 最長 33 mm 約 5.0 dB；Class B 最長 45 mm 約 8.3 dB。這還不含錫球與垂直段。

### B. 為什麼損耗、反射、串音會跨界疊加

| 編號 | 主張 | 數字與條件 | 等級 | 來源（年份） | 閱讀方式 |
|---|---|---|---|---|---|
| F6 | 損耗上限是建議值，還要過 COM 與反射指標 | 100GBASE-KR1 等：COM ≥ 3 dB；插入損耗 ≤ 28 dB 於 26.56 GHz（標示 recommended）；有效回波損耗 ERL ≥ 9.7 dB | E3 | P802.3ck D2.0 意見處理簡報，表 163-x（2021-05）https://www.ieee802.org/3/ck/public/21_05/sun_3ck_01b_0521.pdf | 二手（草案條文的截圖；已發布標準未讀） |
| F7 | 損耗幾乎相同，結果可以相反 | 100 Gb/s 級：27.9 dB 的乾淨通道 COM 為 5.9／3.5 dB；27.6 dB 但阻抗不連續與串音較差的通道為 1.9／1.1 dB，不通過。同樣程度的缺陷放到 25 Gb/s 級，COM 仍有 5.9／5.1 dB | E3 | TE Connectivity〈112 Gbps Electrical Interfaces〉第 6 頁（2019-04）https://wildrivertech.com/wp-content/uploads/2024/10/112-GHz-Electrical-Interfaces.pdf | 原件（COM1、COM2 兩欄的條件在該頁未定義） |
| F8 | 板級通道不變，只改封裝走線長度，結果就改變 | 53.125 GBd、20-tap DFE 模擬。板級損耗 ≤ 28 dB 的 19 條通道：封裝 12 mm 時 19 條 COM ≥ 3 dB；30 mm 時只有 3 條。例：通道 1（27.23 dB）COM 由 3.62 降到 2.83 dB | E3 | 〈Trace and Chassis Tolerances vs. COM〉P802.3ck（2018-11）https://www.ieee802.org/3/ck/public/18_11/zambell_3ck_01_1118.pdf | 原件；通過條數為本檔依其表格計算。採早期參考模型，不代表定案後的 802.3ck |
| F9 | 組裝與阻抗公差就能吃掉餘裕 | 連接器未完全插合（機箱公差，最多 1 mm）影響 COM 0.3–0.8 dB；走線阻抗 85 到 100 Ω 的差異影響 0.3–0.5 dB | E3 | 同 F8 | 原件 |
| F10 | 損耗很低也會因串音失敗 | 112 Gb/s PAM4 背板模擬：差動對間距為 1 倍線寬時，即使損耗只有 13.32 dB 仍不可行；研究結論是插入損耗與串音比（ICR）要高於約 35 dB（於 28 GHz）COM 才會超過 3 dB。加入封裝模型約再增加 8 dB 損耗 | E3 | Keysight〈Designing 800G Backplanes Using Channel Operating Margin (COM)〉（2020-11）https://www.keysight.com/content/dam/keysight/en/doc/gate/white-papers/Designing-800G-Backplanes-Using-Channel-Operating-Margin-COM.pdf | 原件（單一案例的門檻，不是標準值） |
| F11 | COM 的定義 | COM = 20·log10(訊號振幅 ÷ 雜訊與干擾振幅)；雜訊項包含殘餘符碼間干擾、串音、抖動與發射端雜訊；多數標準要求大於 3 dB | E3 | Anritsu〈Measuring Channel Operating Margin〉https://dl.cdn-anritsu.com/en-us/test-measurement/files/Technical-Notes/White-Paper/11410-00989A.pdf | 二手（說明 IEEE 802.3 附錄 93A） |
| F12 | 低損耗通道也會受反射支配 | OIF 從 112G 得到的教訓：回波損耗對低損耗通道影響明顯，224G 的通道指標要更重視插入損耗以外的因素；速率提高後，反射與串音雜訊增加且更難消除 | E3 | OIF〈Next Generation CEI-224G Framework〉（2022-02）https://www.oiforum.com/wp-content/uploads/OIF-FD-CEI-224G-01.0.pdf | 原件（框架文件，非規格） |
| F13 | 封裝本身就有多段阻抗 | P802.3dj 參考封裝 Class B：走線 92 Ω（8／24／30／45 mm），其後垂直段依序 70、80、100 Ω；Class A：走線 87.5 Ω（12／33 mm），垂直段 92.5 Ω | E3 | 〈IEEE P802.3dj Reference Package Model and Parameters〉（2023-11）https://www.ieee802.org/3/dj/public/23_11/lim_3dj_01a_2311.pdf | 原件（提案參數） |

推導（為什麼損耗檢查看不到反射）：
- 92 Ω 接 70 Ω，反射係數 Γ = (92 − 70) ÷ (92 + 70) = 0.136，即回波損耗約 17.3 dB。
- 這個介面造成的直通損耗只有 −10·log10(1 − 0.136²) = 0.08 dB，幾乎不會出現在損耗預算裡。
- 但兩個這樣的介面之間會形成來回彈跳的回波，相對主訊號約 0.136² = 1.8%（忽略兩介面間的走線損耗）。
- PAM4 從最外側位準到相鄰判決門檻的距離是外側振幅的 1/3，所以最壞情況吃掉判決空間的 0.018 ÷ 0.333 = 5.5%；NRZ 的判決距離是整個外側振幅，只吃掉 1.8%。同一個缺陷，PAM4 的代價是 NRZ 的 3 倍。

### C. 短距離晶粒間連線

| 編號 | 主張 | 數字與條件 | 等級 | 來源（年份） | 閱讀方式 |
|---|---|---|---|---|---|
| F14 | UCIe 通道長度 | 先進封裝 2 mm；標準封裝 10 mm（短距）到 25 mm（長距）；主資料線為單端 NRZ（2023 年教學投影片，至 32 GT/s） | E3 | Keysight〈Chiplet Link Validation〉引 UCIe 3.0（2026-10）https://www.keysight.com/content/dam/keysight/en/doc/gate/white-papers/Chiplet-Link-Validation-Breaking-the-Observability-Barrier.pdf ；UCIe Tutorial, Hot Chips 2023 https://www.hc2023.hotchips.org/assets/program/tutorials/ucie/Electrical%20Form%20Factor%20and%20Compliance.pdf | 二手＋原件（聯盟投影片） |
| F15 | UCIe 把損耗與串音綁在一起判定 | 先進封裝，以電壓轉移函數（VTF）計：4–16 GT/s 奈奎斯特損耗優於 −3 dB、串音低於 −23 dB；24、32 GT/s 為 −5 dB 與 −24 dB；串音為 19 條干擾線的功率和。標準封裝（有接收端終端）為 −6.5 到 −7.5 dB，依速率而定 | E3 | 同上 Keysight，引 UCIe 3.0 表 5-17、5-24 | 二手 |
| F16 | SI 與 PI 在這裡是同一筆預算 | 眼圖遮罩高 40 mV（4–32 GT/s）；I/O 電源雜訊上限由 4、8 GT/s 的 80 mVpp 收緊到 24 GT/s 以上的 30 mVpp | E3 | 同上 Keysight，引 UCIe 3.0 表 5-14、5-15；40 mV 亦見 Hot Chips 2023 投影片 | 二手（40 mV 有兩個來源） |
| F17 | HBM 矽中介層：串音先於損耗 | HBM3 於 8.4 Gb/s 寫入模式模擬：單位間隔 119.05 ps 中，中介層造成 79.05 ps 抖動，其中串音 47.5 ps、邊緣變慢 25.55 ps、符碼間干擾 6 ps；餘裕 −13.38 ps。改用加強屏蔽的走線後，串音降約 18 dB、損耗增加約 1.5 dB，餘裕變為 +27.62 ps | E3 | 〈Innovative Interposer Solutions for HBM3/4: A Path to 12.8 Gbps〉DesignCon 2025 https://www.signalintegrityjournal.com/ext/resources/PDFs/DC25_PAPER_Track05_InnovativeInterposerSolutionsforHBM_Ilamparidhi_V6.pdf | 原件（25 °C 模擬，非量測） |
| F18 | 凸塊排列會直接決定走線長度與訊號品質 | 同一研究：最長中介層走線 HBM3 約 5.1 mm、HBM4 約 7.1 mm，因為 HBM4 微凸塊區更深；有機中介層 10 Gb/s 寫入模式由 4 層訊號層增為 6 層，ICR 由 23.6 升到 32.9 dB（於 6.4 GHz），餘裕由 −13.67 變 +16.83 ps | E3 | 同 F17 | 原件 |

**對照重點（推導）**：40 dB 代表振幅剩 1%；UCIe 先進封裝 −5 dB 代表剩 10^(-5/20) = 56%。板級 SerDes 靠複雜等化與 FEC 把訊號救回來；晶粒間連線幾乎不需要救，因此能用簡單電路省下功耗，代價是不容許額外的串音與電源雜訊，而且組裝後量不到：沒有封裝接腳或板上走線可供探測（Keysight 同篇）。注意 VTF 已含收發端終端效應，與 S 參數插入損耗不是同一個量，只能比較數量級。

## 三、PAM4 與符碼率加倍對餘裕的影響（推導）

| 項目 | 算式 | 結果 |
|---|---|---|
| PCIe 6.0 到 7.0 | 64 GT/s ÷ 2 = 32 GBd；128 ÷ 2 = 64 GBd | 奈奎斯特頻率 16 → 32 GHz；單位間隔 31.25 → 15.63 ps |
| 同一條通道在兩倍頻率的損耗 | 導體損耗約隨 √f、介電損耗約隨 f 增加 | dB 值變為 1.41 到 2 倍 |
| 802.3dj 參考封裝走線，26.56 → 53.125 GHz | Class A 0.090 → 0.153；Class B 0.103 → 0.184 dB/mm | 1.69 倍、1.79 倍 |
| 用滿 32 dB（16 GHz）的 PCIe 6.0 通道，直接跑 7.0 | 32 × 1.41 到 32 × 2 | 約 45 到 64 dB，超過約 36 dB 的預算；必須縮短走線、換低損材料或加 retimer |
| COM 門檻 3 dB 的意義 | COM = 3 dB 即雜訊不得超過訊號的 10^(-3/20) | 雜訊與干擾總和上限為訊號的 70.8% |

補充事實：DesignCon 2024 簡報列出接收端測試的眼高，PCIe 5.0（NRZ）為 15 mV，PCIe 6.0（PAM4，最上層眼）為 6 mV（E3，原件，https://suddendocs.samtec.com/notesandwhitepapers/samtec-dc24-ppt-pciexpress-and-pam4-the-pathway-to-128gtps.pdf ）。兩代奈奎斯特頻率同為 16 GHz，總預算卻由 36 dB 降到 32 dB（36 dB 見 NVIDIA 硬體手冊引 PCI-SIG，https://networking-docs.nvidia.com/bf3controllerhw/channel+insertion+loss ）。也就是改用 PAM4 省下頻寬，卻要用較短的通道付帳。

## 四、數值例題

### 例題 1：三個團隊各自合格，整條鏈路超出 4 dB

條件：P802.3dj 銅纜鏈路，總預算 40 dB（53.125 GHz），數字全部取自 F4。情境是教學假設。

| 團隊 | 自己依據的公開分配 | 實作值 | 自己看 |
|---|---|---|---|
| 封裝 | 高損主機：封裝 9 dB | 9.0 dB | 合格 |
| 電路板 | 一般主機：BGA 0.5 + 走線 6 dB | 6.5 dB | 合格 |
| 纜線 | 對稱情況：17 dB | 17.0 dB | 合格 |
| 對端主機 | 一般主機：11.5 dB | 11.5 dB | 合格 |

- 整條：9.0 + 6.5 + 17.0 + 11.5 = **44.0 dB**，超出 40 dB 預算 **4.0 dB**。
- 4 dB 代表到達接收端的振幅只剩預期的 10^(-4/20) = 63%。
- 若全由電路板補救：走線 6 dB 約 4.28 吋，要減 4 dB 就要減 4 ÷ 6 × 4.28 = 2.85 吋，只剩約 1.4 吋。若此時元件位置已固定，就做不到。
- 根因：封裝團隊用「高損主機」的數字，電路板團隊用「一般主機」的數字。兩個數字都正確，錯在沒有人確認兩邊用的是同一種主機。

### 例題 2：損耗達標，反射與串音分別達標，合起來不過 COM

條件：等化後主訊號振幅為 1，門檻 COM ≥ 3 dB。**以下干擾大小是教學假設，不是量測值**，並假設各項互相獨立，以平方和開根號合成；正式的 COM 是把各項機率分布做卷積，並依指定錯誤率取值。

| 情況 | 雜訊與干擾合成 | COM = −20·log10(合成值) | 判定 |
|---|---|---|---|
| 晶片本身（雜訊、抖動、殘餘符碼間干擾）0.50 | 0.500 | 6.02 dB | 通過 |
| 晶片 + 封裝反射 0.30 | √(0.25 + 0.09) = 0.583 | 4.69 dB | 通過 |
| 晶片 + 連接器反射 0.30 | 0.583 | 4.69 dB | 通過 |
| 晶片 + 電路板串音 0.30 | 0.583 | 4.69 dB | 通過 |
| 三項同時存在 | √(0.25 + 3 × 0.09) = 0.721 | **2.84 dB** | **不通過** |

每個團隊各自驗證時都還有約 1.7 dB 餘裕，但三方花的是同一份餘裕。F7 與 F8 是同類現象的公開模擬案例。

## 五、交接物：誰給誰、用來回答什麼問題

| 交接物 | 內容與用途 | 沒交接好會怎樣 | 依據 |
|---|---|---|---|
| S 參數（Touchstone，.sNp） | 以頻率為軸的多埠網路資料，描述封裝、導通孔、連接器、走線的損耗、反射與串音，可逐段串接成整條通道 | 錫球應算在封裝模型內，電路板模型不可重複計入；接合面的埠設定錯誤，也會產生不存在的不連續 | Touchstone 2.1，E1 原件 https://ibis.org/touchstone_ver2.1/touchstone_ver2_1.pdf ；錫球歸屬見 F3 論文 |
| IBIS（.ibs） | 晶片廠提供的 I/O 類比行為模型，讓系統端不必取得電晶體電路就能模擬 | 用錯製程角落或版本，眼圖會過度樂觀（工程推論） | IBIS 官網，E1 原件 https://ibis.org/about/ |
| IBIS-AMI | 在 IBIS 上加入可執行模型與參數檔，描述發射端與接收端等化、時脈回復；兩者由 SerDes 廠商提供 | 規格前提是「發射端後級＋通道＋接收端前級」為線性非時變；超出此前提，結果不可靠 | IBIS 7.2 第 10 章，E1 原件 https://ibis.org/ver7.2/ver7_2.pdf |
| COM | 用一組標準參考收發器與參考封裝，把損耗、反射、串音壓成單一 dB 值，供通道端獨立驗收 | 參考封裝不等於實際封裝；F8 顯示封裝長度就能改變判定 | F6、F8、F11 |
| 凸塊圖（bump map）與球圖（ball map） | 每個訊號、電源、接地在晶片與封裝介面的位置；同時決定走線長度、接地屏蔽與能否繞得出來 | 順序不佳會迫使基板走線垂直繞道，增加導通孔，傷害高速差動訊號 | ASP-DAC 2014 簡報，E3 原件 https://www.aspdac.com/aspdac2014/technical_program/pdf/6B-3.pdf ；F18 |

建議補上、但公開來源未見統一名稱的一項：**一頁式通道預算表**，逐段列出損耗、參考平面（凸塊或錫球）、頻率、溫度與負責人。例題 1 的錯誤就是這張表要攔的。此項為編寫建議，不是引用事實。

## 六、未解與衝突事項

1. **量測端點不同，不能直接比較**：112G 世代常說的 28 dB 是錫球到錫球（P802.3ck 貢獻文件以封裝錫球為端點），224G 世代的 40 dB 是晶粒到晶粒、已含封裝。不可寫成「預算從 28 增加到 40 dB」。
2. **OIF CEI 6.0 正文未讀到**：OIF 已於 2026-11-23 發布 CEI 6.0，含 224G LR 與 MR，符碼率 72–116 Gsym/s（新聞稿，原件：https://www.oiforum.com/oif-publishes-common-electrical-i-o-cei-6-0-ia-with-new-224g-long-reach-and-medium-reach-specifications/ ）。正文 PDF 可公開下載，但檔案過大，工具無法讀取，因此 F2 仍用 2024 年整理表。搜尋摘要另提到 LR 錫球到錫球約 28 dB，原網頁無法開啟，未採用。上站前建議人工核對正文 https://www.oiforum.com/wp-content/uploads/OIF-CEI-06.0.pdf 。
3. **P802.3dj 狀態**：2026-09 主編報告顯示為 D3.2，正準備第三次重新投票（https://www.ieee802.org/3/dj/public/26_09/brown_3dj_01_2609.pdf ）。更新（2027-01-02）：IEEE Std 802.3dj-2026 已於 2026-12-09 核准（https://www.ieee802.org/3/B400G/email/msg02026.html ）；正文未讀，40 dB 請寫「制定時工作小組訂的目標」。
4. **40 dB 是折衷值**：2023 年提案文件記載，SerDes 端希望 36–37 dB，系統端希望 42–45 dB（https://www.ieee802.org/3/dj/public/23_05/mellitz_3dj_01a_2305.pdf ，E3 原件）。可作為「預算是跨團隊談出來的」的例子。
5. **PCIe 7.0 的數字**：2026 年文章為約 36 dB；規格定案前的 Keysight 2025 簡報寫 36–40 dB（https://www.keysight.com/ba/en/assets/9925-01141/seminar-materials/KEF-DesignCon-2025-PCIe-Eads-Presentation.pdf ）。PCI-SIG 官方頁面無法讀取，也沒有找到 7.0 的封裝與電路板分配。
6. **PAM4 眼高說法衝突**：F5 白皮書說垂直眼開度「減少 33%」，F5b 與 ch19 說每個眼「約為 1/3」。由四個等距位準推導，每個眼是總擺幅的 1/3，也就是減少約 67%。應採後者。
7. **F17 論文內部不一致**：6 層有機中介層的寫入眼寬，內文寫 60.5 ps，表格寫 64.50 ps。由表格自算 64.50 − 17.67 − 30.00 = 16.83 ps，與表格餘裕相符，故本檔採表格值。
8. **付費或限會員標準**：IEEE 802.3ck／dj、PCIe 6.0／7.0 與 UCIe 3.0 正文均未讀到，相關數字來自工作小組公開文件、廠商白皮書或聯盟投影片。
9. **沒有找到的資料**：沒有找到「晶片、封裝、電路板各自簽核合格，量產後才發現鏈路失敗」且附量化資料的公開失效報告。F7、F8 是簡報與模擬案例，不可寫成真實量產事故。
