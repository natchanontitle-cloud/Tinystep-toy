/* Tiny Step Kids · Coding & Thinking Lab · UI module
   Mounts into <section id="v-lab"> of index.html. Talks to the host app only through window.TSKHost
   (adm, applyView, saveAdm, signedIn, childRef, sendRow, radar, SK_TH, SK_EN, TOYS, ageOf, wdot, authed).
   Practice data lives in localStorage 'tsk-lab-v1', separate from assessment data. */
(function () {
'use strict';
const D = window.TSKLabData;
const host = () => window.TSKHost || {}; // bridge set by index.html (adm, applyView, signedIn, childRef, sendRow, radar, SK_TH/EN, TOYS, ageOf, wdot, authed)
const lang = () => { const a = host().adm; return a && a.lang === 'th' ? 'th' : 'en'; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tx = (o, L) => o == null ? '' : typeof o === 'string' ? o : (o[L || lang()] ?? o.en ?? o.th);
const nl = s => esc(s).replace(/\n/g, '<br>');

/* ---------- i18n ---------- */
const I = {
  th: { title: 'Coding & Thinking Lab', sub: 'ฝึกคิดแบบนักโค้ดตัวน้อย ผ่านเกม ภารกิจ และ Worksheet', tLearn: 'เรียนรู้และสำรวจ', tPractice: 'ฝึกทักษะ', tGames: 'เกมฝึกคิด', tGrand: 'ภารกิจใหญ่', tProg: 'ความคืบหน้า', tBook: 'สมุดแบบฝึกพิมพ์ได้',
    level: 'ระดับ', guest: 'ผู้เยี่ยมชม', forKid: 'กำลังฝึก: {n}', autoLv: 'แนะนำตามอายุ: {l}',
    learnIntro: 'ทักษะ 16 อย่างใน 3 กลุ่ม แตะการ์ดเพื่อดูคำอธิบาย ตัวอย่าง และกิจกรรมทำที่บ้าน', helps: 'ช่วยส่งเสริมพัฒนาการด้าน', kidSay: 'อธิบายให้เด็กฟัง', example: 'ตัวอย่าง', atHome: 'ลองทำที่บ้าน (ไม่ใช้จอ)', practiceNow: 'ฝึกทักษะนี้', close: 'ปิด',
    mapH: 'Lab เชื่อมกับพัฒนาการของ Tiny Step อย่างไร', mapP: 'ทุกกิจกรรมผูกกับ 6 ด้านบนกราฟพัฒนาการเดิม ผู้ปกครองจะเห็นว่ากิจกรรมช่วยด้านไหน',
    structH: 'เรียน 3 แบบ × 3 ระดับ', sA: 'A · ฝึกทีละทักษะ', sAp: 'เรียงคำสั่ง หารูปแบบ แก้บั๊ก ตั้งเงื่อนไข', sB: 'B · โจทย์ผสม', sBp: 'หลายทักษะในโจทย์เดียว', sC: 'C · ภารกิจใหญ่', sCp: 'Save the Magic Forest ใช้ทุกทักษะ',
    pickSkill: 'A · ฝึกทีละทักษะ', pickSkillP: 'เลือกทักษะ แต่ละรอบมี 5 ข้อ (หุ่นยนต์ 3 ข้อ)', integH: 'B · โจทย์ผสม (Integrated Challenge)', integP: 'หลายทักษะรวมกันในภารกิจเดียว',
    q: 'ข้อ {i} จาก {n}', check: 'ตรวจคำตอบ', next: 'ข้อต่อไป', again: 'ลองอีกครั้ง', good: ['เก่งมาก!', 'ถูกต้อง!', 'สุดยอด!', 'เยี่ยมเลย!'], tryMsg: 'ยังไม่ใช่ ลองดูอีกนิดนะ', wrongShow: 'ไม่เป็นไร คำตอบที่ถูกเป็นสีเขียว',
    doneH: 'จบรอบแล้ว!', doneP: 'ถูกตั้งแต่ครั้งแรก {s} จาก {n} ข้อ', back: '← กลับ', more: 'เล่นอีกรอบ', saved: 'บันทึกความคืบหน้าแล้ว',
    pickAll: 'เลือกให้ครบ {n} ข้อ', orderTap: 'แตะตามลำดับ 1, 2, 3 ...', reset: 'เริ่มใหม่', basketA: 'ตะกร้า A', basketB: 'ตะกร้า B', sortTap: 'แตะรูปเพื่อสลับ A / B',
    findTap: 'แตะรูปที่ใช่', memWatch: 'ดูให้ดี...', memGo: 'ถึงตาหนูแล้ว! กดตามลำดับ', memShow: 'เริ่มดู',
    run: '▶ เริ่ม', stop: '■ หยุด', clear: 'ล้าง', del: '⌫ ลบ', rep: '× รอบ', hint: '💡 คำใบ้', hintLeft: 'เหลือ {n}', blocks: 'บล็อก {a}/{b}', blocksN: 'บล็อก {a}', editFn: 'แก้ ⭐', doneFn: 'เสร็จ ⭐', fnIs: '⭐ =', prog: 'โปรแกรมของหนู', tapAdd: 'แตะลูกศรเพื่อเพิ่มคำสั่ง', selTip: 'แตะบล็อกเพื่อเลือก แล้วกดลูกศรเพื่อเปลี่ยน',
    eEdge: 'โอ๊ะ! บล็อกที่ {b} พาหุ่นยนต์ออกนอกแผนที่', eTree: 'ตุ้บ! บล็อกที่ {b} ชนต้นไม้ 🌳', eWater: 'จ๋อม! บล็อกที่ {b} พาลงน้ำ 🌊', eBridge: 'สะพานยังพังอยู่ 🪵 ใช้ 🔧 ก่อนข้าม (บล็อกที่ {b})', eShort: 'หุ่นยนต์ยังไม่ถึงเป้าหมาย ต่ออีกนิด', eItems: 'ยังเก็บ 🍓 ไม่ครบ ({a}/{b})', eLong: 'โปรแกรมยาวเกินไป', eLimit: 'ไปถึงแล้ว! แต่ใช้ {a} บล็อก ลองให้ไม่เกิน {b} บล็อก (ใช้ × ช่วย)', eFn: 'ใส่ท่าใน ⭐ ก่อนนะ',
    okRobot: 'ถึงแล้ว! 🎉', planMore: 'ถึงแล้ว! ใช้ {a} ก้าว ทางที่สั้นที่สุดคือ {b} ก้าว ลองอีกไหม?', varAsk: 'ตอนนี้ 📦 กล่อง = เท่าไร?',
    h1: 'คำใบ้ 1:', h2: 'คำใบ้ 2: เป้าหมายถัดไปเรืองแสง และก้าวแรกคือ {d}', h3: 'คำใบ้ 3: จุดสีม่วงคือครึ่งทางแรก ที่เหลือหนูลองต่อเอง', h3dbg: 'คำใบ้ 3: บั๊กอยู่ในบล็อกที่เรืองแสง', h3fn: 'คำใบ้ 3: ใน ⭐ มี {n} ลูกศร เริ่มด้วย {d}', hGen: 'ลองนับช่องก่อน แล้วแบ่งทางเป็นช่วง ๆ', noHint: 'ใช้คำใบ้ครบแล้ว ลองคิดต่ออีกนิดนะ',
    gamesP: 'เกมสั้น ๆ ฝึกสมอง EF ทำวันละนิดก็พอ', gMem: 'หุ่นยนต์ความจำ', gMemP: 'จำลูกศรแล้วกดตาม', gIc: 'จับกระต่าย ห้ามจับจิ้งจอก', gIcP: 'หยุดก่อนคิด กดเฉพาะ 🐰', gCf: 'สลับกติกา', gCfP: 'แยกตามสี แล้วเปลี่ยนเป็นแยกตามรูป', gMaze: 'เขาวงกตไม่รู้จบ', gMazeP: 'พาหุ่นยนต์กลับบ้านไปเรื่อย ๆ', play: 'เล่น',
    round: 'รอบ {i}/{n}', score: 'คะแนน {s}/{n}', catchBtn: 'จับ! 🧺', icTip: 'เห็น 🐰 ให้กด “จับ!” (หรือ Space) · เห็น 🦊 อย่ากด', ruleColor: 'กติกา: แยกตาม “สี” 🎨', ruleShape: 'กติกา: แยกตาม “รูปร่าง” 🔷', ruleSwitch: 'เปลี่ยนกติกาแล้ว!', start: 'เริ่ม', solved: 'ผ่านแล้ว {n} ด่าน', newMaze: 'ด่านใหม่',
    grandH: 'Save the Magic Forest 🌳', grandP: 'ป่าวิเศษต้องการความช่วยเหลือ! ควบคุมหุ่นยนต์ช่วยสัตว์ เก็บอาหาร ซ่อมสะพาน ผ่านเขาวงกต ด่านถัดไปเปิดเมื่อผ่านด่านก่อนหน้า มีหลายวิธีแก้ และมีคำใบ้ 3 ขั้น (ไม่เฉลยทันที)', locked: 'ล็อกอยู่', newForest: '🔀 ป่าแบบใหม่', saved6: 'ช่วยป่าวิเศษสำเร็จแล้ว! 🎉🌳', mission: 'ภารกิจ {i}', nextM: 'ภารกิจต่อไป →', toMap: 'กลับแผนที่', skillsUsed: 'ทักษะที่ใช้',
    progH: 'ความคืบหน้า', progSep: 'ข้อมูลการฝึกนี้แยกจากผลประเมินพัฒนาการ ไม่นำไปปนกัน', statAct: 'กิจกรรม', statStars: 'ดาว', statMin: 'นาที', statDays: 'วันที่ฝึก', radarH: 'ด้านที่ได้ฝึกใน Lab', radarP: 'คำนวณจากดาวที่ได้ในแต่ละทักษะ (ไม่ใช่ผลประเมิน)', skillTbl: 'ดาวรายทักษะ', recent: 'ล่าสุด', none: 'ยังไม่มีข้อมูล เริ่มฝึกได้เลย!', toysH: 'ของเล่นที่ต่อยอดสิ่งที่ฝึก', toysBtn: 'ดูของเล่นทั้งหมด', exportBtn: 'ดาวน์โหลดข้อมูล (JSON)', resetBtn: 'ล้างความคืบหน้า', resetSure: 'แตะอีกครั้งเพื่อยืนยันการล้าง', grandProg: 'ภารกิจใหญ่', sheetNote: 'เมื่อเข้าสู่ระบบ ระบบส่งความคืบหน้าเข้า Google Sheet แท็บ lab_progress',
    bookH: 'สมุดแบบฝึกพิมพ์ได้', bookP: 'เลือกทักษะ ระดับ และจำนวนข้อ แล้วพิมพ์เป็น PDF ขนาด A4 ขาวดำ มีเฉลยแยกท้ายเล่ม', bSkills: '1. เลือกทักษะ', bLevel: '2. ระดับ', bCount: '3. จำนวนข้อ', bLang: 'ภาษาในสมุด', bKey: 'ใส่เฉลยท้ายเล่ม', bName: 'ชื่อเล่นบนปก (ไม่บันทึก)', bCode: 'รหัสชุด', bNew: '🔀 ชุดใหม่', bLoad: 'ใช้รหัสนี้', bMake: 'สร้างสมุด', bPrint: '🖨️ พิมพ์ / บันทึก PDF', bPrintTip: 'ในหน้าต่างพิมพ์ เลือก “บันทึกเป็น PDF” กระดาษ A4 ขอบ “ไม่มี” หรือ “ค่าเริ่มต้น”', bAll: 'ทั้งหมด', bNone: 'ล้าง', bNeed: 'เลือกอย่างน้อย 1 ทักษะ', bSign: 'สมัครสมาชิกฟรีเพื่อพิมพ์สมุด', bPages: '{n} หน้า', bPreview: 'ตัวอย่าง',
    sayOn: '🔊 อ่านให้ฟัง: เปิด', sayOff: '🔇 อ่านให้ฟัง: ปิด', sayBtn: 'ฟังโจทย์', sayNoTh: 'เครื่องนี้ยังไม่มีเสียงภาษาไทย ลองเปิดเสียงภาษาไทยในการตั้งค่าของเครื่อง', choices: 'ตัวเลือก',
    hwLook: 'ดู', hwTap: 'แตะ', hwCheck: 'ตรวจ', hwOrder: 'แตะตามลำดับ', hwSort: 'แตะสลับ A / B', hwFind: 'หา', hwMem: 'จำ', hwArrows: 'วางลูกศร', hwRun: 'กดเริ่ม', hwHome: 'ถึงบ้าน', hwMany: 'เลือกหลายข้อ',
    recH: '🧪 ฝึกต่อใน Coding & Thinking Lab', recP: 'ทักษะที่เข้ากับเป้าหมายนี้:', recGo: 'ไปที่ Lab', recLab: 'เปิด Lab'
  },
  en: { title: 'Coding & Thinking Lab', sub: 'Think like a little coder through games, missions and practice', tLearn: 'Learn & Explore', tPractice: 'Skill Practice', tGames: 'Thinking Games', tGrand: 'Grand Challenge', tProg: 'My Progress', tBook: 'Printable Workbook',
    level: 'Level', guest: 'Guest', forKid: 'Practising: {n}', autoLv: 'Suggested for age: {l}',
    learnIntro: '16 skills in 3 groups. Tap a card for a simple explanation, an example and an at-home activity.', helps: 'Helps these Tiny Step areas', kidSay: 'Say it to your child', example: 'Example', atHome: 'Try at home (no screen)', practiceNow: 'Practise this skill', close: 'Close',
    mapH: 'How the Lab links to Tiny Step development', mapP: 'Every activity maps onto the same 6 areas as the development radar, so parents can see what it supports.',
    structH: '3 ways to learn × 3 levels', sA: 'A · Skill Practice', sAp: 'Order steps, spot patterns, fix bugs, set conditions', sB: 'B · Integrated Challenge', sBp: 'Several skills in one puzzle', sC: 'C · Grand Challenge', sCp: 'Save the Magic Forest, using every skill',
    pickSkill: 'A · Skill Practice', pickSkillP: 'Pick a skill. Each round has 5 questions (3 for robot puzzles).', integH: 'B · Integrated Challenge', integP: 'Several skills together in one mission',
    q: 'Question {i} of {n}', check: 'Check', next: 'Next', again: 'Try again', good: ['Great job!', 'Correct!', 'Awesome!', 'Well done!'], tryMsg: 'Not quite. Have another look!', wrongShow: 'That is okay. The right answer is green.',
    doneH: 'Round complete!', doneP: 'Right on the first try: {s} of {n}', back: '← Back', more: 'Play again', saved: 'Progress saved',
    pickAll: 'Pick {n}', orderTap: 'Tap in order: 1, 2, 3 ...', reset: 'Reset', basketA: 'Basket A', basketB: 'Basket B', sortTap: 'Tap a shape to switch A / B',
    findTap: 'Tap the right ones', memWatch: 'Watch closely...', memGo: 'Your turn! Press them in order', memShow: 'Start',
    run: '▶ Run', stop: '■ Stop', clear: 'Clear', del: '⌫ Delete', rep: '× Repeat', hint: '💡 Hint', hintLeft: '{n} left', blocks: 'Blocks {a}/{b}', blocksN: 'Blocks {a}', editFn: 'Edit ⭐', doneFn: 'Done ⭐', fnIs: '⭐ =', prog: 'Your program', tapAdd: 'Tap the arrows to add steps', selTip: 'Tap a block to select it, then press an arrow to change it',
    eEdge: 'Oops! Block {b} drives off the map', eTree: 'Bonk! Block {b} hits a tree 🌳', eWater: 'Splash! Block {b} goes into the water 🌊', eBridge: 'The bridge is still broken 🪵. Use 🔧 first (block {b})', eShort: 'The robot has not reached the goal yet. Keep going!', eItems: 'Some 🍓 are missing ({a}/{b})', eLong: 'The program is too long', eLimit: 'You made it! But you used {a} blocks. Try {b} or fewer (use ×)', eFn: 'Put some moves into ⭐ first',
    okRobot: 'You made it! 🎉', planMore: 'You made it in {a} steps! The shortest way is {b}. Want to try again?', varAsk: 'What does the 📦 box show now?',
    h1: 'Hint 1:', h2: 'Hint 2: the next target glows, and the first move is {d}', h3: 'Hint 3: purple dots show the first half of a way. You finish it!', h3dbg: 'Hint 3: the bug is in the glowing block', h3fn: 'Hint 3: ⭐ needs {n} arrows and starts with {d}', hGen: 'Count the squares first, then split the trip into parts.', noHint: 'No hints left. You can do it!',
    gamesP: 'Short brain games for executive functions. A little each day is enough.', gMem: 'Robot Memory', gMemP: 'Remember the arrows, then press them', gIc: 'Catch the Bunny, Not the Fox', gIcP: 'Stop and think. Tap only for 🐰', gCf: 'Switch Sort', gCfP: 'Sort by colour, then by shape', gMaze: 'Endless Maze', gMazeP: 'Get the robot home again and again', play: 'Play',
    round: 'Round {i}/{n}', score: 'Score {s}/{n}', catchBtn: 'Catch! 🧺', icTip: 'See 🐰? Press "Catch!" (or Space). See 🦊? Do not press.', ruleColor: 'Rule: sort by COLOUR 🎨', ruleShape: 'Rule: sort by SHAPE 🔷', ruleSwitch: 'The rule changed!', start: 'Start', solved: 'Solved {n}', newMaze: 'New maze',
    grandH: 'Save the Magic Forest 🌳', grandP: 'The Magic Forest needs help! Guide the robot to rescue animals, gather food, fix the bridge and get through the maze. Each mission opens the next. There are many ways to solve each one, and 3 step-by-step hints that never give the answer away.', locked: 'Locked', newForest: '🔀 New forest', saved6: 'You saved the Magic Forest! 🎉🌳', mission: 'Mission {i}', nextM: 'Next mission →', toMap: 'Back to map', skillsUsed: 'Skills used',
    progH: 'My Progress', progSep: 'Practice data is kept apart from development check results. They are never mixed.', statAct: 'Activities', statStars: 'Stars', statMin: 'Minutes', statDays: 'Days', radarH: 'Areas practised in the Lab', radarP: 'Worked out from stars in each skill (not an assessment)', skillTbl: 'Stars by skill', recent: 'Recent', none: 'Nothing yet. Start practising!', toysH: 'Toys that build on this practice', toysBtn: 'See all toys', exportBtn: 'Download data (JSON)', resetBtn: 'Reset progress', resetSure: 'Tap again to confirm reset', grandProg: 'Grand Challenge', sheetNote: 'When signed in, progress is also sent to the Google Sheet tab lab_progress.',
    bookH: 'Printable Workbook', bookP: 'Pick skills, level and number of questions, then print an A4 black-and-white PDF with an answer key at the back.', bSkills: '1. Skills', bLevel: '2. Level', bCount: '3. Questions', bLang: 'Workbook language', bKey: 'Add answer key at the back', bName: 'Nickname on cover (not saved)', bCode: 'Set code', bNew: '🔀 New set', bLoad: 'Use this code', bMake: 'Make workbook', bPrint: '🖨️ Print / Save PDF', bPrintTip: 'In the print window choose "Save as PDF", paper A4, margins "None" or "Default".', bAll: 'All', bNone: 'Clear', bNeed: 'Pick at least 1 skill', bSign: 'Sign up free to print workbooks', bPages: '{n} pages', bPreview: 'Preview',
    sayOn: '🔊 Read aloud: on', sayOff: '🔇 Read aloud: off', sayBtn: 'Listen', sayNoTh: 'This device has no Thai voice yet. Turn on a Thai voice in the device settings.', choices: 'Choices',
    hwLook: 'Look', hwTap: 'Tap', hwCheck: 'Check', hwOrder: 'Tap in order', hwSort: 'Tap for A / B', hwFind: 'Find', hwMem: 'Remember', hwArrows: 'Add arrows', hwRun: 'Press start', hwHome: 'Reach home', hwMany: 'Pick several',
    recH: '🧪 Keep practising in the Coding & Thinking Lab', recP: 'Skills that fit this goal:', recGo: 'Go to Lab', recLab: 'Open Lab'
  }
};
const t = (k, v, L) => { let s = (I[L || lang()] || I.en)[k]; if (s == null) s = I.en[k] ?? k; if (v && typeof s === 'string') for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };

/* ---------- progress store (separate from assessment) ---------- */
const KEY = 'tsk-lab-v1';
const MEM = {};
const lsGet = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return MEM.db || null; } };
const lsSet = v => { MEM.db = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } };
const db = () => { let d = lsGet(); if (!d || d.v !== 1) d = { v: 1, profiles: {} }; return d; };
const profKey = () => { const h = host(); try { if (h.signedIn && h.signedIn() && h.adm.child) return h.childRef(); } catch (e) { } return 'guest'; };
const emptyProf = () => ({ skills: {}, integ: {}, grand: {}, games: {}, log: [], gseed: {}, ms: 0 });
function prof() { const d = db(), k = profKey(); return d.profiles[k] || emptyProf(); }
function saveProf(p) { const d = db(); d.profiles[profKey()] = p; lsSet(d); }
function record(r) {
  const p = prof(), now = new Date().toISOString();
  const box = r.kind === 'skill' ? (p.skills[r.id] = p.skills[r.id] || {}) : r.kind === 'integ' ? (p.integ[r.id] = p.integ[r.id] || {}) : r.kind === 'grand' ? (p.grand[r.lv] = p.grand[r.lv] || {}) : (p.games[r.id] = p.games[r.id] || {});
  if (r.kind === 'grand') box[r.id] = Math.max(box[r.id] || 0, r.stars);
  else { const k = r.kind === 'game' ? 'best' + r.lv : r.lv; const o = box[k] || { stars: 0, best: 0, tries: 0 }; o.tries++; o.best = Math.max(o.best, r.score); o.stars = Math.max(o.stars, r.stars || 0); o.last = now; box[k] = o; }
  p.log.unshift({ at: now, kind: r.kind, id: r.id, lv: r.lv, score: r.score, max: r.max, stars: r.stars || 0, hints: r.hints || 0, ms: r.ms || 0 });
  p.log = p.log.slice(0, 300); p.ms = (p.ms || 0) + (r.ms || 0);
  saveProf(p);
  const h = host();
  try { if (h.signedIn && h.signedIn() && h.sendRow) h.sendRow('lab_progress', { member: h.adm.acct ? h.adm.acct.code : '', child_ref: h.childRef ? h.childRef() : '', activity: r.kind, item_id: r.id, level: ['easy', 'medium', 'hard'][r.lv] || r.lv, score: r.score, max: r.max, stars: r.stars || 0, hints: r.hints || 0, seconds: Math.round((r.ms || 0) / 1000), lab_version: D.VERSION }); } catch (e) { }
}
const starsOf = (sc, mx) => sc >= mx ? 3 : sc >= Math.ceil(mx * .6) ? 2 : sc > 0 ? 1 : 0;
const starStr = n => '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n));

