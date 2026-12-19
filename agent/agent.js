/* Tiny Step Kids · admin AI agent for the Worksheet studio (agent/agent.js)
 * The admin describes a child (age, what they struggle with, what they love). The agent asks until the scope is
 * clear, then either recommends shop products or plans a new Worksheet set: games, level, picture theme, pages.
 * "Make a preview" only fills the studio and shows the pages; nothing is sold or sent until the admin
 * reviews the preview and presses the studio's own Make sets / Print buttons (human in the loop).
 *
 * Loop: read (rules parse the text) -> ask (code decides what is missing) -> tools (rank studio games by skill and
 * age; TSK_RECS.pick for products) -> LLM (optional: writes the reply and chooses only from the candidates) ->
 * check (ids must exist) -> admin reviews the preview.
 * LLM: the shop Apps Script action 'llm' (same gateway as the INNR16 agent). The admin types AGENT_KEY once per
 * session; it is kept in sessionStorage only. Without it the agent runs on rules.
 * Superhero themes use the original "hero" picture pack only (no characters from films or comics). */
(function(){
'use strict';
var H=function(){return window.TSKHost};
var HUB='https://natchanontitle-cloud.github.io/Tinystepkids-krulukpad/';
var SK=['FM','EF','LG','LN','CR','SE'];
var SKN={FM:'กล้ามเนื้อมือ',EF:'สมาธิและการวางแผน',LG:'ตรรกะและคณิต',LN:'ภาษา',CR:'ความคิดสร้างสรรค์',SE:'อารมณ์และสังคม'};
var SKWORD=[[/ซน|นั่งไม่ติด|นั่งไม่นาน|สมาธิ|วอกแวก|เหม่อ|วางแผน|ลืม|ใจร้อน/,'EF'],[/อาย|เพื่อน|อารมณ์|โมโห|โวยวาย|ดื้อ|แบ่งปัน|รอคิว|เข้าสังคม/,'SE'],
 [/พูด|ภาษา|อ่าน|นิทาน|คำศัพท์|อังกฤษ|สะกด/,'LN'],[/คณิต|เลข|นับ|ตรรกะ|โค้ด|coding|บวก|ลบ|เงิน|นาฬิกา|เวลา|เศษส่วน/i,'LG'],
 [/วาด|ศิลปะ|สร้างสรรค์|ประดิษฐ์|ระบายสี/,'CR'],[/กล้ามเนื้อ|จับดินสอ|ตัด|ร้อย|ลากเส้น|เขียนไม่สวย/,'FM']];
/* what the child loves -> picture theme (studio TH keys) */
var LIKES=[[/ฮีโร่|ซูเปอร์|ซุปเปอร์|superhero|hero|spider|สไปเดอร์|marvel|มาร์เวล|batman|แบทแมน|superman|ซูเปอร์แมน|iron ?man|ไอรอนแมน|avengers|ultraman|อุลตร้าแมน|dc\b/i,'hero'],
 [/ไดโน|dino|ทีเร็กซ์|t-?rex/i,'dino'],[/อวกาศ|จรวด|ดาว|นักบินอวกาศ|space|rocket|planet/i,'space'],
 [/สัตว์|หมา|แมว|ช้าง|animal|dog|cat/i,'animals'],[/รถ|เครื่องบิน|เรือ|ยานพาหนะ|car|truck|train|vehicle/i,'vehicle'],
 [/ผลไม้|ผัก|fruit/i,'fruit'],[/ขนม|ไอศกรีม|เค้ก|snack|sweet/i,'snack'],[/คริสต์มาส|christmas/i,'xmas'],[/ตรุษจีน/,'cny'],[/สงกรานต์/,'songkran'],[/ลอยกระทง/,'loy'],[/ฮาโลวีน|halloween/i,'halloween']];
var BRAND=/spider|สไปเดอร์|marvel|มาร์เวล|batman|แบทแมน|superman|ซูเปอร์แมน|iron ?man|ไอรอนแมน|avengers|ultraman|อุลตร้าแมน|elsa|เอลซ่า|frozen|pokemon|โปเกม่อน|doraemon|โดราเอมอน/i;

var S;function reset(){S={age:null,skills:[],all:false,theme:'',brand:false,out:'',pages:2,level:null,shown:null,req:''}}reset();
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

function read(q){
  if(/เริ่มใหม่|เด็กคนใหม่/.test(q)){reset();return 'reset'}
  var m;
  if(m=/(\d{1,2})\s*(ขวบ|ปี|y)/i.exec(q))S.age=+m[1];else if(/^\s*(\d{1,2})\s*$/.test(q))S.age=+q.trim();
  var said=[];SKWORD.forEach(function(w){if(w[0].test(q))said.push(w[1])});said.forEach(function(k){if(S.skills.indexOf(k)<0)S.skills.push(k)});
  if(/รอบด้าน/.test(q))S.all=true;
  LIKES.forEach(function(w){if(w[0].test(q))S.theme=w[1]});
  if(BRAND.test(q))S.brand=true;
  if(m=/ธีม\s*[:：]?\s*(\S+)/.exec(q)){var th=themes().filter(function(t){return t[1]===m[1]||t[0]===m[1]})[0];if(th)S.theme=th[0]}
  if(/ของเล่น|หนังสือ|บอร์ดเกม|แนะนำสินค้า|ซื้อ/.test(q)&&!/worksheet|แบบฝึก|สร้าง/i.test(q))S.out='toy';
  else if(/worksheet|แบบฝึก|ใบงาน|สร้าง|ออกแบบ|เกมใหม่/i.test(q))S.out='ws';
  if(/ทั้งสองอย่าง|ทั้งคู่/.test(q))S.out='both';
  if(m=/(\d{1,2})\s*หน้า/.exec(q))S.pages=Math.max(1,Math.min(10,+m[1]));
  if(/ง่ายลง|ง่ายขึ้น/.test(q)&&S.level!=null)S.level=Math.max(0,S.level-1);
  if(/ยากขึ้น/.test(q)&&S.level!=null)S.level=Math.min(2,S.level+1);
  if(/เปลี่ยนเกม/.test(q))S.shift=(S.shift||0)+1;
  return ''}
function need(){if(!S.out)return 'out';if(S.age==null)return 'age';if(!S.skills.length&&!S.all)return 'goal';if((S.out==='ws'||S.out==='both')&&!S.theme)return 'like';return ''}
function themes(){var h=H();if(!h||!h.studio)return [];return Object.keys(h.studio.TH).map(function(k){return [k,h.studio.TH[k].name]})}

/* tool 1: rank studio games for age + focus skills */
function ageRange(s){var m=/(\d+)\s*[–-]\s*(\d+)/.exec(s||'');return m?[+m[1],+m[2]]:[3,9]}
function rankGames(){var h=H();if(!h||!h.studio)return [];
  return h.studio.MODES.map(function(m){var r=ageRange(m.age),d=S.age<r[0]?r[0]-S.age:S.age>r[1]?S.age-r[1]:0;
    var foc=S.skills.length?S.skills:SK,sc=foc.reduce(function(a,k){return a+m.sk[SK.indexOf(k)]},0)/foc.length;
    return {id:m.id,name:m.name,age:m.age,sk:m.sk,d:d,sc:sc-1.2*d,why:foc.filter(function(k){return m.sk[SK.indexOf(k)]>=4})}})
   .filter(function(x){return x.d<=1}).sort(function(a,b){return b.sc-a.sc})}
function lvFor(a){return a<5?0:a<7?1:2}
function plan(){var g=rankGames(),sh=(S.shift||0)%Math.max(1,g.length-2),pick=g.slice(sh,sh+3);
  if(S.level==null)S.level=lvFor(S.age);
  return {games:pick,level:S.level,theme:S.theme||'animals',pages:S.pages,weak:S.skills.filter(function(k){return !pick.some(function(x){return x.sk[SK.indexOf(k)]>=4})})}}
/* tool 2: shop products (recs.js from the main site) */
function loadRecs(cb){if(window.TSK_RECS)return cb();window.TSK_AI_OFF=true;var s=document.createElement('script');s.src=HUB+'recs.js';s.onload=function(){cb()};s.onerror=function(){cb()};document.head.appendChild(s)}
function toys(){if(!window.TSK_RECS)return [];var sk=null;if(S.skills.length){sk={};SK.forEach(function(k){sk[k]=S.skills.indexOf(k)>=0?20:75})}
  var r=TSK_RECS.pick({ageY:S.age,skills:sk});return r.toys.concat(r.sheets.slice(0,1)).slice(0,4)}

/* optional LLM */
function apiUrl(){var h=H();try{return (h&&h.adm&&h.adm.sheet&&h.adm.sheet.url)||''}catch(e){return ''}}
function akey(){try{return sessionStorage.getItem('tsk-agent-key')||''}catch(e){return ''}}
function llm(prompt){var u=apiUrl(),k=akey();if(!u||!k)return Promise.reject(new Error('off'));
  return fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'llm',provider:sessionStorage.getItem('tsk-agent-prov')||'anthropic',prompt:prompt,key:k})})
   .then(function(r){return r.json()}).then(function(j){if(!j||j.error)throw new Error(j&&j.error||'bad');var t=String(j.text||'');return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))})}

