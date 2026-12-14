// Prueba la versión Supabase (publicar/index.html) con un Supabase simulado en memoria
const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');const S=__dirname;
const pub='/home/user/Claude-app/publicar';
const mock=`(()=>{const K='mockdb';const db=()=>JSON.parse(localStorage.getItem(K)||'{}');const sv=d=>localStorage.setItem(K,JSON.stringify(d));
const sess=()=>JSON.parse(localStorage.getItem('mocksess')||'null');
window.supabase={createClient(){const q=(f)=>{let w={},one=false,op='sel',lim=0;const b={select(){return b},eq(k,v){w[k]=v;return b},limit(n){lim=n;return b},maybeSingle(){one=true;return b},
  upsert(r){const d=db();d[r.col+'/'+r.id]={...r};sv(d);return Promise.resolve({error:null})},delete(){op='del';return b},
  then(res,rej){const d=db();let rows=Object.values(d).filter(r=>(!w.col||r.col===w.col)&&(!w.id||r.id===w.id));if(op==='del'){rows.forEach(r=>delete d[r.col+'/'+r.id]);sv(d);return Promise.resolve({error:null}).then(res,rej)}
   return Promise.resolve(one?{data:rows[0]||null,error:null}:{data:rows,error:null}).then(res,rej)}};return b};
 return{from:q,channel(){const c={on(){return c},subscribe(){return c}};return c},
  rpc(n,a){const d=db();const s=sess();let t=d['team/roles']||{col:'team',id:'roles',data:{staff:{},invites:{},seeAll:true}};
   if(n==='has_master')return Promise.resolve({data:!!t.data.master});
   if(n==='claim_master'){if(t.data.master)return Promise.resolve({data:t.data.master===s.user.id});t.data.master=s.user.id;d['team/roles']=t;sv(d);return Promise.resolve({data:true})}
   if(n==='redeem_invite'){const bid=(t.data.invites||{})[a.code];if(!bid)return Promise.resolve({data:null});delete t.data.invites[a.code];t.data.staff[s.user.id]=bid;d['team/roles']=t;sv(d);return Promise.resolve({data:bid})}},
  auth:{getSession:()=>Promise.resolve({data:{session:sess()}}),
   signInAnonymously(){const s={user:{id:'anon-'+Math.random().toString(36).slice(2),is_anonymous:true}};localStorage.setItem('mocksess',JSON.stringify(s));return Promise.resolve({data:{session:s},error:null})},
   signUp({email}){const s={user:{id:'u-'+email,is_anonymous:false,email}};localStorage.setItem('mocksess',JSON.stringify(s));return Promise.resolve({data:{session:s},error:null})},
   signInWithPassword({email}){return this.signUp({email})},signOut(){localStorage.removeItem('mocksess');return Promise.resolve({})}}}}}})();`;
(async()=>{const b=await chromium.launch();const errs=[];
 const http=require('http');const srv=http.createServer((req,res)=>{let f=decodeURIComponent(req.url.split('?')[0]);if(f==='/')f='/index.html';if(f==='/supabase.js'){res.setHeader('content-type','text/javascript');res.end(mock);return}
   const p=path.join(pub,f);if(!fs.existsSync(p)){res.statusCode=404;res.end();return}res.setHeader('content-type',p.endsWith('.html')?'text/html; charset=utf-8':'text/javascript');res.end(fs.readFileSync(p))}).listen(8766);
 const seed=JSON.parse(fs.readFileSync(S+'/seed.json'));
 const ctx=await b.newContext({...devices['Pixel 7']});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 const calls=[];
 await p.route('**/functions/v1/pagos',async r=>{const j=JSON.parse(r.request().postData());calls.push(j);
   if(j.task==='checkout')return r.fulfill({json:{ok:true,url:'http://localhost:8766/?pago=1&id=TX123'}});
   if(j.task==='verify'){await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('mockdb'));for(const k in d)if(k.startsWith('bookings/')){d[k].data.items=d[k].data.items.map(i=>i.pay==='online'?{...i,status:'confirmada',dep:{...i.dep,status:'recibido'}}:i)}localStorage.setItem('mockdb',JSON.stringify(d))});return r.fulfill({json:{ok:true,status:'APPROVED'}})}
   r.fulfill({json:{ok:false}})});
 await p.route('**/functions/v1/notificar',r=>r.fulfill({json:{ok:true}}));
 await p.route('https://cdnjs.cloudflare.com/**',r=>r.abort());
 await p.addInitScript(sd=>{if(localStorage.getItem('mockdb'))return;const d={};d['config/shop']={col:'config',id:'shop',data:{...sd.cfg,rules:{online:{on:true,pub:'pub_test_abc'},deposit:{on:true,amount:10000,how:'Nequi'}}}};
   for(const k of ['barbers','services'])sd[k].forEach(x=>d[k+'/'+x.id]={col:k,id:x.id,data:x});localStorage.setItem('mockdb',JSON.stringify(d));localStorage.setItem('barberia-sesion','1')},seed);
 await p.goto('http://localhost:8766/#reservar');await p.waitForTimeout(2500);
 // login rápido si aparece
 if(await p.locator('#lgName').count()){await p.fill('#lgName','Laura Pérez');await p.fill('#lgPhone','3001234567');await p.locator('[data-act=lgEnter], #lgForm button[type=submit]').first().click();await p.waitForTimeout(1200)}
 const lbl=async()=>p.locator('#wiz .lbl').innerText().catch(()=>'');
 for(let k=0;k<6;k++){const L=await lbl();if(/Paso 5/.test(L))break;
   if(await p.locator('#wiz .bh-cta').count()){await p.click('#wiz .bh-cta');await p.waitForTimeout(1600);continue}
   if(await p.locator('#wiz [data-act=bkSvc]').count()&&/Paso 2/.test(L)){await p.locator('#wiz [data-act=bkSvc]').first().click();await p.waitForTimeout(200);await p.click('#wiz [data-act=wizNext]');await p.waitForTimeout(400);continue}
   if(/Paso 3/.test(L)){await p.locator('#wiz [data-act=bkTime]').first().click();await p.waitForTimeout(200);await p.click('#wiz [data-act=wizNext]');await p.waitForTimeout(400);continue}
   if(/Paso 4/.test(L)){if(!(await p.inputValue('#bkName')))await p.fill('#bkName','Laura Pérez');if(!(await p.inputValue('#bkPhone')))await p.fill('#bkPhone','3001234567');await p.click('#wiz [data-act=bkSaveData]');await p.waitForTimeout(400);continue}
   await p.waitForTimeout(500)}
 console.log('step:',await lbl());
 console.log('opts:',(await p.locator('#wiz [data-act=bkPay]').allInnerTexts()).map(x=>x.replace(/\n/g,' / ')));
 await p.click('#wiz [data-act=bkPay][data-p=online]');await p.waitForTimeout(300);
 console.log('note:',await p.locator('#wiz .total ~ p.note').first().innerText());
 await p.screenshot({path:S+'/pay_online.png'});
 await p.click('#wiz [data-act=bkGo]');await p.waitForTimeout(3500);
 console.log('url now:',p.url());
 console.log('calls:',JSON.stringify(calls.map(c=>c.task)));
 const it=await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('mockdb'));const k=Object.keys(d).find(k=>k.startsWith('bookings/'));return d[k].data.items[0]});
 console.log('item:',it.pay,it.status,JSON.stringify(it.dep));
 console.log('toast:',await p.locator('.toast, #toast').allInnerTexts().catch(()=>[]));
 console.log('ERR',errs);srv.close();await b.close()})();
