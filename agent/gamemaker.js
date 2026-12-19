/* Tiny Step Kids · AI game maker (agent/gamemaker.js), in the Game library tab
 * The admin attaches a sample sheet and/or describes a game. The AI (llm-gateway.gs action 'llm', with the picture
 * when the gateway has the picture update) picks the closest template in games/gamekit.js and sets its numbers for
 * 3 levels. The page cleans every number, draws easy/medium/hard previews with the answer key, and saves the game as a
 * DRAFT. Drafts can be used in the studio by the admin only; parents never see a game until the owner sets it to
 * "approved" and switches it on, and sold Worksheets still go through "check before sale".
 * Without the AI the page guesses the template from keywords, so the admin can still make a game by hand.
 * The AI never gets the logo or pictures of the sample to reuse: sheets use the shop's own picture packs. */
(function(){
'use strict';
var H=function(){return window.TSKHost},K=function(){return window.TSKGK};
var SKN=['FM กล้ามเนื้อมือ','EF สมาธิ/วางแผน','LG ตรรกะ/คณิต','LN ภาษา','CR สร้างสรรค์','SE อารมณ์/สังคม'];
var cur=null,img=null,busy=false,box;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(s){return box.querySelector(s)}

var CSS='.gm{border:2px solid #c4b5fd;background:linear-gradient(180deg,#faf7ff,#fff)}.gm textarea{width:100%;min-height:70px;font:inherit;padding:8px;border:1.5px solid #e8f4fd;border-radius:12px;box-sizing:border-box}'+
 '.gm-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.gm-row button,.gm-row label.gm-btn{min-height:44px;padding:0 14px;border-radius:999px;border:1.5px solid #8B5CF6;background:#fff;color:#6d28d9;font:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px}'+
 '.gm-row .pri{background:#8B5CF6;color:#fff}.gm-row button:disabled{opacity:.5;cursor:default}.gm-img{max-height:120px;border-radius:10px;border:1px solid #ddd}.gm-msg{white-space:pre-wrap;margin:6px 0;color:#334}'+
 '.gm-pv{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:8px}.gm-pv figure{margin:0}.gm-pv figcaption{font-weight:600;margin-bottom:4px}.gm-spec{display:grid;gap:4px;font-size:.92em;background:#fff;border:1px solid #e8f4fd;border-radius:12px;padding:10px;margin-top:8px}'+
 '.gm-warn{background:#fff7e6;border:1px solid #f5c26b;border-radius:10px;padding:8px;margin:6px 0}';

function mount(){var lib=document.getElementById('v-library');if(!lib||document.getElementById('gm'))return;
 var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);
 box=document.createElement('div');box.className='card wide gm';box.id='gm';
 box.innerHTML='<h2>🤖 ให้ AI สร้างเกมแบบใหม่</h2><p class="note">แนบรูป Worksheet ตัวอย่าง หรือเล่าว่าเกมเล่นยังไง AI จะทำเป็นเกมที่สุ่มโจทย์และเฉลยได้ 3 ระดับ ใช้รูปของร้านเรา (ไม่เอาโลโก้หรือรูปจากตัวอย่าง) เกมใหม่เป็น "ร่าง" ใช้ได้เฉพาะในโรงผลิต จนกว่าเจ้าของร้านจะอนุมัติ</p>'+
  '<textarea id="gmTxt" maxlength="600" placeholder="เช่น ภาพวางรอบรูปห้าเหลี่ยม มีลูกศรบอกจุดเริ่ม เด็กเขียนตัวอักษรของภาพตามลำดับ / ทางเดินตัวเลข เริ่มจาก 6 แล้ว +2 −4 เติมผลลัพธ์"></textarea>'+
  '<div class="gm-row"><label class="gm-btn">📎 แนบรูปตัวอย่าง<input type="file" id="gmFile" accept="image/*" hidden></label><span id="gmImgW"></span><button type="button" class="pri" id="gmGo">✨ ให้ AI ออกแบบเกม</button></div>'+
  '<div id="gmOut" aria-live="polite"></div>'+
  '<details><summary>ย้ายเกมไปอีกเครื่อง</summary><p class="note">เกมที่ทำไว้อยู่ในเครื่องนี้ กดคัดลอกแล้วไปวางในเครื่องอื่น</p><div class="gm-row"><button type="button" id="gmExp">📤 คัดลอกเกมทั้งหมด</button><button type="button" id="gmImp">📥 วางเกม</button></div><textarea id="gmJson" placeholder="วางข้อความเกมที่คัดลอกมาตรงนี้ แล้วกด วางเกม"></textarea><p class="note" id="gmJm" role="status"></p></details>';
 lib.insertBefore(box,lib.children[1]||null);
 $('#gmFile').onchange=function(e){var f=e.target.files&&e.target.files[0];if(f)loadImg(f)};
 $('#gmGo').onclick=function(){design($('#gmTxt').value,null)};
 $('#gmOut').onclick=onOut;
 $('#gmExp').onclick=function(){var t=JSON.stringify((H().adm.cgames||[]));var ok=function(){$('#gmJm').textContent='คัดลอกแล้ว '+(H().adm.cgames||[]).length+' เกม'};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,function(){$('#gmJson').value=t;$('#gmJm').textContent='คัดลอกข้อความในช่องด้านบนได้เลย'});else{$('#gmJson').value=t;$('#gmJm').textContent='คัดลอกข้อความในช่องด้านบนได้เลย'}};
 $('#gmImp').onclick=function(){var n=0;try{var a=JSON.parse($('#gmJson').value);(Array.isArray(a)?a:[a]).forEach(function(x){var c=K().clean(x,x);if(c){if(ss('tsk-staff')&&c.status==='ok')c.status='test';H().studio.kit.save(c);n++}})}catch(e){}
  $('#gmJm').textContent=n?'เพิ่ม '+n+' เกมแล้ว':'อ่านข้อความไม่ได้ ลองคัดลอกใหม่'};
}
function ss(k){try{return sessionStorage.getItem(k)||''}catch(e){return ''}}