/* ---------- parents' requests (queue): parents can only ask; the admin approves here ---------- */
function admKey(){var a=document.getElementById('agxAdm'),b=document.getElementById('aiKey');return (a&&a.value.trim())||(b&&b.value.trim())||''}
function gas(body){var u=apiUrl();if(!u)return Promise.reject(new Error('noapi'));
  return fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(function(r){return r.json()})}
function parseReq(code){var m=/^TSKW1\.(\d{1,2}(?:\.5)?)\.([A-Z-]+)\.([a-z]+)\.([A-Z0-9]+)$/.exec(String(code||'').trim());if(!m)return null;
  return {age:+m[1],skills:m[2]==='ALL'?[]:m[2].split('-').filter(function(k){return SK.indexOf(k)>=0}),theme:m[3],code:m[0]}}
/* result codes from the assessment / INNR16 / chat (CONTRACT 3.1, 3.2, 3.4): no theme, so the chat asks what the child likes */
var BAND={a:2,b:4,c:7,d:11,e:14,f:16};
function weakSkills(six){var v=String(six||'').split('-');if(v.length!==6)return [];
  return SK.map(function(k,i){return {k:k,n:v[i]==='x'?null:+v[i]}}).filter(function(o){return o.n!=null&&o.n<70}).sort(function(a,b){return a.n-b.n}).slice(0,2).map(function(o){return o.k})}
