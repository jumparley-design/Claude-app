module.exports=sd=>{if(location.port!=='8780'||location.pathname.includes('stage'))return;if(localStorage.getItem('mockdb'))return;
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
   [['Esteban Mora','b2','s1','15:00','confirmada'],['Nicolás Gómez','b1','s2','16:00','pendiente'],['Mateo Gil','b3','s1','09:00','completada'],['Andrés Ríos','b4','s5','09:30','completada'],['Luis Toro','b5','s2','11:00','confirmada'],['Jorge Mesa','b4','s1','14:00','confirmada'],['Daniel Ochoa','b5','s3','16:30','pendiente'],['Camilo Restrepo','b3','s2','18:00','confirmada']].forEach((x,i)=>{const s=sv.find(z=>z[0]===x[2]);items.push({id:'h'+i,name:x[0],phone:'3005551'+i,barberId:x[1],serviceId:x[2],date:ds(0),time:x[3],dur:s[2],price:s[1],status:x[4],pay:'efectivo',createdAt:t.toISOString()})});
   [['f1','insumos',180000,-10],['f2','servicios',95000,-6],['f3','publicidad',60000,-3]].forEach(([id,cat,amount,dd])=>put('finance',{id,type:'out',cat,amount,date:ds(dd),note:'',at:t.toISOString()}));
   d['bookings/cdemo']={col:'bookings',id:'cdemo',data:{items,profile:{name:'Varios'}}};localStorage.setItem('barberia-staff','1')}
  else{localStorage.setItem('barberia-sesion','1')}
  localStorage.setItem('mockdb',JSON.stringify(d));localStorage.setItem('barberia-avisados','{}')};
