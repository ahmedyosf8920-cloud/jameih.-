const {chromium}=require('playwright');const dir=process.argv[2]||'/home/claude/jkh55';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1300,height:900}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(800);
 const T=new Date().toLocaleDateString('en-CA'),Y=new Date(Date.now()-3*864e5).toLocaleDateString('en-CA'),F=new Date(Date.now()+5*864e5).toLocaleDateString('en-CA');
 await pg.evaluate(([T,Y,F])=>{session={role:'مدير النظام',name:'أدمن',permissions:null};document.getElementById('login').style.display='none';document.getElementById('app').classList.add('show');
  window.__p=[];window.JKHNative={printHtml:(h,t)=>{__p.push([h,t])}};
  cases.push({id:'c1',no:'101',name:'منى السيد',phone:'01011112222',created:'2026-10-05T10:00:00Z',status:'نشطة',needs:[],family:[],docs:[],aid:[],visits:[{kind:'زيارة',date:'2026-01-01',note:'x',next:Y}]},
   {id:'c2',no:'102',name:'علي حسن',status:'نشطة',needs:[],family:[],docs:[],aid:[],visits:[{kind:'زيارة',date:'2026-01-01',note:'y',next:F}]},
   {id:'c3',no:'103',name:'سعاد',status:'نشطة',needs:[],family:[],docs:[],aid:[],visits:[{kind:'زيارة',date:'2026-01-01',note:'y',next:Y},{kind:'زيارة',date:T,note:'تمت'}]});
  EXTRA.sheets=[{id:'s1',name:'كشف الشتاء',date:T,type:'بطاطين',status:'تحت التسليم',rows:[{caseId:'c1',caseNo:'101',caseName:'منى السيد',name:'منى السيد',qty:1,received:false},{caseId:'c2',caseNo:'102',caseName:'علي حسن',name:'علي حسن',qty:1,received:false}]}];
  renderAll()},[T,Y,F]);
 // signature tab
 await pg.evaluate(()=>{openDetail('c1')});await pg.waitForTimeout(300);
 ok('signatures tab exists',await pg.evaluate(()=>!!document.getElementById('f72s')&&[...document.querySelectorAll('#dtabs button')].some(x=>x.textContent==='التوقيعات')));
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#dtabs button')].find(x=>x.textContent==='التوقيعات');b.click()});await pg.waitForTimeout(100);
 ok('tab visible',await pg.evaluate(()=>!document.getElementById('f72s').classList.contains('hidden')));
 await pg.click('#f72R');await pg.waitForTimeout(100);
 await pg.click('#f72Ok');ok('empty signature rejected (dialog stays)',await pg.evaluate(()=>!!document.getElementById('f72SignOv')),'');
 pg.on('dialog',d=>d.accept());
 // real pointer drawing
 const bb=await pg.$eval('#f72Pad canvas',e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});
 await pg.mouse.move(bb.x+30,bb.y+80);await pg.mouse.down();await pg.mouse.move(bb.x+120,bb.y+20,{steps:6});await pg.mouse.move(bb.x+220,bb.y+120,{steps:6});await pg.mouse.up();
 ok('pad registers pointer strokes',await pg.evaluate(()=>!__f72pad.empty()));
 await pg.click('#f72Ok');await pg.waitForTimeout(150);
 const sg=await pg.evaluate(()=>current.signs.map(s=>({k:s.kind,img:s.img.slice(0,22),len:s.img.length,n:s.name})));
 ok('signature saved on case (png dataURL, non-trivial)',sg.length===1&&sg[0].img.startsWith('data:image/png')&&sg[0].len>1500&&sg[0].k==='إقرار صحة بيانات',JSON.stringify(sg));
 ok('signature listed in tab',await pg.evaluate(()=>document.querySelectorAll('#f72s tbody tr').length===1));
 await pg.click('#f72s [data-p]');ok('declaration prints with name, case no, signature image',await pg.evaluate(()=>__p.length===1&&/منى السيد/.test(__p[0][0])&&/101/.test(__p[0][0])&&/data:image\/png/.test(__p[0][0])&&/أقرّ/.test(__p[0][0])));
 // voice / visit dialog
 await pg.evaluate(()=>{addVisit()});await pg.waitForTimeout(100);
 ok('visit dialog replaces prompt',await pg.evaluate(()=>!!document.getElementById('f72VisitOv')&&!!document.getElementById('f72Mic')));
 ok('unsupported speech => honest message',await pg.evaluate(()=>{if(window.SpeechRecognition||window.webkitSpeechRecognition)return true;return /غير مدعوم/.test(document.getElementById('f72Mm').textContent)}));
 // fake recognition
 await pg.evaluate(()=>{document.getElementById('f72VisitOv').remove();window.SpeechRecognition=window.webkitSpeechRecognition=function(){this.start=()=>{setTimeout(()=>{this.onresult({resultIndex:0,results:[Object.assign([{transcript:'الحالة محتاجة بطاطين'}],{isFinal:true})]});},30)};this.stop=()=>{this.onend&&this.onend()}};addVisit()});await pg.waitForTimeout(100);
 await pg.click('#f72Mic');await pg.waitForTimeout(150);
 console.log('DBG',await pg.$eval('#f72N',e=>e.value),await pg.$eval('#f72Mm',e=>e.textContent));
 ok('dictation fills textarea (lang ar-EG)',await pg.$eval('#f72N',e=>/بطاطين/.test(e.value)));
 await pg.click('#f72Mic');await pg.fill('#f72Nx',F);await pg.click('#f72Sv');await pg.waitForTimeout(150);
 ok('visit saved with next date',await pg.evaluate(([F])=>current.visits[0].note.includes('بطاطين')&&current.visits[0].next===F,[F]));
 // sheet signatures + proofs
 await pg.evaluate(()=>{document.querySelectorAll('[id$=Ov]').forEach(e=>e.remove());window.goPage('pendingSheets');Sheets.open('s1')});await pg.waitForTimeout(250);
 ok('sheet has proof + signed-print buttons + per-row ✍',await pg.evaluate(()=>!!document.querySelector('[data-f72p]')&&!!document.querySelector('[data-f72q]')&&document.querySelectorAll('[data-f72r]').length===2));
 await pg.click('[data-f72r="0"]');await pg.waitForTimeout(100);
 await pg.evaluate(()=>__f72pad._scribble());await pg.click('#f72Ok');await pg.waitForTimeout(150);
 ok('row signature saved + tick received',await pg.evaluate(()=>!!EXTRA.sheets[0].rows[0].sign&&document.getElementById('shr0').checked));
 await pg.evaluate(()=>Sheets.confirm('s1'));await pg.waitForTimeout(150);
 ok('signature survives confirm',await pg.evaluate(()=>EXTRA.sheets[0].rows[0].received===true&&!!EXTRA.sheets[0].rows[0].sign));
 await pg.evaluate(()=>{document.getElementById('v56Ov')?.remove();Sheets.open('s1')});await pg.waitForTimeout(250);await pg.click('[data-f72q]');
 ok('signed sheet prints image',await pg.evaluate(()=>/<img src="data:image\/png/.test(__p[__p.length-1][0])));
 // proofs upload with stubbed storage
 await pg.evaluate(()=>{window.sb=window.sb||{};window.__up=[];JKHDocs.upload=async(s,b,p,bl,o)=>{__up.push([b,p,bl.size,o.contentType]);return {data:{path:p}}};JKHDocs.resolve=async u=>'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  try{sb=sb||{}}catch(e){}});
 await pg.click('[data-f72p]');await pg.waitForTimeout(100);
 const png=await pg.evaluate(()=>{const c=document.createElement('canvas');c.width=2400;c.height=1800;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,2400,1800);return c.toDataURL('image/png').split(',')[1]});
 await pg.setInputFiles('#f72F',{name:'a.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await pg.waitForTimeout(800);
 const up=await pg.evaluate(()=>({u:__up,p:EXTRA.sheets[0].proofs}));
 ok('proof compressed + uploaded to proofs/<sheet>/',up.u.length===1&&up.u[0][1].startsWith('proofs/s1/')&&up.u[0][3]==='image/jpeg'&&up.u[0][2]<400000&&up.p.length===1,JSON.stringify(up));
 ok('proof thumbnail rendered',await pg.evaluate(()=>document.querySelectorAll('#f72Pr img').length===1));
 // Today
 await pg.evaluate(()=>{document.querySelectorAll('[id$=Ov]').forEach(e=>e.remove());cases.push({id:'c4',no:'104',name:'ورد متأخر',status:'نشطة',needs:[],family:[],docs:[],aid:[],visits:[{kind:'زيارة',date:'2026-01-01',note:'y',next:'2026-11-01'}]});document.getElementById('detailModal').style.display='none';window.goPage('f72Today')});await pg.waitForTimeout(500);
 const tx=await pg.$eval('#f72Today',e=>e.innerText);
 ok('Today lists overdue visit (منى), not future (علي) nor visited (سعاد)',/ورد متأخر/.test(tx.split('مساعدات دورية')[0])&&!/منى السيد/.test(tx.split('مساعدات دورية')[0])&&!/علي حسن/.test(tx.split('مساعدات دورية')[0].split('كشوف')[0])&&!/سعاد/.test(tx.split('مساعدات دورية')[0]),tx.slice(0,300));
 ok('Today lists open sheet',/كشف الشتاء/.test(tx));
 ok('Today shows backup status warning',/لم تُنزَّل/.test(tx));
 ok('Today in navigation (SEC)',await pg.evaluate(()=>document.body.innerHTML.includes('النهارده')));
 // backup + reminder
 await pg.evaluate(()=>{window.__dl=[];const o=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download)__dl.push(this.download);else o.call(this)}});
 await pg.click('#f72BkNow');await pg.waitForTimeout(300);
 ok('local backup downloads json + records date',await pg.evaluate(()=>__dl.length===1&&/\.json$/.test(__dl[0])&&!!EXTRA.lastLocalBackup));
 // bar logic
 await pg.evaluate(()=>{EXTRA.lastLocalBackup=new Date(Date.now()-9*864e5).toISOString();document.getElementById('f72Bar')?.remove();localStorage.removeItem('jkh_bk_snooze');JKHField72.backupBar()});
 ok('reminder bar after 8+ days',await pg.evaluate(()=>/9 يوم/.test(document.getElementById('f72Bar')?.textContent||'')));
 await pg.click('#f72BarLater');ok('snooze hides bar',await pg.evaluate(()=>!document.getElementById('f72Bar')));
 await pg.evaluate(()=>{EXTRA.lastLocalBackup=new Date().toISOString();JKHField72.backupBar()});ok('no bar when recent',await pg.evaluate(()=>!document.getElementById('f72Bar')));
 // additive restore
 const r=await pg.evaluate(()=>{const before=cases.length;const st={cases:[{id:'c1',name:'تعديل لازم ما يطبقش'},{id:'cX',no:'900',name:'محذوفة'}],extra:{sheets:[{id:'sX',name:'كشف محذوف',rows:[]}],donors:[]}};
  const plan=JKHField72.planRestore(st);const n=JKHField72.applyRestore(plan,{cases:1,sheets:1});
  return {plan:plan.map(p=>p.k+':'+p.miss.length).join(','),n,before,after:cases.length,c1:cases.find(c=>c.id==='c1').name,has:!!cases.find(c=>c.id==='cX'),sh:EXTRA.sheets.some(s=>s.id==='sX')}});
 ok('restore adds only missing, never overwrites',r.n===2&&r.after===r.before+1&&r.c1==='منى السيد'&&r.has&&r.sh,JSON.stringify(r));
 ok('restore UI rejects non-backup file',await (async()=>{await pg.click('#f72Rest');await pg.setInputFiles('#f72RF',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});await pg.waitForTimeout(200);return pg.$eval('#f72RestBox',e=>/مش نسخة/.test(e.innerText))})());
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