function parseResult(text){var t=String(text||''),m;
  if(m=/TSKC1\.([a-z])\.(m\d{1,3}|x)\.([bgx])\.((?:\d{1,3}|x)(?:-(?:\d{1,3}|x)){5}|x)\.((?:\d{1,3}|x)(?:-(?:\d{1,3}|x)){5}|x)/i.exec(t))
    return {code:m[0],age:m[2]==='x'?null:Math.max(1,Math.round(+m[2].slice(1)/12)),skills:weakSkills(m[4]),src:'แชท Tiny Smart'};
  if(m=/TSKD1\.([a-z0-9]{2,8})\.((?:\d{1,3}|x)(?:-(?:\d{1,3}|x)){5})/i.exec(t))return {code:m[0],age:null,skills:weakSkills(m[2]),src:'แบบประเมินพัฒนาการ'};
  if(m=/TSK1\.([a-f])\.((?:\d{1,3}|x)(?:-(?:\d{1,3}|x)){5})/i.exec(t))return {code:m[0],age:BAND[m[1].toLowerCase()],skills:[],src:'INNR16 (นิสัย)',temper:true};
  return null}
function openResult(r){reset();S.out='ws';S.age=r.age;S.skills=r.skills;S.all=!r.skills.length;
  say('u','เปิดรหัสผล '+r.code);
  say('b','อ่านรหัสจาก '+r.src+' แล้วค่ะ'+(r.age!=null?'\nอายุประมาณ '+r.age+' ขวบ':'')+(r.skills.length?'\nด้านที่ควรเสริม: '+r.skills.map(function(k){return SKN[k]}).join(' และ '):r.temper?'\nรหัส INNR16 บอกนิสัย ไม่ได้บอกทักษะ ครูจัดชุดแบบรอบด้านให้นะคะ':'\nคะแนนดีทุกด้าน ครูจัดชุดแบบรอบด้านให้นะคะ'));
  var n=need();if(n){var a=ask(n);say('b',a[0]);chips(a[1]);return}
  S.shown=plan();say('b','AI ร่างแผนไว้ให้แล้ว กดสร้างตัวอย่างเพื่อตรวจ',planHtml(S.shown));chips(['ยากขึ้น','ง่ายลง','3 หน้า','เปลี่ยนเกม'])}
