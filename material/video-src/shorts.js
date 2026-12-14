// uso: node shorts.js [nombre ...]  → reels/<nombre>/frames + timeline.json
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const V=__dirname;
const pub='/home/user/Claude-app/publicar';const mock=fs.readFileSync(fs.existsSync(V+'/mock-supabase.js')?V+'/mock-supabase.js':path.dirname(V)+'/t33.js','utf8').match(/const mock=`([\s\S]*?)`;/)[1];
const seed=JSON.parse(fs.readFileSync(V+'/seed.json'));const INIT=require('./init.js');
const http=require('http');const srv=http.createServer((req,res)=>{let f=decodeURIComponent(req.url.split('?')[0]);if(f==='/')f='/index.html';
 if(f==='/supabase.js'){res.setHeader('content-type','text/javascript');res.end(mock);return}
 let p=fs.existsSync(path.join(V,f))&&f!=='/index.html'?path.join(V,f):path.join(pub,f);if(!fs.existsSync(p)){res.statusCode=404;res.end();return}
 const ct={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.js':'text/javascript','.json':'application/json'}[path.extname(p)]||'application/octet-stream';res.setHeader('content-type',ct);
 let body=fs.readFileSync(p);if(f==='/index.html')body=body.toString().replace('function wizGo(n){','window.__T=()=>({D,bk,st,render,refresh,renderWiz,today,addDays,store,welcomeMsg,confirmMsg,confirmedMsg,wizGo});function wizGo(n){');res.end(body)}).listen(8780);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
process.on('unhandledRejection',e=>{console.log('FAIL',String(e&&e.message||e).split('\n')[0]);process.exit(1)});

async function stage(b){const ctx=await b.newContext({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await ctx.route('**/functions/v1/**',r=>r.fulfill({json:{ok:true}}));await ctx.addInitScript(INIT,seed);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8780/stage2.html');await sleep(7000);
 const fr=p.frames();const fc=fr.find(f=>f.url().includes('wa.html')),fb=fr.find(f=>f.url().includes('127.0.0.1')),fa=fr.find(f=>f.url().startsWith('http://localhost:8780/')&&!f.url().includes('stage')&&!f.url().includes('wa.html'));
 if(!fa||!fb||!fc)throw new Error('frames');
 for(const f of [fa,fb])await f.evaluate(()=>{const d=document.querySelector('#dlg');if(d&&d.open)d.close()});
 await fb.addStyleTag({content:'.toasts{display:none!important}@keyframes nf{0%{box-shadow:0 0 0 0 rgba(233,176,74,.9);transform:scale(.96)}60%{box-shadow:0 0 0 14px rgba(233,176,74,0);transform:scale(1.01)}100%{transform:none}}.nf{animation:nf 1s ease-out}'});
 await fb.evaluate(()=>{const T=__T();T.st.tab='agenda';T.st.date=T.today();T.render()});
 const ev=[],frames=[];const mark=n=>ev.push([Date.now()/1000,n]);let cdp;
 const X={p,fa,fb,fc,errs,mark,
  S:(fn,...a)=>p.evaluate(([fn,a])=>S[fn](...a),[fn,a]),
  W:(fn,...a)=>fc.evaluate(([fn,a])=>W[fn](...a),[fn,a]),
  async tap(f,sel,o={}){const el=f.locator(sel).first();await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'})).catch(()=>{});await sleep(o.pre??110);
   const r=await el.evaluate(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await p.evaluate(([x,y])=>S.tap(x,y),r);mark('tap');await sleep(90);if(!o.noclick)await el.evaluate(e=>e.click());await sleep(o.post??420)},
  async start(){cdp=await ctx.newCDPSession(p);cdp.on('Page.screencastFrame',f=>{frames.push([f.metadata.timestamp,f.data]);cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
   await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1080,maxHeight:1920,everyNthFrame:1})},
  async stop(name){await cdp.send('Page.stopScreencast');await sleep(250);const D=V+'/reels/'+name;fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D+'/frames',{recursive:true});
   frames.forEach(([ts,d],i)=>fs.writeFileSync(`${D}/frames/f${String(i).padStart(5,'0')}.jpg`,Buffer.from(d,'base64')));fs.writeFileSync(D+'/timeline.json',JSON.stringify({frames:frames.map(f=>f[0]),events:ev}));
   console.log(name,'frames',frames.length,'dur',(frames.at(-1)[0]-frames[0][0]).toFixed(1),errs.length?errs.slice(0,3):'');await ctx.close()}};
 return X}
async function hook(X,t,first){await X.S('show',first||'a');await X.S('hookOn',t);X.mark('whoosh');await sleep(400);X.mark('boom');await sleep(1500);await X.S('hookOff');X.mark('whoosh');await sleep(300)}
async function outro(X){X.mark('boom');await X.S('outro');await sleep(2300)}
async function clientData(X){const fa=X.fa;await fa.evaluate(()=>__T().wizGo(3));await sleep(500);await fa.fill('#bkName','Carlos Ruiz');await fa.fill('#bkPhone','3001234567');if(await fa.locator('#bkOk').count())await fa.locator('#bkOk').evaluate(e=>e.checked=true);await fa.locator('[data-act=bkSaveData]').evaluate(e=>e.click());await sleep(600)}
async function toReview(X,barber){await clientData(X);await X.fa.evaluate(b=>{const T=__T(),bk=T.bk,D=T.D;const sv=D.services.find(s=>s.id==='s1');bk.service=sv.id;bk.barber=b;bk.barberPicked=true;bk.date=T.addDays(T.today(),1);bk.time='11:00';bk.step=3;T.wizGo(4)},barber||'b1');await sleep(600)}
async function addBooking(X,it){await X.fb.evaluate(async it=>{const d=JSON.parse(localStorage.getItem('mockdb'));const T=__T();const data=d['bookings/cdemo'].data;data.items.push({phone:'3009998877',status:'pendiente',pay:'efectivo',createdAt:new Date().toISOString(),date:T.today(),dur:45,...it});await T.store.collection('bookings').doc('cdemo').set(data)},it);await sleep(350)}
async function flash(X,name){await X.fb.evaluate(nm=>{const c=[...document.querySelectorAll('.appt')].find(e=>e.textContent.includes(nm));if(c){c.scrollIntoView({block:'center',behavior:'smooth'});c.classList.add('nf')}},name)}

const R={
 async reserva(X){await X.start();await hook(X,'Así reservan mis clientes <em>en 30 segundos</em> ⏱️');
  await X.S('cap','1','Elige <em>su barbero</em>');X.mark('pop');for(const n of [1,2,0])await X.tap(X.fa,`#wiz [data-act=bhGo][data-n="${n}"]`,{post:420});
  await X.tap(X.fa,'#wiz .bh-cta',{post:700});await X.S('cap','2','Servicio, <em>día y hora</em>');X.mark('pop');
  await X.tap(X.fa,'#wiz [data-act=bkSvc]',{post:450});if(await X.fa.locator('#wiz [data-act=wizNext]').count())await X.tap(X.fa,'#wiz [data-act=wizNext]',{post:450});
  if(await X.fa.locator('#wiz [data-act=bkDate]:not([disabled])').count()>1)await X.tap(X.fa,'#wiz [data-act=bkDate]:not([disabled]) >> nth=1',{post:400});
  await X.tap(X.fa,'#wiz [data-act=bkTime] >> nth=2',{post:450});if(await X.fa.locator('#wiz [data-act=wizNext]').count())await X.tap(X.fa,'#wiz [data-act=wizNext]',{post:450});
  await X.S('cap','3','Sus datos <em>y listo</em>');X.mark('pop');await X.fa.locator('#bkName').pressSequentially('Carlos Ruiz',{delay:30});await X.fa.locator('#bkPhone').pressSequentially('3001234567',{delay:22});
  if(await X.fa.locator('#bkOk').count())await X.tap(X.fa,'#bkOk',{post:250});await X.tap(X.fa,'#wiz [data-act=bkSaveData]',{post:600});
  await X.tap(X.fa,'#wiz [data-act=bkGo]',{post:150});X.mark('success');await X.S('cap','✅','Cita lista, <em>sin llamar</em>');await sleep(1700);await outro(X)},
 async llegan(X){await X.start();await hook(X,'Ya no contesto WhatsApp <em>para dar citas</em> 📵','b');
  await X.S('cap','','Las citas <em>llegan solas</em> al celular');X.mark('pop');await sleep(500);
  const L=[['img/b3.jpg','Felipe · 10:30 a. m.','Corte con Juan Jose','b3','s1','10:30',30000,'Felipe Cano'],['img/b5.jpg','Kevin · 12:00 m.','Corte + barba con Simon','b5','s2','12:00',40000,'Kevin Arango'],['img/b1.jpg','Carlos · 5:00 p. m.','Corte con Alvaro','b1','s1','17:00',30000,'Carlos Ruiz']];
  for(const [img,who,txt,bid,sid,tm,pr,nm] of L){await X.S('notif',img,who,txt);X.mark('ping');await addBooking(X,{id:'n'+tm.replace(':',''),name:nm,barberId:bid,serviceId:sid,time:tm,price:pr});await flash(X,nm);await sleep(1000)}
  await X.S('notifsOut');await X.S('cap','','Tú solo <em>confirmas</em> ✅');X.mark('pop');await X.tap(X.fb,'[data-act=st][data-s=confirmada]',{post:150});X.mark('success');await sleep(1400);await outro(X)},
 async bebidas(X){await toReview(X);await X.fa.locator('.ups').evaluate(e=>e.scrollIntoView({block:'start'}));await X.start();
  await hook(X,'Mi barbería vende cerveza <em>sin que nadie la ofrezca</em> 🍺');
  await X.S('cap','','Antes de confirmar, <em>la app ofrece</em>');X.mark('pop');await sleep(700);
  await X.tap(X.fa,'#wiz [data-act=bkX][data-id=d4]',{post:420});await X.tap(X.fa,'#wiz [data-act=bkX][data-id=d4][data-n="1"]',{post:420});await X.tap(X.fa,'#wiz [data-act=bkX][data-id=d6]',{post:420});
  await X.fa.locator('#wiz .total').evaluate(e=>e.scrollIntoView({block:'center',behavior:'smooth'}));await sleep(500);
  await X.S('cap','','Corte $30.000 → <em>total $48.000</em> 💸');X.mark('cash');await X.fa.locator('#wiz .total').evaluate(e=>{e.style.transition='transform .3s';e.style.transform='scale(1.08)';setTimeout(()=>e.style.transform='',500)});await sleep(1600);
  await X.tap(X.fa,'#wiz [data-act=bkGo]',{post:150});X.mark('success');await sleep(1300);await outro(X)},
 async comisiones(X){await X.fb.evaluate(()=>{const T=__T();T.st.tab='finanzas';T.st.fin='mes';T.render();scrollTo(0,0)});await X.fb.evaluate(()=>{document.querySelectorAll('.kpi b').forEach(b=>{b.dataset.v=Number(b.textContent.replace(/[^\d]/g,''));b.dataset.neg=b.textContent.includes('−')?'1':'';b.textContent='$0'})});
  await X.start();await hook(X,'Cuánto hizo <em>cada barbero</em>, en un toque 💰','b');
  await X.S('cap','','Ingresos del mes, <em>solos</em>');X.mark('ticks');
  await X.fb.evaluate(()=>{const bs=[...document.querySelectorAll('.kpi b')],t0=performance.now(),D=1600;const f=n=>'$'+Math.round(n).toLocaleString('es-CO');(function st(t){const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);bs.forEach(b=>b.textContent=(b.dataset.neg?'−':'')+f(b.dataset.v*e));if(k<1)requestAnimationFrame(st)})(t0)});
  await sleep(1650);X.mark('cash');await sleep(600);
  await X.S('cap','','Comisión de cada uno, <em>calculada</em> ✅');X.mark('whoosh');
  await X.fb.evaluate(()=>{const h=[...document.querySelectorAll('.box h3')].find(e=>/Por barbero/.test(e.textContent));if(h)h.scrollIntoView({block:'start',behavior:'smooth'})});await sleep(900);
  await X.fb.evaluate(()=>{document.querySelectorAll('.t.stack tbody tr').forEach((r,i)=>{r.style.transition='background .4s';setTimeout(()=>r.style.background='rgba(233,176,74,.14)',i*220)})});X.mark('pop');await sleep(2200);await outro(X)},
 async pago(X){await toReview(X);await X.fa.locator('[data-act=bkPay][data-p=adelanto]').evaluate(e=>e.scrollIntoView({block:'center'}));await X.start();
  await hook(X,'El cliente <em>paga antes de llegar</em> 📲');
  await X.S('cap','1','Elige <em>«Pagar ya» por Nequi</em>');X.mark('pop');await X.tap(X.fa,'#wiz [data-act=bkPay][data-p=adelanto]',{post:500});await X.tap(X.fa,'#wiz [data-act=bkGo]',{post:150});X.mark('success');await sleep(900);
  await X.S('cap','2','Copia el número <em>y transfiere</em>');X.mark('pop');await X.fa.locator('#wiz .payto').first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'smooth'}));await sleep(600);
  await X.tap(X.fa,'#wiz [data-act=copy]',{noclick:true,post:700});await X.tap(X.fa,'#wiz .panelc a.btn',{noclick:true,post:500});
  await addBooking(X,{id:'np',name:'Carlos Ruiz',barberId:'b1',serviceId:'s1',time:'17:30',price:30000,pay:'adelanto',dep:{amount:30000,full:true,status:'pendiente',until:null}});
  await X.S('show','b');X.mark('whoosh');await X.S('cap','3','El barbero <em>marca pagado</em> ✅');await flash(X,'Carlos Ruiz');await sleep(900);
  await X.tap(X.fb,'[data-act=depOk]',{post:150});X.mark('cash');await sleep(400);await flash(X,'Carlos Ruiz');await sleep(1300);await outro(X)},
 async sillas(X){await X.start();await hook(X,'5 sillas, <em>cero cruces</em> de horario ✂️','b');
  await X.S('cap','','Cada barbero, <em>su agenda</em>');X.mark('pop');
  await X.fb.evaluate(async()=>{const el=document.scrollingElement;const ap=[...document.querySelectorAll('.appt')];const last=ap[ap.length-1];const y=last?Math.max(0,last.getBoundingClientRect().top+el.scrollTop-innerHeight/2):0;const t0=performance.now();await new Promise(r=>{(function s(t){const k=Math.min(1,(t-t0)/3200);el.scrollTop=y*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2);k<1?requestAnimationFrame(s):r()})(t0)})});
  await sleep(300);await X.S('show','a');X.mark('whoosh');await X.fa.evaluate(()=>{const T=__T();T.bk.service='s1';T.bk.barber='b4';T.bk.barberPicked=true;T.wizGo(2)});
  await X.S('cap','','El cliente <em>solo ve horas libres</em>');X.mark('pop');await sleep(800);
  await X.fa.evaluate(()=>{const b=document.querySelector('#wiz .wz-body');if(b)b.scrollBy({top:260,behavior:'smooth'})});await sleep(900);await X.tap(X.fa,'#wiz [data-act=bkTime] >> nth=3',{noclick:true,post:1300});await outro(X)},
 async espejo(X){await X.W('reset','The Brothers hub barber','logo.jpg','Cuenta de empresa');const welcome=await X.fa.evaluate(()=>__T().welcomeMsg());await X.start();
  await hook(X,'Pega esto <em>en tu espejo</em> 🪞','cam');
  await X.S('cap','1','El cliente <em>escanea</em>');X.mark('pop');await sleep(700);await X.S('lock');await sleep(450);X.mark('beep');await X.S('pill');await sleep(700);
  await X.S('tap',195,100);X.mark('tap');await sleep(200);await X.S('show','c');X.mark('whoosh');
  await X.S('cap','2','Saluda <em>y le responde sola</em> 🤖');X.mark('pop');await X.W('type','Hola, quiero reservar');await sleep(600);const sp=await X.W('sendPos');await X.S('tap',...sp);X.mark('tap');await X.W('msg','o','Hola, quiero reservar');X.mark('send');
  await sleep(400);await X.W('typing');await sleep(900);await X.W('msg','i',welcome,{auto:true});X.mark('recv');await sleep(1300);
  await X.S('cap','3','Un toque <em>y está reservando</em>');X.mark('pop');const lp=await X.W('linkPos');await X.S('tap',...lp);X.mark('tap');await sleep(350);await X.S('show','a');X.mark('whoosh');await sleep(1600);await outro(X)},
 async antes(X){await X.p.evaluate(()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap';document.head.appendChild(l);
   const st=document.createElement('style');st.textContent=`#book{position:absolute;inset:0;z-index:5;background:#f3ecd9 repeating-linear-gradient(#f3ecd9 0 33px,#9fb6d6 33px 34px);padding:110px 22px 0 58px;font:700 27px/34px Caveat,cursive;color:#1d2a52;transition:opacity .45s}
   #book::before{content:"";position:absolute;left:44px;top:0;bottom:0;width:2px;background:#d77}#book h4{font:700 34px Caveat;position:absolute;top:58px;left:58px;color:#1d2a52}
   #book p{position:relative;opacity:0;transform:translateX(-8px);transition:all .25s}#book p.on{opacity:1;transform:none}
   #book p s{position:absolute;left:-6px;right:20px;top:17px;height:3px;background:#c22;transform:scaleX(0);transform-origin:left;transition:transform .3s;border-radius:2px}#book p.x s{transform:scaleX(1)}
   #book .q{color:#c22;font-size:30px}#book .st{position:absolute;right:-30px;bottom:120px;width:190px;height:190px;border-radius:50%;border:16px solid rgba(120,80,40,.22);opacity:.8}`;document.head.appendChild(st);
   const b=document.createElement('div');b.id='book';b.innerHTML='<h4>Citas · lunes</h4>'+['9:00 Carlos – corte <span class=q>?</span>','9:30 Jorge (barba)','10:00 Luis – Alvaro','10:00 Mateo – Alvaro <span class=q>¡¡cruce!!</span>','11:00 ??? llamó','11:30 Kevin – corte + barba','12:00 Felipe <span class=q>no vino</span>','2:00 Andrés 300 4…','2:30 Simón ¿confirmó?','3:00 Daniel – niño','4:00 Camilo – Juan J.','4:00 Esteban – Juan J. <span class=q>!!</span>'].map(t=>'<p>'+t+'<s></s></p>').join('')+'<div class=st></div>';
   document.querySelector('#phone').appendChild(b)});await sleep(1200);
  await X.start();await hook(X,'Antes vs. ahora <em>en mi barbería</em>','b');await X.p.evaluate(()=>document.querySelector('#book').style.zIndex=7);
  await X.S('cap','😩','Antes: <em>cuaderno y cruces</em>');X.mark('pop');
  const ps=await X.p.$$('#book p');for(const p of ps){await p.evaluate(e=>e.classList.add('on'));await sleep(110)}X.mark('tap');
  for(const i of [3,6,8,11,4]){await ps[i].evaluate(e=>e.classList.add('x'));X.mark('tap');await sleep(260)}await sleep(700);
  await X.p.evaluate(()=>document.querySelector('#book').style.opacity=0);X.mark('whoosh');await X.S('cap','✅','Ahora: <em>todo en el celular</em>');await sleep(700);
  await X.fb.evaluate(()=>{const c=document.querySelectorAll('.appt');if(c[2])c[2].scrollIntoView({block:'center',behavior:'smooth'})});await sleep(900);
  await X.tap(X.fb,'[data-act=st][data-s=completada]',{post:150});X.mark('success');await sleep(1300);await outro(X)}
};
(async()=>{const b=await chromium.launch();const names=process.argv.slice(2).length?process.argv.slice(2):Object.keys(R);
 for(const n of names){const X=await stage(b);await R[n](X);await X.stop(n)}srv.close();await b.close()})();
