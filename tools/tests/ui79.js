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
 sql('truncate inq_cases; delete from login_attempts; delete from audit_log');
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:900}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.exposeFunction('__rpc',(fn,a)=>rpc(fn,a));
 await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(800);
 await pg.evaluate(`ensureSb=async()=>{};loadCentral=async()=>{};startNotificationPolling=()=>{};startInbox=()=>{};startHeartbeat=()=>{};window.__prints=[];window.JKHNative={printHtml:(h)=>__prints.push(h)};
  sb={rpc:async(fn,a)=>{if(fn==='login_staff_session')return{data:{token:'T',user:{name:'محاسب',role:'مدير النظام',username:'acc'}},error:null};return await __rpc(fn,a)}};window.__inboxCred={u:'acc',p:'pw'}`);
 await pg.fill('#loginUser','acc');await pg.fill('#loginPass','pw');await pg.evaluate(()=>login());await pg.waitForTimeout(500);
 await pg.evaluate(()=>{window.__inboxCred={u:'acc',p:'pw'}});
 await pg.evaluate(()=>{const mk=(id,no,name,o)=>Object.assign({id,no,name,nid:'',husband:'',wife:'',phone:'',wa:'',area:'الشرق',address:'',members:4,needs:[],priority:'عادي',status:'نشطة',fileStatus:'مقبول',decisionReason:'',notes:'',social:'متزوج',family:[],aid:[],docs:[],visits:[],created:'2026-01-01'},o||{});
  cases.length=0;cases.push(mk('c-1','000001','محمد أحمد علي حسن',{nid:'28501011234567',wa:'01012345678',decisionReason:'تم قبول الطلب، مرفق الكرتونة',notes:'ملاحظة داخلية سرية'}),
    mk('c-2','000002','سعاد إبراهيم محمود',{nid:'27001011234561',fileStatus:'تحت المراجعة'}),mk('c-3','000003','فاطمة السيد عبد العال',{nid:'28601021234562'}),mk('c-4','000004','بدون رقم قومي',{}));
  EXTRA.sheets=[{id:'s1',name:'كرتونة رمضان',date:'2999-03-01',place:'مقر الجمعية',status:'جاري',rows:[{caseId:'c-1',qty:'كرتونة'},{caseId:'c-2',qty:'كرتونة',received:true,recvAt:'2026-10-05'}]},{id:'s2',name:'قديم',date:'2000-01-01',rows:[{caseId:'c-1',qty:'x'}]}]});
 // ===== 1) إصدار الكود =====
 await pg.evaluate(()=>goPage('i79Inq'));await pg.waitForTimeout(700);
 ok('staff page renders with portal link + QR',await pg.evaluate(()=>{const h=document.getElementById('i79Inq');return /inquiry\.html/.test(h.textContent)&&!!h.querySelector('svg')}));
 const i1=await pg.evaluate(async()=>{window.__msgs=[];window.tst=m=>__msgs.push(m);const r=await JKHInq79.issueFor(cases[0]);return r&&{code:r.code,nid:r.nid}});
 ok('issue code for case 1 (server-side, 8 chars XXXX-XXXX)',!!i1&&/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(i1.code),JSON.stringify(i1));
 ok('case without 14-digit NID is refused (no server call)',await pg.evaluate(async()=>{const r=await JKHInq79.issueFor(cases[3]);return r===null}));
 await pg.evaluate(async()=>{await JKHInq79.state.list&&0});
 ok('server stores only hashes (no plaintext NID/code)',sql("select (nid_hash ~ '^[0-9a-f]{64}$') and position('28501011234567' in row_to_json(inq_cases)::text)=0 and position('"+(i1&&i1.code.replace('-',''))+"' in row_to_json(inq_cases)::text)=0 from inq_cases where case_id='c-1'")==='t');
 ok('issue was audited',sql("select count(*) from audit_log where action like '%إصدار كود%'")==='1');
 // dialog
 await pg.evaluate(async()=>{const r=await JKHInq79.issueFor(cases[0],{skipConfirm:true});window.__code1=r.code;window.__r1=r});
 const code1=await pg.evaluate(()=>window.__code1);
 // ===== 2) النشر: الحالة والمواعيد ، بدون ملاحظات داخلية =====
 const pub=await pg.evaluate(async()=>{await JKHInq79.state.list;return await JKHInq79.publishAll(false)});
 const row=JSON.parse(sql("select row_to_json(t) from (select status,note,appts,last_received,first_name from inq_cases where case_id='c-1') t"));
 ok('publish: status + reply note from the case (fileStatus / decisionReason)',row.status==='مقبول'&&row.note==='تم قبول الطلب، مرفق الكرتونة',JSON.stringify(row));
 ok('publish: only the OPEN future sheet becomes an appointment (old one ignored)',row.appts.length===1&&row.appts[0].title==='كرتونة رمضان'&&row.appts[0].date==='2999-03-01'&&row.appts[0].place==='مقر الجمعية',JSON.stringify(row.appts));
 ok('publish: internal notes are NOT sent; only first name stored',!/سرية/.test(JSON.stringify(row))&&row.first_name==='محمد');
 // ===== 3) الصفحة العامة =====
 const pub2=await ctx.newPage();pub2.on('pageerror',e=>errs.push(e.message));await pub2.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pub2.exposeFunction('__rpc',(fn,a)=>rpc(fn,a));
 await pub2.addInitScript(()=>{window.JKH_SUPABASE_URL='https://x.supabase.co';window.JKH_SUPABASE_ANON_KEY='k';const of=window.fetch;window.fetch=async(u,o)=>{u=String(u);if(/\/rest\/v1\/rpc\/inq_lookup/.test(u)){const a=JSON.parse(o.body),r=await __rpc('inq_lookup',a);return new Response(JSON.stringify(r.data),{status:r.error?400:200})}return of(u,o)}});
 await pub2.goto('file://'+dir+'/inquiry.html');await pub2.waitForTimeout(400);
 await pub2.fill('#nid','٢٨٥٠١٠١١٢٣٤٥٦٧');await pub2.fill('#code',code1.toLowerCase().replace('-',''));
 ok('code field auto-formats to XXXX-XXXX',await pub2.evaluate(()=>/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(document.getElementById('code').value)));
 await pub2.click('#b');await pub2.waitForTimeout(900);
 const t=await pub2.evaluate(()=>document.getElementById('r').textContent);
 ok('public: family sees status, reply, appointment, last-name hidden',/تم قبول طلبكم/.test(t)&&/تم قبول الطلب، مرفق الكرتونة/.test(t)&&/كرتونة رمضان/.test(t)&&/مقر الجمعية/.test(t)&&/محمد/.test(t)&&!/أحمد علي حسن/.test(t)&&!/سرية/.test(t),t);
 await pub2.fill('#code','AAAA-AAAA');await pub2.click('#b');await pub2.waitForTimeout(800);
 ok('public: wrong code → generic error (no hint which part is wrong)',await pub2.evaluate(()=>/البيانات غير صحيحة/.test(document.getElementById('r').textContent)));
 for(let i=0;i<5;i++){await pub2.click('#b');await pub2.waitForTimeout(350)}
 ok('public: repeated wrong attempts → locked message',await pub2.evaluate(()=>/محاولات كثيرة/.test(document.getElementById('r').textContent)));
 sql('delete from login_attempts');
 // ===== 4) تغيّر الحالة يظهر للأسرة بعد النشر =====
 await pg.evaluate(()=>{cases[0].fileStatus='مرفوض';cases[0].decisionReason='مستندات ناقصة — برجاء الحضور';EXTRA.sheets[0].rows[0].received=true;EXTRA.sheets[0].rows[0].recvAt='2999-03-01'});
 await pg.evaluate(async()=>{await JKHInq79.publishAll(true)});
 await pub2.fill('#nid','28501011234567');await pub2.fill('#code',code1);await pub2.click('#b');await pub2.waitForTimeout(900);
 const t2=await pub2.evaluate(()=>document.getElementById('r').textContent);
 ok('update flows to the public page (rejected + reason + no appointment + last received)',/لم يتم قبول الطلب/.test(t2)&&/مستندات ناقصة/.test(t2)&&/لا يوجد موعد/.test(t2),t2);
 // ===== 5) إصدار جماعي + كروت =====
 const bulk=await pg.evaluate(async()=>{document.getElementById('i79Inq').querySelector('#i79bulk').click();await new Promise(r=>setTimeout(r,2500));return {bp:!!document.getElementById('i79bp'),txt:document.getElementById('i79Bulk')&&document.getElementById('i79Bulk').textContent}});
 ok('bulk issue: active cases with full NID get codes (c-2, c-3)',bulk.bp&&/تم إصدار 2 كود/.test(bulk.txt),JSON.stringify(bulk));
 await pg.evaluate(()=>document.getElementById('i79bp').click());await pg.waitForTimeout(300);
 const sl=await pg.evaluate(()=>__prints[__prints.length-1]||'');
 ok('printed slips contain 2 codes + QR + link',(sl.match(/class="code">[A-Z2-9]{4}-[A-Z2-9]{4}</g)||[]).length===2&&/<svg/.test(sl)&&/inquiry\.html/.test(sl));
 ok('3 families now have codes on the server',sql('select count(*) from inq_cases')==='3');
 await pg.evaluate(()=>document.getElementById('i79bx').click());await pg.waitForTimeout(200);
 // ===== 6) المتطوع ممنوع =====
 await pg.evaluate(()=>{window.__inboxCred={u:'vol',p:'pw'}});
 ok('volunteer account is refused by the server',await pg.evaluate(async()=>{const r=await sb.rpc('inq_list',{p_u:'vol',p_p:'pw'});return !!r.error&&/للموظفين/.test(r.error.message)}));
 await pg.evaluate(()=>{window.__inboxCred={u:'acc',p:'pw'}});
 // ===== 7) الاستيراد من كشف ورقي =====
 const A=fs.readFileSync('/tmp/ocrA.txt','utf8'),Bd=fs.readFileSync('/tmp/ocrB.txt','utf8');
 await pg.evaluate(()=>{cases.length=0;cases.push({id:'e-1',no:'000001',name:'محمد أحمد علي حسن',nid:'28501011234567',phone:'01012345678',aid:[],visits:[],docs:[],family:[],needs:[]},{id:'e-2',no:'000002',name:'خالد سعيد رمضان',nid:'',phone:'',aid:[],visits:[],docs:[],family:[],needs:[]})});
 await pg.evaluate(()=>goPage('m79Imp'));await pg.waitForTimeout(400);
 await pg.fill('#m79t',A);await pg.click('#m79p');await pg.waitForTimeout(500);
 const rows=await pg.evaluate(()=>JKHImp79.state.rows.map(r=>[r.name,r.nid,r.phone,r.members]));
 ok('text → 10 rows with NID/members from real OCR output (pass-1 text only)',rows.length===10&&rows.filter(r=>r[1].length===14).length>=8&&rows[0][3]==='5'&&rows.every(r=>r[3]),JSON.stringify(rows.slice(0,2)));
 const ui=await pg.evaluate(()=>{const trs=[...document.querySelectorAll('#m79Imp tr[data-r]')];return {n:trs.length,sel:trs.map(t=>t.querySelector('[data-f=sel]').checked),f0:trs[0].querySelector('.m79fl').textContent,f7:trs[7].querySelector('.m79fl').textContent,go:document.getElementById('m79go').textContent}});
 ok('review grid: existing NID flagged ⛔ and NOT pre-selected',/موجود قبل كده/.test(ui.f0)&&ui.sel[0]===false&&ui.n===10,JSON.stringify(ui));
 ok('similar name to an existing case is flagged ⚠ (خالد سعيد رمضان)',/قريب من/.test(ui.f7)||/موجود/.test(ui.f7),ui.f7);
 ok('import button counts only selected rows (9)',/\(9\)/.test(ui.go),ui.go);
 await pg.fill('tr[data-r="1"] [data-f=name]','سعاد إبراهيم محمود');await pg.waitForTimeout(200);
 ok('editing a cell re-validates that row live',await pg.evaluate(()=>/سعاد|✔|⚠/.test(document.querySelector('tr[data-r="1"] .m79fl').textContent)));
 await pg.click('#m79go');await pg.waitForTimeout(500);
 const imp=await pg.evaluate(()=>{const n=cases.filter(c=>c.importBatch);return {total:cases.length,n:n.length,c:n.find(c=>c.nid==='27001011234561'),st:n[0]&&n[0].status,fs:n[0]&&n[0].fileStatus,nos:new Set(cases.map(c=>c.no)).size}});
 ok('imported 9 new cases, unique numbers, defaults (تحت الدراسة / جديد)',imp.n===9&&imp.total===11&&imp.nos===11&&imp.st==='تحت الدراسة'&&imp.fs==='جديد',JSON.stringify(imp));
 ok('NID-derived fields filled (birth/gender/governorate) + origin note',!!imp.c&&imp.c.birth==='1970-01-01'&&imp.c.gender==='أنثى'&&/مستورد من كشف ورقي/.test(imp.c.notes)&&imp.c.members===4,JSON.stringify(imp.c));
 ok('existing cases untouched by import',await pg.evaluate(()=>cases.find(c=>c.id==='e-1').name==='محمد أحمد علي حسن'&&cases.find(c=>c.id==='e-2').phone===''));
 await pg.evaluate(()=>{cases.find(c=>c.importBatch).visits.push({date:'2026-12-01',note:'x'})});
 await pg.click('#m79undo');await pg.waitForTimeout(400);
 const und=await pg.evaluate(()=>({left:cases.filter(c=>c.importBatch).length,total:cases.length}));
 ok('undo removes untouched imported cases, keeps the one that got a visit',und.left===1&&und.total===3,JSON.stringify(und));
 // ===== 8) OCR (مكتبة مزيّفة بنفس واجهة tesseract.js) =====
 await pg.evaluate(({A,B})=>{window.Tesseract={createWorker:async(lang)=>({setParameters:async()=>{},terminate:async()=>{},recognize:async()=>({data:{text:lang==='eng'?B:A}})})}},{A,B:Bd});
 await pg.evaluate(()=>{JKHImp79.state.rows=[];JKHImp79.state.img='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';renderM79()});
 await pg.evaluate(()=>{const i=new Image();i.src=JKHImp79.state.img});await pg.waitForTimeout(300);
 await pg.click('#m79ocr');await pg.waitForTimeout(2500);
 ok('OCR button runs the 2-pass pipeline (names pass + digits pass fused: all 10 phones + NIDs recovered)',await pg.evaluate(()=>JKHImp79.state.rows.length===10&&/تمت القراءة/.test(JKHImp79.state.ocrMsg)&&JKHImp79.state.rows.every(r=>/^01[0125]\d{8}$/.test(r.phone)&&r.nid.length===14)),await pg.evaluate(()=>JKHImp79.state.ocrMsg));
 // ===== 9) الأداء ووجود الصفحات في القائمة =====
 ok('both pages are registered in navigation',await pg.evaluate(()=>/i79Inq/.test(document.documentElement.innerHTML)&&/m79Imp/.test(document.documentElement.innerHTML)));
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
