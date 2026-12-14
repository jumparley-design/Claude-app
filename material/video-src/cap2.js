const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const V=__dirname,S=V;
const pub='/home/user/Claude-app/publicar';const mock=fs.readFileSync(S+'/mock-supabase.js','utf8').match(/const mock=`([\s\S]*?)`;/)[1];
const seed=JSON.parse(fs.readFileSync(V+'/seed.json'));const OUT=V+'/frames';fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT);
const http=require('http');const srv=http.createServer((req,res)=>{let f=decodeURIComponent(req.url.split('?')[0]);if(f==='/')f='/index.html';
 if(f==='/supabase.js'){res.setHeader('content-type','text/javascript');res.end(mock);return}
 let p=fs.existsSync(path.join(V,f))&&f!=='/index.html'?path.join(V,f):path.join(pub,f);if(!fs.existsSync(p)){res.statusCode=404;res.end();return}
 const ct={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.js':'text/javascript','.json':'application/json'}[path.extname(p)]||'application/octet-stream';res.setHeader('content-type',ct);
 let body=fs.readFileSync(p);if(f==='/index.html')body=body.toString().replace('function wizGo(n){','window.__T=()=>({D,bk,st,render,refresh,renderWiz,today,addDays,store,welcomeMsg,confirmMsg,confirmedMsg});function wizGo(n){');res.end(body)}).listen(8780);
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
 await p.goto('http://localhost:8780/stage2.html');await sleep(7000);
 const fc=p.frames().find(f=>f.url().includes('wa.html'));const fa=p.frames().find(f=>f.url().includes('localhost:8780/#')||f.url().startsWith('http://localhost:8780/?')||f.url()==='http://localhost:8780/#reservar'),fb=p.frames().find(f=>f.url().includes('127.0.0.1'));
 if(!fa||!fb||!fc)throw new Error('frames '+p.frames().map(f=>f.url()).join(' | '));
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

 const W=(fn,...a)=>fc.evaluate(([fn,a])=>W[fn](...a),[fn,a]);
 const welcome=await fa.evaluate(()=>__T().welcomeMsg());
 await W('reset','The Brothers hub barber','logo.jpg','Cuenta de empresa');
 await p.evaluate(()=>S.show('cam'));
 // HOOK
 await p.evaluate(()=>S.hookOn('Del QR a la silla <em>en 1 minuto</em> ⏱️'));mark('whoosh');await sleep(450);mark('boom');await sleep(2100);
 await p.evaluate(()=>S.hookOff());mark('whoosh');await sleep(350);
 // 1 QR
 await p.evaluate(()=>S.cap('1','Escanea el QR <em>del espejo</em>'));mark('pop');await sleep(1100);
 await p.evaluate(()=>S.lock());await sleep(550);mark('beep');await p.evaluate(()=>S.pill());await sleep(900);
 await p.evaluate(()=>S.tap(195,100));mark('tap');await sleep(250);await p.evaluate(()=>S.show('c'));mark('whoosh');await sleep(500);
 // 2 Hola
 await p.evaluate(()=>S.cap('2','Saluda por <em>WhatsApp</em> 👋'));mark('pop');await W('type','Hola, quiero reservar');await sleep(1000);
 let sp=await W('sendPos');await p.evaluate(([x,y])=>S.tap(x,y),sp);mark('tap');await sleep(120);await W('msg','o','Hola, quiero reservar');mark('send');await sleep(700);
 // 3 auto
 await p.evaluate(()=>S.cap('3','Te responde <em>sola</em> 🤖'));mark('pop');await W('typing');await sleep(1200);await W('msg','i',welcome,{auto:true});mark('recv');await sleep(2000);
 // 4 enlace
 await p.evaluate(()=>S.cap('4','Toca el enlace <em>y reserva</em>'));mark('pop');await sleep(600);
 const lp=await W('linkPos');await p.evaluate(([x,y])=>S.tap(x,y),lp);mark('tap');await sleep(450);await p.evaluate(()=>S.show('a'));mark('whoosh');await sleep(800);
 // 5 reserva
 await p.evaluate(()=>S.cap('5','Elige barbero, <em>servicio y hora</em>'));mark('pop');await sleep(300);
 await tap(fa,'#wiz [data-act=bhGo][data-n="1"]',{post:500});await tap(fa,'#wiz [data-act=bhGo][data-n="0"]',{post:550});
 await tap(fa,'#wiz .bh-cta',{post:800});await tap(fa,'#wiz [data-act=bkSvc]',{post:600});if(await fa.locator('#wiz [data-act=wizNext]').count())await tap(fa,'#wiz [data-act=wizNext]',{post:600});
 if(await fa.locator('#wiz [data-act=bkDate]:not([disabled])').count()>1)await tap(fa,'#wiz [data-act=bkDate]:not([disabled]) >> nth=1',{post:500});
 await tap(fa,'#wiz [data-act=bkTime] >> nth=2',{post:500});if(await fa.locator('#wiz [data-act=wizNext]').count())await tap(fa,'#wiz [data-act=wizNext]',{post:600});
 if(await fa.locator('#bkName').count()){await fa.locator('#bkName').pressSequentially('Carlos Ruiz',{delay:40});await fa.locator('#bkPhone').pressSequentially('3001234567',{delay:30});
   if(await fa.locator('#bkOk').count())await tap(fa,'#bkOk',{post:300});await tap(fa,'#wiz [data-act=bkSaveData]',{post:700})}
 await tap(fa,'#wiz [data-act=bkX][data-id=d5]',{post:500});
 await fa.locator('#wiz .total').evaluate(e=>e.scrollIntoView({block:'center',behavior:'smooth'}));await sleep(600);
 await tap(fa,'#wiz [data-act=bkGo]',{post:200});mark('success');await sleep(1500);
 const msgs=await fa.evaluate(()=>{const T=__T(),a=T.bk.done;return[T.confirmMsg(a,true),T.confirmedMsg(a),a.time]});
 // 6 aviso al barbero
 await p.evaluate(()=>S.cap('6','Le avisa <em>a tu barbero</em> 📲'));mark('pop');await sleep(500);
 const wb=await fa.locator('#wiz .done a.btn').first().evaluate(e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await sleep(300);
 await p.evaluate(([x,y])=>S.tap(x,y),wb);mark('tap');await sleep(300);
 await W('reset','Alvaro','img/b1.jpg','en línea');await W('type',msgs[0].split('\n')[0]);await p.evaluate(()=>S.show('c'));mark('whoosh');await sleep(900);
 sp=await W('sendPos');await p.evaluate(([x,y])=>S.tap(x,y),sp);mark('tap');await sleep(120);await W('msg','o',msgs[0]);mark('send');await sleep(1700);
 // 7 confirma
 await p.evaluate(()=>S.cap('7','Y él te <em>confirma</em> ✅'));mark('pop');await W('typing');await sleep(1200);await W('msg','i',msgs[1]);mark('recv');await sleep(2300);
 // 8 recordatorio
 await p.evaluate(()=>S.cap('8','Te recuerda <em>antes de la cita</em> 🔔'));mark('pop');await sleep(400);
 await p.evaluate(()=>S.notif('logo.jpg','Tu cita es en 1 hora ⏰','Corte con Alvaro · hoy','🔔 THE BROTHERS · Recordatorio'));mark('ping');await sleep(2300);await p.evaluate(()=>S.notifsOut());await sleep(300);
 // OUTRO
 mark('boom');await p.evaluate(()=>S.outro());await sleep(3200);
 await cdp.send('Page.stopScreencast');await sleep(300);
 frames.forEach(([ts,d],i)=>fs.writeFileSync(`${OUT}/f${String(i).padStart(5,'0')}.jpg`,Buffer.from(d,'base64')));
 fs.writeFileSync(V+'/timeline.json',JSON.stringify({frames:frames.map(f=>f[0]),events:ev}));
 console.log('frames',frames.length,'dur',(frames.at(-1)[0]-frames[0][0]).toFixed(1),'ERR',errs.slice(0,8));srv.close();await b.close()})();
async function reload(fr){await fr.evaluate(async()=>{const T=__T();if(typeof window.__load==='function')await window.__load();})}