/* ---------- UI state ---------- */
const S = { tab: 'learn', lv: null, open: null, sess: null, game: null, gm: null, wb: null, resetArm: 0 };
const TABS = [['learn', '🔭', 'tLearn'], ['practice', '🧩', 'tPractice'], ['games', '🎮', 'tGames'], ['grand', '🌳', 'tGrand'], ['prog', '📈', 'tProg'], ['book', '🖨️', 'tBook']];
function autoLv() { const h = host(); try { if (h.adm.child && h.ageOf) { const mo = h.ageOf(h.adm.child.born); if (mo != null) return mo < 72 ? 0 : mo < 96 ? 1 : 2; } } catch (e) { } return 0; }
const lv = () => S.lv == null ? autoLv() : S.lv;
const root = () => document.getElementById('v-lab');
let timers = [];
const later = (f, ms) => { const id = setTimeout(f, ms); timers.push(id); return id; };
const stopTimers = () => { timers.forEach(clearTimeout); timers = []; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } if (S.keyH) { document.removeEventListener('keydown', S.keyH); S.keyH = null; } };

/* ---------- shapes (SVG) ---------- */
let defsDone = false;
function ensureDefs() {
  if (defsDone || !document.body) return; defsDone = true;
  const d = document.createElement('div');
  d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="lbStripeA" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="3" height="6" fill="#8b5cf6"/></pattern><pattern id="lbStripeP" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="2.4" height="6" fill="#222"/></pattern></defs></svg>';
  document.body.appendChild(d.firstChild);
}
function shapeSVG(o, pr) {
  const col = pr ? '#222' : '#8b5cf6', fill = o.f === 'f' ? col : o.f === 's' ? `url(#${pr ? 'lbStripeP' : 'lbStripeA'})` : '#fff';
  const sc = o.z === 'm' ? .62 : 1, tr = `translate(20 20) scale(${sc}) translate(-20 -20)`;
  const P = {
    circle: '<circle cx="20" cy="20" r="15"/>', square: '<rect x="6" y="6" width="28" height="28" rx="3"/>', triangle: '<polygon points="20,4 36,34 4,34"/>',
    star: '<polygon points="20,3 24.7,14.5 37,15.2 27.5,23 30.6,35 20,28.3 9.4,35 12.5,23 3,15.2 15.3,14.5"/>', heart: '<path d="M20 35 C6 25 3 18 6 11 C9 5 17 5 20 11 C23 5 31 5 34 11 C37 18 34 25 20 35Z"/>', diamond: '<polygon points="20,3 36,20 20,37 4,20"/>'
  };
  return `<svg class="lbshape" viewBox="0 0 40 40" role="img" aria-label="${esc(tx(D.SHAPE_N[o.s]) + ' ' + tx(D.FILL_N[o.f]))}"><g transform="${tr}" fill="${fill}" stroke="${col}" stroke-width="2.6" stroke-linejoin="round">${P[o.s]}</g></svg>`;
}

