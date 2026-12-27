/* v86 — فتح الحالة من رابط/QR:  index.html#case=<معرّف الحالة>
   بعد تسجيل الدخول وتحميل البيانات بيفتح قسم الحالات وملف الحالة تلقائيًا. */
(function(){
'use strict';
function want(){var m=/[#&?]case=([^&]+)/.exec(String(location.hash||'')+'&'+String(location.search||''));try{return m?decodeURIComponent(m[1]):''}catch(e){return m?m[1]:''}}
var id=want();if(!id)return;
var tries=0,t=setInterval(function(){tries++;
  try{var logged=typeof session!=='undefined'&&session,L=typeof cases!=='undefined'?cases:[];
    if(logged&&L.length){var c=L.find(function(x){return String(x.id)===id||String(x.no)===id});
      clearInterval(t);
      if(!c){alert('الحالة اللي في الرابط مش موجودة في البيانات دي.');return}
      try{var b=[].slice.call(document.querySelectorAll('#nav button')).find(function(x){return (x.getAttribute('onclick')||'').indexOf("page('cases'")>=0});if(b)page('cases',b)}catch(e){}
      openDetail(c.id);try{history.replaceState(null,'',location.pathname+location.search.replace(/[?&]case=[^&]*/,''))}catch(e){}}}
  catch(e){}
  if(tries>1200)clearInterval(t)},1000);
})();
