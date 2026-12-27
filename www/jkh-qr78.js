/* v78 — (1) مُولّد QR داخلي (بدون مكتبات)  (2) إيصال تبرع PDF مرقّم بـQR للتحقق + شكر واتساب + كشف سنوي للمتبرع
         (3) مسح كارنيه المستفيد لتسجيل الاستلام داخل الكشف  (4) كشف تكرار الحالات بالاسم المتشابه + تنبيه وقت التسجيل
   إضافة فقط: لا يغيّر ولا يحذف أي وظيفة موجودة. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var X=function(){window.EXTRA=window.EXTRA||{};return window.EXTRA};
var uid=function(){return (crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random()};
var ORG='جمعية الخير للجميع';
var DEFAULT_PUBLIC='https://ahmedyosf8920-cloud.github.io/jameih.-/';
function G(n){try{switch(n){case 'cases':return typeof cases!=='undefined'?cases:[];case 'donations':return typeof donations!=='undefined'?donations:[]}}catch(e){}return[]}
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
function ovl(html,id,wide){var old=$(id);if(old)old.remove();var o=document.createElement('div');o.id=id;
  o.style.cssText='position:fixed;inset:0;background:#0009;z-index:100003;display:flex;justify-content:center;align-items:flex-start;padding:3vh 10px;overflow:auto';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:'+(wide||620)+'px;direction:rtl;padding:14px;margin:auto 0">'+html+'</div>';document.body.appendChild(o);return o}
function printHtml(html,title){
  if(window.JKHNative&&typeof JKHNative.printHtml==='function'){try{JKHNative.printHtml(html,title);return}catch(e){}}
  var f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;width:0;height:0;border:0';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){var w=window.open('');w.document.write(html);w.document.close()}setTimeout(function(){f.remove()},4000)},600)}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000)}

/* =====================================================================
   1) مُولّد QR (وضع البايت، تصحيح أخطاء M، إصدارات 1–9 = حتى 180 بايت)
   ===================================================================== */
var QR=(function(){
  var EXP=[],LOG=[],i0;for(i0=0;i0<512;i0++)EXP[i0]=0;for(i0=0;i0<256;i0++)LOG[i0]=0;
  (function(){var x=1;for(var i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}for(i=255;i<512;i++)EXP[i]=EXP[i-255]})();
  function mul(a,b){return a&&b?EXP[LOG[a]+LOG[b]]:0}
  function rsGen(n){var g=[1];for(var i=0;i<n;i++){var ng=[],j;for(j=0;j<=g.length;j++)ng[j]=0;for(j=0;j<g.length;j++){ng[j]^=g[j];ng[j+1]^=mul(g[j],EXP[i])}g=ng}return g}
  function rsRem(data,n){var g=rsGen(n),r=[],i;for(i=0;i<n;i++)r[i]=0;
    data.forEach(function(b){var f=b^r[0];r.shift();r.push(0);if(f)for(var k=0;k<n;k++)r[k]^=mul(g[k+1],f)});return r}
  var V=[null,{ec:10,b:[[1,16]]},{ec:16,b:[[1,28]]},{ec:26,b:[[1,44]]},{ec:18,b:[[2,32]]},{ec:24,b:[[2,43]]},{ec:16,b:[[4,27]]},{ec:18,b:[[4,31]]},{ec:22,b:[[2,38],[2,39]]},{ec:22,b:[[3,36],[2,37]]}];
  var AL=[[],[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46]];
  function dataCw(v){return V[v].b.reduce(function(s,x){return s+x[0]*x[1]},0)}
  function utf8(s){var o=[];s=unescape(encodeURIComponent(String(s)));for(var i=0;i<s.length;i++)o.push(s.charCodeAt(i));return o}
  function bit(x,i){return ((x>>>i)&1)!==0}
  function build(text){
    var bytes=utf8(text),v=1;
    while(v<=9&&(4+8+8*bytes.length)>dataCw(v)*8)v++;
    if(v>9)throw new Error('النص أطول من سعة الـQR (180 حرفًا)');
    var bits=[];function put(val,len){for(var i=len-1;i>=0;i--)bits.push((val>>>i)&1)}
    put(4,4);put(bytes.length,8);bytes.forEach(function(b){put(b,8)});
    var cap=dataCw(v)*8;put(0,Math.min(4,cap-bits.length));while(bits.length%8)bits.push(0);
    var data=[];for(var i=0;i<bits.length;i+=8){var b=0;for(var k=0;k<8;k++)b=(b<<1)|bits[i+k];data.push(b)}
    for(var pad=0xEC;data.length<dataCw(v);pad^=0xEC^0x11)data.push(pad);
    var blocks=[],pos=0;V[v].b.forEach(function(g){for(var n=0;n<g[0];n++){blocks.push(data.slice(pos,pos+g[1]));pos+=g[1]}});
    var ecs=blocks.map(function(bl){return rsRem(bl,V[v].ec)});
    var out=[],maxd=Math.max.apply(null,blocks.map(function(b){return b.length}));
    for(i=0;i<maxd;i++)blocks.forEach(function(bl){if(i<bl.length)out.push(bl[i])});
    for(i=0;i<V[v].ec;i++)ecs.forEach(function(e){out.push(e[i])});
    var size=17+4*v,M=[],F=[],y,x;
    for(y=0;y<size;y++){M.push([]);F.push([]);for(x=0;x<size;x++){M[y].push(false);F[y].push(false)}}
    function setF(x,y,d){if(x>=0&&y>=0&&x<size&&y<size){M[y][x]=d;F[y][x]=true}}
    for(i=0;i<size;i++){setF(6,i,i%2===0);setF(i,6,i%2===0)}
    function finder(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy));setF(cx+dx,cy+dy,d!==2&&d!==4)}}
    finder(3,3);finder(size-4,3);finder(3,size-4);
    var al=AL[v],last=al.length-1;
    al.forEach(function(ax,ia){al.forEach(function(ay,ib){
      if((ia===0&&ib===0)||(ia===0&&ib===last)||(ia===last&&ib===0))return;
      for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)setF(ax+dx,ay+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)})});
    function fmt(m,mask){var d=mask,r=d<<10;for(var k=14;k>=10;k--)if((r>>>k)&1)r^=0x537<<(k-10);var bs=((d<<10)|r)^0x5412,j;
      for(j=0;j<=5;j++)m.set(8,j,bit(bs,j));m.set(8,7,bit(bs,6));m.set(8,8,bit(bs,7));m.set(7,8,bit(bs,8));
      for(j=9;j<15;j++)m.set(14-j,8,bit(bs,j));
      for(j=0;j<8;j++)m.set(size-1-j,8,bit(bs,j));for(j=8;j<15;j++)m.set(8,size-15+j,bit(bs,j));m.set(8,size-8,true)}
    // حجز مناطق الصيغة والإصدار
    var dummy={set:setF};fmt(dummy,0);
    if(v>=7){var rem=v;for(i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1F25);var vb=(v<<12)|rem;
      for(i=0;i<18;i++){var a=size-11+i%3,b2=Math.floor(i/3);setF(a,b2,bit(vb,i));setF(b2,a,bit(vb,i))}}
    // وضع البيانات
    var idx=0;
    for(var right=size-1;right>=1;right-=2){if(right===6)right=5;
      for(var vert=0;vert<size;vert++)for(var j=0;j<2;j++){var xx=right-j,up=((right+1)&2)===0,yy=up?size-1-vert:vert;
        if(!F[yy][xx]&&idx<out.length*8){M[yy][xx]=bit(out[idx>>>3],7-(idx&7));idx++}}}
    function masked(mask){var m=M.map(function(r){return r.slice()});
      for(var yy2=0;yy2<size;yy2++)for(var xx2=0;xx2<size;xx2++){if(F[yy2][xx2])continue;var inv;
        switch(mask){case 0:inv=(xx2+yy2)%2===0;break;case 1:inv=yy2%2===0;break;case 2:inv=xx2%3===0;break;case 3:inv=(xx2+yy2)%3===0;break;
          case 4:inv=(Math.floor(xx2/3)+Math.floor(yy2/2))%2===0;break;case 5:inv=xx2*yy2%2+xx2*yy2%3===0;break;
          case 6:inv=(xx2*yy2%2+xx2*yy2%3)%2===0;break;default:inv=((xx2+yy2)%2+xx2*yy2%3)%2===0}
        if(inv)m[yy2][xx2]=!m[yy2][xx2]}
      fmt({set:function(x3,y3,d){m[y3][x3]=d}},mask);return m}
    function penalty(m){var p=0,r,c,k;
      function lines(get){var s=0;for(var a=0;a<size;a++){var run=1,str='';for(var b=0;b<size;b++){var cur=get(a,b);str+=cur?'1':'0';
          if(b>0&&cur===get(a,b-1)){run++;if(run===5)s+=3;else if(run>5)s++}else run=1}
        var q;q=str.indexOf('10111010000');while(q>=0){s+=40;q=str.indexOf('10111010000',q+1)}q=str.indexOf('00001011101');while(q>=0){s+=40;q=str.indexOf('00001011101',q+1)}}return s}
      p+=lines(function(a,b){return m[a][b]})+lines(function(a,b){return m[b][a]});
      for(r=0;r<size-1;r++)for(c=0;c<size-1;c++){var t=m[r][c];if(t===m[r][c+1]&&t===m[r+1][c]&&t===m[r+1][c+1])p+=3}
      var dark=0;for(r=0;r<size;r++)for(c=0;c<size;c++)if(m[r][c])dark++;k=Math.ceil(Math.abs(dark*20-size*size*10)/(size*size))-1;p+=Math.max(0,k)*10;return p}
    var best=null,bp=1e9;for(var mk=0;mk<8;mk++){var mm=masked(mk),pp=penalty(mm);if(pp<bp){bp=pp;best=mm}}
    return {size:size,version:v,m:best};
  }
  function canvas(text,px,opt){opt=opt||{};var q=build(text),quiet=opt.quiet==null?4:opt.quiet,n=q.size+quiet*2,sc=Math.max(1,Math.floor((px||260)/n));
    var c=document.createElement('canvas');c.width=c.height=n*sc;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
    for(var r=0;r<q.size;r++)for(var k=0;k<q.size;k++)if(q.m[r][k])x.fillRect((k+quiet)*sc,(r+quiet)*sc,sc,sc);return c}
  function svg(text,px){var q=build(text),n=q.size+8,d='';for(var r=0;r<q.size;r++)for(var k=0;k<q.size;k++)if(q.m[r][k])d+='M'+(k+4)+' '+(r+4)+'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+n+' '+n+'" width="'+(px||200)+'" height="'+(px||200)+'" shape-rendering="crispEdges"><rect width="'+n+'" height="'+n+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}
  return {build:build,canvas:canvas,svg:svg}
})();

