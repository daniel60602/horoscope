/**
 * 柳絮命理顧問 — 八字排盤核心引擎 (純前端 JavaScript 版)
 * 100% 完整移植自 Web.Core.Horoscope (Horoscope.mono.cs / LunisolarDateTime.cs) 與 getHoroscope.inc.php
 */
(function (root) {
  'use strict';

  const __TianGan = ["", "甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  const __NianZhi = ["", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑"];
  const __YueZhi = ["", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑"];

  const __WuXing = {
    "甲": "木", "乙": "木", "丙": "火", "丁": "火", "戊": "土",
    "己": "土", "庚": "金", "辛": "金", "壬": "水", "癸": "水",
    "寅": "木", "卯": "木", "辰": "土", "巳": "火", "午": "火",
    "未": "土", "申": "金", "酉": "金", "戌": "土", "亥": "水",
    "子": "水", "丑": "土"
  };

  const __JiaZi = [
    null,
    "甲子", "乙丑", "丙寅", "丁卯", "戊辰", "己巳", "庚午", "辛未", "壬申", "癸酉", "甲戌", "乙亥",
    "丙子", "丁丑", "戊寅", "己卯", "庚辰", "辛巳", "壬午", "癸未", "甲申", "乙酉", "丙戌", "丁亥",
    "戊子", "己丑", "庚寅", "辛卯", "壬辰", "癸巳", "甲午", "乙未", "丙申", "丁酉", "戊戌", "己亥",
    "庚子", "辛丑", "壬寅", "癸卯", "甲辰", "乙巳", "丙午", "丁未", "戊申", "己酉", "庚戌", "辛亥",
    "壬子", "癸丑", "甲寅", "乙卯", "丙辰", "丁巳", "戊午", "己未", "庚申", "辛酉", "壬戌", "癸亥"
  ];

  const __ShiGanZhi = {
    "-1": "子", "0": "丑", "1": "寅", "2": "卯", "3": "辰", "4": "巳",
    "5": "午", "6": "未", "7": "申", "8": "酉", "9": "戌", "10": "亥", "11": "子"
  };

  const __MonthGanZhi = [
    ["0", null, null, null, null, null, null, null, null, null, null],
    ["1", "丙寅", "戊寅", "庚寅", "壬寅", "甲寅", "丙寅", "戊寅", "庚寅", "壬寅", "甲寅"],
    ["2", "丁卯", "己卯", "辛卯", "癸卯", "乙卯", "丁卯", "己卯", "辛卯", "癸卯", "乙卯"],
    ["3", "戊辰", "庚辰", "壬辰", "甲辰", "丙辰", "戊辰", "庚辰", "壬辰", "甲辰", "丙辰"],
    ["4", "己巳", "辛巳", "癸巳", "乙巳", "丁巳", "己巳", "辛巳", "癸巳", "乙巳", "丁巳"],
    ["5", "庚午", "壬午", "甲午", "丙午", "戊午", "庚午", "壬午", "甲午", "丙午", "戊午"],
    ["6", "辛未", "癸未", "乙未", "丁未", "己未", "辛未", "癸未", "乙未", "丁未", "己未"],
    ["7", "壬申", "甲申", "丙申", "戊申", "庚申", "壬申", "甲申", "丙申", "戊申", "庚申"],
    ["8", "癸酉", "乙酉", "丁酉", "己酉", "辛酉", "癸酉", "乙酉", "丁酉", "己酉", "辛酉"],
    ["9", "甲戌", "丙戌", "戊戌", "庚戌", "壬戌", "甲戌", "丙戌", "戊戌", "庚戌", "壬戌"],
    ["10", "乙亥", "丁亥", "己亥", "辛亥", "癸亥", "乙亥", "丁亥", "己亥", "辛亥", "癸亥"],
    ["11", "丙子", "戊子", "庚子", "壬子", "甲子", "丙子", "戊子", "庚子", "壬子", "甲子"],
    ["12", "丁丑", "己丑", "辛丑", "癸丑", "乙丑", "丁丑", "己丑", "辛丑", "癸丑", "乙丑"]
  ];

  // WuXing Enum in C#: Metal=0, Wood=1, Water=2, Fire=3, Earth=4
  const WuXingEnum = {
    Metal: 0,
    Wood: 1,
    Water: 2,
    Fire: 3,
    Earth: 4
  };

  const __RenYuan = {
    "子": [[WuXingEnum.Water, 100]],
    "丑": [[WuXingEnum.Earth, 60], [WuXingEnum.Water, 30], [WuXingEnum.Metal, 10]],
    "寅": [[WuXingEnum.Wood, 60], [WuXingEnum.Fire, 30], [WuXingEnum.Earth, 10]],
    "卯": [[WuXingEnum.Wood, 100]],
    "辰": [[WuXingEnum.Earth, 60], [WuXingEnum.Wood, 30], [WuXingEnum.Water, 10]],
    "巳": [[WuXingEnum.Fire, 60], [WuXingEnum.Metal, 30], [WuXingEnum.Earth, 10]],
    "午": [[WuXingEnum.Fire, 70], [WuXingEnum.Earth, 30]],
    "未": [[WuXingEnum.Earth, 60], [WuXingEnum.Fire, 30], [WuXingEnum.Wood, 10]],
    "申": [[WuXingEnum.Metal, 60], [WuXingEnum.Water, 30], [WuXingEnum.Earth, 10]],
    "酉": [[WuXingEnum.Metal, 100]],
    "戌": [[WuXingEnum.Earth, 60], [WuXingEnum.Metal, 30], [WuXingEnum.Fire, 10]],
    "亥": [[WuXingEnum.Water, 70], [WuXingEnum.Wood, 30]],
    "甲": [[WuXingEnum.Wood, 35]],
    "乙": [[WuXingEnum.Wood, 35]],
    "丙": [[WuXingEnum.Fire, 35]],
    "丁": [[WuXingEnum.Fire, 35]],
    "戊": [[WuXingEnum.Earth, 35]],
    "己": [[WuXingEnum.Earth, 35]],
    "庚": [[WuXingEnum.Metal, 35]],
    "辛": [[WuXingEnum.Metal, 35]],
    "壬": [[WuXingEnum.Water, 35]],
    "癸": [[WuXingEnum.Water, 35]]
  };

  const HideBranchMap = {
    "寅": ["甲", "丙", "戊"],
    "卯": ["乙"],
    "辰": ["戊", "乙", "癸"],
    "巳": ["丙", "庚", "戊"],
    "午": ["丁", "己"],
    "未": ["己", "丁", "乙"],
    "申": ["庚", "壬", "戊"],
    "酉": ["辛"],
    "戌": ["戊", "辛", "丁"],
    "亥": ["壬", "甲"],
    "子": ["癸"],
    "丑": ["己", "癸", "辛"]
  };

  const __ChangSheng = {
    "甲亥": "生", "乙午": "生", "丙寅": "生", "丁酉": "生", "戊寅": "生", "己酉": "生", "庚巳": "生", "辛子": "生", "壬申": "生", "癸卯": "生",
    "甲子": "沐", "乙巳": "沐", "丙卯": "沐", "丁申": "沐", "戊卯": "沐", "己申": "沐", "庚午": "沐", "辛亥": "沐", "壬酉": "沐", "癸寅": "沐",
    "甲丑": "冠", "乙辰": "冠", "丙辰": "冠", "丁未": "冠", "戊辰": "冠", "己未": "冠", "庚未": "冠", "辛戌": "冠", "壬戌": "冠", "癸丑": "冠",
    "甲寅": "祿", "乙卯": "祿", "丙巳": "祿", "丁午": "祿", "戊巳": "祿", "己午": "祿", "庚申": "祿", "辛酉": "祿", "壬亥": "祿", "癸子": "祿",
    "甲卯": "刃", "乙寅": "刃", "丙午": "刃", "丁巳": "刃", "戊午": "刃", "己巳": "刃", "庚酉": "刃", "辛申": "刃", "壬子": "刃", "癸亥": "刃",
    "甲辰": "衰", "乙丑": "衰", "丙未": "衰", "丁辰": "衰", "戊未": "衰", "己辰": "衰", "庚戌": "衰", "辛未": "衰", "壬丑": "衰", "癸戌": "衰",
    "甲巳": "病", "乙子": "病", "丙申": "病", "丁卯": "病", "戊申": "病", "己卯": "病", "庚亥": "病", "辛午": "病", "壬寅": "病", "癸酉": "病",
    "甲午": "死", "乙亥": "死", "丙酉": "死", "丁寅": "死", "戊酉": "死", "己寅": "死", "庚子": "死", "辛巳": "死", "壬卯": "死", "癸申": "死",
    "甲未": "墓", "乙戌": "墓", "丙戌": "墓", "丁丑": "墓", "戊戌": "墓", "己丑": "墓", "庚丑": "墓", "辛辰": "墓", "壬辰": "墓", "癸未": "墓",
    "甲申": "絕", "乙酉": "絕", "丙亥": "絕", "丁子": "絕", "戊亥": "絕", "己子": "絕", "庚寅": "絕", "辛卯": "絕", "壬巳": "絕", "癸午": "絕",
    "甲酉": "胎", "乙申": "胎", "丙子": "胎", "丁亥": "胎", "戊子": "胎", "己亥": "胎", "庚卯": "胎", "辛寅": "胎", "壬午": "胎", "癸巳": "胎",
    "甲戌": "養", "乙未": "養", "丙丑": "養", "丁戌": "養", "戊丑": "養", "己戌": "養", "庚辰": "養", "辛丑": "養", "壬未": "養", "癸辰": "養"
  };

  const __ShenSha = {
    "卯寅": "咸池", "巳寅": "亡神", "午寅": "將星", "申寅": "驛馬", "戌寅": "華蓋", "亥寅": "劫煞",
    "卯午": "咸池", "巳午": "亡神", "午午": "將星", "申午": "驛馬", "戌午": "華蓋", "亥午": "劫煞",
    "卯戌": "咸池", "巳戌": "亡神", "午戌": "將星", "申戌": "驛馬", "戌戌": "華蓋", "亥戌": "劫煞",
    "子亥": "咸池", "寅亥": "亡神", "卯亥": "將星", "巳亥": "驛馬", "未亥": "華蓋", "申亥": "劫煞",
    "子卯": "咸池", "寅卯": "亡神", "卯卯": "將星", "巳卯": "驛馬", "未卯": "華蓋", "申卯": "劫煞",
    "子未": "咸池", "寅未": "亡神", "卯未": "將星", "巳未": "驛馬", "未未": "華蓋", "申未": "劫煞",
    "午巳": "咸池", "申巳": "亡神", "酉巳": "將星", "亥巳": "驛馬", "丑巳": "華蓋", "寅巳": "劫煞",
    "午酉": "咸池", "申酉": "亡神", "酉酉": "將星", "亥酉": "驛馬", "丑酉": "華蓋", "寅酉": "劫煞",
    "午丑": "咸池", "申丑": "亡神", "酉丑": "將星", "亥丑": "驛馬", "丑丑": "華蓋", "寅丑": "劫煞",
    "酉申": "咸池", "亥申": "亡神", "子申": "將星", "寅申": "驛馬", "辰申": "華蓋", "巳申": "劫煞",
    "酉子": "咸池", "亥子": "亡神", "子子": "將星", "寅子": "驛馬", "辰子": "華蓋", "巳子": "劫煞",
    "酉辰": "咸池", "亥辰": "亡神", "子辰": "將星", "寅辰": "驛馬", "辰辰": "華蓋", "巳辰": "劫煞"
  };

  const __ShenSha2 = {
    "巳寅": "孤辰", "丑寅": "寡宿",
    "巳卯": "孤辰", "丑卯": "寡宿",
    "巳辰": "孤辰", "丑辰": "寡宿",
    "申巳": "孤辰", "辰巳": "寡宿",
    "申午": "孤辰", "辰午": "寡宿",
    "申未": "孤辰", "辰未": "寡宿",
    "亥申": "孤辰", "未申": "寡宿",
    "亥酉": "孤辰", "未酉": "寡宿",
    "亥戌": "孤辰", "未戌": "寡宿",
    "寅亥": "孤辰", "戌亥": "寡宿",
    "寅子": "孤辰", "戌子": "寡宿",
    "寅丑": "孤辰", "戌丑": "寡宿"
  };

  const __ShenSha3 = {
    "亥辰": "紅鸞", "子卯": "紅鸞", "丑寅": "紅鸞",
    "巳辰": "天喜", "午卯": "天喜", "未寅": "天喜",
    "寅丑": "紅鸞", "卯子": "紅鸞", "辰亥": "紅鸞",
    "申丑": "天喜", "酉子": "天喜", "戌亥": "天喜",
    "巳戌": "紅鸞", "午酉": "紅鸞", "未申": "紅鸞",
    "亥戌": "天喜", "子酉": "天喜", "丑申": "天喜",
    "申未": "紅鸞", "酉午": "紅鸞", "戌巳": "紅鸞",
    "寅未": "天喜", "卯午": "天喜", "辰巳": "天喜"
  };

  const __WenChang = ["甲巳", "乙午", "丙申", "丁酉", "戊申", "己酉", "庚亥", "辛子", "壬寅", "癸卯"];
  const __TianYi = ["寅丑", "卯寅", "辰卯", "巳辰", "午巳", "未午", "申未", "酉申", "戌酉", "亥戌", "子亥", "丑子"];

  const __TianGanShiShen = {
    "甲癸": "正印", "乙壬": "正印", "丙乙": "正印", "丁甲": "正印", "戊丁": "正印", "己丙": "正印", "庚己": "正印", "辛戊": "正印", "壬辛": "正印", "癸庚": "正印",
    "甲壬": "偏印", "乙癸": "偏印", "丙甲": "偏印", "丁乙": "偏印", "戊丙": "偏印", "己丁": "偏印", "庚戊": "偏印", "辛己": "偏印", "壬庚": "偏印", "癸辛": "偏印",
    "甲辛": "正官", "乙庚": "正官", "丙癸": "正官", "丁壬": "正官", "戊乙": "正官", "己甲": "正官", "庚丁": "正官", "辛丙": "正官", "壬己": "正官", "癸戊": "正官",
    "甲庚": "七殺", "乙辛": "七殺", "丙壬": "七殺", "丁癸": "七殺", "戊甲": "七殺", "己乙": "七殺", "庚丙": "七殺", "辛丁": "七殺", "壬戊": "七殺", "癸己": "七殺",
    "甲己": "正財", "乙戊": "正財", "丙辛": "正財", "丁庚": "正財", "戊癸": "正財", "己壬": "正財", "庚乙": "正財", "辛甲": "正財", "壬丁": "正財", "癸丙": "正財",
    "甲戊": "偏財", "乙己": "偏財", "丙庚": "偏財", "丁辛": "偏財", "戊壬": "偏財", "己癸": "偏財", "庚甲": "偏財", "辛乙": "偏財", "壬丙": "偏財", "癸丁": "偏財",
    "甲乙": "劫財", "乙甲": "劫財", "丙丁": "劫財", "丁丙": "劫財", "戊己": "劫財", "己戊": "劫財", "庚辛": "劫財", "辛庚": "劫財", "壬癸": "劫財", "癸壬": "劫財",
    "甲甲": "比肩", "乙乙": "比肩", "丙丙": "比肩", "丁丁": "比肩", "戊戊": "比肩", "己己": "比肩", "庚庚": "比肩", "辛辛": "比肩", "壬壬": "比肩", "癸癸": "比肩",
    "甲丁": "傷官", "乙丙": "傷官", "丙己": "傷官", "丁戊": "傷官", "戊辛": "傷官", "己庚": "傷官", "庚癸": "傷官", "辛壬": "傷官", "壬乙": "傷官", "癸甲": "傷官",
    "甲丙": "食神", "乙丁": "食神", "丙戊": "食神", "丁己": "食神", "戊庚": "食神", "己辛": "食神", "庚壬": "食神", "辛癸": "食神", "壬甲": "食神", "癸乙": "食神"
  };

  const __NianZhiShiShen = {
    "甲子": "正印", "乙子": "偏印", "丙子": "正官", "丁子": "七殺", "戊子": "正財", "己子": "偏財", "庚子": "傷官", "辛子": "食神", "壬子": "劫財", "癸子": "比肩",
    "甲丑": "正財", "乙丑": "偏財", "丙丑": "傷官", "丁丑": "食神", "戊丑": "劫財", "己丑": "比肩", "庚丑": "正印", "辛丑": "偏印", "壬丑": "正官", "癸丑": "七殺",
    "甲寅": "比肩", "乙寅": "劫財", "丙寅": "偏印", "丁寅": "正印", "戊寅": "七殺", "己寅": "正官", "庚寅": "偏財", "辛寅": "正財", "壬寅": "食神", "癸寅": "傷官",
    "甲卯": "劫財", "乙卯": "比肩", "丙卯": "正印", "丁卯": "偏印", "戊卯": "正官", "己卯": "七殺", "庚卯": "正財", "辛卯": "偏財", "壬卯": "傷官", "癸卯": "食神",
    "甲辰": "偏財", "乙辰": "正財", "丙辰": "食神", "丁辰": "傷官", "戊辰": "比肩", "己辰": "劫財", "庚辰": "偏印", "辛辰": "正印", "壬辰": "七殺", "癸辰": "正官",
    "甲巳": "食神", "乙巳": "傷官", "丙巳": "比肩", "丁巳": "劫財", "戊巳": "偏印", "己巳": "正印", "庚巳": "七殺", "辛巳": "正官", "壬巳": "偏財", "癸巳": "正財",
    "甲午": "傷官", "乙午": "食神", "丙午": "劫財", "丁午": "比肩", "戊午": "正印", "己午": "偏印", "庚午": "正官", "辛午": "七殺", "壬午": "正財", "癸午": "偏財",
    "甲未": "正財", "乙未": "偏財", "丙未": "傷官", "丁未": "食神", "戊未": "劫財", "己未": "比肩", "庚未": "正印", "辛未": "偏印", "壬未": "正官", "癸未": "七殺",
    "甲申": "七殺", "乙申": "正官", "丙申": "偏財", "丁申": "正財", "戊申": "食神", "己申": "傷官", "庚申": "比肩", "辛申": "劫財", "壬申": "偏印", "癸申": "正印",
    "甲酉": "正官", "乙酉": "七殺", "丙酉": "正財", "丁酉": "偏財", "戊酉": "傷官", "己酉": "食神", "庚酉": "劫財", "辛酉": "比肩", "壬酉": "正印", "癸酉": "偏印",
    "甲戌": "偏財", "乙戌": "正財", "丙戌": "食神", "丁戌": "傷官", "戊戌": "比肩", "己戌": "劫財", "庚戌": "偏印", "辛戌": "正印", "壬戌": "七殺", "癸戌": "正官",
    "甲亥": "偏印", "乙亥": "正印", "丙亥": "七殺", "丁亥": "正官", "戊亥": "偏財", "己亥": "正財", "庚亥": "食神", "辛亥": "傷官", "壬亥": "比肩", "癸亥": "劫財"
  };

  const Seng = [WuXingEnum.Water, WuXingEnum.Wood, WuXingEnum.Fire, WuXingEnum.Earth, WuXingEnum.Metal];
  const SengMapping = {
    "水": WuXingEnum.Water,
    "木": WuXingEnum.Wood,
    "火": WuXingEnum.Fire,
    "土": WuXingEnum.Earth,
    "金": WuXingEnum.Metal
  };

  const __Yang = new Set(["甲", "丙", "戊", "庚", "壬"]);
  const Solars = ["立春", "驚蟄", "清明", "立夏", "芒種", "小暑", "立秋", "白露", "寒露", "立冬", "大雪", "小寒"];
  const SolarSet = new Set(Solars);
  const MonthBase = [-1, 0, 31, -1, 30, 0, 31, 1, 32, 3, 33, 4, 34];

  const sTermInfo = [
    0, 21208, 42467, 63836, 85337, 107014, 128867, 150921,
    173149, 195551, 218072, 240693, 263343, 285989, 308563, 331033,
    353350, 375494, 397447, 419210, 440795, 462224, 483532, 504758
  ];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function isRunnian(year) {
    if (year % 100 === 0) {
      return year % 400 === 0;
    }
    return year % 4 === 0;
  }

  function daysInGregorianMonth(year, month) {
    const days = [0, 31, isRunnian(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return days[month];
  }

  // 優先使用內建精確節氣資料庫的冬至時間（台灣時間 UTC+8），超出範圍才退回近似公式
  function getWinterSolstice(yyyy) {
    const rawYear = root.BAZI_JIEQI_DATA && root.BAZI_JIEQI_DATA[String(yyyy)];
    const rawWs = rawYear && rawYear['冬至'];
    if (rawWs) {
      const m = rawWs.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
      if (m) {
        const ms = Date.UTC(
          parseInt(m[1], 10),
          parseInt(m[2], 10) - 1,
          parseInt(m[3], 10),
          parseInt(m[4], 10),
          parseInt(m[5], 10),
          m[6] !== undefined ? parseInt(m[6], 10) : 0
        );
        return { ms, iso: rawWs };
      }
    }
    const timeStamp = Math.trunc((31556925974.7 * (yyyy - 1900) + sTermInfo[23] * 60000) - 2208549300000);
    const iso = new Date(timeStamp).toISOString().replace(/\.000Z$/, 'Z').replace(/(\.\d*?[1-9])0+Z$/, '$1Z');
    return { ms: timeStamp, iso: iso };
  }

  // Prepare Lunar Table lookup with precomputed UTC ms for New Year
  let lunarTableCache = null;
  function getLunarTable() {
    if (!lunarTableCache && root.BAZI_LUNAR_TABLE) {
      lunarTableCache = root.BAZI_LUNAR_TABLE.map(item => {
        const parts = item.ny.split('-').map(Number);
        return {
          y: item.y,
          nyMs: Date.UTC(parts[0], parts[1] - 1, parts[2]),
          leap: item.leap,
          days: item.days
        };
      });
    }
    return lunarTableCache;
  }

  class LunisolarDateTime {
    constructor(yearOrStr, month, day, hour = 0, minute = 0, second = 0) {
      if (typeof yearOrStr === 'string') {
        // Parse "YYYY-MM-DD HH:mm" or "YYYY-MM-DDTHH:mm:ss"
        const m = yearOrStr.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
        if (!m) {
          throw new Error('Invalid date string: ' + yearOrStr);
        }
        this.Year = parseInt(m[1], 10);
        this.Month = parseInt(m[2], 10);
        this.Day = parseInt(m[3], 10);
        this.Hour = m[4] !== undefined ? parseInt(m[4], 10) : 0;
        this.Minute = m[5] !== undefined ? parseInt(m[5], 10) : 0;
        this.Second = m[6] !== undefined ? parseInt(m[6], 10) : 0;
      } else {
        this.Year = yearOrStr;
        this.Month = month;
        this.Day = day;
        this.Hour = hour;
        this.Minute = minute;
        this.Second = second;
      }

      this.DateTime = `${this.Year}-${pad2(this.Month)}-${pad2(this.Day)}T${pad2(this.Hour)}:${pad2(this.Minute)}:${pad2(this.Second)}`;
      Object.defineProperty(this, '_ms', {
        value: Date.UTC(this.Year, this.Month - 1, this.Day, this.Hour, this.Minute, this.Second),
        enumerable: false
      });

      this.LunisolarYear = 0;
      this.LunisolarMonth = 0;
      this.LunisolarDay = 0;
      this.IsLeap = false;

      this._calcLunisolar();

      const wsPrev = getWinterSolstice(this.LunisolarYear + 1911);
      this.IsAfterWinterSolstice = this._ms >= wsPrev.ms;

      const wsPrevYear = getWinterSolstice(this.LunisolarYear + 1910);
      const wsNextYear = getWinterSolstice(this.LunisolarYear + 1911);
      const dp = Math.abs((this._ms - wsPrevYear.ms) / 86400000);
      const np = Math.abs((wsNextYear.ms - this._ms) / 86400000);
      this.WinterSolstice = dp > np ? wsNextYear.iso : wsPrevYear.iso;
    }

    _calcLunisolar() {
      const table = getLunarTable();
      const dayUtc = Date.UTC(this.Year, this.Month - 1, this.Day);
      let entry = table[0];
      for (let i = table.length - 1; i >= 0; i--) {
        if (dayUtc >= table[i].nyMs) {
          entry = table[i];
          break;
        }
      }

      let diffDays = Math.round((dayUtc - entry.nyMs) / 86400000);
      let rawMonth = 1;
      for (let i = 0; i < entry.days.length; i++) {
        if (diffDays < entry.days[i]) {
          rawMonth = i + 1;
          break;
        }
        diffDays -= entry.days[i];
      }

      this.LunisolarYear = entry.y;
      this.LunisolarMonth = rawMonth;
      this.LunisolarDay = diffDays + 1;
      this.IsLeap = false;

      const leapMonth = entry.leap;
      if (leapMonth > 0) {
        if (leapMonth === this.LunisolarMonth) {
          this.IsLeap = true;
        }
        if (this.LunisolarMonth >= leapMonth) {
          this.LunisolarMonth = this.LunisolarMonth - 1;
        }
      }
    }
  }

  // C# DateTime.AddMonths semantics (clamping day to end of target month)
  function addMonthsCSharp(ldt, months) {
    let totalMonths = (ldt.Year * 12 + (ldt.Month - 1)) + months;
    let newYear = Math.floor(totalMonths / 12);
    let newMonth = (totalMonths % 12) + 1;
    let maxDay = daysInGregorianMonth(newYear, newMonth);
    let newDay = Math.min(ldt.Day, maxDay);
    return {
      Year: newYear,
      Month: newMonth,
      Day: newDay,
      Hour: ldt.Hour,
      Minute: ldt.Minute,
      Second: ldt.Second
    };
  }

  function addDaysCSharp(dtObj, days) {
    const ms = Date.UTC(dtObj.Year, dtObj.Month - 1, dtObj.Day, dtObj.Hour, dtObj.Minute, dtObj.Second) + days * 86400000;
    const d = new Date(ms);
    return {
      Year: d.getUTCFullYear(),
      Month: d.getUTCMonth() + 1,
      Day: d.getUTCDate(),
      Hour: d.getUTCHours(),
      Minute: d.getUTCMinutes(),
      Second: d.getUTCSeconds()
    };
  }

  // Cache parsed JieQi LunisolarDateTime objects per year
  const jieQiCache = {};
  function getYearJieQi(year) {
    if (!jieQiCache[year]) {
      const rawYear = root.BAZI_JIEQI_DATA[String(year)];
      if (!rawYear) {
        throw new Error('Year not found in BAZI_JIEQI_DATA: ' + year);
      }
      const list = [];
      for (const [k, v] of Object.entries(rawYear)) {
        list.push({ key: k, value: new LunisolarDateTime(v) });
      }
      jieQiCache[year] = list;
    }
    return jieQiCache[year];
  }

  function GetMonthBySolar(key) {
    for (let i = 0; i < Solars.length; i++) {
      if (Solars[i] === key) {
        return i + 1;
      }
    }
    return -1;
  }

  function GetSolarTerms(year) {
    const max = year + 2;
    const ret = new Map();
    for (let y = year - 1; y <= max; y++) {
      const yjq = getYearJieQi(y);
      for (const p of yjq) {
        if (SolarSet.has(p.key)) {
          ret.set(y * 100 + p.value.Month, p.value);
        }
      }
    }
    return ret;
  }

  function GetSolar(year, month) {
    const yjq = getYearJieQi(year);
    const m = yjq.find(x => x.value.Month === month && SolarSet.has(x.key)) || yjq.find(x => x.value.Month === month);
    return { name: m.key, time: m.value };
  }

  function getMonthBase(month) {
    return MonthBase[month];
  }

  function getCenturyByYear(year) {
    if (year % 100 === 0) {
      return Math.trunc(year / 100);
    }
    return Math.trunc(year / 100) + 1;
  }

  function getCenturyConst(century) {
    return (44 * (century - 17) + Math.trunc((century - 17) / 4) + 3) % 60;
  }

  function getRiGan(year, month, date) {
    const s = (year % 100 === 0 ? 100 : year % 100) - 1;
    const u = s % 4;
    const m = getMonthBase(month);
    const d = date;
    const x = getCenturyConst(getCenturyByYear(year));
    const sDiv4 = Math.trunc(s / 4);
    let r = sDiv4 * 6 + 5 * (sDiv4 * 3 + u) + m + d + x;
    if (isRunnian(year) && month > 2) {
      r += 1;
    }
    r %= 60;
    if (r === 0) {
      r = 60;
    }
    return r;
  }

  function getNianGanIndex(year) {
    let index = year % 10;
    if (index <= 3) {
      index += 10;
    }
    index -= 3;
    return index;
  }

  function getNianZhiIndex(year) {
    let r = (year + 7) % 12;
    if (r === 0) {
      r = 12;
    }
    return r;
  }

  function getYueGanIndex(nianGanIndex, lMonth) {
    let index = nianGanIndex * 2 + lMonth;
    index %= 10;
    if (index === 0) {
      index = 10;
    }
    return index;
  }

  function getYueZhiIndex(lMonth) {
    return lMonth;
  }

  function getShiZhiIndex(hour) {
    if (hour % 2 === 0) {
      return Math.trunc(hour / 2) - 1;
    }
    return Math.trunc((hour + 1) / 2) - 1;
  }

  function getShiGanIndex(riGanIndex, shiZhiIndex) {
    let index = (riGanIndex * 2 + shiZhiIndex) % 10;
    if (index === 0) {
      index = 10;
    }
    return index;
  }

  function createHoroscopeResult() {
    return {
      YearStems: "",
      MonthStems: "",
      DateStems: "",
      HourStems: "",
      YearBranches: "",
      MonthBranches: "",
      DateBranches: "",
      HourBranches: "",
      UseNextDay: false,
      UseNextYear: false,
      get Year() { return (this.YearStems || "") + (this.YearBranches || ""); },
      get Month() { return (this.MonthStems || "") + (this.MonthBranches || ""); },
      get Date() { return (this.DateStems || "") + (this.DateBranches || ""); },
      get Hour() { return (this.HourStems || "") + (this.HourBranches || ""); },
      toJSON() {
        return {
          YearStems: this.YearStems,
          MonthStems: this.MonthStems,
          DateStems: this.DateStems,
          HourStems: this.HourStems,
          YearBranches: this.YearBranches,
          MonthBranches: this.MonthBranches,
          DateBranches: this.DateBranches,
          HourBranches: this.HourBranches,
          UseNextDay: this.UseNextDay,
          UseNextYear: this.UseNextYear,
          Year: this.Year,
          Month: this.Month,
          Date: this.Date,
          Hour: this.Hour
        };
      }
    };
  }

  function getRenYuan(bazi) {
    const counts = [0, 0, 0, 0, 0]; // Metal, Wood, Water, Fire, Earth
    const list = [
      bazi.YearBranches, bazi.MonthBranches, bazi.MonthBranches, bazi.DateBranches, bazi.HourBranches,
      bazi.YearStems, bazi.MonthStems, bazi.DateStems, bazi.HourStems
    ];
    for (const z of list) {
      const ls = __RenYuan[z];
      if (ls) {
        for (const [wx, val] of ls) {
          counts[wx] += val;
        }
      }
    }
    return {
      counts,
      json: {
        Metal: counts[WuXingEnum.Metal],
        Wood: counts[WuXingEnum.Wood],
        Water: counts[WuXingEnum.Water],
        Fire: counts[WuXingEnum.Fire],
        Earth: counts[WuXingEnum.Earth]
      }
    };
  }

  function getHideBranch(bazi) {
    const ret = { Year: [], Month: [], Date: [], Hour: [] };
    for (const s of (HideBranchMap[bazi.YearBranches] || [])) {
      ret.Year.push({ Stems: s, RenYuan: __TianGanShiShen[bazi.DateStems + s] });
    }
    for (const s of (HideBranchMap[bazi.MonthBranches] || [])) {
      ret.Month.push({ Stems: s, RenYuan: __TianGanShiShen[bazi.DateStems + s] });
    }
    for (const s of (HideBranchMap[bazi.DateBranches] || [])) {
      ret.Date.push({ Stems: s, RenYuan: __TianGanShiShen[bazi.DateStems + s] });
    }
    if (bazi.HourBranches) {
      for (const s of (HideBranchMap[bazi.HourBranches] || [])) {
        ret.Hour.push({ Stems: s, RenYuan: __TianGanShiShen[bazi.DateStems + s] });
      }
    }
    return ret;
  }

  function getMeNotMe(wuxingResult, renyuanCounts) {
    const type = SengMapping[wuxingResult.DateStems];
    const me = [];
    const notme = [];
    for (let i = 0; i < Seng.length; i++) {
      if (Seng[i] === type) {
        me.push(Seng[i]);
        let prev = i - 1;
        if (prev < 0) prev = Seng.length - 1;
        me.push(Seng[prev]);
        break;
      }
    }
    let start = false;
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < Seng.length; i++) {
        if (!start && me.includes(Seng[i])) {
          start = true;
        }
        if (start && !me.includes(Seng[i])) {
          notme.push(Seng[i]);
        }
      }
    }
    me.reverse();

    const meItems = me.map(key => ({ Wuxing: key, Value: renyuanCounts[key] }));
    const notMeItems = [];
    for (const key of notme) {
      notMeItems.push({ Wuxing: key, Value: renyuanCounts[key] });
      if (notMeItems.length === 3) break;
    }

    return {
      Me: {
        Items: meItems,
        Value: meItems.reduce((acc, x) => acc + x.Value, 0)
      },
      NotMe: {
        Items: notMeItems,
        Value: notMeItems.reduce((acc, x) => acc + x.Value, 0)
      }
    };
  }

  function addShenRecord(shens, key, val) {
    if (!shens[key]) shens[key] = [];
    shens[key].push(val);
  }

  function getShenShaGroup(bazi, shens, dict) {
    const ret = { Year: null, Month: null, Date: null, Hour: null };
    const mVal = dict[bazi.MonthBranches + bazi.YearBranches];
    if (mVal !== undefined) {
      ret.Month = mVal;
      addShenRecord(shens, mVal, bazi.YearBranches + bazi.MonthBranches);
    }
    const dVal = dict[bazi.DateBranches + bazi.YearBranches];
    if (dVal !== undefined) {
      ret.Date = dVal;
      addShenRecord(shens, dVal, bazi.YearBranches + bazi.DateBranches);
    }
    const hVal = dict[bazi.HourBranches + bazi.YearBranches];
    if (hVal !== undefined) {
      ret.Hour = hVal;
      addShenRecord(shens, hVal, bazi.YearBranches + bazi.HourBranches);
    }
    return ret;
  }

  function getWenChang(bazi, shens) {
    const ret = { Year: null, Month: null, Date: null, Hour: null };
    if (__WenChang.includes(bazi.DateStems + bazi.YearBranches)) {
      ret.Year = "文昌";
      addShenRecord(shens, "文昌", bazi.DateStems + bazi.YearBranches);
    }
    if (__WenChang.includes(bazi.DateStems + bazi.MonthBranches)) {
      ret.Month = "文昌";
      addShenRecord(shens, "文昌", bazi.DateStems + bazi.MonthBranches);
    }
    if (__WenChang.includes(bazi.DateStems + bazi.DateBranches)) {
      ret.Date = "文昌";
      addShenRecord(shens, "文昌", bazi.DateStems + bazi.DateBranches);
    }
    if (__WenChang.includes(bazi.DateStems + bazi.HourBranches)) {
      ret.Hour = "文昌";
      addShenRecord(shens, "文昌", bazi.DateStems + bazi.HourBranches);
    }
    return ret;
  }

  function getTianYi(bazi, shens) {
    const ret = { Year: null, Month: null, Date: null, Hour: null };
    if (__TianYi.includes(bazi.MonthBranches + bazi.YearBranches)) {
      ret.Year = "天醫";
      addShenRecord(shens, "天醫", bazi.MonthBranches + bazi.YearBranches);
    }
    if (__TianYi.includes(bazi.MonthBranches + bazi.DateBranches)) {
      ret.Date = "天醫";
      addShenRecord(shens, "天醫", bazi.MonthBranches + bazi.DateBranches);
    }
    if (__TianYi.includes(bazi.MonthBranches + bazi.HourBranches)) {
      ret.Hour = "天醫";
      addShenRecord(shens, "天醫", bazi.MonthBranches + bazi.HourBranches);
    }
    return ret;
  }

  function getTianLuoDiWang(bazi, shens) {
    const ret = { Year: null, Month: null, Date: null, Hour: null };
    const branches = bazi.YearBranches + bazi.MonthBranches + bazi.DateBranches + bazi.HourBranches;
    if (branches.includes("戌") && branches.includes("亥")) {
      if (bazi.YearBranches === "戌" || bazi.YearBranches === "亥") ret.Year = "天羅";
      if (bazi.MonthBranches === "戌" || bazi.MonthBranches === "亥") ret.Month = "天羅";
      if (bazi.DateBranches === "戌" || bazi.DateBranches === "亥") ret.Date = "天羅";
      if (bazi.HourBranches === "戌" || bazi.HourBranches === "亥") ret.Hour = "天羅";
      shens["天羅"] = ["戌亥"];
    }
    if (branches.includes("辰") && branches.includes("巳")) {
      if (bazi.YearBranches === "辰" || bazi.YearBranches === "巳") ret.Year = "地網";
      if (bazi.MonthBranches === "辰" || bazi.MonthBranches === "巳") ret.Month = "地網";
      if (bazi.DateBranches === "辰" || bazi.DateBranches === "巳") ret.Date = "地網";
      if (bazi.HourBranches === "辰" || bazi.HourBranches === "巳") ret.Hour = "地網";
      shens["地網"] = ["辰巳"];
    }
    return ret;
  }

  function getShiShen(bazi) {
    return [
      {
        Year: __TianGanShiShen[bazi.DateStems + bazi.YearStems],
        Month: __TianGanShiShen[bazi.DateStems + bazi.MonthStems],
        Date: null,
        Hour: __TianGanShiShen[bazi.DateStems + bazi.HourStems] || ""
      },
      {
        Year: __NianZhiShiShen[bazi.DateStems + bazi.YearBranches],
        Month: __NianZhiShiShen[bazi.DateStems + bazi.MonthBranches],
        Date: __NianZhiShiShen[bazi.DateStems + bazi.DateBranches],
        Hour: __NianZhiShiShen[bazi.DateStems + bazi.HourBranches] || ""
      }
    ];
  }

  function getChangSheng(bazi) {
    return {
      Year: __ChangSheng[bazi.DateStems + bazi.YearBranches],
      Month: __ChangSheng[bazi.DateStems + bazi.MonthBranches],
      Date: __ChangSheng[bazi.DateStems + bazi.DateBranches],
      Hour: __ChangSheng[bazi.DateStems + bazi.HourBranches] || ""
    };
  }

  function getShenShas(bazi) {
    const ret = {};
    const gShenSha = (key, src) => {
      for (const [k, v] of Object.entries(src)) {
        if (v === key && k.substring(1) === bazi.YearBranches) {
          ret[key] = k.substring(0, 1);
          break;
        }
      }
    };

    gShenSha("驛馬", __ShenSha);
    gShenSha("咸池", __ShenSha);
    gShenSha("亡神", __ShenSha);
    gShenSha("將星", __ShenSha);
    gShenSha("華蓋", __ShenSha);
    gShenSha("劫煞", __ShenSha);

    gShenSha("孤辰", __ShenSha2);
    gShenSha("寡宿", __ShenSha2);

    gShenSha("紅鸞", __ShenSha3);
    gShenSha("天喜", __ShenSha3);

    const wc = __WenChang.find(x => x.startsWith(bazi.DateStems));
    if (wc) ret["文昌"] = wc.substring(1, 2);

    const ty = __TianYi.find(x => x.startsWith(bazi.MonthBranches));
    if (ty) ret["天醫"] = ty.substring(1, 2);

    ret["天羅"] = "戌亥";
    ret["地網"] = "辰巳";

    return ret;
  }

  function GetNianGan(year) {
    const nianGanIndex = getNianGanIndex(year);
    const YearStems = __TianGan[nianGanIndex];
    const nianZhiIndex = getNianZhiIndex(year);
    const YearBranches = __NianZhi[nianZhiIndex];
    return { YearStems, YearBranches };
  }

  function getDaYun(date, bazi, isMale) {
    const map = GetSolarTerms(date.Year);
    const sun = __Yang.has(bazi.YearStems);
    let useNext = true; // 陽男陰女
    if ((!sun && isMale) || (sun && !isMale)) {
      useNext = false;
    }

    let DiffHours = 0;
    const diffs = [];
    for (const x of map.values()) {
      const totalHours = useNext
        ? (x._ms - date._ms) / 3600000
        : (date._ms - x._ms) / 3600000;
      if (useNext ? totalHours > 0 : totalHours >= 0) {
        diffs.push(totalHours);
      }
    }
    diffs.sort((a, b) => a - b);
    DiffHours = diffs[0] || 0;

    const diffHoursInt = Math.trunc(DiffHours);
    const halfHours = Math.trunc(diffHoursInt / 2);
    const mm = Math.trunc(halfHours / 12) * 4;
    let target = addMonthsCSharp(date, mm);
    const dd = (halfHours % 12) * 10;
    target = addDaysCSharp(target, dd);

    const targetLunar = new LunisolarDateTime(
      target.Year, target.Month, target.Day, target.Hour, target.Minute, target.Second
    );
    const start = (targetLunar.LunisolarYear - date.LunisolarYear) + 1;

    const list = [];
    let tg = __TianGan.indexOf(bazi.MonthStems);
    let nz = __NianZhi.indexOf(bazi.MonthBranches);

    for (let i = 0; i < 9; i++) {
      if (useNext) {
        tg = (tg + 1) % __TianGan.length;
        if (tg === 0) tg = 1;
        nz = (nz + 1) % __NianZhi.length;
        if (nz === 0) nz = 1;
      } else {
        tg--;
        if (tg <= 0) tg = __TianGan.length - 1;
        nz--;
        if (nz <= 0) nz = __NianZhi.length - 1;
      }
      const YearStems = __TianGan[tg];
      const YearBranches = __NianZhi[nz];
      list.push({
        Year: date.Year + start + i * 10,
        Age: start + i * 10,
        YearStems,
        YearBranches,
        YearStemBranch: YearStems + YearBranches
      });
    }
    return list;
  }

  function getLiuNian(date, nowYear) {
    const age = nowYear - date.Year;
    const bazi = GetNianGan(date.Year);
    let tg = __TianGan.indexOf(bazi.YearStems);
    let nz = __NianZhi.indexOf(bazi.YearBranches);

    // 固定輸出 9 筆流年（當 age <= 4 時從 1 歲／出生年起排 9 年，避免漏掉 1 歲或不足 9 欄跑版）
    const start = Math.max(0, age - 4);
    const end = start + 8;
    const ret = [];
    if (start === 0) {
      ret.push({
        Year: date.Year,
        Age: 1,
        YearStems: __TianGan[tg],
        YearBranches: __NianZhi[nz],
        YearStemBranch: __TianGan[tg] + __NianZhi[nz]
      });
    }
    for (let i = 1; i <= end; i++) {
      tg = (tg + 1) % __TianGan.length;
      if (tg === 0) tg = 1;
      nz = (nz + 1) % __NianZhi.length;
      if (nz === 0) nz = 1;
      if (start <= i && i <= end) {
        ret.push({
          Year: date.Year + i,
          Age: i + 1,
          YearStems: __TianGan[tg],
          YearBranches: __NianZhi[nz],
          YearStemBranch: __TianGan[tg] + __NianZhi[nz]
        });
      }
    }
    return ret;
  }

  /**
   * 完整對應 Horoscope.mono.exe + getHoroscope.inc.php 的 getHoroscope(dateTimeStr, isMale, isTimeNotSure, name, nowYear)
   */
  function getHoroscope(dateTimeStr, isMaleInput, isTimeNotSureInput, nameInput, customNowYear) {
    const isMale = Number(isMaleInput) === 1 || isMaleInput === true;
    const HourNotSure = Number(isTimeNotSureInput) === 1 || isTimeNotSureInput === true;
    const name = (nameInput && String(nameInput).trim() !== '') ? String(nameInput).trim() : '無名';
    const nowYear = customNowYear !== undefined ? Number(customNowYear) : new Date().getFullYear();

    const date = new LunisolarDateTime(dateTimeStr);
    const __bazi = createHoroscopeResult();
    const result = createHoroscopeResult();

    let nianGanIndex = getNianGanIndex(date.LunisolarYear + 1911);
    let y1 = __TianGan[nianGanIndex];
    __bazi.YearStems = y1;
    result.YearStems = __WuXing[y1];

    let nianZhiIndex = getNianZhiIndex(date.LunisolarYear + 1911);
    let y2 = __NianZhi[nianZhiIndex];
    __bazi.YearBranches = y2;
    result.YearBranches = __WuXing[y2];

    let yueGanIndex = getYueGanIndex(getNianGanIndex(date.LunisolarYear + 1911), date.LunisolarMonth);
    y1 = __TianGan[yueGanIndex];
    __bazi.MonthStems = y1;
    result.MonthStems = __WuXing[y1];

    let yueZhiIndex = getYueZhiIndex(date.LunisolarMonth);
    y2 = __YueZhi[yueZhiIndex];
    __bazi.MonthBranches = y2;
    result.MonthBranches = __WuXing[y2];

    const solarInfo = GetSolar(date.Year, date.Month);
    let month = GetMonthBySolar(solarInfo.name);
    if (date._ms < solarInfo.time._ms) {
      month--;
      if (month <= 0) {
        month = 12;
      }
    }
    // 節氣月柱（五虎遁）：
    // 國曆 1~2 月尚未交立春時（節氣月為 11 子月或 12 丑月），仍屬上一節氣年（date.Year - 1）；
    // 一旦交立春後（節氣月為 1 寅月起至年底），即屬當年度節氣年（date.Year）。
    const monthYear = (date.Month <= 2 && month >= 11) ? (date.Year - 1) : date.Year;
    const monthNianGanIndex = getNianGanIndex(monthYear);
    const ms = __MonthGanZhi[month][monthNianGanIndex];
    __bazi.MonthStems = ms.substring(0, 1);
    result.MonthStems = __WuXing[__bazi.MonthStems];
    __bazi.MonthBranches = ms.substring(1, 2);
    result.MonthBranches = __WuXing[__bazi.MonthBranches];

    // 日干及日支
    let serial = getRiGan(date.Year, date.Month, date.Day);
    let riGan = __JiaZi[serial];
    let riGanIndex = __TianGan.indexOf(riGan.substring(0, 1));
    __bazi.DateStems = riGan.substring(0, 1);
    __bazi.DateBranches = riGan.substring(1, 2);
    result.DateStems = __WuXing[__bazi.DateStems];
    result.DateBranches = __WuXing[__bazi.DateBranches];

    // 時支與時干
    const shiZhiIndex = getShiZhiIndex(date.Hour);
    __bazi.HourBranches = __ShiGanZhi[String(shiZhiIndex)];
    result.HourBranches = __WuXing[__bazi.HourBranches];

    const shiGanIndex = getShiGanIndex(riGanIndex, shiZhiIndex);
    __bazi.HourStems = __TianGan[shiGanIndex];
    result.HourStems = __WuXing[__bazi.HourStems];

    // 冬至換年柱
    if (date.IsAfterWinterSolstice) {
      nianGanIndex = getNianGanIndex(date.LunisolarYear + 1911 + 1);
      y1 = __TianGan[nianGanIndex];
      __bazi.YearStems = y1;
      result.YearStems = __WuXing[y1];

      nianZhiIndex = getNianZhiIndex(date.LunisolarYear + 1911 + 1);
      y2 = __NianZhi[nianZhiIndex];
      __bazi.YearBranches = y2;
      result.YearBranches = __WuXing[y2];

      __bazi.UseNextYear = true;
    }

    // 子時換日柱 (23時以後，時辰待確認時不換日柱)
    if (!HourNotSure && date.Hour >= 23) {
      serial = getRiGan(date.Year, date.Month, date.Day + 1);
      riGan = __JiaZi[serial];
      riGanIndex = __TianGan.indexOf(riGan.substring(0, 1));
      __bazi.DateStems = riGan.substring(0, 1);
      __bazi.DateBranches = riGan.substring(1, 2);
      result.DateStems = __WuXing[__bazi.DateStems];
      result.DateBranches = __WuXing[__bazi.DateBranches];

      __bazi.UseNextDay = true;
    }

    if (HourNotSure) {
      __bazi.HourBranches = "";
      __bazi.HourStems = "";
    }

    const renyuanObj = getRenYuan(__bazi);
    const shens = {};

    const retData = {
      date: {
        DateTime: date.DateTime,
        Year: date.Year,
        Month: date.Month,
        Day: date.Day,
        Hour: date.Hour,
        Minute: date.Minute,
        Second: date.Second,
        LunisolarYear: date.LunisolarYear,
        LunisolarMonth: date.LunisolarMonth,
        LunisolarDay: date.LunisolarDay,
        IsLeap: date.IsLeap,
        IsAfterWinterSolstice: date.IsAfterWinterSolstice,
        WinterSolstice: date.WinterSolstice
      },
      bazi: __bazi.toJSON(),
      wuxing: result.toJSON(),
      me: getMeNotMe(result, renyuanObj.counts),
      renyuan: renyuanObj.json,
      ShenSha: getShenShaGroup(__bazi, shens, __ShenSha),
      ShenSha2: getShenShaGroup(__bazi, shens, __ShenSha2),
      ShenSha3: getShenShaGroup(__bazi, shens, __ShenSha3),
      WenChang: getWenChang(__bazi, shens),
      TianYi: getTianYi(__bazi, shens),
      TianLuoDiWang: getTianLuoDiWang(__bazi, shens),
      ShiShen: getShiShen(__bazi),
      ChangSheng: getChangSheng(__bazi),
      DaYun: getDaYun(date, __bazi, isMale),
      LiuNian: getLiuNian(date, nowYear),
      HideBranch: getHideBranch(__bazi),
      shens: shens,
      ssmap: getShenShas(__bazi),
      HourNotSure: HourNotSure
    };

    if (HourNotSure) {
      retData.ShiShen[0].Hour = "";
      retData.bazi.HourStems = "";
      retData.bazi.HourBranches = "";
      retData.bazi.Hour = "";
      retData.HideBranch.Hour = [];
      retData.ChangSheng.Hour = "";
      retData.ShenSha.Hour = "";
      retData.ShenSha2.Hour = "";
      retData.ShenSha3.Hour = "";
      retData.wuxing.HourStems = "";
      retData.wuxing.HourBranches = "";
      retData.wuxing.Hour = "";
    }

    // getHoroscope.inc.php 附加欄位
    const hourStemsText = [
      '早子', '丑', '丑', '寅', '寅', '卯',
      '卯', '辰', '辰', '巳', '巳', '午',
      '午', '未', '未', '申', '申', '酉',
      '酉', '戌', '戌', '亥', '亥', '夜子'
    ];
    const yangList = ['甲', '丙', '戊', '庚', '壬'];
    const zhengList = ['子', '午', '卯', '酉'];
    const shengList = ['寅', '申', '巳', '亥'];

    const stems = [
      retData.bazi.YearStems,
      retData.bazi.MonthStems,
      retData.bazi.DateStems,
      retData.bazi.HourStems
    ];
    const branches = [
      retData.bazi.YearBranches,
      retData.bazi.MonthBranches,
      retData.bazi.DateBranches,
      retData.bazi.HourBranches
    ];

    const counts = { Yin: 0, Yang: 0, Zheng: 0, Sheng: 0, Ku: 0 };
    for (const s of stems) {
      if (!s) continue;
      if (yangList.includes(s)) {
        counts.Yang++;
      } else {
        counts.Yin++;
      }
    }
    for (const b of branches) {
      if (!b) continue;
      if (zhengList.includes(b)) {
        counts.Zheng++;
      } else if (shengList.includes(b)) {
        counts.Sheng++;
      } else {
        counts.Ku++;
      }
    }

    retData.NowYear = nowYear;
    retData.Gender = isMale ? 'M' : 'F';
    retData.Counts = counts;
    retData.HourStemsText = hourStemsText[date.Hour] || '早子';
    retData.WuXing = ['金', '木', '水', '火', '土'];
    retData.WuXingCss = {
      '金': 'gold',
      '木': 'wood',
      '水': 'water',
      '火': 'fire',
      '土': 'mud'
    };
    retData.Name = name;

    return retData;
  }

  root.BaziEngine = {
    LunisolarDateTime,
    getHoroscope,
    __WuXing
  };
})(typeof window !== 'undefined' ? window : globalThis);
