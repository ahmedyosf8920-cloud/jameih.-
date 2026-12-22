const {chromium}=require('playwright');
const dir=process.argv[2]||'/home/claude/w/jameih.--main';
const ok=(n,c,i)=>console.log(c?'PASS':'FAIL',n,c?'':(i||''));
const PAGES=['m79Imp','i79Inq','r80Reeval','u80Inbox','d78Dup','k73Kin','f72Today','l81Letters','a81Arch','p80Plan','b80Budget','g84Sign'];
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:400,height:850}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file://'+dir+'/index.html');await pg.waitForTimeout(800);
 await pg.evaluate(`ensureSb=async()=>{};loadCentral=async()=>{};startNotificationPolling=()=>{};startInbox=()=>{};startHeartbeat=()=>{};
  sb={rpc:async(fn,a)=>{if(fn==='login_staff_session')return{data:{token:'T',user:{name:'م',role:'مدير النظام',username:'acc'}},error:null};return{data:null,error:{message:'offline'}}},from:()=>({select:async()=>({data:[],error:null})}),storage:{from:()=>({})}}`);
 await pg.fill('#loginUser','acc');await pg.fill('#loginPass','pw');await pg.evaluate(()=>login());await pg.waitForTimeout(600);
 for(const id of PAGES){
  const r=await pg.evaluate(async id=>{
    const sec=SEC.find(s=>s.b.some(b=>b[0]===id));if(!sec)return {err:'not in SEC'};
    V16.go('hub:'+sec.id);await new Promise(r=>setTimeout(r,150));
    const card=[...document.querySelectorAll('#hubG .hcard')].find(c=>(c.getAttribute('onclick')||'').includes("'"+id+"'"));
    if(!card)return {err:'card not in hub (itemOK filtered?)'};
    card.click();await new Promise(r=>setTimeout(r,500));
    const a=document.querySelector('.page.active');
    return {active:a&&a.id,len:a?a.innerText.trim().length:0,rn:RN[id],fn:typeof window[RN[id]]};
  },id);
  ok('tap '+id+' '+JSON.stringify(r),!r.err&&r.len>40);
 }
 ok('no page errors',errs.length===0,errs.join('|'));
 await b.close()})();
