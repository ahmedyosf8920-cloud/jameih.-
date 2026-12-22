/* v80 — استيراد حالات من Excel (.xlsx) أو CSV داخل شاشة المراجعة بتاعة v79
   بدون أي مكتبة خارجية: قارئ xlsx بسيط (ZIP + XML) وقارئ CSV بيتعرف على الترميز (UTF-8 / windows-1256).
   .xls القديم مش مدعوم — احفظه xlsx أو csv. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function digits(s){return String(s||'').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[۰-۹]/g,function(c){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)})}
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}

/* ---------- ZIP ---------- */
function u16(b,o){return b[o]|(b[o+1]<<8)}function u32(b,o){return (b[o]|(b[o+1]<<8)|(b[o+2]<<16)|(b[o+3]<<24))>>>0}
function zipEntries(buf){
  var b=new Uint8Array(buf),i,eocd=-1;
  for(i=b.length-22;i>=Math.max(0,b.length-70000);i--){if(b[i]===0x50&&b[i+1]===0x4b&&b[i+2]===5&&b[i+3]===6){eocd=i;break}}
  if(eocd<0)throw new Error('الملف مش xlsx صالح');
  var n=u16(b,eocd+10),off=u32(b,eocd+16),out={};
  for(i=0;i<n;i++){if(u32(b,off)!==0x02014b50)break;
    var meth=u16(b,off+10),csz=u32(b,off+20),nl=u16(b,off+28),el=u16(b,off+30),cl=u16(b,off+32),lh=u32(b,off+42),
        name=new TextDecoder().decode(b.subarray(off+46,off+46+nl));
    out[name]={meth:meth,csz:csz,lh:lh};off+=46+nl+el+cl}
  out.__b=b;return out}
async function inflateRaw(data){
  if(typeof DecompressionStream==='undefined')throw new Error('المتصفح مش بيدعم فتح xlsx — احفظ الملف CSV وارفعه');
  var ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(data);w.close();
  return new Uint8Array(await new Response(ds.readable).arrayBuffer())}
async function zipRead(z,name){
  var e=z[name];if(!e)return null;var b=z.__b,o=e.lh,nl=u16(b,o+26),el=u16(b,o+28),ds=o+30+nl+el,raw=b.subarray(ds,ds+e.csz);
  if(e.meth===0)return new TextDecoder().decode(raw);
  if(e.meth===8)return new TextDecoder().decode(await inflateRaw(raw));
  throw new Error('ضغط غير مدعوم')}

/* ---------- XLSX ---------- */
function xml(s){return new DOMParser().parseFromString(s,'application/xml')}
function colIdx(ref){var m=/^([A-Z]+)/.exec(ref||'');if(!m)return 0;var n=0;for(var i=0;i<m[1].length;i++)n=n*26+m[1].charCodeAt(i)-64;return n-1}
function numStr(v){v=String(v).trim();if(/e/i.test(v)){var n=Number(v);if(isFinite(n))return n.toFixed(0)}return v}
async function readXlsx(buf){
  var z=zipEntries(buf),wb=await zipRead(z,'xl/workbook.xml');if(!wb)throw new Error('الملف مش xlsx صالح');
  var rels=await zipRead(z,'xl/_rels/workbook.xml.rels'),ss=[],sst=await zipRead(z,'xl/sharedStrings.xml');
  if(sst){xml(sst).querySelectorAll('si').forEach(function(si){var t='';si.querySelectorAll('t').forEach(function(x){if(!x.closest('rPh'))t+=x.textContent});ss.push(t)})}
  var rm={};if(rels)xml(rels).querySelectorAll('Relationship').forEach(function(r){rm[r.getAttribute('Id')]=r.getAttribute('Target')});
  var sheets=[];var shs=xml(wb).querySelectorAll('sheet');
  for(var k=0;k<shs.length;k++){var sh=shs[k],rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'),tg=rm[rid]||('worksheets/sheet'+(k+1)+'.xml');
    tg=tg.replace(/^\//,'');var path=/^xl\//.test(tg)?tg:'xl/'+tg,sx=await zipRead(z,path);if(!sx)continue;
    var rows=[];xml(sx).querySelectorAll('sheetData > row').forEach(function(r){var arr=[];
      r.querySelectorAll(':scope > c').forEach(function(c){var ix=colIdx(c.getAttribute('r')),t=c.getAttribute('t'),v=c.querySelector('v'),val='';
        if(t==='s'&&v)val=ss[+v.textContent]||'';else if(t==='inlineStr'){var is=c.querySelector('is');val=is?is.textContent:''}else if(t==='b')val=v&&v.textContent==='1'?'نعم':'لا';else if(v)val=(t==='str'||t==='e')?v.textContent:numStr(v.textContent);
        while(arr.length<ix)arr.push('');arr[ix]=String(val)});
      var rn=+r.getAttribute('r')||rows.length+1;while(rows.length<rn-1)rows.push([]);rows[rn-1]=arr});
    sheets.push({name:sh.getAttribute('name')||('ورقة '+(k+1)),rows:rows})}
  if(!sheets.length)throw new Error('مفيش أوراق في الملف');return sheets}

/* ---------- CSV ---------- */
function decodeText(buf){
  var b=new Uint8Array(buf);if(b[0]===0xEF&&b[1]===0xBB&&b[2]===0xBF)return new TextDecoder('utf-8').decode(b.subarray(3));
  if(b[0]===0xFF&&b[1]===0xFE)return new TextDecoder('utf-16le').decode(b.subarray(2));
  try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){}
  try{return new TextDecoder('windows-1256').decode(b)}catch(e){return new TextDecoder().decode(b)}}
