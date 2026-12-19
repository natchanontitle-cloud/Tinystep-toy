/* Tiny Step Kids · game kit (games/gamekit.js)
 * New worksheet games without new code: a game is a small JSON "spec" that picks one of the templates below and sets
 * its numbers for each level (easy / medium / hard). The admin AI (agent/gamemaker.js) writes specs from a sample
 * sheet or a description; the admin previews them and approves before parents can see them.
 * Every template makes a new random puzzle from the page seed and puts the answer in .sol / .ans (answer key view).
 * Pictures come from the studio's picture pack (items), so sheets use the shop's own pictures only.
 *
 * Spec: {id:'cg_xxx', tpl:'ring'|'chain'|'optable'|'oddone', name, name_en, desc, desc_en, ins, ins_en,
 *        min (youngest age), age:'4–7 ปี', sk:[FM,EF,LG,LN,CR,SE 1–5], mc:'#hex', lv:[{easy},{medium},{hard}], status}
 */
(function(){
'use strict';
var clamp=function(v,a,b,d){v=Math.round(+v);return isFinite(v)?Math.max(a,Math.min(b,v)):d};
var LET='ABCDEFGH';
var ARW='<svg class="gk-ar" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 5h6M5 2.5L8 5 5 7.5" fill="none" stroke="#555" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function em(x){return '<span class="em">'+x[0]+'</span>'}

/* ---------- templates: each has defaults per level, a cleaner for AI numbers, and a renderer ---------- */
var TPL={};

/* ring: pictures sit on the corners of a shape; start at the arrow and write the letters in order */
TPL.ring={
 th:'ลำดับรอบรูปทรง',en:'Shape-ring sequence',
 about:'pictures on the corners of a polygon (3-8 corners); a key table gives each picture a letter A-H; start at the picture with the red arrow, go round in the arrow direction, write the letters in the boxes',
 params:'sides 3-8 (corners), keys sides-8 (pictures in the key table), n 2|4|6 (puzzles per page), dir "cw"|"ccw"|"mix"',
 def:[{sides:4,keys:5,n:4,dir:'cw'},{sides:5,keys:6,n:4,dir:'mix'},{sides:6,keys:8,n:6,dir:'mix'}],
 clean:function(p){var s=clamp(p.sides,3,8,5);return {sides:s,keys:clamp(p.keys,s,8,Math.min(8,s+1)),n:[2,4,6].indexOf(+p.n)>=0?+p.n:4,dir:['cw','ccw','mix'].indexOf(p.dir)>=0?p.dir:'mix'}},
 render:function(p,c){var r=c.r,key=c.sample(r,c.items,p.keys),out=[];
  var head='<table class="gk-key"><tr>'+key.map(function(x){return '<td>'+em(x)+'</td>'}).join('')+'</tr><tr>'+key.map(function(_,i){return '<th>'+LET[i]+'</th>'}).join('')+'</tr></table>';
  for(var q=0;q<p.n;q++){
   var idx=c.sample(r,key.map(function(_,i){return i}),p.sides),cw=p.dir==='cw'?true:p.dir==='ccw'?false:r()<.5,st=c.ri(r,0,p.sides-1);
   var pt=[];for(var i=0;i<p.sides;i++){var a=-Math.PI/2+i*2*Math.PI/p.sides;pt.push([50+38*Math.cos(a),50+38*Math.sin(a)])}
   var nx=(st+(cw?1:p.sides-1))%p.sides,A=pt[st],B=pt[nx],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
   var mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,ox=mx-50,oy=my-50,oL=Math.hypot(ox,oy)||1;ox=ox/oL*8;oy=oy/oL*8;
   var a0=[A[0]+ux*L*.22+ox,A[1]+uy*L*.22+oy],a1=[A[0]+ux*L*.48+ox,A[1]+uy*L*.48+oy];
   var f=function(v){return v.toFixed(1)};
   var svg='<svg viewBox="0 0 100 100" class="gk-rs" aria-hidden="true"><polygon points="'+pt.map(function(v){return f(v[0])+','+f(v[1])}).join(' ')+'" fill="none" stroke="#3a2b22" stroke-width="1.3" stroke-linejoin="round"/>'+
    '<line x1="'+f(a0[0])+'" y1="'+f(a0[1])+'" x2="'+f(a1[0])+'" y2="'+f(a1[1])+'" stroke="#d62f2f" stroke-width="1.2"/>'+
    '<path d="M'+f(a1[0])+','+f(a1[1])+' L'+f(a1[0]-ux*4-uy*2.4)+','+f(a1[1]-uy*4+ux*2.4)+' M'+f(a1[0])+','+f(a1[1])+' L'+f(a1[0]-ux*4+uy*2.4)+','+f(a1[1]-uy*4-ux*2.4)+'" stroke="#d62f2f" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>';
   var pics=pt.map(function(v,i){return '<span class="em gk-rp" style="left:'+f(v[0])+'%;top:'+f(v[1])+'%">'+key[idx[i]][0]+'</span>'}).join('');
   var ans=[];for(var k=0;k<p.sides;k++)ans.push(LET[idx[(st+(cw?k:p.sides-k))%p.sides]]);
   out.push('<div class="gk-rq"><div class="gk-ring">'+svg+pics+'</div><div class="gk-row">'+ans.map(function(a,i){return (i?ARW:'')+'<span class="gk-b"><span class="sol">'+a+'</span></span>'}).join('')+'</div></div>')}
  return head+'<div class="gk-rg'+(p.n>4?' gk-c3':'')+(p.sides>6?' gk-wide':'')+'">'+out.join('')+'</div>'}};

/* chain: a winding path of boxes; start number, then +/- steps; fill each empty box with the running result */
TPL.chain={
 th:'ทางเดินบวกลบเลข',en:'Number path',
 about:'a winding path of boxes; the first box has the start number, then boxes alternate an operation like +3 / -2 and an empty box for the running result; pictures decorate the free space',
 params:'steps 3-10 (operations in one path), lo 0-50 & hi 5-100 (all results stay between), smax 1-20 (biggest number in a step), ops any of "+","-","x" (x = times 2 or 3 only), n 1|2|4 (paths per page)',
 def:[{steps:4,lo:0,hi:10,smax:3,ops:['+','-'],n:2},{steps:6,lo:0,hi:20,smax:6,ops:['+','-'],n:2},{steps:8,lo:0,hi:50,smax:10,ops:['+','-','x'],n:2}],
 clean:function(p){var lo=clamp(p.lo,0,50,0),hi=clamp(p.hi,lo+5,200,Math.max(lo+10,20)),ops=(Array.isArray(p.ops)?p.ops:['+','-']).map(function(o){return o==='×'||o==='*'?'x':String(o)}).filter(function(o,i,a){return ['+','-','x'].indexOf(o)>=0&&a.indexOf(o)===i});
  var n=[1,2,4].indexOf(+p.n)>=0?+p.n:2;return {steps:clamp(p.steps,3,n===4?7:10,6),lo:lo,hi:hi,smax:clamp(p.smax,1,20,5),ops:ops.length?ops:['+','-'],n:n}},
 render:function(p,c){var r=c.r,W=p.n===4?5:6,H=p.n===1?9:p.n===4?6:8,len=2*p.steps+1,html=[];
  for(var q=0;q<p.n;q++){
   var path=null;for(var t=0;t<300&&!path;t++)path=walk(r,c,W,H,len);
   if(!path){path=[];for(var i=0;i<len;i++){var y=Math.floor(i/W);path.push([y%2?W-1-i%W:i%W,y])}}
   var v=c.ri(r,p.lo,Math.min(p.hi,p.lo+Math.max(3,Math.round((p.hi-p.lo)/2)))),cells=[{t:String(v),g:1}];
   for(var s=0;s<p.steps;s++){var opts=[];
    p.ops.forEach(function(o){for(var k=1;k<=p.smax;k++){var nv=o==='+'?v+k:o==='-'?v-k:(k>=2&&k<=3?v*k:NaN);if(nv>=p.lo&&nv<=p.hi&&!(o==='x'&&v===0))opts.push([o,k,nv])}});
    var ch=opts.length?c.pick(r,opts):['+',0,v];
    cells.push({t:(ch[0]==='x'?'×':ch[0]==='-'?'−':'+')+ch[1],op:1});v=ch[2];cells.push({t:String(v)})}
   /* crop the grid to the path, then make the boxes as big as the space allows */
   var x0=Math.min.apply(null,path.map(function(v){return v[0]})),y0=Math.min.apply(null,path.map(function(v){return v[1]}));
   path=path.map(function(v){return [v[0]-x0,v[1]-y0]});var gw=Math.max.apply(null,path.map(function(v){return v[0]}))+1,gh=Math.max.apply(null,path.map(function(v){return v[1]}))+1;
   var room=p.n===1?[80,100]:p.n===2?[38,96]:[38,46],sz=Math.min(room[0]/gw,room[1]/gh,p.n===1?11:8.5).toFixed(2);
   var used={};path.forEach(function(x){used[x[0]+','+x[1]]=1});
   var free=[];for(var y=0;y<gh;y++)for(var x=0;x<gw;x++)if(!used[x+','+y]&&!near(used,x,y))free.push([x,y]);
   var deco=c.sample(r,free,Math.min(3,free.length)).map(function(f,i){return '<span class="em gk-dc" style="grid-column:'+(f[0]+1)+';grid-row:'+(f[1]+1)+'">'+c.items[(q*3+i)%c.items.length][0]+'</span>'}).join('');
   html.push('<div class="gk-cw"><div class="gk-cg" style="--w:'+gw+';--h:'+gh+';--s:'+sz+'cqw;font-size:'+(sz*.5).toFixed(2)+'cqw">'+path.map(function(xy,i){var e=cells[i];return '<div class="gk-cc'+(e.op?' op':'')+(e.g?' st':'')+'" style="grid-column:'+(xy[0]+1)+';grid-row:'+(xy[1]+1)+'">'+(e.op||e.g?e.t:'<span class="sol">'+e.t+'</span>')+'</div>'}).join('')+deco+'</div></div>')}
  return '<div class="gk-cs gk-n'+p.n+'">'+html.join('')+'</div>'}};
function near(used,x,y){return used[(x+1)+','+y]||used[(x-1)+','+y]||used[x+','+(y+1)]||used[x+','+(y-1)]}
/* random path that never touches itself (only the previous box may be next to a box) */
function walk(r,c,W,H,len){var x=c.ri(r,0,Math.min(1,W-1)),y=0,p=[[x,y]],seen={},dir=[1,0],run=c.ri(r,2,3);seen[x+','+y]=1;
 while(p.length<len){var turn=run<=0,cands=[];
  var dirs=turn?[[0,1],[1,0],[-1,0]].filter(function(d){return !(d[0]===-dir[0]&&d[1]===-dir[1])&&!(d[0]===dir[0]&&d[1]===dir[1])}):[dir];
  if(turn&&dir[1]===1)dirs=[[1,0],[-1,0]];
  dirs.forEach(function(d){var nx=x+d[0],ny=y+d[1];if(nx<0||ny<0||nx>=W||ny>=H||seen[nx+','+ny])return;
   var bad=[[1,0],[-1,0],[0,1],[0,-1]].some(function(e){var ax=nx+e[0],ay=ny+e[1];return !(ax===x&&ay===y)&&seen[ax+','+ay]});if(!bad)cands.push(d)});
  if(!cands.length){if(!turn){run=0;continue}return null}
  var d=c.pick(r,cands);if(d[0]!==dir[0]||d[1]!==dir[1]){dir=d;run=dir[1]===1?c.ri(r,1,2):c.ri(r,2,4)}
  x+=d[0];y+=d[1];seen[x+','+y]=1;p.push([x,y]);run--}
 return p}

/* optable: a + / − / × table; fill the empty boxes */
TPL.optable={
 th:'ตารางคิดเลข',en:'Number table',
 about:'a table with numbers across the top and down the side and an operation in the corner; each box = side number (op) top number; some boxes are empty to fill',
 params:'op "+"|"-"|"x", size 2-6 (rows and columns), lo 0-20 & hi 1-30 (header numbers), blank 30-100 (percent of boxes to fill), n 1|2 (tables per page)',
 def:[{op:'+',size:3,lo:0,hi:5,blank:50,n:2},{op:'+',size:4,lo:1,hi:10,blank:70,n:2},{op:'x',size:5,lo:1,hi:10,blank:80,n:1}],
 clean:function(p){var op=p.op==='×'||p.op==='*'?'x':p.op;op=['+','-','x'].indexOf(op)>=0?op:'+';var lo=clamp(p.lo,0,20,1);
  return {op:op,size:clamp(p.size,2,6,4),lo:lo,hi:clamp(p.hi,lo+1,30,lo+9),blank:clamp(p.blank,30,100,60),n:+p.n===1?1:2}},
 render:function(p,c){var r=c.r,out=[];
  for(var q=0;q<p.n;q++){var nums=function(){var a=[];for(var v=p.lo;v<=p.hi;v++)a.push(v);return c.sample(r,a,Math.min(p.size,a.length)).sort(function(x,y){return x-y})};
   var top=nums(),side=nums();if(p.op==='-'){var mx=Math.max.apply(null,top);side=side.map(function(v){return v+mx})}
   var sym=p.op==='x'?'×':p.op==='-'?'−':'+',h='<table class="gk-ot"><tr><th class="cr"><span class="em">'+c.items[q%c.items.length][0]+'</span>'+sym+'</th>'+top.map(function(t){return '<th>'+t+'</th>'}).join('')+'</tr>';
   side.forEach(function(s){h+='<tr><th>'+s+'</th>'+top.map(function(t){var v=p.op==='x'?s*t:p.op==='-'?s-t:s+t;return '<td>'+(r()*100<p.blank?'<span class="sol">'+v+'</span>':v)+'</td>'}).join('')+'</tr>'});
   out.push(h+'</table>')}
  return '<div class="gk-os gk-n'+p.n+'">'+out.join('')+'</div>'}};

/* oddone: each row has the same picture except one; circle the odd one */
TPL.oddone={
 th:'หาภาพที่ไม่เหมือน',en:'Spot the odd one',
 about:'rows of pictures that are all the same except one; the child circles the different one. kind "pic" = a different picture, "flip" = the same picture turned to face the other way, "mix" = both',
 params:'rows 3-8, len 3-7 (pictures per row), kind "pic"|"flip"|"mix"',
 def:[{rows:5,len:4,kind:'pic'},{rows:6,len:5,kind:'mix'},{rows:7,len:6,kind:'flip'}],
 clean:function(p){return {rows:clamp(p.rows,3,8,6),len:clamp(p.len,3,7,5),kind:['pic','flip','mix'].indexOf(p.kind)>=0?p.kind:'mix'}},
 render:function(p,c){var r=c.r,rows=[];
  for(var i=0;i<p.rows;i++){var two=c.sample(r,c.items,2),odd=c.ri(r,0,p.len-1),k=p.kind==='mix'?(r()<.5?'pic':'flip'):p.kind,cells=[];
   for(var j=0;j<p.len;j++){var o=j===odd,x=o&&k==='pic'?two[1]:two[0];cells.push('<span class="gk-oc'+(o?' ans':'')+'"><span class="em"'+(o&&k==='flip'?' style="display:inline-block;transform:scaleX(-1)"':'')+'>'+x[0]+'</span></span>')}
   rows.push('<div class="gk-or"><b>'+(i+1)+'</b>'+cells.join('')+'</div>')}
  return '<div class="gk-od">'+rows.join('')+'</div>'}};

var CSS='.gk-key{border-collapse:collapse;margin:0 auto 1.5cqw;font-family:inherit}.gk-key td,.gk-key th{border:.35cqw solid #3a2b22;width:9cqw;text-align:center;padding:.4cqw}.gk-key td .em{font-size:6cqw}.gk-key td img{width:7cqw;height:7cqw;object-fit:contain}.gk-key th{font-size:4.6cqw;font-weight:500}'+
 '.gk-rg{display:grid;grid-template-columns:1fr 1fr;gap:1.5cqw 3cqw;flex:1;align-content:space-evenly}.gk-rg.gk-c3{gap:1cqw 3cqw}.gk-rq{display:flex;flex-direction:column;align-items:center;gap:1cqw}'+
 '.gk-ring{position:relative;width:30cqw;aspect-ratio:1}.gk-c3 .gk-ring{width:23cqw}.gk-rs{position:absolute;inset:0;width:100%;height:100%}.gk-rp{position:absolute;transform:translate(-50%,-50%);font-size:5.2cqw;line-height:1}.gk-c3 .gk-rp{font-size:4cqw}.gk-rp img{width:6.5cqw;height:6.5cqw}.gk-c3 .gk-rp img{width:5cqw;height:5cqw}'+
 '.gk-row{display:flex;align-items:center;flex-wrap:nowrap}.gk-b{width:5.6cqw;height:5.6cqw;border:.3cqw solid #3a2b22;display:grid;place-items:center;font-size:3.6cqw}.gk-c3 .gk-b,.gk-wide .gk-b{width:3.9cqw;height:3.9cqw;font-size:2.8cqw}.gk-ar{width:2.2cqw;height:2.2cqw;flex:none}'+
 '.gk-cs{display:grid;grid-template-columns:1fr 1fr;gap:2.4cqw;flex:1}.gk-cs.gk-n1{grid-template-columns:1fr}.gk-cw{border:.5cqw solid var(--mc);border-radius:1.5cqw;padding:2cqw;display:grid;place-items:center}'+
 '.gk-cg{display:grid;grid-template-columns:repeat(var(--w),var(--s));grid-template-rows:repeat(var(--h),var(--s))}'+
 '.gk-cc{border:.25cqw solid #3a2b22;margin:-.125cqw;display:grid;place-items:center;color:var(--mc);background:#fff}.gk-cc.st{font-weight:600}.gk-dc{display:grid;place-items:center;font-size:1.5em}.gk-dc img{width:85%;height:85%;object-fit:contain}'+
 '.gk-os{display:grid;gap:3cqw;flex:1;align-content:space-evenly;justify-items:center}.gk-ot{border-collapse:collapse;font-size:4cqw}.gk-ot th,.gk-ot td{border:.3cqw solid #3a2b22;width:9cqw;height:8cqw;text-align:center}.gk-ot th{background:#f3f7fb;color:var(--mc)}.gk-ot th.cr{font-size:3.4cqw}.gk-ot th.cr .em{display:block;font-size:4cqw}.gk-ot th.cr img{width:5cqw;height:5cqw;display:block;margin:auto}'+
 '.gk-od{display:flex;flex-direction:column;justify-content:space-evenly;flex:1}.gk-or{display:flex;align-items:center;gap:2.2cqw}.gk-or>b{width:4cqw;font-size:3.4cqw;color:var(--mc)}.gk-oc{width:10cqw;height:10cqw;display:grid;place-items:center;border-radius:50%;border:.35cqw solid transparent}.gk-oc .em{font-size:7cqw}.gk-oc img{width:8cqw;height:8cqw;object-fit:contain}.key .gk-oc.ans{border-color:#d62f2f}';
if(typeof document!=='undefined'){var s=document.createElement('style');s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}

/* ---------- spec cleaning: anything the AI sends is clamped to what the templates can draw ---------- */
var SKC=['FM','EF','LG','LN','CR','SE'];
function str(v,n){return String(v==null?'':v).replace(/[<>]/g,'').trim().slice(0,n)}
function clean(s,old){s=s||{};var t=TPL[s.tpl];if(!t)return null;var lv=Array.isArray(s.lv)?s.lv:[];
 var sk=Array.isArray(s.sk)&&s.sk.length===6?s.sk:SKC.map(function(k){return s.sk&&s.sk[k]});
 var min=clamp(s.min,3,15,4);
 return {id:old&&old.id||s.id&&/^cg_[a-z0-9]{3,12}$/.test(s.id)&&s.id||('cg_'+Math.random().toString(36).slice(2,8)),tpl:s.tpl,
  name:str(s.name,40)||t.th,name_en:str(s.name_en,40)||t.en,desc:str(s.desc,160),desc_en:str(s.desc_en,160),ins:str(s.ins,220)||str(s.desc,160)||t.th,ins_en:str(s.ins_en,220)||str(s.desc_en,160)||t.en,
  min:min,age:str(s.age,12)||(min+'–'+(min+4)+' ปี'),sk:sk.map(function(v){return clamp(v,1,5,2)}),mc:/^#[0-9a-f]{6}$/i.test(s.mc||'')?s.mc:'#3d7cc9',
  lv:[0,1,2].map(function(i){var p=lv[i]||lv[lv.length-1]||{},d=t.def[i],m={};Object.keys(d).forEach(function(k){m[k]=p[k]!=null?p[k]:d[k]});return t.clean(m)}),
  status:old&&old.status||['draft','test','ok'].indexOf(s.status)>=0&&s.status||'draft',src:str(s.src,8)||'ai',note:str(s.note,300),at:old&&old.at||Date.now()}}
function render(spec,c){var t=TPL[spec.tpl];if(!t)return '';var l=Math.max(0,Math.min(2,c.l|0));
 var items=c.items&&c.items.length?c.items:[['🍎'],['🐶'],['⭐'],['🚗'],['🌸'],['🐟'],['🎈'],['🍌']];
 return t.render(spec.lv[l],{r:c.r,items:items,ri:c.ri,pick:c.pick,sample:c.sample})}

/* the two games from Nat's sample sheets, rebuilt with our own layout and the shop's pictures */
var SEED=[
 clean({id:'cg_ring5',tpl:'ring',name:'ลำดับรอบรูปห้าเหลี่ยม',name_en:'Pentagon picture order',desc:'เริ่มที่ลูกศร เดินรอบรูปทรง แล้วเขียนตัวอักษรของภาพตามลำดับ',desc_en:'Start at the arrow, go round the shape and write each picture’s letter in order',
  ins:'ดูตารางว่าภาพไหนคือตัวอักษรอะไร เริ่มที่ภาพที่มีลูกศรสีแดง เดินไปตามทิศลูกศรรอบรูปทรง แล้วเขียนตัวอักษรลงในช่องตามลำดับ',ins_en:'Check which letter each picture has. Start at the picture with the red arrow, go round the shape in the arrow’s direction and write the letters in the boxes in order',
  min:4,age:'4–8 ปี',sk:[2,5,4,2,1,1],mc:'#c0563b',lv:[{sides:4,keys:5,n:4,dir:'cw'},{sides:5,keys:6,n:4,dir:'mix'},{sides:6,keys:8,n:6,dir:'mix'}],status:'ok',src:'seed'}),
 clean({id:'cg_path',tpl:'chain',name:'ทางเดินบวกลบเลข',name_en:'Plus-minus number path',desc:'เริ่มจากเลขแรก บวกหรือลบตามทาง แล้วเติมผลลัพธ์ทุกช่อง',desc_en:'Start from the first number, add or take away along the path and fill every box',
  ins:'เริ่มจากตัวเลขในช่องแรก ทำตามเครื่องหมายบวกหรือลบทีละช่องตามทางเดิน แล้วเขียนผลลัพธ์ลงในช่องว่างถัดไป',ins_en:'Start from the number in the first box. Follow the path, do each plus or minus step and write the answer in the next empty box',
  min:5,age:'5–9 ปี',sk:[2,4,5,1,1,1],mc:'#3d5aa8',lv:[{steps:4,lo:0,hi:10,smax:3,ops:['+','-'],n:2},{steps:6,lo:0,hi:20,smax:5,ops:['+','-'],n:2},{steps:8,lo:0,hi:30,smax:10,ops:['+','-'],n:2}],status:'ok',src:'seed'})];

/* text the AI reads to pick a template and its numbers */
function brief(){return Object.keys(TPL).map(function(k){var t=TPL[k];return '- tpl "'+k+'" ('+t.th+'): '+t.about+'. lv params: '+t.params+'. example lv: '+JSON.stringify(t.def)}).join('\n')}

var api={TPL:TPL,clean:clean,render:render,SEED:SEED,brief:brief};
if(typeof window!=='undefined')window.TSKGK=api;if(typeof module!=='undefined')module.exports=api;
})();
