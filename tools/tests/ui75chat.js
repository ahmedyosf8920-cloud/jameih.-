// v75: صوت/صورة/فيديو في الشات على Postgres حقيقي (chat_v73.sql + chat_v75.sql) — يحتاج PG_PORT/PG_SOCK
const {chromium}=require('playwright');const {execFileSync}=require('child_process');
const dir=process.argv[2]||'/home/claude/jkh55';const SOCK=process.env.PG_SOCK||'/tmp/pg',PORT=process.env.PG_PORT||'5544';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
const q=v=>v===null||v===undefined?'NULL':Array.isArray(v)?"array["+v.map(Number).join(',')+"]::bigint[]":typeof v==='object'?"'"+JSON.stringify(v).replace(/'/g,"''")+"'::jsonb":typeof v==='number'||typeof v==='boolean'?String(v):"'"+String(v).replace(/'/g,"''")+"'";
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

 const sql=(c)=>execFileSync('psql',['-h',SOCK,'-p',PORT,'-U','postgres','-d','t','-Atc',c],{encoding:'utf8'}).trim();
 const A=await mk('admin','a1'),V=await mk('v1','p1'),W=await mk('v2','p2');
 const stubs=async(p)=>{await p.evaluate(()=>{window.__up=[];window.__del=[];
   JKHDocs.upload=async(s,b,path,bl,o)=>{__up.push({b,path,size:bl.size,ct:o.contentType});return {data:{path},error:null}};
   JKHDocs.resolve=async u=>'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
   JKHDocs.call=async(b)=>{__del.push(b);return {removed:(b.paths||[]).length}};
   navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop(){}}]});
   window.MediaRecorder=class{constructor(){this.state='inactive';this.mimeType='audio/webm;codecs=opus'}static isTypeSupported(){return true}
     start(){this.state='recording';setTimeout(()=>this.ondataavailable&&this.ondataavailable({data:new Blob([new Uint8Array(3000)],{type:'audio/webm'})}),50)}
     stop(){this.state='inactive';setTimeout(()=>this.onstop&&this.onstop(),20)}}})};
 for(const p of [A,V,W]){await p.evaluate(()=>{goPage('ch73Chat')});await p.waitForTimeout(600);await stubs(p)}
 V.on('dialog',d=>{window.__dlg=d.message();d.accept()});
 let dl='';V.removeAllListeners('dialog');V.on('dialog',d=>{dl=d.message();d.accept()});
 ok('media buttons present',await V.evaluate(()=>!!document.getElementById('ch73Mic')&&!!document.getElementById('ch73Pic')&&!!document.getElementById('ch73Vid')));
 // audio
 await V.click('#ch73Mic');await V.waitForTimeout(150);
 ok('recording UI shows timer + send/cancel',await V.evaluate(()=>/00:0\d \/ 01:00/.test(document.getElementById('ch73In').innerText)&&!!document.getElementById('ch73RecOk')));
 await V.waitForTimeout(1200);await V.click('#ch73RecOk');await V.waitForTimeout(900);
 const up1=await V.evaluate(()=>__up[0]);
 ok('audio uploaded under chat/<user>/ as webm',up1&&/^chat\/v1\/\d+\.webm$/.test(up1.path)&&up1.ct==='audio/webm',JSON.stringify(up1));
 ok('audio message appears with player',await V.$eval('#ch73List',e=>!!e.querySelector('audio')&&/رسالة صوتية|⏱/.test(e.innerText+'⏱')));
 const secs=sql("select media_secs from chat_messages where media_kind='audio' order by id desc limit 1");
 ok('server stored kind/path/secs (1..60)',+secs>=1&&+secs<=60,secs);
 // other user receives, append-only keeps existing audio node
 await W.evaluate(()=>JKHChat73.poll(false));await W.waitForTimeout(400);
 ok('other volunteer sees the audio player',await W.$eval('#ch73List',e=>!!e.querySelector('audio')));
 await W.evaluate(()=>{window.__aud=document.querySelector('#ch73List audio')});
 await V.fill('#ch73T','رسالة نصية');await V.click('#ch73S');await V.waitForTimeout(500);
 await W.evaluate(()=>JKHChat73.poll(false));await W.waitForTimeout(400);
 ok('new message appended without rebuilding (playing audio not interrupted)',await W.evaluate(()=>window.__aud===document.querySelector('#ch73List audio')&&/رسالة نصية/.test(document.getElementById('ch73List').innerText)));
 // image
 let [fc]=await Promise.all([V.waitForEvent('filechooser'),V.click('#ch73Pic')]);
 const png=await V.evaluate(()=>{const c=document.createElement('canvas');c.width=2400;c.height=1600;const x=c.getContext('2d');x.fillStyle='#39a';x.fillRect(0,0,2400,1600);return c.toDataURL('image/png').split(',')[1]});
 await fc.setFiles({name:'a.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await V.waitForTimeout(1200);
 const up2=await V.evaluate(()=>__up[1]);
 ok('image compressed to jpeg and uploaded',up2&&/\.jpg$/.test(up2.path)&&up2.ct==='image/jpeg'&&up2.size<300000,JSON.stringify(up2));
 ok('image bubble rendered',await V.$eval('#ch73List',e=>!!e.querySelector('img.ch-img')));
 // video: too big then ok
 [fc]=await Promise.all([V.waitForEvent('filechooser'),V.click('#ch73Vid')]);
 await fc.setFiles({name:'big.mp4',mimeType:'video/mp4',buffer:Buffer.alloc(16*1024*1024)});await V.waitForTimeout(500);
 ok('video >15MB refused with message and no upload',/15 ميجا/.test(dl)&&await V.evaluate(()=>__up.length===2),dl);
 [fc]=await Promise.all([V.waitForEvent('filechooser'),V.click('#ch73Vid')]);
 await fc.setFiles({name:'s.mp4',mimeType:'video/mp4',buffer:Buffer.alloc(200000)});await V.waitForTimeout(1000);
 ok('small video uploaded and shown',await V.evaluate(()=>__up.length===3&&/\.mp4$/.test(__up[2].path)&&!!document.querySelector('#ch73List video')));
 // server validation (direct calls)
 const bad=await V.evaluate(async()=>{const r={};const t=async(k,m)=>{try{await JKHChat73.call('chat_send',{p_body:'',p_media:m});r[k]='ok'}catch(e){r[k]=e.message}};
   await t('other','{}'&&{kind:'image',path:'chat/v2/1700000000000.jpg',size:1000});
   await t('kind',{kind:'exe',path:'chat/v1/1700000000001.jpg',size:1});
   await t('long',{kind:'audio',path:'chat/v1/1700000000002.webm',secs:90,size:1000});
   await t('big',{kind:'video',path:'chat/v1/1700000000003.mp4',size:99999999});
   await t('traversal',{kind:'image',path:'chat/v1/../x.jpg',size:1});return r});
 ok('server rejects other user path / bad kind / >60s / >15MB / traversal',/غير صالح/.test(bad.other)&&/غير مدعوم/.test(bad.kind)&&/60 ثانية/.test(bad.long)&&/15 ميجا/.test(bad.big)&&/غير صالح/.test(bad.traversal),JSON.stringify(bad));
 // mute blocks media
 await A.evaluate(()=>JKHChat73.call('chat_admin',{p_action:'mute',p_target:'v1',p_minutes:10,p_reason:'x'}));
 const mm=await V.evaluate(async()=>{try{await JKHChat73.call('chat_send',{p_body:'',p_media:{kind:'image',path:'chat/v1/1700000000009.jpg',size:10}});return 'ok'}catch(e){return e.message}});
 ok('muted user cannot send media (server)',/مكتوم/.test(mm),mm);
 await V.evaluate(()=>JKHChat73.poll(false));await V.waitForTimeout(300);
 ok('muted: media buttons disabled',await V.evaluate(()=>document.getElementById('ch73Mic').disabled&&document.getElementById('ch73Pic').disabled&&document.getElementById('ch73Vid').disabled));
 await A.evaluate(()=>JKHChat73.call('chat_admin',{p_action:'restore',p_target:'v1'}));
 // retention: age the audio message 31 days
 sql("update chat_messages set created_at=now()-interval '31 days' where media_kind='audio'");
 await W.evaluate(()=>{JKHChat73.ST.rev=-1});await W.evaluate(()=>JKHChat73.poll(false));await W.waitForTimeout(400);
 ok('after 30 days the audio is hidden with expiry note (no path leaked)',await W.$eval('#ch73List',e=>/انتهت مدة حفظ الملف/.test(e.innerText))&&sql("select count(*) from chat_messages where media_kind='audio'")==='1');
 const exp=await W.evaluate(async()=>{const l=await JKHChat73.call('chat_list',{p_after:0,p_rev:-1});return l.msgs.filter(m=>m.media_kind==='audio').map(m=>m.media_path)});
 ok('server returns null path for expired media',exp.length===1&&exp[0]===null,JSON.stringify(exp));
 const nonadm=await V.evaluate(async()=>{try{await JKHChat73.call('chat_media_expired');return 'ok'}catch(e){return e.message}});
 ok('purge list is admin-only',/للإدارة فقط/.test(nonadm),nonadm);
 // admin purge removes files from storage then marks purged
 await A.evaluate(()=>{window.__del=[]});
 await A.evaluate(()=>JKHChat73.purgeOld());await A.waitForTimeout(600);
 const del=await A.evaluate(()=>__del);
 ok('admin purge calls storage delete for chat/ paths and marks purged',del.length===1&&del[0].action==='delete'&&del[0].paths.every(p=>p.startsWith('chat/'))&&+sql("select count(*) from chat_messages where media_purged and media_path is null")>=1,JSON.stringify(del));
 // deleted media is purged too
 const del2=sql("select count(*) from chat_messages where media_kind='image' and not deleted");
 await V.evaluate(async()=>{const l=await JKHChat73.call('chat_list',{p_after:0,p_rev:-1});const m=l.msgs.filter(x=>x.media_kind==='image'&&x.username==='v1')[0];await JKHChat73.call('chat_delete',{p_id:m.id})});
 await A.evaluate(()=>{window.__del=[]});await A.evaluate(()=>JKHChat73.purgeOld());await A.waitForTimeout(500);
 ok('deleted media message file gets purged',await A.evaluate(()=>__del.length===1&&__del[0].paths.length>=1));
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