/* ---------- بناء ملف PDF من صور JPEG ---------- */
function buildPdf(pages,pw,ph){
  var parts=[],off=0,xref=[];
  function latin(s){var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u}
  function push(s){var b=typeof s==='string'?latin(s):s;parts.push(b);off+=b.length}
  function obj(id,body){xref[id]=off;push(id+' 0 obj\n'+body+'\nendobj\n')}
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  var kids=pages.map(function(_,i){return (3+3*i)+' 0 R'}).join(' ');obj(2,'<< /Type /Pages /Kids ['+kids+'] /Count '+pages.length+' >>');
  pages.forEach(function(p,i){var pid=3+3*i,cid=pid+1,iid=pid+2,cs='q '+pw+' 0 0 '+ph+' 0 0 cm /Im0 Do Q';
    obj(pid,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im0 '+iid+' 0 R >> >> /Contents '+cid+' 0 R >>');
    obj(cid,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
    xref[iid]=off;push(iid+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+p.w+' /Height '+p.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.bytes.length+' >>\nstream\n');
    push(p.bytes);push('\nendstream\nendobj\n')});
  var n=3+3*pages.length,xo=off,t='xref\n0 '+n+'\n0000000000 65535 f \n';
  for(var i=1;i<n;i++)t+=('0000000000'+xref[i]).slice(-10)+' 00000 n \n';
  push(t+'trailer\n<< /Size '+n+' /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'})}
function canvasBytes(c){var u=c.toDataURL('image/jpeg',.92).split(',')[1],b=atob(u),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return {bytes:a,w:c.width,h:c.height}}
function pdfFromCanvases(cs,pw,ph){return buildPdf(cs.map(canvasBytes),pw||420,ph||595)}
function loadImg(src){return new Promise(function(res){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){res(null)};i.src=src})}
function money(n){return (+n||0).toLocaleString('ar-EG')}
function publicBase(){var b=window.JKH_PUBLIC_URL||(/^https?:/.test(location.protocol)?location.href.replace(/[?#].*$/,'').replace(/[^\/]*$/,''):'');return b||DEFAULT_PUBLIC}
function verifyUrl(d){if(!d||!d.officialNo)return '';var u=new URL('verify.html',publicBase());u.searchParams.set('no',d.officialNo);u.searchParams.set('c',d.officialCode||'');return u.href}

/* =====================================================================
   2) إيصال التبرع PDF بـQR + شكر واتساب
   ===================================================================== */
function bcred(){var c=window.__inboxCred||{};return {p_u:c.u,p_p:c.p}}
async function ensureOfficial(d){
  if(!d||d.officialNo||!(+d.amount>0))return;
  try{var s=(typeof sb!=='undefined'&&sb)||window.sb;if(!s||!bcred().p_u)return;
    var r=await s.rpc('receipt_issue',Object.assign(bcred(),{p_donation_id:d.id,p_amount:+d.amount,p_donor:d.donor||'',p_date:/^\d{4}-\d{2}-\d{2}$/.test(d.date)?d.date:new Date().toLocaleDateString('en-CA')}));
    if(r.error)throw r.error;d.officialNo=r.data.no;d.officialCode=r.data.code;persist()}
  catch(e){tst('تعذر إصدار رقم رسمي (الإيصال هيتطبع بدون QR): '+((e&&e.message)||e))}
}
async function receiptCanvas(d){
  var W=1050,H=1490,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.strokeStyle='#16864b';x.lineWidth=8;x.strokeRect(20,20,W-40,H-40);x.lineWidth=2;x.strokeRect(36,36,W-72,H-72);
  var lg=window.JKH_LOGO?await loadImg(window.JKH_LOGO):null;if(lg){var h=150,w=lg.width*h/lg.height;x.drawImage(lg,(W-w)/2,70,w,h)}
  x.direction='rtl';x.textAlign='center';x.fillStyle='#11663a';x.font='bold 46px Tahoma,Arial,sans-serif';x.fillText(ORG,W/2,285);
  x.fillStyle='#222';x.font='bold 38px Tahoma,Arial,sans-serif';x.fillText('إيصال استلام تبرع',W/2,350);
  x.strokeStyle='#cfe3d6';x.lineWidth=2;x.beginPath();x.moveTo(110,385);x.lineTo(W-110,385);x.stroke();
  var cash=!(d.kind==='عيني'&&!(+d.amount>0));
  var rows=[['رقم الإيصال',String(d.receipt||d.no||'')],['التاريخ',String(d.date||'')],['استلمنا من',String(d.donor||'')],['نوع التبرع',(d.kind||'')+(d.method?' — '+d.method:'')],
    ['القيمة',cash?money(d.amount)+' جنيه مصري':'تبرع عيني'],['البيان',String(d.description||'-')]];
  if(d.project)rows.push(['مخصص لـ',String(d.project)]);if(d.officialNo)rows.push(['الرقم الرسمي',d.officialNo]);
  x.textAlign='right';var y=450;
  rows.forEach(function(r){x.fillStyle='#587';x.font='30px Tahoma,Arial,sans-serif';x.fillText(r[0]+':',W-100,y);x.fillStyle='#111';x.font='bold 32px Tahoma,Arial,sans-serif';
    var t=r[1];while(x.measureText(t).width>560&&t.length>4)t=t.slice(0,-2);if(t!==r[1])t+='…';x.fillText(t,W-330,y);y+=(rows.length>7?58:64)});
  if(cash){x.fillStyle='#e8f5ec';x.fillRect(100,y+10,W-200,92);x.strokeStyle='#16864b';x.lineWidth=2;x.strokeRect(100,y+10,W-200,92);x.fillStyle='#11663a';x.textAlign='center';x.font='bold 46px Tahoma,Arial,sans-serif';x.fillText(money(d.amount)+' ج.م',W/2,y+74)}
  var qy=1085,u=verifyUrl(d);
  if(u){var qc=QR.canvas(u,270);x.drawImage(qc,100,qy,270,270);x.textAlign='right';x.fillStyle='#111';x.font='bold 30px Tahoma,Arial,sans-serif';x.fillText('تحقق من صحة هذا الإيصال',W-100,qy+60);
    x.fillStyle='#587';x.font='26px Tahoma,Arial,sans-serif';x.fillText('امسح الرمز بكاميرا الموبايل،',W-100,qy+112);x.fillText('أو افتح الرابط وأدخل رقم الإيصال والرمز:',W-100,qy+152);
    x.fillStyle='#111';x.font='bold 30px Tahoma,Arial,sans-serif';x.fillText('الرقم: '+d.officialNo+'    الرمز: '+(d.officialCode||''),W-100,qy+212);
    x.direction='ltr';x.textAlign='right';x.fillStyle='#587';x.font='20px Arial,sans-serif';var us=u.replace(/^https?:\/\//,'');x.fillText(us.length>54?us.slice(0,54)+'…':us,W-100,qy+255);x.direction='rtl'}
  else{x.textAlign='center';x.fillStyle='#b26a00';x.font='26px Tahoma,Arial,sans-serif';x.fillText('إيصال داخلي — بدون رقم رسمي للتحقق',W/2,qy+120)}
  x.textAlign='right';x.fillStyle='#587';x.font='26px Tahoma,Arial,sans-serif';x.fillText('المستلم: '+(d.by||''),W-100,H-110);x.fillText('التوقيع: ....................',W-100,H-65);
  x.textAlign='center';x.fillStyle='#11663a';x.font='bold 28px Tahoma,Arial,sans-serif';x.fillText('جزاكم الله خيرًا وبارك في مالكم',W/2-150,H-65);
  return c}
async function receiptPdf(d){await ensureOfficial(d);return pdfFromCanvases([await receiptCanvas(d)],420,595)}
function digitsPhone(raw){var p=String(raw||'').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/\D/g,'');if(/^0[0-9]{10}$/.test(p))p='2'+p;if(/^1[0-9]{9}$/.test(p))p='20'+p;return p.length>=11?p:''}
function donorPhone(d){var p=d.donorPhone||'';if(p)return p;try{var l=X().donors||[],nm=function(s){return String(s||'').trim()},m=l.find(function(y){return d.donorId&&y.id===d.donorId})||l.find(function(y){return nm(y.name)===nm(d.donor)});return (m&&m.phone)||''}catch(e){return ''}}
function thankText(d){var u=verifyUrl(d),cash=!(d.kind==='عيني'&&!(+d.amount>0));
  return ['السلام عليكم ورحمة الله '+(d.donor||'')+'،','معك '+ORG+'.',cash?'نشكركم على تبرعكم الكريم بمبلغ '+money(d.amount)+' جنيه، ومرفق إيصال الاستلام (PDF).':'نشكركم على تبرعكم الكريم، ومرفق إيصال الاستلام (PDF).','',
    '🧾 رقم الإيصال: '+(d.receipt||d.no||'')].concat(u?['🔖 الرقم الرسمي: '+d.officialNo+' (رمز التحقق: '+d.officialCode+')','🔗 للتحقق من صحة الإيصال: '+u,'(أو امسح رمز QR الموجود أسفل الإيصال)']:[]).concat(['','جعله الله في ميزان حسناتكم، وجزاكم الله خيرًا.']).join('\n')}
async function shareFile(blob,fname,text,phone){
  var f=new File([blob],fname,{type:blob.type});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:text,title:fname});return 'shared'}}catch(e){if(e&&e.name==='AbortError')return 'cancel'}
  dl(blob,fname);var p=digitsPhone(phone),url='https://wa.me/'+(p||'')+'?text='+encodeURIComponent(text);
  try{if(typeof window.waLink==='function'&&p)window.waLink(p,text);else window.open(url,'_blank')}catch(e){}
  tst('اتنزّل ملف الـPDF. اتفتح واتساب بالرسالة — أرفق الملف من التنزيلات.');return 'download'}
async function doReceipt(d,mode,phone){
  try{var b=await receiptPdf(d),name='receipt-'+String(d.receipt||d.no||'x').replace(/[^\w\-]/g,'_')+'.pdf';
    if(mode==='share')return await shareFile(b,name,thankText(d),phone||donorPhone(d));dl(b,name);return 'download'}
  catch(e){alert('تعذر إنشاء الإيصال: '+((e&&e.message)||e))}}
function lastDonation(){var id=window.__q78Last,l=G('donations');var d=id&&l.find(function(x){return x.id===id});
  if(d)return d;var t=$('rcTx');if(t){var m=(t.value||'').match(/رقم الإيصال:\s*(\S+)/);if(m)return l.find(function(x){return String(x.receipt||x.no)===m[1]})}return null}
function decorateReceiptDialog(){
  var t=$('rcTx');if(!t||t.parentNode.querySelector('[data-q78]'))return;var d=lastDonation();if(!d)return;
  var box=document.createElement('div');box.setAttribute('data-q78','1');box.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px';
  box.innerHTML='<button type="button" class="secondary" style="flex:1" data-q78-pdf>📄 إيصال PDF بـQR</button><button type="button" class="primary" style="flex:2" data-q78-th>🙏 شكر + إرسال الـPDF</button>';
  var anchor=t.closest('.field')||t;anchor.parentNode.insertBefore(box,anchor.nextSibling);
  box.querySelector('[data-q78-pdf]').onclick=function(){doReceipt(d,'dl')};
  box.querySelector('[data-q78-th]').onclick=function(){var ph=$('rcPh')?$('rcPh').value:'';var t2=$('rcTx')?$('rcTx').value:thankText(d);
    receiptPdf(d).then(function(b){return shareFile(b,'receipt-'+String(d.receipt||d.no||'x').replace(/[^\w\-]/g,'_')+'.pdf',/المرفق|مرفق/.test(t2)?t2:thankText(d),ph)})}}
function wrapV27(){var v=window.V27;if(!v||!v.waReceipt||v.waReceipt.__q78)return;var p=v.waReceipt;
  v.waReceipt=function(id){window.__q78Last=id;return p.apply(this,arguments)};v.waReceipt.__q78=1}

/* ---------- صفحة إيصالات PDF + كشف سنوي ---------- */
var R={q:'',y:''};
function years(){var s={};G('donations').forEach(function(d){var y=String(d.date||'').slice(0,4);if(/^\d{4}$/.test(y))s[y]=1});s[String(new Date().getFullYear())]=1;return Object.keys(s).sort().reverse()}
function nzName(s){return String(s||'').toLowerCase().replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[ً-ْـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^ء-يa-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
function donorKey(d){return d.donorId?('id:'+d.donorId):('n:'+nzName(d.donor))}
function yearGroups(y){var m={};G('donations').filter(function(d){return String(d.date||'').slice(0,4)===y}).forEach(function(d){var k=donorKey(d),g=m[k]||(m[k]={key:k,name:d.donor||'—',list:[],sum:0,inKind:0,phone:''});g.list.push(d);if(+d.amount>0)g.sum+=+d.amount;else g.inKind++;g.phone=g.phone||donorPhone(d)});
  return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.sum-a.sum})}
async function statementCanvases(g,y){
  var lg=window.JKH_LOGO?await loadImg(window.JKH_LOGO):null,per=20,pages=[],list=g.list.slice().sort(function(a,b){return String(a.date).localeCompare(String(b.date))}),np=Math.max(1,Math.ceil(list.length/per));
  for(var p=0;p<np;p++){var W=1050,H=1490,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
    x.strokeStyle='#16864b';x.lineWidth=6;x.strokeRect(20,20,W-40,H-40);if(lg){var h=110,w=lg.width*h/lg.height;x.drawImage(lg,(W-w)/2,55,w,h)}
    x.direction='rtl';x.textAlign='center';x.fillStyle='#11663a';x.font='bold 42px Tahoma,Arial,sans-serif';x.fillText(ORG,W/2,215);x.fillStyle='#222';x.font='bold 36px Tahoma,Arial,sans-serif';x.fillText('كشف تبرعات سنة '+y,W/2,270);
    x.textAlign='right';x.fillStyle='#111';x.font='bold 32px Tahoma,Arial,sans-serif';x.fillText('السيد/ة: '+g.name,W-80,335);
    x.fillStyle='#587';x.font='26px Tahoma,Arial,sans-serif';x.fillText('عدد التبرعات: '+g.list.length+'     إجمالي النقدي: '+money(g.sum)+' جنيه'+(g.inKind?'     تبرعات عينية: '+g.inKind:''),W-80,380);
    var cols=[['م',W-80],['التاريخ',W-150],['رقم الإيصال',W-330],['النوع / البيان',W-520],['القيمة',230]],ty=440;
    x.fillStyle='#e8f5ec';x.fillRect(60,ty-36,W-120,52);x.fillStyle='#11663a';x.font='bold 24px Tahoma,Arial,sans-serif';cols.forEach(function(k){x.textAlign=k[0]==='القيمة'?'left':'right';x.fillText(k[0],k[0]==='القيمة'?k[1]-150:k[1],ty)});
    var y2=ty+56;list.slice(p*per,p*per+per).forEach(function(d,i){x.fillStyle='#111';x.font='23px Tahoma,Arial,sans-serif';x.textAlign='right';
      x.fillText(String(p*per+i+1),W-80,y2);x.fillText(String(d.date||''),W-150,y2);x.fillText(String(d.receipt||d.no||'').slice(0,14),W-330,y2);
      var t=(d.kind||'')+(d.description?' — '+d.description:'');while(x.measureText(t).width>330&&t.length>4)t=t.slice(0,-2);x.fillText(t,W-520,y2);
      x.textAlign='left';x.fillText(+d.amount>0?money(d.amount)+' ج.م':'عيني',80,y2);x.strokeStyle='#e3ece6';x.lineWidth=1;x.beginPath();x.moveTo(60,y2+16);x.lineTo(W-60,y2+16);x.stroke();y2+=48});
    if(p===np-1){x.fillStyle='#e8f5ec';x.fillRect(60,y2+14,W-120,80);x.fillStyle='#11663a';x.textAlign='right';x.font='bold 34px Tahoma,Arial,sans-serif';x.fillText('الإجمالي النقدي لعام '+y+': '+money(g.sum)+' جنيه',W-90,y2+68);
      x.fillStyle='#222';x.textAlign='center';x.font='bold 30px Tahoma,Arial,sans-serif';x.fillText('جزاكم الله خيرًا على كرمكم وجعله في ميزان حسناتكم',W/2,H-170);
      x.fillStyle='#587';x.font='22px Tahoma,Arial,sans-serif';x.fillText('صدر بتاريخ '+new Date().toLocaleDateString('en-CA')+' — '+ORG,W/2,H-110)}
    x.fillStyle='#999';x.font='20px Tahoma,Arial,sans-serif';x.textAlign='center';x.fillText('صفحة '+(p+1)+' من '+np,W/2,H-60);pages.push(c)}
  return pages}
async function statementPdf(g,y){return pdfFromCanvases(await statementCanvases(g,y),420,595)}
function statementText(g,y){return ['السلام عليكم ورحمة الله '+g.name+'،','معك '+ORG+'.','نرسل لحضرتك كشف تبرعاتكم لعام '+y+':','• عدد التبرعات: '+g.list.length,'• إجمالي النقدي: '+money(g.sum)+' جنيه'+(g.inKind?'\n• تبرعات عينية: '+g.inKind:''),'','الكشف التفصيلي مرفق (PDF).','جزاكم الله خيرًا وجعله في ميزان حسناتكم.'].join('\n')}
window.renderR78=function(){
  var h=host('r78Don');if(!h)return;var ys=years();if(!R.y||ys.indexOf(R.y)<0)R.y=ys[0];
  var q=nzName(R.q),list=G('donations').filter(function(d){return !q||nzName([d.donor,d.receipt,d.no,d.description,d.officialNo].join(' ')).indexOf(q)>=0}).slice(0,80);
  var gs=yearGroups(R.y);
  h.innerHTML='<h2>📄 إيصالات PDF بـQR وكشف التبرعات السنوي</h2><div class="notice">الإيصال بيطلع PDF فيه QR للتحقق من صحته (صفحة التحقق العامة)، وبيتبعت للمتبرع مع رسالة شكر. «الرقم الرسمي» بيتصدر تلقائيًا للتبرع النقدي لو أنت متصل بالإنترنت.</div>'
   +'<div class="card"><h3 style="margin-top:0">🧾 إيصالات التبرعات</h3><input id="r78q" placeholder="بحث بالمتبرع أو رقم الإيصال" value="'+E(R.q)+'" style="width:100%;margin-bottom:8px">'
   +(list.length?'<div class="tablewrap" style="overflow:auto"><table><thead><tr><th>الإيصال</th><th>المتبرع</th><th>القيمة</th><th>التاريخ</th><th>رسمي</th><th></th></tr></thead><tbody>'+list.map(function(d){return '<tr><td>'+E(d.receipt||d.no)+'</td><td>'+E(d.donor)+'</td><td>'+(+d.amount>0?money(d.amount)+' ج.م':'عيني')+'</td><td>'+E(d.date)+'</td><td>'+(d.officialNo?'✔ '+E(d.officialNo):'—')+'</td>'
     +'<td style="white-space:nowrap"><button class="secondary" data-r78d="'+E(d.id)+'" style="padding:4px 8px">📄 PDF</button> <button class="primary" data-r78s="'+E(d.id)+'" style="padding:4px 8px">🙏 شكر</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا توجد تبرعات.</div>')+'</div>'
   +'<div class="card"><h3 style="margin-top:0">📑 كشف سنوي لكل متبرع</h3><div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><label>السنة</label><select id="r78y">'+ys.map(function(y){return '<option'+(y===R.y?' selected':'')+'>'+y+'</option>'}).join('')+'</select><span style="color:#587">'+gs.length+' متبرع — إجمالي النقدي '+money(gs.reduce(function(s,g){return s+g.sum},0))+' ج.م</span></div>'
   +(gs.length?'<div class="tablewrap" style="overflow:auto"><table><thead><tr><th>المتبرع</th><th>عدد</th><th>النقدي</th><th>عيني</th><th></th></tr></thead><tbody>'+gs.map(function(g,i){return '<tr><td>'+E(g.name)+'</td><td>'+g.list.length+'</td><td>'+money(g.sum)+'</td><td>'+(g.inKind||'')+'</td><td style="white-space:nowrap"><button class="secondary" data-r78p="'+i+'" style="padding:4px 8px">📑 PDF</button> <button class="secondary" data-r78t="'+i+'" style="padding:4px 8px">🖨</button> <button class="primary" data-r78w="'+i+'" style="padding:4px 8px">📲 إرسال</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا توجد تبرعات في '+R.y+'.</div>')+'</div>';
  var qi=$('r78q');if(qi)qi.oninput=function(){R.q=qi.value;var p=qi.selectionStart;renderR78();var n=$('r78q');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}};
  var ys2=$('r78y');if(ys2)ys2.onchange=function(){R.y=ys2.value;renderR78()};
  h.querySelectorAll('[data-r78d]').forEach(function(b){b.onclick=function(){var d=G('donations').find(function(x){return x.id===b.getAttribute('data-r78d')});if(d)doReceipt(d,'dl')}});
  h.querySelectorAll('[data-r78s]').forEach(function(b){b.onclick=function(){var d=G('donations').find(function(x){return x.id===b.getAttribute('data-r78s')});if(d)doReceipt(d,'share')}});
  h.querySelectorAll('[data-r78p]').forEach(function(b){b.onclick=async function(){var g=gs[+b.getAttribute('data-r78p')];dl(await statementPdf(g,R.y),'statement-'+R.y+'-'+g.name.replace(/\s+/g,'_')+'.pdf')}});
  h.querySelectorAll('[data-r78w]').forEach(function(b){b.onclick=async function(){var g=gs[+b.getAttribute('data-r78w')];await shareFile(await statementPdf(g,R.y),'statement-'+R.y+'.pdf',statementText(g,R.y),g.phone)}});
  h.querySelectorAll('[data-r78t]').forEach(function(b){b.onclick=async function(){var g=gs[+b.getAttribute('data-r78t')],cs=await statementCanvases(g,R.y);
    printHtml('<!doctype html><html dir="rtl"><meta charset="utf-8"><title>كشف تبرعات</title><style>@page{size:A5;margin:0}body{margin:0}img{width:100%;display:block;page-break-after:always}</style><body>'+cs.map(function(c){return '<img src="'+c.toDataURL('image/jpeg',.9)+'">'}).join('')+'</body></html>','كشف تبرعات')}});
};

/* =====================================================================
   3) مسح كارنيه المستفيد لتسجيل الاستلام في الكشف
   ===================================================================== */
function digits(s){return String(s||'').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)})}
function chk(no){var h=0,s='JKH'+no;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%46656;return ('000'+h.toString(36)).slice(-3).toUpperCase()}
function resolveCase(text){
  var t=digits(text).trim();if(!t)return null;var cs=G('cases'),c=null,m;
  function byNo(n){n=String(n).replace(/\D/g,'');if(!n)return null;return cs.find(function(x){return String(x.no)===n||(+x.no===+n&&String(+x.no)===String(+n))})||null}
  if((m=t.match(/^JKH:C:([^:]+)(?::(\w+))?$/i)))return byNo(m[1]);
  if((m=t.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i))){c=cs.find(function(x){return x.id===m[0]});if(c)return c}
  try{var u=new URL(t);['c','case','no','caseNo','id','n'].some(function(k){var v=u.searchParams.get(k);if(v){c=cs.find(function(x){return x.id===v})||byNo(v)}return !!c});if(c)return c}catch(e){}
  if((m=t.match(/\b(\d{14})\b/))){c=cs.find(function(x){return [x.nid,x.husbandNid,x.wifeNid].some(function(n){return digits(n)===m[1]})});if(c)return c}
  if((m=t.match(/(?:^|[^\d])(\d{1,8})(?:[^\d]|$)/)))c=byNo(m[1]);
  return c}
