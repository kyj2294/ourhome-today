const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:2,viewport:{width:1400,height:1000}});
await p.goto('file://'+__dirname+'/d.html');await p.waitForTimeout(500);
for(const i of [1,2,3,4,5,6]){await p.locator('#d'+i).screenshot({path:'/home/user/ourhome-today/docs/발표자료/images/diary_'+i+'.png'});}
await p.screenshot({path:'all.png'});await b.close();})();
