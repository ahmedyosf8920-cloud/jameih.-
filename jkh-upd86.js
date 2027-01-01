/* v86 — تحديث الحالات: جنب كل حالة «تم التحديث» + التاريخ صغير تحتها، وتمييز اللي اتحدّث عن اللي لسه.
   دورة التحديث بتبدأ بزر «بدء تحديث الحالات»، والحالة بتتعلّم تلقائيًا لما تتعدّل وتتحفظ من استمارة الحالة، أو بزر «✔ تم التحديث». */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function C(){try{return (0,eval)("typeof cases!=='undefined'?cases:[]")}catch(e){return []}}
function who(){try{return (typeof session!=='undefined'&&session&&(session.name||session.username))||''}catch(e){return ''}}
function canEdit(){try{var u=(typeof session!=='undefined'&&session)||null;if(!u)return false;if(u.role==='مدير النظام')return true;return (u.permissions||[]).indexOf('cases')>=0||(u.permissions||[]).indexOf('cases_add')>=0}catch(e){return false}}
function today(){var d=new Date(),p=function(n){return (n<10?'0':'')+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function fmt(iso){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso||''));return m?m[3]+'/'+m[2]+'/'+m[1]:''}
function round(){window.EXTRA=window.EXTRA||{};var r=window.EXTRA.upd86;return r&&r.since?r:null}
function active(c){return !/مغلق|موقوف|مستغنى|استغنت|متوفى|مرفوض/.test(String(c.fileStatus||''))}
/* تاريخ آخر تحديث للحالة (للعرض) وهل هي «اتحدّثت» في الدورة الحالية */
function lastDate(c){var u=c&&c.upd&&c.upd.at?String(c.upd.at).slice(0,10):'';return /^\d{4}-\d{2}-\d{2}$/.test(u)?u:''}
function state(c){var r=round();if(!r)return {on:false,d:lastDate(c),isNew:false};
  var d=lastDate(c);if(d&&d>=r.since)return {on:true,d:d,isNew:false};
  var cr=String(c.created||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(cr)&&cr>=r.since)return {on:true,d:cr,isNew:true};
  return {on:false,d:d,isNew:false}}
function mark(c,on){if(!c)return;if(on){c.upd={at:new Date().toISOString(),by:who()}}else{delete c.upd}
  try{if(typeof save==='function')save()}catch(e){}}
function stats(){var L=C().filter(active),done=0;L.forEach(function(c){if(state(c).on)done++});return {total:L.length,done:done,left:L.length-done}}
var FILTER='all';
function startRound(){var r=round();
  if(!confirm((r?'هتبدأ دورة تحديث جديدة، وكل الحالات هتتحسب «لم تتحدّث» من النهارده.\n(تواريخ التحديث القديمة بتفضل ظاهرة).':'هتبدأ دورة تحديث للحالات من النهارده.\nأي حالة تتعدّل وتتحفظ (أو تعلّمها «تم التحديث») بتظهر محدّثة.')+'\nتكمل؟'))return;
  window.EXTRA=window.EXTRA||{};window.EXTRA.upd86={since:today(),by:who(),at:new Date().toISOString()};try{save()}catch(e){}FILTER='all';try{renderCases()}catch(e){}}
function endRound(){if(!confirm('إنهاء دورة التحديث؟ بيتشال التمييز والفلتر، وتواريخ التحديث بتفضل محفوظة في الحالات.'))return;
  if(window.EXTRA)delete window.EXTRA.upd86;try{save()}catch(e){}FILTER='all';try{renderCases()}catch(e){}}
function bar(){var t=$('caseTable');if(!t)return null;var b=$('upd86Bar');if(!b){b=document.createElement('div');b.id='upd86Bar';b.className='card';b.style.cssText='margin:8px 0';t.parentNode.insertBefore(b,t)}return b}
function drawBar(){var b=bar();if(!b)return;var r=round(),s=stats();
  if(!r){b.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>🔄 تحديث الحالات</b><small style="color:#587">ابدأ دورة تحديث عشان تظهر «تم التحديث» جنب كل حالة وتفرّق اللي اتحدّث عن اللي لسه.</small>'+(canEdit()?'<button class="primary" id="upd86Start">▶ بدء تحديث الحالات</button>':'')+'</div>';
    if($('upd86Start'))$('upd86Start').onclick=startRound;return}
  var pct=s.total?Math.round(s.done*100/s.total):0;
  b.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>🔄 تحديث الحالات</b><small>بدأ '+E(fmt(r.since))+'</small>'
   +'<span style="padding:2px 9px;border-radius:9px;background:#e7f6ec;color:#16864b;font-weight:bold">✔ تم التحديث: '+s.done+'</span>'
   +'<span style="padding:2px 9px;border-radius:9px;background:#fff1e0;color:#b85c00;font-weight:bold">⏳ لم يتحدّث: '+s.left+'</span><small>'+pct+'% من '+s.total+'</small>'
   +'<select id="upd86F"><option value="all">كل الحالات</option><option value="done">تم التحديث فقط</option><option value="left">لم تتحدّث فقط</option></select>'
   +(canEdit()?'<button class="secondary" id="upd86New">دورة جديدة</button><button class="secondary" id="upd86End">إنهاء</button>':'')+'</div>'
   +'<div style="height:8px;background:#eee;border-radius:6px;margin-top:8px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:#2fa04f"></div></div>';
  $('upd86F').value=FILTER;$('upd86F').onchange=function(){FILTER=this.value;try{renderCases()}catch(e){}};
  if($('upd86New'))$('upd86New').onclick=startRound;if($('upd86End'))$('upd86End').onclick=endRound}