/* sample picture -> JPEG, longest side 1024 px, so the gateway gets a small file */
function loadImg(f){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var sc=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);
  var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);var d=c.toDataURL('image/jpeg',.85);
  img={mime:'image/jpeg',b64:d.slice(d.indexOf(',')+1)};$('#gmImgW').innerHTML='<img class="gm-img" src="'+d+'" alt="รูปตัวอย่าง"> <button type="button" data-gm="noimg">✖ เอารูปออก</button>'};
 im.onerror=function(){$('#gmImgW').textContent='เปิดรูปนี้ไม่ได้'};im.src=u}

/* no AI: guess the template from words */
var RULES=[[/ห้าเหลี่ยม|หกเหลี่ยม|สามเหลี่ยม|สี่เหลี่ยม|รูปทรง|วงกลม|รอบ|ลูกศร|ตัวอักษร|pentagon|ring|cycle|polygon/i,'ring'],[/ทางเดิน|บวก|ลบ|\+|−|path|chain|maze/i,'chain'],[/ตาราง|สูตรคูณ|คูณ|table|grid/i,'optable'],[/ไม่เหมือน|แตกต่าง|ต่างจาก|odd|different/i,'oddone']];
function guess(t){for(var i=0;i<RULES.length;i++)if(RULES[i][0].test(t))return RULES[i][1];return ''}
function bySides(t){var m={'สาม':3,'สี่':4,'ห้า':5,'หก':6,'เจ็ด':7,'แปด':8};for(var k in m)if(t.indexOf(k+'เหลี่ยม')>=0)return m[k];return 0}
function ruleSpec(t){var tp=guess(t);if(!tp)return null;var T=K().TPL[tp],sp={tpl:tp,name:T.th,name_en:T.en,lv:JSON.parse(JSON.stringify(T.def)),src:'rule'};
 if(tp==='ring'){var n=bySides(t);if(n)sp.lv.forEach(function(l){l.sides=n;l.keys=Math.max(l.keys,n)});sp.sk=[2,5,4,2,1,1]}
 else sp.sk=tp==='oddone'?[2,5,3,1,2,1]:[2,4,5,1,1,1];
 return sp}

