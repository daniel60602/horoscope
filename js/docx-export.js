/**
 * 柳絮命理顧問 — 評析表 (.docx) 純前端產生與匯出模組
 * 100% 移植自 horoscope.php REST API (horoscope/docx)
 */
(function (root) {
  'use strict';

  const WuXing = {
    "甲": "木", "乙": "木", "丙": "火", "丁": "火", "戊": "土",
    "己": "土", "庚": "金", "辛": "金", "壬": "水", "癸": "水",
    "寅": "木", "卯": "木", "辰": "土", "巳": "火", "午": "火",
    "未": "土", "申": "金", "酉": "金", "戌": "土", "亥": "水",
    "子": "水", "丑": "土"
  };

  const WuXingMap = ['金', '木', '水', '火', '土'];

  const hourMap = [
    '早子', '丑', '丑', '寅', '寅', '卯', '卯', '辰', '辰', '巳', '巳', '午',
    '午', '未', '未', '申', '申', '酉', '酉', '戌', '戌', '亥', '亥', '晚子'
  ];

  function escapeXml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function replaceAllLiteral(str, search, replacement) {
    return str.split(search).join(replacement === undefined || replacement === null ? '' : String(replacement));
  }

  /**
   * 根據排盤結果產生替換後的 word/document.xml 內容
   */
  function buildDocumentXml(ret) {
    if (!root.BAZI_DOCX_TEMPLATE || !root.BAZI_DOCX_TEMPLATE.documentXml) {
      throw new Error('尚未載入評析表範本資料 (docx-template-data.js)');
    }

    let doc = root.BAZI_DOCX_TEMPLATE.documentXml;
    // 移除範本開頭多餘的第一行空白段落 (paraId="62EE8AD0")
    doc = doc.replace(/<w:p w14:paraId="62EE8AD0"[\s\S]*?<\/w:p>\s*/, '');
    const yearToken = '年';

    let hourToken = '出生時辰待確認';
    if (!ret.HourNotSure) {
      hourToken = (hourMap[ret.date.Hour] || '早子') + '時出生';
    }

    const filterShenSha = (col) => [
      ret.ShenSha[col],
      ret.ShenSha2[col],
      ret.ShenSha3[col],
      ret.WenChang[col],
      ret.TianYi[col],
      ret.TianLuoDiWang[col]
    ].filter(x => x !== null && x !== undefined && x !== '');

    const ShenShaAll = {
      Year: filterShenSha('Year'),
      Month: filterShenSha('Month'),
      Date: filterShenSha('Date'),
      Hour: filterShenSha('Hour')
    };

    const getHS = (pillar, idx) => (ret.HideBranch[pillar] && ret.HideBranch[pillar][idx]) ? ret.HideBranch[pillar][idx].Stems : '';
    const getHR = (pillar, idx) => (ret.HideBranch[pillar] && ret.HideBranch[pillar][idx]) ? ret.HideBranch[pillar][idx].RenYuan : '';
    const getHW = (pillar, idx) => {
      const s = getHS(pillar, idx);
      return s ? (WuXing[s] || '') : '';
    };

    const tokenPairs = [
      ['{name}', escapeXml(ret.Name)],
      ['{gender}', 'M' === ret.Gender ? '男' : '女'],
      ['{merrage}', ''],
      ['{birthday}', `${ret.date.Year}${yearToken}${ret.date.Month}月${ret.date.Day}日 ${hourToken}`],
      ['{ssy}', ret.ShiShen[0].Year || ''],
      ['{ssm}', ret.ShiShen[0].Month || ''],
      ['{ssh}', ret.ShiShen[0].Hour || ''],
      ['{bys}', ret.bazi.YearStems || ''],
      ['{bms}', ret.bazi.MonthStems || ''],
      ['{bds}', ret.bazi.DateStems || ''],
      ['{bhs}', ret.bazi.HourStems || ''],
      ['{byb}', ret.bazi.YearBranches || ''],
      ['{bmb}', ret.bazi.MonthBranches || ''],
      ['{bdb}', ret.bazi.DateBranches || ''],
      ['{bhb}', ret.bazi.HourBranches || ''],
      ['{wys}', ret.wuxing.YearStems || ''],
      ['{wms}', ret.wuxing.MonthStems || ''],
      ['{wds}', ret.wuxing.DateStems || ''],
      ['{whs}', ret.wuxing.HourStems || ''],
      ['{wyb}', ret.wuxing.YearBranches || ''],
      ['{wmb}', ret.wuxing.MonthBranches || ''],
      ['{wdb}', ret.wuxing.DateBranches || ''],
      ['{whb}', ret.wuxing.HourBranches || ''],
      ['{hys1}', getHS('Year', 0)],
      ['{hys2}', getHS('Year', 1)],
      ['{hys3}', getHS('Year', 2)],
      ['{hms1}', getHS('Month', 0)],
      ['{hms2}', getHS('Month', 1)],
      ['{hms3}', getHS('Month', 2)],
      ['{hds1}', getHS('Date', 0)],
      ['{hds2}', getHS('Date', 1)],
      ['{hds3}', getHS('Date', 2)],
      ['{hhs1}', getHS('Hour', 0)],
      ['{hhs2}', getHS('Hour', 1)],
      ['{hhs3}', getHS('Hour', 2)],
      ['{ys1}', getHW('Year', 0)],
      ['{ys2}', getHW('Year', 1)],
      ['{ys3}', getHW('Year', 2)],
      ['{ms1}', getHW('Month', 0)],
      ['{ms2}', getHW('Month', 1)],
      ['{ms3}', getHW('Month', 2)],
      ['{dsx1}', getHW('Date', 0)],
      ['{dsx2}', getHW('Date', 1)],
      ['{dsx3}', getHW('Date', 2)],
      ['{hs1}', getHW('Hour', 0)],
      ['{hs2}', getHW('Hour', 1)],
      ['{hs3}', getHW('Hour', 2)],
      ['{hyr1}', getHR('Year', 0)],
      ['{hyr2}', getHR('Year', 1)],
      ['{hyr3}', getHR('Year', 2)],
      ['{hmr1}', getHR('Month', 0)],
      ['{hmr2}', getHR('Month', 1)],
      ['{hmr3}', getHR('Month', 2)],
      ['{hdr1}', getHR('Date', 0)],
      ['{hdr2}', getHR('Date', 1)],
      ['{hdr3}', getHR('Date', 2)],
      ['{hhr1}', getHR('Hour', 0)],
      ['{hhr2}', getHR('Hour', 1)],
      ['{hhr3}', getHR('Hour', 2)],
      ['{cys}', ret.ChangSheng.Year || ''],
      ['{cms}', ret.ChangSheng.Month || ''],
      ['{cds}', ret.ChangSheng.Date || ''],
      ['{chs}', ret.ChangSheng.Hour || ''],
      ['{ssay}', ShenShaAll.Year.join('</w:t><w:br/><w:t>')],
      ['{ssam}', ShenShaAll.Month.join('</w:t><w:br/><w:t>')],
      ['{ssad}', ShenShaAll.Date.join('</w:t><w:br/><w:t>')],
      ['{ssah}', ShenShaAll.Hour.join('</w:t><w:br/><w:t>')],
      ['{met}', ret.me.Me.Value],
      ['{me1}', WuXingMap[ret.me.Me.Items[0].Wuxing]],
      ['{me2}', WuXingMap[ret.me.Me.Items[1].Wuxing]],
      ['{mv1}', ret.me.Me.Items[0].Value],
      ['{mv2}', ret.me.Me.Items[1].Value],
      ['{nmet}', ret.me.NotMe.Value],
      ['{ne1}', WuXingMap[ret.me.NotMe.Items[0].Wuxing]],
      ['{ne2}', WuXingMap[ret.me.NotMe.Items[1].Wuxing]],
      ['{ne3}', WuXingMap[ret.me.NotMe.Items[2].Wuxing]],
      ['{nv1}', ret.me.NotMe.Items[0].Value],
      ['{nv2}', ret.me.NotMe.Items[1].Value],
      ['{nv3}', ret.me.NotMe.Items[2].Value],
      ['{驛馬}', ret.ssmap['驛馬'] || ''],
      ['{咸池}', ret.ssmap['咸池'] || ''],
      ['{將星}', ret.ssmap['將星'] || ''],
      ['{華蓋}', ret.ssmap['華蓋'] || ''],
      ['{亡神}', ret.ssmap['亡神'] || ''],
      ['{劫煞}', ret.ssmap['劫煞'] || ''],
      ['{紅鸞}', ret.ssmap['紅鸞'] || ''],
      ['{天喜}', ret.ssmap['天喜'] || ''],
      ['{孤辰}', ret.ssmap['孤辰'] || ''],
      ['{天醫}', ret.ssmap['天醫'] || ''],
      ['{文昌}', ret.ssmap['文昌'] || ''],
      ['{寡宿}', ret.ssmap['寡宿'] || ''],
      ['{天羅}', ret.ssmap['天羅'] || ''],
      ['{地網}', ret.ssmap['地網'] || '']
    ];

    for (const [token, val] of tokenPairs) {
      doc = replaceAllLiteral(doc, token, val);
    }

    const sPrefix = '<w:r w:rsidR="00603566" w:rsidRPr="00603566"><w:rPr><w:rFonts w:ascii="標楷體" w:eastAsia="標楷體" w:hAnsi="標楷體" w:hint="eastAsia"/>'
      + '<w:sz w:val="16"/><w:szCs w:val="2"/></w:rPr><w:t>';
    const sSuffix = '</w:t></w:r>';

    // 大運 (dayun)
    for (let i = 0; i < 9; i++) {
      const d = ret.DaYun[i];
      const diff = (ret.NowYear - ret.date.Year + 1) - d.Age;
      if (diff >= 0 && diff <= 10) {
        doc = replaceAllLiteral(doc, `</w:rPr><w:t>{da${i}}`, `<w:color w:val="FF0000"/></w:rPr><w:t>{da${i}}`);
        doc = replaceAllLiteral(doc, `</w:rPr><w:lastRenderedPageBreak/><w:t>{ds${i}}`, `<w:color w:val="FF0000"/></w:rPr><w:lastRenderedPageBreak/><w:t>{ds${i}}`);
        doc = replaceAllLiteral(doc, `</w:rPr><w:lastRenderedPageBreak/><w:t>{db${i}}`, `<w:color w:val="FF0000"/></w:rPr><w:lastRenderedPageBreak/><w:t>{db${i}}`);
      }
      doc = replaceAllLiteral(doc, `{da${i}}`, d.Age);
      doc = replaceAllLiteral(doc, `{ds${i}}`, `${d.YearStems}${sPrefix}${WuXing[d.YearStems] || ''}${sSuffix}`);
      doc = replaceAllLiteral(doc, `{db${i}}`, `${d.YearBranches}${sPrefix}${WuXing[d.YearBranches] || ''}${sSuffix}`);
    }

    // 流年 (liunian)
    let start = 0;
    const LiuNian = ret.LiuNian || [];
    for (let i = 0; i < LiuNian.length; i++) {
      if (LiuNian[i].Year === ret.NowYear) {
        start = i;
        break;
      }
    }

    for (let i = 0; i < 3; i++) {
      const idx = start - i;
      if (idx >= 0 && LiuNian[idx]) {
        const ln = LiuNian[idx];
        doc = replaceAllLiteral(doc, `{la${i + 1}}`, ln.Age);
        doc = replaceAllLiteral(doc, `{ly${i + 1}}`, ln.Year);
        doc = replaceAllLiteral(doc, `{ls${i + 1}}`, `${ln.YearStems}${sPrefix}${WuXing[ln.YearStems] || ''}${sSuffix}`);
        doc = replaceAllLiteral(doc, `{lb${i + 1}}`, `${ln.YearBranches}${sPrefix}${WuXing[ln.YearBranches] || ''}${sSuffix}`);
      } else {
        doc = replaceAllLiteral(doc, `{la${i + 1}}`, '');
        doc = replaceAllLiteral(doc, `{ly${i + 1}}`, '');
        doc = replaceAllLiteral(doc, `{ls${i + 1}}`, '');
        doc = replaceAllLiteral(doc, `{lb${i + 1}}`, '');
      }
    }

    return doc;
  }

  // CRC32 計算表
  const crcTable = (function () {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 0xFF];
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function base64ToUint8Array(base64) {
    const binStr = atob(base64);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * 將替換好之 word/document.xml 與 template.docx 其他壓縮項目重新封裝為合法 .docx (PKZIP) 二進位資料
   */
  function buildDocxUint8Array(ret) {
    const docXmlStr = buildDocumentXml(ret);
    const docXmlBytes = new TextEncoder().encode(docXmlStr);
    const docCrc = crc32(docXmlBytes);
    const docLen = docXmlBytes.length;

    const tpl = root.BAZI_DOCX_TEMPLATE;
    const baseEntries = tpl.entries; // [{ name, method, crc, compSize, uncompSize, dataBase64 }]

    const localChunks = [];
    const centralChunks = [];
    let offset = 0;
    const textEncoder = new TextEncoder();

    const allEntries = baseEntries.map(e => ({
      name: e.name,
      method: e.method,
      crc: e.crc >>> 0,
      compBytes: base64ToUint8Array(e.dataBase64),
      uncompSize: e.uncompSize >>> 0
    }));

    // 加入替換後的 word/document.xml (使用 Stored method=0，100% 相容所有 Word / Pages / WPS 軟體)
    allEntries.push({
      name: 'word/document.xml',
      method: 0,
      crc: docCrc,
      compBytes: docXmlBytes,
      uncompSize: docLen
    });

    for (const entry of allEntries) {
      const nameBytes = textEncoder.encode(entry.name);
      const compLen = entry.compBytes.length;
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);

      lv.setUint32(0, 0x04034b50, true); // Local file header signature
      lv.setUint16(4, 20, true);         // Version needed to extract (2.0)
      lv.setUint16(6, 0, true);          // General purpose bit flag
      lv.setUint16(8, entry.method, true); // Compression method (8=Deflate, 0=Stored)
      lv.setUint16(10, 0, true);         // Last mod file time
      lv.setUint16(12, 0x5521, true);    // Last mod file date
      lv.setUint32(14, entry.crc, true); // CRC-32
      lv.setUint32(18, compLen, true);   // Compressed size
      lv.setUint32(22, entry.uncompSize, true); // Uncompressed size
      lv.setUint16(26, nameBytes.length, true); // File name length
      lv.setUint16(28, 0, true);         // Extra field length
      localHeader.set(nameBytes, 30);

      localChunks.push(localHeader);
      localChunks.push(entry.compBytes);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true); // Central directory file header signature
      cv.setUint16(4, 20, true);         // Version made by
      cv.setUint16(6, 20, true);         // Version needed to extract
      cv.setUint16(8, 0, true);          // General purpose bit flag
      cv.setUint16(10, entry.method, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5521, true);
      cv.setUint32(16, entry.crc, true);
      cv.setUint32(20, compLen, true);
      cv.setUint32(24, entry.uncompSize, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);         // Extra field length
      cv.setUint16(32, 0, true);         // File comment length
      cv.setUint16(34, 0, true);         // Disk number start
      cv.setUint16(36, 0, true);         // Internal file attributes
      cv.setUint32(38, 0, true);         // External file attributes
      cv.setUint32(42, offset, true);    // Relative offset of local header
      centralHeader.set(nameBytes, 46);

      centralChunks.push(centralHeader);
      offset += localHeader.length + compLen;
    }

    let centralSize = 0;
    for (const c of centralChunks) centralSize += c.length;

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true); // End of central dir signature
    ev.setUint16(4, 0, true);          // Number of this disk
    ev.setUint16(6, 0, true);          // Disk where central directory starts
    ev.setUint16(8, allEntries.length, true);  // Number of central directory records on this disk
    ev.setUint16(10, allEntries.length, true); // Total number of central directory records
    ev.setUint32(12, centralSize, true);       // Size of central directory
    ev.setUint32(16, offset, true);            // Offset of start of central directory
    ev.setUint16(20, 0, true);                 // Comment length

    const totalSize = offset + centralSize + 22;
    const out = new Uint8Array(totalSize);
    let pos = 0;
    for (const chunk of localChunks) {
      out.set(chunk, pos);
      pos += chunk.length;
    }
    for (const chunk of centralChunks) {
      out.set(chunk, pos);
      pos += chunk.length;
    }
    out.set(eocd, pos);

    return out;
  }

  function getDocxFileName(ret) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const safeName = (ret.Name || '無名').replace(/[\\/:*?"<>|]/g, '_');
    return `柳絮命理顧問-${safeName}評析表_${y}${m}${d}.docx`;
  }

  function downloadDocx(ret) {
    const bytes = buildDocxUint8Array(ret);
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    const fileName = getDocxFileName(ret);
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
    return { fileName, size: bytes.length };
  }

  root.BaziDocxExporter = {
    buildDocumentXml,
    buildDocxUint8Array,
    getDocxFileName,
    downloadDocx
  };
})(typeof window !== 'undefined' ? window : globalThis);