var BD=function(){return typeof window.BarcodeDetector==='function'};
function scan(opt){
  opt=opt||{};var stream=null,on=true,det=null,seen={},video;
  var o=ovl('<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">'+E(opt.title||'🪪 مسح الكارنيه')+'</h3><button class="secondary" id="q78sx">إغلاق ✕</button></div>'
    +'<div style="position:relative;margin-top:8px;background:#000;border-radius:10px;overflow:hidden;min-height:120px"><video id="q78sv" playsinline muted style="width:100%;display:block;max-height:46vh"></video></div>'
    +'<div id="q78sm" style="margin:8px 0;color:#587;font-size:14px"></div>'
    +'<div style="display:flex;gap:6px"><input id="q78si" placeholder="أو اكتب رقم الحالة / الرقم القومي" inputmode="numeric" style="flex:1" dir="ltr"><button class="primary" id="q78sk">تأكيد</button></div>'
    +'<div id="q78sl" style="margin-top:8px;max-height:26vh;overflow:auto;font-size:14px"></div>','q78ScanOv',560);
  var msg=$('q78sm');video=$('q78sv');
  function stop(){on=false;try{stream&&stream.getTracks().forEach(function(t){t.stop()})}catch(e){}stream=null}
  function close(){stop();o.remove();if(opt.onClose)try{opt.onClose()}catch(e){}}
  $('q78sx').onclick=close;
  function log(html,ok){var l=$('q78sl');if(!l)return;var d=document.createElement('div');d.style.cssText='padding:6px 8px;border-radius:8px;margin-top:4px;background:'+(ok===false?'#fde8e8':ok==='warn'?'#fff4dc':'#e7f6ec');d.innerHTML=html;l.insertBefore(d,l.firstChild)}
  function beep(ok){try{var a=new (window.AudioContext||window.webkitAudioContext)(),os=a.createOscillator();os.frequency.value=ok?880:220;os.connect(a.destination);os.start();setTimeout(function(){os.stop();a.close()},ok?120:350)}catch(e){}try{navigator.vibrate&&navigator.vibrate(ok?40:[80,60,80])}catch(e){}}
  function got(text){var key=String(text);if(seen[key]&&Date.now()-seen[key]<2500)return;seen[key]=Date.now();
    var r=opt.onCode?opt.onCode(text):null;if(r&&r.msg){log(r.msg,r.ok);beep(r.ok===true)}}
  $('q78sk').onclick=function(){var v=$('q78si').value;if(v.trim()){got(v);$('q78si').value=''}};
  $('q78si').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();$('q78sk').click()}};
  setTimeout(function(){try{$('q78si').focus()}catch(e){}},50);
  (async function(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){msg.textContent='الكاميرا مش متاحة هنا — اكتب رقم الحالة يدويًا (أو استخدم قارئ باركود يكتب في الخانة).';return}
    if(!BD()){msg.textContent='المسح التلقائي مش مدعوم في المتصفح/التطبيق ده — اكتب رقم الحالة المطبوع تحت الكود، أو استخدم قارئ باركود.';return}
    try{det=new window.BarcodeDetector({formats:['qr_code']});stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});video.srcObject=stream;try{var pr=video.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}msg.textContent='وجّه الكاميرا على الكود…';
      (function loop(){if(!on)return;det.detect(video).then(function(r){if(r&&r.length)got(r[0].rawValue)}).catch(function(){}).then(function(){setTimeout(loop,220)})})()}
    catch(e){msg.textContent='تعذر تشغيل الكاميرا ('+((e&&e.name)||'خطأ')+') — اسمح بإذن الكاميرا أو اكتب الرقم يدويًا.'}})();
  return {close:close,got:got}}
