const {chromium}=require('playwright');const dir=process.argv[2]||'/home/claude/jkh55';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
(async()=>{const b=await chromium.launch();
 const mk=async(file)=>{const pg=await b.newPage({viewport:{width:420,height:850},isMobile:true,hasTouch:true});pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('dialog',d=>d.accept());
  await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await pg.goto('file://'+dir+'/'+file);await pg.waitForTimeout(900);return pg};
 const png=async(pg)=>pg.evaluate(()=>{const c=document.createElement('canvas');c.width=3200;c.height=2400;const x=c.getContext('2d');x.fillStyle='#8a5';x.fillRect(0,0,3200,2400);for(let i=0;i<300;i++){x.fillStyle='rgb('+(i*7%255)+','+(i*13%255)+','+(i*29%255)+')';x.fillRect(i*9,i*6,40,40)}return c.toDataURL('image/png').split(',')[1]});
 const shoot=async(pg,sel)=>{const [fc]=await Promise.all([pg.waitForEvent('filechooser'),pg.click(sel)]);const el=fc.element();const cap=await el.getAttribute('capture');const acc=await el.getAttribute('accept');
   await fc.setFiles({name:'IMG_0001.png',mimeType:'image/png',buffer:Buffer.from(await png(pg),'base64')});await pg.waitForTimeout(900);return {cap,acc}};
 // ---- volunteer registration: national ID front/back
 let v=await mk('volunteer.html');
 ok('volunteer.html: camera buttons next to ID front & back',await v.evaluate(()=>{const f=document.getElementById('id_front'),k=document.getElementById('id_back');const nx=e=>{let a=e.closest('label')||e;return a.nextElementSibling};return !!(nx(f)&&nx(f).querySelector('.jkh-cam-btn')&&nx(k)&&nx(k).querySelector('.jkh-cam-btn'))}));
 const s1=await shoot(v,'[data-k="id_front"] .jkh-cam-btn');
 ok('camera opens rear camera (capture=environment, images only)',s1.cap==='environment'&&/image/.test(s1.acc),JSON.stringify(s1));
 const f1=await v.evaluate(()=>{const f=document.getElementById('id_front').files;return {n:f.length,t:f[0]&&f[0].type,sz:f[0]&&f[0].size,nm:f[0]&&f[0].name}});
 ok('photo compressed to jpeg and placed in the ID-front input',f1.n===1&&f1.t==='image/jpeg'&&f1.sz<600000&&/^camera-/.test(f1.nm),JSON.stringify(f1));
 await shoot(v,'[data-k="id_back"] .jkh-cam-btn');
 ok('ID back set independently',await v.evaluate(()=>document.getElementById('id_back').files.length===1&&document.getElementById('id_front').files.length===1));
 ok('gallery/file picker still works (input itself untouched)',await v.evaluate(()=>!document.getElementById('id_front').hasAttribute('capture')));
 ok('volunteer.html no errors',v.errs.length===0,v.errs.join('|'));
 // ---- applicant portal (multiple files)
 let p=await mk('portal.html');
 ok('portal.html: camera button for documents',await p.evaluate(()=>!!document.querySelector('#files')&&!!(document.getElementById('files').closest('label')||document.getElementById('files')).nextElementSibling.querySelector('.jkh-cam-btn')));
 await shoot(p,'.jkh-cam-btn');await shoot(p,'.jkh-cam-btn');
 ok('multiple input accumulates 2 photos',await p.evaluate(()=>document.getElementById('files').files.length===2));
 ok('portal no errors',p.errs.length===0,p.errs.join('|'));
 // ---- donation store: receipt (had capture-only) + gallery kept
 let d=await mk('donation-store.html');
 ok('donation-store: receipt now allows gallery too + camera button',await d.evaluate(()=>{const r=document.getElementById('receipt');return !r.hasAttribute('capture')&&!!(r.closest('label')||r).nextElementSibling.querySelector('.jkh-cam-btn')}));
 ok('store: required receipt satisfied by camera photo',await (async()=>{await shoot(d,'[data-for="receipt"]');return d.evaluate(()=>document.getElementById('receipt').files.length>=1&&document.getElementById('receipt').validity.valid)})());
 ok('store no errors',d.errs.length===0,d.errs.join('|'));
 // ---- main app
 let a=await mk('index.html');
 await a.evaluate(()=>{session={role:'مدير النظام',name:'أدمن',permissions:null};document.getElementById('login').style.display='none';document.getElementById('app').classList.add('show');
   cases.push({id:'c1',no:'101',name:'منى',nid:'28703052200667',status:'نشطة',needs:[],family:[],docs:[],visits:[],aid:[]});renderAll();openDetail('c1')});await a.waitForTimeout(500);
 ok('main app: every image/pdf file input got a camera button (or has its own camera)',await a.evaluate(()=>{const miss=[...document.querySelectorAll('input[type=file]')].filter(i=>!i.dataset.cam&&!/xls|csv|vcf|tsv|json/.test(i.accept||'')&&!(i.hidden&&!i.closest('label')));return miss.length===0}),await a.evaluate(()=>[...document.querySelectorAll('input[type=file]')].filter(i=>!i.dataset.cam).map(i=>i.id+':'+i.accept).join('|')));
 ok('Excel/CSV inputs are NOT decorated',await a.evaluate(()=>{const x=[...document.querySelectorAll('input[type=file]')].filter(i=>/xls|csv|vcf/.test(i.accept||'')&&!/image/.test(i.accept||''));return x.length>0&&x.every(i=>!i.dataset.cam)}));
 // dynamic: the add-document dialog from v76 keeps its own 3 sources (no duplicates)
 await a.evaluate(()=>{const t=[...document.querySelectorAll('#dtabs button')].find(x=>x.textContent.includes('المستندات'));t.click();document.querySelector('#docs [data-d76="add"]').click()});await a.waitForTimeout(400);
 ok('v76 dialog not double-decorated',await a.evaluate(()=>document.querySelectorAll('#d76Ov .jkh-cam-btn').length===0));
 // dynamic content: case photo dialog
 const dyn=await a.evaluate(()=>{const f=document.createElement('input');f.type='file';f.id='dyn1';f.accept='image/*';document.getElementById('app').appendChild(f);return true});await a.waitForTimeout(500);
 ok('dynamically added file inputs are decorated',await a.evaluate(()=>document.getElementById('dyn1').dataset.cam==='1'));
 ok('app no errors',a.errs.length===0,a.errs.join('|'));
 await b.close()})();