function prompt(t,old,fix){
 return 'คุณคือนักออกแบบเกม Worksheet สำหรับเด็ก ของร้าน Tiny Step Kids by ครูลูกปัท\n'+
  'งาน: แอดมินอยากได้เกมแบบใหม่'+(img?' ดูรูป Worksheet ตัวอย่างที่แนบมา':'')+' แล้วเลือกแม่แบบ (tpl) ที่ทำเกมนี้ได้ใกล้ที่สุดจากรายการ และตั้งตัวเลขของ 3 ระดับ (ง่าย กลาง ยาก) ให้เหมาะกับอายุ\n'+
  'กฎ: ห้ามใช้โลโก้ ชื่อแบรนด์ หรือรูปจากตัวอย่าง (ระบบใช้รูปของร้านเอง) ตั้งชื่อเกมภาษาไทยเองให้เด็กเข้าใจง่าย คำสั่ง (ins) เขียนถึงเด็ก 1-2 ประโยค ภาษาไทยพูดง่าย ไม่ใช้คำว่าใบงาน\n'+
  'ถ้าไม่มีแม่แบบไหนทำเกมนี้ได้จริง ให้ tpl เป็น "none" แล้วบอกใน note ว่าเกมนี้เล่นยังไงและต้องเพิ่มอะไร\n'+
  'แม่แบบที่มี:\n'+K().brief()+'\n'+
  'ทักษะ sk เรียงตามนี้ 1-5: '+SKN.join(', ')+'\n'+
  (old?'เกมเดิม: '+JSON.stringify(old)+'\nแอดมินขอแก้: '+fix+'\n':'คำอธิบายจากแอดมิน: '+(t||'(ไม่มี ดูจากรูป)')+'\n')+
  'ตอบเป็น JSON อย่างเดียว: {"tpl":"ring|chain|optable|oddone|none","name":"","name_en":"","desc":"","desc_en":"","ins":"","ins_en":"","min":4,"age":"4–7 ปี","sk":[1,1,1,1,1,1],"mc":"#3d7cc9","lv":[{},{},{}],"reply":"บอกแอดมินสั้นๆ 1-2 ประโยค ลงท้ายค่ะ","note":""}'}

function design(t,fix){t=String(t||'').trim();if(busy)return;if(!fix&&!t&&!img){msg('เล่าว่าเกมเล่นยังไง หรือแนบรูปตัวอย่างก่อนนะคะ');return}
 var h=H(),old=fix?cur:null;busy=true;$('#gmGo').disabled=true;msg('⏳ AI กำลังออกแบบเกม…');
 var body={prompt:prompt(t,old&&strip(old),fix)};if(img&&!fix)body.img=img;
 var done=function(spec,reply,warn){busy=false;$('#gmGo').disabled=false;
  if(!spec){msg(warn||'ยังทำเกมนี้ไม่ได้ค่ะ');return}
  var c=K().clean(spec,old);if(!c){msg((reply?reply+'\n':'')+'เกมแบบนี้ยังไม่มีแม่แบบให้สร้างอัตโนมัติค่ะ'+(spec.note?'\nAI สรุป: '+spec.note:''),
    '<div class="gm-row"><button type="button" data-gm="idea">📝 เก็บเป็นไอเดียเกม ให้ทีมพัฒนาทำต่อ</button></div>');cur={idea:t||spec.note||'',note:spec.note||''};return}
  cur=c;show(reply,warn)};
 if(!h||!h.ai||!h.ai.link()||!h.ai.key()){var r=fix?null:ruleSpec(t);done(r,'',r?'ยังไม่ได้เชื่อม AI (ใส่ AGENT_KEY ในหน้าสร้าง > ผู้ช่วย AI) จึงเดาแม่แบบจากคำที่พิมพ์ ปรับตัวเลขได้ด้านล่าง':'ยังไม่ได้เชื่อม AI ค่ะ ใส่ AGENT_KEY ในหน้าสร้าง > ผู้ช่วย AI > เชื่อม AI หรือพิมพ์คำอธิบายที่มีคำว่า ห้าเหลี่ยม / ทางเดินบวกลบ / ตาราง / ไม่เหมือน');return}
 h.ai.llm(body).then(function(j){var x=String(j.text||''),o=null;try{o=JSON.parse(x.slice(x.indexOf('{'),x.lastIndexOf('}')+1))}catch(e){}
   if(!o)return done(fix?null:ruleSpec(t),'',fix?'AI ตอบไม่ครบ ลองกดอีกครั้งนะคะ':'AI ตอบไม่ครบ ใช้การเดาจากคำที่พิมพ์แทน');
   var w=img&&!fix&&!t&&o.tpl==='none'?'ถ้า AI ไม่เห็นรูป อาจเป็นเพราะสคริปต์ AI ยังไม่ได้อัปเดตให้รับรูป ลองพิมพ์อธิบายเกมเพิ่มด้วยค่ะ':'';
   done(o,String(o.reply||'').slice(0,400),w)})
  .catch(function(e){var r=fix?null:ruleSpec(t);done(r,'',(e&&e.message==='forbidden'?'รหัส AGENT_KEY ไม่ถูกต้อง':'เรียก AI ไม่สำเร็จ ('+esc(String(e&&e.message||e).slice(0,80))+')')+(r?' จึงเดาแม่แบบจากคำที่พิมพ์แทน':''))})}