function sheetOf(id){return (X().sheets||[]).find(function(z){return z.id===id})}
function scanForSheet(sh){
  var ticked=0;
  scan({title:'🪪 مسح كارنيهات — '+(sh.name||'الكشف'),onClose:function(){
    if(!ticked)return;var btn=null;document.querySelectorAll('#shOv button').forEach(function(b){if(/حفظ حالة الاستلام/.test(b.textContent))btn=b});
    if(btn&&confirm('تم تحديد '+ticked+' مستلم. تحفظ حالة الاستلام دلوقتي؟'))btn.click();else tst('اضغط «حفظ حالة الاستلام» في الكشف لتثبيت '+ticked+' مستلم.')},
  onCode:function(text){
    var c=resolveCase(text);if(!c)return {ok:false,msg:'❌ الكود مش معروف: <b dir="ltr">'+E(String(text).slice(0,40))+'</b>'};
    var i=sh.rows.findIndex(function(r){return r.caseId===c.id||(r.caseNo!=null&&String(r.caseNo)===String(c.no))});
    if(i<0)return {ok:false,msg:'❌ <b>'+E(c.name)+'</b> (حالة '+E(c.no)+') مش موجود في الكشف ده'};
    var r=sh.rows[i],cb=$('shr'+i);
    if(r.received)return {ok:'warn',msg:'⚠ <b>'+E(c.name)+'</b> استلم قبل كده'+(r.recvAt?' ('+E(String(r.recvAt).slice(0,10))+')':'')};
    if(cb&&cb.checked&&r.scanAt)return {ok:'warn',msg:'⚠ <b>'+E(c.name)+'</b> اتمسح قبل كده في الجلسة دي'};
    if(cb){cb.checked=true;try{cb.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}try{cb.scrollIntoView({block:'center'})}catch(e){}}
    r.scanAt=new Date().toISOString();r.scanBy=who();persist();ticked++;
    return {ok:true,msg:'✔ <b>'+E(c.name)+'</b> — حالة '+E(c.no)+(r.qty?' — '+E(r.qty):'')+' <span style="color:#587">(تم '+ticked+')</span>'}}})}
