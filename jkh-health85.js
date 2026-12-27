/* v85 — فحص صحة البيانات: ناقص/غلط/مكرر في ملفات الحالات، بتقرير وتصدير وفتح الحالة للتعديل */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function G(n){try{return (0,eval)('typeof '+n+"!=='undefined'?"+n+':[]')||[]}catch(e){return []}}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
var dig=function(v){return String(v==null?'':v).replace(/[٠-٩]/g,function(x){return '٠١٢٣٤٥٦٧٨٩'.indexOf(x)}).replace(/\D/g,'')};
function nidOk(v){var p=window.JKH73&&JKH73.parseNid;if(p)return !!p(v);var d=dig(v);return d.length===14&&(d[0]==='2'||d[0]==='3')}
function phoneOk(v){var d=dig(v);if(d.indexOf('0020')===0)d='0'+d.slice(4);else if(d.indexOf('20')===0&&d.length===12)d='0'+d.slice(2);return /^01[0125]\d{8}$/.test(d)}
function lastVisit(c){var best='';(c.visits||[]).forEach(function(v){var d=String(v&&v.date||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>best)best=d});return best}
var KINDS=[
 ['nid_missing','الرقم القومي ناقص','#b71c1c'],
 ['nid_bad','الرقم القومي غلط','#b71c1c'],
 ['nid_dup','رقم قومي مكرر على حالتين','#b71c1c'],
 ['phone_missing','الهاتف ناقص','#e65100'],
 ['phone_bad','الهاتف غلط','#e65100'],
 ['addr_missing','العنوان ناقص','#8d6e00'],
 ['members_missing','عدد الأفراد ناقص','#8d6e00'],
 ['social_missing','الحالة الاجتماعية ناقصة','#8d6e00'],
 ['visit_old','آخر زيارة أقدم من سنة','#1565c0'],
 ['visit_none','مفيش زيارة مسجّلة','#1565c0'],
 ['id_dup','نفس المعرّف مكرر (سجل مسجّل مرتين)','#b71c1c']
];
var KM={};KINDS.forEach(function(k){KM[k[0]]=k});
var S={res:null,filter:'',q:'',onlyActive:true};
function isActive(c){var f=String(c.fileStatus||c.status||'');return !/مغلق|موقوف|مستغنى|استغنت|متوفى|مرفوض/.test(f)}
function scan(){
  var L=G('cases'),out=[],nidMap={},idMap={},cut=new Date();cut.setFullYear(cut.getFullYear()-1);var cutS=cut.toISOString().slice(0,10);
  L.forEach(function(c){if(!c)return;var i=String(c.id);idMap[i]=(idMap[i]||0)+1;
    [c.nid,c.husbandNid,c.wifeNid].forEach(function(v){var d=dig(v);if(d.length===14){(nidMap[d]=nidMap[d]||[]).push(c)}})});
  L.forEach(function(c){if(!c)return;if(S.onlyActive&&!isActive(c))return;var p=[];
    var nids=[c.nid,c.husbandNid,c.wifeNid].filter(function(v){return dig(v)!==''});
    if(!nids.length)p.push('nid_missing');
    else if(nids.some(function(v){return !nidOk(v)}))p.push('nid_bad');
    if([c.nid,c.husbandNid,c.wifeNid].some(function(v){var d=dig(v);return d.length===14&&nidMap[d]&&nidMap[d].filter(function(o){return String(o.id)!==String(c.id)}).length>0}))p.push('nid_dup');
    var ph=[c.phone,c.phone2,c.mobile].filter(function(v){return dig(v)!==''});
    if(!ph.length)p.push('phone_missing');else if(!ph.some(phoneOk))p.push('phone_bad');
    if(!String(c.address||c.addr||c.area||'').trim())p.push('addr_missing');
    if(!(+c.members>0))p.push('members_missing');
    if(!String(c.social||'').trim())p.push('social_missing');
    var lv=lastVisit(c);if(!lv)p.push('visit_none');else if(lv<cutS)p.push('visit_old');
    if(idMap[String(c.id)]>1)p.push('id_dup');
    if(p.length)out.push({c:c,p:p})});
  var cnt={};KINDS.forEach(function(k){cnt[k[0]]=0});out.forEach(function(r){r.p.forEach(function(k){cnt[k]++})});
  return {rows:out,cnt:cnt,total:L.length,active:L.filter(function(c){return c&&(!S.onlyActive||isActive(c))}).length}}
