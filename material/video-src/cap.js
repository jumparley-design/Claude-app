const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const V=__dirname,S=V;
const pub='/home/user/Claude-app/publicar';const mock=fs.readFileSync(S+'/mock-supabase.js','utf8').match(/const mock=`([\s\S]*?)`;/)[1];
const seed=JSON.parse(fs.readFileSync(V+'/seed.json'));const OUT=V+'/frames';fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT);
const http=require('http');const srv=http.createServer((req,res)=>{let f=decodeURIComponent(req.url.split('?')[0]);if(f==='/')f='/index.html';
 if(f==='/supabase.js'){res.setHeader('content-type','text/javascript');res.end(mock);return}
 let p=fs.existsSync(path.join(V,f))&&f!=='/index.html'?path.join(V,f):path.join(pub,f);if(!fs.existsSync(p)){res.statusCode=404;res.end();return}
 const ct={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.js':'text/javascript','.json':'application/json'}[path.extname(p)]||'application/octet-stream';res.setHeader('content-type',ct);
 let body=fs.readFileSync(p);if(f==='/index.html')body=body.toString().replace('function wizGo(n){','window.__T=()=>({D,bk,st,render,refresh,renderWiz,today,addDays,store});function wizGo(n){');res.end(body)}).listen(8780);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
process.on('unhandledRejection',async e=>{console.log('FAIL',e.message.split('\n')[0]);try{await global.P.screenshot({path:__dirname+'/fail.png'})}catch(x){}process.exit(1)});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1080,height:1920},deviceScaleFactor:1});const errs=[];
 await ctx.route('**/functions/v1/**',r=>r.fulfill({json:{ok:true}}));
 await ctx.addInitScript(sd=>{if(location.port!=='8780'||location.pathname.includes('stage'))return;if(localStorage.getItem('mockdb'))return;
  const d={},put=(c,x)=>d[c+'/'+x.id]={col:c,id:x.id,data:x};put('config',{...sd.cfg,id:'shop'});d['config/shop'].data=sd.cfg;
  for(const k of ['barbers','services','products','gallery'])sd[k].forEach(x=>put(k,x));
  const t=new Date(),ds=n=>{const x=new Date(t);x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
  if(location.hostname==='127.0.0.1'){const U='u-owner';localStorage.setItem('mocksess',JSON.stringify({user:{id:U,is_anonymous:false,email:'demo@demo.co'}}));
   d['team/roles']={col:'team',id:'roles',data:{master:U,masterBarber:'',staff:{},admins:{},invites:{},seeAll:true}};
   const names=['Carlos Ruiz','Jorge Mesa','Luis Toro','Simón Patiño','Mateo Gil','Andrés Ríos','Felipe Cano','Juan Pablo Vélez','Kevin Arango','Sebastián Mejía','Daniel Ochoa','Camilo Restrepo'];
   const bs=['b1','b2','b3','b4','b5'],sv=[['s1',30000,45],['s2',40000,60],['s3',15000,20],['s5',25000,30],['s1',30000,45]];let k=0,items=[];
   for(let dd=-13;dd<=0;dd++){const n=dd===0?3:7+((dd*7)%4+4)%4;for(let i=0;i<n;i++){const s=sv[((k+dd)%5+5)%5],hr=10+((i*2+k)%9);
     items.push({id:'v'+k,name:names[k%names.length],phone:'30055500'+(k%90),barberId:bs[k%5],serviceId:s[0],date:ds(dd),time:String(hr).padStart(2,'0')+':'+(k%2?'30':'00'),dur:s[2],price:s[1],status:'completada',pay:'efectivo',createdAt:t.toISOString(),...(k%3===0?{extras:[{id:'d4',name:'Cerveza',price:6000,qty:1,kind:'bebida'}]}:{})});k++}}
   // hoy: unas pendientes por la tarde
   [['Esteban Mora','b2','s1','15:00','confirmada'],['Nicolás Gómez','b1','s2','16:00','pendiente']].forEach((x,i)=>{const s=sv.find(z=>z[0]===x[2]);items.push({id:'h'+i,name:x[0],phone:'3005551'+i,barberId:x[1],serviceId:x[2],date:ds(0),time:x[3],dur:s[2],price:s[1],status:x[4],pay:'efectivo',createdAt:t.toISOString()})});
   [['f1','insumos',180000,-10],['f2','servicios',95000,-6],['f3','publicidad',60000,-3]].forEach(([id,cat,amount,dd])=>put('finance',{id,type:'out',cat,amount,date:ds(dd),note:'',at:t.toISOString()}));
   d['bookings/cdemo']={col:'bookings',id:'cdemo',data:{items,profile:{name:'Varios'}}};localStorage.setItem('barberia-staff','1')}
  else{localStorage.setItem('barberia-sesion','1')}
  localStorage.setItem('mockdb',JSON.stringify(d));localStorage.setItem('barberia-avisados','{}')},seed);
 const p=await ctx.newPage();global.P=p;p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
 await p.goto('http://localhost:8780/stage.html');await sleep(7000);
 const fa=p.frames().find(f=>f.url().includes('localhost:8780/#')||f.url().startsWith('http://localhost:8780/?')||f.url()==='http://localhost:8780/#reservar'),fb=p.frames().find(f=>f.url().includes('127.0.0.1'));
 if(!fa||!fb)throw new Error('frames '+p.frames().map(f=>f.url()));
 // prepara panel: agenda hoy
 await fb.evaluate(()=>{const T=__T();T.st.tab='agenda';T.st.date=T.today();T.render();const d=document.querySelector('#dlg');if(d&&d.open)d.close()});
 await fa.evaluate(()=>{const d=document.querySelector('#dlg');if(d&&d.open)d.close()});
 await fb.addStyleTag({content:'.toasts{display:none!important}@keyframes nf{0%{box-shadow:0 0 0 0 rgba(233,176,74,.9);transform:scale(.96)}60%{box-shadow:0 0 0 14px rgba(233,176,74,0);transform:scale(1.01)}100%{transform:none}}.nf{animation:nf 1s ease-out}'});
 await fa.addStyleTag({content:'.toasts{display:none!important}'});
 // grabación
 const cdp=await ctx.newCDPSession(p);const frames=[];const ev=[];const t0=Date.now()/1000;const mark=(n)=>ev.push([Date.now()/1000,n]);
 cdp.on('Page.screencastFrame',async f=>{frames.push([f.metadata.timestamp,f.data]);cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1080,maxHeight:1920,everyNthFrame:1});
 const tap=async(fr,sel,o={})=>{const el=fr.locator(sel).first();await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'})).catch(()=>{});await sleep(o.pre??120);
   const r=await el.evaluate(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await p.evaluate(([x,y])=>S.tap(x,y),r);mark('tap');await sleep(90);await el.evaluate(e=>e.click());await sleep(o.post??450)};
 // 1. HOOK
 await p.evaluate(()=>S.hookOn());mark('whoosh');await sleep(450);mark('boom');await sleep(2100);
 await p.evaluate(()=>S.hookOff());mark('whoosh');await sleep(300);
 await p.evaluate(()=>S.cap('1','El cliente <em>elige su barbero</em>'));mark('pop');await sleep(900);
 for(const n of [1,2,0]){await tap(fa,`#wiz [data-act=bhGo][data-n="${n}"]`,{post:650})}
 await tap(fa,'#wiz .bh-cta',{post:900});
 await p.evaluate(()=>S.cap('2','Servicio, <em>día y hora</em>'));mark('pop');await sleep(500);
 await tap(fa,'#wiz [data-act=bkSvc]',{post:600});console.log('L1',await fa.locator('#wiz .lbl').innerText());if(await fa.locator('#wiz [data-act=wizNext]').count())await tap(fa,'#wiz [data-act=wizNext]',{post:700});console.log('L2',await fa.locator('#wiz .lbl').innerText());
 const days=fa.locator('#wiz [data-act=bkDate]:not([disabled])');if(await days.count()>1){await tap(fa,'#wiz [data-act=bkDate]:not([disabled]) >> nth=1',{post:600})}
 await tap(fa,'#wiz [data-act=bkTime] >> nth=2',{post:500});console.log('L3',await fa.locator('#wiz .lbl').innerText());if(await fa.locator('#wiz [data-act=wizNext]').count())await tap(fa,'#wiz [data-act=wizNext]',{post:700});console.log('L4',await fa.locator('#wiz .lbl').innerText());
 // datos
 if(await fa.locator('#bkName').count()){await fa.locator('#bkName').pressSequentially('Carlos Ruiz',{delay:45});await fa.locator('#bkPhone').pressSequentially('3001234567',{delay:35});
   if(await fa.locator('#bkOk').count())await tap(fa,'#bkOk',{post:350});await tap(fa,'#wiz [data-act=bkSaveData]',{post:800})}
 await p.evaluate(()=>S.cap('3','Y suma <em>una bebida</em> 🍹'));mark('pop');await sleep(400);
 await tap(fa,'#wiz [data-act=bkX][data-id=d5]',{post:500});await tap(fa,'#wiz [data-act=bkX][data-id=d5][data-n="1"]',{post:500});
 await fa.locator('#wiz .total').evaluate(e=>e.scrollIntoView({block:'center',behavior:'smooth'}));await sleep(700);
 await tap(fa,'#wiz [data-act=bkPay][data-p=adelanto]',{post:600});
 await tap(fa,'#wiz [data-act=bkGo]',{post:200});mark('success');await sleep(1700);
 // 2. CITAS LLEGANDO (panel)
 await p.evaluate(()=>{S.cap('4','Las citas <em>llegan solas</em>');S.show('b')});mark('whoosh');await sleep(900);
 const arrive=[['img/b3.jpg','Felipe · 10:30 a. m.','Corte con Juan Jose','b3','s1','10:30',30000],['img/b5.jpg','Kevin · 12:00 m.','Corte + barba con Simon','b5','s2','12:00',40000],['img/b1.jpg','Carlos · 5:00 p. m.','Corte con Alvaro · + Cóctel','b1','s1','17:00',30000]];
 for(const [img,who,txt,bid,sid,tm,pr] of arrive){await p.evaluate(([i,w,t])=>S.notif(i,w,t),[img,who,txt]);mark('ping');
   await fb.evaluate(async([bid,sid,tm,pr,nm])=>{const d=JSON.parse(localStorage.getItem('mockdb'));const T=__T();const data=d['bookings/cdemo'].data;data.items.push({id:'n'+tm.replace(':',''),name:nm,phone:'3009998877',barberId:bid,serviceId:sid,date:T.today(),time:tm,dur:45,price:pr,status:'pendiente',pay:'efectivo',createdAt:new Date().toISOString()});await T.store.collection('bookings').doc('cdemo').set(data)},[bid,sid,tm,pr,who.split(' ·')[0]+' '+['Cano','Arango','Ruiz'][arrive.findIndex(a=>a[5]===tm)]]);
   await sleep(350);await fb.evaluate(nm=>{const c=[...document.querySelectorAll('.appt')].find(e=>e.textContent.includes(nm));if(c){c.scrollIntoView({block:'center',behavior:'smooth'});c.classList.add('nf')}},who.split(' ·')[0]);
   await sleep(1100)}
 await sleep(600);await p.evaluate(()=>S.notifsOut());
 // 3. COMPLETAR
 await p.evaluate(()=>S.cap('5','Atiendes y <em>marcas listo</em> ✅'));mark('pop');await sleep(600);
 await tap(fb,'[data-act=st][data-s=completada]',{post:200});mark('success');await sleep(1300);
 // 4. FINANZAS
 await p.evaluate(()=>S.cap('6','Tus números, <em>al día</em> 💰'));mark('whoosh');
 await fb.evaluate(()=>{const T=__T();T.st.tab='finanzas';T.st.fin='mes';T.render();scrollTo(0,0);const w=document.querySelector('.wrap,.main,#app');});
 await fb.evaluate(()=>{const bs=[...document.querySelectorAll('.kpi b')];bs.forEach(b=>{const v=Number(b.textContent.replace(/[^\d]/g,''));const neg=b.textContent.includes('−');b.dataset.v=v;b.dataset.neg=neg?'1':'';b.textContent='$0'});
   document.querySelectorAll('.fchart i').forEach(i=>{i.dataset.h=i.style.height;i.style.height='0%';i.style.transition='height 1.4s cubic-bezier(.2,.8,.2,1)'})});
 await sleep(400);
 await fb.evaluate(()=>{const bs=[...document.querySelectorAll('.kpi b')],t0=performance.now(),D=1700;document.querySelectorAll('.fchart i').forEach(i=>i.style.height=i.dataset.h);
   const f=n=>'$'+Math.round(n).toLocaleString('es-CO');(function step(t){const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);bs.forEach(b=>b.textContent=(b.dataset.neg?'−':'')+f(b.dataset.v*e));if(k<1)requestAnimationFrame(step)})(t0)});
 mark('ticks');await sleep(1750);mark('cash');await sleep(900);
 await fb.evaluate(()=>{const e=document.querySelector('.fchart')||document.querySelector('table');if(e)e.scrollIntoView({block:'center',behavior:'smooth'})});await sleep(1500);
 // OUTRO
 mark('boom');await p.evaluate(()=>S.outro());await sleep(3200);
 await cdp.send('Page.stopScreencast');await sleep(300);
 frames.forEach(([ts,d],i)=>fs.writeFileSync(`${OUT}/f${String(i).padStart(5,'0')}.jpg`,Buffer.from(d,'base64')));
 fs.writeFileSync(V+'/timeline.json',JSON.stringify({frames:frames.map(f=>f[0]),events:ev}));
 console.log('frames',frames.length,'dur',(frames.at(-1)[0]-frames[0][0]).toFixed(1),'ERR',errs.slice(0,8));srv.close();await b.close()})();
async function reload(fr){await fr.evaluate(async()=>{const T=__T();if(typeof window.__load==='function')await window.__load();})}