function decorateSheet(){
  var ov=$('shOv');if(!ov)return;var pb=ov.querySelector('button[onclick^="Sheets.print("]');if(!pb||ov.querySelector('[data-q78s]'))return;
  var id=(pb.getAttribute('onclick').match(/'([^']+)'/)||[])[1],sh=id&&sheetOf(id);if(!sh)return;
  var b=document.createElement('button');b.className='secondary';b.setAttribute('data-q78s','1');b.type='button';b.textContent='🪪 مسح كارنيه للاستلام';b.onclick=function(){scanForSheet(sh)};
  pb.parentNode.appendChild(document.createTextNode(' '));pb.parentNode.appendChild(b)}

/* =====================================================================
   4) كشف تكرار الحالات بالاسم المتشابه
   ===================================================================== */
var JOIN={'عبد':1,'ابو':1,'ام':1,'ابن':1,'بنت':1,'ابي':1,'بن':1},DROP={'الحاج':1,'الحاجه':1,'السيد':1,'السيده':1,'المرحوم':1,'المرحومه':1,'الاستاذ':1,'الاستاذه':1,'دكتور':1,'الدكتور':1,'ست':1,'الست':1,'مدام':1,'شيخ':1,'الشيخ':1};
function toks(s){var t=nzName(s).split(' ').filter(function(w){return w&&!DROP[w]}),o=[];
  for(var i=0;i<t.length;i++){var w=t[i];if(JOIN[w]&&i<t.length-1){w=w+t[i+1].replace(/^ال/,'ال');i++}o.push(w.length>3?w.replace(/^ال/,''):w)}
  return o.filter(function(w){return w.length>1})}
