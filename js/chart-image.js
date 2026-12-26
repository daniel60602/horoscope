/**
 * 柳絮命理顧問 — 八字命盤高清長圖繪製與分享模組 (純前端 Canvas 2D 零依賴)
 * 支援 Retina 高解析度輸出、手機原生 Web Share API (直接轉傳 LINE) 與長按儲存圖片
 */
(function (root) {
  'use strict';

  const COLORS = {
    bgOuter: '#fbf9fe',
    border: '#b598d0',
    headerBg: '#f2e9f7',
    bodyBg: '#f6fbff',
    textMain: '#501a8c',
    textMuted: '#6e4f9e',
    textPurple: '#800080',
    textPink: '#d410a4',
    highlightBg: '#fff0f5',
    highlightBorder: '#e03131',
    wuxing: {
      '火': '#e02424',
      '土': '#8b4513',
      '金': '#e68a00',
      '水': '#1d4ed8',
      '木': '#15803d'
    }
  };

  const FONT_FAMILY = '"PingFang TC", "Microsoft JhengHei", "Heiti TC", "Noto Sans TC", sans-serif';
  const SERIF_FAMILY = '"DFKai-SB", "BiauKai", "Songti TC", "Noto Serif TC", ' + FONT_FAMILY;

  function drawLine(ctx, x1, y1, x2, y2, color = COLORS.border, width = 1) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5);
    ctx.lineTo(Math.round(x2) + 0.5, Math.round(y2) + 0.5);
    ctx.stroke();
    ctx.restore();
  }

  function fillRect(ctx, x, y, w, h, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /**
   * 繪製高清八字命盤 Canvas
   */
  function renderHoroscopeCanvas(data) {
    const scale = 2; // 2x Retina (1080px 寬度)
    const W = 540;
    const pad = 16;
    const innerW = W - pad * 2; // 508
    const labelColW = 44;
    const contentW = innerW - labelColW; // 464
    const col4W = contentW / 4; // 116
    const col9W = contentW / 9;

    // 預先計算神煞高度
    const pillars = ['Hour', 'Date', 'Month', 'Year'];
    const shenShaLists = {};
    let maxShenShaCount = 1;
    for (const p of pillars) {
      const list = [
        data.ShenSha[p],
        data.ShenSha2[p],
        data.ShenSha3[p],
        data.WenChang[p],
        data.TianYi[p],
        data.TianLuoDiWang[p]
      ].filter(x => x !== null && x !== undefined && x !== '');
      shenShaLists[p] = list;
      if (list.length > maxShenShaCount) maxShenShaCount = list.length;
    }

    const titleH = 44;
    const infoH = 112;
    const shishenH = 34;
    const tianganH = 56;
    const dizhiH = 56;
    const cangganH = 84;
    const changshengH = 38;
    const shenshaH = Math.max(46, maxShenShaCount * 22 + 14);
    const wuxingH = 88;
    const yinyangH = 58;
    const twelveH = 58;
    const dayunAgeH = 32;
    const dayunGanZhiH = 54;
    const liunianAgeH = 32;
    const liunianGanZhiH = 54;

    const totalInnerH =
      titleH + infoH + shishenH + tianganH + dizhiH + cangganH +
      changshengH + shenshaH + wuxingH + yinyangH + twelveH +
      dayunAgeH + dayunGanZhiH + liunianAgeH + liunianGanZhiH;

    const H = totalInnerH + pad * 2;

    const canvas = document.createElement('canvas');
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // 背景
    fillRect(ctx, 0, 0, W, H, COLORS.bgOuter);
    const x0 = pad;
    let y = pad;
    fillRect(ctx, x0, y, innerW, totalInnerH, COLORS.bodyBg);

    // 1. 標題列：八 字 命 盤
    fillRect(ctx, x0, y, innerW, titleH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 21px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('八  字  命  盤', x0 + innerW / 2, y + titleH / 2);
    y += titleH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 2. 基本資料區
    const genderText = data.Gender === 'M' ? '男' : '女';
    const solarHourText = data.HourNotSure ? '時辰待確認' : `${data.date.Hour}時`;
    const lunarHourText = data.HourNotSure ? '時辰待確認' : `${data.HourStemsText}時`;
    const leapText = data.date.IsLeap ? '(閏)' : '';

    ctx.textAlign = 'left';
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.fillStyle = COLORS.textMain;
    ctx.fillText(`公元 ${data.NowYear} 年`, x0 + 14, y + 18);

    ctx.textAlign = 'right';
    ctx.font = `bold 16px ${FONT_FAMILY}`;
    ctx.fillText(`姓名：${data.Name}（${genderText}）`, x0 + innerW - 14, y + 18, innerW - 145);

    drawLine(ctx, x0, y + 34, x0 + innerW, y + 34, COLORS.border, 1);

    ctx.textAlign = 'left';
    ctx.font = `15px ${FONT_FAMILY}`;
    ctx.fillStyle = COLORS.textMain;
    ctx.fillText(
      `西元 ${data.date.Year} 年（民國 ${data.date.Year - 1911} 年） ${data.date.Month} 月 ${data.date.Day} 日  ${solarHourText}`,
      x0 + 14,
      y + 52
    );
    drawLine(ctx, x0, y + 68, x0 + innerW, y + 68, COLORS.border, 1);

    ctx.fillText(
      `農曆 ${data.date.LunisolarYear} 年 ${leapText}${data.date.LunisolarMonth} 月 ${data.date.LunisolarDay} 日  ${lunarHourText}`,
      x0 + 14,
      y + 84
    );

    ctx.font = `12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#d9381e';
    ctx.fillText('Copyright© 柳絮命理顧問', x0 + 14, y + 102);

    y += infoH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 3. 天干與十神 (四柱由左至右：時、日、月、年；最右欄為「天干」)
    const rightLabelX = x0 + contentW;
    fillRect(ctx, rightLabelX, y, labelColW, shishenH + tianganH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 16px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('天', rightLabelX + labelColW / 2, y + (shishenH + tianganH) / 2 - 11);
    ctx.fillText('干', rightLabelX + labelColW / 2, y + (shishenH + tianganH) / 2 + 11);

    const shishenRow = [
      data.ShiShen[0].Hour || '',
      '命主',
      data.ShiShen[0].Month || '',
      data.ShiShen[0].Year || ''
    ];
    for (let i = 0; i < 4; i++) {
      const cx = x0 + i * col4W;
      if (i === 1) {
        fillRect(ctx, cx, y, col4W, shishenH, '#f8f0fc');
      }
      ctx.fillStyle = i === 1 ? '#800080' : COLORS.textMain;
      ctx.font = `bold 15px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(shishenRow[i], cx + col4W / 2, y + shishenH / 2);
      if (i > 0) drawLine(ctx, cx, y, cx, y + shishenH + tianganH);
    }
    drawLine(ctx, rightLabelX, y, rightLabelX, y + shishenH + tianganH);
    y += shishenH;
    drawLine(ctx, x0, y, rightLabelX, y);

    const stemsRow = [
      { s: data.bazi.HourStems, w: data.wuxing.HourStems },
      { s: data.bazi.DateStems, w: data.wuxing.DateStems },
      { s: data.bazi.MonthStems, w: data.wuxing.MonthStems },
      { s: data.bazi.YearStems, w: data.wuxing.YearStems }
    ];
    for (let i = 0; i < 4; i++) {
      const cx = x0 + i * col4W;
      const item = stemsRow[i];
      ctx.fillStyle = COLORS.textMain;
      ctx.font = `bold 28px ${SERIF_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(item.s || '—', cx + col4W / 2 - 4, y + tianganH / 2 + 1);
      if (item.w) {
        ctx.fillStyle = COLORS.wuxing[item.w] || COLORS.textMain;
        ctx.font = `bold 13px ${FONT_FAMILY}`;
        ctx.textAlign = 'right';
        ctx.fillText(item.w, cx + col4W - 12, y + tianganH - 12);
      }
    }
    y += tianganH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 4. 地支與藏干
    fillRect(ctx, rightLabelX, y, labelColW, dizhiH + cangganH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 16px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('地', rightLabelX + labelColW / 2, y + (dizhiH + cangganH) / 2 - 11);
    ctx.fillText('支', rightLabelX + labelColW / 2, y + (dizhiH + cangganH) / 2 + 11);

    const branchesRow = [
      { b: data.bazi.HourBranches, w: data.wuxing.HourBranches },
      { b: data.bazi.DateBranches, w: data.wuxing.DateBranches },
      { b: data.bazi.MonthBranches, w: data.wuxing.MonthBranches },
      { b: data.bazi.YearBranches, w: data.wuxing.YearBranches }
    ];
    for (let i = 0; i < 4; i++) {
      const cx = x0 + i * col4W;
      const item = branchesRow[i];
      ctx.fillStyle = COLORS.textMain;
      ctx.font = `bold 28px ${SERIF_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(item.b || '—', cx + col4W / 2 - 4, y + dizhiH / 2 + 1);
      if (item.w) {
        ctx.fillStyle = COLORS.wuxing[item.w] || COLORS.textMain;
        ctx.font = `bold 13px ${FONT_FAMILY}`;
        ctx.textAlign = 'right';
        ctx.fillText(item.w, cx + col4W - 12, y + dizhiH - 12);
      }
      if (i > 0) drawLine(ctx, cx, y, cx, y + dizhiH + cangganH);
    }
    drawLine(ctx, rightLabelX, y, rightLabelX, y + dizhiH + cangganH);
    y += dizhiH;
    drawLine(ctx, x0, y, rightLabelX, y);

    // 藏干 3 列
    for (let i = 0; i < 4; i++) {
      const cx = x0 + i * col4W;
      const hbList = data.HideBranch[pillars[i]] || [];
      for (let r = 0; r < hbList.length; r++) {
        const ry = y + 16 + r * 25;
        ctx.font = `bold 15px ${FONT_FAMILY}`;
        ctx.fillStyle = COLORS.textPink;
        ctx.textAlign = 'right';
        ctx.fillText(hbList[r].Stems, cx + col4W / 2 - 3, ry);
        ctx.font = `15px ${FONT_FAMILY}`;
        ctx.fillStyle = COLORS.textMain;
        ctx.textAlign = 'left';
        ctx.fillText(hbList[r].RenYuan, cx + col4W / 2 + 3, ry);
      }
    }
    y += cangganH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 5. 歷程 (十二長生)
    fillRect(ctx, rightLabelX, y, labelColW, changshengH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('歷程', rightLabelX + labelColW / 2, y + changshengH / 2);

    for (let i = 0; i < 4; i++) {
      const cx = x0 + i * col4W;
      const p = pillars[i];
      ctx.fillStyle = COLORS.textMain;
      ctx.font = `bold 16px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(data.ChangSheng[p] || '', cx + col4W / 2, y + changshengH / 2);
      if (i > 0) drawLine(ctx, cx, y, cx, y + changshengH);
    }
    drawLine(ctx, rightLabelX, y, rightLabelX, y + changshengH);
    y += changshengH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1);

    // 6. 神煞
    fillRect(ctx, rightLabelX, y, labelColW, shenshaH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('神', rightLabelX + labelColW / 2, y + shenshaH / 2 - 10);
    ctx.fillText('煞', rightLabelX + labelColW / 2, y + shenshaH / 2 + 10);

    for (let i = 0; i < 4; i++) {
      const cx = x0 + i * col4W;
      const list = shenShaLists[pillars[i]];
      ctx.fillStyle = COLORS.textMain;
      ctx.font = `15px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      const startY = y + (shenshaH - list.length * 20) / 2 + 10;
      for (let j = 0; j < list.length; j++) {
        ctx.fillText(list[j], cx + col4W / 2, startY + j * 20);
      }
      if (i > 0) drawLine(ctx, cx, y, cx, y + shenshaH);
    }
    drawLine(ctx, rightLabelX, y, rightLabelX, y + shenshaH);
    y += shenshaH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 7. 五行 (自我 / 非我)
    fillRect(ctx, rightLabelX, y, labelColW, wuxingH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('五', rightLabelX + labelColW / 2, y + wuxingH / 2 - 10);
    ctx.fillText('行', rightLabelX + labelColW / 2, y + wuxingH / 2 + 10);

    const wxColW = contentW / 5;
    const meW = wxColW * 2;
    const notMeW = wxColW * 3;
    const wxRow1H = 30;
    const wxRow2H = wuxingH - wxRow1H;

    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.fillText(`自我 ${data.me.Me.Value}`, x0 + meW / 2, y + wxRow1H / 2);
    ctx.fillText(`非我 ${data.me.NotMe.Value}`, x0 + meW + notMeW / 2, y + wxRow1H / 2);
    drawLine(ctx, x0 + meW, y, x0 + meW, y + wxRow1H);
    drawLine(ctx, rightLabelX, y, rightLabelX, y + wuxingH);
    drawLine(ctx, x0, y + wxRow1H, rightLabelX, y + wxRow1H);

    const wxItems = [
      { item: data.me.Me.Items[0], label: '(印)' },
      { item: data.me.Me.Items[1], label: '(比劫)' },
      { item: data.me.NotMe.Items[0], label: '(食傷)' },
      { item: data.me.NotMe.Items[1], label: '(財)' },
      { item: data.me.NotMe.Items[2], label: '(官殺)' }
    ];
    for (let i = 0; i < 5; i++) {
      const cx = x0 + i * wxColW;
      const wxName = data.WuXing[wxItems[i].item.Wuxing];
      const wxColor = COLORS.wuxing[wxName] || COLORS.textMain;
      ctx.fillStyle = wxColor;
      ctx.font = `bold 15px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(`${wxName}${wxItems[i].label}`, cx + wxColW / 2, y + wxRow1H + 18);
      ctx.font = `bold 17px ${FONT_FAMILY}`;
      ctx.fillText(String(wxItems[i].item.Value), cx + wxColW / 2, y + wxRow1H + 41);
      if (i > 0) drawLine(ctx, cx, y + wxRow1H, cx, y + wuxingH);
    }
    y += wuxingH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 8. 陰陽
    const subHeaderH = 26;
    const subBodyH = yinyangH - subHeaderH;
    fillRect(ctx, x0, y, innerW, subHeaderH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('陰  陽', x0 + innerW / 2, y + subHeaderH / 2);
    y += subHeaderH;
    drawLine(ctx, x0, y, x0 + innerW, y);

    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.fillText(`${data.Counts.Yin} 陰`, x0 + innerW / 4, y + subBodyH / 2);
    ctx.fillText(`${data.Counts.Yang} 陽`, x0 + (innerW * 3) / 4, y + subBodyH / 2);
    drawLine(ctx, x0 + innerW / 2, y, x0 + innerW / 2, y + subBodyH);
    y += subBodyH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 9. 地支分類
    fillRect(ctx, x0, y, innerW, subHeaderH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.fillText('地 支 分 類', x0 + innerW / 2, y + subHeaderH / 2);
    y += subHeaderH;
    drawLine(ctx, x0, y, x0 + innerW, y);

    const w3 = innerW / 3;
    ctx.fillText(`${data.Counts.Zheng} 正`, x0 + w3 * 0.5, y + subBodyH / 2);
    ctx.fillText(`${data.Counts.Sheng} 生`, x0 + w3 * 1.5, y + subBodyH / 2);
    ctx.fillText(`${data.Counts.Ku} 庫`, x0 + w3 * 2.5, y + subBodyH / 2);
    drawLine(ctx, x0 + w3, y, x0 + w3, y + subBodyH);
    drawLine(ctx, x0 + w3 * 2, y, x0 + w3 * 2, y + subBodyH);
    y += subBodyH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 10. 大運 (由右至左排列，與原版 float:right 一致)
    const currentAge = data.NowYear - data.date.Year + 1;
    fillRect(ctx, rightLabelX, y, labelColW, dayunAgeH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 14px ${FONT_FAMILY}`;
    ctx.fillText('歲', rightLabelX + labelColW / 2, y + dayunAgeH / 2);

    for (let i = 0; i < 9; i++) {
      const d = data.DaYun[i];
      const colIdxFromLeft = 8 - i;
      const cx = x0 + colIdxFromLeft * col9W;
      const isCurrentDaYun = (currentAge - d.Age >= 0 && currentAge - d.Age < 10);
      if (isCurrentDaYun) {
        fillRect(ctx, cx, y, col9W, dayunAgeH + dayunGanZhiH, COLORS.highlightBg);
      }
      ctx.fillStyle = isCurrentDaYun ? COLORS.highlightBorder : COLORS.textPurple;
      ctx.font = `bold 14px ${FONT_FAMILY}`;
      ctx.fillText(String(d.Age), cx + col9W / 2, y + dayunAgeH / 2);
      if (colIdxFromLeft > 0) drawLine(ctx, cx, y, cx, y + dayunAgeH + dayunGanZhiH);
    }
    drawLine(ctx, rightLabelX, y, rightLabelX, y + dayunAgeH + dayunGanZhiH);
    y += dayunAgeH;
    drawLine(ctx, x0, y, x0 + innerW, y);

    fillRect(ctx, rightLabelX, y, labelColW, dayunGanZhiH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 14px ${FONT_FAMILY}`;
    ctx.fillText('大', rightLabelX + labelColW / 2, y + dayunGanZhiH / 2 - 9);
    ctx.fillText('運', rightLabelX + labelColW / 2, y + dayunGanZhiH / 2 + 9);

    for (let i = 0; i < 9; i++) {
      const d = data.DaYun[i];
      const colIdxFromLeft = 8 - i;
      const cx = x0 + colIdxFromLeft * col9W;
      const isCurrentDaYun = (currentAge - d.Age >= 0 && currentAge - d.Age < 10);
      ctx.fillStyle = isCurrentDaYun ? COLORS.highlightBorder : COLORS.textMain;
      ctx.font = `bold 18px ${SERIF_FAMILY}`;
      ctx.fillText(d.YearStems, cx + col9W / 2, y + 16);
      ctx.fillText(d.YearBranches, cx + col9W / 2, y + 38);
    }
    y += dayunGanZhiH;
    drawLine(ctx, x0, y, x0 + innerW, y, COLORS.border, 1.5);

    // 11. 流年 (由右至左排列)
    fillRect(ctx, rightLabelX, y, labelColW, liunianAgeH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 14px ${FONT_FAMILY}`;
    ctx.fillText('歲', rightLabelX + labelColW / 2, y + liunianAgeH / 2);

    const lnCount = Math.min(9, data.LiuNian.length);
    for (let i = 0; i < lnCount; i++) {
      const ln = data.LiuNian[i];
      const colIdxFromLeft = 8 - i;
      const cx = x0 + colIdxFromLeft * col9W;
      const isNowYear = (ln.Year === data.NowYear);
      if (isNowYear) {
        fillRect(ctx, cx, y, col9W, liunianAgeH + liunianGanZhiH, COLORS.highlightBg);
      }
      ctx.fillStyle = isNowYear ? COLORS.highlightBorder : COLORS.textPurple;
      ctx.font = `bold 14px ${FONT_FAMILY}`;
      ctx.fillText(String(ln.Age), cx + col9W / 2, y + liunianAgeH / 2);
    }
    for (let col = 1; col < 9; col++) {
      const cx = x0 + col * col9W;
      drawLine(ctx, cx, y, cx, y + liunianAgeH + liunianGanZhiH);
    }
    drawLine(ctx, rightLabelX, y, rightLabelX, y + liunianAgeH + liunianGanZhiH);
    y += liunianAgeH;
    drawLine(ctx, x0, y, x0 + innerW, y);

    fillRect(ctx, rightLabelX, y, labelColW, liunianGanZhiH, COLORS.headerBg);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = `bold 14px ${FONT_FAMILY}`;
    ctx.fillText('流', rightLabelX + labelColW / 2, y + liunianGanZhiH / 2 - 9);
    ctx.fillText('年', rightLabelX + labelColW / 2, y + liunianGanZhiH / 2 + 9);

    for (let i = 0; i < lnCount; i++) {
      const ln = data.LiuNian[i];
      const colIdxFromLeft = 8 - i;
      const cx = x0 + colIdxFromLeft * col9W;
      const isNowYear = (ln.Year === data.NowYear);
      ctx.fillStyle = isNowYear ? COLORS.highlightBorder : COLORS.textMain;
      ctx.font = `bold 18px ${SERIF_FAMILY}`;
      ctx.fillText(ln.YearStems, cx + col9W / 2, y + 16);
      ctx.fillText(ln.YearBranches, cx + col9W / 2, y + 38);
    }
    y += liunianGanZhiH;

    // 外框
    ctx.save();
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(x0, pad, innerW, totalInnerH);
    ctx.restore();

    return canvas;
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('無法產生命盤圖片檔'));
        }
      }, 'image/png', 1.0);
    });
  }

  function getImageFileName(data) {
    const safeName = (data.Name || '無名').replace(/[\\/:*?"<>|]/g, '_');
    return `柳絮八字命盤-${safeName}_${data.date.Year}${String(data.date.Month).padStart(2, '0')}${String(data.date.Day).padStart(2, '0')}.png`;
  }

  function triggerBlobDownload(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
  }

  async function downloadChartImage(data) {
    const canvas = renderHoroscopeCanvas(data);
    const blob = await canvasToBlob(canvas);
    const fileName = getImageFileName(data);
    triggerBlobDownload(blob, fileName);
    return { fileName, dataUrl: canvas.toDataURL('image/png') };
  }

  async function shareChartImage(data) {
    const canvas = renderHoroscopeCanvas(data);
    const blob = await canvasToBlob(canvas);
    const fileName = getImageFileName(data);

    if (typeof File !== 'undefined' && navigator.canShare && navigator.share) {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: `柳絮命理顧問 — ${data.Name} 八字命盤`,
            text: `${data.Name}（${data.Gender === 'M' ? '男' : '女'}）西元${data.date.Year}年${data.date.Month}月${data.date.Day}日 八字命盤`,
            files: [file]
          });
          return { shared: true, fileName };
        } catch (err) {
          if (err && err.name === 'AbortError') {
            throw err;
          }
          // 若原生分享受瀏覽器限制失敗，改以已產生的 blob 直接觸發下載
        }
      }
    }
    triggerBlobDownload(blob, fileName);
    return { shared: false, downloaded: true, fileName };
  }

  root.BaziImageExporter = {
    renderHoroscopeCanvas,
    downloadChartImage,
    shareChartImage
  };
})(typeof window !== 'undefined' ? window : globalThis);
