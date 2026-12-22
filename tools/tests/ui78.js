const {chromium}=require('playwright');const dir=process.argv[2]||'/home/claude/w/jameih.--main';const fs=require('fs');
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(800);
 await pg.evaluate(`ensureSb=async()=>{};loadCentral=async()=>{};startNotificationPolling=()=>{};startInbox=()=>{};startHeartbeat=()=>{};window.__issued=[];
  sb={rpc:async(fn,a)=>{if(fn==='login_staff_session')return{data:{token:'T',user:{name:'مدير',role:'مدير النظام',username:'u1'}},error:null};
   if(fn==='receipt_issue'){__issued.push(a);return{data:{no:'R-2026-000045',code:'ABCD1234',amount:a.p_amount},error:null}}return{data:null,error:null}}};window.__inboxCred={u:'u1',p:'x'}`);
 await pg.fill('#loginUser','u1');await pg.fill('#loginPass','x');await pg.evaluate(()=>login());await pg.waitForTimeout(500);
 ok('app is up (logged in)',await pg.evaluate(()=>document.getElementById('app').classList.contains('show')));
 // ---- بيانات تجريبية (وهمية) ----
 await pg.evaluate(()=>{const mk=(id,no,name,o)=>Object.assign({id,no,name,nid:'',husband:'',wife:'',phone:'',wa:'',area:'الشرق',address:'',members:4,needs:[],priority:'عادي',status:'نشط',social:'متزوج',family:[],aid:[],docs:[],visits:[],created:'2026-01-01'},o||{});
  cases.length=0;cases.push(
   mk('11111111-1111-4111-8111-111111111111','000001','محمد أحمد علي حسن',{nid:'28501011234567',phone:'01012345678',address:'شارع النيل بجوار المسجد'}),
   mk('22222222-2222-4222-8222-222222222222','000002','محمد احمد على حسن',{phone:'01012345678',address:'ش النيل بجوار المسجد'}),
   mk('33333333-3333-4333-8333-333333333333','000003','سعاد إبراهيم محمود',{nid:'27001011234561',husband:'عبد الرحمن صالح'}),
   mk('44444444-4444-4444-8444-444444444444','000004','سعاده ابراهيم محمود',{}),
   mk('55555555-5555-4555-8555-555555555555','000005','فاطمة السيد عبد العال',{nid:'28501011234567'}),
   mk('66666666-6666-4666-8666-666666666666','000006','نجلاء مصطفى كامل',{phone:'01099998888'}),
   mk('77777777-7777-4777-8777-777777777777','000007','محمد علي',{}),
   mk('88888888-8888-4888-8888-888888888888','000008','محمد علي',{area:'الغرب'}));
  donations.length=0;donations.push(
   {id:'d1',no:'D000001',donor:'أحمد المتبرع',kind:'نقدي',amount:500,description:'صدقة',date:'2026-03-02',receipt:'101',by:'مدير',method:'نقدي'},
   {id:'d2',no:'D000002',donor:'احمد المتبرع',kind:'نقدي',amount:250,description:'زكاة',date:'2026-05-10',receipt:'102',by:'مدير',officialNo:'R-2026-000010',officialCode:'ZZ11AA22'},
   {id:'d3',no:'D000003',donor:'أحمد المتبرع',kind:'عيني',amount:0,description:'بطاطين',date:'2026-06-01',receipt:'103',by:'مدير'},
   {id:'d4',no:'D000004',donor:'شركة النور',kind:'نقدي',amount:2000,description:'كفالة',date:'2025-12-30',receipt:'90',by:'مدير'});
  window.EXTRA=window.EXTRA||{};EXTRA.donors=[{id:'dn1',name:'أحمد المتبرع',phone:'01155556666'}];});
 // ===== 1) مولّد QR داخل الصفحة + إيصال PDF =====
 const rp=await pg.evaluate(async()=>{const d=donations[0];const b=await JKH78.receiptPdf(d);const buf=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=8192)s+=String.fromCharCode.apply(null,buf.subarray(i,i+8192));return {size:b.size,type:b.type,no:d.officialNo,code:d.officialCode,b64:btoa(s),issued:__issued.length}});
 fs.writeFileSync('/home/claude/t/r1.pdf',Buffer.from(rp.b64,'base64'));
 ok('receipt: official number issued automatically (once)',rp.no==='R-2026-000045'&&rp.code==='ABCD1234'&&rp.issued===1,JSON.stringify([rp.no,rp.issued]));
 ok('receipt: real PDF',rp.type==='application/pdf'&&rp.size>20000,String(rp.size));
 const cc=await pg.evaluate(async()=>{await JKH78.receiptPdf(donations[0]);return __issued.length});ok('receipt: not re-issued on second PDF',cc===1);
 const sp=await pg.evaluate(async()=>{const g=JKH78.yearGroups('2026');const a=g.find(x=>/احمد|أحمد/.test(x.name));const b=await JKH78.statementPdf(a,'2026');const buf=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=8192)s+=String.fromCharCode.apply(null,buf.subarray(i,i+8192));
   return {n:g.length,sum:a.sum,cnt:a.list.length,inkind:a.inKind,size:b.size,b64:btoa(s)}});
 fs.writeFileSync('/home/claude/t/s1.pdf',Buffer.from(sp.b64,'base64'));
 ok('statement: names "أحمد/احمد" merged into one donor, 2026 only',sp.n===1&&sp.sum===750&&sp.cnt===3&&sp.inkind===1,JSON.stringify(sp));
 // ===== 2) صفحة الإيصالات =====
 await pg.evaluate(()=>goPage('r78Don'));await pg.waitForTimeout(400);
 ok('r78 page renders donations + yearly statements',await pg.evaluate(()=>{const h=document.getElementById('r78Don');return h.classList.contains('active')||getComputedStyle(h).display!=='none'?(h.querySelectorAll('[data-r78d]').length===4&&h.querySelectorAll('[data-r78p]').length===1):false}));
 const dlp=pg.waitForEvent('download');await pg.click('[data-r78d="d2"]');const dw=await dlp;ok('PDF button downloads a .pdf file',/^receipt-102\.pdf$/.test(dw.suggestedFilename()),dw.suggestedFilename());
 // مشاركة: نحاكي navigator.share بالملفات
 const sh=await pg.evaluate(async()=>{let got=null;navigator.canShare=()=>true;navigator.share=async(o)=>{got={n:o.files[0].name,t:o.files[0].type,txt:o.text}};document.querySelector('[data-r78s="d2"]').click();await new Promise(r=>setTimeout(r,1500));return got});
 ok('thank-you share sends the PDF file + thank text with verify link',!!sh&&sh.t==='application/pdf'&&/شكر|تبرعكم/.test(sh.txt)&&/verify\.html\?no=R-2026-000010&c=ZZ11AA22/.test(sh.txt)&&/ahmedyosf8920-cloud\.github\.io/.test(sh.txt),JSON.stringify(sh));
 // ===== 3) مسح الكارنيه =====
 const rc=await pg.evaluate(()=>{const r=t=>{const c=JKH78.resolveCase(t);return c?c.no:null};return [r('JKH:C:000003:XYZ'),r('11111111-1111-4111-8111-111111111111'),r('28501011234567'),r('https://x.io/c?no=5'),r('٠٠٠٠٠٦'),r('7'),r('zzz'),r('{"id":"33333333-3333-4333-8333-333333333333"}')]});
 ok('resolveCase understands card formats (JKH code, uuid, NID, URL, Arabic digits, plain number, JSON)',JSON.stringify(rc)===JSON.stringify(['000003','000001','000001','000005','000006','000007',null,'000003']),JSON.stringify(rc));
 ok('card code roundtrip',await pg.evaluate(()=>JKH78.resolveCase(JKH78.cardCode(cases[5])).id===cases[5].id));
 await pg.evaluate(()=>{EXTRA.sheets=[{id:'sh1',name:'كشف تجريبي',date:'2026-12-01',status:'جاري',rows:[{caseId:cases[0].id,caseNo:'000001',caseName:cases[0].name,qty:'كرتونة'},{caseId:cases[2].id,caseNo:'000003',caseName:cases[2].name,qty:'كرتونة'},{caseId:cases[5].id,caseNo:'000006',caseName:cases[5].name,qty:'كرتونة',received:true,recvAt:'2026-12-02'}]}];
  document.body.insertAdjacentHTML('beforeend','<div id="shOv"><button onclick="Sheets.print(\'sh1\')">طباعة</button><table>'+EXTRA.sheets[0].rows.map((r,i)=>'<tr><td><input type="checkbox" id="shr'+i+'"'+(r.received?' checked disabled':'')+'></td></tr>').join('')+'</table><button id="svbtn">حفظ حالة الاستلام</button></div>');window.__saved=0;document.getElementById('svbtn').onclick=()=>window.__saved++});
 await pg.waitForTimeout(400);
 ok('sheet dialog gets the scan button',await pg.evaluate(()=>!!document.querySelector('#shOv [data-q78s]')));
 await pg.evaluate(()=>{window.BarcodeDetector=class{constructor(){}async detect(){return window.__qr?[{rawValue:window.__qr}]:[]}};navigator.mediaDevices.getUserMedia=async()=>{const c=document.createElement('canvas');c.width=64;c.height=64;return c.captureStream(5)}});
 await pg.click('#shOv [data-q78s]');await pg.waitForTimeout(500);
 const scanOne=async(v)=>{await pg.evaluate(v=>{window.__qr=v},v);await pg.waitForTimeout(700);await pg.evaluate(()=>{window.__qr=''});};
 await scanOne('JKH:C:000001:AAA');
 ok('scan ticks the right recipient + records scanAt/scanBy',await pg.evaluate(()=>document.getElementById('shr0').checked&&!!EXTRA.sheets[0].rows[0].scanAt&&EXTRA.sheets[0].rows[0].scanBy==='مدير'));
 ok('scan UI shows success line',await pg.evaluate(()=>/✔/.test(document.getElementById('q78sl').textContent)&&/محمد أحمد علي حسن/.test(document.getElementById('q78sl').textContent)));
 await scanOne('JKH:C:000006:AAA');
 ok('already-received beneficiary → warning (not ticked twice)',await pg.evaluate(()=>/استلم قبل كده/.test(document.getElementById('q78sl').textContent)));
 await scanOne('JKH:C:000004:AAA');
 ok('beneficiary not in the sheet → rejected',await pg.evaluate(()=>/مش موجود في الكشف/.test(document.getElementById('q78sl').textContent)));
 await pg.fill('#q78si','000003');await pg.click('#q78sk');await pg.waitForTimeout(200);
 ok('manual entry works (typed case number)',await pg.evaluate(()=>document.getElementById('shr1').checked&&EXTRA.sheets[0].rows[1].scanAt));
 await pg.fill('#q78si','000003');await pg.click('#q78sk');await pg.waitForTimeout(200);
 ok('same card twice in a row is not counted twice',await pg.evaluate(()=>/اتمسح قبل كده|استلم قبل كده/.test(document.getElementById('q78sl').textContent)));
 await pg.click('#q78sx');await pg.waitForTimeout(200);
 ok('closing offers to save and clicks «حفظ حالة الاستلام»',await pg.evaluate(()=>window.__saved===1));
 // ===== 4) كشف التكرار =====
 const du=await pg.evaluate(()=>{const r=JKH78.findDups();return r.map(x=>[x.a.no,x.b.no,x.cls,x.score,x.why.join('|')])});
 const has=(a,b)=>du.find(x=>(x[0]===a&&x[1]===b)||(x[0]===b&&x[1]===a));
 ok('same NID → confirmed (000001 / 000005)',has('000001','000005')&&has('000001','000005')[2]===3,JSON.stringify(du));
 ok('أحمد/احمد + علي/على + same phone & address → strong',has('000001','000002')&&has('000001','000002')[2]>=2,JSON.stringify(has('000001','000002')));
 ok('سعاد/سعاده ابراهيم محمود (ة/ه + همزة) detected',!!has('000003','000004'),JSON.stringify(du));
 ok('unrelated names are NOT flagged (نجلاء مصطفى كامل)',!du.some(x=>x[0]==='000006'||x[1]==='000006'));
 ok('two-word same name "محمد علي" is only weak (not strong)',(has('000007','000008')||[0,0,0])[2]<=1);
 await pg.evaluate(()=>goPage('d78Dup'));await pg.waitForTimeout(300);await pg.click('#d78run');await pg.waitForTimeout(900);
 ok('duplicates page lists results with actions',await pg.evaluate(()=>document.querySelectorAll('#d78Dup [data-d78n]').length>=3));
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#d78Dup .card')].find(c=>/000003/.test(c.textContent)&&/000004/.test(c.textContent));b.querySelector('[data-d78d]').click()});await pg.waitForTimeout(200);
 ok('mark as duplicate saved in EXTRA.dup78',await pg.evaluate(()=>(EXTRA.dup78||[]).some(x=>x.st==='dup')));
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#d78Dup .card')].find(c=>/000007/.test(c.textContent)&&/000008/.test(c.textContent));b.querySelector('[data-d78n]').click()});await pg.waitForTimeout(200);
 ok('«مش تكرار» hides the pair',await pg.evaluate(()=>!/000007/.test(document.getElementById('d78Dup').textContent.replace(/لا توجد/,''))||!([...document.querySelectorAll('#d78Dup .card')].some(c=>/000007/.test(c.textContent)&&/000008/.test(c.textContent)))));
 await pg.evaluate(()=>{openDetail(cases[2].id)});await pg.waitForTimeout(300);
 ok('case file shows ⚠ duplicate warning',await pg.evaluate(()=>/معلّمة كمكررة/.test(document.getElementById('data').textContent)&&/سعاده/.test(document.getElementById('data').textContent)));
 await pg.evaluate(()=>closeM&&closeM('detailModal'));
 // تنبيه أثناء التسجيل
 await pg.evaluate(()=>{document.getElementById('detailModal').classList.add('hidden');openCase&&openCase()});await pg.waitForTimeout(300);
 await pg.fill('#name','محمد احمد علي حسين');await pg.waitForTimeout(500);
 ok('typing a similar name in the new-case form shows a warning',await pg.evaluate(()=>{const h=document.getElementById('q78Hint');return !!h&&h.style.display==='block'&&/000001|000002/.test(h.textContent)}));
 await pg.fill('#name','زينب مختار فؤاد');await pg.waitForTimeout(500);
 ok('...and clears for a different name',await pg.evaluate(()=>document.getElementById('q78Hint').style.display==='none'));
 // ===== 5) الأداء =====
 const perf=await pg.evaluate(()=>{const f=['محمد','احمد','محمود','علي','حسن','ابراهيم','مصطفى','سعيد','عبد الله','يوسف','خالد','طارق','هشام','ياسر','كريم','عادل','سيد','رضا','فتحي','جمال'];let n=0;cases.length=0;
  for(let i=0;i<3000;i++){const nm=[f[i%20],f[(i*7+3)%20],f[(i*13+5)%20],f[(i*3+11)%20]].join(' ');cases.push({id:'p'+i,no:String(i+10),name:nm,nid:'',phone:'',address:'',aid:[]})}
  const t=performance.now();const r=JKH78.findDups();return {ms:Math.round(performance.now()-t),n:r.length}});
 ok('3000 cases scanned in <6s ('+perf.ms+' ms)',perf.ms<6000,JSON.stringify(perf));
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
