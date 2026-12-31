/**
 * @fileoverview The one thing to take from each figure, shown as a sentence above the drawing. Words
 * written as [tone|word] carry the colour that the same thing has in the drawing, so the sentence also
 * says where to look. Wide and phone drawings, paper and the plain pages share it.
 */
(function initFigurePointsModule(global) {
  'use strict';

  /** Figure id ('ch01', 'ch06b' for the extra figure, 'st01', 'home', 'tc-frontend') -> [Chinese, English]. */
  const POINTS = {
    ch01: ['[blue|IC 設計公司]交出 GDSII 就算投片；製造端的良率資料沿著 [copper|DTCO 回饋]回來，下一版才改得對。',
      'The [blue|fabless company] tapes out by handing over GDSII. Yield data comes back along the [copper|DTCO loop], which is how the next version gets better.'],
    ch02: ['先看運算密度：密度低的 [copper|GEMV] 卡在記憶體頻寬，密度高的 [blue|GEMM] 卡在算力上限，兩者要用不同的方法加速。',
      'Look at arithmetic intensity first: [copper|GEMV] is held back by memory bandwidth, [blue|GEMM] by peak compute, so each needs a different fix.'],
    ch03: ['[blue|CPU、NPU、GPU] 最後都擠向同一組 DDR5 / HBM3；資料在 L3 / SLC 就找得到，才不必每次都去搶記憶體頻寬。',
      '[blue|CPU, NPU and GPU] all end up at the same DDR5 / HBM3. Each hit in the L3 / SLC is one access that does not compete for memory bandwidth.'],
    ch04: ['[blue|軟體]在虛擬平台上就能開工，不必等晶片回來；[copper|效能剖析]趁投片前回饋，硬體還改得動。',
      '[blue|Software] starts on the virtual platform instead of waiting for silicon, and [copper|profiling results] arrive while the hardware can still change.'],
    ch05: ['時脈能跑多快，由兩級暫存器之間[copper|最慢的那條路徑]決定；其他邏輯再快也沒有幫助。',
      'The [copper|slowest path] between two registers sets the clock speed. Making any other logic faster does not help.'],
    ch06: ['有相依的指令多半靠[blue|前遞]就能接上；只有緊接在 lw 後面、馬上要用那筆資料的指令，必須[copper|停一拍]。',
      '[blue|Forwarding] covers most dependent instructions. Only one that needs the result of the lw right before it has to [copper|wait one cycle].'],
    ch06b: ['上游晚一拍才知道下游停了，所以要多準備一格 [copper|Skid FF]，接住已經送出來的那一筆。',
      'The upstream side learns about a stall one cycle late, so a spare [copper|Skid FF] catches the item that is already on its way.'],
    ch07: ['單一位元用兩級正反器同步；多位元指標先轉成[green|格雷碼]，一次只變一個位元，取樣取到新值或舊值都不會錯。',
      'Two flip-flops synchronize a single bit. A multi-bit pointer goes to [green|Gray code] first: only one bit changes at a time, so sampling the old or the new value is safe either way.'],
    ch08: ['斷電要照順序：先[blue|隔離]輸出、再存資料，最後才關 [copper|VVDD]；復電時順序相反。',
      'Power-down has an order: [blue|isolate] the outputs, save the state, and only then switch off [copper|VVDD]. Power-up runs the other way round.'],
    ch09: ['不用靠人盯波形：[blue|激勵]送進去，[green|Scoreboard] 自動比對輸出，[copper|覆蓋率]指出還有哪裡沒測到。',
      'Nobody has to watch waveforms: [blue|stimulus] goes in, the [green|scoreboard] checks what comes out, and [copper|coverage] shows what has not been tested yet.'],
    ch10: ['隨機測試跑久了，覆蓋率就上不去；剩下的[copper|缺口]要靠調整約束和定向補測，才到得了[green|簽核門檻]。',
      'Random tests stop finding new cases after a while. Tuned constraints and directed tests close the remaining [copper|gap] to the [green|signoff target].'],
    ch11: ['形式驗證不抽樣，而是檢查所有可達狀態：成立就[green|證明通過]，不成立就給出一條走到錯誤的[red|反例波形]。',
      'Formal verification checks every reachable state instead of sampling: the property is [green|proven], or you get a [red|counterexample] that leads to the failure.'],
    ch12: ['掃描鏈把晶片裡的正反器串成一條移位暫存器：[blue|移入]測試值、[copper|擷取]一拍，再[blue|移出]來比對。',
      'A scan chain strings the flip-flops into one shift register: [blue|shift in] a test pattern, [copper|capture] for one cycle, then [blue|shift out] and compare.'],
    ch13: ['同一條式子，換上[copper|更快或更大的元件]，時序就從[red|不過]變成[green|通過]，代價是面積和漏電流。',
      'Same equation, but with [copper|faster or larger cells] the timing goes from [red|failing] to [green|met], at the cost of area and leakage.'],
    ch14: ['資料換值的時刻，要晚於[copper|保持時間]、早於[copper|建立時間]；兩邊剩下的[green|裕度]都不能小於 0。',
      'Data has to change after the [copper|hold time] and before the [copper|setup time]. The [green|slack] left on either side must not drop below zero.'],
    ch15: ['先定好[copper|電源網]和[blue|巨集]的位置，再用 H-Tree 讓[green|時脈]同時走到每個角落。',
      'Fix the [copper|power mesh] and the [blue|macros] first, then use an H-tree so that the [green|clock] reaches every corner at the same time.'],
    ch16: ['[blue|寄生萃取]要先跑完，時序和壓降才有得算；[green|三道門檻]全部通過才能投片，有一項不過就走 [copper|ECO]。',
      '[blue|Parasitic extraction] comes first because timing and IR drop are calculated from it. All [green|three gates] must pass before tape-out; any failure goes through an [copper|ECO].'],
    ch17: ['差動對放大的是兩個輸入的差：多出來的[blue|電流 2Δi] 從 Vout 流出，兩邊一起變動的雜訊則大致抵銷。',
      'A differential pair amplifies the difference between its inputs: the extra [blue|current, 2Δi,] leaves through Vout, while noise common to both sides mostly cancels.'],
    ch18: ['PLL 靠回授鎖定：[green|F_fb] 落後多久，[blue|UP 脈衝]就有多寬，一路推到兩個時脈緣對齊為止。',
      'A PLL locks through feedback: the [blue|UP pulse] lasts as long as [green|F_fb] lags, and keeps pushing until the two clock edges line up.'],
    ch19: ['ADC 每比較一次，[copper|搜尋範圍]就減半；SerDes 則靠[blue|等化]，把被通道弄糊的眼圖重新打開。',
      'Each ADC comparison halves the [copper|search range]. In a SerDes, [blue|equalization] reopens the eye that the channel has closed.'],
    ch20: ['PG 的強弱要剛好：讀取時比 PD 弱，[blue|Q] 才不會翻掉；寫入時比 PU 強，[blue|Q] 才改得動。',
      'PG has to be just strong enough: weaker than PD in a read, so [blue|Q] does not flip, and stronger than PU in a write, so [blue|Q] does.'],
    ch21: ['越往上，接點越密：C4 間距約 130 µm，混合鍵合不到 9 µm。[blue|小晶片之間的訊號]走中介層，不必繞出封裝。',
      'Joints get denser toward the top: about 130 µm for C4, under 9 µm for hybrid bonds. [blue|Signals between dies] cross the interposer and never leave the package.'],
    ch22: ['先在晶圓上挑掉[red|壞晶粒]再封裝，才不會浪費封裝成本；失效的[red|分布形狀]也能指出該查哪一道製程。',
      'Rejecting [red|bad dies] on the wafer saves the cost of packaging them, and the [red|shape of the failures] hints at which process step to check.'],
    ch23: ['看失效的形狀：[red|階梯狀邊界]是 Setup，升壓就能跑更快；[copper|整列都失效]是 Hold，降頻也救不回來。',
      'Read the shape of the failures: a [red|staircase edge] is setup, and more voltage buys speed; a [copper|whole failing row] is hold, and a slower clock does not fix it.'],
    ch24: ['AI-EDA 把調參數變成迴圈：[blue|動作]送進工具，[copper|獎勵]回到代理。工程師之間則靠交接檔案一路接力到投片。',
      'AI-EDA turns parameter tuning into a loop: [blue|actions] go to the tools and the [copper|reward] returns to the agent. Engineers pass handoff files along until tape-out.'],

    st01: ['面積和功耗都先留 12.5% 裕度，剩下的才分給各模組；[blue|NPU] 拿最多，占面積 30%、功耗 38.5%。',
      'Area and power each keep a 12.5% margin before the blocks get their share. The [blue|NPU] takes the most: 30% of the area and 38.5% of the power.'],
    st02: ['兩行 <= 就是兩級暫存器：a × b 在[copper|第 1 級]，加 c 在[blue|第 2 級]，a、b 進來後要兩個週期才有結果。',
      'Two <= lines are two register stages: a × b in [copper|stage 1], plus c in [blue|stage 2], so the result follows a and b by two cycles.'],
    st03: ['斷言規定 GNT 要在 4 個週期內回應；沒等到，就在[red|出錯的那一拍]報錯，不必事後翻找波形。',
      'The assertion gives GNT 4 cycles to answer. When it does not, the failure is reported in the [red|very cycle] it happens, with no waveform hunting afterwards.'],
    st04: ['沒有掃描鏈，晶片內部的故障從腳位看不到；接成[blue|掃描鏈]後，[red|錯的那個 0] 就能一拍一拍移出來。',
      'Without scan, a fault inside the chip cannot be seen from the pins. With a [blue|scan chain], the [red|wrong 0] shifts out one cycle at a time.'],
    st05: ['功能不變，閘變少：[blue|AND] 換成一顆 NAND2，[copper|反相器和 OR] 併成另一顆，3 個閘只剩 2 顆。',
      'Same function, fewer gates: the [blue|AND] becomes one NAND2, the [copper|inverter and the OR] merge into another, and 3 gates turn into 2.'],
    st06: ['同一條路徑，換 LVT 元件並放大緩衝器，延遲少 80 ps，裕度就從 [red|−45 ps] 變成 [green|+35 ps]。',
      'Same path, but LVT cells and a larger buffer take 80 ps off the delay, moving the slack from [red|−45 ps] to [green|+35 ps].'],
    st07: ['順序不能顛倒：先定[copper|電源]和巨集，再擺[blue|標準元件]，接著長出[green|時脈樹]，最後才繞線。',
      'The order matters: [copper|power] and macros first, then [blue|standard cells], then the [green|clock tree], and routing last.'],
    st08: ['三項檢查各抓一種錯：DRC 抓畫得太近，LVS 抓接錯線，IR Drop 抓[red|供電不足]；要[green|全部通過]才算簽核。',
      'Each check catches its own kind of error: DRC spacing, LVS wrong connections, IR drop [red|weak supply]. Signoff needs [green|all of them clean].'],
    st09: ['A、B 交叉擺放，兩者的[green|質心重合]，[red|製程梯度]造成的誤差就會正負相消。',
      'Placing A and B crosswise gives them the [green|same centroid], so the errors from the [red|process gradient] cancel.'],
    st10: ['先在晶圓上挑出[green|良裸晶]再封裝，封裝好再用 Shmoo 找出[red|跑不動的邊界]。',
      'Pick the [green|known-good dies] on the wafer before packaging, then use a Shmoo plot to find the [red|edge where the part stops working].'],

    home: ['[blue|前端]把設計交給[green|後端]實作，SIGNOFF 是投片前的最後一關；問題留到矽後才發現，就要改版重投，從頭再走一次。',
      'The [blue|front end] hands the design to the [green|back end], and SIGNOFF is the last gate before tape-out. A problem found in silicon means a respin and another trip through the flow.'],
    'tc-frontend': ['同一份 [blue|RTL] 同時跑三種驗證，找到錯就退回修改；[green|合成]後再用 LEC 確認功能沒有變。',
      'The same [blue|RTL] goes through three kinds of verification at once, and errors send it back. After [green|synthesis], LEC confirms that the function is unchanged.'],
    'tc-backend': ['寄生萃取先產生 [blue|.spef]，時序和壓降才能計算；全部通過 [green|SIGNOFF] 才能交付，否則走 ECO 修正。',
      'Extraction writes the [blue|.spef] that timing and IR drop are calculated from. Everything must pass [green|SIGNOFF] before delivery; the rest goes back as an ECO.'],
    'tc-advanced': ['製程越先進，[copper|強制門禁]越多：28nm 以上 0 項，16–7nm 有 2 項，5–3nm 有 5 項，2nm 則 6 項全部強制。',
      'The more advanced the node, the more [copper|mandatory gates]: none at 28nm and above, 2 at 16–7nm, 5 at 5–3nm, and all 6 at 2nm.'],
  };

  const LABEL = { zh: '重點', en: 'Key point' };

  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * @param {string} figureId Key of POINTS.
   * @param {string} lang 'zh' | 'en'.
   * @return {string} The sentence as a paragraph, or an empty string.
   */
  function render(figureId, lang) {
    const pair = POINTS[figureId];
    if (!pair) return '';
    const isEn = lang === 'en';
    const body = esc(pair[isEn ? 1 : 0]).replace(/\[(\w+)\|([^\]]+)\]/g, '<b class="fig-point-$1">$2</b>');
    return `<p class="fig-point"><span class="fig-point-label">${LABEL[isEn ? 'en' : 'zh']}</span>${body}</p>`;
  }

  global.IcFigurePoints = { POINTS, render };
}(typeof window !== 'undefined' ? window : globalThis));
