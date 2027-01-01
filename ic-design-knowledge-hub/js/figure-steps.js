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
      ['時脈樹：從 PLL 出發，綠線一再對分，接到八個端點。加框的兩條路徑往不同方向走，線長卻一樣，所以時脈幾乎同時到，偏斜小於 15 ps。',
        'Clock tree: from the PLL the green wire keeps splitting in half until it reaches eight end points. The two outlined paths go different ways but are equally long, so the clock arrives almost together, with less than 15 ps of skew.'],
      ['為什麼要先做 (2)？左邊的正反器已經定位，每條分支才能做成等長。右邊先長時脈樹，正反器後來被移走，只好拉出紅色的長線去接；時脈比別人晚到，偏斜就變大。',
        'Why (2) first? On the left the flip-flops are already in place, so the branches can be made equally long. On the right the tree came first and one flip-flop moved afterwards. The long red wire has to reach it, its clock arrives later than the others, and skew grows.'],
      ['繞線：最後才接訊號線。深藍只走橫向，淺藍只走直向，分屬不同金屬層，轉彎就要用方塊標示的貫孔換層。加框的這條從 SRAM0 往下接到標準元件，換了兩次層。',
        'Routing: the signal wires come last. Dark blue runs only across and light blue only up and down, on different metal layers, so every turn needs a via, drawn as a square. The outlined net runs from SRAM0 down to a standard cell and changes layer twice.'],
      ['為什麼要先做 (3)？左邊的時脈先占到筆直的軌道，訊號線改走剩下的就好。右邊的訊號線先塞滿中間，時脈只能繞遠，到得更晚。每一步都要用到前一步的結果，所以順序不能顛倒。',
        'Why (3) first? On the left the clock takes a straight track and the signals use what is left. On the right the signals have filled the middle, and the clock needs a long detour that delays it. Each step builds on the one before, so the order cannot be reversed.'],
    ],
    st10: [
      ['晶圓還沒切割，測試機就先用探針逐顆測試裸晶。69 顆裡有 6 顆紅色的失效，其餘 63 顆可用，良率 91.3%。銅色框的兩顆只是速度慢一級，仍算良品。',
        'Before the wafer is cut, the tester probes every die. Of 69 dies, 6 fail (red) and 63 are usable, a yield of 91.3%. The two with a copper outline are only a speed grade slower and still pass.'],
      ['只有測過的良裸晶（KGD）才送去封裝。深綠色這顆沿著箭頭進到封裝裡，就是左上方的 SoC 運算晶片。',
        'Only dies that passed, the known-good dies (KGD), go to packaging. Follow the dark green one along the arrow: in the package it is the SoC logic die at the upper left.'],
      ['SoC 和 HBM3E 並排放在矽中介層上，HBM PHY 就靠 RDL 這段藍色短線連到記憶體。再往下，中介層用 TSV 接到 ABF 基板。接點一層比一層大、間距也更寬，最底下的錫球才大到能焊上電路板。',
        'SoC and HBM3E sit side by side on the silicon interposer, and the short blue RDL link connects the HBM PHY to the memory. Below, TSVs lead through the interposer to the ABF substrate. The joints get larger and farther apart layer by layer, until the balls at the bottom are big enough to solder to a circuit board.'],
      ['封裝成品再上測試機，每一格用一組電壓和頻率跑一次，P 是通過、F 是失敗。電壓愈低，電晶體愈慢，能跑的頻率也愈低：每降 0.05 V 就少 0.3 GHz。紅線就是這道時序極限牆。',
        'The packaged part goes back on the tester. Each square is one run at one voltage and frequency: P passes, F fails. At lower voltage transistors switch more slowly, so each 0.05 V less costs 0.3 GHz. The red line is this setup wall.'],
      ['藍框是工作點：0.80 V、2.2 GHz。往右加 0.3 GHz，或往下減 0.05 V，這兩個虛線小框都還通過；再多一格就撞牆。這就是留給電壓波動和溫度變化的裕度。測試通過後，成品才裝上主機板。',
        'The blue frame is the operating point, 0.80 V and 2.2 GHz. Go 0.3 GHz right or 0.05 V down, to the dashed squares, and the part still passes; one more square hits the wall. That margin covers supply dips and temperature changes. Only after passing is the part mounted on the board.'],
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
    const added = svg.querySelectorAll('[data-only]:not([display])');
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
