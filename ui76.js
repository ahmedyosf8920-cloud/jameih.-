const {chromium}=require('playwright');const dir=process.argv[2]||'/home/claude/jkh55';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:420,height:850},isMobile:true,hasTouch:true});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 let dlg='';pg.on('dialog',d=>{dlg=d.message();d.accept('اسم جديد للمستند')});
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(800);
 await pg.evaluate(()=>{session={role:'مدير النظام',name:'أدمن',permissions:null};document.getElementById('login').style.display='none';document.getElementById('app').classList.add('show');
  cases.push({id:'c1',no:'101',name:'منى السيد',nid:'28703052200667',status:'نشطة',needs:[],family:[],docs:[{name:'ملف قديم.pdf',type:'application/pdf',date:'1/12/2026',url:'',path:'cases/c1/old.pdf'}],visits:[],aid:[]});
  window.__up=[];sb={storage:{from:()=>({getPublicUrl:p=>({data:{publicUrl:'https://x.supabase.co/storage/v1/object/public/case-documents/'+p}})})}};
  JKHDocs.upload=async(s,bk,path,bl,o)=>{__up.push({bk,path,size:bl.size,ct:o.contentType});return {data:{path},error:null}};
  renderAll();openDetail('c1')});await pg.waitForTimeout(300);
 await pg.evaluate(()=>{const t=[...document.querySelectorAll('#dtabs button')].find(x=>x.textContent.includes('المستندات'));t.click()});await pg.waitForTimeout(100);
 ok('old file input replaced by add button',await pg.evaluate(()=>!document.getElementById('docFile')&&!!document.querySelector('#docs [data-d76="add"]')));
 await pg.click('#docs [data-d76="add"]');await pg.waitForTimeout(150);
 ok('dialog has name field + 3 sources (camera has capture attr)',await pg.evaluate(()=>!!document.getElementById('d76Nm')&&document.getElementById('d76Cam').getAttribute('capture')==='environment'&&!!document.getElementById('d76Gal')&&!!document.getElementById('d76Fil')));
 await pg.click('#d76Sv');ok('save without name is blocked',await pg.$eval('#d76Ms',e=>/اسم المستند/.test(e.textContent))&&await pg.evaluate(()=>__up.length===0));
 await pg.fill('#d76Nm','بطاقة الرقم القومي (وجه)');await pg.click('#d76Sv');
 ok('save without file is blocked',await pg.$eval('#d76Ms',e=>/اختر الملف/.test(e.textContent))&&await pg.evaluate(()=>__up.length===0));
 // chip fills name
 await pg.click('[data-sg="2"]');ok('suggestion chip fills the name',await pg.$eval('#d76Nm',e=>e.value==='شهادة ميلاد'));
 // camera photo
 const png=await pg.evaluate(()=>{const c=document.createElement('canvas');c.width=3000;c.height=2000;const x=c.getContext('2d');x.fillStyle='#c84';x.fillRect(0,0,3000,2000);for(let i=0;i<400;i++){x.fillStyle='rgb('+(i*7%255)+','+(i*13%255)+','+(i*29%255)+')';x.fillRect(i*7,i*5,30,30)}return c.toDataURL('image/png').split(',')[1]});
 await pg.setInputFiles('#d76Cam',{name:'IMG_1.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await pg.waitForTimeout(200);
 ok('preview shown for camera photo',await pg.evaluate(()=>!!document.getElementById('d76Img')&&/كاميرا/.test(document.getElementById('d76Pv').innerText)));
 await pg.click('#d76Sv');await pg.waitForTimeout(900);
 const u=await pg.evaluate(()=>({up:__up[0],docs:cases[0].docs.map(d=>d.name)}));
 ok('photo compressed to jpeg, uploaded to cases/<id>/, record named by user',u.up&&/^cases\/c1\/\d+\.jpg$/.test(u.up.path)&&u.up.ct==='image/jpeg'&&u.up.size<400000&&u.docs.includes('شهادة ميلاد'),JSON.stringify(u));
 ok('doc listed under the chosen name',await pg.evaluate(()=>/شهادة ميلاد/.test(document.getElementById('docs').innerText)));
 // gallery + save and add another
 await pg.click('#docs [data-d76="add"]');await pg.fill('#d76Nm','إثبات دخل');
 await pg.setInputFiles('#d76Gal',{name:'g.jpg',mimeType:'image/jpeg',buffer:Buffer.from(png,'base64')});await pg.click('#d76Sv2');await pg.waitForTimeout(900);
 ok('"save and add another" reopens the dialog',await pg.evaluate(()=>cases[0].docs.some(d=>d.name==='إثبات دخل')&&!!document.getElementById('d76Nm')&&document.getElementById('d76Nm').value===''));
 // pdf from files (not recompressed)
 await pg.fill('#d76Nm','تقرير طبي');await pg.setInputFiles('#d76Fil',{name:'r.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(50000,1)});await pg.waitForTimeout(150);
 ok('pdf preview shows file icon (no image)',await pg.evaluate(()=>!document.getElementById('d76Img')&&/r\.pdf/.test(document.getElementById('d76Pv').innerText)));
 await pg.click('#d76Sv');await pg.waitForTimeout(700);
 ok('pdf uploaded as-is with .pdf',await pg.evaluate(()=>{const x=__up[2];return x&&/\.pdf$/.test(x.path)&&x.ct==='application/pdf'&&x.size===50000}));
 // too big
 await pg.click('#docs [data-d76="add"]');await pg.fill('#d76Nm','كبير');await pg.setInputFiles('#d76Fil',{name:'big.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(10100000,1)});await pg.click('#d76Sv');await pg.waitForTimeout(400);
 ok('>10MB refused with message, nothing uploaded',await pg.$eval('#d76Ms',e=>/10 ميجا/.test(e.textContent))&&await pg.evaluate(()=>__up.length===3));
 await pg.click('#d76X');
 // upload failure keeps dialog
 await pg.evaluate(()=>{JKHDocs.upload=async()=>({data:null,error:{message:'storage down'}})});
 await pg.click('#docs [data-d76="add"]');await pg.fill('#d76Nm','x');await pg.setInputFiles('#d76Gal',{name:'g.jpg',mimeType:'image/jpeg',buffer:Buffer.from(png,'base64')});await pg.click('#d76Sv');await pg.waitForTimeout(700);
 ok('upload error shown and dialog stays (can retry)',await pg.$eval('#d76Ms',e=>/storage down/.test(e.textContent))&&await pg.evaluate(()=>!document.getElementById('d76Sv').disabled&&!cases[0].docs.some(d=>d.name==='x')));
 await pg.click('#d76X');
 // rename
 await pg.click('#docs [data-d76r="0"]');await pg.waitForTimeout(150);
 ok('rename existing document',await pg.evaluate(()=>cases[0].docs[0].name==='اسم جديد للمستند'));
 ok('legacy addDoc() opens the new dialog',await pg.evaluate(()=>{addDoc();return !!document.getElementById('d76Nm')}));
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
