(async function () {
    // 工具函數：延遲
    const delay = ms => new Promise(res => setTimeout(res, ms));

    // 工具函數：移除 HTML 註解後判斷內容是否為空
    function hasContent(span) {
        const cleaned = span.innerHTML.replace(/<!--[\s\S]*?-->/g, '').trim();
        return cleaned.length > 0;
    }

    // 發出提示音
    function beep() {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.5);
    }

    // 檢查驗證碼滑塊是否出現，若是則自動拖拉至右側 80% 位置
    async function checkAndSolveCaptcha() {
        const captchaLayer = document.querySelector('.captchSliderLayer');
        if (!captchaLayer) return;

        const style = window.getComputedStyle(captchaLayer);
        if (style.display !== 'block') return;

        beep();

        // console.log('偵測到驗證碼滑塊，嘗試自動拖拉...');

        // const sliderMask = document.querySelector('.sliderMask');
        // if (!sliderMask) {
        //     console.warn('找不到 class=sliderMask 的元素！');
        //     return;
        // }

        // const sliderBtn = sliderMask.querySelector('.slider');
        // if (!sliderBtn) {
        //     console.warn('在 .sliderMask 內找不到 .slider！');
        //     return;
        // }

        // const sliderBar = document.querySelector('.sliderbg') || document.getElementById('sliderbg');
        // if (!sliderBar) {
        //     console.warn('找不到 sliderbg 的元素！');
        //     return;
        // }
        // const maskRect = sliderBar.getBoundingClientRect();
        // const targetX = maskRect.left + maskRect.width * 0.8;

        // const sliderBtnRect = sliderBtn.getBoundingClientRect();
        // const startX = sliderBtnRect.left + sliderBtnRect.width / 2;
        // const startY = sliderBtnRect.top + sliderBtnRect.height / 2;

        // // 模擬拖拉：mousedown → mousemove → mouseup
        // sliderBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, clientX: startX, clientY: startY }));
        // await delay(50);

        // const steps = 20;
        // for (let i = 1; i <= steps; i++) {
        //     const currentX = startX + (targetX - startX) * (i / steps);
        //     document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: currentX, clientY: startY }));
        //     await delay(20);
        // }

        // document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: targetX, clientY: startY }));
        // console.log(`驗證碼滑塊已拖拉至 80% 位置 (x=${targetX.toFixed(1)})`);

        await delay(500);
    }

    // Step 1: 從 #SeatGradeInfo > #GradeDetail 取得所有區域編號
    const seatGradeInfo = document.getElementById('SeatGradeInfo');
    if (!seatGradeInfo) {
        alert('找不到 id=SeatGradeInfo 的元素！');
        return;
    }
    const gradeDetail = seatGradeInfo.querySelector('#GradeDetail');
    if (!gradeDetail) {
        alert('在 #SeatGradeInfo 內找不到 id=GradeDetail 的元素！');
        return;
    }

    const anchorLinks = seatGradeInfo.querySelectorAll('li a');
    const zoneIds = [];

    anchorLinks.forEach(a => {
        // innerHTML 格式如 "005 Side"，取前三碼數字
        const match = a.innerHTML.trim().match(/^(\d+)/);
        if (match) {
            const zoneId = match[1].padStart(3, '0');
            if (!zoneIds.includes(zoneId)) {
                zoneIds.push(zoneId);
            }
        }
    });

    console.log('偵測到的區域：', zoneIds);

    if (zoneIds.length === 0) {
        alert('沒有找到任何區域！');
        return;
    }

    // Step 2: 逐一切換區域並點選有座位的 span
    for (const zoneId of zoneIds) {
        console.log(`切換到區域：${zoneId}`);
        fnBlockSeatUpdate('', '', zoneId);

        // 等待畫面更新（視網站速度可調整）
        await delay(550);
        await checkAndSolveCaptcha();

        // Step 3: 掃描所有 class=SeatR 的 span
        const seats = document.querySelectorAll('span.SeatR');
        console.log(`區域 ${zoneId} 共找到 ${seats.length} 個 SeatR span`);

        let clicked = 0;
        for (const span of seats) {
            if (hasContent(span)) {
                span.click();
                clicked++;
                await checkAndSolveCaptcha();
            }
        }

        console.log(`區域 ${zoneId} 點擊了 ${clicked} 個有效座位`);
    }

    // Step 4: 完成，發出提示音
    console.log('✅ 全部區域掃描完成！');
    beep();
})();