function lev(a,b){if(a===b)return 0;var m=a.length,n=b.length;if(!m)return n;if(!n)return m;var p=[],c=[],i,j;for(j=0;j<=n;j++)p[j]=j;
  for(i=1;i<=m;i++){c[0]=i;for(j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a.charCodeAt(i-1)===b.charCodeAt(j-1)?0:1));var t=p;p=c;c=t}return p[n]}
function tsim(a,b){var L=Math.max(a.length,b.length);return L?1-lev(a,b)/L:1}
function nameSim(A,B){
  if(!A.length||!B.length)return {s:0,n:0};var S=A.length<=B.length?A:B,Lg=A.length<=B.length?B:A,used={},tot=0;
  S.forEach(function(t){var best=0,bi=-1;Lg.forEach(function(u,i){if(used[i])return;var v=tsim(t,u);if(v>best){best=v;bi=i}});if(bi>=0&&best>=.72){used[bi]=1;tot+=best}});
  var s=tot/S.length;if(A[0]&&B[0]&&tsim(A[0],B[0])<.6)s*=.8;return {s:s,n:S.length}}
function ph10(x){var d=digits(x).replace(/\D/g,'');return d.length>=10?d.slice(-10):''}
function nids(c){return [c.nid,c.husbandNid,c.wifeNid].map(function(n){return digits(n).replace(/\D/g,'')}).filter(function(n){return n.length===14})}
function phones(c){return [c.phone,c.wa,c.husbandPhone,c.wifePhone].map(ph10).filter(Boolean)}
function prep(c){return c._q78||(c._q78=null)}
function profile(c){return {c:c,t:toks(c.name),h:toks(c.husband),w:toks(c.wife),nid:nids(c),ph:phones(c),ad:toks(c.address)}}
function jac(a,b){if(!a.length||!b.length)return 0;var s={};a.forEach(function(x){s[x]=1});var i=0,u=Object.keys(s).length;b.forEach(function(x){if(s[x]){i++}else u++});return i/u}
function compare(P,Q){
  var why=[],cls=0,ns=nameSim(P.t,Q.t),sc=ns.s,sameNid=P.nid.some(function(n){return Q.nid.indexOf(n)>=0}),samePh=P.ph.some(function(n){return Q.ph.indexOf(n)>=0}),
      ad=jac(P.ad,Q.ad),sp=false;
  if(P.h.length&&Q.h.length&&nameSim(P.h,Q.h).s>=.9&&nameSim(P.w,Q.w).s>=.8)sp=true;
  var hw=P.h.length&&Q.w.length&&nameSim(P.h,Q.w).s>=.9&&nameSim(P.w,Q.h).s>=.9;
  if(sameNid){cls=3;why.push('نفس الرقم القومي')}
  if(ns.n>=3&&sc>=.88){why.push('الاسم متطابق تقريبًا ('+Math.round(sc*100)+'٪)')}else if(ns.n>=2&&sc>=.82){why.push('الاسم متشابه ('+Math.round(sc*100)+'٪)')}
  if(samePh)why.push('نفس رقم الهاتف');if(ad>=.6)why.push('عنوان متشابه');if(sp)why.push('نفس الزوج والزوجة');
  var nameStrong=ns.n>=3&&sc>=.88,nameMid=ns.n>=2&&sc>=.82&&(ns.n>=3||sc>=.95);
  if(!cls){if(nameStrong&&(samePh||ad>=.5||sp||sc>=.96))cls=2;else if(samePh&&sc>=.6&&ns.n>=2)cls=2;else if(sp&&sc>=.7)cls=2;
    else if(nameStrong||nameMid||(samePh&&sc>=.5))cls=1}
  if(!cls)return null;
  return {cls:cls,score:Math.round((sameNid?100:Math.min(99,sc*100+(samePh?8:0)+(ad>=.5?4:0)+(sp?6:0)))),why:why}}
function pairKey(a,b){return a<b?a+'|'+b:b+'|'+a}
function marks(){var m={};(X().dup78||[]).forEach(function(x){m[pairKey(x.a,x.b)]=x});return m}
function findDups(onProgress){
  var cs=G('cases'),P=cs.map(profile),blocks={},add=function(k,i){(blocks[k]=blocks[k]||[]).push(i)};
  P.forEach(function(p,i){p.nid.forEach(function(n){add('n'+n,i)});p.ph.forEach(function(n){add('p'+n,i)});
    var t=p.t;if(t.length>=2)add('a'+t[0].slice(0,3)+'|'+t[1].slice(0,2),i);if(t.length>=3)add('b'+t[1].slice(0,3)+'|'+t[2].slice(0,2),i);if(t.length>=2)add('c'+t[0].slice(0,2)+'|'+t[t.length-1].slice(0,3),i);if(t.length===1)add('s'+t[0],i)});
  var seen={},out=[],keys=Object.keys(blocks),mk=marks();
  keys.forEach(function(k){var b=blocks[k];if(b.length<2||b.length>700)return;
    for(var x=0;x<b.length;x++)for(var y=x+1;y<b.length;y++){var i=b[x],j=b[y],kk=i<j?i+'_'+j:j+'_'+i;if(seen[kk])continue;seen[kk]=1;
      var r=compare(P[i],P[j]);if(r){var a=cs[i],bb=cs[j],m=mk[pairKey(a.id,bb.id)];out.push({a:a,b:bb,cls:r.cls,score:r.score,why:r.why,mark:m?m.st:''})}}});
  out.sort(function(u,v){return v.cls-u.cls||v.score-u.score});return out}
function similarTo(name,exceptId,extra){
  var q={t:toks(name),h:[],w:[],nid:[],ph:[],ad:[]};if(q.t.length<2)return [];if(extra){q.nid=extra.nid||[];q.ph=extra.ph||[]}
  var out=[];G('cases').forEach(function(c){if(c.id===exceptId)return;var r=compare(q,profile(c));if(r&&(r.cls>=2||nameSim(q.t,toks(c.name)).s>=.88))out.push({c:c,score:r.score,why:r.why})});
  return out.sort(function(a,b){return b.score-a.score}).slice(0,3)}
var D={res:null,filter:'1',showNo:false,busy:false};
function strip(c){var o={};Object.keys(c).forEach(function(k){if(k.charAt(0)!=='_'&&k!=='id')o[k]=c[k]});return JSON.stringify(o,Object.keys(o).sort())}
function sameNo(r){return String(r.a.no||'')!==''&&String(r.a.no)===String(r.b.no)}
function identical(r){try{return strip(r.a)===strip(r.b)}catch(e){return false}}
function delCopy(c){var L=G('cases'),i=L.indexOf(c);if(i<0)return false;L.splice(i,1);return true}
/* حفظ فعلي للسحابة + قراءة رجوع للتأكد إن الحذف ثبت (مش مجرد اختفى من الشاشة) */
async function persist(){
  var L=G('cases'),local=L.length;
  try{if(typeof saveNow==='function')await saveNow();else if(typeof save==='function')save()}
  catch(e){alert('⚠ الحذف اتعمل على الشاشة بس ومش متحفوظ على السحابة: '+((e&&e.message)||e)+'\nاتأكد من الاتصال وكرّر العملية قبل ما تقفل البرنامج.');return false}
  try{if(typeof cloudLoad==='function'){var d=await cloudLoad(),sc=(d&&d.payload&&d.payload.cases)||[];
    if(sc.length!==local){alert('⚠ تنبيه: الحذف اتحفظ، لكن السحابة بتقول '+sc.length+' حالة والبرنامج عنده '+local+'.\nيعني فيه جهاز تاني بيحفظ نسخة قديمة. اقفل البرنامج على الأجهزة التانية وحدّث الصفحة، وكرّر الفحص.');return false}}}
  catch(e){}
  return true}
