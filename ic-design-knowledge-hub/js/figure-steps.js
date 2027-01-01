/**
 * @fileoverview Step-by-step reading of figures that show something happening over time. A drawing marks
 * its parts with g.step() and g.only() (svg-kit.js); this file holds what each step says and the bar that
 * moves through them. Step 0 is the whole figure, exactly as drawn. Wide and phone drawings share the steps.
 * Paper and the plain pages, which have no buttons, show the steps as a numbered list.
 */
(function initFigureStepsModule(global) {
  'use strict';

  /** Figure id ('ch06', 'ch06b' for the extra figure, 'st02') -> [Chinese, English] per step. */
  const STEPS = {
    ch01: [
      ['設計公司向 IP 與 EDA 廠商取得現成的電路方塊和設計軟體。工具視窗裡的四個方塊，就是版圖最底層的那四塊；上面再疊金屬線，把它們接起來。',
        'The design company licenses ready-made circuit blocks and design software. The four blocks in the tool window reappear at the bottom of the layout, with metal layers on top to connect them.'],
      ['簽核通過後，版圖存成 GDSII 交給晶圓代工廠，這就是投片。代工廠照它製作光罩，把同一顆晶片重複做滿整片晶圓。從這裡開始，版圖有問題也只能等下一版再改。',
        'Once signoff passes, the layout goes to the foundry as a GDSII file: that is tape-out. The foundry makes masks from it and repeats the same chip across the wafer. From here on, a problem in the layout has to wait for the next version.'],
      ['跟著實心的那顆晶粒走。封測廠先做 CP 針測，淘汰打叉的壞晶粒；好的切下來封裝，再做 FT 測試。通過的晶片裝上系統的電路板，開始長期使用。',
        'Follow the solid die. The OSAT probes the wafer (CP) and rejects the crossed dies; good ones are cut out, packaged and tested again (FT). Chips that pass go onto the system board and into daily use.'],
      ['第一種資料來自晶圓代工廠：金屬線靠得這麼近，製造時容易短路。代工廠把這個經驗寫進新版 PDK，設計公司下一版就照新規則拉開間距。',
        'The first data comes from the foundry: metal lines this close together tend to short. The foundry puts that lesson into a new PDK, and the next version follows its wider spacing.'],
      ['第二種資料來自封測廠：把壞晶粒依失效的電路分類，多半敗在 SRAM。下一版替 SRAM 加上備援列，哪一列壞了就由它頂替，整顆晶粒不必報廢。',
        'The second comes from the OSAT. Sorted by the circuit that failed, most bad dies fail in the SRAM. The next version adds spare rows: one takes over from a broken row, and the die no longer has to be scrapped.'],
      ['第三種資料最晚到，晶片要在系統裡用上一段時間才看得出來：電晶體老化變慢，時序裕度一路減少；過了 0 變成負的，就可能出錯。下一版簽核時先預留老化裕度，曲線從較高處開始，用久了仍在 0 以上。',
        'The third takes longest, because it comes from chips in use: transistors age and slow down and the timing slack shrinks; once it drops below 0, errors can appear. Signoff of the next version leaves room for aging, so the curve starts higher and stays above 0.'],
      ['設計公司把三項修改併進下一版，交出新版 GDSII。間距拉開了，SRAM 也有備援，晶圓上的壞晶粒跟著變少（圖上從 3 顆變 1 顆，示意）。少了這些回來的資料，下一版只會重複同樣的問題。',
        'The design company puts all three changes into the next version and hands over a new GDSII. With wider spacing and spare rows, fewer dies fail (3 down to 1 here, as an example). Without the returned data, the next version would repeat the same problems.'],
    ],
    ch03: [
      ['CPU、NPU、GPU 同時要資料，分別是 20、60、40 GB/s。加粗的三條線愈粗，流量愈大，要得最多的是 NPU。',
        'CPU, NPU and GPU all want data at once: 20, 60 and 40 GB/s. The three highlighted wires are as thick as the traffic they carry, and the NPU asks for the most.'],
      ['三個開關都接在同一欄，三股流量併成一條 120 GB/s 的主幹，先經過快取一致性這一關，再一起送到 L3 / SLC。',
        'All three switches close onto the same column, so the traffic merges into one trunk of 120 GB/s. It passes the coherency point and arrives at the L3 / SLC together.'],
      ['SLC 先查自己有沒有這筆資料。這個例子有一半命中：60 GB/s 沿綠色箭頭直接送回去，完全不動用 DRAM。',
        'The SLC first checks whether it already holds the data. In this example half of it does: 60 GB/s goes straight back along the green arrow and never touches DRAM.'],
      ['另一半沒命中，SLC 才向 DDR5 / HBM3 要資料。三個主控端要的是 120 GB/s，記憶體只需供應 60 GB/s。',
        'Only for the other half, the misses, does the SLC turn to DDR5 / HBM3. The masters ask for 120 GB/s; the memory has to deliver just 60 GB/s.'],
      ['要是沒有 SLC，20 + 60 + 40 = 120 GB/s 全得由 DRAM 供應。峰值 102.4 實際只用得到 76.8，多出的 43.2 GB/s 只能排隊，三個主控端都可能被拖慢。',
        'Without the SLC, all 20 + 60 + 40 = 120 GB/s would have to come from DRAM. Of the 102.4 peak only 76.8 is usable, so 43.2 GB/s has to queue, and any of the three masters may be slowed down.'],
      ['SLC 擋下一半，到 DRAM 的只剩 60 GB/s，在可用的 76.8 以內，還餘 16.8。記憶體沒有變快，三個主控端的流量卻放得下了。',
        'With half of it served by the SLC, only 60 GB/s reaches DRAM. That is within the usable 76.8, with 16.8 to spare. The memory is no faster, yet the traffic of all three masters now fits.'],
    ],
    ch04: [
      ['RTL 還沒寫完，軟體就能開工。程式編譯成 ELF，先在虛擬平台上執行：ISS / QEMU 跑得快，用來查功能；SystemC TLM-2.0 會估算花掉的週期，用來看效能。',
        'The RTL is not finished, yet software can start. It is compiled to an ELF and runs on the virtual platform: ISS / QEMU is fast and checks function, while SystemC TLM-2.0 estimates cycles and shows performance.'],
      ['RTL 寫好後轉成 Bitstream，把 FPGA 設定成同樣的電路（填滿的小格）。軟體改在真正的電路上執行，連作業系統也能開機；虛擬平台的模型沒照到的介面問題，會在這裡露出來。',
        'Once the RTL exists, it becomes a bitstream that configures the FPGA as the same circuit (the filled cells). Software now runs on real logic and can boot the operating system, and interface problems that the models missed show up here.'],
      ['虛擬平台和 FPGA 都會回報程式把時間花在哪裡。現在還沒到投片線，兩邊都能調整：最花時間的運算交給客製化指令，其餘留在軟體。',
        'Both prototypes report where the program spends its time. Tape-out is still ahead, so both sides can change: the heaviest operations move into custom instructions, the rest stays in software.'],
      ['硬體設計轉成 GDSII 送去製造，越過投片這條線。晶片照這份版圖做出來，電路從此定案；還沒發現的硬體問題，也會一起做進晶片裡。',
        'The hardware design leaves as GDSII and crosses the tape-out line. The chip is built from that layout, so the circuit is now fixed, along with any hardware problem nobody has found yet.'],
      ['晶片回來後點亮、開機，軟體第一次在實體晶片上執行。這時才發現的問題，只能沿虛線回到軟體，用改程式的方式補救；硬體要等下一版。',
        'The chip comes back and powers up, and the software boots on real silicon for the first time. A problem found only now can only follow the dashed line back to the software and be worked around there. The hardware waits for the next revision.'],
      ['再從時間來看。軟體若等晶片回來才開工，硬體設計和晶片製造期間都沒有進度；等軟體跑得起來、量得到效能，投片早就過了。',
        'Now look at time. If software waits for the chip, it makes no progress during hardware design and chip fabrication. By the time it runs and its performance can be measured, tape-out is long past.'],
      ['左移後，軟體在硬體設計期間就開工，比等晶片回來早了「提早的時間」那一段（示意）。緊貼軟體長條的細箭頭標出投片前的部分：這段時間量到的結果，硬體還來得及照著改。',
        'With shift-left, software starts during hardware design, earlier by the length marked Time Gained (not to scale). The thin arrow along the software bar marks the part before tape-out: whatever is measured in that time can still change the hardware.'],
    ],
    ch05: [
      ['時脈緣從 PLL 沿時脈樹走到 REG 1，把這一刻定為 0 ps。Stage 1 算好的值已經等在 D 端，這時存進 REG 1。',
        'A clock edge travels from the PLL down the clock tree to REG 1; call this moment 0 ps. The value computed by Stage 1 is already waiting at D, and REG 1 takes it in.'],
      ['Q 要過 Tcq 才換成新值，這裡是 45 ps。新值往兩邊走：一路回到 Stage 1 算下一個狀態，一路進入 Stage 2。',
        'Q shows the new value only after Tcq, here 45 ps. From there it goes two ways: back to Stage 1 to work out the next state, and on into Stage 2.'],
      ['Stage 2 的灰色短路徑很快就到，但最後一個閘得等最長的那串邏輯，又過了 370 ps 才穩定。REG 2 的 D 端在 45 + 370 = 415 ps 才拿到結果。',
        'The short grey path in Stage 2 is done early, but the last gate has to wait for the longest chain, another 370 ps. The result reaches D of REG 2 at 45 + 370 = 415 ps.'],
      ['下一個時脈緣 500 ps 到 REG 2。資料要提早 Tsu 30 ps 穩定；時脈也可能早到 REG 2，這種不利偏斜連同抖動要再扣 55 ps，所以 415 ps 是期限。45 + 370 + 30 + 55 = 500，整個週期剛好用完。',
        'The next clock edge reaches REG 2 at 500 ps. Data must be stable Tsu = 30 ps before it. The clock may also reach REG 2 early; that adverse skew and the jitter take another 55 ps, so 415 ps is the deadline. 45 + 370 + 30 + 55 = 500: the whole period is used up.'],
      ['三條路徑從 0 ps 一起出發，期限都是 415 ps。關鍵路徑剛好壓線，裕度 0；狀態回授 245 ps、短路徑 120 ps 就到，斜線那段時間都在等。',
        'All three paths start at 0 ps and share the 415 ps deadline. The critical path just makes it, with slack 0. The state loop arrives at 245 ps and the short path at 120 ps; the hatched time is spent waiting.'],
      ['先把狀態回授縮短 100 ps：200 變成 100，裕度從 170 增為 270 ps，只是等得更久。關鍵路徑仍在 415 ps 才到，週期還是得留 500 ps。',
        'First make the state loop 100 ps shorter: 200 becomes 100 and its slack grows from 170 to 270 ps, so it merely waits longer. The critical path still arrives at 415 ps, and the period has to stay at 500 ps.'],
      ['改把關鍵路徑縮短 100 ps：它 315 ps 就到，期限和擷取緣都能提早 100 ps；保留的 85 ps 不變，週期降到 400 ps，也就是 2.5 GHz。狀態回授維持原樣，也還有 70 ps 裕度。',
        'Now shorten the critical path by 100 ps instead. It arrives at 315 ps, so the deadline and the capture edge can both come 100 ps sooner. The 85 ps in between is kept, and the period drops to 400 ps, or 2.5 GHz. The state loop is unchanged and still has 70 ps of slack.'],
    ],
    ch06: [
      ['週期 3：lw 在 EX 算位址，add 在 ID 等著讀 x1。危害偵測單元發現 add 要的正是 lw 還沒讀出的資料，拉起停頓訊號。',
        'Cycle 3: lw computes its address in EX while add, in ID, wants x1. The hazard unit sees that lw has not read it yet and raises the stall signals.'],
      ['週期 4：PC 與 IF/ID 沒有更新，add 和 sub 留在原地；ID/EX 改放一個 NOP 氣泡。lw 趁這一拍在 MEM 讀出 x1。',
        'Cycle 4: PC and IF/ID kept their values, so add and sub stay where they are, and ID/EX takes a NOP bubble. lw uses the cycle to read x1 in MEM.'],
      ['週期 5：lw 走到 WB，x1 已在 MEM/WB 暫存器裡。前遞單元選外圈旁路，add 不必等寫回就能在 EX 用到 x1。',
        'Cycle 5: lw is in WB and x1 sits in the MEM/WB register. The forwarding unit selects the outer bypass, so add uses x1 in EX without waiting for the write-back.'],
      ['週期 6：add 剛算完的 x4 在 EX/MEM 暫存器裡，走內圈旁路直接送給 EX 的 sub，這次完全不用停。',
        'Cycle 6: the x4 that add just computed is in the EX/MEM register and takes the inner bypass straight to sub in EX. No stall this time.'],
      ['週期 8：三道指令全部完成。沒有危害要 7 個週期，這裡只多 1 個，就是那個氣泡。',
        'Cycle 8: all three instructions are done. Without the hazard they need 7 cycles; the bubble is the only extra one.'],
    ],
    ch06b: [
      ['T-1：上下游都就緒。下游收走 Main 裡的 D0，同一拍 D1 走 MUX 的直通輸入，準備進 Main，每拍送一筆。',
        'T-1: both sides are ready. Downstream takes D0 out of Main while D1 goes through the direct MUX input to replace it, one word per cycle.'],
      ['T：下游拉低 out_ready，D1 得留在 Main。in_ready 要經過 Ready FF，這一拍還是 1，上游照樣送出 D2；Main 沒空位，D2 只能進 Skid。',
        'T: downstream drops out_ready, so D1 stays in Main. in_ready passes through Ready FF and is still 1, so upstream sends D2 anyway. Main is occupied; D2 has to go into Skid.'],
      ['T+1：D1、D2 把兩個槽都占滿。in_ready 這時才變 0，上游看到停頓，把 D3 留在手上，不再多送。',
        'T+1: D1 and D2 fill both slots. Only now is in_ready 0; upstream sees the stall and holds on to D3 instead of sending more.'],
      ['T+2：out_ready 回到 1，下游收走 D1，Skid 裡的 D2 接著補進 Main。in_ready 一樣晚一拍，還是 0，D3 再等一拍。',
        'T+2: out_ready is 1 again. Downstream takes D1 and D2 moves from Skid into Main. in_ready is one cycle late here too, still 0, so D3 waits once more.'],
      ['T+3：Skid 空了，in_ready 也回到 1。下游收走 D2，D3 直接從 MUX 進 Main，兩筆之間沒有空拍。',
        'T+3: Skid is empty and in_ready is back to 1. Downstream takes D2 while D3 goes straight through the MUX into Main, with no gap between them.'],
      ['T+4：下游收到 D3，D4 接著進 Main，恢復成每拍一筆。停頓了兩拍，D1、D2、D3 仍依序送達，一筆都沒丟。',
        'T+4: downstream gets D3 and D4 heads for Main, back to one word per cycle. After a two-cycle stall D1, D2 and D3 still arrive in order, none lost.'],
    ],
    ch07: [
      ['CLK_A 的邊緣把 Launch FF 從 0 翻成 1。訊號直接由正反器送出，中間不放組合邏輯，免得毛刺被對面取樣。它何時抵達，跟 CLK_B 毫無固定關係。',
        'A CLK_A edge flips Launch FF from 0 to 1. The signal leaves straight from the flip-flop, without logic that could add glitches. When it arrives has no fixed relation to CLK_B.'],
      ['CLK_B 的邊緣剛好碰上訊號翻轉，FF1 的 setup／hold 被破壞，輸出可能暫時懸在 0 與 1 之間。FF2 同一個邊緣取到的還是舊值 0，問題沒往後傳。',
        'A CLK_B edge lands right on the transition. Setup or hold of FF1 is violated and its output may hang between 0 and 1. FF2 took the old 0 at that same edge, so nothing bad moves on.'],
      ['過了一個 CLK_B 週期，FF1 幾乎都已收斂，FF2 才取樣，Q_sync 是乾淨的 1。萬一 FF1 收斂回 0，也只是再晚一拍才變 1。',
        'One CLK_B cycle later FF1 has almost certainly settled. Only now does FF2 sample it, and Q_sync is a clean 1. Had FF1 settled back to 0, the 1 would just arrive a cycle later.'],
      ['換看 FIFO。D3 寫進 RAM 位址 3，寫指標從 3 加到 4，轉成格雷碼後存進 CLK_A 的暫存器：010→110，只翻一個位元。',
        'Now the FIFO. D3 is written to RAM address 3 and the write pointer steps from 3 to 4. Converted to Gray code and registered in CLK_A, it goes 010→110: one bit flips.'],
      ['指標跨到 CLK_B，第一級先取到 110。就算取樣時正在翻轉，也只會得到 010 或 110，不會冒出別的值。第二級還是 010，所以 EMPTY 仍為 1。',
        'The pointer crosses and the first CLK_B flip-flop takes 110. Even when sampled mid-flip it can only settle to 010 or 110, never a third value. The second one still holds 010, so EMPTY stays 1.'],
      ['再一個 CLK_B 邊緣，第二級也是 110，跟讀指標 3（010）不同，EMPTY 解除。RAddr 早就指著位址 3，D3 也早已穩定，可以直接收，不必同步。',
        'One more CLK_B edge and the second flip-flop holds 110 too. It differs from read pointer 3 (010), so EMPTY clears. RAddr has pointed at address 3 all along and D3 is long stable: no synchronizer needed.'],
      ['讀出暫存器收下 D3，讀指標從 3 加到 4，格雷碼 110 再經兩級正反器回到 CLK_A，用來判斷 FULL。空位會晚幾拍才被看見，但絕不會蓋掉未讀的資料。圖上的指標只寫低 3 位元；8 格的 FIFO 還要多一個環繞位元，才分得出滿與空。',
        'The output register has D3 and the read pointer steps from 3 to 4. Its Gray code 110 returns through two flip-flops to CLK_A for the FULL check. A free slot is noticed a few cycles late, but unread data is never overwritten. The figure shows only the low 3 pointer bits; with 8 slots a fourth, the wrap bit, tells full from empty.'],
    ],
    ch08: [
      ['時脈先停下（圖上沒畫），PMU 再拉高 ISO_EN，隔離單元把輸出箝在 0。電源這時還沒動，但從現在起，可斷電域裡不管變成什麼，常開端都只收到 0。',
        'With the clock already stopped (not drawn), the PMU raises ISO_EN and the isolation cell clamps its output to 0. Power is still on, but whatever happens in the switched domain from now on, the always-on side only sees 0.'],
      ['SAVE 送出一個脈波，把正反器裡的 1 抄進保留鎖存器。這一步要趕在斷電之前，因為 VVDD 一掉，正反器裡的值就沒了。',
        'A SAVE pulse copies the 1 from the flip-flop into its balloon latch. It has to happen before power-down, because the flip-flop loses its value once VVDD drops.'],
      ['PWR_EN 降為 0，PMOS 開關截止，VVDD 慢慢掉到 0V。正反器輸出變成未知的 X，常開端仍收到 0；鎖存器接在沒切斷的 VDD 上，1 還在。',
        'PWR_EN goes to 0, the PMOS switch turns off and VVDD drains to 0V. The flip-flop output is an unknown X, yet the always-on side still gets 0. The latch sits on the unswitched VDD and keeps its 1.'],
      ['PWR_EN 回到 1，開關分段導通，VVDD 正往 0.75V 爬升。正反器剛恢復供電，內容仍不可信，所以 ISO_EN 要繼續維持 1。',
        'PWR_EN is back to 1, the switches close in stages and VVDD climbs toward 0.75V. The flip-flop has power again but its content cannot be trusted yet, so ISO_EN stays at 1.'],
      ['等 VVDD 穩定，RESTORE 才送出脈波，把鎖存器裡的 1 寫回正反器。電壓還沒到位就寫回，正反器可能存不住正確的值。',
        'Only when VVDD is stable does the RESTORE pulse write the 1 from the latch back into the flip-flop. Restored at too low a voltage, the flip-flop might not hold the right value.'],
      ['正反器的值恢復後，ISO_EN 才降為 0，隔離單元放行，常開端收到正反器送出的 1。太早放行，X 就會漏過去。',
        'Only with the flip-flop restored does ISO_EN drop to 0. The isolation cell lets data through and the always-on side receives the 1. Released too early, it would have let the X pass.'],
    ],
    ch09: [
      ['Sequencer 上執行的 sequence 依約束隨機產生一筆交易，裡面有 D0、D1、D2。這時它還只是資料物件，沒有時脈，也沒有腳位電位。',
        'A sequence running on the Sequencer randomizes one transaction within its constraints: D0, D1, D2. At this point it is only a data object, with no clock and no pin levels.'],
      ['Driver 收到交易，把它換成腳位上的波形：valid 拉高三個週期，data 每週期放一個值。腳位時序都由它處理，產生激勵的那一端不必知道。',
        'The Driver turns the transaction into pin activity: valid is high for three cycles and data carries one value in each. Pin timing is its job; the stimulus side need not know about it.'],
      ['DUT 在三個 clk 上升緣依序收下 D0、D1、D2，運算後從輸出端送出 Q0、Q1、Q2。實際會晚幾拍由設計決定，圖上沒有畫出這段延遲。',
        'The DUT takes D0, D1 and D2 at three rising clk edges and later drives Q0, Q1 and Q2 at its outputs. How many cycles later depends on the design; the figure leaves that delay out.'],
      ['Monitor 只看不驅動。它在 valid 為 1 的 clk 上升緣取樣，把腳位上的 Q0、Q1、Q2 還原成一筆交易。',
        'The Monitor only watches and drives nothing. It samples at the rising clk edges where valid is 1 and rebuilds a transaction from Q0, Q1 and Q2 on the pins.'],
      ['參考模型用輸入端取樣到的 D0、D1、D2 算出預期的 E0、E1、E2，Scoreboard 拿還原的 Q0、Q1、Q2 逐一比對，這次三個值都相符。只要有一個不同，當下就會報錯。',
        'From the D0, D1 and D2 sampled at the inputs, the reference model computes the expected E0, E1 and E2. The Scoreboard compares the rebuilt Q0, Q1 and Q2 with them; all three match. A single difference would be reported right away.'],
      ['比對正確不等於測得夠。上排功能覆蓋率還有 2 格、下排程式碼覆蓋率還有 1 格沒打到，於是調整約束，讓 Sequencer 下一輪往這些情況產生激勵。',
        'Correct results do not mean enough testing. Two functional bins (upper row) and one code bin (lower row) have not been hit yet, so the constraints are adjusted and the next stimuli aim at them.'],
    ],
    ch10: [
      ['Test 決定這一輪的組態，在虛擬序列器上啟動的序列依約束隨機產生交易（seq_item），經 Sequencer 交給 Driver。要換測試內容，改這一側就好，後面的環境不必動。',
        'The test sets the configuration of this run. Sequences started on the virtual sequencer generate random transactions (seq_item) within the constraints, and the Sequencer hands them to the Driver. A new test changes only this side; the rest of the environment stays as it is.'],
      ['Driver 把交易換成腳位時序，經 Virtual Interface 送進 DUT。ClkBlk（clocking block）統一驅動與取樣的時間點，測試平台才不會和 DUT 搶同一個時脈緣。',
        'The Driver turns each transaction into pin timing and drives the DUT through the virtual interface. ClkBlk, the clocking block, fixes when signals are driven and sampled, so the testbench does not race the DUT at the same clock edge.'],
      ['DUT 的輸出回到 Interface，Monitor 把輸入和輸出一起取樣，還原成交易，從分析埠廣播一次，參考模型、記分板和覆蓋率同時收到同一份。以後多接一個收件者，Monitor 也不用改。',
        'The DUT outputs come back through the interface. The Monitor samples inputs and outputs, rebuilds the transaction and broadcasts it once on the analysis port; the model, the scoreboard and the coverage all get the same copy. Adding another listener later does not touch the Monitor.'],
      ['參考模型依交易裡的輸入算出預期值，記分板拿實際輸出來比對，結果相符，但這只說明這一筆做對了。測過多少，要看覆蓋率：功能覆蓋率取自廣播的交易，程式碼覆蓋率取自執行中的 RTL。圓點標出現在的位置，曲線才剛起步。',
        'The model predicts the result from the inputs, the scoreboard finds that the actual output matches, and that only says this one transaction was right. How much has been tested is a matter of coverage: functional coverage comes from the broadcast transactions, code coverage from the running RTL. The dot marks where we are: the curve has barely started.'],
      ['隨機測試起初很有效，之後重複的越來越多，曲線就停在虛線，離門檻還有一段缺口。曲線下方的小長條說明原因：產生的值多半落在中間，0 和最大值很少出現。機率只有 0.05% 的情況，跑 2,000 筆也只有約 63% 的機會碰到。',
        'Random tests work well at first, then mostly repeat themselves; the curve settles on the dashed line, short of the target. The small bars under the curve show why: most values drawn are in the middle, 0 and the maximum are rare. A case with a probability of 0.05% has only about a 63% chance to show up in 2,000 transactions.'],
      ['從覆蓋率報告找出哪些情況還沒測到，再沿著虛線回到序列，調整約束權重。現在 0 和最大值常常出現，新的情況又開始被打到，曲線繼續往上。',
        'The coverage report shows which cases are still missing. Along the dashed line that goes back to the sequences, where the constraint weights are tuned. Now 0 and the maximum come up often, new cases are hit again, and the curve climbs.'],
      ['最後剩下幾個情況，調權重也很難碰到，就寫定向測試直接指定。覆蓋率到了簽核門檻，迴圈才結束；只靠隨機，在負擔得起的時間內，曲線大概還停在虛線附近。',
        'A few cases are left that no weighting hits easily, so directed tests name them outright. The loop ends only when coverage reaches the signoff target. Random tests alone would, in any run time a project can afford, probably still be near the dashed line.'],
    ],
    ch12: [
      ['第 1 個緣，移入：SE=1，多工器都選掃描輸入，三個正反器串成一條鏈。SI 的第一個 1 存進 SFF0。灰格是別筆向量的位元，這裡不必管。',
        'Clock 1, shift in: with SE = 1 every multiplexer selects the scan input, and the three flip-flops form one chain. SFF0 takes the first 1 from SI. Grey squares are bits of other patterns and do not matter here.'],
      ['第 2 個緣，移入：每個正反器都改存前一級原本的值。第一個 1 走到 SFF1，SI 的第二個 1 補進 SFF0。',
        'Clock 2, shift in: each flip-flop takes what the one before it was holding. The first 1 moves on to SFF1, and SFF0 takes the second 1 from SI.'],
      ['第 3 個緣，移入：SFF0、SFF1、SFF2 = 0、1、1，測試值就位。只用 SI 一個腳位，就把晶片內部的正反器設成想要的值。',
        'Clock 3, shift in: SFF0, SFF1, SFF2 = 0, 1, 1 and the pattern is in place. One pin, SI, has set flip-flops deep inside the chip to the values the test needs.'],
      ['第 4 個緣，擷取：SE=0，多工器改選 Comb 的輸出。這個緣之前 SFF0 還是 0，SFF1 前的 Comb 把它反相，應該給出 1；但它有缺陷，只給得出 0，SFF1 就存到 0。另外兩個正反器擷取到的都對。',
        'Clock 4, capture: with SE = 0 the multiplexers select the Comb outputs. Until this edge SFF0 still held 0, which the Comb before SFF1 inverts, so it should give 1. It is defective and can only give 0, so SFF1 stores a 0. The other two flip-flops capture the right values.'],
      ['SE 回到 1，鏈又接通。測試機先從 SO 讀到 SFF2 的 0，與預期相符。第 5 個緣把 SFF1 的 0 移進 SFF2，接著就從 SO 讀出：應為 1，實得 0，測試失敗。',
        'SE is back at 1 and the chain is connected again. The tester first reads the 0 of SFF2 at SO, as expected. Clock 5 moves the 0 from SFF1 into SFF2, and that is what SO gives next: 1 was expected, 0 came out, and the test fails.'],
      ['第 6 個緣，移出：SFF0 擷取到的 1 也走到 SFF2，讀出來相符。三個位元裡只錯第 2 個。移出的同時，下一筆向量正從 SI 進來，也就是灰格的位置，所以不必另外花時間移入。',
        'Clock 6, shift out: the 1 captured in SFF0 reaches SFF2 and matches. Only bit 2 of the three is wrong. While this result leaves, the next pattern is already coming in from SI, into the grey squares, so loading it costs no extra time.'],
      ['從錯的位元往回找：讀出時它在 SFF2，前一拍在 SFF1，再往前就是擷取。其他位元走同一條鏈都沒錯，所以先查 SFF1 擷取到的值；本例的缺陷就在它前面的 Comb。實際上還要多跑幾筆向量，才能排除多工器選錯這類原因。',
        'Trace the wrong bit back: it was read from SFF2, one clock earlier it was in SFF1, and before that it was captured. The other bits took the same chain unharmed, so suspicion falls on what SFF1 captured; in this example the defect is in the Comb before it. In practice more patterns are needed to rule out other causes, such as a multiplexer that selects the wrong input.'],
    ],
    ch13: [
      ['合成工具讀進 y = a&b | c&d，先展開成 AND 和 OR。這些是通用邏輯閘，只有功能，還沒對應到製程庫裡的元件，所以下方的延遲條是空的。',
        'The tool reads y = a&b | c&d and first expands it into AND and OR gates. These are generic: they have a function, but no cell of the library stands behind them yet, so the delay bar below is empty.'],
      ['接著從 Liberty 製程庫挑元件，AND、OR 換成三個 NAND。前後兩次反相互相抵銷，算的還是同一條式子。一開始先全部用最小的 X1。',
        'Next come real cells from the Liberty library: three NANDs replace the ANDs and the OR. Their two inversions cancel, so the equation is still the same. To begin with, every cell is the smallest size, X1.'],
      ['元件有了延遲，就能和 SDC 給的 T_clk 比。a 最晚到，所以量 a 到 y 這條紅色路徑。輸出端的 X1 推不動這麼大的負載，第二段拖得很長，總延遲超過 T_clk，WNS < 0。',
        'Cells have delays, and these can be compared with T_clk from the SDC file. Input a arrives last, so the red path from a to y is measured. The X1 at the output is too weak for its load: the second part of the bar is long, the total runs past T_clk, and WNS < 0.'],
      ['最佳化動的是這條路徑：第一個 NAND 換成 LVT，輸出 NAND 放大到 X4，負載交給 BUF 去推。第一段要推更大的 X4，反而變長，但第二段縮得更多，總延遲回到 T_clk 以內。紅色虛線框是省下的延遲。',
        'Optimization works on that path: the first NAND becomes LVT, the output NAND grows to X4, and a BUF takes over the load. The first part gets longer, because it now drives the bigger X4, but the second shrinks by more, and the total fits within T_clk. The dashed red outline is the delay that was saved.'],
      ['做到什麼程度，由收斂迴圈決定：每改一輪就重算時序、面積和功耗，還不過就再改。LVT 漏電流較大，X4 和 BUF 又佔面積，所以只換需要的元件，c、d 那個 NAND 仍是 X1。',
        'How far to go is decided by the closure loop: after every change timing, area and power are computed again, and if they miss the goal, the tool changes more. LVT leaks more, X4 and BUF take area, so only the cells that need it are replaced; the NAND of c and d is still X1.'],
      ['過關後交出兩份檔案：閘級網表給後端，QoR 報告列出面積、WNS 和功耗，看得出時序過關花了多少代價。合成時若先匯入平面規劃與寄生估算，這裡的時序會更接近 P&R 之後的結果。',
        'Once it passes, two files go out: the gate netlist for the back end, and the QoR report with area, WNS and power, which shows what meeting the timing has cost. If synthesis is given the floorplan and a parasitic estimate, its timing comes closer to what P&R will see.'],
    ],
    ch14: [
      ['t = 0：發射緣到了，發射正反器取入 Data(n)。但 Q 還沒變，D_cap 上也還是上一筆 Data(n−1)。',
        't = 0: the launch edge arrives and the launch flop takes in Data(n). Q has not changed yet, and D_cap still holds the previous Data(n−1).'],
      ['過了 T_cq，Q 才換成 Data(n)。這是正反器本身的延遲，每條路徑都逃不掉。',
        'Only after T_cq does Q change to Data(n). This is the delay of the flop itself, and every path pays it.'],
      ['Data(n) 穿過組合邏輯與繞線，再花 T_comb 才到 D_cap。到達時間就是 T_cq + T_comb，下面兩項檢查比的都是它。',
        'Data(n) crosses the logic and the wires and reaches D_cap T_comb later. The arrival time is T_cq + T_comb, and both checks below compare against it.'],
      ['保持檢查看 t = T_skew 的擷取緣。這個緣要收的是 Data(n−1)，所以 D_cap 要撐到 T_hd 結束才能變；新資料太早到，就會蓋掉它。',
        'The hold check looks at the capture edge at t = T_skew. This edge takes Data(n−1), so D_cap must not change until T_hd is over; new data that arrives too early would overwrite it.'],
      ['建立檢查看下一個擷取緣 t = T_clk + T_skew。這個緣要收 Data(n)，資料必須提早 T_su 就穩定；太晚到，就可能收錯。',
        'The setup check looks at the next capture edge, at t = T_clk + T_skew. This edge takes Data(n), which must be stable T_su before it; data that arrives later may be captured wrong.'],
      ['兩個裕度都從資料到達的那一點量起：往左量到保持窗結束，往右量到建立窗開始。公式裡 T_cq + T_comb 是到達時間，另一個括號是界線，兩者相減就是裕度。',
        'Both slacks are measured from the arrival point: left to the end of the hold window, right to the start of the setup window. In the formulas T_cq + T_comb is the arrival, the other bracket is the limit, and their difference is the slack.'],
    ],
    ch15: [
      ['先放硬體巨集。SRAM 和 PLL 又大又不能改形狀，先靠邊擺好，中間才留得出一整片給標準元件。虛線框是禁佈區，裡面不放元件，繞線才接得到巨集的接腳。',
        'Hard macros go first. SRAM and PLL are large and fixed in shape, so they sit along the edge and leave one open area for the standard cells. The dashed halo stays free of cells so that wires can reach the macro pins.'],
      ['再鋪電源網。VDD、VSS 各繞一圈，裡面織成網格，每個地方都能就近取電，壓降才小。網格從 SRAM 上方跨過，在小方塊處往下接到它的電源腳；PLL 怕數位電路的雜訊，另外從自己的焊墊供電。',
        'Next comes the power mesh. VDD and VSS each form a ring with a mesh inside, so every spot has supply close by and the voltage drop stays small. The mesh runs over the SRAMs and drops to their supply pins at the small squares; the PLL is sensitive to digital noise and is fed from its own pads.'],
      ['接著把標準元件排進核心列。一般規則模組只排到 68-75%，連線多的只排 60-65%，圖上的白色空隙就是刻意留的。塞得太滿，繞線會擠在一起，只好繞遠路，時序反而變差。',
        'Now the standard cells fill the core rows. Regular blocks are filled to 68-75% and densely wired ones to 60-65%; the white gaps are left on purpose. Packed tighter, the wires would crowd, detour, and make the timing worse.'],
      ['元件位置定了，才知道時脈要送到哪裡。時脈從 PLL 出來，經 CLK_ROOT 到中央的 S，再一次次分成對稱的兩路。從 S 到 16 個端點，每一條路都一樣長。',
        'Only when the cells are placed is it known where the clock has to go. It leaves the PLL, passes CLK_ROOT to S in the centre, and splits into two symmetric halves again and again. From S to each of the 16 endpoints the wire is equally long.'],
      ['最後才繞訊號線，圖上舉四條為例。全域繞線先決定每條線經過哪些區域（寬帶），再分配軌道，細節繞線才畫出實際的金屬線和換層的貫孔。排在時脈後面，是為了讓時脈先挑走低電阻、好平衡的軌道。',
        'Signal wires come last; four are shown as examples. Global routing picks the areas each net passes through (wide band), then each net gets a track, and detailed routing draws the actual metal and the vias. The clock goes before them so that it gets the low-resistance tracks it needs to stay balanced.'],
      ['回頭看第 4 步：時脈為什麼不直接拉線？S 到 A 是 345 µm、24 ps，到 B 是 1000 µm、200 ps。延遲隨長度平方增加，所以 A 早 176 ps 收到時脈；A、B 之間傳資料時，時序裕度最多就少掉這麼多。',
        'Back to step 4: why not wire the clock straight? S to A is 345 µm and 24 ps, S to B is 1000 µm and 200 ps. Delay grows with the square of the length, so A gets the clock 176 ps early, and data passing between A and B can lose that much timing slack.'],
      ['H-Tree 讓近的 A 也繞遠一點。到 A 和到 B 都要走 1、2、3、4 四段：1、2 兩段共用，3、4 兩段各走各的，但一樣長。總長相同，時脈就幾乎同時到達，偏斜 ≈ 0。這裡只算導線，實際還要加緩衝器，一樣要兩邊對稱。',
        'The H-tree sends even the nearby A the long way round. The paths to A and B both consist of arms 1, 2, 3 and 4: they share arms 1 and 2, and arms 3 and 4 are separate but equally long. So the clock arrives at almost the same time and the skew is ≈ 0. Only wires are counted here; the buffers a real tree needs have to be symmetric too.'],
    ],
    ch16: [
      ['第 1 輪從萃取開始。繞線做完，每條線多長、離鄰線多近才確定。萃取工具從版圖算出導線的電阻和線與線之間的電容，寫成 .spef，時序和壓降都要靠它才算得準。',
        'Run 1 starts with extraction. Only after routing is it known how long each wire is and how close its neighbours are. The tool works out the wire resistance and the capacitance between wires and writes them to .spef, which timing and IR drop depend on.'],
      ['接著做三項檢查。STA 和 IR/EM 要讀 .spef，所以得等萃取跑完。DRC/LVS/PERC 直接看版圖，不用等 .spef：間距夠不夠、畫出來的電路和網表是否相同、有沒有 ESD 保護。',
        'Then come the three checks. STA and IR/EM read .spef, so they have to wait for extraction. DRC/LVS/PERC works on the layout itself and need not wait: is the spacing wide enough, does the drawn circuit match the netlist, is the ESD protection there?'],
      ['看第 1 輪這一欄。壓降 6%，IR/EM 通過；DRC、LVS、PERC 都是 0，也通過。WNS 卻是 −35 ps，表示最差的路徑晚了 35 ps 才到。只要有一項不過，就不能投片。',
        'Look at the Run 1 column. IR drop is 6%, so IR/EM passes; DRC, LVS and PERC are all 0, so that gate passes too. But WNS is −35 ps: the worst path arrives 35 ps too late. One failed gate is enough to stop the tape-out.'],
      ['從不過的那一格走到 ECO。做法是只動這條路徑上的一顆元件，把 X1 換成 X4：推力變大，後面的線充電變快，延遲就縮短。其他已經繞好的地方盡量不碰。',
        'The failed result leads to the ECO. Only one cell on that path changes, from X1 to X4: it drives harder, charges the wire behind it faster, and the delay shrinks. The rest of the routed design is touched as little as possible.'],
      ['第 2 輪回到資料庫重新開始。版圖裡多了比較大的 X4，旁邊的接線也跟著改，舊的 .spef 已經對不上。所以要重新萃取，三項檢查也全部重跑，連第 1 輪過了的也一樣。',
        'Run 2 starts again from the database. The layout now holds the larger X4 and the wires next to it have moved, so the old .spef no longer matches. Extraction is repeated, and so are all three checks, including those that passed in Run 1.'],
      ['看第 2 輪這一欄。WNS 變成 +8 ps，最差的路徑也趕上了。壓降仍是 6%，DRC、LVS、PERC 仍是 0，可見換大元件沒有惹出新問題。這次 3 項全過。',
        'Look at the Run 2 column. WNS is now +8 ps, so even the worst path arrives in time. IR drop is still 6% and DRC, LVS and PERC are still 0: the larger cell has caused no new problem. This time all 3 pass.'],
      ['三項在同一輪都通過，設計才交給晶圓廠，以 GDSII 或 OASIS 送去做 OPC 和光罩。光罩做好才發現錯誤，就得重做光罩、重新投片，所以在這之前多跑一輪很值得。',
        'Only a design that passes all three in the same run goes to the foundry, as GDSII or OASIS, for OPC and mask making. An error found once the masks are made means new masks and another tape-out, so one more run before it is well worth it.'],
    ],
    ch17: [
      ['沒有輸入差時，Vin+ = Vin−，M1 與 M2 平分尾電流，各拿 I_SS/2。M4 送進輸出節點的也是 I_SS/2，剛好被 M2 抽走，Vout 不動。兩邊一起上下動時也是這樣：I_SS 固定，電流還是各半，Vout 幾乎不動。',
        'With no input difference, Vin+ = Vin−, and M1 and M2 share the tail current, I_SS/2 each. M4 also feeds I_SS/2 into the output node, M2 draws exactly that much, and Vout stays put. The same holds when both inputs move together: I_SS is fixed, the split stays equal, and Vout hardly moves.'],
      ['Vin+ 升高、Vin− 降低：M1 多拿 Δi。尾電流 I_SS 的總量固定，所以 M2 剛好少拿 Δi。',
        'Vin+ rises and Vin− falls: M1 takes Δi more. The tail current I_SS is fixed, so M2 takes exactly Δi less.'],
      ['M1 的電流都從 M3 來。M3 的閘極接自己的汲極，閘壓會跟著電流調整；M4 的 V_SG 和它相同，所以也送出 I_SS/2 + Δi。',
        'All of M1\'s current comes through M3. Its gate is tied to its own drain, so the gate voltage follows the current. M4 has the same V_SG and therefore also delivers I_SS/2 + Δi.'],
      ['看輸出節點：M4 送進 I_SS/2 + Δi，M2 只抽走 I_SS/2 − Δi。多出來的 2Δi 往輸出流，把 Vout 往上推。',
        'At the output node, M4 delivers I_SS/2 + Δi but M2 draws only I_SS/2 − Δi. The extra 2Δi flows to the output and pushes Vout up.'],
      ['Vout 會升到 ro2 與 ro4 剛好吃下 2Δi 為止，也就是 2Δi × (ro2 || ro4)。把 Δi 的式子代進去，除以輸入差，就得到增益 Av。',
        'Vout rises until ro2 and ro4 absorb the 2Δi, that is by 2Δi × (ro2 || ro4). Put in the Δi formula, divide by the input difference, and the result is the gain Av.'],
      ['類比電路在 PLL 裡的用法，沿迴路走一圈：PFD 比相位，CP 換成電流，LPF 積成 V_ctrl，VCO 依它調頻率，除以 N 再送回去比。細節見 Ch18。',
        'Analog circuits at work in a PLL; once around the loop. The PFD compares phases, the CP turns the result into current, the LPF builds V_ctrl, the VCO sets its frequency from it, and the divider sends F_out / N back. Ch18 has the details.'],
    ],
    ch18: [
      ['溫度升高時，V_BE 往下降，K×V_T×ln(N) 往上升。選好 K 讓兩條斜率抵銷，相加後在高低溫都約 1.20 V，這就是 V_REF。',
        'As temperature rises, V_BE falls and K×V_T×ln(N) climbs. K is chosen so that the slopes cancel: the sum stays near 1.20 V, cold or hot, and that is V_REF.'],
      ['負載突然變重，V_DD 往下掉，分壓後的 FB 就低於 V_REF。誤差放大器拉低 PMOS 的閘壓，電流變大，把 V_DD 拉回設定值。',
        'The load suddenly grows, V_DD sags, and the divided FB falls below V_REF. The error amp lowers the PMOS gate, more current flows, and V_DD returns to its set value.'],
      ['穩住的 V_DD 供電給 VCO。VCO 的頻率會受電源影響：直接接 V_IN，漣波會讓時脈緣忽早忽晚，這就是抖動。LDO 先把漣波壓到百分之一（示意），電源造成的抖動就小得多。',
        'The regulated V_DD feeds the VCO. The supply shifts the VCO frequency: straight from V_IN, the ripple moves the clock edges early and late, which is jitter. The LDO first cuts the ripple to a hundredth (example), so the supply causes far less jitter.'],
      ['VCO 起步太慢，F_fb 的上升緣比 F_ref 晚 0.32 個週期。PFD 在 F_ref 的緣拉高 UP，到 F_fb 的緣才放下，所以脈衝寬度就是落後量。',
        'The VCO starts too slow, and F_fb rises 0.32 of a period after F_ref. The PFD raises UP at the F_ref edge and drops it at the F_fb edge, so the pulse is as wide as the lag.'],
      ['UP 為高的這段時間，CP 把電流 I_cp 灌進 LPF，V_ctrl 往上爬。脈衝結束後，電荷經 R 流進大電容，V_ctrl 回落一些，但仍比原來高。',
        'While UP is high, the CP drives I_cp into the LPF and V_ctrl climbs. After the pulse the charge moves through R into the large capacitor, so V_ctrl drops back a little but stays above where it began.'],
      ['V_ctrl 升高，F_out 變快，除以 N 後的 F_fb 也變快。第二拍還落後更多；等 V_ctrl 高過虛線，F_fb 比 F_ref 快，落後量就一拍拍縮小。',
        'A higher V_ctrl speeds up F_out, and with it F_fb. The second edge still lags more; once V_ctrl is above the dashed line F_fb runs faster than F_ref, and the lag shrinks edge by edge.'],
      ['落後量趨近 0，UP 只剩細細一條，V_ctrl 停在虛線上。F_fb 對齊 F_ref，一個 F_ref 週期裡剛好有 4 個 F_out（N = 4），PLL 鎖定。',
        'The lag nears 0, UP is a sliver, and V_ctrl settles on the dashed line. F_fb lines up with F_ref, exactly 4 cycles of F_out fit into one of F_ref (N = 4), and the PLL is locked.'],
    ],
    ch19: [
      ['取樣保持電路把這一刻的輸入凍結在電容上，V_in 固定為滿刻度的 0.702。接下來五次比較看的是同一個電壓，不會邊比邊變。',
        'The sample-and-hold freezes the input on a capacitor, so V_in stays at 0.702 of full scale. The next five comparisons all see the same voltage instead of a moving one.'],
      ['第 1 次先試一半，V_DAC = 0.5。V_in 比較高，最高位留 1，答案在 0.5 到 1 之間。',
        'Trial 1 starts at half scale, V_DAC = 0.5. V_in is higher, so the top bit stays 1 and the answer lies between 0.5 and 1.'],
      ['第 2 次加上 0.25，V_DAC = 0.75。V_in 比較低，表示加太多，這一位清回 0，範圍縮成 0.5 到 0.75。',
        'Trial 2 adds 0.25, V_DAC = 0.75. V_in is lower, so that was too much: the bit goes back to 0 and the range shrinks to 0.5 to 0.75.'],
      ['第 3 次改加 0.125，V_DAC = 0.625。V_in 比較高，這一位留 1，範圍剩 0.625 到 0.75。',
        'Trial 3 adds 0.125 instead, V_DAC = 0.625. V_in is higher, the bit stays 1, and 0.625 to 0.75 is left.'],
      ['第 4 次再加 0.0625，V_DAC = 0.6875。V_in 還是比較高，這一位留 1，範圍剩 0.6875 到 0.75。',
        'Trial 4 adds another 0.0625, V_DAC = 0.6875. V_in is still higher, the bit stays 1, and 0.6875 to 0.75 is left.'],
      ['第 5 次試 0.71875，V_in 比較低，清為 0。五個位元是 10110，代表 22/32 = 0.6875，和 V_in 相差不到 1 LSB（1/32）。',
        'Trial 5 tries 0.71875; V_in is lower, so the bit is cleared to 0. The five bits read 10110, which stands for 22/32 = 0.6875, less than 1 LSB (1/32) from V_in.'],
      ['換看 SerDes。送出時眼圖是張開的，但通道在 Nyquist 頻率損耗 25 dB，變化最快的訊號只剩約 6% 振幅，前後位元互相拖累，眼圖就閉合了。',
        'Now the SerDes. The eye is open at the transmitter, but the channel loses 25 dB at Nyquist. The fastest pattern keeps only about 6% of its amplitude, neighbouring bits smear into each other, and the eye shuts.'],
      ['接收端的 CTLE 把高頻補回來，DFE 再扣掉前一個位元的拖尾，眼圖重新張開。CDR 回復的時脈對準眼圖中央取樣，離兩側的跳變最遠。',
        'At the receiver the CTLE lifts the high band and the DFE subtracts the tail of the previous bit, so the eye opens again. The CDR clock samples in the middle of the eye, farthest from the transitions.'],
    ],
    ch20: [
      ['先看保持：WL = 0，PG1、PG2 都關著，位元線碰不到裡面的資料。這裡存的是 Q = 0：QB 是 1，讓 PD1 導通，把 Q 拉在 0；Q 是 0，又讓 PU2 導通，把 QB 拉在 1，兩邊互相撐住。變淡的電晶體沒有導通。',
        'Hold first: WL = 0, so PG1 and PG2 are off and the bitlines cannot reach the data. The cell stores Q = 0. With QB at 1, PD1 is on and keeps Q at 0; with Q at 0, PU2 is on and keeps QB at 1. Each side holds the other. The faded transistors are off.'],
      ['讀取：BL 和 BLB 先預充到 1，WL 再升為 1。PG1 一導通，電流就從 BL 經過 PG1、PD1 流到 VSS，BL 的電壓慢慢下降。右邊的 PG2 兩端都是 1，沒有電流，BLB 不動。比較兩條位元線，就知道存的是 0。',
        'Read: BL and BLB are precharged to 1, then WL goes to 1. PG1 turns on and current runs from BL through PG1 and PD1 to VSS, so BL slowly drops. On the right both ends of PG2 are at 1; no current flows and BLB stays put. Comparing the two bitlines tells that the cell holds a 0.'],
      ['讀取時，PG1 把 Q 往上推，PD1 把 Q 往下拉。PD 比 PG 強，Q 只浮起一點，沒到翻轉點，WL 關閉後就回到 0。要是 PG 太強，Q 會照紅色點線衝過翻轉點，讀一次就把 0 變成 1。',
        'During the read PG1 pushes Q up and PD1 pulls it down. PD is stronger than PG, so Q rises only a little, stays below the trip point and returns to 0 when WL closes. With too strong a PG, Q follows the dotted red curve past the trip point, and the read itself turns the 0 into a 1.'],
      ['寫入：現在 Q 存的是 1，要改成 0，所以 BL 拉到 0，BLB 留在 1，WL 升為 1。PG1 把 Q 往 BL 拉，還導通的 PU1 從 VDD 補電流，兩顆互相拉扯。右邊的 PG2 也在推 QB，但 PD2 比較強，只靠它推不過翻轉點。',
        'Write: now Q holds a 1 and should become 0, so BL is driven to 0, BLB stays at 1 and WL goes to 1. PG1 pulls Q toward BL while PU1, still on, feeds current from VDD: a tug-of-war. On the right PG2 pushes QB up as well, but PD2 is stronger, so that alone cannot reach the trip point.'],
      ['PG 比 PU 強，Q 被拉過翻轉點，QB 跟著升高。QB 變成 1 後，PU1 關閉，換成上圖的 PD1 把 Q 拉住，WL 關閉後 Q 仍停在 0。要是 PG 太弱，Q 只會照紅色點線降一點，WL 一關又回到 1，等於沒寫進去。',
        'PG is stronger than PU, so Q is pulled past the trip point and QB rises. With QB at 1, PU1 turns off, PD1 in the cell above holds Q down, and Q stays at 0 after WL closes. With too weak a PG, Q only dips along the dotted red curve and goes back to 1 when WL closes: nothing was written.'],
      ['兩個要求放在一起，強弱順序就是 PD > PG > PU，PG 夾在中間。PG 太強，讀取會翻掉資料；太弱，寫入又改不動。所以六顆電晶體的尺寸要一起決定，不能只調其中一顆。',
        'Together the two demands give the order PD > PG > PU, with PG in the middle. Too strong, and a read flips the data; too weak, and a write fails. So all six transistors are sized together, never one on its own.'],
      ['尺寸定了，佈局還要讓成對的元件一樣強，例如感測放大器的輸入對。製程會沿箭頭方向漸變，格子裡的數字就是偏差。A 和 B 各站一條對角線，總和都是 2，漸變的影響就抵銷了；外圈的 D 則讓 A、B 四周的環境一致。',
        'With the sizes set, the layout has to keep paired devices equally strong, such as the input pair of a sense amplifier. The process drifts along the arrow, and the numbers show the deviation. A and B each take one diagonal, both add up to 2, and the drift cancels. The ring of D gives A and B the same surroundings.'],
    ],
    ch22: [
      ['晶圓還沒切割，探針就直接扎上晶粒的焊墊，由 ATE 測完這片的 100 顆。14 顆不合格，到這裡為止，不送封裝；86 顆合格，繼續往下走。',
        'Before the wafer is cut, probe needles land on the pads of the dies and the ATE tests all 100 on this wafer. 14 fail and stop here, unpackaged; 86 pass and move on.'],
      ['每顆的結果都記在晶圓圖上：實心紅是 HB4，共 8 顆；空心紅是 HB5，共 6 顆。這張圖存成 E-Map 檔案，先交給封測廠。切割之後，就照著它只挑 86 顆良品來封裝。',
        'Every result goes into the wafer map: solid red is HB4, 8 dies, and open red is HB5, 6 dies. The map is saved as an E-Map file and sent ahead to the packaging house, which picks only the 86 good dies after dicing.'],
      ['封裝好的 86 顆要再測一次。切割和接合可能弄傷晶粒，接點也可能沒接好；所以裝進測試座，在全速與高低溫下重新確認封裝後的成品合格。',
        'The 86 finished packages are tested again. Dicing and bonding can damage a die or leave a bad joint, so each finished part goes into a socket and is checked again at full speed and at hot and cold.'],
      ['通過的都算 HB1 良品，再依速度分檔：跑得到頂級頻率的進 SB101，慢一些的進 SB102，降頻出貨。最右邊是封裝後才失效的，送去做失效分析或報廢。圖上畫的顆數只是示意。',
        'Everything that passes is HB1 and is then graded by speed: SB101 reaches the top frequency, SB102 is slower and ships at a lower one. At the far right is what failed after packaging, bound for failure analysis or scrap. The number of packages drawn is only an example.'],
      ['回頭看失效落在哪裡。圍成一圈，先查微影焦距、CMP 和蝕刻；連成一道刮痕，先查晶圓搬運。這片圈起來的 6 顆 HB5 擠在一起，屬於群聚，旁邊測試合格的晶粒也有風險，要求嚴的產品會一起剔除。',
        'Now look at where the dies fail. A ring at the edge points to litho focus, CMP or etch; a scratch points to wafer handling. On this wafer the 6 circled HB5 dies sit together in a cluster. Neighbours that passed are at risk too, and demanding products drop them as well.'],
      ['有些晶粒沒超出規格，數值卻跟同一片的其他晶粒差很多。PAT 用這片晶圓自己的分布算出 ±6σ 界線，紅點落在界線外，就算還在規格內也要剔除，因為它可能帶著小缺陷，用久了才壞。',
        'Some dies meet the spec but measure very differently from the rest of the wafer. PAT draws its ±6σ limits from the distribution of this wafer. The red dot lies outside them and is rejected although it is within spec: it may carry a small defect that only fails later in use.'],
      ['最後算先針測省了什麼。HB1 占 86%，HB4 和 HB5 合計 14%，所以每片 100 顆只要封裝 86 顆。不針測就得 100 顆全部封裝，等最終測試才發現其中 14 次是白做的。',
        'Finally, what probing first saves. HB1 is 86% and HB4 plus HB5 make 14%, so only 86 of 100 dies get packaged. Without probing all 100 would be, and final test would then show that 14 of those packages were wasted.'],
    ],
    ch24: [
      ['每一輪都從狀態開始。EDA 引擎送來上一版佈局，由 GNN 把網表與佈局轉成特徵，再交給代理裡的策略網路。這次的起點 WNS 是 −40 ps，時序還沒達標。',
        'Every turn starts with the state. The latest layout comes in from the EDA run, a GNN turns netlist and layout into features, and these go to the policy network inside the agent. This example starts at a WNS of −40 ps, so timing is not met yet.'],
      ['策略網路看過狀態，選出一個動作，這一輪是把巨集移到邊緣。動作送進 EDA 引擎，真的跑一遍合成、佈局繞線和時序分析。引擎可以同時跑很多組，不必一組一組等。',
        'From the state the policy network picks an action; in this turn it moves the macros to the edge. The EDA engine then really runs synthesis, place and route and timing with it. Many such runs can go in parallel, so there is no waiting for one after the other.'],
      ['引擎交回報告：WNS +8 ps、功耗 98%、面積 100%。三項合成一個成本，這一輪降了 0.090，就是獎勵。代理用獎勵更新策略，以後遇到類似的狀態，就更常選有效的動作。',
        'The engine reports back: WNS +8 ps, power 98%, area 100%. The three are combined into one cost. It fell by 0.090, and that is the reward. The agent updates its policy with it, so in similar states it picks what worked more often.'],
      ['把同一個迴圈一輪輪攤開來看。剛才那一輪就是第 1 輪，成本從 0.880 降到 0.790。第 2 輪把利用率提高到 70%，面積變小，成本再降到 0.773；改善比較少，獎勵也只有 0.017。',
        'The same loop, laid out turn by turn. The one we just followed is turn 1: the cost falls from 0.880 to 0.790. Turn 2 raises utilization to 70%, the area shrinks and the cost drops to 0.773. The gain is smaller, and so is the reward, 0.017.'],
      ['第 3 輪想再縮面積，把利用率加到 74%。面積確實更小，但元件太擠，繞線得繞遠路，WNS 掉到 −60 ps。時序懲罰讓成本升到 0.888，比起點的 0.880 還高，獎勵變成 −0.115。',
        'Turn 3 tries to shrink the area further with 74% utilization. The area does shrink, but the cells are so dense that wires have to detour, and WNS falls to −60 ps. The timing penalty lifts the cost to 0.888, above the 0.880 of the starting point, and the reward is −0.115.'],
      ['負獎勵告訴代理這個方向不好，第 3 輪的佈局就不要了。第 4 輪回到目前最好的第 2 輪，改在非關鍵路徑換上低漏電元件：功耗降到 92%，WNS 剛好是 0，成本 0.748，是四輪裡最低的。',
        'The negative reward tells the agent that this was a bad direction, so the layout of turn 3 is dropped. Turn 4 goes back to turn 2, the best so far, and swaps low-leakage cells into non-critical paths. Power falls to 92%, WNS is exactly 0, and the cost of 0.748 is the lowest of all.'],
      ['這個迴圈只加速後端這一段，整顆晶片還是靠工程師接力。前端交出 RTL/SDC，類比交出 LEF/LIB，後端簽核後以 GDSII 投片。晶片回來量到的結果，再沿著虛線回到前端和類比，用在下一版。',
        'The loop speeds up only the back-end part; the whole chip is still a relay between engineers. The front end hands over RTL/SDC, analog hands over LEF/LIB, and the back end signs off and tapes out with GDSII. What is measured on silicon returns along the dashed lines to the front end and analog, for the next version.'],
    ],
    st02: [
      ['週期 T：a=3、b=5 進來，乘法器在這一拍內算出 15。但 15 只送到 DFF m 的輸入端 D，要等下一個時脈上升緣才會存進去。',
        'Cycle T: a = 3 and b = 5 arrive, and the multiplier works out 15 within the cycle. The 15 only reaches the D input of DFF m; it is stored at the next rising edge.'],
      ['上升緣一到，進入 T+1：m 變成 15。c=4 也在這一拍進來，和 m 同時送進加法器，算出的 19 等在 DFF y 的 D 端。',
        'The rising edge starts T+1 and m becomes 15. c = 4 arrives in this cycle and meets m at the adder; the sum, 19, waits at the D input of DFF y.'],
      ['再一個上升緣，進入 T+2：y 變成 19，也就是 3 × 5 + 4。<= 讓 m 和 y 在同一個緣更新，y 取到的是更新前的 m，所以這筆資料要走兩個緣。',
        'One more rising edge starts T+2 and y becomes 19, which is 3 × 5 + 4. With <=, m and y update at the same edge and y takes the old m, so one sample needs two edges.'],
      ['a、b 要過 DFF m 和 DFF y，延遲 2 週期；c 繞過 DFF m，只過 DFF y，延遲 1 週期。所以 c 要比同一筆的 a、b 晚一拍送入，否則會加到前一筆的乘積。',
        'a and b pass DFF m and DFF y: 2 cycles. c goes around DFF m and passes only DFF y: 1 cycle. So c must arrive one cycle after its own a and b, or it is added to the previous product.'],
      ['T+2 這一拍，乘法器在算第 3 筆的 28，加法器在算第 2 筆的 13，第 1 筆的 19 已經輸出。兩級同時有事做，所以從 T+2 起每週期都有一筆新結果。要是等前一筆算完才送下一筆，兩級會輪流閒著，每 2 週期才有一筆。',
        'In T+2 the multiplier works out 28 for input 3, the adder works out 13 for input 2, and 19 for input 1 is at the output. Both stages are busy, so from T+2 on a new result appears every cycle. If each input waited for the previous result, the stages would take turns idling and give one result per 2 cycles.'],
    ],
    st03: [
      ['C1 的時脈緣：斷言讀的是時脈緣到來前一刻的值。REQ 在這個緣之後才拉高，所以取樣到的還是 0，檢查還沒開始。',
        'Clock edge of C1: an assertion reads the values just before the edge. REQ rises right after it, so the sample is still 0 and no check starts yet.'],
      ['C2 的時脈緣：取樣到 REQ=1，斷言開始計數。##[1:4] 是說往後第 1 到第 4 個緣，也就是 C3 到 C6，至少要有一次取樣到 GNT=1。',
        'Clock edge of C2: REQ is sampled as 1 and the check starts. ##[1:4] means GNT must be sampled as 1 at least once at the next 1 to 4 edges, which are C3 to C6.'],
      ['先看準時的情況：C3 取樣到 0，GNT 在這個緣之後拉高，C4 取樣到 1。這是第 2 次取樣，還在視窗內，這次檢查就在 C4 結束並通過，不用再等 C5、C6。',
        'First the case in time: GNT is sampled as 0 at C3, rises right after that edge and is sampled as 1 at C4. That is sample 2, inside the window, so this check ends at C4 with a pass and no longer waits for C5 and C6.'],
      ['再看逾時的情況。C3、C4、C5：第 1、2、3 拍取樣，GNT 都是 0。這時還不算錯，因為視窗還剩下 C6 這一次機會。',
        'Now the case that times out. C3, C4 and C5: samples 1, 2 and 3 all read GNT = 0. This is not a failure yet, because the window still has one chance left, at C6.'],
      ['C6 的時脈緣：第 4 拍還是 0，視窗用完，斷言當場報錯。REQ 從 C1 拉高到這裡已等了 5 個週期，往回查就查到仲裁器的優先權遮罩。',
        'Clock edge of C6: sample 4 is 0 too, the window is used up and the assertion fails on the spot. REQ has waited 5 cycles since C1, which leads back to the arbiter priority mask.'],
      ['GNT 在 C6 的緣之後才拉高，0xA4 也跟著出來，但檢查已經失敗。只看資料最後有沒有送到，就會漏掉這個錯；斷言抓的是時限。',
        'GNT rises only after the C6 edge and 0xA4 follows, but the check has already failed. Looking only at whether the data arrives would miss this bug; the assertion checks the deadline.'],
      ['程式碼覆蓋率 98%、功能覆蓋率 96%，看起來快收斂了，但 128 條斷言有 1 條失敗，門檻就擋下 RTL 凍結。先修好仲裁器，再重跑 UVM。',
        'Code coverage is 98% and functional coverage 96%, which looks nearly closed, but 1 of 128 assertions fails, so the gate blocks the RTL freeze. Fix the arbiter first, then re-run UVM.'],
    ],
    st04: [
      ['第 1 個緣，移入：SE=1，多工器都選 SI，三個正反器串成一條鏈。Scan_In 的 0 存進 FF1；它最先送入，因為要走到最遠的 FF3。',
        'Edge 1, shift in: with SE = 1 every multiplexer selects SI and the three flip-flops form one chain. FF1 takes the 0 from Scan_In. It goes in first because it has the farthest to go, to FF3.'],
      ['第 2 個緣，移入：每個正反器存入前一級原本的值，所以 0 從 FF1 走到 FF2，同時 FF1 存入 Scan_In 的下一個位元 1。',
        'Edge 2, shift in: each flip-flop takes what the one before it was holding. The 0 moves from FF1 to FF2 while FF1 takes the next bit from Scan_In, a 1.'],
      ['第 3 個緣，移入：FF1、FF2、FF3 = 1、1、0，向量就位。FF1 的 1 也送進組合邏輯，AND 閘兩個輸入都是 1，輸出應該是 1。',
        'Edge 3, shift in: FF1, FF2, FF3 = 1, 1, 0 and the vector is in place. The 1 in FF1 also feeds the logic; both inputs of the AND gate are 1, so its output should be 1.'],
      ['第 4 個緣，擷取：SE=0，多工器改選 D。AND 的輸出被 SA0 卡在 0，這個 0 就存進 FF2。Scan_Out 先送出 FF3 擷取到的 1，比對正確。',
        'Edge 4, capture: SE = 0 and the multiplexers select D. SA0 holds the AND output at 0, so FF2 stores that 0. Scan_Out first shows the 1 captured in FF3, which matches.'],
      ['第 5 個緣，移出：SE 回到 1，鏈又接通。FF2 的 0 移進 FF3，出現在 Scan_Out；ATE 在這一位應該收到 1，實得 0，故障就被抓到了。',
        'Edge 5, shift out: SE is back at 1 and the chain is connected again. The 0 from FF2 moves into FF3 and appears at Scan_Out. The tester expects 1, gets 0, and the fault is caught.'],
      ['第 6 個緣，移出：FF1 擷取的 1 最後出來，比對正確。三位只錯在 FF2，問題就在它前面的邏輯。沒有掃描鏈時，這個 0 只會留在晶片裡，測不到。',
        'Edge 6, shift out: the 1 captured in FF1 comes out last and matches. Only the bit from FF2 is wrong, so the fault is in the logic in front of it. Without a scan chain that 0 would stay inside the chip, unseen.'],
    ],
    st07: [
      ['平面規劃：沿晶片邊緣圍好 VDD / VSS 電源環，再定下 SRAM0、SRAM1 和 PLL 的位置。這些巨集又大又難挪，所以最先擺；巨集外圍的銅色虛線框要淨空，中間的 Core Area 才留給標準元件。',
        'Floorplan: the VDD and VSS rings go around the edge, and SRAM0, SRAM1 and the PLL get their places. These macros are big and hard to move, so they go first. The copper dashed frames around them stay clear; Core Area is left for the cells.'],
      ['擺放：標準元件一列一列排進 Core Area，對齊元件列、互不重疊，也避開 PLL。正反器也在這些元件裡，到這一步才有確定的位置。',
        'Placement: the standard cells fill Core Area row by row, aligned, without overlap and clear of the PLL. The flip-flops are among them, and only now do they have fixed positions.'],
      ['為什麼要先做 (1)？左邊的電源軌和巨集都已就位，元件一擺就接得上 VDD、VSS，也避得開 SRAM。右邊先擺元件：沒有電源可接，後來的 SRAM 又壓在紅色元件上，這幾個只能重擺。',
        'Why (1) first? On the left, rails and macro are in place, so the cells connect to VDD and VSS and stay clear of the SRAM. On the right the cells came first: they have no rails, and the SRAM that follows lands on the red ones, which have to be placed again.'],
      ['時脈樹：從 PLL 出發，綠線一再對分，接到八個端點。加框的兩條路徑往不同方向走，線長卻一樣，所以時脈幾乎同時到，偏斜小於 15 ps。途中的三角形是時脈緩衝器。',
        'Clock tree: from the PLL the green wire keeps splitting in half until it reaches eight end points. The two outlined paths go different ways but are equally long, so the clock arrives almost together, with less than 15 ps of skew. The triangles on the way are clock buffers.'],
      ['為什麼要先做 (2)？左邊的正反器已經定位，每條分支才能做成等長。右邊先長時脈樹，正反器後來被移走（虛線框是原來的位置），只好拉出紅色的長線去接；時脈比別人晚到，偏斜就變大。',
        'Why (2) first? On the left the flip-flops are already in place, so the branches can be made equally long. On the right the tree came first and one flip-flop moved afterwards (the dashed box is where it was). The long red wire has to reach it, its clock arrives later than the others, and skew grows.'],
      ['繞線：最後才接訊號線。深色細線只走橫向，淺色粗線只走直向，分屬不同金屬層，轉彎就要用方塊標示的貫孔換層。加框的這條從 SRAM0 往下接到標準元件，換了兩次層。',
        'Routing: the signal wires come last. The thin dark lines run only across and the thick light ones only up and down, on different metal layers, so every turn needs a via, drawn as a square. The outlined net runs from SRAM0 down to a standard cell and changes layer twice.'],
      ['為什麼要先做 (3)？左邊的時脈先占到筆直的軌道，訊號線改走剩下的就好。右邊的訊號線先塞滿中間，時脈只能繞遠，到得更晚。每一步都要用到前一步的結果，所以順序不能顛倒。',
        'Why (3) first? On the left the clock takes a straight track and the signals use what is left. On the right the signals have filled the middle, and the clock needs a long detour that delays it. Each step builds on the one before, so the order cannot be reversed.'],
    ],
    st10: [
      ['晶圓還沒切割，測試機就先用探針逐顆測試裸晶。69 顆裡有 6 顆紅色的失效，其餘 63 顆可用，良率 91.3%。銅色框的兩顆只是速度慢一級，仍算良品。',
        'Before the wafer is cut, the tester probes every die. Of 69 dies, 6 fail (red) and 63 are usable, a yield of 91.3%. The two with a copper outline are only a speed grade slower and still pass.'],
      ['只有測過的良裸晶（KGD）才送去封裝。深綠色這顆沿著箭頭進到封裝裡，就是左上方的 SoC 運算晶片。',
        'Only dies that passed, the known-good dies (KGD), go to packaging. Follow the dark green one along the arrow: in the package it is the SoC logic die at the upper left.'],
      ['SoC 和 HBM3E 並排放在矽中介層上，HBM PHY 就靠標著 RDL 的這段短線連到記憶體。再往下，中介層用 TSV 接到 ABF 基板。接點一層比一層大、間距也更寬，最底下的錫球才大到能焊上電路板。',
        'SoC and HBM3E sit side by side on the silicon interposer, and the short link marked RDL connects the HBM PHY to the memory. Below, TSVs lead through the interposer to the ABF substrate. The joints get larger and farther apart layer by layer, until the balls at the bottom are big enough to solder to a circuit board.'],
      ['封裝成品再上測試機，每一格用一組電壓和頻率跑一次，P 是通過、F 是失敗。電壓愈低，電晶體愈慢，能跑的頻率也愈低：每降 0.05 V 就少 0.3 GHz。紅線是通過與失敗的分界，也就是時序極限牆。',
        'The packaged part goes back on the tester. Each square is one run at one voltage and frequency: P passes, F fails. At lower voltage transistors switch more slowly, so each 0.05 V less costs 0.3 GHz. The red line between P and F is the setup wall.'],
      ['加粗框的那一格是工作點：0.80 V、2.2 GHz。往右加 0.3 GHz，或往下減 0.05 V，這兩個虛線小框都還通過；再多一格就撞牆。這就是留給電壓波動和溫度變化的裕度。測試通過後，成品才裝上主機板。',
        'The square in the thick frame is the operating point, 0.80 V and 2.2 GHz. Go 0.3 GHz right or 0.05 V down, to the dashed squares, and the part still passes; one more square hits the wall. That margin covers supply dips and temperature changes. Only after passing is the part mounted on the board.'],
      ['回頭看失效的裸晶。晶圓測試已經抓到它，切割後直接丟掉，損失就只有這 1 顆。HBM、中介層和基板都還沒用上，可以留給下一顆良裸晶。',
        'Back to a die that failed. The wafer test caught it, so it is thrown away after cutting and the loss is this 1 die. HBM, interposer and substrate have not been used yet and wait for the next good die.'],
      ['要是沒挑出來就封裝呢？壞的還是只有這 1 顆，但封好就拆不開了，好的 HBM、中介層和基板都得一起報廢。所以一定要在封裝前，先在晶圓上挑出良裸晶。',
        'And if it is packaged anyway? There is still only 1 bad die, but the finished package cannot be taken apart, so the good HBM, interposer and substrate are scrapped with it. That is why the good dies are picked on the wafer, before packaging.'],
    ],
  };

  const COPY = {
    zh: { start: '逐步看這張圖', intro: (n) => `共 ${n} 步，圖上會標出每一步發生的地方。`, prev: '上一步', next: '下一步', all: '看全圖', bar: '逐步看圖', list: '逐步說明' },
    en: { start: 'Step through this figure', intro: (n) => `${n} steps, each marked on the figure.`, prev: 'Previous', next: 'Next', all: 'Show all', bar: 'Step through the figure', list: 'Step by step' },
  };

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /**
   * Puts the step bar above a figure, where it stays in view while a tall drawing scrolls.
   * @param {string} figureId Key of STEPS.
   * @param {string} figureHtml The figure with its wide and phone drawings.
   * @param {string} lang 'zh' | 'en'.
   * @return {string} The figure alone when it has no steps.
   */
  function wrap(figureId, figureHtml, lang) {
    const steps = STEPS[figureId];
    if (!steps) return figureHtml;
    const t = COPY[lang === 'en' ? 'en' : 'zh'];
    const items = steps.map(([zh, en]) => `<li>${esc(lang === 'en' ? en : zh)}</li>`).join('');
    return `<div class="fig-stepped" data-at="0">
      <div class="fig-steps" role="group" aria-label="${esc(t.bar)}">
        <div class="fig-steps-nav">
          <button type="button" class="btn-outline fig-steps-start" data-fig-go="next">${esc(t.start)}</button>
          <button type="button" class="btn-outline" data-fig-go="prev">${esc(t.prev)}</button>
          <span class="fig-steps-count tabular-nums"></span>
          <button type="button" class="btn-outline" data-fig-go="next">${esc(t.next)}</button>
          <button type="button" class="btn-outline fig-steps-all" data-fig-go="all">${esc(t.all)}</button>
        </div>
        <p class="fig-steps-text" aria-live="polite" data-intro="${esc(t.intro(steps.length))}">${esc(t.intro(steps.length))}</p>
        <p class="fig-steps-list-title">${esc(t.list)}</p>
        <ol class="fig-steps-list">${items}</ol>
      </div>
      ${figureHtml}
    </div>`;
  }

  /** Brings the marked parts into the space below the bar; the top of them when they do not fit. */
  function reveal(box, bar) {
    const svg = Array.from(box.querySelectorAll('svg[role="img"]')).find((s) => s.getClientRects().length);
    if (!svg) return;
    const scene = svg.querySelectorAll('[data-only]:not([display]) > [data-scene]');
    const added = scene.length ? scene : svg.querySelectorAll('[data-only]:not([display])');
    const rects = Array.from(added.length ? added : svg.querySelectorAll('[data-step]:not(.is-off)'), (el) => el.getBoundingClientRect());
    if (!rects.length) return;
    const head = document.querySelector('.app-header');
    const from = (head ? Math.max(0, head.getBoundingClientRect().bottom) : 0) + bar.offsetHeight + 16;
    const to = global.innerHeight - 12;
    const top = Math.min(...rects.map((r) => r.top));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    if (top >= from && bottom <= to) return;
    const tooTall = bottom - top > to - from;
    // A reader who has scrolled to the waveform stays there when the step marks something in it
    if (tooTall && rects.some((r) => r.top >= from && r.bottom <= to)) return;
    const move = tooTall || top < from ? top - from : bottom - to;
    global.scrollBy({ top: move, behavior: global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /**
   * @param {!Element} box The .fig-stepped element.
   * @param {number} at Step to show, 0 for the whole figure.
   */
  function show(box, at) {
    const bar = box.querySelector('.fig-steps');
    const items = bar.querySelectorAll('li');
    const isOn = (el, name) => el.getAttribute(name).split(' ').includes(String(at));
    box.dataset.at = String(at);
    box.querySelectorAll('[data-step]').forEach((el) => el.classList.toggle('is-off', at > 0 && !isOn(el, 'data-step')));
    box.querySelectorAll('[data-only]').forEach((el) => {
      if (isOn(el, 'data-only')) el.removeAttribute('display');
      else el.setAttribute('display', 'none');
    });
    const text = bar.querySelector('.fig-steps-text');
    text.textContent = at ? items[at - 1].textContent : text.dataset.intro;
    if (at) text.insertAdjacentHTML('afterbegin', `<span class="sr-only">${at} / ${items.length}: </span>`);
    bar.querySelector('.fig-steps-count').textContent = `${at} / ${items.length}`;
    const [start, prev, next] = bar.querySelectorAll('button');
    const hadFocus = bar.contains(document.activeElement);
    prev.disabled = at === 1;
    next.disabled = at === items.length;
    // The button that was pressed may just have gone
    if (hadFocus && (document.activeElement.disabled || !document.activeElement.getClientRects().length || document.activeElement === document.body)) {
      (at === 0 ? start : at === items.length ? prev : next).focus({ preventScroll: true });
    }
  }

  const shownBoxes = () => Array.from(document.querySelectorAll('.fig-stepped')).filter((box) => box.getClientRects().length);

  /** @return {!Array<number>} Step of each figure in view order, for resume() after the view is drawn again. */
  function places() {
    return shownBoxes().map((box) => Number(box.dataset.at));
  }

  function resume(steps) {
    shownBoxes().forEach((box, i) => { if (steps[i]) show(box, steps[i]); });
  }

  if (global.document && global.document.addEventListener) {
    const move = (el, how) => {
      const box = el.closest('.fig-stepped');
      const last = box.querySelectorAll('.fig-steps li').length;
      const at = Number(box.dataset.at);
      const next = how === 'all' ? 0 : Math.min(last, at + (how === 'next' ? 1 : -1));
      if (next < 1 && how !== 'all') return;
      show(box, next);
      if (next) reveal(box, box.querySelector('.fig-steps'));
    };
    document.addEventListener('click', (ev) => {
      const btn = ev.target.closest && ev.target.closest('[data-fig-go]');
      if (btn) move(btn, btn.dataset.figGo);
    });
    document.addEventListener('keydown', (ev) => {
      const how = { ArrowRight: 'next', ArrowLeft: 'prev' }[ev.key];
      const btn = how && !ev.altKey && !ev.ctrlKey && !ev.metaKey && ev.target.closest && ev.target.closest('[data-fig-go]');
      if (!btn) return;
      ev.preventDefault();
      move(btn, how);
    });
  }

  global.IcFigureSteps = { STEPS, wrap, places, resume };
}(typeof window !== 'undefined' ? window : globalThis));
