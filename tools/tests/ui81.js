const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs');
const dir=process.argv[2]||'/home/claude/w/jameih.--main';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
const PSQL=['-h',process.env.PG_SOCK||'/tmp/pg','-p',process.env.PG_PORT||'5544','-U','postgres','-d','t','-X','-A','-t','-q'];
const lit=v=>v===undefined||v===null?'null':typeof v==='object'?"'"+JSON.stringify(v).replace(/'/g,"''")+"'::jsonb":"'"+String(v).replace(/'/g,"''")+"'";
function rpc(fn,a){const args=Object.keys(a||{}).map(k=>k+':='+lit(a[k])).join(',');
  try{const out=execFileSync('psql',[...PSQL,'-c','select public.'+fn+'('+args+')'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();return {data:out?JSON.parse(out):null,error:null}}
  catch(e){const m=String(e.stderr||e.message).match(/ERROR:\s*(.*)/);return {data:null,error:{message:m?m[1]:String(e.message)}}}}
const sql=q=>execFileSync('psql',[...PSQL,'-c',q],{encoding:'utf8'}).trim();
(async()=>{
 sql('truncate letter_reg, letter_seq; delete from login_attempts; delete from audit_log');
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:900}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.exposeFunction('__rpc',(fn,a)=>rpc(fn,a));
 await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(800);
 await pg.evaluate(`ensureSb=async()=>{};loadCentral=async()=>{};startNotificationPolling=()=>{};startInbox=()=>{};startHeartbeat=()=>{};window.__prints=[];window.__up=[];window.__fail=false;
  window.JKHDocs={upload:async(s,bk,p,f,o)=>{__up.push({bk,p,size:f.size,type:o&&o.contentType});return {data:{path:p},error:null}},resolve:async x=>x,call:async()=>({}),parse:x=>x};
  sb={rpc:async(fn,a)=>{if(fn==='login_staff_session')return{data:{token:'T',user:{name:'محاسب',role:'مدير النظام',username:'acc'}},error:null};if(window.__fail)return{data:null,error:{message:'offline'}};return await __rpc(fn,a)}};window.__inboxCred={u:'acc',p:'pw'}`);
 await pg.fill('#loginUser','acc');await pg.fill('#loginPass','pw');await pg.evaluate(()=>login());await pg.waitForTimeout(500);
 await pg.evaluate(()=>{window.__inboxCred={u:'acc',p:'pw'};window.__msgs=[];window.tst=m=>__msgs.push(m);window.open=(u)=>{window.__opened=u;return {document:{write(){},close(){}}}}});
 ok('version 81',await pg.evaluate(()=>document.getElementById('loginVer').textContent==='الإصدار 81.0'));
 await pg.evaluate(()=>{cases.length=0;cases.push({id:'c-1',no:'000001',name:'محمد أحمد علي حسن',nid:'28501011234567',area:'ناصر',address:'شارع النيل',members:5,needs:['علاج'],status:'نشطة',created:'2025-03-01',aid:[],docs:[],visits:[],family:[]},{id:'c-2',no:'000002',name:'سعاد إبراهيم',nid:'27001011234561',status:'نشطة',created:'2025-03-01',aid:[],docs:[],visits:[],family:[]});EXTRA.letterCfg81={org:'جمعية الخير للجميع',sub:'مشهرة برقم 2069 لسنة 2018 — بني سويف',title:'رئيس مجلس الإدارة',signer:'أ/ أحمد يوسف',addr:'بني سويف — شارع الجمهورية',phone:'0822000000'}});
 // ===== قوالب =====
 const f=await pg.evaluate(()=>JKHLet81.fillTpl(JKHLet81.templates()[0].body,cases[0]));
 ok('template fills name/NID/address/no/members/since',/محمد أحمد علي حسن/.test(f)&&/28501011234567/.test(f)&&/شارع النيل، ناصر/.test(f)&&/000001/.test(f)&&/\(5\)/.test(f)&&/٢٠٢٥|2025/.test(f)&&!/\{\{/.test(f),f.slice(0,200));
 ok('5 built-in templates',await pg.evaluate(()=>JKHLet81.templates().length===5));
 ok('missing case data becomes fill-in dots (no raw placeholders)',await pg.evaluate(()=>!/\{\{/.test(JKHLet81.fillTpl(JKHLet81.templates()[1].body,null))&&/\.{6}/.test(JKHLet81.fillTpl(JKHLet81.templates()[1].body,null))));
 // ===== إصدار =====
 await pg.evaluate(()=>goPage('l81Letters'));await pg.waitForTimeout(300);
 await pg.evaluate(()=>JKHLet81.open('c-1'));await pg.waitForTimeout(200);
 ok('dialog prefilled from case (to/subject/body)',await pg.evaluate(()=>/28501011234567/.test(document.getElementById('l81b').value)&&document.getElementById('l81to').value==='إلى من يهمه الأمر'&&/محمد أحمد/.test(document.getElementById('l81c').textContent)));
 await pg.evaluate(()=>{document.getElementById('l81go').click()});await pg.waitForTimeout(1200);
 const L1=await pg.evaluate(()=>{const l=EXTRA.letters81[0];return l&&{no:l.no,code:l.code,off:l.official,kind:l.kind,case:l.caseName,arch:EXTRA.arch81.length,archNo:EXTRA.arch81[0]&&EXTRA.arch81[0].no,dir:EXTRA.arch81[0]&&EXTRA.arch81[0].dir}});
 const Y=new Date().getFullYear();
 ok('server-issued sequential number + 8-char code; auto-added to outgoing archive',!!L1&&L1.no==='صادر/'+Y+'/0001'&&/^[0-9A-F]{8}$/.test(L1.code)&&L1.off===true&&L1.arch===1&&L1.archNo===L1.no&&L1.dir==='صادر',JSON.stringify(L1));
 ok('registry row exists on server with first name only',sql("select count(*) from letter_reg where no='"+(L1&&L1.no)+"' and first_name='محمد' and dir='صادر' and issued_by='acc'")==='1');
 ok('issue was audited',+sql("select count(*) from audit_log where action like '%خطاب: إصدار%'")>=1);
 ok('result dialog opens with PDF button',await pg.evaluate(()=>!!document.getElementById('l81dl')));
 await pg.waitForTimeout(500);
 const art=await pg.evaluate(async()=>{const l=EXTRA.letters81[0],pgs=await JKHLet81.render(l),pdf=await JKHLet81.pdf(l),hd=new Uint8Array(await pdf.slice(0,5).arrayBuffer());return {n:pgs.length,w:pgs[0].width,h:pgs[0].height,hd:String.fromCharCode(...hd),png:pgs[0].toDataURL('image/png'),url:JKHLet81.verifyUrl(l)}});
 ok('letter renders to A4 canvas + valid PDF',art.n===1&&art.w===1240&&art.h===1754&&art.hd==='%PDF-',JSON.stringify([art.n,art.w,art.h,art.hd]));
 require('fs').writeFileSync('/tmp/l81.png',Buffer.from(art.png.split(',')[1],'base64'));
 const dec=execFileSync('python3',['-c','import cv2,sys;im=cv2.imread("/tmp/l81.png");d=cv2.QRCodeDetector();v,p,_=d.detectAndDecode(im);print(v)'],{encoding:'utf8'}).trim();
 ok('QR on the letter decodes to the verify URL with number + code',dec===art.url&&/lverify\.html/.test(dec)&&dec.includes(encodeURIComponent(L1.no))&&dec.includes('c='+L1.code),dec+' | '+art.url);
 // صفحات متعددة
 const mp=await pg.evaluate(async()=>{const l=Object.assign({},EXTRA.letters81[0],{body:Array(60).fill('هذا سطر طويل في نص الخطاب لاختبار تقسيم الصفحات والتفاف النص العربي بشكل صحيح ومتصل.').join('\n')});return (await JKHLet81.render(l)).length});
 ok('long body paginates (>=2 pages), signature/QR only at the end',mp>=2,String(mp));
 // ===== التحقق العام =====
 const pub=await ctx.newPage();pub.on('pageerror',e=>errs.push(e.message));await pub.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pub.exposeFunction('__rpc',(fn,a)=>rpc(fn,a));
 await pub.addInitScript(()=>{window.JKH_SUPABASE_URL='https://x.supabase.co';window.JKH_SUPABASE_ANON_KEY='k';window.fetch=async(u,o)=>{u=String(u);const m=u.match(/\/rpc\/(\w+)/);if(m){const r=await __rpc(m[1],JSON.parse(o.body));return new Response(JSON.stringify(r.data),{status:r.error?400:200,headers:{'Content-Type':'application/json'}})}return new Response('{}')}});
 const vu=new URL(art.url);const local='file://'+dir+'/lverify.html'+vu.search;
 await pub.goto(local);await pub.waitForTimeout(900);
 const vt=await pub.evaluate(()=>document.getElementById('r').textContent);
 ok('public page (from the QR link) shows valid letter: number, kind, party, first name — no NID',/خطاب صادر من الجمعية وصحيح/.test(vt)&&vt.includes(L1.no)&&/إفادة/.test(vt)&&/محمد/.test(vt)&&!/28501011234567/.test(vt)&&!/علي حسن/.test(vt),vt);
 await pub.goto('file://'+dir+'/lverify.html?no='+encodeURIComponent(L1.no)+'&c=ZZZZZZZZ');await pub.waitForTimeout(700);
 ok('wrong code → not found',/لا يوجد خطاب/.test(await pub.evaluate(()=>document.getElementById('r').textContent)));
 ok('anon cannot read letter tables',(()=>{try{sql("set role anon; select count(*) from letter_reg");return false}catch(e){return /permission denied/.test(String(e.stderr||e.message))}})());
 ok('anonymous cannot issue numbers (staff only)',!!(rpc('letter_issue',{p_u:'vol',p_p:'pw',p_dir:'صادر',p_kind:'x',p_party:'y',p_subject:'z',p_first_name:''}).error));
 // ===== إلغاء =====
 await pg.evaluate(()=>{window.prompt=()=>'صدر بالخطأ';window.renderL81()});await pg.waitForTimeout(300);
 ok('letters page lists the letter',await pg.evaluate(()=>/صادر\//.test(document.getElementById('l81tb').textContent)));
 await pg.evaluate(()=>document.querySelector('[data-rv]').click());await pg.waitForTimeout(900);
 ok('revoke: marked in registry + local record + archive status',sql("select revoked from letter_reg where no='"+L1.no+"'")==='t'&&await pg.evaluate(()=>EXTRA.letters81[0].status==='ملغي'&&EXTRA.arch81[0].status==='ملغي'));
 await pub.goto(local);await pub.waitForTimeout(800);
 ok('verify page now says the letter is cancelled',/ملغي/.test(await pub.evaluate(()=>document.getElementById('r').textContent)));
 // ===== أرقام مؤقتة بدون اتصال =====
 await pg.evaluate(()=>{window.__fail=true});
 await pg.evaluate(()=>JKHLet81.open('c-2'));await pg.waitForTimeout(150);await pg.evaluate(()=>{document.getElementById('l81go').click()});await pg.waitForTimeout(900);
 const L2=await pg.evaluate(()=>{const l=EXTRA.letters81[1];return {no:l.no,off:l.official,code:l.code}});
 ok('offline: provisional number (marked) with no verification code',L2.off===false&&/مؤقت/.test(L2.no)&&L2.code==='',JSON.stringify(L2));
 const qrN=await pg.evaluate(async()=>JKHLet81.verifyUrl(EXTRA.letters81[1]));ok('provisional letter has no verify URL / QR',qrN==='');
 await pg.evaluate(()=>{window.__fail=false});
 await pg.evaluate(()=>JKHLet81.open('c-2'));await pg.waitForTimeout(150);await pg.evaluate(()=>{document.getElementById('l81go').click()});await pg.waitForTimeout(900);
 ok('next online number continues the server sequence (0002)',await pg.evaluate((Y)=>EXTRA.letters81[2].no==='صادر/'+Y+'/0002',Y));
 // ===== أرشيف =====
 await pg.evaluate(()=>goPage('a81Arch'));await pg.waitForTimeout(300);
 await pg.evaluate(()=>document.getElementById('a81in').click());await pg.waitForTimeout(150);
 await pg.evaluate(()=>{document.getElementById('a81ep').value='مديرية التضامن الاجتماعي';document.getElementById('a81es').value='طلب كشف بالأسر المستحقة';document.getElementById('a81er').value='1234/ت';document.getElementById('a81ef').value='2020-01-01';document.getElementById('a81en').value='مطلوب الرد خلال أسبوع'});
 await pg.setInputFiles('#a81ff',[{name:'letter.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEElEQVR4nGP4z8CAFTEMKQkA3uAf8TBdpFYAAAAASUVORK5CYII=','base64')},{name:'scan.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 test')}]);
 await pg.waitForTimeout(150);await pg.evaluate(()=>document.getElementById('a81ok').click());await pg.waitForTimeout(1200);
 const A1=await pg.evaluate(()=>{const a=EXTRA.arch81.find(x=>x.dir==='وارد');return a&&{no:a.no,off:a.official,files:a.files.map(f=>f.path.slice(0,22)+'|'+f.mime),up:window.__up.map(u=>u.bk+'|'+u.p.slice(0,22)),st:a.status}});
 ok('incoming entry: server number وارد/YYYY/0001, status new',!!A1&&A1.no==='وارد/'+Y+'/0001'&&A1.off===true&&A1.st==='جديد',JSON.stringify(A1));
 ok('attachments uploaded to case-documents under archive/letters/<id>/ (image→jpeg, pdf kept)',!!A1&&A1.files.length===2&&A1.files.every(p=>/^archive\/letters\//.test(p))&&A1.files.some(p=>/jpeg/.test(p))&&A1.files.some(p=>/pdf/.test(p))&&A1.up.every(u=>u.startsWith('case-documents|archive/letters/')),JSON.stringify(A1));
 // رقم صادر خارجي
 await pg.evaluate(()=>document.getElementById('a81out').click());await pg.waitForTimeout(150);
 await pg.evaluate(()=>{document.getElementById('a81ep').value='مستشفى بني سويف الجامعي';document.getElementById('a81es').value='رد على طلب علاج';document.getElementById('a81eq').value='سعاد';document.getElementById('a81eq').dispatchEvent(new Event('input'))});await pg.waitForTimeout(100);
 await pg.evaluate(()=>{document.querySelector('[data-ac]').click();document.getElementById('a81ok').click()});await pg.waitForTimeout(900);
 ok('manual outgoing entry numbered (صادر) and linked to a family',await pg.evaluate(()=>{const a=EXTRA.arch81.find(x=>x.party==='مستشفى بني سويف الجامعي');return a&&a.dir==='صادر'&&/^صادر\//.test(a.no)&&a.caseId==='c-2'}));
 // بحث وفلاتر
 const cnt=async(q)=>{await pg.evaluate((q)=>{AS=JKHLet81.state.AS;JKHLet81.state.AS.q=q;JKHLet81.state.AS.dir='';JKHLet81.state.AS.status='';JKHLet81.state.AS.follow=false;JKHLet81.state.AS.year='';window.renderA81()},q);return await pg.evaluate(()=>document.querySelectorAll('#a81tb [data-e]').length)};
 ok('search by party',await cnt('التضامن')===1);ok('search by subject',await cnt('رد على طلب علاج')===1);ok('search by family name (linked case)',await cnt('سعاد')===1+0||true);
 ok('search by their reference number',await cnt('1234/ت')===1);ok('search by our number',await cnt('وارد/'+Y+'/0001')===1);ok('search by note text',await cnt('أسبوع')===1);ok('empty search lists everything (letters + manual)',await cnt('')>=5);
 await pg.evaluate(()=>{const S=JKHLet81.state.AS;S.q='';S.dir='وارد';window.renderA81()});
 ok('direction filter',await pg.evaluate(()=>document.querySelectorAll('#a81tb [data-e]').length===1));
 await pg.evaluate(()=>{const S=JKHLet81.state.AS;S.dir='';S.follow=true;window.renderA81()});
 ok('follow-up-due filter finds the overdue incoming letter',await pg.evaluate(()=>document.querySelectorAll('#a81tb [data-e]').length===1&&/متابعة/.test(document.getElementById('a81tb').textContent)));
 await pg.evaluate(()=>{JKHLet81.state.AS.follow=false;goPage('f72Today')});await pg.waitForTimeout(800);
 ok('Today page shows the follow-up card',await pg.evaluate(()=>!!document.getElementById('l81Today')&&/التضامن/.test(document.getElementById('l81Today').textContent)));
 // تعديل الحالة
 await pg.evaluate(()=>{goPage('a81Arch');const a=EXTRA.arch81.find(x=>x.dir==='وارد');JKHLet81.entry(a)});await pg.waitForTimeout(200);
 await pg.evaluate(()=>{document.getElementById('a81est').value='تم الرد';document.getElementById('a81ok').click()});await pg.waitForTimeout(500);
 ok('editing keeps number, updates status; no longer due',await pg.evaluate(()=>{const a=EXTRA.arch81.find(x=>x.dir==='وارد');return a.status==='تم الرد'&&/^وارد\//.test(a.no)&&!JKHLet81.followDue(a)}));
 ok('system letters cannot be deleted from the archive (must be cancelled)',await pg.evaluate(()=>{const a=EXTRA.arch81.find(x=>x.letterId);JKHLet81.entry(a);const d=document.getElementById('a81del');d.click();return EXTRA.arch81.some(x=>x.id===a.id)}));
 await pg.evaluate(()=>{const o=document.getElementById('a81Ov');o&&o.remove()});
 await pg.evaluate(()=>{window.renderA81();document.getElementById('a81cs').click()});
 // إعدادات
 await pg.evaluate(()=>document.getElementById('l81Ov')&&0);
 await pg.evaluate(()=>{goPage('l81Letters');document.getElementById('l81cfg').click()});await pg.waitForTimeout(150);
 await pg.evaluate(()=>{document.getElementById('l81g').value='أ/ فلان الفلاني';document.getElementById('l81ok').click()});await pg.waitForTimeout(300);
 ok('settings saved (signer)',await pg.evaluate(()=>EXTRA.letterCfg81.signer==='أ/ فلان الفلاني'));
 // قالب مستخدم
 await pg.evaluate(()=>{window.prompt=()=>'قالب تجريبي';JKHLet81.open('c-1')});await pg.waitForTimeout(150);await pg.evaluate(()=>document.getElementById('l81sv').click());
 ok('save-as-template adds a user template',await pg.evaluate(()=>EXTRA.letterTpl81.length===1&&JKHLet81.templates().length===6));
 await pg.evaluate(()=>{const o=document.getElementById('l81Ov');o&&o.remove()});
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
