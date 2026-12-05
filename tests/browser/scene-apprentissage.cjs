const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const fs=require('fs'),assert=require('assert/strict');
const out='artifacts/learning-tests';fs.mkdirSync(out,{recursive:true});
const report={tests:[],errors:[],limits:['Chromium Edge GPU local ; mobile tactile émulé, pas de matériel physique, Safari ni Firefox.','Données pédagogiques, pas de modèle Python connecté.']};
async function test(name,fn){try{const details=await fn();report.tests.push({name,ok:true,details});console.log('OK '+name);}catch(e){report.tests.push({name,ok:false,error:e.stack});console.log('ECHEC '+name+' '+e.message);}}
async function ouvrir(browser,options={}){
 const {sansWebGL,...opts}=options;
 const ctx=await browser.newContext({viewport:{width:1440,height:900},...opts});const page=await ctx.newPage();
 await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(()=>{
  window.learningQA={errors:[],buffers:0,draws:0,capture:false,hash:null,state:null};
  const proto=WebGL2RenderingContext.prototype,draw=proto.drawArraysInstanced,points=proto.drawArrays,create=proto.createBuffer,del=proto.deleteBuffer;
  proto.createBuffer=function(...a){learningQA.buffers++;return create.apply(this,a);};
  proto.deleteBuffer=function(...a){learningQA.buffers--;return del.apply(this,a);};
  proto.drawArraysInstanced=function(...a){const r=draw.apply(this,a);learningQA.draws++;const e=this.getError();if(e)learningQA.errors.push(e);return r;};
  proto.drawArrays=function(...a){const r=points.apply(this,a);if(learningQA.capture&&!this.isEnabled(this.RASTERIZER_DISCARD)){
   const pr=this.getParameter(this.CURRENT_PROGRAM),u=this.getUniformLocation(pr,'uLearning');
   if(u&&a[0]===this.POINTS){const arr=new Uint8Array(this.drawingBufferWidth*this.drawingBufferHeight*4);this.readPixels(0,0,this.drawingBufferWidth,this.drawingBufferHeight,this.RGBA,this.UNSIGNED_BYTE,arr);let h=2166136261;for(let i=0;i<arr.length;i++)h=Math.imul(h^arr[i],16777619);learningQA.hash=h>>>0;learningQA.pixels=arr;learningQA.state=this.getUniform(pr,u);learningQA.capture=false;}
  }return r;};
 });
 if(sansWebGL)await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:get.call(this,t,...a);};});
 page.on('pageerror',e=>report.errors.push(e.message));
 page.on('console',m=>{if(['warning','error'].includes(m.type())&&!m.text().startsWith('Failed to load resource'))report.errors.push(m.text());});
 await page.goto('http://127.0.0.1:8879/emotion-ai.php?id=projet_6acb63d1d1a7e',{waitUntil:'domcontentloaded'});
 if(!sansWebGL&&opts.reducedMotion!=='reduce')await page.waitForFunction(()=>window.ScrollTrigger?.getById('ea-learning'));
 return {ctx,page};
}
async function aller(page,p,id='ea-learning'){
 await page.evaluate(({p,id})=>{const a=ScrollTrigger.getById(id+'-relais'),b=ScrollTrigger.getById(id);scrollTo(0,a.start+p*(b.end-a.start));},{p,id});
 await page.waitForTimeout(800);
 await page.waitForFunction(id=>{const t=ScrollTrigger.getById(id),r=ScrollTrigger.getById(id+'-relais');return !t.getTween()?.isActive()&&!r.getTween()?.isActive();},id);
}
async function capture(page){await page.evaluate(()=>{learningQA.capture=true;document.body.setAttribute('data-theme',document.body.getAttribute('data-theme')||'dark');});await page.waitForTimeout(50);return page.evaluate(()=>({hash:learningQA.hash,p:learningQA.state,buffers:learningQA.buffers,draws:learningQA.draws,errors:learningQA.errors}));}
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
 try{
  const {ctx,page}=await ouvrir(b);let reference;
  await test('Six phases, cartes instanciées et contexte partagé',async()=>{
   for(const p of [0,.09,.23,.41,.6,.79,1]){await aller(page,p);const c=await capture(page);assert(Math.abs(c.p-p)<.001,JSON.stringify(c));assert.equal(c.errors.length,0);await page.screenshot({path:`${out}/desktop-${p}.png`});if(p===.41){reference=c;await page.evaluate(()=>learningQA.reference=learningQA.pixels);}}
   assert.equal(await page.locator('.ea-stage canvas').count(),1);return await capture(page);
  });
  await test('Remontée, arrêts et allers-retours rapides sans dérive',async()=>{
   await aller(page,.41);await capture(page);
   const diff=await page.evaluate(()=>{let somme=0,max=0;for(let i=0;i<learningQA.pixels.length;i++){const d=Math.abs(learningQA.pixels[i]-learningQA.reference[i]);somme+=d;max=Math.max(max,d);}return {moyenne:somme/learningQA.pixels.length,max};});assert(diff.moyenne<.01,JSON.stringify(diff));
   const c=await capture(page);await page.waitForTimeout(300);assert.equal((await capture(page)).hash,c.hash);
   for(const p of [.8,.25,.95,.2,.6])await page.evaluate(p=>{const a=ScrollTrigger.getById('ea-learning-relais'),b=ScrollTrigger.getById('ea-learning');scrollTo(0,a.start+p*(b.end-a.start));},p);
   await aller(page,.41);assert.equal((await capture(page)).buffers,reference.buffers);return diff;
  });
  await test('Raccordement depuis les six sélections de scène 4',async()=>{
   for(let i=0;i<6;i++){await aller(page,1,'ea-words');await page.locator(`[data-phrase="${i}"]`).click();await page.waitForTimeout(2450);await aller(page,.035);assert.equal((await capture(page)).errors.length,0);await aller(page,1,'ea-words');assert.equal(await page.locator(`[data-phrase="${i}"]`).getAttribute('aria-pressed'),'true');}return 'Six retours cohérents';
  });
  await test('DATA / FEATURES / MODEL et clics interrompus',async()=>{
   await aller(page,1);for(const i of [2,0,1,2])await page.locator(`[data-composante="${i}"]`).click();await page.waitForTimeout(450);assert.equal(await page.locator('[data-composante="2"]').getAttribute('aria-pressed'),'true');await page.locator('[data-composante="0"]').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('[data-composante="0"]').getAttribute('aria-pressed'),'true');
  });
  await test('Redimensionnement, thème clair, portrait et paysage',async()=>{
   await aller(page,.6);await page.setViewportSize({width:375,height:812});await page.waitForTimeout(1200);assert(Math.abs(+(await page.locator('#ea-learning').getAttribute('data-progression'))-.6)<.02);
   for(const viewport of [{width:375,height:812},{width:768,height:1024},{width:844,height:390}]){await page.setViewportSize(viewport);await page.waitForTimeout(800);for(const p of [.23,.41,.79,1]){await aller(page,p);await page.screenshot({path:`${out}/${viewport.width}-${p}.png`});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}}
   await page.evaluate(()=>document.body.setAttribute('data-theme','light'));await page.waitForTimeout(150);await page.screenshot({path:`${out}/clair.png`});return await capture(page);
  });
  await test('Retour scènes 2 et 3, absence erreurs nouvelles',async()=>{
   for(const id of ['ea-comprendre','ea-inside']){await page.evaluate(id=>{const t=ScrollTrigger.getById(id);if(!t)throw Error(id);scrollTo(0,t.start+.6*(t.end-t.start));},id);await page.waitForTimeout(850);}
   assert.equal((await capture(page)).errors.length,0);assert.equal(report.errors.length,0,report.errors.join('\n'));
  });await ctx.close();
  for(const options of [{reducedMotion:'reduce'},{sansWebGL:true}])await test('Repli lisible '+JSON.stringify(options),async()=>{const {ctx,page}=await ouvrir(b,options);await page.waitForTimeout(1000);assert(await page.locator('.ea-learning-phase').first().isVisible());assert(await page.locator('.ea-learning-accessible').isVisible());await ctx.close();});
  await test('Glissement tactile natif émulé',async()=>{const {ctx,page}=await ouvrir(b,{viewport:{width:390,height:844},isMobile:true,hasTouch:true});await aller(page,.4);const cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:190,y:650}]});for(const y of [580,490,380,260])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:190,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1000);assert(+(await page.locator('#ea-learning').getAttribute('data-progression'))>.4);await ctx.close();});
 }finally{await b.close();fs.writeFileSync(`${out}/rapport.json`,JSON.stringify(report,null,2));}
 if(report.tests.some(t=>!t.ok)||report.errors.length)process.exitCode=1;
})();