function caseCard(c,label){var aid=(c.aid||[]).length;return '<div style="flex:1;min-width:200px;background:#f6faf7;border:1px solid #dbeadf;border-radius:10px;padding:8px;font-size:14px"><b>'+label+' — '+E(c.name)+'</b><br>رقم '+E(c.no)+' <small style="color:#99a">(معرّف …'+E(String(c.id||'').slice(-5))+')</small>'+(c.area?' — '+E(c.area):'')+'<br>'+(c.nid?'ق: <span dir="ltr">'+E(c.nid)+'</span><br>':'')+(c.phone?'ت: <span dir="ltr">'+E(c.phone)+'</span><br>':'')+'أفراد: '+E(c.members||'-')+' — مساعدات مسجلة: '+aid+'<br><small>'+E(String(c.created||'').slice(0,10))+'</small><br><button class="secondary" style="padding:3px 8px;margin-top:4px" data-d78o="'+E(c.id)+'">فتح الملف</button></div>'}
function idDups(){try{return window.dedupeById?window.dedupeById(G('cases')):{removed:0}}catch(e){return {removed:0}}}
function fixIds(){var L=G('cases'),d=idDups();if(!d.removed)return;
  if(!confirm('فيه '+d.removed+' سجل مكرّر بنفس المعرّف (نفس الحالة متسجّلة أكتر من مرة).\nهيتحتفظ بأكمل نسخة من كل حالة ويضم ليها أي مساعدات أو زيارات أو مستندات موجودة في النسخة التانية، ومفيش بيانات هتضيع.\nهنزّل نسخة احتياطية الأول. تكمل؟'))return;
  try{var js=JSON.stringify(typeof statePayload==='function'?statePayload():{cases:L}),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([js],{type:'application/json'}));a.download='نسخة-قبل-إزالة-التكرار-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(function(){try{a.remove()}catch(e){}},1500)}catch(e){}
  var before=L.length;L.splice.apply(L,[0,L.length].concat(d.list));try{if(typeof save==='function')save()}catch(e){}
  D.res=null;renderD78();persist().then(function(ok){tst(ok?'اتشالت '+(before-L.length)+' نسخة مكرّرة وثبّتت على السحابة — الحالات دلوقتي '+L.length:'الحذف ما ثبتش — راجع الرسالة')})}