function openReq(code,note){var r=parseReq(code);if(!r){var x=parseResult(code);if(x)return openResult(x);
    say('b','อ่านรหัสนี้ไม่ได้ค่ะ วางได้ 4 แบบ: รหัสคำขอ TSKW1… รหัสผลแบบประเมิน TSKD1… รหัส INNR16 TSK1… หรือรหัสแชท TSKC1…');return}
  reset();S.out='ws';S.age=r.age;S.skills=r.skills;S.all=!r.skills.length;S.theme=(H().studio&&H().studio.TH[r.theme])?r.theme:'animals';S.req=r.code;
  say('u','เปิดคำขอ '+r.code);S.shown=plan();
  say('b','คำขอจากผู้ปกครอง '+r.code+(note?'\nผู้ปกครองเล่าว่า: '+note:'')+'\nAI ร่างแผนไว้ให้แล้ว กดสร้างตัวอย่างเพื่อตรวจ ถ้าโอเคค่อยกดอนุมัติ',planHtml(S.shown));
  chips(['ยากขึ้น','ง่ายลง','3 หน้า','เปลี่ยนเกม'])}
function loadQueue(){var k=admKey(),el=document.getElementById('agxQ');if(!k){el.innerHTML='<p class="agx-s">ใส่ ADMIN_KEY ก่อน หรือวางรหัสคำขอที่ผู้ปกครองส่งมาทางแชท</p>';return}
  el.innerHTML='<p class="agx-s">กำลังโหลด…</p>';
  gas({action:'wsreqs',adminKey:k}).then(function(j){if(!j||!j.ok)throw new Error(j&&j.error||'x');
    el.innerHTML=j.rows.length?j.rows.map(function(r){return '<div class="agx-req"><b>'+esc(r.code)+'</b><span>'+esc(String(r.note||'').slice(0,90))+'</span><button type="button" data-req="'+esc(r.code)+'" data-note="'+esc(r.note||'')+'">เปิด</button></div>'}).join(''):'<p class="agx-s">ไม่มีคำขอค้าง</p>'})
  .catch(function(e){el.innerHTML='<p class="agx-s">โหลดคิวไม่ได้ ('+esc(e.message)+') ตรวจว่าวางโค้ดคิวคำขอใน Apps Script และ Deploy แล้ว หรือวางรหัสคำขอเอง</p>'})}
function decide(st){if(!S.req)return;var k=admKey();
  var done=function(ok){say('b',st==='approved'?('อนุมัติคำขอ '+S.req+' แล้วค่ะ'+(ok?' (บันทึกในชีตแล้ว)':' (ยังไม่ได้บันทึกในชีต)')+'\nขั้นต่อไป: ช่อง "ทำให้ลูกค้า" ใส่รหัสคำขอให้แล้ว กด "สร้างชุดใหม่" หรือพิมพ์ แล้วส่งให้ผู้ปกครอง'):('ปฏิเสธคำขอ '+S.req+' แล้วค่ะ แจ้งผู้ปกครองทางแชทได้เลย'));
    if(st==='approved'){var f=document.getElementById('stFor');if(f){f.value=S.req;f.dispatchEvent(new Event('input',{bubbles:true}))}}
    S.req='';chips(['เด็กคนใหม่'])};
  if(!k)return done(false);
  gas({action:'setwsreq',adminKey:k,code:S.req,status:st,set:st==='approved'?(S.shown?S.shown.games.map(function(g){return g.id}).join('+')+'/'+S.shown.theme:''):''}).then(function(j){done(!!(j&&j.ok))},function(){done(false)})}

