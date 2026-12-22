const {chromium}=require('playwright');const dir=process.argv[2]||'/home/claude/final84';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:850}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(700);
 await pg.evaluate(`ensureSb=async()=>{};loadCentral=async()=>{};startNotificationPolling=()=>{};startInbox=()=>{};startHeartbeat=()=>{};
  sb={rpc:async(fn)=>fn==='login_staff_session'?{data:{token:'T',user:{name:'م',role:'مدير النظام',username:'adm'}},error:null}:{data:null,error:{message:'x'}},from:()=>({select:async()=>({data:[],error:null})}),storage:{from:()=>({})}}`);
 await pg.fill('#loginUser','adm');await pg.fill('#loginPass','pw');await pg.evaluate(()=>login());await pg.waitForTimeout(600);
 // duplicate with same number
 await pg.evaluate(()=>{cases.length=0;const base={no:'000602',name:'هدى رمضان جبر',nid:'29611052200502',phone:'01012345678',area:'كوم ابو خلاد',members:3,created:'2026-10-28',aid:[]};cases.push(Object.assign({id:'id-aaaaa'},base),Object.assign({id:'id-bbbbb'},base),{id:'id-c',no:'000700',name:'سعاد محمود علي حسن',nid:'28001012200111',members:2,aid:[]})});
 await pg.evaluate(()=>goPage('d78Dup'));await pg.waitForTimeout(200);await pg.evaluate(()=>document.getElementById('d78run').click());await pg.waitForTimeout(500);
 const t=await pg.evaluate(()=>document.getElementById('d78Dup').innerText);
 ok('same-number duplicate is called out as a double-entry',/نفس رقم الملف/.test(t)&&/مطابقة تمامًا/.test(t),t.slice(0,200));
 ok('delete-copy buttons present',await pg.evaluate(()=>document.querySelectorAll('[data-d78x]').length===2));
 await pg.evaluate(()=>document.querySelector('[data-d78x][data-w="b"]').click());await pg.waitForTimeout(300);
 const left=await pg.evaluate(()=>({n:cases.length,ids:cases.map(c=>c.id)}));
 ok('one copy deleted, original kept',left.n===2&&left.ids.indexOf('id-aaaaa')>=0&&left.ids.indexOf('id-bbbbb')<0,JSON.stringify(left));
 // delivery sheet print
 const h=await pg.evaluate(async()=>{let got='';window.JKHNative={printHtml:(html,t)=>{got=html}};const rows=[];for(let i=0;i<13;i++)rows.push({caseNo:'00'+i,caseName:'مستلم رقم '+i,nid:'2850101123'+String(1000+i),social:'أرملة',members:3});
  await JKHSign84.printSheet({name:'كفالات مؤسسة البركة',rows});return {imgs:(got.match(/<img /g)||[]).length,hasTitle:got.indexOf('كفالات')>=0}});
 ok('delivery sheet → 13 rows = 2 A4 pages via print dialog',h.imgs===2&&h.hasTitle,JSON.stringify(h));
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