function bulkSide(w){var res=(D.res||[]).filter(function(r){return sameNo(r)&&identical(r)});
  if(!res.length){tst('مفيش أزواج مطابقة تمامًا في النتيجة');return}
  var L=G('cases'),del=[],delSet=new Set();
  res.forEach(function(r){var c=w==='a'?r.a:r.b;if(!delSet.has(c)){delSet.add(c);del.push(c)}});
  var safe=del.filter(function(c){return L.some(function(o){return o!==c&&!delSet.has(o)&&String(o.no||'')===String(c.no||'')&&strip(o)===strip(c)})});
  var skip=del.length-safe.length;
  if(!safe.length){tst('مفيش نسخة تتحذف بأمان (كل النسخ في المجموعة اتحددت)');return}
  if(!confirm('هتحذف النسخة ('+(w==='a'?'أ':'ب')+') من '+safe.length+' حالة، وكل واحدة بيفضل منها نسخة مطابقة تمامًا.'+(skip?'\n'+skip+' حالة اتسابت لأن مفيش نسخة تانية آمنة ليها.':'')+'\nهنزّل نسخة احتياطية الأول. تكمل؟'))return;
  try{var js=JSON.stringify(typeof statePayload==='function'?statePayload():{cases:L}),b=document.createElement('a');b.href=URL.createObjectURL(new Blob([js],{type:'application/json'}));b.download='نسخة-قبل-حذف-نسخة-'+w+'-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(b);b.click();setTimeout(function(){try{b.remove()}catch(e){}},1500)}catch(e){}
  var keep=L.filter(function(c){return safe.indexOf(c)<0}),n=L.length;L.splice.apply(L,[0,L.length].concat(keep));
  D.res=null;renderD78();persist().then(function(ok){tst(ok?'اتحذفت '+(n-L.length)+' نسخة وثبّتت على السحابة — الحالات دلوقتي '+L.length+'. اضغط «فحص» تاني للتأكد':'الحذف ما ثبتش — راجع الرسالة')})}
window.renderD78=function(){
  var h=host('d78Dup');if(!h)return;var CL={3:['مؤكد (نفس الرقم القومي)','#b71c1c'],2:['تكرار محتمل بقوة','#e65100'],1:['اسم متشابه — راجع','#8d6e00']};
  var res=(D.res||[]).filter(function(r){return (D.showNo||r.mark!=='no')&&(D.filter==='1'||r.cls>=+D.filter)});
  var cnt={3:0,2:0,1:0};(D.res||[]).forEach(function(r){if(r.mark!=='no')cnt[r.cls]++});
  var idd=idDups();h.innerHTML='<h2>🔍 كشف تكرار الحالات بالاسم المتشابه</h2>'+(idd.removed?'<div class="notice" style="background:#fdecea;color:#7f1d1d;border:1px solid #e6a5a0"><b>⚠ لقيت '+idd.removed+' سجل مكرّر بنفس المعرّف الداخلي</b> — يعني نفس الحالة متخزّنة أكتر من مرة (ده السبب في عداد الحالات الزايد). اضغط الزر لإزالة النسخ الزايدة مع ضم بياناتها. هتنزل نسخة احتياطية قبل التنفيذ.<br><button class="danger" id="d78fix" style="margin-top:6px">🧹 إزالة النسخ المكرّرة ('+idd.removed+')</button></div>':'')+'<div class="notice">بيقارن أسماء كل الحالات (بعد توحيد الهمزات والتاء المربوطة والياء وتجاهل الألقاب)، ويدعم الأسماء المكتوبة بأشكال مختلفة، ويستعين برقم الهاتف والعنوان وأسماء الزوجين. هو بيقترح فقط — أنت اللي تقرر، ومفيش دمج أو حذف تلقائي.</div>'
   +'<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="primary" id="d78run">'+(D.busy?'جارٍ الفحص…':'🔍 فحص كل الحالات ('+G('cases').length+')')+'</button>'
   +'<select id="d78f"><option value="1"'+(D.filter==='1'?' selected':'')+'>كل الاحتمالات</option><option value="2"'+(D.filter==='2'?' selected':'')+'>القوية والمؤكدة فقط</option><option value="3"'+(D.filter==='3'?' selected':'')+'>المؤكدة فقط</option></select>'
   +'<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="d78sn"'+(D.showNo?' checked':'')+'> أظهر اللي علّمته «مش تكرار»</label></div>'
   +(D.res?'<div style="margin-top:8px">'+(res.some(sameNo)?'<div class="notice" style="background:#fff4e5"><b>تحديد الكل:</b> بيشتغل على الأزواج اللي نفس رقم الملف وبياناتها مطابقة تمامًا بس. <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="danger" id="d78allA">🗑 احذف كل النسخة (أ)</button><button class="danger" id="d78allB">🗑 احذف كل النسخة (ب)</button></div></div>':'')+'</div>'+'<div style="margin-top:8px;color:#587">النتيجة: <b style="color:#b71c1c">'+cnt[3]+'</b> مؤكد — <b style="color:#e65100">'+cnt[2]+'</b> قوي — <b style="color:#8d6e00">'+cnt[1]+'</b> متشابه</div>':'')+'</div>'
   +(D.res?(res.length?res.slice(0,100).map(function(r,i){var m=CL[r.cls],sn=sameNo(r),idn=sn&&identical(r);return '<div class="card" style="border-right:5px solid '+m[1]+'">'+(sn?'<div class="notice" style="background:#fdecea;color:#7f1d1d"><b>⚠ دي مش حالتين: نفس رقم الملف ('+E(r.a.no)+') متسجّل مرتين'+(idn?' وبياناتهم مطابقة تمامًا':'')+'.</b> غالبًا نسخة مكرّرة من نفس الحالة (بسبب مزامنة أو استرجاع). احذف نسخة واحدة بس.</div>':'')+'<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b style="color:'+m[1]+'">'+m[0]+' — '+r.score+'٪</b>'+(r.mark==='dup'?'<span class="badge r">معلّمة مكررة</span>':r.mark==='no'?'<span class="badge">مش تكرار</span>':'')+'</div><div style="margin:4px 0;color:#587;font-size:14px">'+r.why.map(E).join(' • ')+'</div><div style="display:flex;gap:8px;flex-wrap:wrap">'+caseCard(r.a,'أ')+caseCard(r.b,'ب')+'</div><div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">'+(sn?'<button class="danger" data-d78x="'+i+'" data-w="b">🗑 احذف النسخة ب</button><button class="danger" data-d78x="'+i+'" data-w="a">🗑 احذف النسخة أ</button>':'')+'<button class="secondary" data-d78n="'+i+'">✔ مش تكرار</button><button class="warn" data-d78d="'+i+'">⚠ علّم كمكررة</button>'+(r.mark?'<button class="secondary" data-d78u="'+i+'">↩ إلغاء العلامة</button>':'')+'</div></div>'}).join('')+(res.length>100?'<div class="notice">معروض أقوى 100 نتيجة من '+res.length+'.</div>':''):'<div class="empty">لا توجد حالات مكررة بالمعايير دي 👌</div>'):'<div class="empty">اضغط «فحص كل الحالات» لبدء الفحص.</div>');
  if($('d78fix'))$('d78fix').onclick=fixIds;
  if($('d78allA'))$('d78allA').onclick=function(){bulkSide('a')};if($('d78allB'))$('d78allB').onclick=function(){bulkSide('b')};
  $('d78run').onclick=function(){if(D.busy)return;D.busy=true;renderD78();setTimeout(function(){try{D.res=findDups()}catch(e){alert('تعذر الفحص: '+e.message)}D.busy=false;renderD78()},60)};
  $('d78f').onchange=function(){D.filter=$('d78f').value;renderD78()};$('d78sn').onchange=function(){D.showNo=$('d78sn').checked;renderD78()};
  h.querySelectorAll('[data-d78o]').forEach(function(b){b.onclick=function(){try{openDetail(b.getAttribute('data-d78o'))}catch(e){}}});
  function setMark(i,st){var r=res[i];if(!r)return;var l=X().dup78=X().dup78||[],k=pairKey(r.a.id,r.b.id),e=l.find(function(x){return pairKey(x.a,x.b)===k});
    if(st){if(e){e.st=st;e.by=who();e.at=new Date().toISOString()}else l.push({id:uid(),a:r.a.id,b:r.b.id,st:st,by:who(),at:new Date().toISOString()})}else if(e)l.splice(l.indexOf(e),1);
    r.mark=st||'';persist();renderD78()}
  h.querySelectorAll('[data-d78x]').forEach(function(b){b.onclick=function(){var r=res[+b.getAttribute('data-d78x')];if(!r||!sameNo(r))return;var w=b.getAttribute('data-w'),c=w==='a'?r.a:r.b,k=w==='a'?r.b:r.a;
    if(!confirm('هتحذف النسخة '+(w==='a'?'أ':'ب')+' من الحالة «'+(c.name||'')+'» (رقم '+c.no+').'+(identical(r)?'\nالنسختين مطابقتين تمامًا، فمفيش بيانات هتضيع.':'\n⚠ النسختين مش متطابقتين — راجع إن النسخة اللي هتفضل فيها كل البيانات المهمة.')+'\nتأكد إنك واخد نسخة احتياطية. تكمل؟'))return;
    if(delCopy(c)){D.res=(D.res||[]).filter(function(x){return x.a!==c&&x.b!==c});renderD78();persist().then(function(ok){tst(ok?'اتحذفت النسخة وثبّتت على السحابة — الحالات دلوقتي '+G('cases').length:'الحذف ما ثبتش — راجع الرسالة')})}}});
  h.querySelectorAll('[data-d78n]').forEach(function(b){b.onclick=function(){setMark(+b.getAttribute('data-d78n'),'no')}});
  h.querySelectorAll('[data-d78d]').forEach(function(b){b.onclick=function(){setMark(+b.getAttribute('data-d78d'),'dup')}});
  h.querySelectorAll('[data-d78u]').forEach(function(b){b.onclick=function(){setMark(+b.getAttribute('data-d78u'),'')}});
};
/* تنبيه وقت كتابة الاسم في استمارة الحالة */
function nameHint(){
  var inp=$('name');if(!inp||!inp.closest||!inp.closest('#caseModal')||inp.__q78)return;inp.__q78=1;
  var box=document.createElement('div');box.id='q78Hint';box.style.cssText='display:none;margin-top:4px;padding:8px;border-radius:8px;background:#fff4dc;border:1px solid #f0cf86;font-size:14px';inp.parentNode.appendChild(box);
  var tm=null,run=function(){var ex=$('cid')?$('cid').value:'',r=similarTo(inp.value,ex,{nid:nids({nid:$('nid')&&$('nid').value}),ph:phones({phone:$('phone')&&$('phone').value})});
    if(!r.length){box.style.display='none';return}box.style.display='block';box.innerHTML='⚠ <b>فيه حالات مسجلة بنفس الاسم أو قريب منه — اتأكد إنها مش نفس الأسرة:</b>'+r.map(function(x){return '<div style="margin-top:4px">• '+E(x.c.name)+' — رقم '+E(x.c.no)+(x.c.area?' — '+E(x.c.area):'')+' <small style="color:#587">('+x.why.map(E).join('، ')+')</small></div>'}).join('')};
  inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(run,250)});['phone','nid'].forEach(function(id){var e=$(id);if(e)e.addEventListener('change',run)})}
/* علامة «مكررة» في ملف الحالة */
function wrapDetail(){
  var rd=window.renderDetail;if(typeof rd!=='function'||rd.__q78)return;
  var w=function(){var r=rd.apply(this,arguments);try{badge()}catch(e){}return r};w.__q78=1;window.renderDetail=w;try{renderDetail=w}catch(e){}}
function badge(){
  var c=typeof current!=='undefined'?current:null,d=$('data');if(!c||!d)return;var old=d.querySelector('[data-q78b]');if(old)old.remove();
  var l=(X().dup78||[]).filter(function(x){return x.st==='dup'&&(x.a===c.id||x.b===c.id)});if(!l.length)return;
  var cs=G('cases'),names=l.map(function(x){var o=cs.find(function(z){return z.id===(x.a===c.id?x.b:x.a)});return o?E(o.name)+' (رقم '+E(o.no)+')':''}).filter(Boolean).join('، ');
  var b=document.createElement('div');b.setAttribute('data-q78b','1');b.style.cssText='margin:0 0 8px;padding:8px;border-radius:8px;background:#fde8e8;border:1px solid #f0a5a5;font-size:14px';
  b.innerHTML='⚠ <b>الحالة دي معلّمة كمكررة مع:</b> '+names+' — راجع قبل أي صرف.';d.insertBefore(b,d.firstChild)}

/* ============ تشغيل ============ */
function init(){host('r78Don');host('d78Dup');wrapV27();wrapDetail();
  var tm=null,run=function(){try{decorateSheet()}catch(e){}try{decorateReceiptDialog()}catch(e){}try{nameHint()}catch(e){}try{wrapV27()}catch(e){}try{wrapDetail()}catch(e){}};
  new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(run,120)}).observe(document.body,{childList:true,subtree:true});run()}
window.JKH78={qr:QR,buildPdf:buildPdf,pdfFromCanvases:pdfFromCanvases,receiptPdf:receiptPdf,receiptCanvas:receiptCanvas,statementPdf:statementPdf,yearGroups:yearGroups,verifyUrl:verifyUrl,
  resolveCase:resolveCase,cardCode:function(c){return 'JKH:C:'+c.no+':'+chk(c.no)},scan:scan,scanForSheet:scanForSheet,toks:toks,nameSim:nameSim,findDups:findDups,similarTo:similarTo,compare:compare,profile:profile,nzName:nzName};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
