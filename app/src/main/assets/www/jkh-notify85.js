/* v85 — تنبيهات داخل البرنامج: رسالة شات جديدة / مهمة أو رسالة داخلية جديدة / طلب بوابة أو تبرع جديد.
   صوت + اهتزاز + شريط تنبيه + إشعار نظام (لو المتصفح أو تطبيق الأندرويد يدعمه).
   ملاحظة: بيشتغل والبرنامج مفتوح (حتى لو الشاشة في الخلفية بعض الوقت). التنبيه والبرنامج مقفول محتاج خدمة Firebase منفصلة. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
var ME=function(){try{return (typeof session!=='undefined'&&session&&(session.username||session.name))||''}catch(e){return ''}};
var KEY=function(){return 'jkh85_n_'+ME()};
function load(){try{return JSON.parse(localStorage.getItem(KEY())||'{}')}catch(e){return {}}}
function store(o){try{localStorage.setItem(KEY(),JSON.stringify(o))}catch(e){}}
var ST=load,CFG=function(){var s=ST();return {sound:s.sound!==false,vib:s.vib!==false,sys:s.sys!==false}};
var timer=null,busy=false,mem={};
function beep(){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;var a=new C(),o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=880;g.gain.value=.12;o.connect(g);g.connect(a.destination);o.start();setTimeout(function(){o.frequency.value=1175},120);setTimeout(function(){o.stop();a.close()},260)}catch(e){}}
function bar(title,body,go){var old=$('n85bar');if(old)old.remove();var d=document.createElement('div');d.id='n85bar';d.style.cssText='position:fixed;top:8px;left:8px;right:8px;z-index:99997;background:#1f4f8f;color:#fff;padding:10px 12px;border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer;font-size:14px';
  d.innerHTML='<b>'+E(title)+'</b><br><span style="opacity:.92">'+E(body)+'</span>';d.onclick=function(){d.remove();if(go)try{goPage(go)}catch(e){}};document.body.appendChild(d);setTimeout(function(){try{d.remove()}catch(e){}},9000)}
function notify(title,body,go,tag){var c=CFG();bar(title,body,go);
  if(c.sound)beep();if(c.vib&&navigator.vibrate)try{navigator.vibrate([120,80,120])}catch(e){}
  if(c.sys){try{if(window.JKHNative&&typeof JKHNative.notify==='function')JKHNative.notify(title,body)}catch(e){}
    try{if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification(title,{body:body,tag:tag||'jkh',dir:'rtl',lang:'ar'})}catch(e){}}}
function chatVisible(){var h=$('ch73Chat');return !!h&&h.offsetParent!==null&&!document.hidden}
async function chatTick(s){
  if(!window.JKHChat73||!window.__inboxCred)return;var me=window.__inboxCred.u;
  var r=await JKHChat73.call('chat_list',{p_after:s.chatAfter||0,p_rev:s.chatRev==null?-1:s.chatRev});
  if(!r||r.state&&r.state!=='active'){return}
  var msgs=r.msgs||[],max=msgs.length?Math.max.apply(null,msgs.map(function(m){return m.id})):(s.chatAfter||0);
  if(s.chatAfter==null||r.full){ // أول مرة أو تغيّر إعدادات الشات: بنثبّت نقطة البداية من غير تنبيه
    s.chatAfter=Math.max(max,s.chatAfter||0);s.chatRev=r.rev;return}
  var fresh=msgs.filter(function(m){return m.username!==me&&!m.deleted&&m.kind!=='system'});
  s.chatAfter=Math.max(max,s.chatAfter);s.chatRev=r.rev;
  if(fresh.length&&!chatVisible()){var l=fresh[fresh.length-1];notify('💬 '+(r.name||'مجتمع الخير للجميع'),(fresh.length>1?fresh.length+' رسائل جديدة — آخرها من ':'رسالة من ')+(l.display_name||l.username)+(l.body?': '+String(l.body).slice(0,60):(l.media_kind?' (مرفق)':'')),'ch73Chat','chat')}}
function tasksTick(s){var u=window.JKH73&&JKH73.unread?JKH73.unread():0,due=window.JKH73&&JKH73.dueTasks?JKH73.dueTasks().length:0;
  if(s.tasksN!=null&&u>s.tasksN)notify('📨 مهمة أو رسالة جديدة','عندك '+u+' غير مقروء في «المهام والرسائل»','t73Tasks','tasks');
  if(s.dueN!=null&&due>s.dueN)notify('⏰ مهمة مستحقة','عندك '+due+' مهمة موعدها النهارده أو فات','t73Tasks','due');
  s.tasksN=u;s.dueN=due}
function inboxTick(s){var b=window.__ib;if(!b)return;
  if(s.ibA!=null&&b.a>s.ibA)notify('📝 طلب تسجيل حالة جديد','فيه '+b.a+' طلب بانتظار الرد','applicantReview','ibA');
  if(s.ibN!=null&&b.n>s.ibN)notify('❤️ تبرع جديد بانتظار المراجعة','فيه '+b.n+' إيصال بانتظار المراجعة','donationReview','ibN');
  s.ibA=b.a;s.ibN=b.n}
async function tick(){if(busy||!ME())return;busy=true;var s=ST();
  try{try{await chatTick(s)}catch(e){}try{tasksTick(s)}catch(e){}try{inboxTick(s)}catch(e){}}finally{store(Object.assign(ST(),{chatAfter:s.chatAfter,chatRev:s.chatRev,tasksN:s.tasksN,dueN:s.dueN,ibA:s.ibA,ibN:s.ibN}));busy=false}}
function start(){if(timer)return;timer=setInterval(tick,40000);setTimeout(tick,6000);document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(tick,800)})}
function boot(){var t=setInterval(function(){if(ME()&&window.__inboxCred){clearInterval(t);start()}},2000)}
window.renderN85=function(){var h=host('n85Notify');if(!h)return;var c=CFG(),perm=('Notification' in window)?Notification.permission:'غير مدعوم';
  h.innerHTML='<h2>🔔 إعدادات التنبيهات</h2><div class="card"><div style="display:grid;gap:8px">'
  +'<label><input type="checkbox" id="n85s"'+(c.sound?' checked':'')+'> صوت عند وصول تنبيه</label>'
  +'<label><input type="checkbox" id="n85v"'+(c.vib?' checked':'')+'> اهتزاز</label>'
  +'<label><input type="checkbox" id="n85y"'+(c.sys?' checked':'')+'> إشعار على شريط الإشعارات (لو الجهاز يدعمه)</label>'
  +'<div><button class="primary" id="n85t">🔔 جرّب تنبيه</button> <button class="secondary" id="n85p">السماح بإشعارات المتصفح</button> <small>حالة الإذن: '+E(perm)+'</small></div></div></div>'
  +'<div class="card"><b>بيتنبّه لإيه:</b><br>• رسالة جديدة في شات «مجتمع الخير للجميع»<br>• مهمة أو رسالة داخلية جديدة، أو مهمة موعدها جه<br>• طلب تسجيل حالة أو إيصال تبرع جديد في البوابة<br><small>بيفحص كل 40 ثانية تقريبًا والبرنامج مفتوح.</small></div>'
  +'<div class="notice"><small><b>مهم:</b> التنبيه بيوصل والبرنامج مفتوح (أو في الخلفية لفترة قصيرة). لو البرنامج مقفول تمامًا أو الموبايل نايم، التنبيه مش هيوصل — ده محتاج خدمة Firebase Cloud Messaging منفصلة.</small></div>';
  function sv(){var s=ST();s.sound=$('n85s').checked;s.vib=$('n85v').checked;s.sys=$('n85y').checked;store(s)}
  ['n85s','n85v','n85y'].forEach(function(i){$(i).onchange=sv});
  $('n85t').onclick=function(){notify('🔔 تجربة تنبيه','لو شفت الرسالة دي وسمعت الصوت يبقى التنبيهات شغّالة','n85Notify','test')};
  $('n85p').onclick=function(){try{Notification.requestPermission().then(function(){window.renderN85()})}catch(e){alert('الجهاز ده ما بيدعمش إشعارات المتصفح')}}};
window.JKHNotify85={tick:tick,notify:notify,state:ST};boot();
})();