/* ---------- view ---------- */
var CSS='.agx{border:2px solid #cdb8ff;border-radius:20px;padding:12px;margin-bottom:12px;background:linear-gradient(160deg,#eef9fd,#fbf9ff);display:grid;gap:8px}'+
'.agx h2{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}.agx .agx-s{font-size:12.5px;color:var(--mute);margin:0}'+
'.agx-log{max-height:340px;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:4px}'+
'.agx-m{max-width:92%;padding:8px 11px;border-radius:14px;font-size:14px;line-height:1.5;white-space:pre-wrap}.agx-m.b{background:#fff;border:1px solid #e8f4fd;align-self:flex-start}.agx-m.u{background:#8b5cf6;color:#fff;align-self:flex-end}'+
'.agx-q{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.agx-q button{flex:none;font:inherit;font-size:13px;padding:6px 11px;border-radius:999px;border:1.5px solid #cdb8ff;background:#f5f0ff;color:#5b2fd6;cursor:pointer;white-space:nowrap}'+
'.agx form{display:flex;gap:6px}.agx input{flex:1;min-width:0;font:inherit;font-size:14px;padding:9px 12px;border-radius:999px;border:1.5px solid #dcecf7;background:#fff;color:#2d2d2d}'+
'.agx form button,.agx-go{font:inherit;font-weight:700;padding:9px 14px;border-radius:999px;border:none;background:#8b5cf6;color:#fff;cursor:pointer}'+
'.agx-plan{background:#fff;border:1px solid #e3eef6;border-radius:14px;padding:10px;margin-top:6px;display:grid;gap:4px;font-size:13.5px;white-space:normal}.agx-plan b{font-family:Mitr,sans-serif}'+
'.agx-plan .agx-w{color:#b45309;font-size:12.5px}.agx-row{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.agx-row a{font-size:13px;font-weight:700;color:#5b2fd6}'+
'.agx details{font-size:12.5px;color:var(--mute)}.agx details input{border-radius:10px;margin-top:4px}'+
'.agx-req{display:flex;gap:8px;align-items:center;background:#fff;border:1px solid #e3eef6;border-radius:12px;padding:6px 10px;font-size:13px}.agx-req span{flex:1;min-width:0;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.agx-req button,.agx-rq button{font:inherit;font-size:13px;padding:5px 11px;border-radius:999px;border:1.5px solid #8b5cf6;background:#fff;color:#5b2fd6;cursor:pointer}'+
'.agx-rq{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.agx-rq input{flex:1;min-width:160px;font:inherit;font-size:13px;padding:7px 10px;border-radius:10px;border:1.5px solid #dcecf7}.agx-ok{background:#16a34a!important;color:#fff!important;border-color:#16a34a!important}';
var box,log,qEl,inp,busy=false,hist=[];
function mount(){
  var host=document.getElementById('stu');if(!host||document.getElementById('agx'))return;
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  box=document.createElement('div');box.className='agx';box.id='agx';
  box.innerHTML='<h2>🤖 ผู้ช่วย AI ออกแบบ Worksheet</h2><p class="agx-s">เล่าว่าเด็กเป็นยังไง ชอบอะไร AI จะถามเพิ่มให้ชัด แล้วจัดชุดเกมให้ดูตัวอย่างก่อน แอดมินตรวจแล้วค่อยกดสร้างชุดหรือพิมพ์</p>'+
   '<details open><summary><b>📥 คำขอจากผู้ปกครอง (รออนุมัติ)</b></summary><div class="agx-rq" style="margin-top:6px"><input id="agxCode" placeholder="วางรหัส TSKW1 / TSKD1 / TSK1 / TSKC1…" autocomplete="off"><button type="button" id="agxOpen">เปิดคำขอ</button><button type="button" id="agxLoad">ดึงคิวจากชีต</button></div><div id="agxQ" style="display:grid;gap:6px;margin-top:6px"></div></details>'+
   '<div class="agx-log" aria-live="polite"></div><div class="agx-q"></div>'+
   '<form><input type="text" maxlength="400" autocomplete="off" placeholder="เช่น เด็ก 5 ขวบ นั่งไม่ติด ชอบไดโนเสาร์" aria-label="ข้อความถึงผู้ช่วย AI"><button type="submit">ส่ง</button></form>'+
   '<details><summary>เชื่อม LLM (ไม่บังคับ)</summary>ใส่ AGENT_KEY จาก Script Properties เก็บไว้ในแท็บนี้เท่านั้น <select id="agxProv"><option value="anthropic">Claude</option><option value="gemini">Gemini</option><option value="openai">OpenAI</option><option value="grok">Grok</option><option value="compat">อื่นๆ</option></select><input type="password" id="agxKey" autocomplete="off" placeholder="AGENT_KEY"><br>ADMIN_KEY (สำหรับดึงคิวและอนุมัติ ไม่ถูกเก็บ) <input type="password" id="agxAdm" autocomplete="off" placeholder="ADMIN_KEY"></details>';
  host.parentNode.insertBefore(box,host);
  log=box.querySelector('.agx-log');qEl=box.querySelector('.agx-q');inp=box.querySelector('form input');
  box.querySelector('form').onsubmit=function(e){e.preventDefault();send(inp.value)};
  qEl.onclick=function(e){var b=e.target.closest('[data-q]');if(b)send(b.getAttribute('data-q'))};
  log.onclick=function(e){if(e.target.closest('[data-apply]'))apply();var d=e.target.closest('[data-decide]');if(d)decide(d.getAttribute('data-decide'))};
  box.querySelector('#agxOpen').onclick=function(){openReq(box.querySelector('#agxCode').value)};
  box.querySelector('#agxLoad').onclick=loadQueue;
  box.querySelector('#agxQ').onclick=function(e){var b=e.target.closest('[data-req]');if(b)openReq(b.getAttribute('data-req'),b.getAttribute('data-note'))};
  var k=box.querySelector('#agxKey'),p=box.querySelector('#agxProv');k.value=akey();p.value=sessionStorage.getItem('tsk-agent-prov')||'anthropic';
  k.onchange=function(){try{sessionStorage.setItem('tsk-agent-key',k.value.trim())}catch(e){}};p.onchange=function(){try{sessionStorage.setItem('tsk-agent-prov',p.value)}catch(e){}};
  say('b','สวัสดีค่ะ วันนี้อยากให้ช่วยเรื่องไหนคะ สร้าง Worksheet ใหม่ให้เด็ก หรือแนะนำของเล่นจากร้าน');chips(['สร้าง Worksheet ใหม่','แนะนำของเล่น','ทั้งสองอย่าง','ตัวอย่าง: 5 ขวบ นั่งไม่ติด ชอบซูเปอร์ฮีโร่']);
}
function chips(l){qEl.innerHTML=(l||[]).map(function(x){return '<button type="button" data-q="'+esc(x)+'">'+esc(x)+'</button>'}).join('')}
function say(r,t,html){hist.push({r:r,t:t});var d=document.createElement('div');d.className='agx-m '+r;d.textContent=t;if(html){var w=document.createElement('div');w.innerHTML=html;d.appendChild(w)}log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
function themeName(k){var t=themes().filter(function(x){return x[0]===k})[0];return t?t[1]:k}
function planHtml(p){var lv=['ง่าย','กลาง','ยาก'][p.level];
  return '<div class="agx-plan"><b>แผน Worksheet</b>'+
   p.games.map(function(g,i){return '<div>'+(i+1)+'. '+esc(g.name)+' ('+esc(g.age)+') '+p.pages+' หน้า'+(g.why.length?' · ฝึก'+g.why.map(function(k){return SKN[k]}).join(', '):'')+'</div>'}).join('')+
   '<div>ระดับ: '+lv+' · ธีมภาพ: '+esc(themeName(p.theme))+' · รวม '+(p.games.length*p.pages)+' หน้า</div>'+
   (p.weak.length?'<div class="agx-w">ยังไม่มีเกมฝึก'+p.weak.map(function(k){return SKN[k]}).join(', ')+'ในโรงผลิต (อยู่ในแผนทำเกมใหม่) แนะนำหนังสือหรือของเล่นจากร้านเสริมแทน</div>':'')+
   '<div class="agx-row"><button type="button" class="agx-go" data-apply="1">👀 สร้างตัวอย่างให้ตรวจ</button></div></div>'}
function toyHtml(list){if(!list.length)return '<div class="agx-plan">โหลดสินค้าจากร้านไม่ได้ ลองใหม่อีกครั้ง</div>';
  return '<div class="agx-plan"><b>ของจากร้านที่เหมาะ</b>'+list.map(function(x){return '<div>• '+esc(x.p.name_th||x.p.name)+' (อายุ '+x.f.a+'–'+x.f.b+' ปี) · เสริม'+x.why.map(function(k){return SKN[k]}).join(', ')+' <a href="'+HUB+'#p='+encodeURIComponent(x.p.sku)+'" target="_blank" rel="noopener">ดูสินค้า ›</a></div>'}).join('')+'</div>'}
function apply(){var p=S.shown,h=H();if(!p||!h||!h.studio)return;
  h.studio.apply({modes:p.games.map(function(g){return g.id}),level:p.level,theme:p.theme,pages:p.pages});
  if(S.req)say('b','ตัวอย่างของคำขอ '+S.req+' พร้อมแล้วค่ะ ตรวจหน้าตัวอย่างด้านขวา แล้วตัดสินใจ','<div class="agx-row"><button type="button" class="agx-go agx-ok" data-decide="approved">✅ อนุมัติคำขอ</button><button type="button" class="agx-go" style="background:#fff;color:#b91c1c;border:1.5px solid #b91c1c" data-decide="rejected">✖ ปฏิเสธ</button></div>');
  else say('b','ตัวอย่างพร้อมแล้วค่ะ ตรวจหน้าตัวอย่างด้านขวาได้เลย ถ้าโอเคกด "สร้างชุดใหม่" หรือพิมพ์ตามปกติ ถ้าอยากปรับ พิมพ์บอกได้ เช่น ยากขึ้น, 3 หน้า, เปลี่ยนเกม, ธีมอวกาศ');
  chips(['ยากขึ้น','ง่ายลง','3 หน้า','เปลี่ยนเกม','เด็กคนใหม่']);
  var pg=document.getElementById('pages');if(pg)setTimeout(function(){pg.scrollIntoView({behavior:'smooth',block:'start'})},80)}
function ask(n){
  if(n==='out')return ['อยากให้ช่วยแบบไหนคะ สร้าง Worksheet ใหม่ แนะนำของเล่นจากร้าน หรือทั้งสองอย่าง',['สร้าง Worksheet ใหม่','แนะนำของเล่น','ทั้งสองอย่าง']];
  if(n==='age')return ['เด็กอายุเท่าไหร่คะ ครูจะเลือกเกมและระดับให้เหมาะกับวัย',['3 ขวบ','4 ขวบ','5 ขวบ','6 ขวบ','7 ขวบ','8 ขวบ','9 ขวบ']];
  if(n==='goal')return ['อยากให้เด็กเก่งขึ้นด้านไหนคะ หรือเล่าว่าตอนนี้เด็กติดเรื่องอะไร',['สมาธิ','คณิตและตรรกะ','กล้ามเนื้อมือ','ความคิดสร้างสรรค์','อารมณ์และเพื่อน','ภาษา','รอบด้าน']];
  return ['เด็กชอบอะไรคะ จะใช้เป็นภาพในเกมให้เด็กอยากทำ เช่น สัตว์ ไดโนเสาร์ ซูเปอร์ฮีโร่ อวกาศ รถ',['ซูเปอร์ฮีโร่','ไดโนเสาร์','อวกาศ','สัตว์','รถ','ขนม','ผลไม้']]}
function send(q){q=String(q||'').trim().slice(0,400);if(!q||busy)return;say('u',q);inp.value='';chips([]);
  if(read(q)==='reset'){say('b','ได้เลยค่ะ เล่าเรื่องเด็กคนใหม่มาได้เลย');chips(['สร้าง Worksheet ใหม่','แนะนำของเล่น']);return}
  if(S.shown&&/ยากขึ้น|ง่ายลง|หน้า|เปลี่ยนเกม|ธีม/.test(q)&&!need()){S.shown=plan();say('b','ปรับแผนแล้วค่ะ กดสร้างตัวอย่างอีกครั้งเพื่อดูหน้าจริง',planHtml(S.shown));chips(['ยากขึ้น','ง่ายลง','3 หน้า','เปลี่ยนเกม','เด็กคนใหม่']);return}
  var n=need();
  if(n){var a=ask(n);say('b',a[0]);chips(a[1]);return}
  busy=true;var w=say('b','กำลังจัดแผน…');hist.pop();
  var note=S.brand?'ตัวละครจากหนังหรือการ์ตูนมีลิขสิทธิ์ ครูใช้ "ฮีโร่ของเรา" ที่ออกแบบเองแทนนะคะ\n':'';
  var go=function(){var p=(S.out==='toy')?null:plan(),t=(S.out==='ws')?[]:toys();
    var cands={games:p?rankGames().slice(0,6).map(function(g){return {id:g.id,name:g.name,age:g.age,skills:g.why}}):[],themes:themes()};
    var prompt='คุณคือผู้ช่วยแอดมินร้าน Tiny Step Kids by ครูลูกปัท ช่วยออกแบบชุด Worksheet ให้เด็ก ตอบภาษาไทย สั้น 2-3 ประโยค ลงท้ายค่ะ ห้ามวินิจฉัยโรค ห้ามใช้ตัวละครที่มีลิขสิทธิ์\n'+
      'ข้อมูลเด็ก: '+JSON.stringify({age:S.age,focus:S.skills,theme:S.theme})+'\nเกมที่เลือกได้ (ใช้ id จากรายการนี้เท่านั้น): '+JSON.stringify(cands.games)+'\nธีมที่มี: '+JSON.stringify(cands.themes)+
      '\nบทสนทนา:\n'+hist.slice(-8).map(function(m){return (m.r==='u'?'แอดมิน: ':'AI: ')+m.t}).join('\n')+'\nตอบ JSON: {"reply":"...","games":["id",...สูงสุด 3],"theme":"key"}';
    var fin=function(reply){w.remove();if(p){S.shown=p;say('b',note+reply,planHtml(p)+(t.length?toyHtml(t):''))}else say('b',note+reply,toyHtml(t));
      chips(p?['ยากขึ้น','ง่ายลง','3 หน้า','เปลี่ยนเกม','เด็กคนใหม่']:['สร้าง Worksheet ใหม่ด้วย','เด็กคนใหม่']);busy=false};
    var rule=p?'สำหรับเด็ก '+S.age+' ขวบ'+(S.skills.length?' ที่อยากเสริม'+S.skills.map(function(k){return SKN[k]}).join(' และ '):'')+' ครูจัดชุดนี้ให้ค่ะ ใช้ภาพธีม'+themeName(p.theme)+' ให้เด็กสนุก กด "สร้างตัวอย่างให้ตรวจ" เพื่อดูหน้าจริงก่อนนะคะ':
      'สำหรับเด็ก '+S.age+' ขวบ ครูแนะนำของจากร้านตามนี้ค่ะ';
    llm(prompt).then(function(j){
      if(p&&Array.isArray(j.games)){var ok=j.games.map(String).map(function(id){return rankGames().filter(function(g){return g.id===id})[0]}).filter(Boolean).slice(0,3);if(ok.length)p.games=ok}
      if(p&&j.theme&&H().studio.TH[j.theme])p.theme=j.theme;
      fin(typeof j.reply==='string'&&j.reply?j.reply.slice(0,600):rule)}).catch(function(){fin(rule)})};
  if(S.out!=='ws')loadRecs(go);else go()}

window.TSKAgent={mount:mount,state:function(){return S}};
function start(){mount();
  /* back office (main site #admin) can hand a request over: #adm=create&ai=<text> */
  var m=location.hash.match(/[#&]ai=([^&]*)/);if(m&&box){var q='';try{q=decodeURIComponent(m[1]).slice(0,300)}catch(e){}
    setTimeout(function(){box.scrollIntoView({behavior:'smooth',block:'start'});if(q)send(/worksheet|แบบฝึก|สร้าง|ออกแบบ/i.test(q)?q:'สร้าง Worksheet '+q);else inp.focus()},400);
    try{history.replaceState(null,'',location.pathname+location.search+'#adm=create')}catch(e){}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