function strip(c){return {tpl:c.tpl,name:c.name,ins:c.ins,min:c.min,sk:c.sk,lv:c.lv}}

function msg(t,html){$('#gmOut').innerHTML='<p class="gm-msg">'+esc(t)+'</p>'+(html||'')}
var LV=['ง่าย','กลาง','ยาก'];
function page(c,l,seed){var k=H().studio.kit,r=k.mul(seed),items=k.allItems.slice(0,40);items=k.shuf(r,items);
 var body=K().render(c,{r:r,items:items,l:l,ri:k.ri,pick:k.pick,sample:k.sample});
 return '<section class="page" style="--mc:'+c.mc+'"><div class="ph"><span class="mn">'+esc(c.name)+'<small>'+LV[l]+'</small></span></div><div class="ins">'+esc(c.ins)+'</div><div class="pb">'+body+'</div></section>'}
function show(reply,warn){var c=cur,T=K().TPL[c.tpl],seed=Math.floor(Math.random()*1e9);
 var saved=(H().adm.cgames||[]).some(function(x){return x.id===c.id})||K().SEED.some(function(x){return x.id===c.id});
 $('#gmOut').innerHTML=(reply?'<p class="gm-msg">'+esc(reply)+'</p>':'')+(warn?'<div class="gm-warn">'+esc(warn)+'</div>':'')+
  '<div class="gm-spec"><b>'+esc(c.name)+'</b><span>แม่แบบ: '+esc(T.th)+' · อายุ '+esc(c.age)+' · เริ่ม '+c.min+' ขวบ</span><span>'+esc(c.desc||'')+'</span>'+
  '<span>ฝึก: '+c.sk.map(function(v,i){return v>=4?SKN[i]:''}).filter(Boolean).join(', ')+'</span>'+
  '<details><summary>ตัวเลขแต่ละระดับ (แก้เองได้)</summary><textarea id="gmLv" rows="4">'+esc(JSON.stringify(c.lv))+'</textarea><small>'+esc(T.params)+'</small><div class="gm-row"><button type="button" data-gm="lv">ใช้ตัวเลขนี้</button></div></details></div>'+
  '<div class="gm-row"><label><input type="checkbox" id="gmKey"> แสดงเฉลย</label><button type="button" data-gm="new">🔄 สุ่มโจทย์ใหม่</button></div>'+
  '<div class="gm-pv" id="gmPv">'+[0,1,2].map(function(l){return '<figure><figcaption>ระดับ'+LV[l]+'</figcaption>'+page(c,l,seed+l)+'</figure>'}).join('')+'</div>'+
  '<div class="gm-row"><input id="gmFix" maxlength="200" placeholder="อยากให้แก้อะไร เช่น ระดับง่ายใช้สามเหลี่ยม ตัวเลขไม่เกิน 10" style="flex:1;min-width:200px;min-height:40px;border-radius:12px;border:1.5px solid #e8f4fd;padding:0 10px;font:inherit"><button type="button" data-gm="fix">✏️ ให้ AI แก้</button></div>'+
  '<div class="gm-row"><button type="button" class="pri" data-gm="save">💾 '+(saved?'บันทึกการแก้':'บันทึกเป็นเกมร่าง')+'</button><button type="button" data-gm="studio"'+(saved?'':' disabled')+'>🏭 ลองในโรงผลิต</button></div>'+
  '<p class="note">'+(saved?'สถานะตอนนี้: '+({draft:'ร่าง',test:'กำลังทดสอบ',ok:'อนุมัติแล้ว'}[c.status]||c.status)+' · เปลี่ยนสถานะได้ที่การ์ดเกมในคลังเกมด้านล่าง':'บันทึกแล้วเกมจะอยู่ในคลังเกมและโรงผลิต (สถานะร่าง) เจ้าของร้านอนุมัติแล้วจึงเปิดให้ผู้ปกครองได้')+'</p>';
 var kb=$('#gmKey');kb.onchange=function(){$('#gmPv').classList.toggle('key',kb.checked)}}