function pct(a,b){return b?Math.round(a*100/b):100}
function exportCsv(rows){var h=['رقم الملف','الاسم','المشاكل','الهاتف','الرقم القومي'],cs=[h].concat(rows.map(function(r){return [r.c.no||'',r.c.name||'',r.p.map(function(k){return KM[k][1]}).join(' / '),r.c.phone||'',r.c.nid||r.c.husbandNid||'']}));
  var csv='\ufeff'+cs.map(function(x){return x.map(function(v){return '"'+String(v).replace(/"/g,'""')+'"'}).join(',')}).join('\r\n'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='تقرير-صحة-البيانات-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){try{a.remove()}catch(e){}},1500)}
function openCaseById(id){var c=G('cases').find(function(x){return String(x.id)===String(id)});if(!c)return;try{if(typeof page==='function'){var b=[].slice.call(document.querySelectorAll('#nav button')).find(function(x){return (x.getAttribute('onclick')||'').indexOf("page('cases'")>=0});if(b)page('cases',b)}}catch(e){}
  try{openCase(c)}catch(e){alert('افتح الحالة من قائمة المستفيدين: '+(c.name||''))}}
window.renderH85=function(){var h=host('h85Health');if(!h)return;
  if(!S.res)S.res=scan();var R=S.res,rows=R.rows.filter(function(r){return (!S.filter||r.p.indexOf(S.filter)>=0)&&(!S.q||(String(r.c.name||'')+' '+String(r.c.no||'')).indexOf(S.q)>=0)});
  var good=R.active-R.rows.filter(function(r){return r.p.some(function(k){return ['nid_missing','nid_bad','nid_dup','phone_missing','phone_bad','id_dup'].indexOf(k)>=0})}).length;
  h.innerHTML='<h2>🩺 فحص صحة البيانات</h2>'
  +'<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="primary" id="h85run">🔄 افحص دلوقتي</button>'
  +'<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="h85act"'+(S.onlyActive?' checked':'')+'> الحالات النشطة بس</label>'
  +'<input id="h85q" placeholder="بحث بالاسم أو الرقم" value="'+E(S.q)+'" style="max-width:200px"><button class="secondary" id="h85csv">⬇ تصدير CSV</button></div>'
  +'<div style="margin-top:8px">'+R.active+' حالة اتفحصت — بياناتها الأساسية (رقم قومي وهاتف) سليمة في <b style="color:#16864b">'+pct(good,R.active)+'%</b></div></div>'
  +'<div class="card" style="display:flex;gap:6px;flex-wrap:wrap">'+KINDS.map(function(k){var n=R.cnt[k[0]];return '<button class="'+(S.filter===k[0]?'primary':'secondary')+'" data-k="'+k[0]+'" style="border-right:4px solid '+k[2]+'">'+k[1]+' <b>'+n+'</b></button>'}).join('')+(S.filter?'<button class="secondary" data-k="">إلغاء الفلتر</button>':'')+'</div>'
  +(rows.length?'<div class="card"><small>'+rows.length+' حالة تحتاج مراجعة'+(rows.length>200?' (بيظهر أول 200 — ضيّق بالفلتر أو صدّر CSV)':'')+'</small>'+rows.slice(0,200).map(function(r){return '<div class="row" style="align-items:flex-start;gap:8px;padding:6px 0;border-top:1px solid #eee"><div style="flex:1"><b>'+E(r.c.name||'بدون اسم')+'</b> <small>رقم '+E(r.c.no||'—')+'</small><br>'+r.p.map(function(k){return '<span style="display:inline-block;margin:2px;padding:1px 7px;border-radius:9px;font-size:12px;color:#fff;background:'+KM[k][2]+'">'+KM[k][1]+'</span>'}).join('')+'</div><button class="secondary" data-o="'+E(String(r.c.id))+'">فتح للتعديل</button></div>'}).join('')+'</div>':'<div class="card">✅ مفيش حالات تحتاج مراجعة بالفلتر ده.</div>')
  +'<div class="notice" style="margin-top:8px"><small>الفحص للقراءة بس: مفيش بيانات بتتغيّر. «زيارة قديمة» معناها آخر زيارة في ملف الحالة أقدم من 12 شهر. تأكد إن الزيارات بتتسجّل في الملف.</small></div>';
  $('h85run').onclick=function(){S.res=null;window.renderH85()};
  $('h85act').onchange=function(){S.onlyActive=this.checked;S.res=null;window.renderH85()};
  $('h85q').oninput=function(){S.q=this.value.trim();var p=this.selectionStart;window.renderH85();var q=$('h85q');q.focus();try{q.setSelectionRange(p,p)}catch(e){}};
  $('h85csv').onclick=function(){exportCsv(rows)};
  [].forEach.call(h.querySelectorAll('[data-k]'),function(b){b.onclick=function(){S.filter=b.getAttribute('data-k')||'';window.renderH85()}});
  [].forEach.call(h.querySelectorAll('[data-o]'),function(b){b.onclick=function(){openCaseById(b.getAttribute('data-o'))}})};
window.JKHHealth85={scan:scan,state:S};
})();
