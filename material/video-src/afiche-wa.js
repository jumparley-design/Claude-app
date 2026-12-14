const {chromium}=require('playwright');const S=__dirname,O='/home/user/Claude-app/material/';
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 for(const [f,out,w,h] of [['afiche-wa','afiche-whatsapp-carta',816,1054],['mini-wa','qr-whatsapp-espejo-10cm',378,378]]){
  await p.setViewportSize({width:w,height:h});await p.goto('file://'+S+'/'+f+'.html');await p.waitForTimeout(1500);
  await p.pdf({path:O+out+'.pdf',preferCSSPageSize:true,printBackground:true});
  const p2=await b.newPage({deviceScaleFactor:3,viewport:{width:w,height:h}});await p2.goto('file://'+S+'/'+f+'.html');await p2.waitForTimeout(1500);await p2.screenshot({path:O+out+'.png'});await p2.close()}
 await b.close()})();
