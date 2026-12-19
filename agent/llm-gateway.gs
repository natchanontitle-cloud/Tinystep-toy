/* INNR16 AI Agent · LLM gateway (วางเพิ่มใน Apps Script ของร้าน)
 * หน้า Agent ส่ง {action:'llm', provider, prompt, key} มาที่ web app นี้ แล้วสคริปต์เรียก LLM ให้
 * คีย์ API อยู่ใน Script Properties เท่านั้น ไม่อยู่ในหน้าเว็บ
 *
 * 1) ใน doPost(e) ของเดิม เพิ่มบรรทัดนี้ไว้บนสุด:
 *      var b = JSON.parse(e.postData.contents || '{}');
 *      if (b.action === 'llm') return ContentService.createTextOutput(JSON.stringify(llm_(b))).setMimeType(ContentService.MimeType.JSON);
 * 2) Script Properties (ใส่เฉพาะเจ้าที่ใช้):
 *      AGENT_KEY          รหัสทีมงาน (คนละตัวกับ ADMIN_KEY)
 *      LLM_DAILY_LIMIT    จำนวนครั้งต่อวัน (ค่าเริ่ม 200)
 *      ANTHROPIC_KEY, ANTHROPIC_MODEL     (เช่น claude-sonnet-5-5)
 *      GEMINI_KEY, GEMINI_TEXT_MODEL      (เช่น gemini-flash-latest)
 *      OPENAI_KEY, OPENAI_TEXT_MODEL
 *      XAI_KEY, XAI_MODEL                 (Grok)
 *      COMPAT_URL, COMPAT_KEY, COMPAT_MODEL   LLM อื่นที่รับรูปแบบ OpenAI เช่น OpenRouter, Groq, Together, Ollama ที่เปิดออกเน็ต
 *    ชื่อรุ่นเปลี่ยนบ่อย ตรวจจากหน้า docs ของแต่ละเจ้าก่อนใส่
 * 3) Deploy > Manage deployments > New version แล้วนำลิงก์ /exec ไปใส่ใน "ตั้งค่า AI" ของหน้า Agent
 *
 * เครื่องมือ AI ของแอดมิน (แอป Worksheet: ผู้ช่วย AI ออกแบบ Worksheet, เขียนรายงาน, สร้างรูปการ์ตูน)
 *    ใช้ action 'llm' ตัวเดิม ไม่ต้องแก้ doPost เพิ่ม แค่วางไฟล์นี้ทับของเดิมแล้ว Deploy เวอร์ชันใหม่
 *      provider 'auto'  = ใช้เจ้าตาม CHAT_PROVIDER (เช่น gemini)
 *      kind 'image'     = สร้างรูป 1 รูปต่อครั้ง ส่งกลับเป็น base64 (หน้าเว็บย่อรูปแล้วเก็บเอง)
 *      kind 'ping'      = เช็กว่าต่อได้และคีย์ถูก ไม่เสียโควตา
 *    Script Properties เพิ่ม (ไม่บังคับ):
 *      GEMINI_IMAGE_MODEL   ค่าเริ่ม gemini-3.1-flash-image (Nano Banana 2) ตรวจชื่อรุ่นที่ ai.google.dev ก่อนเปลี่ยน
 *      OPENAI_IMAGE_MODEL   ถ้าจะใช้ OpenAI สร้างรูป
 *      IMG_DAILY_LIMIT      รูปต่อวัน (ค่าเริ่ม 40)
 *      DRIVE_FOLDER_ID      ถ้าใส่ จะเก็บไฟล์รูปเต็มไว้ในโฟลเดอร์ Drive นี้ด้วย
 *
 * แชท "ครูลูกปัท AI" บนเว็บจริง (ai.js ในร้าน, แบบประเมิน, INNR16) ใช้ action 'chat' (ไม่มีรหัสในหน้าเว็บ)
 *    เพิ่มใน doPost ใต้บรรทัด llm:
 *      if (b.action === 'chat') return ContentService.createTextOutput(JSON.stringify(chat_(b))).setMimeType(ContentService.MimeType.JSON);
 *    Script Properties เพิ่ม:
 *      AI_PUBLIC          on   (ปิดแชท AI = ลบหรือใส่ off แล้วหน้าเว็บจะใช้โหมดกฎเอง)
 *      CHAT_PROVIDER      anthropic | gemini | openai | grok | compat
 *      CHAT_DAILY_LIMIT   จำนวนข้อความต่อวันทั้งร้าน (ค่าเริ่ม 300)
 *      (ต้องมี AGENT_KEY และคีย์ของเจ้าที่เลือกด้วย)
 *    เลือกเจ้า AI + รุ่นได้จากหลังบ้านเว็บหลัก (ตั้งค่าร้าน > AI ของ Tiny Smart) หน้าเว็บส่ง provider/model มาด้วย
 *      สคริปต์ใช้ได้เฉพาะเจ้าที่มีคีย์ใน Script Properties ถ้าเจ้าที่เลือกล่มหรือคนใช้เยอะ จะลองซ้ำ 1 ครั้ง แล้วลองเจ้าอื่นที่มีคีย์
 *      (ปิดการสลับเจ้า: CHAT_FALLBACK = off) คำตอบบอกด้วยว่าเจ้าไหน/รุ่นไหนตอบ
 *      GEMINI_FALLBACK_MODEL  (ไม่บังคับ) รุ่น Gemini สำรองเมื่อรุ่นหลักคนใช้เยอะ เช่นรุ่น Flash-Lite
 *      ปุ่ม "ทดสอบ" ในหลังบ้านส่ง {action:'chat', info:true} ดูว่ามีคีย์เจ้าไหนบ้าง (ไม่ส่งคีย์ออกมา ไม่เสียโควตา)
 *    ผลรวมทุกแบบทดสอบ (Tinysteptest #combo) ใช้ action 'chat' เดิม แค่ส่ง task:'combo' มาด้วย ไม่ต้องแก้ doPost แค่วางไฟล์นี้ทับแล้ว Deploy เวอร์ชันใหม่
 *    สคริปต์เป็นคนเขียนคำสั่ง (prompt) เอง หน้าเว็บส่งแค่บทสนทนา + รายการสินค้าที่โค้ดคัดมาแล้ว LLM เลือกได้เฉพาะในรายการนั้น
 *
 * คิวคำขอ Worksheet เฉพาะเด็ก (ผู้ปกครองขอได้อย่างเดียว แอดมินเป็นคนอนุมัติและสร้าง)
 *    เพิ่มใน doPost:
 *      if (b.action === 'wsreq')    return out_(wsreq_(b));      // ผู้ปกครองส่งคำขอ (ไม่ต้องมีรหัส)
 *      if (b.action === 'wsreqs')   return out_(wsreqs_(b));     // แอดมินดูคิว (ต้องมี ADMIN_KEY)
 *      if (b.action === 'setwsreq') return out_(setwsreq_(b));   // แอดมินอนุมัติ/ปฏิเสธ (ต้องมี ADMIN_KEY)
 *    แท็บ ws_requests ถูกสร้างให้อัตโนมัติ: เวลา | รหัส | หน้า | ข้อความ | สถานะ | ชุดที่ทำให้ | หมายเหตุแอดมิน
 *    Script Properties: WSREQ_DAILY_LIMIT (ค่าเริ่ม 100)
 */
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function llm_(b) {
  var P = PropertiesService.getScriptProperties();
  var g = function (k) { return P.getProperty(k) || ''; };
  if (!g('AGENT_KEY') || b.key !== g('AGENT_KEY')) return { error: 'forbidden' };
  if (!b.provider || b.provider === 'auto') b.provider = g('CHAT_PROVIDER') || (g('GEMINI_KEY') ? 'gemini' : 'anthropic');
  if (b.kind === 'ping') return { ok: true, provider: b.provider };
  if (b.kind === 'image') return image_(b, g);
  var day = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd'), cache = CacheService.getScriptCache();
  var n = Number(cache.get('llm' + day) || 0);
  if (n >= Number(g('LLM_DAILY_LIMIT') || 200)) return { error: 'daily_limit' };
  cache.put('llm' + day, String(n + 1), 21600);
  var prompt = String(b.prompt || '').slice(0, 60000);
  /* รูปตัวอย่าง 1 รูป (เช่น Worksheet ตัวอย่างที่แอดมินแนบให้ AI สร้างเกมใหม่): b.img = {mime, b64} ไม่เกินราว 1.5 MB */
  var img = b.img && /^image\/(png|jpeg|webp)$/.test(String(b.img.mime || '')) && typeof b.img.b64 === 'string' && b.img.b64.length < 2000000 ? b.img : null;
  /* รุ่นที่ส่งมา (จาก chat_) ใช้แทนค่าใน Script Properties ได้ ถ้าชื่อดูเป็นชื่อรุ่นจริง */
  var mo = /^[\w.\-:\/]{2,80}$/.test(String(b.model || '')) ? String(b.model) : '';
  var used = '';
  function post(url, headers, payload) {
    var r = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', headers: headers, payload: JSON.stringify(payload), muteHttpExceptions: true });
    var j = JSON.parse(r.getContentText() || '{}');
    if (r.getResponseCode() >= 300) throw new Error((j.error && (j.error.message || j.error)) || ('HTTP ' + r.getResponseCode()));
    return j;
  }
  function chat(url, key, model) {
    var j = post(url, { Authorization: 'Bearer ' + key }, { model: model, messages: [{ role: 'user', content: img ? [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: 'data:' + img.mime + ';base64,' + img.b64 } }] : prompt }] });
    return j.choices[0].message.content;
  }
  try {
    switch (b.provider) {
      case 'anthropic':
        var a = post('https://api.anthropic.com/v1/messages', { 'x-api-key': g('ANTHROPIC_KEY'), 'anthropic-version': '2023-06-01' },
          { model: used = mo || g('ANTHROPIC_MODEL') || 'claude-sonnet-5-5', max_tokens: 8000, messages: [{ role: 'user', content: img ? [{ type: 'image', source: { type: 'base64', media_type: img.mime, data: img.b64 } }, { type: 'text', text: prompt }] : prompt }] });
        return { text: a.content.map(function (x) { return x.text || ''; }).join(''), model: used };
      case 'gemini':
        var m = mo || g('GEMINI_TEXT_MODEL') || 'gemini-flash-latest', ge;
        var gem = function (model) { return post('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { 'x-goog-api-key': g('GEMINI_KEY') },
          { contents: [{ parts: img ? [{ inline_data: { mime_type: img.mime, data: img.b64 } }, { text: prompt }] : [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }); };
        try { ge = gem(m); } catch (e1) {
          /* "high demand" / overloaded: wait a moment, then the fallback model (or the same one) once more */
          if (!/demand|overload|unavailable|503|429|try again/i.test(String(e1.message || e1))) throw e1;
          Utilities.sleep(1200); m = g('GEMINI_FALLBACK_MODEL') || m; ge = gem(m);
        }
        return { text: ge.candidates[0].content.parts.map(function (x) { return x.text || ''; }).join(''), model: m };
      case 'openai': used = mo || g('OPENAI_TEXT_MODEL'); return { text: chat('https://api.openai.com/v1/chat/completions', g('OPENAI_KEY'), used), model: used };
      case 'grok':   used = mo || g('XAI_MODEL'); return { text: chat('https://api.x.ai/v1/chat/completions', g('XAI_KEY'), used), model: used };
      case 'compat': used = mo || g('COMPAT_MODEL'); return { text: chat(g('COMPAT_URL'), g('COMPAT_KEY'), used), model: used };
    }
    return { error: 'unknown_provider' };
  } catch (err) {
    return { error: String(err.message || err).slice(0, 200) };
  }
}

/* แชทสาธารณะ: หน้าเว็บส่ง {action:'chat', site, lang, need, known, msgs:[{r,t}], cands:[{sku,name,type,age,skills}]} */
function chat_(b) {
  var P = PropertiesService.getScriptProperties();
  var g = function (k) { return P.getProperty(k) || ''; };
  if (g('AI_PUBLIC') !== 'on') return { error: 'off' };
  /* เจ้าที่มีคีย์ + รุ่นตั้งต้นของแต่ละเจ้า (ไม่ส่งคีย์ออกไป) */
  var PROV = { gemini: ['GEMINI_KEY', 'GEMINI_TEXT_MODEL', 'gemini-flash-latest'], anthropic: ['ANTHROPIC_KEY', 'ANTHROPIC_MODEL', 'claude-sonnet-5-5'],
    openai: ['OPENAI_KEY', 'OPENAI_TEXT_MODEL', ''], grok: ['XAI_KEY', 'XAI_MODEL', ''], compat: ['COMPAT_KEY', 'COMPAT_MODEL', ''] };
  var ready = Object.keys(PROV).filter(function (k) { return g(PROV[k][0]) && (k !== 'compat' || g('COMPAT_URL')); });
  var dflt = g('CHAT_PROVIDER') || (ready[0] || 'anthropic');
  if (b.info) return { ok: true, chosen: dflt, providers: ready.map(function (k) { return { id: k, model: g(PROV[k][1]) || PROV[k][2] }; }) };
  var day = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd'), cache = CacheService.getScriptCache();
  var n = Number(cache.get('chat' + day) || 0);
  if (n >= Number(g('CHAT_DAILY_LIMIT') || 300)) return { error: 'daily_limit' };
  cache.put('chat' + day, String(n + 1), 21600);
  if (b.task === 'combo') return combo_(b, ready, dflt, g);
  var th = b.lang !== 'en';
  var cands = (b.cands || []).slice(0, 8).map(function (c) {
    return { sku: String(c.sku).slice(0, 30), name: String(c.name).slice(0, 80), type: String(c.type).slice(0, 12), age: String(c.age).slice(0, 10), skills: (c.skills || []).slice(0, 3) };
  });
  var msgs = (b.msgs || []).slice(-8).map(function (m) { return (m.r === 'u' ? 'ผู้ปกครอง: ' : 'ครู: ') + String(m.t).slice(0, 400); }).join('\n');
  var where = { shop: 'หน้าร้าน', test: 'หน้าผลแบบประเมินพัฒนาการ', innr: 'หน้าผล INNR16 (นิสัยการเล่น)' }[b.site] || 'เว็บไซต์';
  var need = b.need === 'age' ? 'ยังไม่รู้อายุ: ตอบรับสั้นๆ แล้วถามอายุลูกเพียงข้อเดียว ห้ามแนะนำสินค้า skus ว่าง'
    : b.need === 'goal' ? 'ยังไม่รู้ว่าอยากให้ลูกพัฒนาเรื่องไหน: ถามเรื่องนี้เพียงข้อเดียว ห้ามแนะนำสินค้า skus ว่าง'
    : 'ข้อมูลพอแล้ว: เลือกไม่เกิน 3 ชิ้นจากรายการสินค้าด้านล่างเท่านั้น บอกเหตุผลสั้นๆ ว่าช่วยด้านไหน';
  var prompt = 'คุณคือ "Tiny Smart" ผู้ช่วยของร้าน Tiny Step Kids by ครูลูกปัท อยู่ใน' + where +
    (th ? ' ตอบเป็นภาษาไทยสุภาพ อบอุ่น ลงท้ายด้วย ค่ะ' : ' Reply in friendly English.') +
    ' ไม่เกิน 3 ประโยค ห้ามวินิจฉัยโรค ถ้าน่ากังวลแนะนำให้ทำแบบประเมินหรือปรึกษากุมารแพทย์ ห้ามขอชื่อจริงหรือข้อมูลส่วนตัว เพศใช้เลือกคำเรียกเท่านั้น' +
    '\nทักษะ: FM กล้ามเนื้อมือ, EF สมาธิ, LG ตรรกะและคณิต, LN ภาษา, CR ความคิดสร้างสรรค์, SE อารมณ์และสังคม' +
    '\nสิ่งที่ระบบรู้แล้ว: ' + JSON.stringify(b.known || {}).slice(0, 600) +
    '\nคอร์สเรียนกับครู (ราคาจริง ห้ามแต่งเพิ่ม ห้ามลดราคา ถ้าถามให้บอกตามนี้และชวนจองทางแชท): ' + JSON.stringify((b.courses || []).slice(0, 5)).slice(0, 500) +
    '\nงานตอนนี้: ' + need +
    '\nสินค้าที่เลือกได้: ' + JSON.stringify(cands) +
    '\nบทสนทนา:\n' + msgs +
    '\nตอบเป็น JSON อย่างเดียว: {"reply":"ข้อความ","skus":["SKU"]}';
  /* เจ้าที่หลังบ้านเลือก (ต้องมีคีย์) ไม่งั้นใช้ CHAT_PROVIDER; ถ้าล่ม ลองเจ้าอื่นที่มีคีย์ */
  var want = ready.indexOf(b.provider) >= 0 ? b.provider : dflt, model = want === b.provider ? String(b.model || '') : '';
  var order = [want].concat(g('CHAT_FALLBACK') === 'off' ? [] : ready.filter(function (k) { return k !== want; })), r = null, tried = [];
  for (var i = 0; i < order.length && i < 3; i++) {
    r = llm_({ provider: order[i], model: i ? '' : model, prompt: prompt, key: g('AGENT_KEY') });
    tried.push(order[i] + ': ' + (r.error || 'ok'));
    if (!r.error) { r.provider = order[i]; break; }
  }
  if (r.error) return { error: r.error, tried: tried };
  var t = String(r.text || ''), j = null;
  try { j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { return { error: 'bad_json' }; }
  var ok = {}; cands.forEach(function (c) { ok[c.sku] = 1; });
  return { reply: String(j.reply || '').slice(0, 700), skus: (j.skus || []).map(String).filter(function (s) { return ok[s]; }).slice(0, 3), provider: r.provider, model: r.model || '', fallback: r.provider !== want };
}

/* ผลรวมทุกแบบทดสอบ (Tinysteptest #combo): หน้าเว็บส่ง {action:'chat', task:'combo', lang, data:{ageMonths, gender, skills, temperament, parentType}}
   ไม่มีชื่อเด็กและไม่มีผลคัดกรอง ตัวเลขทุกตัวถูกตัดให้อยู่ 0-100 ก่อนเข้าคำสั่ง ใช้โควตาเดียวกับแชท (CHAT_DAILY_LIMIT) */
function combo_(b, ready, dflt, g) {
  var d = b.data || {}, AX = ['FM', 'EF', 'LG', 'LN', 'CR', 'SE'], DK = ['act', 'ada', 'emo', 'sen', 'soc', 'per'];
  var num = function (v) { v = Number(v); return isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : null; };
  var sk = {}; AX.forEach(function (k) { var v = num((d.skills || {})[k]); if (v !== null && (d.skills || {})[k] !== null) sk[k] = v; });
  var tp = null; if (d.temperament) { tp = {}; DK.forEach(function (k) { var v = num(d.temperament[k]); if (v !== null && d.temperament[k] !== null && d.temperament[k] !== undefined) tp[k] = v; }); }
  var pt = /^[EI][NS][TF][JP]$/.test(String(d.parentType || '')) ? String(d.parentType) : null;
  var age = (d.ageMonths == null || !isFinite(Number(d.ageMonths))) ? null : Math.max(0, Math.min(240, Math.round(Number(d.ageMonths))));
  var g2 = d.gender === 'b' ? 'ชาย' : d.gender === 'g' ? 'หญิง' : 'ไม่ระบุ';
  if (!Object.keys(sk).length) return { error: 'no_skills' };
  var th = b.lang !== 'en';
  var prompt = 'คุณคือ "Tiny Smart" นักจิตวิทยาเด็กผู้ช่วยครูของ Tiny Step Kids by ครูลูกปัท รวมผลแบบทดสอบหลายชุดของเด็กคนเดียวให้เป็นภาพเดียว' +
    (th ? ' เขียนภาษาไทยพูดง่าย อบอุ่น เรียกเด็กว่า "น้อง" เรียกผู้อ่านว่า "คุณ"' : ' Write in simple, warm English for parents.') +
    ' ห้ามวินิจฉัยโรค ห้ามตีตรา ห้ามพูดถึงแบบคัดกรองโรค ห้ามแต่งข้อมูลที่ไม่มี เด็กไม่มีไทป์ INNR16 (ไทป์ใช้กับพ่อแม่เท่านั้น) ห้ามตั้งชื่อสัตว์หรือตัวละครให้เด็ก' +
    '\nทักษะ 0-100 ยิ่งมากยิ่งดี: FM ร่างกายและการใช้มือ, EF ควบคุมตัวเองและสมาธิ, LG คิดและแก้ปัญหา, LN ภาษา, CR การเล่นและจินตนาการ, SE อารมณ์และสังคม' +
    '\nนิสัยพื้นฐานของเด็ก 0-100: act พลังงาน (มาก=เคลื่อนไหวมาก), ada การปรับตัว (มาก=ปรับตัวเร็ว), emo การแสดงอารมณ์ (มาก=แรง), sen ความไวต่อสิ่งรอบตัว (มาก=ไว), soc การเข้าหาคน (มาก=เข้าหาเลย), per ความจดจ่อ (มาก=นาน)' +
    '\nข้อมูล: ' + JSON.stringify({ ageMonths: age, gender: g2, skills: sk, temperament: tp, parentInnr16Type: pt }) +
    '\nงาน: 1) headline 1 ประโยค 2) summary 3-4 ประโยค เชื่อมทักษะกับนิสัย' + (pt ? 'และสไตล์พ่อแม่' : '') +
    ' 3) links 3-5 ข้อ แต่ละข้อ from = ผล 2-3 อย่างที่เอามารวมกัน (เช่น "ควรเสริม: ภาษา (40)", "นิสัย: ขอดูก่อน", "พ่อแม่: ' + (pt || 'ESTJ') + '") then = สิ่งที่พ่อแม่ทำได้จริงที่บ้าน 1-2 ประโยค' +
    ' 4) conflicts = ผลที่ไม่สอดคล้องกันระหว่างทักษะกับนิสัย พร้อมสิ่งที่ครูควรเช็ก (ถ้าไม่มีให้ [])' +
    ' 5) retest = แบบทดสอบที่ควรทำซ้ำในอีก 3 เดือน 2-3 ข้อ พร้อมเหตุผลสั้นๆ (ใช้ชื่อ "แบบประเมินพัฒนาการ" หรือ "INNR16 โหมดลูกของฉัน" เท่านั้น)' +
    ' 6) reasoning 3-5 ขั้นว่าคิดอย่างไร' +
    '\nตอบเป็น JSON อย่างเดียว: {"headline":"","summary":"","links":[{"from":["",""],"then":""}],"conflicts":[""],"retest":[{"test":"","why":""}],"reasoning":[""]}';
  var want = ready.indexOf(b.provider) >= 0 ? b.provider : dflt;
  var order = [want].concat(g('CHAT_FALLBACK') === 'off' ? [] : ready.filter(function (k) { return k !== want; })), r = null, tried = [];
  for (var i = 0; i < order.length && i < 3; i++) {
    r = llm_({ provider: order[i], model: '', prompt: prompt, key: g('AGENT_KEY') });
    tried.push(order[i] + ': ' + (r.error || 'ok'));
    if (!r.error) { r.provider = order[i]; break; }
  }
  if (r.error) return { error: r.error, tried: tried };
  var t = String(r.text || ''), j = null;
  try { j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { return { error: 'bad_json' }; }
  var A = function (v) { return Array.isArray(v) ? v : []; }, S = function (v, n) { return String(v == null ? '' : v).slice(0, n); };
  return { ok: true, headline: S(j.headline, 200), summary: S(j.summary, 700),
    links: A(j.links).slice(0, 5).map(function (l) { return { from: A(l && l.from).slice(0, 3).map(function (x) { return S(x, 80); }), then: S(l && l.then, 300) }; }),
    conflicts: A(j.conflicts).slice(0, 5).map(function (x) { return S(x, 240); }),
    retest: A(j.retest).slice(0, 4).map(function (x) { return { test: S(x && x.test, 80), why: S(x && x.why, 160) }; }),
    reasoning: A(j.reasoning).slice(0, 6).map(function (x) { return S(x, 200); }),
    provider: r.provider, model: r.model || '' };
}

/* ---------- คิวคำขอ Worksheet ---------- */
function wsTab_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('ws_requests');
  if (!sh) { sh = ss.insertSheet('ws_requests'); sh.appendRow(['at', 'code', 'site', 'note', 'status', 'set', 'admin_note']); }
  return sh;
}
function wsreq_(b) {
  var P = PropertiesService.getScriptProperties();
  var code = String(b.code || '');
  if (!/^TSKW1\.\d{1,2}(\.5)?\.[A-Z-]{2,20}\.[a-z]{2,12}\.[A-Z0-9]{4,6}$/.test(code)) return { ok: false, error: 'bad_code' };
  var day = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd'), cache = CacheService.getScriptCache();
  var n = Number(cache.get('wsreq' + day) || 0);
  if (n >= Number(P.getProperty('WSREQ_DAILY_LIMIT') || 100)) return { ok: false, error: 'daily_limit' };
  cache.put('wsreq' + day, String(n + 1), 21600);
  /* ข้อความผู้ปกครองตัดเหลือ 400 ตัว ตัดเบอร์โทรและอีเมลทิ้งก่อนเก็บ */
  var note = String(b.note || '').slice(0, 400).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/0\d{1,2}[- ]?\d{3}[- ]?\d{4}/g, '[phone]');
  wsTab_().appendRow([new Date(), code, String(b.site || '').slice(0, 10), note, 'pending', '', '']);
  return { ok: true };
}
function wsreqs_(b) {
  var P = PropertiesService.getScriptProperties();
  if (!P.getProperty('ADMIN_KEY') || b.adminKey !== P.getProperty('ADMIN_KEY')) return { ok: false, error: 'admin' };
  var v = wsTab_().getDataRange().getValues(), rows = [];
  for (var i = v.length - 1; i >= 1 && rows.length < 50; i--) {
    if (b.all || v[i][4] === 'pending') rows.push({ at: v[i][0], code: v[i][1], site: v[i][2], note: v[i][3], status: v[i][4], set: v[i][5] });
  }
  return { ok: true, rows: rows };
}
function setwsreq_(b) {
  var P = PropertiesService.getScriptProperties();
  if (!P.getProperty('ADMIN_KEY') || b.adminKey !== P.getProperty('ADMIN_KEY')) return { ok: false, error: 'admin' };
  if (['approved', 'rejected', 'done'].indexOf(b.status) < 0) return { ok: false, error: 'bad_status' };
  var sh = wsTab_(), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (v[i][1] === b.code) {
    sh.getRange(i + 1, 5, 1, 3).setValues([[b.status, String(b.set || '').slice(0, 40), String(b.note || '').slice(0, 200)]]);
    return { ok: true };
  }
  return { ok: false, error: 'not_found' };
}

/* ---------- รูปการ์ตูนสำหรับ Worksheet (แอดมินเท่านั้น ผ่าน AGENT_KEY ที่ llm_ ตรวจแล้ว) ---------- */
function image_(b, g) {
  var day = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd'), P = PropertiesService.getScriptProperties();
  var used = Number(P.getProperty('IMG' + day) || 0), lim = Number(g('IMG_DAILY_LIMIT') || 40);
  if (used >= lim) return { error: 'daily_limit', used: used, lim: lim };
  var prompt = String(b.prompt || '').slice(0, 4000), prov = b.provider === 'openai' ? 'openai' : 'gemini', model = '', data = '', mime = 'image/png';
  try {
    if (prov === 'openai') {
      model = g('OPENAI_IMAGE_MODEL');
      if (!model) return { error: 'ใส่ OPENAI_IMAGE_MODEL ใน Script Properties ก่อน' };
      var r = UrlFetchApp.fetch('https://api.openai.com/v1/images/generations', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { Authorization: 'Bearer ' + g('OPENAI_KEY') }, payload: JSON.stringify({ model: model, prompt: prompt, n: 1, size: '1024x1024' }) });
      var j = JSON.parse(r.getContentText() || '{}');
      if (j.error) return { error: String(j.error.message || j.error).slice(0, 200) };
      data = j.data && j.data[0] && j.data[0].b64_json;
    } else {
      if (!g('GEMINI_KEY')) return { error: 'ยังไม่มี GEMINI_KEY ใน Script Properties' };
      model = g('GEMINI_IMAGE_MODEL') || 'gemini-3.1-flash-image';
      var rg = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { 'x-goog-api-key': g('GEMINI_KEY') },
        payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } }) });
      var jg = JSON.parse(rg.getContentText() || '{}');
      if (jg.error) return { error: String(jg.error.message || jg.error).slice(0, 200) + ' (model ' + model + ')' };
      var parts = (((jg.candidates || [])[0] || {}).content || {}).parts || [];
      for (var i = parts.length - 1; i >= 0; i--) {   /* the last image part is the final picture; skip thinking drafts */
        var d = parts[i].inlineData || parts[i].inline_data;
        if (d && d.data && !parts[i].thought) { data = d.data; mime = d.mimeType || d.mime_type || mime; break; }
      }
      if (!data) return { error: 'AI ไม่ส่งรูปกลับ ลองเปลี่ยนคำอธิบายรูป' + (jg.promptFeedback && jg.promptFeedback.blockReason ? ' (' + jg.promptFeedback.blockReason + ')' : '') };
    }
  } catch (err) { return { error: String(err.message || err).slice(0, 200) }; }
  if (!data) return { error: 'no_image' };
  P.setProperty('IMG' + day, String(used + 1));
  var fid = '';
  if (g('DRIVE_FOLDER_ID')) try {
    var f = DriveApp.getFolderById(g('DRIVE_FOLDER_ID')).createFile(Utilities.newBlob(Utilities.base64Decode(data), mime, (String(b.name || 'img').replace(/[^\w\u0E00-\u0E7F-]+/g, '-').slice(0, 30)) + '-' + Date.now() + '.png'));
    f.setDescription(prompt.slice(0, 500)); fid = f.getId();
  } catch (e) {}
  return { ok: true, images: [{ b64: data, mime: mime, id: fid }], used: used + 1, lim: lim, model: model };
}