/* ---------- top-level render ---------- */
function render(force) {
  const el = root(); if (!el) return; ensureDefs();
  if (el.hidden) { stopTimers(); S.sig = null; return; }
  const h = host(), L = lang();
  const nick = (() => { try { return h.signedIn() && h.adm.child ? h.adm.child.nick : null; } catch (e) { return null; } })();
  const sig = [L, profKey(), nick].join('|');
  if (force !== true && sig === S.sig && el.firstChild) return; // host re-render: keep a game in progress
  S.sig = sig;
  const LV = D.LEVELS;
  el.innerHTML = `<div class="lab">
   <header class="lbhead"><div><span class="lbpill">NEW</span><h1>${t('title')}</h1><p>${t('sub')}</p></div>
    <div class="lbkid"><span>👧 ${nick ? esc(t('forKid', { n: nick })) : t('guest')}</span><div class="lbseg" role="group" aria-label="${t('level')}">${LV.map(x => `<button type="button" data-lv="${x.id}" aria-pressed="${lv() === x.id}">${x[L]}</button>`).join('')}</div><small>${t('autoLv', { l: LV[autoLv()][L] + ' (' + LV[autoLv()].age + ')' })}</small>${canSpeak() ? `<button type="button" class="lbbtn xs lbsaytog" data-saytog="1" aria-pressed="${readOn()}">${readOn() ? t('sayOn') : t('sayOff')}</button>` : ''}</div></header>
   <nav class="lbnav" role="tablist">${TABS.map(([id, ic, k]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${S.tab === id}"><span>${ic}</span>${t(k)}</button>`).join('')}</nav>
   <div class="lbbody" id="lbBody"></div></div>`;
  drawTab();
}
function drawTab() {
  stopTimers();
  const b = document.getElementById('lbBody'); if (!b) return;
  if (S.sess) return drawSession(b);
  if (S.game) return drawGame(b);
  if (S.gm) return drawMission(b);
  ({ learn: drawLearn, practice: drawPractice, games: drawGames, grand: drawGrand, prog: drawProg, book: drawBook }[S.tab] || drawLearn)(b);
}

/* ---------- 1. Learn & Explore ---------- */
const axName = (i, L) => { const h = host(); const a = (L || lang()) === 'th' ? h.SK_TH : h.SK_EN; return a ? a[i] : D.AXES[i]; };
const topAx = (ax, n) => ax.map((v, i) => [i, v]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, n || 3).map(x => x[0]);
function drawLearn(b) {
  const L = lang();
  let h = `<section class="lbsec"><h2>${t('structH')}</h2><div class="lbabc"><div><b>${t('sA')}</b><small>${t('sAp')}</small></div><div><b>${t('sB')}</b><small>${t('sBp')}</small></div><div><b>${t('sC')}</b><small>${t('sCp')}</small></div></div></section>`;
  h += `<p class="lbnote">${t('learnIntro')}</p>`;
  D.GROUPS.forEach(g => {
    h += `<section class="lbsec"><h2>${g.ic} ${g[L]}</h2><div class="lbcards">${D.SKILLS.filter(s => s.g === g.id).map(s => `<button type="button" class="lbcard" data-skill="${s.id}"><span class="lbic">${s.ic}</span><b>${s[L]}</b><small>${esc(tx(s.kid))}</small><span class="lbax">${topAx(s.ax, 2).map(i => `<i>${esc(axName(i))}</i>`).join('')}</span></button>`).join('')}</div></section>`;
  });
  h += `<section class="lbsec"><h2>${t('mapH')}</h2><p class="lbnote">${t('mapP')}</p><div class="lbmap">${D.AXES.map((a, i) => `<div><b>${esc(axName(i))}</b><span>${D.SKILLS.filter(s => s.ax[i] >= Math.max(2, Math.max(...D.SKILLS.map(z => z.ax[i])) - 1)).map(s => `<i>${s.ic} ${esc(s[L])}</i>`).join('') || '—'}</span></div>`).join('')}</div></section>`;
  if (S.open) {
    const s = D.SK[S.open];
    h += `<div class="lbmodal" role="dialog" aria-modal="true" aria-label="${esc(s[L])}"><div class="lbmbox"><button type="button" class="lbx" data-close="1" aria-label="${t('close')}">×</button>
      <div class="lbmhead"><span class="lbic big">${s.ic}</span><div><small>${esc(D.GROUPS.find(g => g.id === s.g)[L])}</small><h2>${esc(s[L])}</h2></div></div>
      <h3>${t('kidSay')}</h3><p>${esc(tx(s.kid))}</p><h3>${t('example')}</h3><p>${esc(tx(s.ex))}</p><h3>${t('atHome')}</h3><p>${esc(tx(s.home))}</p>
      <h3>${t('helps')}</h3><div class="lbbars">${s.ax.map((v, i) => `<div><span>${esc(axName(i))}</span><span class="tr"><i style="width:${v / 5 * 100}%"></i></span></div>`).join('')}</div>
      <button type="button" class="lbbtn pri" data-practice="${s.id}">${t('practiceNow')}</button></div></div>`;
  }
  b.innerHTML = h;
}

/* ---------- 2. Skill Practice + Integrated ---------- */
function drawPractice(b) {
  const L = lang(), p = prof(), l = lv();
  let h = `<section class="lbsec"><h2>${t('pickSkill')}</h2><p class="lbnote">${t('pickSkillP')}</p>`;
  D.GROUPS.forEach(g => { h += `<h3 class="lbgh">${g.ic} ${g[L]}</h3><div class="lbtiles">${D.SKILLS.filter(s => s.g === g.id).map(s => { const st = ((p.skills[s.id] || {})[l] || {}).stars || 0; return `<button type="button" class="lbtile" data-start="${s.id}"><span class="lbic">${s.ic}</span><b>${esc(s[L])}</b><span class="lbstars" aria-label="${st}/3">${starStr(st)}</span></button>`; }).join('')}</div>`; });
  h += `</section><section class="lbsec"><h2>${t('integH')}</h2><p class="lbnote">${t('integP')}</p><div class="lbcards">${D.INTEGRATED.map(c => { const st = ((p.integ[c.id] || {})[l] || {}).stars || 0; return `<button type="button" class="lbcard" data-integ="${c.id}"><span class="lbic">${c.ic}</span><b>${esc(c[L])}</b><small>${esc(tx(c.story))}</small><span class="lbax">${c.sk.map(k => `<i>${D.SK[k].ic} ${esc(D.SK[k][L])}</i>`).join('')}</span><span class="lbstars">${starStr(st)}</span></button>`; }).join('')}</div></section>`;
  b.innerHTML = h;
}
const seedNow = () => (Date.now() ^ (Math.random() * 1e9)) >>> 0;
function startSkill(id) {
  const l = lv(), base = seedNow(), robotish = ['alg', 'dbg', 'plan'].includes(id), n = robotish ? 3 : 5;
  const items = Array.from({ length: n }, (_, i) => D.genItem(id, base + i * 7919, l));
  S.sess = { kind: 'skill', id, lv: l, items, i: 0, score: 0, hints: 0, t0: Date.now(), tries: 0 };
  drawTab(); scrollTop();
}
function startInteg(id) {
  const c = D.INTEGRATED.find(x => x.id === id), l = lv(), seed = seedNow();
  const m = c.map(seed, l);
  const it = { kind: 'robot', map: m, prompt: c.story, limit: c.limit(m), ans: m.blocks, ask: c.ask, title: c[lang()] };
  if (c.bug) { const bug = D.addBug(D.rng(seed), m.blocks); it.debug = 1; it.start = bug.prog; it.bugAt = bug.at; }
  S.sess = { kind: 'integ', id, lv: l, items: [it], i: 0, score: 0, hints: 0, t0: Date.now(), tries: 0, title: c.ic + ' ' + c[lang()] };
  drawTab(); scrollTop();
}
const scrollTop = () => { const r = root(); if (r && r.scrollIntoView) try { r.scrollIntoView({ block: 'start' }); } catch (e) { } };

function drawSession(b) {
  const s = S.sess, L = lang();
  const title = s.title || (D.SK[s.id] ? D.SK[s.id].ic + ' ' + D.SK[s.id][L] : '');
  if (s.i >= s.items.length) {
    const st = s.kind === 'skill' ? starsOf(s.score, s.items.length) : s.stars || starsOf(s.score, s.items.length);
    if (!s.saved) { s.saved = 1; record({ kind: s.kind, id: s.id, lv: s.lv, score: s.score, max: s.items.length, stars: st, hints: s.hints, ms: Date.now() - s.t0 }); }
    b.innerHTML = `<div class="lbdone"><div class="lbbig">${'⭐'.repeat(st) || '💜'}</div><h2>${t('doneH')}</h2><p>${t('doneP', { s: s.score, n: s.items.length })}</p><p class="lbnote">✓ ${t('saved')}</p><div class="lbrow"><button type="button" class="lbbtn" data-exit="1">${t('back')}</button><button type="button" class="lbbtn pri" data-again="1">${t('more')}</button></div></div>`;
    return;
  }
  const it = s.items[s.i];
  b.innerHTML = `<div class="lbsess"><div class="lbsbar"><button type="button" class="lbbtn sm" data-exit="1">${t('back')}</button><b>${esc(title)}</b><span>${s.items.length > 1 ? t('q', { i: s.i + 1, n: s.items.length }) : ''} · ${D.LEVELS[s.lv][L]}</span><span class="lbprog"><i style="width:${s.i / s.items.length * 100}%"></i></span></div><div id="lbItem"></div></div>`;
  renderItem(document.getElementById('lbItem'), it, ok => { if (ok) s.score++; }, (extra) => { if (extra && extra.hints) s.hints += extra.hints; if (extra && extra.stars) s.stars = extra.stars; s.i++; drawTab(); });
}

/* ---------- item renderers ---------- */
const optHTML = (o, pr) => o.shape ? shapeSVG(o.shape, pr) : `${o.ic ? `<span class="lbem">${o.ic}</span>` : ''}<span>${esc(tx(o.t))}</span>`;
function feedback(el, ok, txt) { el.className = 'lbfb ' + (ok ? 'ok' : 'no'); el.textContent = txt; if (readOn() && txt) speak(txt); }
const goodMsg = () => { const g = t('good'); return g[Math.floor(Math.random() * g.length)]; };
function renderItem(el, it, onFirst, onNext) {
  el.dataset.kind = it.kind;
  if (it.kind === 'robot') return robotUI(el, it, res => { onFirst(true); onNext(res); });
  if (it.kind === 'memory') return memoryItem(el, it, onFirst, onNext);
  let first = true, done = false;
  const L = lang(), foot = `<p class="lbfb" role="status" id="lbFb"></p><div class="lbrow"><button type="button" class="lbbtn pri" id="lbCheck">${t('check')}</button><button type="button" class="lbbtn pri" id="lbNext" hidden>${t('next')}</button></div>`;
  const fin = ok => { done = true; el.querySelector('#lbCheck').hidden = true; el.querySelector('#lbNext').hidden = false; el.querySelector('#lbNext').focus(); if (first && ok) onFirst(true); };
  const fail = () => { if (first) { first = false; feedback(el.querySelector('#lbFb'), false, t('tryMsg')); return false; } return true; };
  let head = `<p class="lbq">${nl(tx(it.prompt))}</p>`;
  if (it.seq) head += `<div class="lbseq">${it.seq.map(s => shapeSVG(s)).join('')}<span class="lbblank">?</span></div>`;
  if (it.show) head += `<div class="lbseq">${it.show.map(s => shapeSVG(s)).join('')}</div>`;
  if (it.line) head += `<div class="lbline">${Array.from({ length: 11 }, (_, i) => `<span>${i}</span>`).join('')}</div>`;
  if (it.kind === 'mc') {
    el.innerHTML = head + `<div class="lbopts">${it.opts.map((o, i) => `<button type="button" class="lbopt" data-o="${i}">${optHTML(o)}</button>`).join('')}</div>` + foot;
    el.querySelector('#lbCheck').hidden = true;
    el.querySelector('.lbopts').addEventListener('click', e => { const bt = e.target.closest('.lbopt'); if (!bt || done) return; const i = +bt.dataset.o;
      if (i === it.ans) { bt.classList.add('ok'); feedback(el.querySelector('#lbFb'), true, goodMsg()); fin(true); }
      else { bt.classList.add('no'); bt.disabled = true; if (fail()) { el.querySelector(`[data-o="${it.ans}"]`).classList.add('ok'); feedback(el.querySelector('#lbFb'), false, t('wrongShow')); fin(false); } } });
  } else if (it.kind === 'multi') {
    const sel = new Set();
    el.innerHTML = head + `<p class="lbnote">${t('pickAll', { n: it.ans.length })}</p><div class="lbopts multi">${it.opts.map((o, i) => `<button type="button" class="lbopt" data-o="${i}" aria-pressed="false">${optHTML(o)}</button>`).join('')}</div>` + foot;
    el.querySelector('.lbopts').addEventListener('click', e => { const bt = e.target.closest('.lbopt'); if (!bt || done) return; const i = +bt.dataset.o; sel.has(i) ? sel.delete(i) : sel.add(i); bt.setAttribute('aria-pressed', sel.has(i)); });
    el.querySelector('#lbCheck').onclick = () => { if (sel.size !== it.ans.length) { feedback(el.querySelector('#lbFb'), false, t('pickAll', { n: it.ans.length })); return; } const ok = it.ans.every(i => sel.has(i));
      if (ok) { feedback(el.querySelector('#lbFb'), true, goodMsg()); fin(true); } else if (fail()) { it.ans.forEach(i => el.querySelector(`[data-o="${i}"]`).classList.add('ok')); feedback(el.querySelector('#lbFb'), false, t('wrongShow')); fin(false); } };
  } else if (it.kind === 'order') {
    let picked = [];
    el.innerHTML = head + `<p class="lbnote">${t('orderTap')}</p><div class="lbopts order">${it.shown.map(k => `<button type="button" class="lbopt" data-o="${k}"><span class="lbnum"></span><span class="lbem">${it.steps[k].ic}</span><span>${esc(tx(it.steps[k].t))}</span></button>`).join('')}</div><button type="button" class="lbbtn sm" id="lbReset">${t('reset')}</button>` + foot;
    const paint = () => el.querySelectorAll('.lbopt').forEach(bt => { const p = picked.indexOf(+bt.dataset.o); bt.querySelector('.lbnum').textContent = p >= 0 ? p + 1 : ''; bt.setAttribute('aria-pressed', p >= 0); });
    el.querySelector('.lbopts').addEventListener('click', e => { const bt = e.target.closest('.lbopt'); if (!bt || done) return; const k = +bt.dataset.o; if (picked.includes(k)) picked = picked.filter(x => x !== k); else picked.push(k); paint(); });
    el.querySelector('#lbReset').onclick = () => { if (!done) { picked = []; paint(); } };
    el.querySelector('#lbCheck').onclick = () => { if (picked.length < it.steps.length) { feedback(el.querySelector('#lbFb'), false, t('orderTap')); return; } const ok = picked.every((k, i) => k === it.ans[i]);
      if (ok) { feedback(el.querySelector('#lbFb'), true, goodMsg()); fin(true); } else if (fail()) { picked = it.ans.slice(); paint(); el.querySelectorAll('.lbopt').forEach(x => x.classList.add('ok')); feedback(el.querySelector('#lbFb'), false, t('wrongShow')); fin(false); } else { picked = []; paint(); } };
  } else if (it.kind === 'sort' || it.kind === 'sort2') {
    let round = 0; const rules = it.kind === 'sort2' ? it.rules : [it.prompt], answers = it.kind === 'sort2' ? it.ans : [it.ans];
    let firstAll = true;
    const draw = () => {
      const val = it.items.map(() => '');
      el.innerHTML = `<p class="lbq">${nl(tx(it.kind === 'sort2' ? it.prompt : ''))}</p><p class="lbrule">${round ? '🔄 ' : ''}${esc(tx(rules[round]))}</p><p class="lbnote">${t('sortTap')}</p><div class="lbsort">${it.items.map((o, i) => `<button type="button" class="lbopt" data-o="${i}">${optHTML(o)}<span class="lbbin">–</span></button>`).join('')}</div>` + foot;
      el.querySelector('.lbsort').addEventListener('click', e => { const bt = e.target.closest('.lbopt'); if (!bt || done) return; const i = +bt.dataset.o; val[i] = val[i] === 'A' ? 'B' : 'A'; bt.querySelector('.lbbin').textContent = val[i]; bt.dataset.bin = val[i]; });
      let firstR = true;
      el.querySelector('#lbCheck').onclick = () => { if (val.some(v => !v)) { feedback(el.querySelector('#lbFb'), false, t('sortTap')); return; } const A = answers[round], ok = A.every((v, i) => v === val[i]);
        const last = round === rules.length - 1;
        if (ok || !firstR) {
          if (!ok) { firstAll = false; A.forEach((v, i) => { const bt = el.querySelector(`[data-o="${i}"]`); bt.querySelector('.lbbin').textContent = v; bt.classList.add(val[i] === v ? 'ok' : 'no'); }); }
          feedback(el.querySelector('#lbFb'), ok, ok ? goodMsg() : t('wrongShow'));
          if (last) { done = true; el.querySelector('#lbCheck').hidden = true; el.querySelector('#lbNext').hidden = false; if (firstAll) onFirst(true); }
          else { el.querySelector('#lbCheck').hidden = true; const nx = el.querySelector('#lbNext'); nx.hidden = false; nx.textContent = t('ruleSwitch') + ' →'; nx.onclick = () => { round++; draw(); }; }
        } else { firstR = false; firstAll = false; feedback(el.querySelector('#lbFb'), false, t('tryMsg')); }
      };
      el.querySelector('#lbNext').onclick = el.querySelector('#lbNext').onclick || (() => onNext());
      if (round === rules.length - 1) el.querySelector('#lbNext').onclick = () => onNext();
    };
    draw(); return;
  } else if (it.kind === 'find') {
    const sel = new Set();
    el.innerHTML = head + `<div class="lbfind"><span>${shapeSVG(it.target)}</span></div><div class="lbsort find">${it.items.map((o, i) => `<button type="button" class="lbopt" data-o="${i}" aria-pressed="false">${optHTML(o)}</button>`).join('')}</div>` + foot;
    el.querySelector('.lbsort').addEventListener('click', e => { const bt = e.target.closest('.lbopt'); if (!bt || done) return; const i = +bt.dataset.o; sel.has(i) ? sel.delete(i) : sel.add(i); bt.setAttribute('aria-pressed', sel.has(i)); });
    el.querySelector('#lbCheck').onclick = () => { const ok = sel.size === it.ans.length && it.ans.every(i => sel.has(i));
      if (ok) { feedback(el.querySelector('#lbFb'), true, goodMsg()); fin(true); } else if (fail()) { it.ans.forEach(i => el.querySelector(`[data-o="${i}"]`).classList.add('ok')); sel.forEach(i => { if (!it.ans.includes(i)) el.querySelector(`[data-o="${i}"]`).classList.add('no'); }); feedback(el.querySelector('#lbFb'), false, t('wrongShow')); fin(false); } };
  }
  const nx = el.querySelector('#lbNext'); if (nx) nx.onclick = () => onNext();
}
function memoryItem(el, it, onFirst, onNext) {
  S.cur = it; el.dataset.kind = 'memory';
  let input = [], phase = 'ready';
  const pad = `<div class="lbpad">${['U', 'L', 'D', 'R'].map(d => `<button type="button" class="lbopt" data-d="${d}" aria-label="${d}">${D.ARROW[d]}</button>`).join('')}</div>`;
  el.innerHTML = `<p class="lbq">${esc(tx(it.prompt))}</p><div class="lbmem" id="lbMem" aria-live="polite">🤖</div><div class="lbmemin" id="lbMin"></div>${pad}<p class="lbfb" id="lbFb" role="status"></p><div class="lbrow"><button type="button" class="lbbtn pri" id="lbGo">${t('memShow')}</button><button type="button" class="lbbtn pri" id="lbNext" hidden>${t('next')}</button></div>`;
  const box = el.querySelector('#lbMem'), mi = el.querySelector('#lbMin');
  const show = () => { phase = 'show'; input = []; mi.textContent = ''; el.querySelector('#lbGo').hidden = true; let k = 0; box.textContent = t('memWatch');
    const step = () => { if (k < it.seq.length) { box.textContent = D.ARROW[it.seq[k]]; box.classList.add('pop'); later(() => { box.classList.remove('pop'); box.textContent = '·'; }, 650); k++; later(step, 900); } else { phase = 'in'; box.textContent = t('memGo'); } };
    later(step, 700); };
  let first = true;
  el.querySelector('#lbGo').onclick = show;
  el.querySelector('.lbpad').addEventListener('click', e => { const bt = e.target.closest('[data-d]'); if (!bt || phase !== 'in') return; input.push(bt.dataset.d); mi.textContent = input.map(d => D.ARROW[d]).join(' ');
    if (input.length === it.seq.length) { const ok = input.every((d, i) => d === it.seq[i]); phase = 'done';
      if (ok) { feedback(el.querySelector('#lbFb'), true, goodMsg()); if (first) onFirst(true); el.querySelector('#lbNext').hidden = false; }
      else if (first) { first = false; feedback(el.querySelector('#lbFb'), false, t('tryMsg')); const g = el.querySelector('#lbGo'); g.hidden = false; g.textContent = t('again'); }
      else { feedback(el.querySelector('#lbFb'), false, t('wrongShow') + ' ' + it.seq.map(d => D.ARROW[d]).join(' ')); el.querySelector('#lbNext').hidden = false; } } });
  el.querySelector('#lbNext').onclick = () => onNext();
}

/* ---------- robot world UI ---------- */
const CELL = { '#': '🌳', '~': '🌊', 'B': '🪵', '*': '🍓', 'G': '🏠', '.': '', 'S': '' };
function robotUI(el, it, onSolved) {
  S.cur = it; // current puzzle (for tests / future AI tutor)
  el.dataset.kind = 'robot';
  const m = it.map, L = lang(), hasF = m.g.join('').includes('B'), hasItems = m.g.join('').includes('*');
  const R = { prog: (it.start || []).map(b => ({ ...b })), fn: [], sel: null, editFn: false, hints: 0, running: false, done: false, ghost: [], glow: null, glowBlock: null, tries: 0 };
  const goalIc = it.goal || '🏠';
  const find = ch => { for (let y = 0; y < m.h; y++) { const x = m.g[y].indexOf(ch); if (x >= 0) return [x, y]; } };
  let pos = find('S'), got = new Set(), fixed = new Set();
  el.innerHTML = `<div class="lbrobot">
    <div class="rbleft"><p class="lbq">${nl(tx(it.prompt))}</p><div class="rbgrid" id="rbGrid" style="--w:${m.w}" role="img" aria-label="map"></div>${hasItems ? `<p class="rbvar">📦 ${L === 'th' ? 'กล่อง' : 'box'} = <b id="rbVar">0</b></p>` : ''}</div>
    <div class="rbright">
      <h3>${t('prog')} <small id="rbCount"></small></h3><div class="rbprog" id="rbProg" aria-live="polite"></div>
      ${it.fn ? `<div class="rbfn"><b>${t('fnIs')}</b><span id="rbFn"></span><button type="button" class="lbbtn sm" id="rbEdFn">${t('editFn')}</button></div>` : ''}
      <div class="rbpal" id="rbPal">${['U', 'D', 'L', 'R'].map(d => `<button type="button" data-c="${d}" aria-label="${d}">${D.ARROW[d]}</button>`).join('')}${hasF ? `<button type="button" data-c="F" aria-label="fix">🔧</button>` : ''}${it.fn ? `<button type="button" data-c="P" aria-label="star function">⭐</button>` : ''}</div>
      <div class="rbtools"><button type="button" class="lbbtn sm" id="rbRep">${t('rep')}</button><button type="button" class="lbbtn sm" id="rbDel">${t('del')}</button><button type="button" class="lbbtn sm" id="rbClr">${t('clear')}</button></div>
      <p class="lbnote" id="rbTip">${it.debug ? t('selTip') : t('tapAdd')}</p>
      <div class="rbctl"><button type="button" class="lbbtn pri" id="rbRun">${t('run')}</button><button type="button" class="lbbtn" id="rbHint">${t('hint')} <small>(${t('hintLeft', { n: 3 })})</small></button></div>
      <p class="lbfb" id="rbMsg" role="status"></p><div id="rbAsk"></div>
      <button type="button" class="lbbtn pri" id="rbNext" hidden>${t('next')}</button>
    </div></div>`;
  const $q = s => el.querySelector(s);
  const drawGrid = (trailIdx) => {
    let h = '';
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      let c = m.g[y][x], ic = CELL[c] || ''; const k = x + ',' + y;
      if (c === 'G') ic = goalIc; if (c === '*' && got.has(k)) ic = '✨'; if (c === 'B' && fixed.has(k)) ic = '🌉';
      const isR = pos[0] === x && pos[1] === y, gh = R.ghost.some(p => p[0] === x && p[1] === y), gl = R.glow && R.glow[0] === x && R.glow[1] === y;
      h += `<div class="rbc t${c === '#' ? 'w' : c === '~' ? 'r' : c === 'B' ? 'b' : ''}${gh ? ' gh' : ''}${gl ? ' gl' : ''}">${isR ? '<span class="rbbot">🤖</span>' : ic}</div>`;
    }
    $q('#rbGrid').innerHTML = h; if ($q('#rbVar')) $q('#rbVar').textContent = got.size;
  };
  const mainCount = () => R.prog.length;
  const drawProg = (active) => {
    $q('#rbProg').innerHTML = R.prog.length ? R.prog.map((b, i) => `<button type="button" class="rbblk${R.sel === i ? ' sel' : ''}${active === i ? ' act' : ''}${R.errAt === i ? ' err' : ''}${R.glowBlock === i ? ' gl' : ''}" data-i="${i}">${D.ARROW[b.c]}${b.n > 1 ? `<sub>×${b.n}</sub>` : ''}</button>`).join('') : `<span class="lbnote">—</span>`;
    $q('#rbCount').textContent = it.limit ? t('blocks', { a: mainCount(), b: it.limit }) : t('blocksN', { a: mainCount() });
    $q('#rbCount').classList.toggle('over', !!(it.limit && mainCount() > it.limit));
    if (it.fn) { $q('#rbFn').innerHTML = R.fn.length ? R.fn.map(c => D.ARROW[c]).join('') : '<span class="lbnote">…</span>'; $q('#rbEdFn').textContent = R.editFn ? t('doneFn') : t('editFn'); $q('#rbEdFn').setAttribute('aria-pressed', R.editFn); }
  };
  const reset = () => { pos = find('S'); got = new Set(); fixed = new Set(); R.errAt = null; drawGrid(); drawProg(); };
  drawGrid(); drawProg();
  const msg = (ok, s) => feedback($q('#rbMsg'), ok, s);
  $q('#rbPal').addEventListener('click', e => { const bt = e.target.closest('[data-c]'); if (!bt || R.running || R.done) return; const c = bt.dataset.c;
    if (R.editFn) { if ('UDLR'.includes(c) && R.fn.length < 4) R.fn.push(c); drawProg(); return; }
    if (R.sel != null && R.prog[R.sel]) { R.prog[R.sel].c = c; } else { if (R.prog.length >= 24) return; const last = R.prog[R.prog.length - 1]; R.prog.push({ c, n: 1 }); void last; }
    R.errAt = null; drawProg(); });
  $q('#rbProg').addEventListener('click', e => { const bt = e.target.closest('.rbblk'); if (!bt || R.running || R.done) return; const i = +bt.dataset.i; R.sel = R.sel === i ? null : i; drawProg(); });
  $q('#rbRep').onclick = () => { if (R.running || R.done) return; const i = R.sel != null ? R.sel : R.prog.length - 1; const b = R.prog[i]; if (!b) return; b.n = b.n >= 4 ? 1 : b.n + 1; drawProg(); };
  $q('#rbDel').onclick = () => { if (R.running || R.done) return; if (R.editFn) { R.fn.pop(); drawProg(); return; } if (R.sel != null) { R.prog.splice(R.sel, 1); R.sel = null; } else R.prog.pop(); drawProg(); };
  $q('#rbClr').onclick = () => { if (R.running || R.done) return; if (R.editFn) R.fn = []; else { R.prog = it.debug ? (it.start || []).map(b => ({ ...b })) : []; R.sel = null; } reset(); };
  if (it.fn) $q('#rbEdFn').onclick = () => { if (R.running || R.done) return; R.editFn = !R.editFn; R.sel = null; drawProg(); };
  $q('#rbHint').onclick = () => {
    if (R.done) return;
    if (R.hints >= 3) { msg(false, t('noHint')); return; }
    R.hints++; const sol = m.sol;
    if (R.hints === 1) msg(true, t('h1') + ' ' + tx(it.hint || D.T(I.th.hGen, I.en.hGen)));
    else if (R.hints === 2) { const tgts = []; for (let i = 1; i < sol.length; i++) { const [x, y] = sol[i]; const c = m.g[y][x]; if (c === '*' || c === 'G' || c === 'B') { tgts.push(sol[i]); break; } } R.glow = tgts[0] || null; const mv = sol.length > 1 ? (sol[1][0] > sol[0][0] ? 'R' : sol[1][0] < sol[0][0] ? 'L' : sol[1][1] > sol[0][1] ? 'D' : 'U') : 'R'; msg(true, t('h2', { d: D.ARROW[mv] })); }
    else { if (it.debug && it.bugAt != null) { R.glowBlock = it.bugAt; msg(true, t('h3dbg')); }
      else if (it.fn && m.unit) { msg(true, t('h3fn', { n: m.unit.length, d: D.ARROW[m.unit[0]] })); }
      else { R.ghost = sol.slice(1, Math.max(2, Math.ceil(sol.length / 2))); msg(true, t('h3')); } }
    $q('#rbHint').innerHTML = `${t('hint')} <small>(${t('hintLeft', { n: 3 - R.hints })})</small>`;
    drawGrid(); drawProg();
  };
  $q('#rbRun').onclick = () => {
    if (R.done) return;
    if (R.running) { stopTimers(); R.running = false; $q('#rbRun').textContent = t('run'); reset(); return; }
    if (!R.prog.length) { msg(false, t('tapAdd')); return; }
    if (it.fn && R.prog.some(b => b.c === 'P') && !R.fn.length) { msg(false, t('eFn')); return; }
    R.editFn = false; R.sel = null; reset(); R.tries++;
    const res = D.run(m, R.prog, R.fn);
    R.running = true; $q('#rbRun').textContent = t('stop'); $q('#rbMsg').textContent = '';
    const tr = res.trace, sp = Math.max(140, Math.min(380, 5200 / tr.length));
    let k = 1;
    const step = () => {
      if (k < tr.length) { const s = tr[k]; pos = [s.x, s.y]; const c = m.g[s.y][s.x]; if (c === '*') got.add(s.x + ',' + s.y); if (s.fix) { for (const d of 'URDL') { const nx = s.x + D.DIRS[d][0], ny = s.y + D.DIRS[d][1]; if (m.g[ny] && m.g[ny][nx] === 'B') fixed.add(nx + ',' + ny); } } drawGrid(); drawProg(s.b); k++; later(step, sp); return; }
      R.running = false; $q('#rbRun').textContent = t('run');
      if (!res.ok) { R.errAt = res.at; drawProg(); const e = { edge: 'eEdge', tree: 'eTree', water: 'eWater', bridge: 'eBridge', short: 'eShort', items: 'eItems', long: 'eLong' }[res.err]; msg(false, res.err === 'items' ? t('eItems', { a: res.got, b: res.total }) : t(e, { b: (res.at ?? 0) + 1 })); el.querySelector('.rbgrid').classList.add('shake'); later(() => el.querySelector('.rbgrid') && el.querySelector('.rbgrid').classList.remove('shake'), 400); return; }
      if (it.limit && mainCount() > it.limit) { msg(false, t('eLimit', { a: mainCount(), b: it.limit })); return; }
      const steps = res.trace.length - 1 - res.trace.filter(x => x.fix != null).length;
      const success = () => {
        R.done = true;
        let stars = 3; if (R.hints >= 2) stars--; if (R.hints >= 3) stars--; if (it.plan && it.best && steps > it.best) stars = Math.max(1, stars - 1); if (!it.limit && !it.plan && m.blocks && mainCount() > m.blocks.length + 3) stars = Math.max(1, stars - 1);
        stars = Math.max(1, stars);
        msg(true, (it.plan && it.best && steps > it.best ? t('planMore', { a: steps, b: it.best }) : t('okRobot')) + ' ' + '⭐'.repeat(stars));
        const nx = $q('#rbNext'); nx.hidden = false; nx.focus(); nx.onclick = () => onSolved({ hints: R.hints, stars, steps, blocks: mainCount() });
      };
      if (it.ask) {
        const n = res.got, o = D.shuf(D.rng(n * 31 + 7), [n, n + 1, Math.max(0, n - 1) === n ? n + 2 : n - 1]);
        $q('#rbAsk').innerHTML = `<p class="lbq">${t('varAsk')}</p><div class="lbopts">${o.map(v => `<button type="button" class="lbopt" data-v="${v}">${v}</button>`).join('')}</div>`;
        $q('#rbAsk').onclick = e => { const bt = e.target.closest('[data-v]'); if (!bt || R.done) return; if (+bt.dataset.v === n) { bt.classList.add('ok'); success(); } else { bt.classList.add('no'); msg(false, t('tryMsg')); } };
        msg(true, t('okRobot'));
      } else success();
    };
    later(step, 200);
  };
}

/* ---------- 3. Thinking Games ---------- */
const GAMES = [['wm', '🧠', 'gMem', 'gMemP'], ['ic', '🐰', 'gIc', 'gIcP'], ['cf', '🔄', 'gCf', 'gCfP'], ['maze', '🌀', 'gMaze', 'gMazeP']];
function drawGames(b) {
  const p = prof(), l = lv();
  b.innerHTML = `<p class="lbnote">${t('gamesP')}</p><div class="lbcards">${GAMES.map(([id, ic, k, kp]) => { const best = ((p.games[id] || {})['best' + l] || {}).best; return `<button type="button" class="lbcard game" data-game="${id}"><span class="lbic big">${ic}</span><b>${t(k)}</b><small>${t(kp)}</small>${best != null ? `<span class="lbstars">🏆 ${best}</span>` : ''}<span class="lbbtn pri sm">${t('play')}</span></button>`; }).join('')}</div>`;
}
function drawGame(b) {
  const g = S.game, id = g.id, l = g.lv, L = lang(), meta = GAMES.find(x => x[0] === id);
  const bar = `<div class="lbsbar"><button type="button" class="lbbtn sm" data-exit="1">${t('back')}</button><b>${meta[1]} ${t(meta[2])}</b><span>${D.LEVELS[l][L]}</span></div>`;
  const end = (score, max) => { stopTimers(); const st = starsOf(score, max); record({ kind: 'game', id, lv: l, score, max, stars: st, ms: Date.now() - g.t0 });
    b.innerHTML = bar + `<div class="lbdone"><div class="lbbig">${'⭐'.repeat(st) || '💜'}</div><h2>${t('doneH')}</h2><p>${t('score', { s: score, n: max })}</p><p class="lbnote">✓ ${t('saved')}</p><div class="lbrow"><button type="button" class="lbbtn" data-exit="1">${t('back')}</button><button type="button" class="lbbtn pri" data-replay="1">${t('more')}</button></div></div>`; };
  g.t0 = g.t0 || Date.now();
  if (id === 'wm') {
    const N = 5, len = [3, 4, 5][l]; let r = 0, score = 0;
    const next = () => { if (r >= N) return end(score, N); const it = D.genItem('wm', seedNow(), l); it.seq = Array.from({ length: len + (r >= 3 ? 1 : 0) }, () => D.pick(Math.random, ['U', 'D', 'L', 'R'])); it.ans = it.seq;
      b.innerHTML = bar + `<p class="lbnote">${t('round', { i: r + 1, n: N })} · ${t('score', { s: score, n: N })}</p><div id="gmI"></div>`;
      memoryItem(b.querySelector('#gmI'), it, () => { score++; }, () => { r++; next(); }); };
    next();
  } else if (id === 'ic') {
    const N = 20, show = [1300, 1050, 850][l]; let k = 0, hits = 0, cr = 0, cur = null, resp = false;
    b.innerHTML = bar + `<p class="lbnote">${t('icTip')}</p><div class="lbic-stage" id="icS" aria-live="polite">🌳</div><p class="lbnote" id="icN"></p><div class="lbrow"><button type="button" class="lbbtn pri big" id="icB">${t('start')}</button></div>`;
    const S2 = b.querySelector('#icS'), B = b.querySelector('#icB'), Nn = b.querySelector('#icN');
    const tap = () => { if (!cur || resp) return; resp = true; if (cur === 'go') { hits++; S2.classList.add('ok'); } else S2.classList.add('no'); };
    const trial = () => { S2.className = 'lbic-stage'; if (k >= N) return end(hits + cr, N); resp = false; cur = Math.random() < .7 ? 'go' : 'no'; S2.textContent = cur === 'go' ? '🐰' : '🦊'; Nn.textContent = t('round', { i: k + 1, n: N });
      later(() => { if (cur === 'no' && !resp) cr++; cur = null; S2.textContent = ''; k++; later(trial, 380); }, show); };
    B.onclick = () => { if (B.dataset.on) { tap(); return; } B.dataset.on = 1; B.textContent = t('catchBtn'); trial(); };
    S2.onclick = tap;
    S.keyH = e => { if (e.code === 'Space' && B.dataset.on) { e.preventDefault(); tap(); } }; document.addEventListener('keydown', S.keyH);
  } else if (id === 'cf') {
    const N = 12, cards = Array.from({ length: N }, () => ({ col: Math.random() < .5 ? 'P' : 'B', s: Math.random() < .5 ? 'circle' : 'star' }));
    const rules = cards.map((_, i) => l === 2 ? (Math.random() < .5 ? 'c' : 's') : i < N / 2 ? 'c' : 's');
    let k = 0, score = 0;
    const cardSVG = (c) => `<svg viewBox="0 0 40 40" class="lbshape"><g fill="${c.col === 'P' ? '#8b5cf6' : '#38bdf8'}" stroke="#3b3355" stroke-width="1.5">${c.s === 'circle' ? '<circle cx="20" cy="20" r="15"/>' : '<polygon points="20,3 24.7,14.5 37,15.2 27.5,23 30.6,35 20,28.3 9.4,35 12.5,23 3,15.2 15.3,14.5"/>'}</g></svg>`;
    const A = { col: 'P', s: 'star' }, Bc = { col: 'B', s: 'circle' };
    const turn = () => { if (k >= N) return end(score, N); const c = cards[k], r = rules[k], sw = k > 0 && rules[k - 1] !== r;
      b.innerHTML = bar + `<p class="lbnote">${t('round', { i: k + 1, n: N })} · ${t('score', { s: score, n: N })}</p>${sw ? `<p class="lbrule flash">🔄 ${t('ruleSwitch')}</p>` : ''}<p class="lbrule">${r === 'c' ? t('ruleColor') : t('ruleShape')}</p>
        <div class="lbcf"><button type="button" class="lbopt bin" data-b="A">${cardSVG(A)}<b>A</b></button><div class="lbcf-card">${cardSVG(c)}</div><button type="button" class="lbopt bin" data-b="B">${cardSVG(Bc)}<b>B</b></button></div><p class="lbfb" id="cfFb"></p>`;
      b.querySelector('.lbcf').onclick = e => { const bt = e.target.closest('[data-b]'); if (!bt) return; const want = r === 'c' ? (c.col === 'P' ? 'A' : 'B') : (c.s === 'star' ? 'A' : 'B'); const ok = bt.dataset.b === want; if (ok) score++; bt.classList.add(ok ? 'ok' : 'no'); feedback(b.querySelector('#cfFb'), ok, ok ? goodMsg() : t('tryMsg')); b.querySelector('.lbcf').onclick = null; k++; later(turn, 650); }; };
    turn();
  } else if (id === 'maze') {
    g.solved = g.solved || 0;
    const m = D.genMap(seedNow(), { ...D.SZ[l], items: l ? 1 : 0, minLen: [4, 6, 8][l] });
    b.innerHTML = bar + `<p class="lbnote">🏆 ${t('solved', { n: g.solved })}</p><div id="gmI"></div><div class="lbrow"><button type="button" class="lbbtn" data-endmaze="1">${t('back')}</button></div>`;
    robotUI(b.querySelector('#gmI'), { kind: 'robot', map: m, prompt: l ? D.T('เก็บ 🍓 แล้วกลับบ้าน', 'Pick the 🍓 and go home') : D.T('พาหุ่นยนต์กลับบ้าน 🏠', 'Get the robot home 🏠'), limit: 0, ans: m.blocks }, () => { g.solved++; drawGame(b); });
    g.end = () => { g.ended = 1; end(g.solved, Math.max(g.solved, 5)); };
  }
}

/* ---------- 4. Grand Challenge ---------- */
function gSeed(l, i) { const p = prof(); return 4242 + l * 100003 + i * 7907 + ((p.gseed || {})[l] || 0) * 1299709; }
function drawGrand(b) {
  const L = lang(), l = lv(), p = prof(), done = (p.grand || {})[l] || {};
  const pts = [[8, 78], [26, 52], [44, 74], [60, 44], [76, 66], [90, 24]];
  const all = D.GRAND.every(m => done[m.id]);
  b.innerHTML = `<section class="lbsec"><h2>${t('grandH')}</h2><p class="lbnote">${t('grandP')}</p>${all ? `<p class="lbwin">${t('saved6')}</p>` : ''}
   <div class="lbforest"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${pts.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#c4b5fd" stroke-width="2.2" stroke-dasharray="3 2.4" stroke-linecap="round"/></svg>
   <span class="deco" style="left:14%;top:20%">🌲</span><span class="deco" style="left:50%;top:14%">🌳</span><span class="deco" style="left:70%;top:86%">🌲</span><span class="deco" style="left:36%;top:90%">🍄</span><span class="deco" style="left:84%;top:84%">🌳</span><span class="deco" style="left:4%;top:40%">🌳</span>
   ${D.GRAND.map((m, i) => { const st = done[m.id] || 0, open = i === 0 || done[D.GRAND[i - 1].id]; return `<button type="button" class="lbnode${open ? '' : ' lock'}${st ? ' won' : ''}" style="left:${pts[i][0]}%;top:${pts[i][1]}%" data-mission="${i}" ${open ? '' : 'aria-disabled="true"'}><span class="ic">${open ? m.ic : '🔒'}</span><b>${i + 1}. ${esc(m[L])}</b><small>${open ? starStr(st) : t('locked')}</small></button>`; }).join('')}
   </div><div class="lbrow"><button type="button" class="lbbtn sm" data-reforest="1">${t('newForest')}</button></div></section>`;
}
function drawMission(b) {
  const L = lang(), gm = S.gm, m = D.GRAND[gm.i], l = gm.lv;
  const map = m.map(gSeed(l, gm.i), l);
  const it = { kind: 'robot', map, prompt: m.story, hint: m.hint, goal: m.goal, limit: m.limit ? m.limit(map) : 0, fn: m.fn, ans: map.blocks };
  if (m.bug) { const bug = D.addBug(D.rng(gSeed(l, gm.i) + 1), map.blocks); it.debug = 1; it.start = bug.prog; it.bugAt = bug.at; }
  b.innerHTML = `<div class="lbsess"><div class="lbsbar"><button type="button" class="lbbtn sm" data-exit="1">${t('toMap')}</button><b>${t('mission', { i: gm.i + 1 })}: ${m.ic} ${esc(m[L])}</b><span>${D.LEVELS[l][L]}</span></div>
   <p class="lbnote">${t('skillsUsed')}: ${m.sk.map(k => D.SK[k].ic + ' ' + esc(D.SK[k][L])).join(' · ')}</p><div id="gmI"></div><div id="gmAfter"></div></div>`;
  const t0 = Date.now();
  robotUI(b.querySelector('#gmI'), it, res => {
    record({ kind: 'grand', id: m.id, lv: l, score: 1, max: 1, stars: res.stars, hints: res.hints, ms: Date.now() - t0 });
    const last = gm.i === D.GRAND.length - 1;
    b.querySelector('#gmAfter').innerHTML = `<div class="lbdone"><div class="lbbig">${'⭐'.repeat(res.stars)}</div>${last ? `<h2>${t('saved6')}</h2>` : ''}<div class="lbrow"><button type="button" class="lbbtn" data-exit="1">${t('toMap')}</button>${last ? '' : `<button type="button" class="lbbtn pri" data-mission="${gm.i + 1}">${t('nextM')}</button>`}</div></div>`;
    b.querySelector('#gmAfter').scrollIntoView({ block: 'nearest' });
  });
}

/* ---------- 5. My Progress ---------- */
function mastery(p) { // 0..1 per skill, weighting harder levels more
  const w = [1, 1.5, 2], max = 3 * (w[0] + w[1] + w[2]);
  const out = {}; D.SKILLS.forEach(s => { const x = p.skills[s.id] || {}; out[s.id] = [0, 1, 2].reduce((a, l) => a + ((x[l] || {}).stars || 0) * w[l], 0) / max; });
  // integrated + grand also credit their skills (half weight)
  const bump = (ids, st, l) => ids.forEach(k => { out[k] = Math.min(1, out[k] + st * w[l] / max / 2); });
  D.INTEGRATED.forEach(c => [0, 1, 2].forEach(l => { const st = ((p.integ[c.id] || {})[l] || {}).stars || 0; if (st) bump(c.sk, st, l); }));
  [0, 1, 2].forEach(l => D.GRAND.forEach(m => { const st = ((p.grand || {})[l] || {})[m.id] || 0; if (st) bump(m.sk, st, l); }));
  const gm = { wm: 'wm', ic: 'ic', cf: 'cf', maze: 'alg' };
  Object.entries(p.games || {}).forEach(([g, o]) => [0, 1, 2].forEach(l => { const st = (o['best' + l] || {}).stars || 0; if (st && gm[g]) bump([gm[g]], st, l); }));
  return out;
}
function labAxes(p) { const ms = mastery(p); return D.AXES.map((_, i) => { let a = 0, wt = 0; D.SKILLS.forEach(s => { a += s.ax[i] * ms[s.id]; wt += s.ax[i]; }); return 1 + 4 * (wt ? a / wt : 0); }); }
function drawProg(b) {
  const L = lang(), p = prof(), h = host();
  const stars = Object.values(p.skills).reduce((a, x) => a + Object.values(x).reduce((c, y) => c + (y.stars || 0), 0), 0) + Object.values(p.integ).reduce((a, x) => a + Object.values(x).reduce((c, y) => c + (y.stars || 0), 0), 0) + Object.values(p.grand || {}).reduce((a, x) => a + Object.values(x).reduce((c, y) => c + y, 0), 0) + Object.values(p.games || {}).reduce((a, x) => a + Object.values(x).reduce((c, y) => c + (y.stars || 0), 0), 0);
  const days = new Set(p.log.map(x => x.at.slice(0, 10))).size;
  const ax = labAxes(p);
  const nm = (k, id) => k === 'skill' ? D.SK[id] && D.SK[id].ic + ' ' + D.SK[id][L] : k === 'integ' ? (x => x && x.ic + ' ' + x[L])(D.INTEGRATED.find(c => c.id === id)) : k === 'grand' ? (x => x && x.ic + ' ' + x[L])(D.GRAND.find(c => c.id === id)) : (x => x && x[1] + ' ' + t(x[2]))(GAMES.find(g => g[0] === id));
  // toys that build on the practised areas (age-fit)
  let toys = '';
  try { const TY = h.TOYS || []; if (TY.length && p.log.length) { const mo = h.adm.child && h.ageOf ? h.ageOf(h.adm.child.born) : null, y = mo != null ? mo / 12 : 6; const w = ax.map(v => v - 1 + .2);
      const pick = TY.filter(x => y >= x.a - .5 && y <= x.b + .5).map(x => ({ x, s: h.wdot(w, x.sk) })).sort((a, c) => c.s - a.s).slice(0, 2);
      if (pick.length) toys = `<section class="lbsec"><h2>${t('toysH')}</h2><div class="lbcards">${pick.map(({ x }) => `<div class="lbcard flat"><span class="lbic">🎁</span><b>${esc(L === 'th' ? x.n[0] : x.n[1])}</b><small>฿${(+x.p).toLocaleString()}</small></div>`).join('')}</div><button type="button" class="lbbtn sm" data-totoys="1">${t('toysBtn')}</button></section>`; } } catch (e) { }
  b.innerHTML = `<section class="lbsec"><h2>${t('progH')}</h2><p class="lbsep">🔒 ${t('progSep')}</p>
   <div class="lbstats"><div><b>${p.log.length}</b><span>${t('statAct')}</span></div><div><b>${stars}</b><span>${t('statStars')}</span></div><div><b>${Math.round((p.ms || 0) / 60000)}</b><span>${t('statMin')}</span></div><div><b>${days}</b><span>${t('statDays')}</span></div></div></section>
   <section class="lbsec lbprow"><div><h2>${t('radarH')}</h2><p class="lbnote">${t('radarP')}</p><div class="lbradar">${h.radar ? h.radar(ax, { col: '#38bdf8' }) : ''}</div></div>
   <div><h2>${t('grandProg')}</h2>${D.LEVELS.map(x => { const d = (p.grand || {})[x.id] || {}; return `<p><b>${x[L]}</b> ${D.GRAND.map(m => d[m.id] ? m.ic : '◻️').join(' ')} <small>${D.GRAND.filter(m => d[m.id]).length}/6</small></p>`; }).join('')}
    <h2>${t('recent')}</h2>${p.log.length ? `<ul class="lbrecent">${p.log.slice(0, 8).map(x => `<li><span>${esc(nm(x.kind, x.id) || x.id)}</span><small>${D.LEVELS[x.lv] ? D.LEVELS[x.lv][L] : ''} · ${starStr(x.stars)} · ${new Date(x.at).toLocaleDateString(L === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('')}</ul>` : `<p class="lbnote">${t('none')}</p>`}</div></section>
   <section class="lbsec"><h2>${t('skillTbl')}</h2><div class="lbtbl"><table><thead><tr><th></th>${D.LEVELS.map(x => `<th>${x[L]}</th>`).join('')}</tr></thead><tbody>${D.GROUPS.map(g => `<tr class="gh"><th colspan="4">${g.ic} ${g[L]}</th></tr>` + D.SKILLS.filter(s => s.g === g.id).map(s => `<tr><th>${s.ic} ${esc(s[L])}</th>${[0, 1, 2].map(l => `<td>${starStr(((p.skills[s.id] || {})[l] || {}).stars || 0)}</td>`).join('')}</tr>`).join('')).join('')}</tbody></table></div></section>
   ${toys}
   <section class="lbsec"><p class="lbnote">${t('sheetNote')}</p><div class="lbrow"><button type="button" class="lbbtn sm" data-export="1">${t('exportBtn')}</button><button type="button" class="lbbtn sm danger" data-reset="1">${S.resetArm ? t('resetSure') : t('resetBtn')}</button></div></section>`;
}

/* ---------- 6. Printable Workbook ---------- */
function wbState() { if (!S.wb) S.wb = { skills: new Set(['seq', 'pat', 'loop', 'dbg', 'cond', 'alg']), lv: lv(), n: 10, key: true, lang: lang(), name: '', seed: seedNow() % 900000 + 100000 }; return S.wb; }
const PRINTABLE = D.SKILLS.map(s => s.id);
function buildBook(w) {
  const L = w.lang, sk = PRINTABLE.filter(id => w.skills.has(id)); if (!sk.length) return null;
  const items = Array.from({ length: w.n }, (_, i) => D.genItem(sk[i % sk.length], w.seed * 31 + i * 104729, w.lv));
  return { items, L };
}
const ABC = { th: ['ก', 'ข', 'ค', 'ง', 'จ', 'ฉ'], en: ['A', 'B', 'C', 'D', 'E', 'F'] };
function mapSVG(m, pr, goal) {
  const c = 10, W = m.w * c, H = m.h * c; let s = `<svg class="lbmap" viewBox="-1 -1 ${W + 2} ${H + 2}" role="img" aria-label="map">`;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const ch = m.g[y][x], X = x * c, Y = y * c, cx = X + 5, cy = Y + 5;
    s += `<rect x="${X}" y="${Y}" width="${c}" height="${c}" fill="#fff" stroke="#333" stroke-width=".35"/>`;
    if (ch === '#') s += `<polygon points="${cx},${Y + 1.4} ${X + 8.6},${Y + 7.4} ${X + 1.4},${Y + 7.4}" fill="#bbb" stroke="#222" stroke-width=".45"/><rect x="${cx - .8}" y="${Y + 7.4}" width="1.6" height="1.6" fill="#222"/>`;
    if (ch === '~') s += `<path d="M${X + 1} ${Y + 4} q1.3 -1.4 2.6 0 t2.6 0 t2.6 0 M${X + 1} ${Y + 7} q1.3 -1.4 2.6 0 t2.6 0 t2.6 0" fill="none" stroke="#222" stroke-width=".5"/>`;
    if (ch === 'B') s += `<path d="M${X + 1} ${Y + 3}h3.2l1 1.4 1-1.4h2.8M${X + 1} ${Y + 7}h3l1.2-1.2 1 1.2h2.8" fill="none" stroke="#222" stroke-width=".6"/><text x="${cx}" y="${Y + 5.9}" font-size="2.6" text-anchor="middle">✕</text>`;
    if (ch === '*') s += `<circle cx="${cx}" cy="${cy + .8}" r="2.6" fill="#fff" stroke="#222" stroke-width=".55"/><path d="M${cx} ${cy - 1.8} l-1.2 -1.4 M${cx} ${cy - 1.8} l1.4 -1.2" stroke="#222" stroke-width=".5"/><circle cx="${cx - .9}" cy="${cy + .4}" r=".3" fill="#222"/><circle cx="${cx + .9}" cy="${cy + 1.3}" r=".3" fill="#222"/>`;
    if (ch === 'G') s += goal === '🐰' ? `<ellipse cx="${cx}" cy="${cy + 1.6}" rx="2.8" ry="2.3" fill="#fff" stroke="#222" stroke-width=".55"/><ellipse cx="${cx - 1.1}" cy="${cy - 2}" rx=".8" ry="2.2" fill="#fff" stroke="#222" stroke-width=".5"/><ellipse cx="${cx + 1.1}" cy="${cy - 2}" rx=".8" ry="2.2" fill="#fff" stroke="#222" stroke-width=".5"/>` : `<path d="M${X + 2} ${Y + 5}L${cx} ${Y + 1.6}L${X + 8} ${Y + 5}V${Y + 8.6}H${X + 2}Z" fill="#fff" stroke="#222" stroke-width=".6"/><rect x="${cx - .9}" y="${Y + 6}" width="1.8" height="2.6" fill="#222"/>`;
    if (ch === 'S') s += `<rect x="${X + 2.2}" y="${Y + 2.6}" width="5.6" height="5" rx="1.2" fill="#fff" stroke="#222" stroke-width=".6"/><circle cx="${X + 3.9}" cy="${Y + 4.8}" r=".6" fill="#222"/><circle cx="${X + 6.1}" cy="${Y + 4.8}" r=".6" fill="#222"/><path d="M${cx} ${Y + 2.6}v-1.2" stroke="#222" stroke-width=".5"/><circle cx="${cx}" cy="${Y + 1.2}" r=".5" fill="#222"/>`;
  }
  return s + '</svg>';
}
const arrowsTxt = bl => bl.map(b => D.ARROW_TXT[b.c] + (b.n > 1 ? '×' + b.n : '')).join('  ');
function printItem(it, no, L) {
  const P = s => tx(s, L), sk = D.SK[it.skill], tag = `<span class="wbtag">${sk.ic} ${esc(sk[L])}</span>`;
  const box = (n, cls) => `<span class="wbboxes ${cls || ''}">${Array.from({ length: n }, () => '<i></i>').join('')}</span>`;
  const T = (th, en) => L === 'th' ? th : en;
  let body = '';
  if (it.kind === 'mc') {
    if (it.seq) body += `<div class="wbseq">${it.seq.map(s => shapeSVG(s, 1)).join('')}<span class="wbblank"></span></div>`;
    if (it.show) body += `<div class="wbseq">${it.show.map(s => shapeSVG(s, 1)).join('')}</div>`;
    if (it.line) body += `<div class="wbline">${Array.from({ length: 11 }, (_, i) => `<span>${i}</span>`).join('')}</div>`;
    body += `<p class="wbins">${T('วงกลมคำตอบที่ถูก', 'Circle the right answer')}</p><div class="wbopts">${it.opts.map((o, i) => `<span><b>${ABC[L][i]}</b>${o.shape ? shapeSVG(o.shape, 1) : `${o.ic ? o.ic + ' ' : ''}${esc(P(o.t))}`}</span>`).join('')}</div>`;
  } else if (it.kind === 'multi') {
    body += `<p class="wbins">${T(`ทำเครื่องหมาย ✓ ${it.ans.length} ข้อ`, `Tick ✓ ${it.ans.length}`)}</p><div class="wbopts col">${it.opts.map(o => `<span><i class="wbtick"></i>${o.ic} ${esc(P(o.t))}</span>`).join('')}</div>${it.emo ? `<p class="wbins">${T('วาดหน้าตาตอนที่หนูใจเย็นลงแล้ว', 'Draw your face when you feel calm again')}</p><div class="wbdraw sm"></div>` : ''}`;
  } else if (it.kind === 'order') {
    body += `<p class="wbins">${T('เขียนเลข 1, 2, 3 ... ในช่องตามลำดับ', 'Write 1, 2, 3 ... in the boxes')}</p><div class="wbopts col">${it.shown.map(k => `<span><i class="wbnum"></i>${it.steps[k].ic} ${esc(P(it.steps[k].t))}</span>`).join('')}</div>`;
  } else if (it.kind === 'sort' || it.kind === 'sort2') {
    const rows = it.kind === 'sort2' ? it.rules : [it.prompt];
    body += rows.map(r => `<p class="wbins">${it.kind === 'sort2' ? esc(P(r)) + ' — ' : ''}${T('เขียน A หรือ B ใต้รูป', 'write A or B under each shape')}</p><div class="wbsort">${it.items.map(o => `<span>${shapeSVG(o.shape, 1)}<i></i></span>`).join('')}</div>`).join('');
  } else if (it.kind === 'find') {
    body += `<div class="wbsort find">${it.items.map(o => `<span>${shapeSVG(o.shape, 1)}</span>`).join('')}</div><p class="wbins">${T('วงกลมรอบรูปที่ใช่ แล้วนับ: มีทั้งหมด', 'Circle the right ones, then count: there are')} <i class="wbnum wide"></i></p>`;
  } else if (it.kind === 'memory') {
    body += `<p class="wbins">${T('ผู้ปกครอง: อ่านลูกศรให้ฟัง 1 ครั้ง', 'Parent: read the arrows aloud once')} (${T('อยู่ในเฉลย', 'see answer key')}). ${T('เด็ก: วาดลูกศรตามที่จำได้', 'Child: draw the arrows you remember')}</p>${box(it.seq.length, 'big')}`;
  } else if (it.kind === 'robot') {
    body += `<div class="wbrobot">${mapSVG(it.map, 1)}<div>`;
    if (it.debug) body += `<p class="wbins">${T('วงกลมบล็อกที่ผิด แล้วเขียนบล็อกที่ถูก', 'Circle the wrong block and write the right one')}</p><p class="wbprog">${it.start.map(b => `<span>${D.ARROW_TXT[b.c]}${b.n > 1 ? '×' + b.n : ''}</span>`).join('')}</p><p class="wbins">${T('แก้เป็น:', 'Fix:')}</p>${box(2)}`;
    else if (it.plan) body += `<p class="wbins">${T('ลากเส้นทางที่สั้นที่สุด เก็บผลไม้ให้ครบแล้วกลับบ้าน', 'Draw the shortest path. Pick every berry, then go home')}</p><p class="wbins">${T('ใช้กี่ก้าว?', 'How many steps?')} <i class="wbnum wide"></i></p>`;
    else body += `<p class="wbins">${it.limit ? T(`เขียนลูกศรลงในช่อง ใช้ ×2 ×3 ได้ (ไม่เกิน ${it.limit} ช่อง)`, `Write arrows in the boxes. You may use ×2 ×3 (${it.limit} boxes or fewer)`) : T('ลากเส้นทางบนแผนที่ แล้วเขียนลูกศร (ใช้ ×2 ×3 ได้)', 'Draw the path on the map, then write the arrows (×2 ×3 allowed)')}</p>${box(Math.max(it.ans.length + 2, 5))}`;
    body += `</div></div>`;
  }
  return `<div class="wbitem"><div class="wbhd"><b>${no}</b>${tag}</div><p class="wbq">${nl(P(it.prompt))}</p>${body}</div>`;
}
function answerOf(it, L) {
  const P = s => tx(s, L), T = (th, en) => L === 'th' ? th : en;
  if (it.kind === 'mc') return `${ABC[L][it.ans]}${it.opts[it.ans].shape ? ' ' + shapeSVG(it.opts[it.ans].shape, 1) : ' ' + esc(P(it.opts[it.ans].t))}${it.rule ? ` <small>(${T('กฎ', 'rule')}: ${it.rule})</small>` : ''}`;
  if (it.kind === 'multi') return it.ans.map(i => it.opts[i].ic + ' ' + esc(P(it.opts[i].t))).join(' · ') + (it.emo ? ` <small>${T('(คำตอบที่ช่วยให้ใจเย็นอื่น ๆ ก็ใช้ได้ ชวนคุยถึงความรู้สึก)', '(other calm choices are fine too; talk about feelings)')}</small>` : '');
  if (it.kind === 'order') return it.shown.map(k => `${it.steps[k].ic}=${it.ans.indexOf(k) + 1}`).join('  ');
  if (it.kind === 'sort') return it.ans.join(' ');
  if (it.kind === 'sort2') return `1) ${it.ans[0].join(' ')} · 2) ${it.ans[1].join(' ')}`;
  if (it.kind === 'find') return `${it.count}`;
  if (it.kind === 'memory') return it.seq.map(d => D.ARROW_TXT[d]).join(' ');
  if (it.kind === 'robot') {
    if (it.plan) return `${it.best} ${T('ก้าว', 'steps')}`;
    if (it.debug) { const b = it.start[it.bugAt], c = it.ans[it.bugAt]; return `${T('บล็อกที่', 'Block')} ${it.bugAt + 1}: ${D.ARROW_TXT[b.c]}${b.n > 1 ? '×' + b.n : ''} → ${D.ARROW_TXT[c.c]}${c.n > 1 ? '×' + c.n : ''}`; }
    return `${arrowsTxt(it.ans)} <small>${T('(ทางอื่นที่ถึงบ้านก็ถูก)', '(other ways that reach home are also right)')}</small>`;
  }
  return '';
}
function bookHTML(w) {
  const bk = buildBook(w); if (!bk) return null;
  const L = w.lang, T = (th, en) => L === 'th' ? th : en, h = host();
  const code = 'TSKL-' + ['E', 'M', 'H'][w.lv] + '-' + w.seed;
  const member = (() => { try { return h.signedIn() && h.adm.acct ? h.adm.acct.code : ''; } catch (e) { return ''; } })();
  const sk = PRINTABLE.filter(id => w.skills.has(id));
  const axes = D.AXES.map((_, i) => sk.reduce((a, id) => a + D.SK[id].ax[i], 0) / sk.length);
  let pg = 0; const foot = () => `<div class="wbfoot"><span>Tiny Step Kids · Coding & Thinking Lab</span><span>${code}${member ? ' · ' + esc(member) : ''}</span><span>${++pg}</span></div>`;
  const pages = [];
  pages.push(`<section class="wbpage cover"><div class="wbcov"><p class="wbbrand">Tiny Step Kids</p><h1>Coding &amp; Thinking<br>${T('สมุดแบบฝึก', 'Workbook')}</h1><p class="wbrobotbig">🤖 🌳 🐰</p>
    <p class="wbname">${T('ชื่อ', 'Name')}: <span>${esc(w.name || '')}</span></p><p>${T('ระดับ', 'Level')}: <b>${D.LEVELS[w.lv][L]}</b> (${D.LEVELS[w.lv].age} ${T('ปี', 'yrs')}) · ${w.n} ${T('ข้อ', 'questions')}</p>
    <div class="wbsk">${sk.map(id => `<span>${D.SK[id].ic} ${esc(D.SK[id][L])}</span>`).join('')}</div>
    <div class="wbparent"><h2>${T('สำหรับผู้ปกครอง / ครู', 'For parents and teachers')}</h2><ul><li>${T('ทำวันละ 2–4 ข้อ ไม่ต้องรีบ ชมความพยายามมากกว่าความถูก', 'Do 2–4 questions a day. Praise effort more than right answers.')}</li><li>${T('ถ้าติด ให้ถามคำถามแทนการบอกคำตอบ เช่น “ลองนับช่องดูไหม”', 'If your child is stuck, ask a question instead of giving the answer, e.g. "shall we count the squares?"')}</li><li>${T('โจทย์หุ่นยนต์มีหลายทางที่ถูก เฉลยให้ไว้ 1 ทาง', 'Robot puzzles have many right answers. The key shows one.')}</li><li>${T('ส่งเสริมพัฒนาการด้าน', 'Supports these Tiny Step areas')}: ${topAx(axes, 3).map(i => esc(axName(i, L))).join(', ')}</li></ul></div>
    <p class="wblegend">${T('สัญลักษณ์', 'Symbols')}: ${mapSVG({ w: 5, h: 1, g: ['S#*BG'] }, 1)} ${T('หุ่นยนต์ · ต้นไม้ (ผ่านไม่ได้) · ผลไม้ · สะพานพัง · บ้าน', 'robot · tree (blocked) · berry · broken bridge · home')} · ↑ ↓ ← → ${T('ลูกศร', 'arrows')} · →×3 = → → →</p></div>${foot()}</section>`);
  for (let i = 0; i < bk.items.length; i += 2) pages.push(`<section class="wbpage">${bk.items.slice(i, i + 2).map((it, j) => printItem(it, i + j + 1, L)).join('')}${foot()}</section>`);
  if (w.key) { const per = 14; for (let i = 0; i < bk.items.length; i += per) pages.push(`<section class="wbpage key"><h2>${T('เฉลย (สำหรับผู้ปกครอง/ครู)', 'Answer key (parents and teachers)')}</h2><ol start="${i + 1}">${bk.items.slice(i, i + per).map(it => `<li><span class="wbtag">${D.SK[it.skill].ic} ${esc(D.SK[it.skill][L])}</span> ${answerOf(it, L)}</li>`).join('')}</ol>${foot()}</section>`); }
  return { html: pages.join(''), pages: pages.length, code };
}
function drawBook(b) {
  const w = wbState(), L = lang(), bk = w.skills.size ? bookHTML(w) : null;
  b.innerHTML = `<section class="lbsec"><h2>${t('bookH')}</h2><p class="lbnote">${t('bookP')}</p></section>
   <div class="lbbook"><div class="lbbopts">
    <h3>${t('bSkills')} <button type="button" class="lbbtn xs" data-wball="1">${t('bAll')}</button><button type="button" class="lbbtn xs" data-wbnone="1">${t('bNone')}</button></h3>
    ${D.GROUPS.map(g => `<p class="lbgh">${g.ic} ${g[L]}</p><div class="lbchips">${D.SKILLS.filter(s => s.g === g.id).map(s => `<button type="button" data-wbsk="${s.id}" aria-pressed="${w.skills.has(s.id)}">${s.ic} ${esc(s[L])}</button>`).join('')}</div>`).join('')}
    <h3>${t('bLevel')}</h3><div class="lbseg">${D.LEVELS.map(x => `<button type="button" data-wblv="${x.id}" aria-pressed="${w.lv === x.id}">${x[L]}</button>`).join('')}</div>
    <h3>${t('bCount')}</h3><div class="lbseg">${[6, 10, 16, 20].map(n => `<button type="button" data-wbn="${n}" aria-pressed="${w.n === n}">${n}</button>`).join('')}</div>
    <h3>${t('bLang')}</h3><div class="lbseg">${[['th', 'ไทย'], ['en', 'English']].map(([v, x]) => `<button type="button" data-wblang="${v}" aria-pressed="${w.lang === v}">${x}</button>`).join('')}</div>
    <label class="lbopt-row"><input type="checkbox" id="wbKey" ${w.key ? 'checked' : ''}> ${t('bKey')}</label>
    <label class="lbfield"><span>${t('bName')}</span><input id="wbName" maxlength="20" value="${esc(w.name)}"></label>
    <label class="lbfield"><span>${t('bCode')}</span><span class="lbrow tight"><input id="wbCode" value="${bk ? bk.code : ''}" maxlength="20"><button type="button" class="lbbtn xs" data-wbload="1">${t('bLoad')}</button><button type="button" class="lbbtn xs" data-wbnew="1">${t('bNew')}</button></span></label>
    <button type="button" class="lbbtn pri" data-wbprint="1" ${bk ? '' : 'disabled'}>${t('bPrint')}</button><p class="lbnote" id="wbMsg">${bk ? t('bPages', { n: bk.pages }) + ' · ' + t('bPrintTip') : t('bNeed')}</p>
   </div><div class="lbbprev"><p class="lbnote">${t('bPreview')}</p><div class="wbbook" id="wbBook">${bk ? bk.html : ''}</div></div></div>`;
}
function printBook() {
  const w = wbState(), h = host();
  const isAdmin = (() => { try { return h.authed && h.authed(); } catch (e) { return false; } })();
  const ok = isAdmin || (() => { try { return h.signedIn(); } catch (e) { return false; } })();
  if (!ok) { const m = document.getElementById('wbMsg'); if (m) { m.innerHTML = `<b>${t('bSign')}</b> <button type="button" class="lbbtn xs pri" data-signup="1">→</button>`; } return; }
  const bk = bookHTML(w); if (!bk) return;
  let pr = document.getElementById('labPrintRoot'); if (!pr) { pr = document.createElement('div'); pr.id = 'labPrintRoot'; document.body.appendChild(pr); }
  pr.innerHTML = `<div class="wbbook print">${bk.html}</div>`;
  const P = window.tskPDF;
  if (P && P.inApp()) { /* in-app browsers ignore window.print(): make a PDF file from the same pages */
    pr.style.cssText = 'display:block;position:fixed;left:-10000px;top:0;width:210mm;pointer-events:none';
    const m = document.getElementById('wbMsg'), pages = [...pr.querySelectorAll('.wbpage')];
    try { record({ kind: 'book', id: bk.code, lv: w.lv, score: w.n, max: w.n, stars: 0 }); } catch (e) { }
    P.pagesToPDF(pages, 'TinyStepKids-' + bk.code, (i, n) => { if (m) m.textContent = 'PDF ' + i + '/' + n + '…'; })
      .then(r => { if (m) m.innerHTML = (r === 'cancel' ? '' : '✅ PDF') + P.chromeLink(); })
      .catch(() => { if (m) m.innerHTML = '⚠️ PDF' + P.chromeLink(); })
      .finally(() => { pr.style.cssText = ''; pr.innerHTML = ''; });
    return;
  }
  document.body.classList.add('lab-print');
  const done = () => { document.body.classList.remove('lab-print'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  try { record({ kind: 'book', id: bk.code, lv: w.lv, score: w.n, max: w.n, stars: 0 }); } catch (e) { }
  setTimeout(() => { try { window.print(); } catch (e) { } setTimeout(() => { if (!window.matchMedia || !window.matchMedia('print').matches) { /* keep class until afterprint */ } }, 0); }, 60);
}

/* ---------- read aloud + picture instructions (for children who cannot read yet) ---------- */
const UI = (() => { try { return JSON.parse(localStorage.getItem('tsk-lab-ui') || '{}'); } catch (e) { return {}; } })();
const saveUI = () => { try { localStorage.setItem('tsk-lab-ui', JSON.stringify(UI)); } catch (e) { } };
const canSpeak = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const readOn = () => canSpeak() && (UI.read != null ? UI.read : lv() === 0); // on by default at Easy (4–6)
const WORDS = {
  th: { '⬆️': 'ขึ้น', '⬇️': 'ลง', '⬅️': 'ซ้าย', '➡️': 'ขวา', '↑': 'ขึ้น', '↓': 'ลง', '←': 'ซ้าย', '🏠': 'บ้าน', '🍓': 'สตรอว์เบอร์รี', '🤖': 'หุ่นยนต์', '🐰': 'กระต่าย', '🦊': 'จิ้งจอก', '🔧': 'ประแจซ่อม', '⭐': 'ดาว', '🌙': 'พระจันทร์', '📦': 'กล่อง', '🐞': 'บั๊ก', '🌳': 'ต้นไม้', '🪵': 'สะพานพัง', '✨': 'เครื่องเวทมนตร์', '▲': 'สามเหลี่ยมทึบ', '🍎': 'แอปเปิล', '🍊': 'ส้ม', '🍌': 'กล้วย', '🫐': 'บลูเบอร์รี', '🟢': 'ไฟเขียว', '👏': 'ตบมือ', '🔔': 'กระดิ่ง', '🥁': 'กลอง', '🔵': '', '🟣': '' },
  en: { '⬆️': 'up', '⬇️': 'down', '⬅️': 'left', '➡️': 'right', '↑': 'up', '↓': 'down', '←': 'left', '🏠': 'home', '🍓': 'berry', '🤖': 'robot', '🐰': 'bunny', '🦊': 'fox', '🔧': 'wrench', '⭐': 'star', '🌙': 'moon', '📦': 'box', '🐞': 'bug', '🌳': 'tree', '🪵': 'broken bridge', '✨': 'magic machine', '▲': 'filled triangle', '🍎': 'apple', '🍊': 'orange', '🍌': 'banana', '🫐': 'blueberry', '🟢': 'green light', '👏': 'clap', '🔔': 'bell', '🥁': 'drum', '🔵': '', '🟣': '' }
};
function spoken(txt, L) {
  L = L || lang(); const W = WORDS[L]; let s = String(txt || '');
  s = s.replace(/(🍎|🍓|🍊|🍌|🫐|⭐)(?:\1)+/gu, m => { const e = [...m.matchAll(/🍎|🍓|🍊|🍌|🫐|⭐/gu)]; return ` ${e.length} ${W[e[0][0]]} `; });
  s = s.replace(/ → ✨ → /g, L === 'th' ? ' เข้าเครื่องเวทมนตร์ ได้ ' : ' into the magic machine gives ');
  const keys = Object.keys(W).sort((a, b) => b.length - a.length);
  keys.forEach(k => { if (W[k]) { s = s.split(k + ' ' + W[k]).join(W[k]).split(W[k] + ' ' + k).join(W[k]); } }); // "📦 กล่อง" → "กล่อง"
  keys.forEach(k => { s = s.split(k).join(' ' + W[k] + ' '); });
  s = s.replace(/×\s*(\d)/g, L === 'th' ? ' $1 ครั้ง' : ' $1 times').replace(/→/g, L === 'th' ? ' แล้ว ' : ' then ').replace(/−/g, L === 'th' ? ' ลบ ' : ' minus ').replace(/\+/g, L === 'th' ? ' บวก ' : ' plus ').replace(/=\s*\?/g, L === 'th' ? ' เท่ากับเท่าไร ' : ' equals what? ').replace(/=/g, L === 'th' ? ' เท่ากับ ' : ' equals ');
  return s.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D|[·•●()\[\]"“”]/gu, ' ').replace(/\s+/g, ' ').replace(/^[\s.]+/, '').trim();
}
let thWarned = false;
function speak(txt) {
  if (!canSpeak()) return; const L = lang(), line = spoken(txt, L); if (!line) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(line), want = L === 'th' ? 'th' : 'en';
    const v = speechSynthesis.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(want));
    u.lang = L === 'th' ? 'th-TH' : 'en-US'; if (v) u.voice = v; u.rate = .9; u.pitch = 1.1;
    if (L === 'th' && !v && speechSynthesis.getVoices().length && !thWarned) { thWarned = true; const m = document.querySelector('#v-lab .lbfb'); if (m && !m.textContent) m.textContent = t('sayNoTh'); }
    speechSynthesis.speak(u);
  } catch (e) { }
}
const stopSpeak = () => { try { speechSynthesis.cancel(); } catch (e) { } };
function sayText(btn) { // the 🔊 reads its prompt plus any text choices
  const host2 = btn.closest('[data-kind]') || btn.parentElement, q = btn.parentElement;
  let s = (q.innerText || q.textContent).replace(/\n+/g, '. ');
  const opts = host2 && host2.dataset.kind !== 'robot' ? [...host2.querySelectorAll('.lbopts .lbopt')].map(o => o.textContent.trim()).filter(Boolean) : [];
  if (opts.length && opts.join('').replace(/\p{Extended_Pictographic}|\uFE0F|\s/gu, '')) s += '. ' + t('choices') + ': ' + opts.join(', ');
  return s;
}
const HOW = {
  mc: [['👀', 'hwLook'], ['👆', 'hwTap']], multi: [['👀', 'hwLook'], ['👆👆', 'hwMany'], ['✅', 'hwCheck']], order: [['👆', 'hwOrder'], ['1️⃣2️⃣3️⃣', ''], ['✅', 'hwCheck']],
  sort: [['👆', 'hwSort'], ['🅰️🅱️', ''], ['✅', 'hwCheck']], sort2: [['👆', 'hwSort'], ['🅰️🅱️', ''], ['✅', 'hwCheck']], find: [['🔍', 'hwFind'], ['👆', 'hwTap'], ['✅', 'hwCheck']],
  memory: [['👀', 'hwLook'], ['🧠', 'hwMem'], ['👆', 'hwTap']], robot: [['⬆️➡️', 'hwArrows'], ['▶️', 'hwRun'], ['🏠', 'hwHome']]
};
const howHTML = k => HOW[k] ? `<div class="lbhow" aria-hidden="true">${HOW[k].map(([ic, w], i) => `${i ? '<i>→</i>' : ''}<span><b>${ic}</b>${w ? `<small>${t(w)}</small>` : ''}</span>`).join('')}</div>` : '';
const spokenSeen = new WeakSet();
function decorate() {
  const el = root(); if (!el || el.hidden) return;
  el.querySelectorAll('[data-kind]').forEach(box => { if (!box.querySelector(':scope > .lbhow, .lbrobot .lbhow') && HOW[box.dataset.kind]) { const first = box.querySelector('.lbq'); if (first) first.insertAdjacentHTML('beforebegin', howHTML(box.dataset.kind)); } });
  if (!canSpeak()) return;
  el.querySelectorAll('.lbq, .lbrule, .lbmbox > p, .lbsec > .lbnote, .lbsess > .lbnote').forEach(q => {
    if (q.querySelector(':scope > .lbsay') || !q.textContent.trim()) return;
    q.insertAdjacentHTML('afterbegin', `<button type="button" class="lbsay" data-say="1" aria-label="${t('sayBtn')}" title="${t('sayBtn')}">🔊</button> `);
  });
  if (lv() === 0) el.querySelectorAll('[data-kind=mc] .lbopts .lbopt, #rbAsk .lbopt').forEach(o => { // picture count under small numbers
    if (o.querySelector('.lbdots')) return; const n = o.textContent.trim(); if (/^\d+$/.test(n) && +n > 0 && +n <= 12) o.insertAdjacentHTML('beforeend', `<span class="lbdots" aria-hidden="true">${'●'.repeat(+n)}</span>`);
  });
  if (readOn()) { const q = [...el.querySelectorAll('[data-kind] .lbq, [data-kind] .lbrule, .lbrule.flash')].find(x => x.textContent.replace('🔊', '').trim()); if (q && !spokenSeen.has(q)) { spokenSeen.add(q); const b = q.querySelector('.lbsay'); speak(b ? sayText(b) : q.textContent); } }
}
let decoT = 0;
const watch = () => { const el = root(); if (!el || el.dataset.watch) return; el.dataset.watch = 1; new MutationObserver(() => { clearTimeout(decoT); decoT = setTimeout(decorate, 30); }).observe(el, { childList: true, subtree: true }); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
if (canSpeak()) try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => { }; } catch (e) { }

/* ---------- events ---------- */
function onClick(e) {
  const el = root(); if (!el || !el.contains(e.target)) return;
  const q = s => e.target.closest(s);
  let x;
  if ((x = q('[data-say]'))) { speak(sayText(x)); return; }
  if (q('[data-saytog]')) { UI.read = !readOn(); saveUI(); if (!UI.read) stopSpeak(); else speak(t('sayOn').replace(/^\S+\s/, '')); render(true); return; }
  if ((x = q('[data-tab]'))) { S.tab = x.dataset.tab; S.sess = S.game = S.gm = null; S.open = null; S.resetArm = 0; render(true); return; }
  if ((x = q('[data-lv]'))) { S.lv = +x.dataset.lv; if (S.wb) S.wb.lv = S.lv; S.sess = S.game = S.gm = null; render(true); return; }
  if ((x = q('[data-skill]'))) { S.open = x.dataset.skill; drawTab(); const c = el.querySelector('.lbx'); if (c) c.focus(); return; }
  if (q('[data-close]') || (e.target.classList && e.target.classList.contains('lbmodal'))) { S.open = null; drawTab(); return; }
  if ((x = q('[data-practice]'))) { S.open = null; S.tab = 'practice'; render(true); startSkill(x.dataset.practice); return; }
  if ((x = q('[data-start]'))) { startSkill(x.dataset.start); return; }
  if ((x = q('[data-integ]'))) { startInteg(x.dataset.integ); return; }
  if (q('[data-exit]')) { if (S.game && S.game.id === 'maze' && S.game.solved && !S.game.ended) { S.game.ended = 1; record({ kind: 'game', id: 'maze', lv: S.game.lv, score: S.game.solved, max: Math.max(S.game.solved, 5), stars: starsOf(S.game.solved, 5), ms: Date.now() - S.game.t0 }); } S.sess = S.game = S.gm = null; drawTab(); return; }
  if (q('[data-endmaze]')) { if (S.game && S.game.end) S.game.end(); return; }
  if (q('[data-again]')) { const s = S.sess; if (s.kind === 'skill') startSkill(s.id); else startInteg(s.id); return; }
  if ((x = q('[data-game]'))) { S.game = { id: x.dataset.game, lv: lv(), t0: Date.now() }; drawTab(); scrollTop(); return; }
  if (q('[data-replay]')) { S.game = { id: S.game.id, lv: S.game.lv, t0: Date.now() }; drawTab(); return; }
  if ((x = q('[data-mission]'))) { if (x.getAttribute('aria-disabled') === 'true') return; S.gm = { i: +x.dataset.mission, lv: lv() }; drawTab(); scrollTop(); return; }
  if (q('[data-reforest]')) { const p = prof(); p.gseed = p.gseed || {}; p.gseed[lv()] = (p.gseed[lv()] || 0) + 1; saveProf(p); drawTab(); return; }
  if (q('[data-totoys]')) { const h = host(); h.adm.view = 'demo'; h.applyView(); setTimeout(() => { const t2 = document.getElementById('toys'); if (t2) t2.scrollIntoView({ block: 'start' }); }, 50); return; }
  if (q('[data-export]')) { const blob = new Blob([JSON.stringify({ format: 'tsk-lab-progress', version: D.VERSION, profile: profKey(), exported_at: new Date().toISOString(), data: prof() }, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tsk-lab-progress.json'; document.body.appendChild(a); a.click(); a.remove(); return; }
  if (q('[data-reset]')) { if (!S.resetArm) { S.resetArm = 1; drawTab(); later(() => { S.resetArm = 0; }, 4000); return; } const d = db(); delete d.profiles[profKey()]; lsSet(d); S.resetArm = 0; drawTab(); return; }
  // workbook
  const w = S.wb;
  if ((x = q('[data-wbsk]'))) { const id = x.dataset.wbsk; w.skills.has(id) ? w.skills.delete(id) : w.skills.add(id); drawTab(); return; }
  if (q('[data-wball]')) { PRINTABLE.forEach(id => w.skills.add(id)); drawTab(); return; }
  if (q('[data-wbnone]')) { w.skills.clear(); drawTab(); return; }
  if ((x = q('[data-wblv]'))) { w.lv = +x.dataset.wblv; drawTab(); return; }
  if ((x = q('[data-wbn]'))) { w.n = +x.dataset.wbn; drawTab(); return; }
  if ((x = q('[data-wblang]'))) { w.lang = x.dataset.wblang; drawTab(); return; }
  if (q('[data-wbnew]')) { w.seed = seedNow() % 900000 + 100000; drawTab(); return; }
  if (q('[data-wbload]')) { const v = (el.querySelector('#wbCode').value || '').trim().toUpperCase(), mm = v.match(/^TSKL-([EMH])-(\d{1,9})$/); if (mm) { w.lv = 'EMH'.indexOf(mm[1]); w.seed = +mm[2]; drawTab(); } else el.querySelector('#wbCode').classList.add('bad'); return; }
  if (q('[data-wbprint]')) { printBook(); return; }
  if (q('[data-signup]')) { const b2 = document.getElementById('plogout'); if (b2) b2.click(); return; }
}
function onInput(e) {
  const el = root(); if (!el || !el.contains(e.target) || !S.wb) return;
  if (e.target.id === 'wbName') { S.wb.name = e.target.value; const n = el.querySelector('.wbname span'); if (n) n.textContent = e.target.value; }
  if (e.target.id === 'wbKey') { S.wb.key = e.target.checked; drawTab(); }
}
document.addEventListener('click', onClick);
document.addEventListener('input', onInput);
document.addEventListener('change', e => { if (e.target && e.target.id === 'wbKey') onInput(e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.open) { S.open = null; drawTab(); } });
/* links from other parts of the app: <button data-labgo="practice:seq"> */
document.addEventListener('click', e => {
  const x = e.target.closest && e.target.closest('[data-labgo]'); if (!x) return;
  const [tab, skill] = x.dataset.labgo.split(':'); const h = host();
  S.tab = tab || 'learn'; S.sess = S.game = S.gm = null; S.open = null;
  h.adm.view = 'lab'; h.applyView(); render(true);
  if (skill && D.SK[skill]) { if (tab === 'practice') startSkill(skill); else { S.open = skill; drawTab(); } }
  scrollTop();
});

/* ---------- toy recommendation box (used by index.html drawRec) ---------- */
function recBox(w) {
  if (!w || !w.length) return '';
  const L = lang();
  const sc = D.SKILLS.map(s => ({ s, v: s.ax.reduce((a, x, i) => a + x * (w[i] || 0), 0) / (s.ax.reduce((a, b) => a + b, 0) || 1) })).sort((a, b) => b.v - a.v);
  const pickN = []; const gs = new Set(); sc.forEach(x => { if (pickN.length < 3 && !gs.has(x.s.g)) { pickN.push(x.s); gs.add(x.s.g); } });
  return `<div class="lbrec"><h3>${t('recH')}</h3><p class="note">${t('recP')}</p><div class="lbrecs">${pickN.map(s => `<button type="button" class="mini" data-labgo="practice:${s.id}">${s.ic} ${esc(s[L])}</button>`).join('')}<button type="button" class="mini pri" data-labgo="learn">${t('recLab')} →</button></div></div>`;
}

window.TSKLab = { render, recBox, record, prof, mastery, labAxes, bookHTML, buildBook, state: S, i18n: I, version: D.VERSION };
})();