function parseCsv(text){
  text=String(text||'').replace(/^﻿/,'');var first=text.split('\n').slice(0,5).join('\n'),del=',';
  var cnt={',':(first.match(/,/g)||[]).length,';':(first.match(/;/g)||[]).length,'\t':(first.match(/\t/g)||[]).length};
  if(cnt[';']>cnt[del])del=';';if(cnt['\t']>cnt[del])del='\t';
  var rows=[],row=[],cur='',q=false,i,ch;
  for(i=0;i<text.length;i++){ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
    else if(ch==='"')q=true;else if(ch===del){row.push(cur);cur=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cur);cur='';rows.push(row);row=[]}
    else cur+=ch}
  if(cur!==''||row.length){row.push(cur);rows.push(row)}
  return rows}

/* ---------- ربط الأعمدة ---------- */
var FIELDS=[['name','الاسم',/اسم|الاسم|name/i],['nid','الرقم القومي',/قومي|قومى|بطاق|رقم\s*وطني|nid|national/i],['phone','الهاتف',/تليفون|تلفون|هاتف|موبايل|محمول|جوال|phone|mobile|tel/i],['address','العنوان',/عنوان|address/i],['area','المنطقة / القرية',/منطق|قري|قرى|حي|مركز|area|village/i],['members','عدد الأفراد',/عدد|أفراد|افراد|فرد|members/i],['social','الحالة الاجتماعية',/اجتماع|social/i],['notes','ملاحظات',/ملاحظ|notes?/i]];
function guess(rows){
  var best=-1,bs=0,lim=Math.min(rows.length,12),i;
  for(i=0;i<lim;i++){var sc=0;(rows[i]||[]).forEach(function(c){c=String(c||'');FIELDS.forEach(function(f){if(f[2].test(c))sc++})});if(sc>bs){bs=sc;best=i}}
  var hdr=bs>=2?best:-1,map={},used={};
  if(hdr>=0){FIELDS.forEach(function(f){var h=rows[hdr];for(var c=0;c<h.length;c++){if(used[c])continue;var t=String(h[c]||'');
      if(f[0]==='name'&&/(زوج|زوجة|أب|اب|ام|أم|والد)/.test(t)&&!/^\s*(ال)?اسم\s*$/.test(t)&&/(زوج|والد)/.test(t))continue;
      if(f[2].test(t)){map[f[0]]=c;used[c]=1;break}}})}
  else{ // بدون عناوين: خمّن من المحتوى
    var smp=rows.slice(0,40),W=0;smp.forEach(function(r){W=Math.max(W,(r||[]).length)});
    for(var c=0;c<W;c++){var n14=0,ph=0,ar=0,sm=0,tot=0;smp.forEach(function(r){var v=digits((r||[])[c]||'').trim();if(!v)return;tot++;var d=v.replace(/\D/g,'');if(d.length===14)n14++;else if(/^0?1[0125]\d{8}$/.test(d))ph++;else if(/^\d{1,2}$/.test(v))sm++;else if(/[ء-ي]{2,}/.test(v))ar++});
      if(tot&&n14/tot>.5&&map.nid==null)map.nid=c;else if(tot&&ph/tot>.5&&map.phone==null)map.phone=c;else if(tot&&sm/tot>.6&&map.members==null)map.members=c;else if(tot&&ar/tot>.5){if(map.name==null)map.name=c;else if(map.address==null)map.address=c}}}
  return {hdr:hdr,map:map}}