function decorate(){var t=$('caseTable');if(!t)return;drawBar();var r=round(),shown=0,all=0;
  [].forEach.call(t.querySelectorAll('tbody tr'),function(tr){var ob=tr.querySelector('button[onclick^="openDetail("]');if(!ob)return;
    var m=/openDetail\('([^']+)'\)/.exec(ob.getAttribute('onclick'));if(!m)return;var c=C().find(function(x){return String(x.id)===m[1]});if(!c)return;all++;
    var st=state(c),nm=tr.children[1];
    if(nm&&!nm.querySelector('.upd86b')){var d=document.createElement('div');d.className='upd86b';d.style.cssText='margin-top:4px;line-height:1.25';
      if(r){if(st.on)d.innerHTML='<span style="display:inline-block;padding:1px 8px;border-radius:9px;background:#e7f6ec;color:#16864b;font-weight:bold;font-size:12px">✔ '+(st.isNew?'جديدة — تم التسجيل':'تم التحديث')+'</span><br><small style="color:#6a7d70;font-size:10.5px">'+E(fmt(st.d))+'</small>';
        else d.innerHTML='<span style="display:inline-block;padding:1px 8px;border-radius:9px;background:#fff1e0;color:#b85c00;font-weight:bold;font-size:12px">⏳ لم يتحدّث</span>'+(st.d?'<br><small style="color:#9a8a78;font-size:10.5px">آخر تحديث '+E(fmt(st.d))+'</small>':'')}
      else if(st.d)d.innerHTML='<small style="color:#6a7d70;font-size:10.5px">آخر تحديث '+E(fmt(st.d))+'</small>';
      if(d.innerHTML)nm.appendChild(d)}
    var ac=ob.parentNode;if(r&&canEdit()&&!ac.querySelector('.upd86a')){var b=document.createElement('button');b.className='secondary upd86a';b.style.cssText='font-size:12px;padding:4px 8px';
      b.textContent=st.on&&!st.isNew?'↩ إلغاء التحديث':(st.isNew?'':'✔ تم التحديث');
      if(b.textContent){b.onclick=function(){mark(c,!(st.on&&!st.isNew));try{renderCases()}catch(e){}};ac.appendChild(b)}}
    var vis=!r||FILTER==='all'||(FILTER==='done'?st.on:!st.on);tr.style.display=vis?'':'none';if(vis)shown++});
  if(r&&FILTER!=='all'&&$('upd86Bar')){var n=document.createElement('small');n.style.cssText='display:block;margin-top:6px;color:#587';n.textContent='معروض '+shown+' من '+all+' حالة (حسب البحث الحالي)';$('upd86Bar').appendChild(n)}}
/* تعليم تلقائي: لما استمارة الحالة تتحفظ على حالة موجودة */
function hookSave(){var f=window.saveCase;if(typeof f!=='function'||f.__u86)return;
  var w=function(e){var id='';try{id=$('cid').value}catch(x){}var r=f.apply(this,arguments);
    if(id){var c=C().find(function(x){return String(x.id)===String(id)});if(c){c.upd={at:new Date().toISOString(),by:who()};try{save()}catch(x){}try{if($('caseTable'))renderCases()}catch(x){}}}return r};
  w.__u86=true;window.saveCase=w}
function hookRender(){var rc=window.renderCases;if(typeof rc!=='function'||rc.__u86)return;
  var w=function(){var r=rc.apply(this,arguments);try{decorate()}catch(e){console.error(e)}return r};w.__u86=true;window.renderCases=w}
hookSave();hookRender();
window.JKHUpd86={state:state,mark:mark,stats:stats,startRound:startRound,round:round,setFilter:function(f){FILTER=f}};
})();
