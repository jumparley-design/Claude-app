const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:3300}});await p.goto('file://'+__dirname+'/p.html');await p.waitForTimeout(2500);
for(const v of ['v1','v2','v3'])await p.locator('#'+v).screenshot({path:__dirname+'/'+v+'.png'});await b.close()})();