function cleanPhone(v){var d=digits(v).replace(/\D/g,'');d=d.replace(/^20(?=1)/,'');if(/^1[0125]\d{8}$/.test(d))d='0'+d;return d}
function toRows(rows,hdr,map){
  var out=[];for(var i=hdr+1;i<rows.length;i++){var r=rows[i]||[];if(!r.some(function(x){return String(x||'').trim()}))continue;
    var g=function(k){return map[k]==null?'':String(r[map[k]]==null?'':r[map[k]]).trim()},nid=digits(g('nid')).replace(/\D/g,'');
    var o={name:g('name').replace(/\s+/g,' '),nid:nid,phone:cleanPhone(g('phone')),address:g('address'),area:g('area'),members:digits(g('members')).replace(/\D/g,'').slice(0,2),social:g('social'),notes:g('notes'),src:'excel',sel:null};
    if(!o.name&&!o.nid)continue;out.push(o)}
  return out}

/* ---------- الواجهة (بتتحط فوق صفحة استيراد v79) ---------- */
var S={sheets:null,si:0,hdr:0,map:{},file:'',err:''};
function sheetRows(){return S.sheets&&S.sheets[S.si]?S.sheets[S.si].rows:[]}
function paint(){
  var h=$('m79Imp'),old=$('xl80Card');if(old)old.remove();if(!h)return;
  var card=document.createElement('div');card.className='card';card.id='xl80Card';
  var rows=sheetRows(),W=0;rows.slice(0,60).forEach(function(r){W=Math.max(W,(r||[]).length)});
  var colOpts=function(sel){var o='<option value="">— مش موجود —</option>';for(var c=0;c<W;c++){var hv=S.hdr>=0&&rows[S.hdr]?String(rows[S.hdr][c]||''):'';o+='<option value="'+c+'"'+(sel===c?' selected':'')+'>'+(c+1)+(hv?' — '+E(hv.slice(0,24)):'')+'</option>'}return o};
  var h1='<h3 style="margin-top:0">📊 استيراد من Excel / CSV <span style="font-weight:normal;font-size:13px;color:#587">(أدق من الصورة)</span></h3>'
   +'<input type="file" id="xl80f" accept=".xlsx,.csv,.tsv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv">'
   +'<div style="font-size:12px;color:#587;margin-top:4px">ملفات xlsx وcsv. ملف .xls القديم احفظه xlsx أو csv الأول. الصفوف بتروح لجدول المراجعة تحت، ومفيش حاجة بتتسجل غير لما تضغط «استيراد».</div>';
  if(S.err)h1+='<div class="notice" style="background:#fdecea;color:#b71c1c;margin-top:8px">⚠ '+E(S.err)+'</div>';
  if(S.sheets){
    h1+='<div style="margin-top:8px;font-size:14px">الملف: <b>'+E(S.file)+'</b> — '+rows.length+' صف'
     +(S.sheets.length>1?' — الورقة: <select id="xl80sh">'+S.sheets.map(function(s,i){return '<option value="'+i+'"'+(i===S.si?' selected':'')+'>'+E(s.name)+'</option>'}).join('')+'</select>':'')+'</div>'
     +'<div style="margin-top:8px">صف العناوين: <select id="xl80h"><option value="-1"'+(S.hdr<0?' selected':'')+'>مفيش عناوين</option>'+rows.slice(0,15).map(function(r,i){return '<option value="'+i+'"'+(S.hdr===i?' selected':'')+'>صف '+(i+1)+' — '+E((r||[]).slice(0,3).join(' | ').slice(0,40))+'</option>'}).join('')+'</select></div>'
     +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-top:8px">'+FIELDS.map(function(f){return '<label style="font-size:13px">'+f[1]+(f[0]==='name'?' *':'')+'<br><select data-xf="'+f[0]+'" style="width:100%">'+colOpts(S.map[f[0]])+'</select></label>'}).join('')+'</div>'
     +'<div style="overflow:auto;margin-top:8px;max-height:160px;border:1px solid #cfe3d6;border-radius:8px"><table style="font-size:12px;min-width:500px"><tbody>'+rows.slice(Math.max(0,S.hdr),Math.max(0,S.hdr)+4).map(function(r){return '<tr>'+(r||[]).slice(0,10).map(function(x){return '<td>'+E(String(x).slice(0,22))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'
     +'<button class="primary" id="xl80go" style="margin-top:10px"'+(S.map.name==null?' disabled':'')+'>⬇ حوّل لجدول المراجعة</button>'}
  card.innerHTML=h1;
  var first=h.querySelector('.card');if(first)h.insertBefore(card,first);else h.appendChild(card);
  $('xl80f').onchange=function(){var f=this.files&&this.files[0];if(f)load(f)};
  if($('xl80sh'))$('xl80sh').onchange=function(){S.si=+this.value;var g=guess(sheetRows());S.hdr=g.hdr;S.map=g.map;paint()};
  if($('xl80h'))$('xl80h').onchange=function(){S.hdr=+this.value;var g=guess(sheetRows().slice(0));if(S.hdr>=0){var r2=sheetRows();var gg=guess(r2.slice(S.hdr));S.map=gg.hdr===0?gg.map:S.map}paint()};
  h.querySelectorAll('[data-xf]').forEach(function(sel){sel.onchange=function(){var k=sel.getAttribute('data-xf');if(sel.value==='')delete S.map[k];else S.map[k]=+sel.value;var g=$('xl80go');if(g)g.disabled=S.map.name==null}});
  if($('xl80go'))$('xl80go').onclick=apply}
async function load(f){
  S.err='';S.file=f.name;
  try{if(/\.xls$/i.test(f.name))throw new Error('ملف xls القديم مش مدعوم — افتحه في Excel واحفظه باسم xlsx أو csv');
    var buf=await f.arrayBuffer();
    if(/\.xlsx$/i.test(f.name)||(new Uint8Array(buf)[0]===0x50&&new Uint8Array(buf)[1]===0x4b))S.sheets=await readXlsx(buf);
    else S.sheets=[{name:'CSV',rows:parseCsv(decodeText(buf))}];
    S.si=0;var g=guess(sheetRows());S.hdr=g.hdr;S.map=g.map;
    if(S.sheets.length>1){var bi=0,bn=0;S.sheets.forEach(function(s,i){if(s.rows.length>bn){bn=s.rows.length;bi=i}});S.si=bi;g=guess(sheetRows());S.hdr=g.hdr;S.map=g.map}
    if(!sheetRows().length)throw new Error('الملف فاضي')}
  catch(e){S.sheets=null;S.err=(e&&e.message)||String(e)}
  paint()}
function apply(){
  var IM=window.JKHImp79&&JKHImp79.state;if(!IM)return;
  var rows=toRows(sheetRows(),S.hdr,S.map);
  if(!rows.length){tst('ما لقيتش صفوف فيها اسم');return}
  IM.rows=rows;IM.fileName=S.file;IM.ocrMsg='اتقرى '+rows.length+' صف من «'+S.file+'» — راجعهم قبل الاستيراد';
  if(typeof window.renderM79==='function')window.renderM79();tst(rows.length+' صف جاهزين للمراجعة')}

function install(){
  var orig=window.renderM79;if(typeof orig!=='function'||orig.__xl80)return;
  var w=function(){orig.apply(this,arguments);try{if(!( ((typeof session!=='undefined'&&session&&session.role)||'')==='متطوع'))paint()}catch(e){}};w.__xl80=1;window.renderM79=w}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
window.JKHXl80={readXlsx:readXlsx,parseCsv:parseCsv,decodeText:decodeText,guess:guess,toRows:toRows,state:S,load:load};
})();
