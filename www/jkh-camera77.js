/* v77 — زر «📷 تصوير بالكاميرا» تلقائيًا بجانب أي خانة رفع صور/PDF في البرنامج وصفحات التسجيل العامة.
   الصورة المُلتقطة تُضغط (2000px) وتُضاف لنفس خانة الرفع كأنها اخترتها من الملفات، فلا يتغير باقي النظام. */
(function(){
'use strict';
if(window.JKHCamera)return;
var MAXPX=2000,Q=.82;
function eligible(i){
  if(!i||i.type!=='file'||i.dataset.cam||i.dataset.nocam)return false;
  if(i.id==='d76Cam'||i.id==='d76Gal'||i.id==='d76Fil'||i.id==='f52cam')return false;
  if(i.form&&i.form.querySelector&&i.form.querySelector('#f52cam'))return false;
  var acc=String(i.getAttribute('accept')||'').toLowerCase();
  var hid=i.hidden||(i.style&&i.style.display==='none');
  if(hid&&!i.closest('label'))return false;                       // مدخلات مؤقتة (الشات...) لا تُزخرف
  if(acc==='')return true;
  if(acc.indexOf('image')>=0)return true;
  if(acc.indexOf('pdf')>=0&&!/xls|csv|vcf|tsv|txt|doc/.test(acc))return true;
  return false}
function compress(file){return new Promise(function(res){
  if(!/^image\//.test(file.type)||/gif/.test(file.type))return res(file);
  var fr=new FileReader();fr.onerror=function(){res(file)};fr.onload=function(){var im=new Image();im.onerror=function(){res(file)};
    im.onload=function(){try{var s=Math.min(1,MAXPX/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
      cv.toBlob(function(b){if(!b)return res(file);res(new File([b],'camera-'+Date.now()+'.jpg',{type:'image/jpeg'}))},'image/jpeg',Q)}catch(e){res(file)}};im.src=fr.result};fr.readAsDataURL(file)})}
function merge(target,file){
  var dt=new DataTransfer();
  if(target.multiple){Array.prototype.forEach.call(target.files||[],function(f){dt.items.add(f)})}
  dt.items.add(file);target.files=dt.files;
  target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}))}
function capture(target,note){
  var t=document.createElement('input');t.type='file';t.accept='image/*';t.setAttribute('capture','environment');t.style.display='none';t.dataset.cam='1';document.body.appendChild(t);
  t.onchange=async function(){var f=t.files[0];t.remove();if(!f)return;
    try{var out=await compress(f);merge(target,out);
      if(note){var n=target.files?target.files.length:1;note.textContent='✔ تم التقاط صورة'+(target.multiple?' (إجمالي '+n+' ملف)':'');note.style.display=''}}
    catch(e){alert('تعذر إضافة الصورة: '+((e&&e.message)||e))}};
  t.click()}
function enhance(i){
  if(!eligible(i))return;i.dataset.cam='1';
  if(i.hasAttribute('capture'))i.removeAttribute('capture');        // كان يفرض الكاميرا فقط — نخلي المعرض متاح كمان
  var anchor=i.closest('label')||i;
  var wrap=document.createElement('span');wrap.className='jkh-cam-wrap';wrap.style.cssText='display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0';
  var b=document.createElement('button');b.type='button';b.className='jkh-cam-btn';b.textContent='📷 تصوير بالكاميرا';
  b.setAttribute('data-for',i.id||'');b.style.cssText='background:#16864b;color:#fff;border:0;border-radius:10px;padding:10px 14px;font:inherit;cursor:pointer';
  var n=document.createElement('small');n.style.cssText='color:#16864b;display:none';
  b.onclick=function(e){e.preventDefault();e.stopPropagation();capture(i,n)};
  wrap.appendChild(b);wrap.appendChild(n);anchor.parentNode.insertBefore(wrap,anchor.nextSibling)}
var timer=null;
function scan(){document.querySelectorAll('input[type=file]').forEach(enhance)}
function later(){clearTimeout(timer);timer=setTimeout(scan,200)}
window.JKHCamera={scan:scan,enhance:enhance,capture:capture,compress:compress};
function init(){scan();try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
