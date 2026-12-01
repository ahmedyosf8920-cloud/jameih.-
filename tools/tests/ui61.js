const {chromium}=require('playwright');const dir=process.argv[2]||'/home/claude/jkh55';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(700);
 ok('checkbox under password',await pg.evaluate(()=>{const p=document.getElementById('loginPass'),c=document.getElementById('rememberMe');return !!c&&!!(p.compareDocumentPosition(c)&4)&&/حفظ بيانات الدخول/.test(document.getElementById('rememberRow').textContent)}));
 const stub=`ensureSb=async()=>{};loadCentral=async()=>{};startNotificationPolling=()=>{};startInbox=()=>{};startHeartbeat=()=>{};window.__calls=[];sb={rpc:async(fn,a)=>{__calls.push(fn);if(fn==='login_staff_session')return{data:{token:'TOK123',user:{name:'اختبار',role:'مدير النظام',username:'u1'}},error:null};if(fn==='staff_session_check')return{data:a.p_token==='TOK123'?{user:{name:'اختبار',role:'مدير النظام',username:'u1'}}:null,error:null};return{data:null,error:null}}}`;
 await pg.evaluate(stub);
 // 1) login with checkbox -> token stored, NOT password
 await pg.fill('#loginUser','u1');await pg.fill('#loginPass','SecretPw!9');await pg.check('#rememberMe');await pg.evaluate(()=>login());await pg.waitForTimeout(300);
 const st=await pg.evaluate(()=>({tok:localStorage.getItem('jkh_remember_tok'),u:localStorage.getItem('jkh_remember_user'),all:JSON.stringify(Object.assign({},localStorage))}));
 ok('token+username saved',/TOK123/.test(st.tok)&&st.u==='u1');
 ok('password never stored',!/SecretPw/.test(st.all));
 const init=`window.JKH_SUPABASE_URL='https://x.supabase.co';window.JKH_SUPABASE_ANON_KEY='k';window.__calls=[];window.supabase={createClient:()=>({rpc:async(fn,a)=>{__calls.push(fn);if(fn==='staff_session_check')return{data:a.p_token==='TOK123'?{user:{name:'اختبار',role:'مدير النظام',username:'u1'}}:null,error:null};if(fn==='login_staff_session')return{data:{token:'TOK123',user:{name:'اختبار',role:'مدير النظام',username:'u1'}},error:null};if(fn==='app_state_get')return{data:{data:{cases:[],distributions:[],boardMinutes:[]},version:1},error:null};return{data:null,error:null}},auth:{signOut:async()=>{}},from:()=>({select:()=>({then:()=>{}})}),channel:()=>({on(){return this},subscribe(){return this}})})}`;
 const open2=async(tok)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('  [console]',m.text().slice(0,160))});await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.addInitScript(init);if(tok!==undefined)await p.addInitScript(t=>{localStorage.setItem('jkh_remember_tok',t)},tok);await p.goto('file://'+dir+'/index.html');await p.evaluate(()=>{loadCentral=async()=>{};startNotificationPolling=()=>{};startInbox=()=>{};startHeartbeat=()=>{}}).catch(()=>{});await p.waitForTimeout(900);return p};
 const p2=await open2();
 ok('auto login on new session',await p2.evaluate(()=>document.getElementById('app').classList.contains('show')&&document.getElementById('who').textContent.includes('اختبار')&&__calls.includes('staff_session_check')),await p2.evaluate(()=>JSON.stringify(__calls)));
 ok('username prefilled + box ticked',await p2.evaluate(()=>document.getElementById('loginUser').value==='u1'&&document.getElementById('rememberMe').checked));
 // 3) bad token -> login screen, token removed
 await ctx.clearCookies();const p3=await b.newContext().then(c=>c.newPage());await p3.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p3.addInitScript(init);await p3.addInitScript(()=>{localStorage.setItem('jkh_remember_tok',JSON.stringify({u:'u1',p:'BAD',tok:true}))});await p3.goto('file://'+dir+'/index.html');await p3.waitForTimeout(900);
 ok('bad token rejected and cleared',await p3.evaluate(()=>!document.getElementById('app').classList.contains('show')&&!localStorage.getItem('jkh_remember_tok')));
 // 4) logout clears token; unchecked login clears all
 await p2.evaluate(()=>localStorage.setItem('jkh_remember_tok','{"u":"u1","p":"x","tok":true}'));await p2.evaluate(()=>{window.__inboxCred=null;logout()});await p2.waitForTimeout(300);
 ok('logout clears token',await p2.evaluate(()=>!localStorage.getItem('jkh_remember_tok')));
 await p2.fill('#loginUser','u1');await p2.fill('#loginPass','x');await p2.uncheck('#rememberMe');await p2.evaluate(()=>login());await p2.waitForTimeout(300);
 ok('unchecked -> nothing remembered',await p2.evaluate(()=>!localStorage.getItem('jkh_remember_tok')&&!localStorage.getItem('jkh_remember_user')));
 // v62: رقم الإصدار + شهادة التقدير
 ok('login shows real version',await pg.evaluate(()=>document.getElementById('loginVer').textContent==='الإصدار 75.0'));
 const pa=await ctx.newPage();await pa.goto('file://'+dir+'/volunteer-admin.html');await pa.waitForTimeout(500);
 const ra=await pa.evaluate(async()=>{const c=await VDocs.render({code:'V',status:'مقبول',payload:{name:'متطوع اختبار'}},'appr',{period:'2026'});const pdf=await VDocs.pdf(c,'appr');return {w:c.width,h:c.height,pdf:pdf.size}});
 ok('appreciation certificate renders + PDF (works even from file://)',ra.w===3072&&ra.h===2048&&ra.pdf>20000,JSON.stringify(ra));
 ok('no page errors',errs.length===0,errs.join('|'));await b.close()})();