function onOut(e){var b=e.target.closest('[data-gm]');if(!b)return;var a=b.getAttribute('data-gm'),h=H();
 if(a==='new')show();
 if(a==='lv'){try{var lv=JSON.parse($('#gmLv').value);var c=K().clean(Object.assign({},cur,{lv:lv}),cur);if(c){cur=c;show('ใช้ตัวเลขใหม่แล้วค่ะ')}}catch(err){b.textContent='อ่านตัวเลขไม่ได้ ลองใหม่'}}
 if(a==='fix'){var f=$('#gmFix').value.trim();if(f)design('',f)}
 if(a==='save'){var c2=Object.assign({},cur);if(c2.src==='seed'||c2.status==='ok'){if(ss('tsk-staff'))c2.status='test'}h.studio.kit.save(c2);cur=c2;show('บันทึกแล้วค่ะ เกมอยู่ในคลังเกมด้านล่างและในโรงผลิต (เลือกเกมเอง)')}
 if(a==='studio'){h.studio.apply({modes:[cur.id],level:1,pages:2});h.adm.view='create';h.saveAdm();h.applyView();var pg=document.getElementById('pages');if(pg)setTimeout(function(){pg.scrollIntoView({behavior:'smooth',block:'start'})},80)}
 if(a==='idea'){var ad=h.adm;ad.custom=ad.custom||[];ad.custom.push({name:String(cur.idea||'เกมใหม่จาก AI').slice(0,40),cat:2,age:'',desc:String(cur.note||cur.idea||'').slice(0,160),sk:[3,3,3,3,3,3],status:'draft'});h.saveAdm();msg('เก็บเป็นไอเดียเกมในคลังเกมแล้วค่ะ ทีมพัฒนาจะทำแม่แบบเพิ่มให้')}
 if(a==='noimg'){img=null;$('#gmImgW').innerHTML='';$('#gmFile').value=''}}

/* open from the agent chat or a game card */
function open(t){var h=H();h.adm.view='library';h.saveAdm();h.applyView();mount();if(t){$('#gmTxt').value=String(t).slice(0,600)}box.scrollIntoView({behavior:'smooth',block:'start'});if(t&&t.replace(/สร้างเกม(แบบ)?ใหม่|เกม(แบบ)?ใหม่|เพิ่มเกม/g,'').trim().length>8)design(t)}
function edit(c){open('');cur=K().clean(c,c);show('แก้เกม "'+cur.name+'" ได้เลยค่ะ พิมพ์สิ่งที่อยากเปลี่ยนแล้วกด ให้ AI แก้')}

function start(){if(!K()||!H()||!H().studio||!H().studio.kit)return;mount()}
window.TSKGM={open:open,edit:edit};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
