/**
 * 柳絮命理顧問 — 手機版八字排盤應用程式主邏輯 (app.js)
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'liuxu_bazi_saved_records_v1';
  let currentResult = null;
  let currentInput = null;

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('toastMsg');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
      el.classList.remove('show');
    }, 2400);
  }

  function switchTab(tabName, shouldScroll = true) {
    document.querySelectorAll('.tab-view').forEach(el => {
      el.classList.toggle('active', el.id === `view-${tabName}`);
    });
    document.querySelectorAll('.nav-item').forEach(btn => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', String(isActive));
      }
    });
    if (shouldScroll) {
      const toolSection = document.getElementById('bazi-tool');
      if (toolSection) {
        toolSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    if (tabName === 'records' && document.getElementById('recordsListContainer')) {
      renderRecordsList();
    }
  }

  function isLeapYear(y) {
    return (y % 100 === 0) ? (y % 400 === 0) : (y % 4 === 0);
  }

  function getDaysInMonth(year, month) {
    const days = [0, 31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return days[month] || 31;
  }

  function populateDateSelectors() {
    const yearSel = document.getElementById('_bYear');
    const monthSel = document.getElementById('_bMonth');
    const daySel = document.getElementById('_bDay');

    const nowYear = new Date().getFullYear();
    const defaultYear = (nowYear >= 1914 && nowYear <= 2070) ? nowYear : 1990;

    let yearHtml = '';
    for (let y = 1914; y <= 2070; y++) {
      const roc = y - 1911;
      const sel = (y === defaultYear) ? ' selected' : '';
      yearHtml += `<option value="${y}"${sel}>民國 ${roc} 年 (西元 ${y})</option>`;
    }
    yearSel.innerHTML = yearHtml;

    let monthHtml = '';
    for (let m = 1; m <= 12; m++) {
      monthHtml += `<option value="${m}">${m} 月</option>`;
    }
    monthSel.innerHTML = monthHtml;

    updateDayOptions();

    yearSel.addEventListener('change', () => {
      updateDayOptions();
      highlightActiveDecadeChip();
    });
    monthSel.addEventListener('change', updateDayOptions);

    // 綁定年代快速選擇按鈕
    document.querySelectorAll('.decade-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const y = parseInt(chip.dataset.year, 10);
        yearSel.value = String(y);
        updateDayOptions();
        highlightActiveDecadeChip();
      });
    });
    highlightActiveDecadeChip();
  }

  function highlightActiveDecadeChip() {
    const y = parseInt(document.getElementById('_bYear').value, 10);
    const decade = Math.floor(y / 10) * 10;
    document.querySelectorAll('.decade-chip').forEach(chip => {
      chip.classList.toggle('active', parseInt(chip.dataset.year, 10) === decade);
    });
  }

  function updateDayOptions() {
    const yearSel = document.getElementById('_bYear');
    const monthSel = document.getElementById('_bMonth');
    const daySel = document.getElementById('_bDay');

    const y = parseInt(yearSel.value, 10) || 1990;
    const m = parseInt(monthSel.value, 10) || 1;
    const prevDay = parseInt(daySel.value, 10) || 1;
    const maxDay = getDaysInMonth(y, m);
    const targetDay = Math.min(prevDay, maxDay);

    let dayHtml = '';
    for (let d = 1; d <= maxDay; d++) {
      const sel = (d === targetDay) ? ' selected' : '';
      dayHtml += `<option value="${d}"${sel}>${d} 日</option>`;
    }
    daySel.innerHTML = dayHtml;
  }

  function fillNowTime() {
    const now = new Date();
    const y = Math.min(2070, Math.max(1914, now.getFullYear()));
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h = now.getHours();

    document.getElementById('_bYear').value = String(y);
    document.getElementById('_bMonth').value = String(m);
    updateDayOptions();
    document.getElementById('_bDay').value = String(d);
    document.getElementById('_bHour').value = String(h);
    highlightActiveDecadeChip();
    showToast('已填入目前時間');
  }

  /**
   * 讀取表單並執行排盤
   */
  function calculateFromForm() {
    const nameInput = document.getElementById('_Name').value.trim();
    const name = nameInput !== '' ? nameInput : '無名';
    const genderRadio = document.querySelector('input[name="_isMale"]:checked');
    const isMale = genderRadio && genderRadio.value === '1' ? 1 : 0;

    const bYear = parseInt(document.getElementById('_bYear').value, 10);
    const bMonth = parseInt(document.getElementById('_bMonth').value, 10);
    const bDay = parseInt(document.getElementById('_bDay').value, 10);
    const bHourVal = document.getElementById('_bHour').value;

    let notsure = 0;
    let dateTimeStr = `${bYear}-${bMonth}-${bDay}`;
    if (bHourVal === '-1') {
      notsure = 1;
      dateTimeStr += ' 00:00';
    } else {
      dateTimeStr += ` ${bHourVal}:00`;
    }

    currentInput = {
      name,
      isMale,
      bYear,
      bMonth,
      bDay,
      bHour: bHourVal,
      notsure,
      dateTimeStr
    };

    try {
      const data = root.BaziEngine.getHoroscope(dateTimeStr, isMale, notsure, name);
      currentResult = data;
      renderResultView(data);
      switchTab('result');
    } catch (err) {
      console.error(err);
      showToast('排盤計算發生錯誤：' + err.message);
    }
  }

  /**
   * 渲染完整八字命盤 HTML (完全忠於原版 result.ejs 並針對手機螢幕優化)
   */
  function renderResultView(data) {
    const container = document.getElementById('resultContainer');
    const genderLabel = data.Gender === 'M' ? '男' : '女';
    const solarHour = data.HourNotSure ? '時辰待確認' : `${data.date.Hour}時`;
    const lunarHour = data.HourNotSure ? '時辰待確認' : `${data.HourStemsText}時`;
    const leapBadge = data.date.IsLeap ? '<span style="color:#d410a4;font-weight:700;">(閏)</span>' : '';

    // 藏干三列
    const renderTsonganRow = (idx, isLast) => {
      const pillars = ['Hour', 'Date', 'Month', 'Year'];
      const cells = pillars.map(p => {
        const list = data.HideBranch[p] || [];
        if (list.length > idx) {
          return `<td><div class="tsongan-item"><span class="tsongan-stem">${escapeHtml(list[idx].Stems)}</span><span>${escapeHtml(list[idx].RenYuan)}</span></div></td>`;
        }
        return '<td></td>';
      }).join('');
      return `<tr class="tsongan-row${isLast ? ' last-tsongan' : ''}">${cells}</tr>`;
    };

    // 神煞四欄 (由左至右：時、日、月、年)
    const renderShenShaCol = (p) => {
      const items = [
        data.ShenSha[p],
        data.ShenSha2[p],
        data.ShenSha3[p],
        data.WenChang[p],
        data.TianYi[p],
        data.TianLuoDiWang[p]
      ].filter(x => x !== null && x !== undefined && x !== '');
      if (items.length === 0) return '<div class="shensha-cell"><span>　</span></div>';
      return `<div class="shensha-cell">${items.map(s => `<span>${escapeHtml(s)}</span>`).join('')}</div>`;
    };

    // 五行自我與非我
    const meRoleLabels = ['(印)', '(比劫)'];
    const notMeRoleLabels = ['(食傷)', '(財)', '(官殺)'];
    const meCellsHtml = data.me.Me.Items.map((m, i) => {
      const wxName = data.WuXing[m.Wuxing];
      const css = data.WuXingCss[wxName] || '';
      return `<td class="${css}"><strong>${wxName}</strong><span class="wx-role">${meRoleLabels[i] || ''}</span><p class="wx-score">${m.Value}</p></td>`;
    }).join('');

    const notMeCellsHtml = data.me.NotMe.Items.map((m, i) => {
      const wxName = data.WuXing[m.Wuxing];
      const css = data.WuXingCss[wxName] || '';
      return `<td class="${css}"><strong>${wxName}</strong><span class="wx-role">${notMeRoleLabels[i] || ''}</span><p class="wx-score">${m.Value}</p></td>`;
    }).join('');

    // 大運與流年 (原版使用 float:right 由右至左排列，此處將陣列反轉以 Grid 由右至左呈現，最右欄為標題)
    const currentAge = data.NowYear - data.date.Year + 1;
    const daYunReversed = [...data.DaYun].reverse();
    const daYunAgeCells = daYunReversed.map(d => {
      const isCurrent = (currentAge - d.Age >= 0 && currentAge - d.Age < 10);
      return `<div class="yun-age${isCurrent ? ' yun-active' : ''}">${d.Age}</div>`;
    }).join('');

    const daYunGanZhiCells = daYunReversed.map(d => {
      const isCurrent = (currentAge - d.Age >= 0 && currentAge - d.Age < 10);
      return `<div class="yun-ganzhi${isCurrent ? ' yun-active' : ''}"><span>${escapeHtml(d.YearStems)}</span><span>${escapeHtml(d.YearBranches)}</span></div>`;
    }).join('');

    const liuNianSlice = (data.LiuNian || []).slice(0, 9);
    const liuNianPadCount = Math.max(0, 9 - liuNianSlice.length);
    const liuNianReversed = [...liuNianSlice].reverse();
    const liuNianAgePad = '<div class="yun-age"></div>'.repeat(liuNianPadCount);
    const liuNianGanZhiPad = '<div class="yun-ganzhi"></div>'.repeat(liuNianPadCount);

    const liuNianAgeCells = liuNianAgePad + liuNianReversed.map(y => {
      const isNow = (y.Year === data.NowYear);
      return `<div class="yun-age${isNow ? ' yun-active' : ''}">${y.Age}</div>`;
    }).join('');

    const liuNianGanZhiCells = liuNianGanZhiPad + liuNianReversed.map(y => {
      const isNow = (y.Year === data.NowYear);
      return `<div class="yun-ganzhi${isNow ? ' yun-active' : ''}"><span>${escapeHtml(y.YearStems)}</span><span>${escapeHtml(y.YearBranches)}</span><span class="yun-year-sub">${y.Year}</span></div>`;
    }).join('');

    // 14 神煞總覽表 (對應 Word 評析表中的 ssmap)
    const ssOrder = ['驛馬', '咸池', '將星', '華蓋', '亡神', '劫煞', '紅鸞', '天喜', '孤辰', '寡宿', '文昌', '天醫', '天羅', '地網'];
    const ssRefHtml = ssOrder.map(k => {
      const v = (data.ssmap && data.ssmap[k]) ? data.ssmap[k] : '—';
      return `<div class="shensha-ref-item"><span class="ss-name">${k}</span><span class="ss-val">${escapeHtml(v)}</span></div>`;
    }).join('');

    container.innerHTML = `
      <div class="action-toolbar">
        <button type="button" class="action-btn primary-action" id="btnExportDocx">
          <span>下載評析表 (.docx)</span>
        </button>
        <button type="button" class="action-btn primary-action" id="btnShareImage">
          <span>命盤截圖分享/下載</span>
        </button>
        <button type="button" class="action-btn" id="btnBackEdit">
          <span>修改生辰</span>
        </button>
      </div>

      <div class="mp" id="baziBoard">
        <div class="head-title">八 字 命 盤</div>

        <div class="part1">
          <div class="part1-row">
            <div>公元 <strong>${data.NowYear}</strong> 年</div>
            <div>
              姓名：<span class="mname">${escapeHtml(data.Name)}</span>
              <span class="gender-badge">${genderLabel}</span>
            </div>
          </div>
          <div class="part1-row">
            <div>
              西元 <strong>${data.date.Year}</strong> 年（民國 ${data.date.Year - 1911} 年）
              <strong>${data.date.Month}</strong> 月 <strong>${data.date.Day}</strong> 日
              <strong>${escapeHtml(solarHour)}</strong>
            </div>
          </div>
          <div class="part1-row">
            <div>
              農曆 <strong>${data.date.LunisolarYear}</strong> 年 ${leapBadge}
              <strong>${data.date.LunisolarMonth}</strong> 月 <strong>${data.date.LunisolarDay}</strong> 日
              <strong>${escapeHtml(lunarHour)}</strong>
            </div>
            <div class="copyright-line"><span>Copyright©</span> 2021 柳絮命理顧問</div>
          </div>
        </div>

        <div class="part2">
          <!-- 天干與十神 -->
          <table class="bazi-table">
            <tr class="shishen-row">
              <td>${escapeHtml(data.ShiShen[0].Hour)}</td>
              <td class="mingzhu-cell">命主</td>
              <td>${escapeHtml(data.ShiShen[0].Month)}</td>
              <td>${escapeHtml(data.ShiShen[0].Year)}</td>
              <td class="type-col" rowspan="2">天<br>干</td>
            </tr>
            <tr class="pillar-main-row">
              <td class="stem-branch-cell">
                ${escapeHtml(data.bazi.HourStems)}
                <span class="wuxing-s ${data.WuXingCss[data.wuxing.HourStems] || ''}">${escapeHtml(data.wuxing.HourStems)}</span>
              </td>
              <td class="stem-branch-cell">
                ${escapeHtml(data.bazi.DateStems)}
                <span class="wuxing-s ${data.WuXingCss[data.wuxing.DateStems] || ''}">${escapeHtml(data.wuxing.DateStems)}</span>
              </td>
              <td class="stem-branch-cell">
                ${escapeHtml(data.bazi.MonthStems)}
                <span class="wuxing-s ${data.WuXingCss[data.wuxing.MonthStems] || ''}">${escapeHtml(data.wuxing.MonthStems)}</span>
              </td>
              <td class="stem-branch-cell">
                ${escapeHtml(data.bazi.YearStems)}
                <span class="wuxing-s ${data.WuXingCss[data.wuxing.YearStems] || ''}">${escapeHtml(data.wuxing.YearStems)}</span>
              </td>
            </tr>
          </table>

          <!-- 地支與藏干 -->
          <table class="bazi-table">
            <tr class="pillar-main-row">
              <td class="stem-branch-cell" style="border-top:none;">
                ${escapeHtml(data.bazi.HourBranches)}
                <span class="wuxing-s ${data.WuXingCss[data.wuxing.HourBranches] || ''}">${escapeHtml(data.wuxing.HourBranches)}</span>
              </td>
              <td class="stem-branch-cell" style="border-top:none;">
                ${escapeHtml(data.bazi.DateBranches)}
                <span class="wuxing-s ${data.WuXingCss[data.wuxing.DateBranches] || ''}">${escapeHtml(data.wuxing.DateBranches)}</span>
              </td>
              <td class="stem-branch-cell" style="border-top:none;">
                ${escapeHtml(data.bazi.MonthBranches)}
                <span class="wuxing-s ${data.WuXingCss[data.wuxing.MonthBranches] || ''}">${escapeHtml(data.wuxing.MonthBranches)}</span>
              </td>
              <td class="stem-branch-cell" style="border-top:none;">
                ${escapeHtml(data.bazi.YearBranches)}
                <span class="wuxing-s ${data.WuXingCss[data.wuxing.YearBranches] || ''}">${escapeHtml(data.wuxing.YearBranches)}</span>
              </td>
              <td class="type-col" rowspan="4" style="border-top:none;border-bottom:1.5px solid var(--brand-border);">地<br>支</td>
            </tr>
            ${renderTsonganRow(0, false)}
            ${renderTsonganRow(1, false)}
            ${renderTsonganRow(2, true)}
          </table>

          <!-- 歷程 (十二長生) -->
          <div class="grid-row-4">
            <div><strong>${escapeHtml(data.ChangSheng.Hour)}</strong></div>
            <div><strong>${escapeHtml(data.ChangSheng.Date)}</strong></div>
            <div><strong>${escapeHtml(data.ChangSheng.Month)}</strong></div>
            <div><strong>${escapeHtml(data.ChangSheng.Year)}</strong></div>
            <div class="row-label">歷<br>程</div>
          </div>

          <!-- 神煞 -->
          <div class="grid-row-4">
            ${renderShenShaCol('Hour')}
            ${renderShenShaCol('Date')}
            ${renderShenShaCol('Month')}
            ${renderShenShaCol('Year')}
            <div class="row-label">神<br>煞</div>
          </div>

          <!-- 五行 (自我 / 非我) -->
          <div class="wuxing-grid">
            <table class="wuxing-table">
              <tr>
                <td colspan="2">自我 ${data.me.Me.Value}</td>
                <td colspan="3">非我 ${data.me.NotMe.Value}</td>
              </tr>
              <tr>
                ${meCellsHtml}
                ${notMeCellsHtml}
              </tr>
            </table>
            <div class="wuxing-label-col">五 行</div>
          </div>

          <!-- 陰陽 -->
          <div class="section-bar-header">陰 陽</div>
          <div class="inyang-grid">
            <div>${data.Counts.Yin} 陰</div>
            <div>${data.Counts.Yang} 陽</div>
          </div>

          <!-- 地支分類 -->
          <div class="section-bar-header">地支分類</div>
          <div class="twelve-grid">
            <div>${data.Counts.Zheng} 正</div>
            <div>${data.Counts.Sheng} 生</div>
            <div>${data.Counts.Ku} 庫</div>
          </div>

          <!-- 大運 -->
          <div class="yun-grid">
            ${daYunAgeCells}
            <div class="yun-th">歲</div>
          </div>
          <div class="yun-grid" style="border-bottom:1.5px solid var(--brand-border);">
            ${daYunGanZhiCells}
            <div class="yun-th">大<br>運</div>
          </div>

          <!-- 流年 -->
          <div class="yun-grid">
            ${liuNianAgeCells}
            <div class="yun-th">歲</div>
          </div>
          <div class="yun-grid">
            ${liuNianGanZhiCells}
            <div class="yun-th">流<br>年</div>
          </div>
        </div>
      </div>

      <!-- 全盤十四神煞速查表 (對應 Word 評析表) -->
      <div class="shensha-ref-card">
        <div class="shensha-ref-header" id="toggleShenShaRef">
          <span>評析表神煞總覽（點擊展開/收合）</span>
          <span id="shenShaRefArrow">▼</span>
        </div>
        <div class="shensha-ref-grid" id="shenShaRefBody">
          ${ssRefHtml}
        </div>
      </div>
    `;

    // 綁定結果頁工具列事件
    const btnSaveRecord = document.getElementById('btnSaveRecord');
    if (btnSaveRecord) btnSaveRecord.addEventListener('click', openSaveRecordModal);
    document.getElementById('btnExportDocx').addEventListener('click', () => {
      try {
        const info = root.BaziDocxExporter.downloadDocx(currentResult);
        showToast(`已匯出：${info.fileName}`);
      } catch (err) {
        console.error(err);
        showToast('匯出 Word 失敗：' + err.message);
      }
    });
    document.getElementById('btnShareImage').addEventListener('click', openImagePreviewModal);
    document.getElementById('btnBackEdit').addEventListener('click', () => switchTab('form'));

    const toggleRef = document.getElementById('toggleShenShaRef');
    const refBody = document.getElementById('shenShaRefBody');
    const refArrow = document.getElementById('shenShaRefArrow');
    toggleRef.addEventListener('click', () => {
      const hidden = refBody.style.display === 'none';
      refBody.style.display = hidden ? 'grid' : 'none';
      refArrow.textContent = hidden ? '▼' : '▶';
    });
  }

  /**
   * 命盤高清圖片預覽與分享 Modal
   */
  function openImagePreviewModal() {
    if (!currentResult) return;
    const modal = document.getElementById('imageModal');
    const imgEl = document.getElementById('previewChartImg');
    const canvas = root.BaziImageExporter.renderHoroscopeCanvas(currentResult);
    imgEl.src = canvas.toDataURL('image/png');
    modal.classList.add('open');
  }

  /**
   * 儲存常用命盤紀錄 (localStorage)
   */
  function getSavedRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveRecordsToStorage(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    updateRecordsBadge();
  }

  function updateRecordsBadge() {
    const list = getSavedRecords();
    const badge = document.getElementById('recordsCountBadge');
    if (badge) {
      badge.textContent = String(list.length);
      badge.style.display = list.length > 0 ? 'inline-flex' : 'none';
    }
  }

  function openSaveRecordModal() {
    if (!currentResult || !currentInput) return;
    const modal = document.getElementById('saveModal');
    document.getElementById('saveModalName').textContent = `${currentResult.Name}（${currentResult.Gender === 'M' ? '男' : '女'}）`;
    document.getElementById('saveModalNote').value = '';
    modal.classList.add('open');
  }

  function confirmSaveCurrentRecord() {
    if (!currentResult || !currentInput) return;
    const note = document.getElementById('saveModalNote').value.trim();
    const records = getSavedRecords();

    const baziSummary = [
      currentResult.bazi.Year,
      currentResult.bazi.Month,
      currentResult.bazi.Date,
      currentResult.HourNotSure ? '時待確認' : currentResult.bazi.Hour
    ].join(' ');

    const newRec = {
      id: 'rec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      name: currentInput.name,
      isMale: currentInput.isMale,
      bYear: currentInput.bYear,
      bMonth: currentInput.bMonth,
      bDay: currentInput.bDay,
      bHour: currentInput.bHour,
      notsure: currentInput.notsure,
      dateTimeStr: currentInput.dateTimeStr,
      lunarText: `農曆${currentResult.date.LunisolarYear}年${currentResult.date.IsLeap ? '閏' : ''}${currentResult.date.LunisolarMonth}月${currentResult.date.LunisolarDay}日`,
      baziSummary,
      note,
      pinned: false,
      createdAt: new Date().toISOString()
    };

    records.unshift(newRec);
    saveRecordsToStorage(records);
    document.getElementById('saveModal').classList.remove('open');
    showToast(`已儲存「${newRec.name}」的命盤紀錄`);
  }

  function renderRecordsList() {
    const listEl = document.getElementById('recordsListContainer');
    if (!listEl) return;
    const searchEl = document.getElementById('recordSearchInput');
    const searchVal = (searchEl && searchEl.value ? searchEl.value : '').trim().toLowerCase();
    const allRecords = getSavedRecords();

    // 置頂優先，其次依建立時間排序
    const sorted = [...allRecords].sort((a, b) => {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });

    const filtered = sorted.filter(r => {
      if (!searchVal) return true;
      const hay = `${r.name} ${r.bYear} ${r.lunarText} ${r.baziSummary} ${r.note || ''}`.toLowerCase();
      return hay.includes(searchVal);
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div style="font-size:36px;margin-bottom:8px;">🗂️</div>
          <div style="font-weight:700;font-size:16px;color:#374151;margin-bottom:4px;">
            ${allRecords.length === 0 ? '尚無儲存的命盤紀錄' : '找不到符合搜尋條件的紀錄'}
          </div>
          <div style="font-size:13px;">排盤後點選上方「⭐ 儲存命盤」即可隨時離線查閱客戶與親友命盤</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map(r => {
      const genderStr = r.isMale ? '男' : '女';
      const hourStr = r.notsure ? '時辰待確認' : `${r.bHour}時`;
      return `
        <div class="record-card${r.pinned ? ' pinned' : ''}" data-id="${escapeHtml(r.id)}">
          <div class="record-top">
            <div class="record-name-wrap">
              <span class="record-name">${r.pinned ? '⭐ ' : ''}${escapeHtml(r.name)}</span>
              <span class="mp" style="border:1px solid #b598d0;padding:1px 7px;font-size:12px;width:auto;box-shadow:none;">${genderStr}</span>
            </div>
            <span class="record-bazi-pills">${escapeHtml(r.baziSummary)}</span>
          </div>
          <div class="record-meta">
            西元 ${r.bYear} 年 ${r.bMonth} 月 ${r.bDay} 日 ${hourStr}（${escapeHtml(r.lunarText || '')}）
          </div>
          ${r.note ? `<div class="record-note">備註：${escapeHtml(r.note)}</div>` : ''}
          <div class="record-actions">
            <button type="button" class="rec-btn primary" data-action="open" data-id="${escapeHtml(r.id)}">查看命盤</button>
            <button type="button" class="rec-btn" data-action="docx" data-id="${escapeHtml(r.id)}">下載.docx</button>
            <button type="button" class="rec-btn" data-action="pin" data-id="${escapeHtml(r.id)}">${r.pinned ? '取消置頂' : '⭐ 置頂'}</button>
            <button type="button" class="rec-btn danger" data-action="delete" data-id="${escapeHtml(r.id)}">刪除</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function handleRecordAction(e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const records = getSavedRecords();
    const idx = records.findIndex(x => x.id === id);
    if (idx === -1) return;
    const rec = records[idx];

    if (action === 'open') {
      document.getElementById('_Name').value = rec.name;
      const radios = document.querySelectorAll('input[name="_isMale"]');
      radios.forEach(r => { r.checked = (Number(r.value) === Number(rec.isMale)); });
      document.getElementById('_bYear').value = String(rec.bYear);
      document.getElementById('_bMonth').value = String(rec.bMonth);
      updateDayOptions();
      document.getElementById('_bDay').value = String(rec.bDay);
      document.getElementById('_bHour').value = String(rec.bHour);
      highlightActiveDecadeChip();
      calculateFromForm();
    } else if (action === 'docx') {
      const data = root.BaziEngine.getHoroscope(rec.dateTimeStr, rec.isMale, rec.notsure, rec.name);
      const info = root.BaziDocxExporter.downloadDocx(data);
      showToast(`已匯出：${info.fileName}`);
    } else if (action === 'pin') {
      records[idx].pinned = !records[idx].pinned;
      saveRecordsToStorage(records);
      renderRecordsList();
    } else if (action === 'delete') {
      records.splice(idx, 1);
      saveRecordsToStorage(records);
      renderRecordsList();
      showToast('已刪除該筆命盤紀錄');
    }
  }

  function exportRecordsBackup() {
    const records = getSavedRecords();
    if (records.length === 0) {
      showToast('目前沒有可匯出的紀錄');
      return;
    }
    const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    a.href = url;
    a.download = `柳絮命盤紀錄備份_${d}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
    showToast('已匯出命盤紀錄備份檔');
  }

  function importRecordsBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!Array.isArray(imported)) throw new Error('格式不正確');
        const existing = getSavedRecords();
        const existingIds = new Set(existing.map(x => x.id));
        let added = 0;
        for (const item of imported) {
          if (item && item.dateTimeStr && !existingIds.has(item.id)) {
            existing.push(item);
            added++;
          }
        }
        saveRecordsToStorage(existing);
        renderRecordsList();
        showToast(`成功匯入 ${added} 筆命盤紀錄`);
      } catch (err) {
        showToast('匯入失敗：檔案格式不正確');
      }
    };
    reader.readAsText(file);
  }

  function isFormDirty() {
    if (!currentInput) return true;
    const nameInput = document.getElementById('_Name').value.trim();
    const name = nameInput !== '' ? nameInput : '無名';
    const genderRadio = document.querySelector('input[name="_isMale"]:checked');
    const isMale = genderRadio && genderRadio.value === '1' ? 1 : 0;
    const bYear = parseInt(document.getElementById('_bYear').value, 10);
    const bMonth = parseInt(document.getElementById('_bMonth').value, 10);
    const bDay = parseInt(document.getElementById('_bDay').value, 10);
    const bHour = document.getElementById('_bHour').value;
    return (
      name !== currentInput.name ||
      isMale !== currentInput.isMale ||
      bYear !== currentInput.bYear ||
      bMonth !== currentInput.bMonth ||
      bDay !== currentInput.bDay ||
      bHour !== currentInput.bHour
    );
  }

  function initApp() {
    populateDateSelectors();
    updateRecordsBadge();

    // 底部導覽列切換
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        if (tab === 'result' && (!currentResult || isFormDirty())) {
          calculateFromForm();
          return;
        }
        switchTab(tab);
      });
    });

    // 表單按鈕
    document.getElementById('btnQuickNow').addEventListener('click', fillNowTime);
    document.getElementById('btnClearName').addEventListener('click', () => {
      const inp = document.getElementById('_Name');
      inp.value = '';
      inp.focus();
    });
    document.getElementById('birthdayForm').addEventListener('submit', (e) => {
      e.preventDefault();
      calculateFromForm();
    });

    // 儲存紀錄 Modal (若有啟用)
    const closeSaveModal = document.getElementById('closeSaveModal');
    if (closeSaveModal) {
      closeSaveModal.addEventListener('click', () => {
        document.getElementById('saveModal').classList.remove('open');
      });
    }
    const btnConfirmSave = document.getElementById('btnConfirmSave');
    if (btnConfirmSave) {
      btnConfirmSave.addEventListener('click', confirmSaveCurrentRecord);
    }

    // 圖片預覽 Modal
    document.getElementById('closeImageModal').addEventListener('click', () => {
      document.getElementById('imageModal').classList.remove('open');
    });
    document.getElementById('btnModalShareImg').addEventListener('click', async () => {
      if (!currentResult) return;
      try {
        const res = await root.BaziImageExporter.shareChartImage(currentResult);
        if (res.shared) {
          showToast('已開啟分享選單');
        } else {
          showToast('已下載高清命盤圖片');
        }
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          console.error(err);
          showToast('分享或下載圖片失敗，請長按圖片儲存');
        }
      }
    });
    document.getElementById('btnModalDownloadImg').addEventListener('click', async () => {
      if (!currentResult) return;
      try {
        const res = await root.BaziImageExporter.downloadChartImage(currentResult);
        showToast(`已下載：${res.fileName}`);
      } catch (err) {
        console.error(err);
        showToast('下載圖片失敗，請長按圖片儲存');
      }
    });

    // 師資詳細介紹 Modal 與頂部導覽連動
    const teacherModal = document.getElementById('teacherDetailModal');
    const btnTeacherDetails = document.getElementById('btnTeacherDetails');
    const closeTeacherModal = document.getElementById('closeTeacherModal');
    if (btnTeacherDetails && teacherModal) {
      btnTeacherDetails.addEventListener('click', () => teacherModal.classList.add('open'));
    }
    if (closeTeacherModal && teacherModal) {
      closeTeacherModal.addEventListener('click', () => teacherModal.classList.remove('open'));
    }
    const navGoBazi = document.getElementById('navGoBazi');
    if (navGoBazi) {
      navGoBazi.addEventListener('click', () => {
        if (!currentResult) {
          switchTab('form', false);
        }
      });
    }
    // 點擊 Modal 背景或按 Escape 自動關閉
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove('open');
        }
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
      }
    });

    // 常用紀錄頁事件 (若有啟用)
    const recordSearchInput = document.getElementById('recordSearchInput');
    if (recordSearchInput) recordSearchInput.addEventListener('input', renderRecordsList);
    const recordsListContainer = document.getElementById('recordsListContainer');
    if (recordsListContainer) recordsListContainer.addEventListener('click', handleRecordAction);
    const btnExportRecords = document.getElementById('btnExportRecords');
    if (btnExportRecords) btnExportRecords.addEventListener('click', exportRecordsBackup);
    const btnImportRecords = document.getElementById('btnImportRecords');
    if (btnImportRecords) {
      btnImportRecords.addEventListener('click', () => {
        const inp = document.getElementById('importFileInput');
        if (inp) inp.click();
      });
    }
    const importFileInput = document.getElementById('importFileInput');
    if (importFileInput) {
      importFileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          importRecordsBackup(e.target.files[0]);
          e.target.value = '';
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initApp);

  root.BaziMobileApp = {
    calculateFromForm,
    switchTab,
    getCurrentResult: () => currentResult
  };
})(typeof window !== 'undefined' ? window : globalThis);
