const {chromium}=require('playwright');const dir=process.argv[2]||'/home/claude/jkh55';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1300,height:900}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 pg.on('dialog',d=>d.accept('رد تجريبي'));
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(800);
 const T=new Date().toLocaleDateString('en-CA'),R=new Date(Date.now()-5*864e5).toLocaleDateString('en-CA');
 await pg.evaluate(([T,R])=>{session={role:'مدير النظام',name:'أدمن',permissions:null};document.getElementById('login').style.display='none';document.getElementById('app').classList.add('show');
  window.__p=[];window.JKHNative={printHtml:(h,t)=>{__p.push([h,t])}};
  users.push({username:'u1',name:'مها',role:'باحث اجتماعي',active:true},{username:'u2',name:'كريم',role:'متطوع',active:true});
  cases.push({id:'c1',no:'101',name:'منى السيد',nid:'28703052200667',phone:'01011112222',address:'شارع النيل 3 الكوم الأحمر',status:'نشطة',needs:[],family:[{name:'ابن',nid:'30501012200011'}],docs:[],visits:[],aid:[]},
   {id:'c2',no:'102',name:'علي حسن',nid:'30501012200011',phone:'01099990000',address:'شارع النيل 3 الكوم الأحمر',status:'نشطة',needs:[],family:[],docs:[],visits:[],aid:[]},
   {id:'c3',no:'103',name:'سعاد',nid:'',phone:'01011112222',address:'',status:'نشطة',needs:[],family:[],docs:[],visits:[],aid:[]},
   {id:'c4',no:'104',name:'بعيدة',nid:'',phone:'01234567890',address:'مكان تاني تماما بعيد',status:'نشطة',needs:[],family:[],docs:[],visits:[],aid:[]});
  distributions.push({id:'d1',date:R,caseId:'c2',name:'علي حسن',type:'غذاء'});
  EXTRA.sheets=[{id:'s1',name:'كشف',date:T,type:'بطاطين',status:'تحت التسليم',rows:[{caseId:'c1',caseNo:'101',caseName:'منى السيد',name:'منى السيد',qty:1,received:false},{caseId:'c4',caseNo:'104',caseName:'بعيدة',name:'بعيدة',qty:1,received:false}]}];
  renderAll()},[T,R]);
 // NID parser
 const n=await pg.evaluate(()=>({a:JKH73.parseNid('28703052200667'),b:JKH73.parseNid('30501012200011'),bad:JKH73.parseNid('29913452200667'),short:JKH73.parseNid('123'),arab:JKH73.parseNid('٢٨٧٠٣٠٥٢٢٠٠٦٦٧')}));
 ok('NID: birth/gender/governorate (87-03-05, أنثى by 13th digit)',n.a&&n.a.birth==='1987-03-05'&&n.a.gov==='بني سويف'&&n.a.gender==='أنثى',JSON.stringify(n.a));
 ok('NID 2000s century + gender',n.b&&n.b.birth==='2005-01-01'&&n.b.gender==='ذكر',JSON.stringify(n.b));
 ok('invalid month rejected / short rejected / arabic digits ok',n.bad===null&&n.short===null&&n.arab&&n.arab.birth==='1987-03-05');
 // form autofill
 await pg.evaluate(()=>{goPage('cases');openCase()});await pg.waitForTimeout(200);
 await pg.fill('#nid','29001012200014');await pg.dispatchEvent('#nid','input');await pg.waitForTimeout(100);
 ok('case form: birth auto-filled + hint shown',await pg.evaluate(()=>document.getElementById('birth').value==='1990-01-01'&&/بني سويف/.test(document.getElementById('f73h_nid').textContent)));
 await pg.fill('#husbandNid','29913452200667');await pg.dispatchEvent('#husbandNid','input');
 ok('invalid NID warns',await pg.evaluate(()=>/غير صحيح/.test(document.getElementById('f73h_husbandNid').textContent)));
 await pg.fill('#nid','29001012200014');
 await pg.fill('#name','حالة جديدة');await pg.evaluate(()=>{document.getElementById('husbandNid').value='';document.getElementById('caseForm').requestSubmit()});await pg.waitForTimeout(300);
 const nc=await pg.evaluate(()=>cases[0]);
 ok('saveCase stores gender + governorate',nc.name==='حالة جديدة'&&nc.gender==='ذكر'&&nc.governorate==='بني سويف'&&nc.birth==='1990-01-01',JSON.stringify([nc.gender,nc.governorate,nc.birth]));
 // fill all old
 const f=await pg.evaluate(()=>{const n=JKH73.fillAll();return {n,c1:cases.find(c=>c.id==='c1').governorate}});
 ok('bulk fill updates old cases',f.n>=2&&f.c1==='بني سويف',JSON.stringify(f));
 // kin
 const k=await pg.evaluate(()=>({s1:JKH73.suggestions(cases.find(c=>c.id==='c1')).map(x=>x.c.id+':'+x.why.join('+')),far:JKH73.suggestions(cases.find(c=>c.id==='c4')).length}));
 ok('kin suggestions: c2 via shared NID(+address), c3 via phone; unrelated none',k.s1.some(x=>/^c2:رقم قومي مشترك/.test(x))&&k.s1.some(x=>/^c3:نفس رقم الهاتف/.test(x))&&k.far===0,JSON.stringify(k));
 await pg.evaluate(()=>openDetail('c1'));await pg.waitForTimeout(300);
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#dtabs button')].find(x=>x.textContent==='الأقارب');b.click()});await pg.waitForTimeout(150);
 ok('kin tab lists suggestions',await pg.evaluate(()=>document.querySelectorAll('#f73k [data-ok]').length>=2&&/القرابة|الأقارب/.test(document.getElementById('f73k').innerText)));
 await pg.evaluate(()=>{const s=[...document.querySelectorAll('#f73k [data-ok]')][0];s.click()});await pg.waitForTimeout(150);
 ok('link saved in EXTRA.kin and warns about recent aid (c2 aided 5 days ago)',await pg.evaluate(()=>EXTRA.kin.length===1&&JKH73.relatives(cases.find(c=>c.id==='c1')).length===1&&/استلموا مساعدة/.test(document.getElementById('f73k').innerText)),await pg.evaluate(()=>document.getElementById('f73k').innerText.slice(0,200)));
 await pg.evaluate(()=>{const s=document.querySelector('#f73k [data-no]');s&&s.click()});await pg.waitForTimeout(100);
 ok('dismissed pair no longer suggested',await pg.evaluate(()=>EXTRA.kin.some(k=>k.rel==='__no')));
 await pg.evaluate(()=>{document.getElementById('detailModal').classList.add('hidden');goPage('pendingSheets');Sheets.open('s1')});await pg.waitForTimeout(300);
 ok('sheet row flags relative who got aid recently',await pg.evaluate(()=>document.querySelectorAll('#shOv [data-f73w]').length===1));
 await pg.evaluate(()=>{document.getElementById('shOv')?.remove();goPage('k73Kin')});await pg.waitForTimeout(200);
 ok('kin overview page renders',await pg.evaluate(()=>/محتمل قرابتها/.test(document.getElementById('k73Kin').innerText)));
 // tasks
 await pg.evaluate(()=>goPage('t73Tasks'));await pg.waitForTimeout(200);
 await pg.click('#f73new');await pg.selectOption('#f73K','task');await pg.selectOption('#f73T','مها');await pg.fill('#f73Ti','زيارة منى');await pg.fill('#f73B','زيارة يوم الخميس');await pg.fill('#f73D',T);await pg.fill('#f73C','101 — منى السيد');await pg.click('#f73S');await pg.waitForTimeout(200);
 ok('task created (to مها, due, linked case)',await pg.evaluate(()=>EXTRA.tasks.length===1&&EXTRA.tasks[0].to==='مها'&&EXTRA.tasks[0].caseId==='c1'&&EXTRA.tasks[0].status==='مفتوحة'));
 await pg.evaluate(()=>{session.name='مها';JKH73.badge()});await pg.waitForTimeout(100);
 ok('recipient sees unread count badge',await pg.evaluate(()=>document.getElementById('f73Cnt').textContent==='1'&&JKH73.unread()===1&&JKH73.dueTasks().length===1));
 await pg.evaluate(()=>goPage('t73Tasks'));await pg.waitForTimeout(250);
 ok('inbox shows task and marks read',await pg.evaluate(()=>/زيارة منى/.test(document.getElementById('f73L').innerText)&&JKH73.unread()===0));
 await pg.click('[data-reply]');await pg.waitForTimeout(150);
 ok('reply stored',await pg.evaluate(()=>EXTRA.tasks[0].replies.length===1&&EXTRA.tasks[0].replies[0].by==='مها'));
 await pg.click('[data-done]');await pg.waitForTimeout(150);
 ok('mark done',await pg.evaluate(()=>EXTRA.tasks[0].status==='تمت'&&JKH73.dueTasks().length===0));
 await pg.evaluate(()=>{session.name='كريم'});await pg.evaluate(()=>goPage('t73Tasks'));await pg.waitForTimeout(200);
 ok('other staff does not see a private task in inbox',await pg.evaluate(()=>!/زيارة منى/.test(document.getElementById('f73L').innerText)));
 await pg.evaluate(()=>{session.name='أدمن'});
 // stories
 await pg.evaluate(()=>goPage('s73Story'));await pg.waitForTimeout(200);
 await pg.click('#f73ns');await pg.fill('#f73sc','101 — منى السيد');await pg.fill('#f73st','من العوز إلى مشروع صغير');await pg.fill('#f73sx','منى أرملة وعندها 3 أطفال، بدأت مشروع بيع منتجات منزلية بدعم من المتبرعين.');
 await pg.check('#f73sd');
 let dlg='';pg.removeAllListeners('dialog');pg.on('dialog',d=>{dlg=d.message();d.accept()});
 await pg.click('#f73ssv');await pg.waitForTimeout(150);
 ok('cannot publish without consent',/الموافقة/.test(dlg)&&await pg.evaluate(()=>EXTRA.stories.length===0),dlg);
 await pg.check('#f73sk');await pg.fill('#f73sx','اتصلوا بيها على 01011112222 للتبرع');await pg.click('#f73ssv');await pg.waitForTimeout(150);
 ok('phone number inside story text is blocked',/هاتف/.test(dlg)&&await pg.evaluate(()=>EXTRA.stories.length===0),dlg);
 await pg.fill('#f73sx','منى أرملة وعندها 3 أطفال، بدأت مشروع بيع منتجات منزلية بدعم من المتبرعين.');await pg.check('#f73sa');await pg.click('#f73ssv');await pg.waitForTimeout(200);
 ok('story saved with consent + anonymous',await pg.evaluate(()=>EXTRA.stories.length===1&&EXTRA.stories[0].consent&&EXTRA.stories[0].published&&EXTRA.stories[0].anon));
 await pg.click('[data-p]');await pg.waitForTimeout(300);
 const h=await pg.evaluate(()=>__p[__p.length-1][0]);
 ok('printed story has no real name/NID/phone, shows alias + thanks',!/منى السيد/.test(h)&&!/2870305/.test(h)&&!/0101111/.test(h)&&/إحدى الأسر المستفيدة/.test(h)&&/نُشرت بموافقة/.test(h));
 await pg.click('[data-c]');ok('whatsapp text copy',await pg.evaluate(()=>/🌟/.test(window.__f73copied||'')&&!/منى السيد/.test(window.__f73copied)));
 // Today integration + merge keys
 await pg.evaluate(()=>{EXTRA.tasks.push({id:'t9',kind:'task',title:'مهمة مستحقة',from:'مها',to:'أدمن',due:'2026-01-01',status:'مفتوحة',at:new Date().toISOString(),read:{},replies:[]});goPage('f72Today')});await pg.waitForTimeout(500);
 ok('Today shows my due tasks',await pg.evaluate(()=>/مهامك ورسائلك/.test(document.getElementById('f72Today').innerText)));
 ok('merge3 merges tasks/stories/kin by id (no overwrite)',await pg.evaluate(()=>{const m=window.merge3({extra:{tasks:[]}},{extra:{tasks:[{id:'a'}]}},{extra:{tasks:[{id:'b'}]}});return m.extra.tasks.length===2}));
 ok('menu entries exist',await pg.evaluate(()=>['أقارب الحالات','قصص النجاح','المهام والرسائل'].every(t=>document.body.innerHTML.includes(t))));
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
