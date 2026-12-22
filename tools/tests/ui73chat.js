// اختبار شامل للشات على Postgres حقيقي (الدوال من supabase/chat_v73.sql) — يحتاج PG_PORT/PG_SOCK
const {chromium}=require('playwright');const {execFileSync}=require('child_process');
const dir=process.argv[2]||'/home/claude/jkh55';const SOCK=process.env.PG_SOCK||'/tmp/pg',PORT=process.env.PG_PORT||'5544';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
const q=v=>v===null||v===undefined?'NULL':typeof v==='number'||typeof v==='boolean'?String(v):"'"+String(v).replace(/'/g,"''")+"'";
function rpc(fn,args){const a=Object.entries(args||{}).map(([k,v])=>k+'=>'+q(v)).join(',');
 try{const out=execFileSync('psql',['-h',SOCK,'-p',PORT,'-U','postgres','-d','t','-At','-c',"set role anon; select "+fn+"("+a+")::text"],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  const line=out.split('\n').filter(x=>x&&x!=='SET').join('');return {data:line?JSON.parse(line):null,error:null}}
 catch(e){const m=(e.stderr||'').toString();const mm=m.match(/ERROR:\s*(.*)/);return {data:null,error:{message:mm?mm[1]:m}}}}
(async()=>{try{execFileSync('psql',['-h',SOCK,'-p',PORT,'-U','postgres','-d','t','-qc',"truncate chat_messages restart identity; truncate chat_status; update chat_settings set locked=false, rev=0"])}catch(e){}
 const b=await chromium.launch();const errs=[];
 async function mk(u,p){const ctx=await b.newContext({viewport:{width:900,height:900}});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
  await pg.exposeFunction('__rpc',(fn,a)=>rpc(fn,a));
  await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(700);
  await pg.evaluate(([u,p])=>{window.sb={rpc:(fn,a)=>window.__rpc(fn,a)};window.__inboxCred={u,p};
    session={role:u==='admin'?'مدير النظام':'متطوع',name:u,permissions:u==='admin'?null:['cases']};document.getElementById('login').style.display='none';document.getElementById('app').classList.add('show');},[u,p]);return pg}
 const A=await mk('admin','a1'),V=await mk('v1','p1'),W=await mk('v2','p2');
 await A.evaluate(()=>{try{renderAll()}catch(e){}});
 ok('chat section visible to volunteer with limited permissions',await V.evaluate(()=>{try{goPage('home')}catch(e){}return document.getElementById('app').innerText.includes('مجتمع الخير للجميع')}));
 for(const p of [A,V,W]){await p.evaluate(()=>{goPage('ch73Chat')});await p.waitForTimeout(700)}
 ok('title and rules shown',await V.$eval('#ch73Chat',e=>/مجتمع الخير للجميع/.test(e.innerText)&&/آداب الحوار/.test(e.innerText)));
 await V.fill('#ch73T','السلام عليكم');await V.click('#ch73S');await V.waitForTimeout(700);
 ok('volunteer message appears',await V.$eval('#ch73List',e=>/السلام عليكم/.test(e.innerText)));
 await W.evaluate(()=>JKHChat73.poll(false));await W.waitForTimeout(400);
 ok('other volunteer receives it (polling)',await W.$eval('#ch73List',e=>/السلام عليكم/.test(e.innerText)));
 // reply
 await W.evaluate(()=>{document.querySelector('#ch73List .ch-row .ch-m button').click()});await W.fill('#ch73T','وعليكم السلام');await W.click('#ch73S');await W.waitForTimeout(700);
 ok('reply shows quote',await W.$eval('#ch73List',e=>!!e.querySelector('.ch-q')&&/متطوع|v1/.test(e.querySelector('.ch-q').innerText)));
 // admin
 await A.evaluate(()=>JKHChat73.poll(false));await A.waitForTimeout(400);
 await A.fill('#ch73T','أهلاً بالجميع');await A.click('#ch73S');await A.waitForTimeout(600);
 await V.evaluate(()=>JKHChat73.poll(false));await V.waitForTimeout(400);
 ok('admin badge on admin message',await V.$eval('#ch73List',e=>!!e.querySelector('.adm .ch-badge')));
 ok('volunteer has no admin controls (no members button)',await V.evaluate(()=>!document.body.innerText.includes('👥 الأعضاء')));
 ok('admin has members/lock/settings',await A.evaluate(()=>document.body.innerText.includes('👥 الأعضاء')&&document.body.innerText.includes('قفل الشات')));
 // mute v2 via UI
 await A.evaluate(()=>JKHChat73.poll(false));await A.waitForTimeout(300);
 await A.evaluate(()=>{const row=[...document.querySelectorAll('#ch73List .ch-row')].find(r=>r.querySelector('.ch-nm').innerText.includes('٢'));[...row.querySelectorAll('.ch-m button')].find(b=>/إدارة/.test(b.textContent)).click()});await A.waitForTimeout(200);
 await A.click('#ch73Menu >> text=إجراء على');await A.waitForTimeout(200);
 await A.selectOption('#ch73A','mute');await A.selectOption('#ch73D','10');await A.fill('#ch73R','سبام');A.on('dialog',d=>d.accept());await A.click('#ch73Go');await A.waitForTimeout(800);
 await W.evaluate(()=>JKHChat73.poll(false));await W.waitForTimeout(400);
 ok('muted user: composer disabled + note with reason',await W.evaluate(()=>document.getElementById('ch73T').disabled&&/مكتوم/.test(document.getElementById('ch73Chat').innerText)&&/سبام/.test(document.getElementById('ch73Chat').innerText)));
 const mres=await W.evaluate(async()=>{try{await JKHChat73.call('chat_send',{p_body:'تحايل'});return 'sent'}catch(e){return e.message}});
 ok('server refuses muted write even via direct call',/مكتوم/.test(mres),mres);
 ok('muted user can still read',await W.$eval('#ch73List',e=>/أهلاً بالجميع/.test(e.innerText)));
 // block
 await A.evaluate(()=>JKHChat73.actionDialog({username:'v2',name:'متطوع ٢'}));await A.selectOption('#ch73A','block');await A.fill('#ch73R','مخالفة');await A.click('#ch73Go');await A.waitForTimeout(800);
 await W.evaluate(()=>JKHChat73.poll(false));await W.waitForTimeout(400);
 ok('blocked user sees «حسابك محظور من الإدارة» and no messages',await W.evaluate(()=>/حسابك محظور من الإدارة/.test(document.getElementById('ch73Chat').innerText)&&!document.getElementById('ch73List')));
 // kick v1
 await A.evaluate(()=>JKHChat73.actionDialog({username:'v1',name:'متطوع ١'}));await A.selectOption('#ch73A','kick');await A.click('#ch73Go');await A.waitForTimeout(800);
 await V.evaluate(()=>JKHChat73.poll(false));await V.waitForTimeout(400);
 ok('kicked user sees removal notice',await V.evaluate(()=>/تم إخراجك من المجتمع/.test(document.getElementById('ch73Chat').innerText)));
 // members panel
 await A.evaluate(()=>[...document.querySelectorAll('.ch-top button')].find(b=>/الأعضاء/.test(b.textContent)).click());await A.waitForTimeout(700);
 const mem=await A.$eval('#ch73Mem',e=>e.innerText);
 ok('members panel lists states',/محظور/.test(mem)&&/مطرود/.test(mem)&&/المدير/.test(mem));
 // restore both
 for(const u of ['v1','v2']){await A.evaluate(u=>JKHChat73.actionDialog({username:u,name:u}),u);await A.selectOption('#ch73A','restore');await A.click('#ch73Go');await A.waitForTimeout(500)}
 await A.evaluate(()=>document.getElementById('ch73Mem')?.remove());
 await V.evaluate(()=>JKHChat73.poll(false));await V.waitForTimeout(400);
 ok('restored user can write again',await V.evaluate(()=>!!document.getElementById('ch73T')&&!document.getElementById('ch73T').disabled));
 // lock
 await A.evaluate(()=>[...document.querySelectorAll('.ch-top button')].find(b=>/قفل/.test(b.textContent)).click());await A.waitForTimeout(700);
 await V.evaluate(()=>JKHChat73.poll(false));await V.waitForTimeout(400);
 ok('locked chat disables volunteers',await V.evaluate(()=>document.getElementById('ch73T').disabled&&/مقفول/.test(document.getElementById('ch73Chat').innerText)));
 await A.evaluate(()=>[...document.querySelectorAll('.ch-top button')].find(b=>/فتح/.test(b.textContent)).click());await A.waitForTimeout(600);
 // delete by admin
 await A.evaluate(()=>JKHChat73.poll(false));await A.waitForTimeout(300);
 await A.evaluate(()=>{const row=[...document.querySelectorAll('#ch73List .ch-row')].find(r=>r.innerText.includes('وعليكم السلام'));[...row.querySelectorAll('.ch-m button')].find(b=>/إدارة/.test(b.textContent)).click()});await A.waitForTimeout(200);
 await A.click('#ch73Menu >> text=حذف الرسالة');await A.waitForTimeout(800);
 await V.evaluate(()=>JKHChat73.poll(false));await V.waitForTimeout(400);
 ok('deleted message replaced for everyone',await V.$eval('#ch73List',e=>!/وعليكم السلام/.test(e.innerText)&&/تم حذف هذه الرسالة/.test(e.innerText)));
 // unauth / function missing handling
 const bad=await V.evaluate(async()=>{window.__inboxCred={u:'v1',p:'WRONG'};try{await JKHChat73.call('chat_me');return 'ok'}catch(e){return e.message}});
 ok('wrong password rejected by server',/غير مصرح/.test(bad),bad);
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
