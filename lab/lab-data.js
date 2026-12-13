/* Tiny Step Kids · Coding & Thinking Lab · data
   Pure data + generators. No DOM here, so the same items can feed the app,
   the printable workbook, a future database or an AI item generator.
   Every generated item is plain JSON: {kind, skill, level, prompt:{th,en}, ...}. */
(function () {
'use strict';

/* Tiny Step axes used by the app's radar (same order as SK_TH in index.html):
   0 FM fine motor · 1 EF executive function · 2 LG logic & math · 3 LN language · 4 CR creativity · 5 SE social-emotional */
const AXES = ['FM', 'EF', 'LG', 'LN', 'CR', 'SE'];

/* ---------- skill map (16 skills in 3 groups) ----------
   ax = how strongly the skill trains each Tiny Step axis (0–5). */
const GROUPS = [
  { id: 'ct', th: 'การคิดเชิงคำนวณ', en: 'Computational Thinking', ic: '🧠' },
  { id: 'code', th: 'โค้ดดิ้ง', en: 'Coding', ic: '🤖' },
  { id: 'ef', th: 'ทักษะสมอง EF', en: 'Executive Functions', ic: '🎯' }
];
const SKILLS = [
  { id: 'dec', g: 'ct', ic: '🧩', th: 'แยกปัญหาเป็นส่วนย่อย', en: 'Decomposition', ax: [1, 4, 4, 2, 2, 1],
    kid: { th: 'งานใหญ่ ๆ แบ่งเป็นงานเล็ก ๆ จะง่ายขึ้นเยอะ', en: 'A big job is easier when you split it into small jobs.' },
    ex: { th: 'จัดปาร์ตี้ = ชวนเพื่อน + ทำเค้ก + ติดลูกโป่ง', en: 'A party = invite friends + bake a cake + hang balloons.' },
    home: { th: 'ให้ลูกช่วยวางแผนเก็บห้อง: เลือกทำทีละมุม', en: 'Tidy the room together, one corner at a time.' } },
  { id: 'pat', g: 'ct', ic: '🔷', th: 'หารูปแบบ', en: 'Pattern Recognition', ax: [1, 2, 5, 1, 3, 0],
    kid: { th: 'มองหาสิ่งที่ซ้ำกัน แล้วเดาว่าต่อไปคืออะไร', en: 'Look for what repeats, then guess what comes next.' },
    ex: { th: 'วงกลม สี่เหลี่ยม วงกลม สี่เหลี่ยม ... ต่อไปคือวงกลม', en: 'Circle, square, circle, square... next is a circle.' },
    home: { th: 'ร้อยลูกปัดหรือเรียงช้อนส้อมเป็นลาย', en: 'Thread beads or line up spoons and forks in a pattern.' } },
  { id: 'abs', g: 'ct', ic: '🔍', th: 'ดึงจุดสำคัญ', en: 'Abstraction', ax: [0, 3, 5, 3, 3, 0],
    kid: { th: 'สังเกตสิ่งที่สำคัญ ไม่สนใจสิ่งที่ไม่เกี่ยว', en: 'Notice what matters and skip what does not.' },
    ex: { th: 'แผนที่ไปโรงเรียนไม่ต้องวาดทุกใบไม้ แค่ถนนก็พอ', en: 'A map to school needs the roads, not every leaf.' },
    home: { th: 'เล่น “อันไหนไม่เข้าพวก” กับของในบ้าน', en: 'Play "which one does not belong" with things at home.' } },
  { id: 'alg', g: 'ct', ic: '🗺️', th: 'ขั้นตอนวิธี', en: 'Algorithm', ax: [1, 4, 5, 2, 1, 0],
    kid: { th: 'คิดทางทีละขั้นให้ไปถึงเป้าหมาย', en: 'Plan the steps, one by one, to reach the goal.' },
    ex: { th: 'บอกทางหุ่นยนต์: ขวา ขวา ขึ้น ถึงบ้านแล้ว', en: 'Tell the robot: right, right, up, home!' },
    home: { th: 'ให้ลูกเป็น “หุ่นยนต์” เดินตามคำสั่งของพ่อแม่ แล้วสลับกัน', en: 'Your child is the robot and follows your steps, then swap.' } },
  { id: 'dbg', g: 'ct', ic: '🐞', th: 'หาและแก้จุดผิด', en: 'Debugging', ax: [0, 5, 4, 1, 2, 3],
    kid: { th: 'ผิดได้ไม่เป็นไร หาว่าผิดตรงไหนแล้วแก้', en: 'Mistakes are okay. Find the wrong step and fix it.' },
    ex: { th: 'หุ่นยนต์ชนต้นไม้ ลองดูทีละคำสั่งว่าข้อไหนพาไปชน', en: 'The robot bumped a tree. Check each step to see which one did it.' },
    home: { th: 'แกล้งทำขั้นตอนผิด 1 ข้อตอนแปรงฟัน ให้ลูกจับผิด', en: 'Do one step of tooth brushing wrong on purpose and let your child spot it.' } },
  { id: 'seq', g: 'code', ic: '➡️', th: 'ลำดับคำสั่ง', en: 'Sequence', ax: [2, 4, 4, 3, 0, 0],
    kid: { th: 'คำสั่งต้องเรียงให้ถูก ก่อน-หลัง', en: 'Steps must go in the right order.' },
    ex: { th: 'ใส่ถุงเท้าก่อน แล้วค่อยใส่รองเท้า', en: 'Socks first, then shoes.' },
    home: { th: 'ถ่ายรูปขั้นตอนทำอาหารง่าย ๆ แล้วให้ลูกเรียงรูป', en: 'Take photos of a simple recipe and let your child order them.' } },
  { id: 'evt', g: 'code', ic: '🔔', th: 'เหตุการณ์', en: 'Events', ax: [1, 4, 3, 2, 1, 2],
    kid: { th: 'เมื่อมีสิ่งนี้เกิดขึ้น ให้ทำสิ่งนั้น', en: 'When this happens, do that.' },
    ex: { th: 'เมื่อไฟเขียว รถวิ่ง เมื่อไฟแดง รถหยุด', en: 'When the light is green, cars go. When it is red, they stop.' },
    home: { th: 'เล่นเกม “เมื่อแม่ปรบมือ ให้กระโดด”', en: 'Play "when I clap, you jump".' } },
  { id: 'loop', g: 'code', ic: '🔁', th: 'การวนซ้ำ', en: 'Loops', ax: [0, 3, 5, 1, 2, 0],
    kid: { th: 'ทำซ้ำหลายครั้ง เขียนครั้งเดียวพอ', en: 'Do it many times, but write it once.' },
    ex: { th: 'ปรบมือ 5 ครั้ง = ปรบมือ ×5', en: 'Clap 5 times = clap ×5.' },
    home: { th: 'ท่าเต้นซ้ำ ๆ: “กระโดด ตบมือ” ทำ 3 รอบ', en: 'A dance move: "jump, clap", do it 3 times.' } },
  { id: 'cond', g: 'code', ic: '🔀', th: 'เงื่อนไข', en: 'Conditions', ax: [0, 4, 5, 2, 1, 1],
    kid: { th: 'ถ้า...ให้ทำแบบนี้ ถ้าไม่...ให้ทำอีกแบบ', en: 'If this is true, do this. If not, do that.' },
    ex: { th: 'ถ้าฝนตก ให้กางร่ม ถ้าไม่ตก ไม่ต้องกาง', en: 'If it rains, open the umbrella. If not, keep it closed.' },
    home: { th: 'แยกผ้า: ถ้าเป็นถุงเท้าใส่ตะกร้า A ถ้าไม่ใช่ใส่ B', en: 'Sort laundry: socks go in basket A, everything else in B.' } },
  { id: 'var', g: 'code', ic: '📦', th: 'ตัวแปร', en: 'Variables', ax: [0, 4, 5, 2, 0, 0],
    kid: { th: 'กล่องเก็บตัวเลข ค่าในกล่องเปลี่ยนได้', en: 'A box that keeps a number. The number can change.' },
    ex: { th: 'กล่องคะแนน = 2 ได้เพิ่มอีก 1 กล่องคะแนน = 3', en: 'Score box = 2. Win 1 more. Score box = 3.' },
    home: { th: 'ใช้ถ้วยนับขนม: ใส่เพิ่ม เอาออก แล้วถามว่าเหลือเท่าไร', en: 'Use a cup to count snacks: add some, take some, ask how many.' } },
  { id: 'fn', g: 'code', ic: '✨', th: 'ฟังก์ชัน', en: 'Functions', ax: [0, 3, 5, 2, 3, 0],
    kid: { th: 'ตั้งชื่อชุดคำสั่ง แล้วเรียกใช้ได้หลายครั้ง', en: 'Give a group of steps a name, then use it again and again.' },
    ex: { th: '“ท่าเต้นเวทมนตร์” = หมุน กระโดด ตบมือ', en: '"Magic dance" = spin, jump, clap.' },
    home: { th: 'ตั้งชื่อท่าเต้นของครอบครัว แล้วสั่งด้วยชื่อ', en: 'Name a family dance and call it by its name.' } },
  { id: 'wm', g: 'ef', ic: '🧠', th: 'ความจำใช้งาน', en: 'Working Memory', ax: [0, 5, 3, 3, 0, 1],
    kid: { th: 'จำไว้ในหัวสักครู่ แล้วนำมาใช้', en: 'Hold it in your head for a moment, then use it.' },
    ex: { th: 'จำลำดับลูกศร 4 ตัว แล้วกดตาม', en: 'Remember 4 arrows, then press them in order.' },
    home: { th: 'บอกของ 3 อย่างให้ลูกไปหยิบ โดยไม่จด', en: 'Ask for 3 things to fetch without writing them down.' } },
  { id: 'ic', g: 'ef', ic: '✋', th: 'ยั้งคิด ยั้งทำ', en: 'Inhibitory Control', ax: [1, 5, 1, 1, 0, 3],
    kid: { th: 'หยุดก่อน คิดก่อนทำ', en: 'Stop first, think, then act.' },
    ex: { th: 'จับเฉพาะกระต่าย ห้ามจับจิ้งจอก', en: 'Catch only bunnies, never foxes.' },
    home: { th: 'เล่น “เจ้านายสั่ง” หรือเกมหยุดเมื่อเพลงหยุด', en: 'Play "Simon says" or freeze dance.' } },
  { id: 'cf', g: 'ef', ic: '🔄', th: 'ยืดหยุ่นทางความคิด', en: 'Cognitive Flexibility', ax: [0, 5, 3, 2, 4, 2],
    kid: { th: 'กติกาเปลี่ยน ก็เปลี่ยนวิธีคิดได้', en: 'When the rule changes, change how you think.' },
    ex: { th: 'แยกตามสีก่อน แล้วเปลี่ยนเป็นแยกตามรูปร่าง', en: 'Sort by colour, then switch to sort by shape.' },
    home: { th: 'แยกของเล่นตามสี แล้วลองแยกใหม่ตามขนาด', en: 'Sort toys by colour, then sort them again by size.' } },
  { id: 'plan', g: 'ef', ic: '📋', th: 'วางแผนและจัดระบบ', en: 'Planning & Organization', ax: [1, 5, 4, 1, 2, 1],
    kid: { th: 'คิดก่อนว่าจะไปทางไหน ใช้ก้าวน้อยที่สุด', en: 'Think about the way first and use the fewest steps.' },
    ex: { th: 'เก็บผลไม้ 3 ลูกแล้วกลับบ้าน เลือกทางที่สั้นที่สุด', en: 'Pick 3 fruits and go home the shortest way.' },
    home: { th: 'ให้ลูกจัดกระเป๋าไปเที่ยวเองตามรายการ', en: 'Let your child pack a trip bag from a list.' } },
  { id: 'emo', g: 'ef', ic: '💜', th: 'จัดการอารมณ์', en: 'Emotional Regulation', ax: [0, 4, 0, 2, 1, 5],
    kid: { th: 'รู้ว่ารู้สึกอะไร แล้วเลือกวิธีใจเย็นลง', en: 'Know what you feel and pick a way to calm down.' },
    ex: { th: 'โค้ดไม่สำเร็จ หายใจลึก ๆ 3 ครั้ง แล้วลองใหม่', en: 'Code did not work? Breathe deeply 3 times and try again.' },
    home: { th: 'ฝึก “หายใจลูกโป่ง” ด้วยกันก่อนนอน', en: 'Practise "balloon breathing" together at bedtime.' } }
];
const SK = Object.fromEntries(SKILLS.map(s => [s.id, s]));
const LEVELS = [
  { id: 0, th: 'ง่าย', en: 'Easy', age: '4–6' },
  { id: 1, th: 'กลาง', en: 'Medium', age: '6–8' },
  { id: 2, th: 'ยาก', en: 'Hard', age: '8–12' }
];

/* ---------- seeded random ---------- */
const rng = seed => { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuf = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const T = (th, en) => ({ th, en });

/* ---------- shapes (print friendly: outline / filled / striped) ---------- */
const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
const SHAPE_N = { circle: T('วงกลม', 'circle'), square: T('สี่เหลี่ยม', 'square'), triangle: T('สามเหลี่ยม', 'triangle'), star: T('ดาว', 'star'), heart: T('หัวใจ', 'heart'), diamond: T('ข้าวหลามตัด', 'diamond') };
const FILLS = ['o', 'f', 's'];
const FILL_N = { o: T('โปร่ง', 'empty'), f: T('ทึบ', 'filled'), s: T('ลายเส้น', 'striped') };
const shp = (s, f, z) => ({ s, f: f || 'o', z: z || 'b' }); // z: b big, m small
const sameShp = (a, b) => a.s === b.s && a.f === b.f && a.z === b.z;

/* ---------- content banks (original, Tiny Step Kids style) ---------- */
const ROUTINES = [
  { t: T('แปรงฟัน', 'Brush teeth'), st: [['🪥', 'หยิบแปรงสีฟัน', 'Pick up the brush'], ['🧴', 'บีบยาสีฟัน', 'Add toothpaste'], ['😁', 'แปรงให้ทั่ว', 'Brush all teeth'], ['💧', 'บ้วนปาก', 'Rinse your mouth'], ['🧻', 'เช็ดปาก', 'Wipe your mouth']] },
  { t: T('ปลูกต้นไม้', 'Plant a seed'), st: [['🕳️', 'ขุดหลุม', 'Dig a hole'], ['🌰', 'ใส่เมล็ด', 'Drop in the seed'], ['🤲', 'กลบดิน', 'Cover with soil'], ['💧', 'รดน้ำ', 'Water it'], ['🌱', 'รอต้นอ่อนงอก', 'Wait for the sprout']] },
  { t: T('ทำแซนด์วิช', 'Make a sandwich'), st: [['🍞', 'วางขนมปัง', 'Lay down bread'], ['🧈', 'ทาเนย', 'Spread butter'], ['🧀', 'ใส่ชีส', 'Add cheese'], ['🍞', 'ปิดด้วยขนมปัง', 'Put bread on top'], ['😋', 'กินได้เลย', 'Eat it']] },
  { t: T('ล้างมือ', 'Wash hands'), st: [['💧', 'เปิดน้ำให้มือเปียก', 'Wet your hands'], ['🧼', 'ถูสบู่', 'Add soap'], ['👐', 'ถูมือให้ทั่ว', 'Rub all over'], ['🚿', 'ล้างฟองออก', 'Rinse the bubbles'], ['🧻', 'เช็ดมือให้แห้ง', 'Dry your hands']] },
  { t: T('ออกไปเล่นตอนฝนตก', 'Go out in the rain'), st: [['👕', 'ใส่เสื้อ', 'Put on a shirt'], ['🧥', 'ใส่เสื้อกันฝน', 'Put on a raincoat'], ['👢', 'ใส่รองเท้าบูท', 'Put on boots'], ['☂️', 'กางร่ม', 'Open the umbrella'], ['🚪', 'ออกไปข้างนอก', 'Go outside']] },
  { t: T('เข้านอน', 'Bedtime'), st: [['🛁', 'อาบน้ำ', 'Take a bath'], ['👕', 'ใส่ชุดนอน', 'Put on pyjamas'], ['📖', 'อ่านนิทาน', 'Read a story'], ['💡', 'ปิดไฟ', 'Turn off the light'], ['😴', 'หลับฝันดี', 'Sleep tight']] },
  { t: T('ให้อาหารแมว', 'Feed the cat'), st: [['🥣', 'หยิบชาม', 'Get the bowl'], ['🐟', 'ใส่อาหาร', 'Add food'], ['💧', 'เติมน้ำ', 'Add water'], ['📣', 'เรียกแมว', 'Call the cat'], ['😸', 'แมวกินอิ่ม', 'The cat eats']] },
  { t: T('วาดบ้าน', 'Draw a house'), st: [['⬜', 'วาดสี่เหลี่ยม', 'Draw a square'], ['🔺', 'วาดหลังคา', 'Draw the roof'], ['🚪', 'วาดประตู', 'Draw the door'], ['🪟', 'วาดหน้าต่าง', 'Draw a window'], ['🖍️', 'ระบายสี', 'Colour it in']] },
  { t: T('ข้ามถนน', 'Cross the road'), st: [['✋', 'หยุดที่ขอบถนน', 'Stop at the edge'], ['👈', 'มองซ้าย', 'Look left'], ['👉', 'มองขวา', 'Look right'], ['🚦', 'รอไฟเขียว', 'Wait for green'], ['🚶', 'เดินข้าม', 'Walk across']] }
];
const BIGJOBS = [
  { t: T('ไปปิกนิก', 'Go on a picnic'), ic: '🧺', ok: [['🥪', 'เตรียมอาหาร', 'Pack food'], ['💧', 'เติมขวดน้ำ', 'Fill water bottles'], ['🧺', 'หยิบผ้าปู', 'Bring a mat']], no: [['🛌', 'ใส่ชุดนอน', 'Put on pyjamas'], ['🪥', 'แปรงฟันก่อนนอน', 'Brush teeth for bed'], ['❄️', 'ใส่เสื้อหนาว', 'Wear a snow coat']] },
  { t: T('เก็บห้อง', 'Tidy the room'), ic: '🧹', ok: [['🧸', 'เก็บของเล่นลงกล่อง', 'Toys into the box'], ['🛏️', 'จัดเตียง', 'Make the bed'], ['📚', 'เก็บหนังสือเข้าชั้น', 'Books on the shelf']], no: [['🎂', 'อบเค้ก', 'Bake a cake'], ['🏊', 'ไปว่ายน้ำ', 'Go swimming'], ['🎣', 'ตกปลา', 'Go fishing']] },
  { t: T('จัดงานวันเกิด', 'Plan a birthday party'), ic: '🎉', ok: [['💌', 'ชวนเพื่อน', 'Invite friends'], ['🎂', 'ทำเค้ก', 'Make a cake'], ['🎈', 'ติดลูกโป่ง', 'Hang balloons']], no: [['🚗', 'ล้างรถ', 'Wash the car'], ['🦷', 'ไปหาหมอฟัน', 'Visit the dentist'], ['🧦', 'ซักถุงเท้า', 'Wash socks']] },
  { t: T('ไปโรงเรียน', 'Get ready for school'), ic: '🏫', ok: [['👕', 'ใส่ชุดนักเรียน', 'Put on the uniform'], ['🎒', 'จัดกระเป๋า', 'Pack the bag'], ['🥣', 'กินข้าวเช้า', 'Eat breakfast']], no: [['🎣', 'ตกปลา', 'Go fishing'], ['🛁', 'แช่อ่างนาน ๆ', 'Take a long bath'], ['🎬', 'ดูหนังทั้งเรื่อง', 'Watch a whole movie']] },
  { t: T('สร้างหุ่นยนต์กล่อง', 'Build a box robot'), ic: '🤖', ok: [['📦', 'หากล่องทำตัว', 'Find a box for the body'], ['🥫', 'ติดแขนจากกระป๋อง', 'Add can arms'], ['👀', 'วาดตา', 'Draw the eyes']], no: [['🍦', 'กินไอศกรีม', 'Eat ice cream'], ['😴', 'นอนกลางวัน', 'Take a nap'], ['🌧️', 'รอฝนหยุด', 'Wait for the rain']] },
  { t: T('ปลูกสวนดอกไม้', 'Plant a flower garden'), ic: '🌻', ok: [['🕳️', 'ขุดดิน', 'Dig the soil'], ['🌰', 'หยอดเมล็ด', 'Drop in seeds'], ['💧', 'รดน้ำทุกวัน', 'Water every day']], no: [['📺', 'ดูทีวี', 'Watch TV'], ['🧦', 'ใส่ถุงเท้า', 'Put on socks'], ['🎹', 'เล่นเปียโน', 'Play the piano']] }
];
const EMO = [
  { sit: T('หอคอยบล็อกที่ต่อมานานล้มลง', 'Your block tower falls down'), ic: '🧱', feel: T('หงุดหงิด', 'frustrated'),
    ok: [['🌬️', 'หายใจลึก ๆ 3 ครั้ง', 'Take 3 deep breaths'], ['🔁', 'ค่อย ๆ ต่อใหม่', 'Build it again slowly'], ['🙋', 'ขอให้คนช่วย', 'Ask someone to help']], no: [['🦶', 'เตะบล็อกกระจาย', 'Kick the blocks'], ['😡', 'ตะโกนใส่เพื่อน', 'Shout at a friend']] },
  { sit: T('เล่นเกมแล้วแพ้', 'You lose a game'), ic: '🎲', feel: T('เสียใจ', 'sad'),
    ok: [['🤝', 'บอกเพื่อนว่า “เล่นเก่งนะ”', 'Say "good game"'], ['🌬️', 'หายใจช้า ๆ', 'Breathe slowly'], ['⏳', 'พักแล้วค่อยเล่นใหม่', 'Rest, then play again']], no: [['🎯', 'ขว้างลูกเต๋า', 'Throw the dice'], ['🙅', 'บอกว่าเพื่อนโกง', 'Say your friend cheated']] },
  { sit: T('เพื่อนแย่งของเล่น', 'A friend grabs your toy'), ic: '🚗', feel: T('โกรธ', 'angry'),
    ok: [['🗣️', 'พูดว่า “ขอคืนนะ”', 'Say "please give it back"'], ['🙋', 'บอกผู้ใหญ่', 'Tell a grown-up'], ['⏳', 'ตกลงผลัดกันเล่น', 'Agree to take turns']], no: [['✊', 'แย่งคืนแรง ๆ', 'Grab it back hard'], ['👊', 'ตีเพื่อน', 'Hit your friend']] },
  { sit: T('หุ่นยนต์เดินไม่ถึงบ้านสักที', 'Your robot code keeps failing'), ic: '🤖', feel: T('ท้อใจ', 'discouraged'),
    ok: [['🔍', 'ดูทีละคำสั่งว่าผิดตรงไหน', 'Check each step for the bug'], ['☕', 'พักสักครู่แล้วลองใหม่', 'Take a short break, then try'], ['💡', 'กดขอคำใบ้', 'Ask for a hint']], no: [['🚫', 'เลิกเล่นตลอดไป', 'Give up forever'], ['📄', 'ฉีกกระดาษทิ้ง', 'Rip up the paper']] },
  { sit: T('ต้องรอคิวนาน', 'You must wait in a long line'), ic: '🧍', feel: T('เบื่อ', 'bored'),
    ok: [['🔢', 'นับ 1 ถึง 10 ช้า ๆ', 'Count slowly to 10'], ['🎵', 'ร้องเพลงเบา ๆ ในใจ', 'Hum a song quietly'], ['👀', 'หาของสีฟ้า 3 อย่าง', 'Find 3 blue things']], no: [['🫸', 'แซงคิว', 'Push to the front'], ['😫', 'งอแงเสียงดัง', 'Whine loudly']] },
  { sit: T('วันแรกที่ไปโรงเรียนใหม่', 'First day at a new school'), ic: '🏫', feel: T('กังวล', 'worried'),
    ok: [['🫶', 'กอดตัวเองแน่น ๆ', 'Give yourself a big hug'], ['👋', 'ทักเพื่อนข้าง ๆ', 'Say hi to the child next to you'], ['🗣️', 'เล่าความรู้สึกให้ครูฟัง', 'Tell the teacher how you feel']], no: [['🙈', 'ซ่อนตัวทั้งวัน', 'Hide all day'], ['🏃', 'วิ่งหนีออกจากห้อง', 'Run out of the room']] }
];
const EVENTS = [['👏', 'ตบมือ', 'clap'], ['🔔', 'กระดิ่งดัง', 'the bell rings'], ['🟢', 'ไฟเขียว', 'the light is green'], ['⭐', 'เห็นดาว', 'a star appears'], ['🥁', 'ตีกลอง', 'the drum beats']];
const ACTIONS = [['🦘', 'กระโดด', 'jumps', 'jump'], ['🔄', 'หมุนตัว', 'spins', 'spin'], ['👋', 'โบกมือ', 'waves', 'wave'], ['💃', 'เต้น', 'dances', 'dance'], ['👏', 'ตบมือ', 'claps', 'clap']];
const FRUIT = ['🍎', '🍓', '🍊', '🍌', '🫐'];

/* ---------- robot world ----------
   Cells: '.' path · '#' tree · '~' water · 'B' broken bridge · '*' berry/animal · 'S' start · 'G' goal
   Program block: {c:'U'|'D'|'L'|'R'|'F'(fix)|'P'(magic ★ function), n:1..4 (repeat)} */
const DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const ARROW = { U: '⬆️', D: '⬇️', L: '⬅️', R: '➡️', F: '🔧', P: '⭐' };
const ARROW_TXT = { U: '↑', D: '↓', L: '←', R: '→', F: '🔧', P: '★' };

function bfs(m, from, to) {
  const { w, h, g } = m, key = (x, y) => y * w + x, prev = new Map([[key(from[0], from[1]), null]]), q = [from];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === to[0] && y === to[1]) { const path = []; let k = key(x, y); while (k != null) { path.unshift([k % w, Math.floor(k / w)]); k = prev.get(k); } return path; }
    for (const d of 'URDL') { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const c = g[ny][nx]; if (c === '#' || c === '~') continue; const k = key(nx, ny); if (!prev.has(k)) { prev.set(k, key(x, y)); q.push([nx, ny]); } }
  }
  return null;
}
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
/* shortest route start → all items (any order) → goal */
function solve(m) {
  const find = ch => { const out = []; m.g.forEach((row, y) => [...row].forEach((c, x) => { if (c === ch) out.push([x, y]); })); return out; };
  const S = find('S')[0], G = find('G')[0], items = find('*');
  let best = null;
  for (const order of perms(items)) {
    let cur = S, path = [S], ok = true;
    for (const t of [...order, G]) { const p = bfs(m, cur, t); if (!p) { ok = false; break; } path = path.concat(p.slice(1)); cur = t; }
    if (ok && (!best || path.length < best.length)) best = path;
  }
  return best;
}
const pathToMoves = p => p.slice(1).map((c, i) => { const dx = c[0] - p[i][0], dy = c[1] - p[i][1]; return dx === 1 ? 'R' : dx === -1 ? 'L' : dy === 1 ? 'D' : 'U'; });
/* moves → blocks (runs of the same arrow, max ×4), with 🔧 before a broken bridge */
function movesToBlocks(m, p) {
  const mv = pathToMoves(p), out = [];
  mv.forEach((d, i) => {
    const [x, y] = p[i + 1];
    if (m.g[y][x] === 'B' && !out.some(b => b.c === 'F')) out.push({ c: 'F', n: 1 });
    const last = out[out.length - 1];
    if (last && last.c === d && last.n < 4) last.n++; else out.push({ c: d, n: 1 });
  });
  return out;
}

/* procedural map: random trees, guaranteed solvable */
function genMap(seed, o) {
  for (let tries = 0; tries < 200; tries++) {
    const r = rng(seed + tries * 977), w = o.w, h = o.h;
    const g = Array.from({ length: h }, () => Array(w).fill('.'));
    let S = [0, ri(r, 0, h - 1)], G = [w - 1, ri(r, 0, h - 1)];
    if (o.corner) { S = [0, h - 1]; G = [w - 1, 0]; }
    let riverX = -1;
    if (o.river) { riverX = ri(r, 2, w - 3); for (let y = 0; y < h; y++) g[y][riverX] = '~'; g[ri(r, 0, h - 1)][riverX] = 'B'; }
    const free = () => { for (let k = 0; k < 50; k++) { const x = ri(r, 0, w - 1), y = ri(r, 0, h - 1); if (g[y][x] === '.' && !(x === S[0] && y === S[1]) && !(x === G[0] && y === G[1])) return [x, y]; } return null; };
    for (let i = 0; i < o.trees; i++) { const c = free(); if (c) g[c[1]][c[0]] = '#'; }
    g[S[1]][S[0]] = 'S'; g[G[1]][G[0]] = 'G';
    for (let i = 0; i < (o.items || 0); i++) { const c = free(); if (c) g[c[1]][c[0]] = '*'; }
    const m = { w, h, g: g.map(row => row.join('')) };
    const sol = solve(m);
    if (!sol) continue;
    const minLen = o.minLen || 0;
    if (sol.length - 1 < minLen) continue;
    if (o.river && !sol.some(([x, y]) => m.g[y][x] === 'B')) continue;
    m.sol = sol; m.blocks = movesToBlocks(m, sol);
    return m;
  }
  return null;
}
/* staircase map for functions: only the stairs are open */
function genStairs(seed, lv) {
  const r = rng(seed), unit = lv === 0 ? ['R', 'U'] : lv === 1 ? pick(r, [['R', 'R', 'U'], ['R', 'U', 'U']]) : pick(r, [['R', 'R', 'U', 'U'], ['R', 'U', 'R', 'R']]);
  const k = lv === 1 ? 4 : 3;
  const moves = []; for (let i = 0; i < k; i++) moves.push(...unit);
  const dx = moves.filter(x => x === 'R').length, dy = moves.filter(x => x === 'U').length;
  const w = dx + 1, h = dy + 1, g = Array.from({ length: h }, () => Array(w).fill('#'));
  let x = 0, y = h - 1; g[y][x] = 'S'; const path = [[x, y]];
  moves.forEach(d => { x += DIRS[d][0]; y += DIRS[d][1]; g[y][x] = '.'; path.push([x, y]); });
  g[y][x] = 'G';
  if (lv === 2) { const mid = path[Math.floor(path.length / 2)]; if (g[mid[1]][mid[0]] === '.') g[mid[1]][mid[0]] = '*'; }
  const m = { w, h, g: g.map(row => row.join('')), sol: path, unit, k };
  m.blocks = movesToBlocks(m, path);
  return m;
}
/* run a program; returns trace of positions + result */
function run(m, prog, fn) {
  const find = ch => { for (let y = 0; y < m.h; y++) { const x = m.g[y].indexOf(ch); if (x >= 0) return [x, y]; } };
  let [x, y] = find('S'); const G = find('G');
  const fixed = new Set(), got = new Set(), trace = [{ x, y, b: -1 }];
  const total = m.g.join('').split('*').length - 1;
  const steps = [];
  prog.forEach((b, bi) => { for (let k = 0; k < (b.n || 1); k++) { if (b.c === 'P') (fn || []).forEach(c => steps.push({ c, bi })); else steps.push({ c: b.c, bi }); } });
  if (steps.length > 120) return { ok: false, err: 'long', trace };
  for (const s of steps) {
    if (s.c === 'F') {
      let any = false; for (const d of 'URDL') { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (m.g[ny] && m.g[ny][nx] === 'B') { fixed.add(nx + ',' + ny); any = true; } }
      trace.push({ x, y, b: s.bi, fix: any }); continue;
    }
    const nx = x + DIRS[s.c][0], ny = y + DIRS[s.c][1];
    const c = m.g[ny] && m.g[ny][nx];
    if (c == null) return { ok: false, err: 'edge', at: s.bi, trace };
    if (c === '#') return { ok: false, err: 'tree', at: s.bi, trace };
    if (c === '~') return { ok: false, err: 'water', at: s.bi, trace };
    if (c === 'B' && !fixed.has(nx + ',' + ny)) return { ok: false, err: 'bridge', at: s.bi, trace };
    x = nx; y = ny; if (c === '*') got.add(x + ',' + y);
    trace.push({ x, y, b: s.bi, got: got.size });
  }
  if (x !== G[0] || y !== G[1]) return { ok: false, err: 'short', trace, got: got.size };
  if (got.size < total) return { ok: false, err: 'items', trace, got: got.size, total };
  return { ok: true, trace, got: got.size, total };
}
/* make one bug: change the direction or count of one block */
function addBug(r, blocks) {
  const b = blocks.map(x => ({ ...x })), cand = b.map((x, i) => i).filter(i => b[i].c !== 'F');
  const i = pick(r, cand), alt = { U: 'D', D: 'U', L: 'R', R: 'L' };
  if (b[i].n > 1 && r() < .5) b[i].n += (b[i].n < 4 ? 1 : -1); else b[i].c = r() < .5 ? alt[b[i].c] : pick(r, 'URDL'.split('').filter(d => d !== b[i].c && d !== alt[b[i].c]));
  return { prog: b, at: i };
}

/* ---------- item generators: one per skill ----------
   gen(seed, level) → item. kinds: mc, multi, order, sort, robot, info */
const SZ = [{ w: 4, h: 4, trees: 3 }, { w: 5, h: 5, trees: 6 }, { w: 6, h: 6, trees: 10 }];

const GEN = {
  seq(seed, lv) {
    const r = rng(seed);
    if (r() < .5) { // robot sequence
      const m = genMap(seed, { ...SZ[lv], trees: [1, 4, 8][lv], minLen: [3, 5, 7][lv] });
      return { kind: 'robot', map: m, prompt: T('เรียงคำสั่งให้หุ่นยนต์เดินไปถึงบ้าน 🏠', 'Put arrows in order to get the robot home 🏠'), limit: 0, ans: m.blocks };
    }
    const R = pick(r, ROUTINES), n = [3, 4, 5][lv], st = R.st.slice(0, n);
    return { kind: 'order', prompt: T(`เรียงขั้นตอน “${R.t.th}” จากแรกไปหลัง`, `Put "${R.t.en}" in order, first to last`), steps: st.map(s => ({ ic: s[0], t: T(s[1], s[2]) })), shown: shuf(r, st.map((_, i) => i)), ans: st.map((_, i) => i) };
  },
  dec(seed, lv) {
    const r = rng(seed), J = pick(r, BIGJOBS), nOk = [2, 3, 3][lv], nNo = [2, 2, 3][lv];
    const ok = shuf(r, J.ok).slice(0, nOk), no = shuf(r, J.no).slice(0, nNo), all = shuf(r, [...ok, ...no]);
    return { kind: 'multi', prompt: T(`งานใหญ่: ${J.ic} ${J.t.th} — เลือก “งานย่อย” ที่ช่วยให้สำเร็จ (${nOk} ข้อ)`, `Big job: ${J.ic} ${J.t.en}. Pick the ${nOk} small jobs that help`), opts: all.map(o => ({ ic: o[0], t: T(o[1], o[2]) })), ans: all.map((o, i) => ok.includes(o) ? i : -1).filter(i => i >= 0) };
  },
  pat(seed, lv) {
    const r = rng(seed), sh = shuf(r, SHAPES), fl = shuf(r, FILLS);
    let unit, len;
    if (lv === 0) { unit = pick(r, [[0, 1], [0, 1, 1], [0, 0, 1]]).map(i => shp(sh[i], fl[0])); len = 6; }
    else if (lv === 1) { unit = pick(r, [[0, 1, 2], [0, 0, 1, 1], [0, 1, 1, 2]]).map(i => shp(sh[i], fl[i % 2])); len = 7; }
    else { const a = [0, 1, 2], b = [0, 1]; unit = []; for (let i = 0; i < 6; i++)unit.push(shp(sh[a[i % 3]], fl[b[i % 2]])); len = 8; }
    const seq = []; for (let i = 0; i < len + 1; i++) seq.push(unit[i % unit.length]);
    const ans = seq.pop(); const opts = [ans];
    const pool = [...SHAPES.slice(0, 4).flatMap(s => FILLS.map(f => shp(s, f)))];
    shuf(r, pool).forEach(o => { if (opts.length < (lv ? 4 : 3) && !opts.some(x => sameShp(x, o)) && (opts.length > 1 || o.s === ans.s || o.f === ans.f)) opts.push(o); });
    while (opts.length < 3) { const o = shp(pick(r, SHAPES), pick(r, FILLS)); if (!opts.some(x => sameShp(x, o))) opts.push(o); }
    const so = shuf(r, opts);
    return { kind: 'mc', prompt: T('อะไรมาต่อในช่องว่าง?', 'What comes next?'), seq, blank: true, opts: so.map(o => ({ shape: o })), ans: so.findIndex(o => sameShp(o, ans)) };
  },
  abs(seed, lv) {
    const r = rng(seed), sh = shuf(r, SHAPES), fl = shuf(r, FILLS);
    if (lv === 2) {
      const attr = pick(r, ['s', 'f', 'z']);
      const items = [0, 1, 2].map(i => attr === 's' ? shp(sh[0], fl[i], i === 1 ? 'm' : 'b') : attr === 'f' ? shp(sh[i], fl[0], i === 2 ? 'm' : 'b') : shp(sh[i], fl[i], 'm'));
      const lab = { s: T('รูปร่างเหมือนกัน', 'Same shape'), f: T('ลายเหมือนกัน', 'Same fill'), z: T('ขนาดเล็กเหมือนกัน', 'Same small size') };
      const keys = shuf(r, ['s', 'f', 'z']);
      return { kind: 'mc', prompt: T('3 รูปนี้เหมือนกันตรงไหน?', 'What do these 3 have in common?'), show: items, opts: keys.map(k => ({ t: lab[k] })), ans: keys.indexOf(attr) };
    }
    let items, odd;
    if (lv === 0) { const same = shp(sh[0], 'f'); odd = shp(sh[1], 'f'); items = [same, same, same, odd]; }
    else { const keep = pick(r, ['s', 'f']); items = [0, 1, 2].map(i => keep === 's' ? shp(sh[0], fl[i]) : shp(sh[i], fl[0])); odd = keep === 's' ? shp(sh[1], fl[0]) : shp(sh[0], fl[1]); items.push(odd); }
    const so = shuf(r, items.map((s, i) => ({ s, odd: i === 3 })));
    return { kind: 'mc', prompt: T('อันไหนไม่เข้าพวก?', 'Which one does not belong?'), opts: so.map(o => ({ shape: o.s })), ans: so.findIndex(o => o.odd) };
  },
  alg(seed, lv) {
    const m = genMap(seed, { ...SZ[lv], items: lv ? 1 : 0, minLen: [4, 6, 8][lv] });
    return { kind: 'robot', map: m, prompt: lv ? T('พาหุ่นยนต์เก็บ 🍓 แล้วกลับบ้าน 🏠', 'Help the robot pick the 🍓, then go home 🏠') : T('พาหุ่นยนต์กลับบ้าน 🏠', 'Get the robot home 🏠'), limit: 0, ans: m.blocks };
  },
  dbg(seed, lv) {
    const r = rng(seed), m = genMap(seed, { ...SZ[lv], items: lv === 2 ? 1 : 0, minLen: [3, 5, 7][lv] });
    const bug = addBug(r, m.blocks);
    return { kind: 'robot', map: m, debug: 1, start: bug.prog, bugAt: bug.at, prompt: T('โปรแกรมนี้มีบั๊ก 1 จุด 🐞 กดเลือกคำสั่งที่ผิดแล้วแก้ให้ถึงบ้าน', 'This program has 1 bug 🐞. Tap the wrong block and fix it'), limit: 0, ans: m.blocks };
  },
  evt(seed, lv) {
    const r = rng(seed), ev = shuf(r, EVENTS), ac = shuf(r, ACTIONS);
    if (lv === 0) {
      const i = 0, opts = shuf(r, [0, 1, 2]);
      return { kind: 'mc', prompt: T(`กติกา: เมื่อ ${ev[0][0]} ${ev[0][1]} → หุ่นยนต์${ac[0][1]} ${ac[0][0]}\nเมื่อ ${ev[1][0]} ${ev[1][1]} → หุ่นยนต์${ac[1][1]} ${ac[1][0]}\nตอนนี้ ${ev[i][0]} ${ev[i][1]} หุ่นยนต์จะทำอะไร?`, `Rule: when ${ev[0][0]} ${ev[0][2]} → robot ${ac[0][2]} ${ac[0][0]}\nWhen ${ev[1][0]} ${ev[1][2]} → robot ${ac[1][2]} ${ac[1][0]}\nNow ${ev[i][0]} ${ev[i][2]}. What does the robot do?`), opts: opts.map(k => ({ ic: ac[k][0], t: T(ac[k][1], ac[k][2]) })), ans: opts.indexOf(0) };
    }
    if (lv === 1) {
      const sq = Array.from({ length: 5 }, () => ri(r, 0, 1)), n = sq.filter(x => x === 0).length;
      const o = shuf(r, [...new Set([n, n + 1, Math.max(0, n - 1), n + 2])].slice(0, 3));
      return { kind: 'mc', prompt: T(`กติกา: เมื่อ ${ev[0][0]} → ${ac[0][0]} ${ac[0][1]} · เมื่อ ${ev[1][0]} → ${ac[1][0]} ${ac[1][1]}\nเหตุการณ์: ${sq.map(i => ev[i][0]).join(' ')}\nหุ่นยนต์${ac[0][1]}กี่ครั้ง?`, `Rule: when ${ev[0][0]} → ${ac[0][0]} ${ac[0][2]} · when ${ev[1][0]} → ${ac[1][0]} ${ac[1][2]}\nEvents: ${sq.map(i => ev[i][0]).join(' ')}\nHow many times does the robot ${ac[0][3]}?`), opts: o.map(v => ({ t: T(String(v), String(v)) })), ans: o.indexOf(n) };
    }
    const sq = Array.from({ length: 5 }, () => ri(r, 0, 2)); let pos = 2; sq.forEach(i => { pos += i === 0 ? 1 : i === 1 ? -1 : 2; }); pos = Math.max(0, pos);
    const o = shuf(r, [...new Set([pos, pos + 1, Math.max(0, pos - 1), pos + 2, pos + 3])].slice(0, 4));
    return { kind: 'mc', prompt: T(`หุ่นยนต์เริ่มที่ช่อง 2 บนเส้นตัวเลข\nเมื่อ ${ev[0][0]} → เดินหน้า 1 · เมื่อ ${ev[1][0]} → ถอยหลัง 1 · เมื่อ ${ev[2][0]} → เดินหน้า 2\nเหตุการณ์: ${sq.map(i => ev[i][0]).join(' ')}\nสุดท้ายหุ่นยนต์อยู่ช่องไหน?`, `The robot starts on 2 on a number line.\nWhen ${ev[0][0]} → forward 1 · when ${ev[1][0]} → back 1 · when ${ev[2][0]} → forward 2\nEvents: ${sq.map(i => ev[i][0]).join(' ')}\nWhere does the robot end?`), opts: o.map(v => ({ t: T(String(v), String(v)) })), ans: o.indexOf(pos), line: 1 };
  },
  loop(seed, lv) {
    const r = rng(seed);
    if (r() < .35) { // robot with block limit
      const m = genMap(seed, { ...SZ[lv], trees: [1, 3, 6][lv], minLen: [5, 7, 9][lv], corner: 1 });
      return { kind: 'robot', map: m, prompt: T(`ใช้ไม่เกิน ${m.blocks.length} บล็อก! แตะบล็อกเพื่อเพิ่มจำนวนรอบ ×2 ×3 ×4`, `Use ${m.blocks.length} blocks or fewer! Tap a block to repeat it ×2 ×3 ×4`), limit: m.blocks.length, ans: m.blocks };
    }
    const d = shuf(r, ['U', 'D', 'L', 'R']);
    if (lv === 0) {
      const n = ri(r, 2, 4), o = shuf(r, [2, 3, 4]);
      return { kind: 'mc', prompt: T(`${ARROW[d[0]].repeat(n)}\nเขียนแบบวนซ้ำได้ว่าอะไร?`, `${ARROW[d[0]].repeat(n)}\nWhich loop makes this?`), opts: o.map(v => ({ t: T(`${ARROW[d[0]]} ×${v}`, `${ARROW[d[0]]} ×${v}`) })), ans: o.indexOf(n) };
    }
    if (lv === 1) {
      const n = ri(r, 2, 3), a = ARROW[d[0]], b = ARROW[d[1]];
      const opts = shuf(r, [`(${a}${b}) ×${n}`, `(${a}${b}) ×${n + 1}`, `${a} ×${n}  ${b} ×${n}`]);
      return { kind: 'mc', prompt: T(`${(a + b).repeat(n)}\nเขียนแบบวนซ้ำได้ว่าอะไร?`, `${(a + b).repeat(n)}\nWhich loop makes this?`), opts: opts.map(t => ({ t: T(t, t) })), ans: opts.indexOf(`(${a}${b}) ×${n}`) };
    }
    const n = ri(r, 2, 4), unit = shuf(r, ['⭐', '⭐', '🌙']).slice(0, ri(r, 2, 3)), stars = unit.filter(x => x === '⭐').length * n;
    const o = shuf(r, [...new Set([stars, stars + 1, stars - 1, stars + n])].filter(v => v > 0).slice(0, 4));
    return { kind: 'mc', prompt: T(`ทำซ้ำ ${n} รอบ: [ ${unit.join(' ')} ]\nจะได้ ⭐ ทั้งหมดกี่ดวง?`, `Repeat ${n} times: [ ${unit.join(' ')} ]\nHow many ⭐ in total?`), opts: o.map(v => ({ t: T(String(v), String(v)) })), ans: o.indexOf(stars) };
  },
  cond(seed, lv) {
    const r = rng(seed), sh = shuf(r, SHAPES.slice(0, 4)), n = [4, 6, 8][lv];
    const items = []; for (let i = 0; i < n; i++) items.push(shp(pick(r, sh.slice(0, 3)), pick(r, ['o', 'f']), lv ? pick(r, ['b', 'm']) : 'b'));
    let rule, test;
    if (lv === 0) { rule = T(`ถ้าเป็น${SHAPE_N[sh[0]].th} → ตะกร้า A ถ้าไม่ใช่ → ตะกร้า B`, `If it is a ${SHAPE_N[sh[0]].en} → basket A, else → basket B`); test = s => s.s === sh[0]; items[0] = shp(sh[0], items[0].f); items[1] = shp(sh[1], items[1].f); }
    else if (lv === 1) { rule = T('ถ้าเป็นรูปทึบ → ตะกร้า A ถ้าไม่ใช่ → ตะกร้า B', 'If it is filled → basket A, else → basket B'); test = s => s.f === 'f'; items[0].f = 'f'; items[1].f = 'o'; }
    else { rule = T(`ถ้าเป็น${SHAPE_N[sh[0]].th} และ ทึบ → ตะกร้า A ถ้าไม่ใช่ → ตะกร้า B`, `If it is a ${SHAPE_N[sh[0]].en} AND filled → basket A, else → basket B`); test = s => s.s === sh[0] && s.f === 'f'; items[0] = shp(sh[0], 'f'); items[1] = shp(sh[0], 'o'); }
    const so = shuf(r, items);
    return { kind: 'sort', prompt: rule, items: so.map(s => ({ shape: s })), ans: so.map(s => test(s) ? 'A' : 'B') };
  },
  var(seed, lv) {
    const r = rng(seed), f = pick(r, FRUIT);
    let p, ans;
    if (lv === 0) { const a = ri(r, 1, 4), b = ri(r, 1, 3); ans = a + b; p = T(`📦 กล่อง = ${f.repeat(a)} (${a})\nใส่เพิ่ม ${f.repeat(b)}\nตอนนี้ 📦 กล่อง = ?`, `📦 box = ${f.repeat(a)} (${a})\nAdd ${f.repeat(b)}\nNow 📦 box = ?`); }
    else if (lv === 1) { const a = ri(r, 3, 8), b = ri(r, 1, 4), c = ri(r, 1, Math.min(a + b - 1, 5)); ans = a + b - c; p = T(`📦 ผลไม้ = ${a}\n📦 ผลไม้ = ผลไม้ + ${b}\n📦 ผลไม้ = ผลไม้ − ${c}\n📦 ผลไม้ = ?`, `📦 fruit = ${a}\n📦 fruit = fruit + ${b}\n📦 fruit = fruit − ${c}\n📦 fruit = ?`); }
    else { const a = ri(r, 2, 6), b = ri(r, 1, 5); ans = (a + b) * 2; p = T(`🔵 ก = ${a}\n🟣 ข = ${b}\n🔵 ก = ก + ข\n🔵 ก = ก × 2\n🔵 ก = ?`, `🔵 a = ${a}\n🟣 b = ${b}\n🔵 a = a + b\n🔵 a = a × 2\n🔵 a = ?`); }
    const o = shuf(r, [...new Set([ans, ans + 1, Math.max(0, ans - 1), ans + 2])].slice(0, lv ? 4 : 3));
    return { kind: 'mc', prompt: p, opts: o.map(v => ({ t: T(String(v), String(v)) })), ans: o.indexOf(ans) };
  },
  fn(seed, lv) {
    const r = rng(seed);
    const rules = [[['+1', x => x + 1], ['+2', x => x + 2], ['+3', x => x + 3]], [['×2', x => x * 2], ['−2', x => x - 2], ['+5', x => x + 5]], [['×2 +1', x => x * 2 + 1], ['×3', x => x * 3], ['×2 −1', x => x * 2 - 1]]][lv];
    const [name, f] = pick(r, rules), ins = shuf(r, [2, 3, 4, 5, 6, 7]).slice(0, 3), q = ins[2], ans = f(q);
    const o = shuf(r, [...new Set([ans, ans + 1, ans - 1, f(q + 1)])].filter(v => v >= 0).slice(0, lv ? 4 : 3));
    return { kind: 'mc', prompt: T(`✨ เครื่องเวทมนตร์ (ฟังก์ชัน)\n${ins[0]} → ✨ → ${f(ins[0])}\n${ins[1]} → ✨ → ${f(ins[1])}\n${q} → ✨ → ?`, `✨ Magic machine (function)\n${ins[0]} → ✨ → ${f(ins[0])}\n${ins[1]} → ✨ → ${f(ins[1])}\n${q} → ✨ → ?`), opts: o.map(v => ({ t: T(String(v), String(v)) })), ans: o.indexOf(ans), rule: name };
  },
  wm(seed, lv) { // printable/quiz version; the live game is in Thinking Games
    const r = rng(seed), n = [3, 4, 5][lv], seq = Array.from({ length: n }, () => pick(r, ['U', 'D', 'L', 'R']));
    return { kind: 'memory', prompt: T('จำลูกศรให้ได้ แล้วกดตามลำดับ', 'Remember the arrows, then press them in order'), seq, ans: seq };
  },
  ic(seed, lv) {
    const r = rng(seed), n = [12, 16, 20][lv], tgt = shp('triangle', 'f'), lure = [shp('triangle', 'o'), shp('square', 'f'), shp('circle', 'f')].slice(0, lv + 1);
    const items = shuf(r, [tgt, lure[0], ...Array.from({ length: n - 2 }, () => r() < .4 ? tgt : pick(r, lure))]), cnt = items.filter(s => sameShp(s, tgt)).length;
    return { kind: 'find', prompt: T('แตะเฉพาะ ▲ สามเหลี่ยมทึบ ห้ามแตะรูปอื่น!', 'Tap only the filled triangles ▲. Leave the rest!'), target: tgt, items: items.map(s => ({ shape: s })), ans: items.map((s, i) => sameShp(s, tgt) ? i : -1).filter(i => i >= 0), count: cnt };
  },
  cf(seed, lv) {
    const r = rng(seed), sh = shuf(r, SHAPES.slice(0, 4)).slice(0, 2), n = [4, 6, 6][lv];
    const items = Array.from({ length: n }, () => shp(pick(r, sh), pick(r, ['o', 'f'])));
    items[0] = shp(sh[0], 'o'); items[1] = shp(sh[1], 'f');
    const rule1 = T(`รอบ 1: ${SHAPE_N[sh[0]].th} → A · ${SHAPE_N[sh[1]].th} → B`, `Round 1: ${SHAPE_N[sh[0]].en} → A · ${SHAPE_N[sh[1]].en} → B`);
    const rule2 = T('รอบ 2 (เปลี่ยนกติกา!): ทึบ → A · โปร่ง → B', 'Round 2 (new rule!): filled → A · empty → B');
    const so = shuf(r, items);
    return { kind: 'sort2', prompt: T('แยกรูป 2 รอบ กติกาเปลี่ยนตรงกลาง', 'Sort twice. The rule changes!'), rules: [rule1, rule2], items: so.map(s => ({ shape: s })), ans: [so.map(s => s.s === sh[0] ? 'A' : 'B'), so.map(s => s.f === 'f' ? 'A' : 'B')] };
  },
  plan(seed, lv) {
    const m = genMap(seed, { ...SZ[lv], items: [1, 2, 3][lv], minLen: [4, 7, 10][lv] });
    const steps = m.sol.length - 1;
    return { kind: 'robot', map: m, plan: 1, prompt: T(`เก็บ 🍓 ให้ครบแล้วกลับบ้าน ใช้ก้าวน้อยที่สุด (ทำได้ใน ${steps} ก้าว)`, `Pick every 🍓 and go home in the fewest steps (it can be done in ${steps})`), limit: 0, best: steps, ans: m.blocks };
  },
  emo(seed, lv) {
    const r = rng(seed), E = pick(r, EMO), nOk = [1, 2, 3][lv], nNo = 2;
    const ok = shuf(r, E.ok).slice(0, nOk), all = shuf(r, [...ok, ...E.no.slice(0, nNo)]);
    return { kind: 'multi', emo: 1, prompt: T(`${E.ic} ${E.sit.th} อาจรู้สึก “${E.feel.th}” ได้ — วิธีไหนช่วยให้ใจเย็นลง? (${nOk} ข้อ)`, `${E.ic} ${E.sit.en}. You might feel "${E.feel.en}". Which ways help you calm down? (pick ${nOk})`), opts: all.map(o => ({ ic: o[0], t: T(o[1], o[2]) })), ans: all.map((o, i) => ok.includes(o) ? i : -1).filter(i => i >= 0) };
  }
};
/* kinds that suit paper (memory/find/sort2 have paper layouts too) */
const genItem = (skill, seed, lv) => ({ skill, level: lv, seed, ...GEN[skill](seed, lv) });

/* ---------- integrated challenges (B) ---------- */
const INTEGRATED = [
  { id: 'i1', ic: '🧺', th: 'เส้นทางปิกนิก', en: 'Picnic Route', sk: ['dec', 'alg', 'plan', 'seq'],
    story: T('เก็บของปิกนิก 🍓 ให้ครบ แล้วไปที่บ้านต้นไม้ แบ่งเส้นทางเป็นช่วง ๆ', 'Collect every picnic 🍓, then reach the tree house. Split the trip into parts.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], items: [2, 2, 3][lv], minLen: [5, 8, 10][lv] }), limit: () => 0 },
  { id: 'i2', ic: '🔁', th: 'วนรอบทะเลสาบ', en: 'Loop the Lake', sk: ['loop', 'pat', 'alg'],
    story: T('ทางยาวมาก! ใช้บล็อกวนซ้ำ ×2 ×3 ×4 ให้บล็อกน้อยที่สุด', 'A long path! Use repeat ×2 ×3 ×4 to use as few blocks as you can.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], trees: [1, 3, 5][lv], items: lv ? 1 : 0, minLen: [5, 8, 10][lv], corner: 1 }), limit: m => m.blocks.length + (m.blocks.length > 3 ? 0 : 1) },
  { id: 'i3', ic: '🐞', th: 'ล่าบั๊กในสวน', en: 'Garden Bug Hunt', sk: ['dbg', 'seq', 'wm'],
    story: T('พายุทำโปรแกรมเพี้ยน หาคำสั่งที่ผิดแล้วพาหุ่นยนต์เก็บ 🍓 กลับบ้าน', 'A storm mixed up the program. Find the wrong block and get the 🍓 home.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], items: 1, minLen: [4, 6, 8][lv] }), limit: () => 0, bug: 1 },
  { id: 'i4', ic: '🌉', th: 'สะพานกับผลไม้', en: 'Bridge & Berries', sk: ['evt', 'cond', 'dec', 'plan'],
    story: T('เมื่อเจอสะพานพัง 🪵 ให้ใช้ 🔧 ซ่อมก่อนข้าม แล้วเก็บ 🍓', 'When you reach a broken bridge 🪵, use 🔧 before crossing. Then pick the 🍓.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], w: SZ[lv].w + 1, trees: [1, 3, 5][lv], items: lv ? 1 : 0, river: 1 }), limit: () => 0 },
  { id: 'i5', ic: '📦', th: 'หุ่นยนต์นับผลไม้', en: 'Counting Robot', sk: ['var', 'alg', 'wm'],
    story: T('กล่อง 📦 นับผลไม้ เริ่มที่ 0 ทุกครั้งที่เก็บ 🍓 กล่อง = กล่อง + 1 พาหุ่นยนต์เก็บผลไม้แล้วตอบว่ากล่องเป็นเท่าไร', 'The 📦 box counts fruit. It starts at 0. Each 🍓 makes box = box + 1. Collect them, then say what the box shows.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], items: [2, 3, 3][lv], minLen: [5, 8, 10][lv] }), limit: () => 0, ask: 1 }
];

/* ---------- Grand Challenge: Save the Magic Forest (C) ---------- */
const GRAND = [
  { id: 'g1', ic: '🐰', th: 'พาน้องกระต่ายกลับบ้าน', en: 'Bring Bunny Home', sk: ['seq', 'alg'], goal: '🐰',
    story: T('น้องกระต่ายหลงทางในป่า! พาหุ่นยนต์ไปหาน้อง', 'Little Bunny is lost in the forest! Guide the robot to Bunny.'),
    hint: T('ลองนับช่องก่อนว่าต้องไปขวากี่ช่อง ขึ้นหรือลงกี่ช่อง', 'Count the squares first: how many right, how many up or down?'),
    map: (s, lv) => genMap(s, { ...SZ[lv], minLen: [3, 5, 7][lv] }) },
  { id: 'g2', ic: '🍓', th: 'เก็บผลไม้ให้สัตว์ป่า', en: 'Berries for the Animals', sk: ['dec', 'plan', 'var'],
    story: T('สัตว์ในป่าหิว เก็บ 🍓 ให้ครบแล้วนำกลับบ้าน 🏠', 'The animals are hungry. Collect every 🍓 and bring them home 🏠.'),
    hint: T('แบ่งเป็นงานย่อย: ไปผลไม้ลูกที่ใกล้ที่สุดก่อน แล้วค่อยไปลูกถัดไป', 'Split it up: go to the nearest berry first, then the next one.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], items: [2, 3, 3][lv], minLen: [5, 8, 11][lv] }) },
  { id: 'g3', ic: '🌉', th: 'ซ่อมสะพานข้ามลำธาร', en: 'Fix the Bridge', sk: ['evt', 'cond', 'alg'],
    story: T('สะพานพัง 🪵! เมื่อหุ่นยนต์อยู่ติดสะพาน ให้ใช้ 🔧 ซ่อมก่อนข้าม', 'The bridge is broken 🪵! When the robot stands next to it, use 🔧 before crossing.'),
    hint: T('ไปยืนข้างสะพานก่อน แล้วใส่บล็อก 🔧 จากนั้นค่อยเดินข้าม', 'Walk next to the bridge, add a 🔧 block, then cross.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], w: SZ[lv].w + 1, trees: [1, 3, 5][lv], items: lv === 2 ? 1 : 0, river: 1 }) },
  { id: 'g4', ic: '🌀', th: 'เขาวงกตใบไม้', en: 'The Leafy Maze', sk: ['loop', 'pat', 'alg'],
    story: T('เขาวงกตยาวมาก แต่แบตเตอรี่หุ่นยนต์จำคำสั่งได้น้อย ใช้การวนซ้ำ ×2 ×3 ×4', 'The maze is long but the robot can only remember a few blocks. Use repeat ×2 ×3 ×4.'),
    hint: T('มองหาช่วงที่เดินทางเดิมติดกัน แล้วรวมเป็นบล็อกเดียวพร้อม ×', 'Look for runs of the same arrow and turn them into one block with ×.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], w: SZ[lv].w + 1, trees: [2, 4, 7][lv], minLen: [6, 9, 11][lv], corner: 1 }), limit: m => m.blocks.length },
  { id: 'g5', ic: '🐞', th: 'บั๊กหลังพายุ', en: 'The Storm Bug', sk: ['dbg', 'seq', 'ic'],
    story: T('พายุทำให้โปรแกรมของหุ่นยนต์ผิดไป 1 จุด กด ▶ ดูว่าหุ่นยนต์ไปผิดตรงไหน แล้วแก้', 'The storm changed 1 block in the robot program. Press ▶, watch where it goes wrong, then fix it.'),
    hint: T('ดูว่าหุ่นยนต์หยุดหรือชนที่บล็อกไหน บั๊กมักอยู่ตรงนั้นหรือก่อนหน้านั้น', 'Watch which block the robot stops on. The bug is there or just before it.'),
    map: (s, lv) => genMap(s, { ...SZ[lv], items: lv ? 1 : 0, minLen: [4, 7, 9][lv] }), bug: 1 },
  { id: 'g6', ic: '🌟', th: 'บันไดเวทมนตร์สู่ต้นไม้วิเศษ', en: 'Magic Stairs to the Wonder Tree', sk: ['fn', 'loop', 'abs', 'pat', 'cf'],
    story: T('ปลุกต้นไม้วิเศษด้วย “ท่าเวทมนตร์” ⭐ สร้างฟังก์ชัน ⭐ แล้วเรียกใช้ซ้ำ ใช้บล็อกหลักไม่เกิน 2 บล็อก', 'Wake the Wonder Tree with a magic move ⭐. Build the ⭐ function, then repeat it. Use 2 main blocks or fewer.'),
    hint: T('บันไดแต่ละขั้นหน้าตาเหมือนกัน ใส่ท่าของขั้นเดียวไว้ใน ⭐ แล้วใช้ ⭐ ×จำนวนขั้น', 'Every stair looks the same. Put one stair into ⭐, then use ⭐ × the number of stairs.'),
    map: (s, lv) => genStairs(s, lv), limit: () => 2, fn: 1 }
];

window.TSKLabData = { AXES, GROUPS, SKILLS, SK, LEVELS, SHAPES, SHAPE_N, FILL_N, ROUTINES, BIGJOBS, EMO, ARROW, ARROW_TXT, DIRS,
  rng, ri, pick, shuf, T, shp, sameShp, genMap, genStairs, solve, run, addBug, movesToBlocks, GEN, genItem, INTEGRATED, GRAND, SZ, VERSION: '1.0.0' };
})();
