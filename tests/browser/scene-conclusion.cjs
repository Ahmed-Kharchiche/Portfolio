const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const fs=require('fs'),assert=require('assert/strict');
const out='artifacts/conclusion-tests';fs.mkdirSync(out,{recursive:true});
const report={tests:[],errors:[],ressources:[],limits:['Chromium Edge GPU local ; mobile tactile émulé, pas de matériel physique, Safari ni Firefox.','Données pédagogiques, pas de modèle Python connecté.']};
async function test(name,fn){try{const details=await fn();report.tests.push({name,ok:true,details});console.log('OK '+name);}catch(e){report.tests.push({name,ok:false,error:e.stack});console.log('ECHEC '+name+' '+e.message);}}
async function ouvrir(browser,options={}){
 const {sansWebGL,...opts}=options;
 const ctx=await browser.newContext({viewport:{width:1440,height:900},...opts});const page=await ctx.newPage();
 await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(()=>{
  window.conclusionQA={errors:[],buffers:0,draws:0,capture:false,hash:null,state:null};
  const proto=WebGL2RenderingContext.prototype,draw=proto.drawArraysInstanced,points=proto.drawArrays,create=proto.createBuffer,del=proto.deleteBuffer;
  proto.createBuffer=function(...a){conclusionQA.buffers++;return create.apply(this,a);};
  proto.deleteBuffer=function(...a){conclusionQA.buffers--;return del.apply(this,a);};
  proto.drawArraysInstanced=function(...a){const r=draw.apply(this,a);conclusionQA.draws++;const e=this.getError();if(e)conclusionQA.errors.push(e);return r;};
  proto.drawArrays=function(...a){const r=points.apply(this,a);if(conclusionQA.capture&&!this.isEnabled(this.RASTERIZER_DISCARD)){
   const pr=this.getParameter(this.CURRENT_PROGRAM),u=this.getUniformLocation(pr,'uFinal');
   if(u&&a[0]===this.POINTS){const arr=new Uint8Array(this.drawingBufferWidth*this.drawingBufferHeight*4);this.readPixels(0,0,this.drawingBufferWidth,this.drawingBufferHeight,this.RGBA,this.UNSIGNED_BYTE,arr);let h=2166136261;for(let i=0;i<arr.length;i++)h=Math.imul(h^arr[i],16777619);conclusionQA.hash=h>>>0;conclusionQA.pixels=arr;conclusionQA.state=this.getUniform(pr,u);conclusionQA.capture=false;}
  }return r;};
 });
 if(sansWebGL)await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:get.call(this,t,...a);};});
 page.on('pageerror',e=>report.errors.push(e.message));
 page.on('console',m=>{if(['warning','error'].includes(m.type())&&!m.text().startsWith('Failed to load resource'))report.errors.push(m.text());});
 await page.goto('http://127.0.0.1:8879/emotion-ai.php?id=projet_6acb63d1d1a7e',{waitUntil:'domcontentloaded'});
 if(!sansWebGL&&opts.reducedMotion!=='reduce')await page.waitForFunction(()=>window.ScrollTrigger?.getById('ea-conclusion'));
 return {ctx,page};
}
async function aller(page,p,id='ea-conclusion'){
 await page.evaluate(({p,id})=>{const a=ScrollTrigger.getById(id+'-relais'),b=ScrollTrigger.getById(id);scrollTo(0,a.start+p*(b.end-a.start));},{p,id});
 await page.waitForTimeout(800);
 await page.waitForFunction(id=>{const t=ScrollTrigger.getById(id),r=ScrollTrigger.getById(id+'-relais');return !t.getTween()?.isActive()&&!r.getTween()?.isActive();},id);
}
async function capture(page){await page.evaluate(()=>{conclusionQA.capture=true;document.body.setAttribute('data-theme',document.body.getAttribute('data-theme')||'dark');});await page.waitForTimeout(50);return page.evaluate(()=>({hash:conclusionQA.hash,p:conclusionQA.state,buffers:conclusionQA.buffers,draws:conclusionQA.draws,errors:conclusionQA.errors}));}
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
 try{
  const {ctx,page}=await ouvrir(b);let reference,buffers;
  page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1')&&r.status()>=400)report.ressources.push(r.status()+' '+r.url());});
  await test('Raccordement exact depuis la scène 6 après différentes sélections',async()=>{
   for(const contexte of [0,1,2]){
    await aller(page,.84,'ea-experience');await page.locator(`#ea-experience button[data-contexte="${contexte}"]`).click();await page.waitForTimeout(450);
    await aller(page,1,'ea-experience');const avant=await capture(page);await aller(page,0);const apres=await capture(page);assert.equal(apres.hash,avant.hash);await aller(page,.015);assert.equal((await capture(page)).errors.length,0);
   }
  });
  await test('Six phases, morphing, titre et canvas partagé',async()=>{
   for(const p of [.09,.23,.31,.44,.59,.7,.81,.95,1]){await aller(page,p);const c=await capture(page);assert(Math.abs(c.p-p)<.001,JSON.stringify(c));assert.equal(c.errors.length,0);await page.screenshot({path:`${out}/desktop-${p}.png`});if(p===.44){reference=c;await page.evaluate(()=>conclusionQA.reference=conclusionQA.pixels);}}
   assert.equal(await page.locator('.ea-stage canvas').count(),1);buffers=(await capture(page)).buffers;return{buffers};
  });
  await test('Vingt classes documentées et modèle réel',async()=>{
   const data=await page.locator('#ea-conclusion-donnees').textContent().then(JSON.parse);
   assert.equal(data.emotions.length,20);assert.equal(data.modele.vectoriseur,'TfidfVectorizer');assert.equal(data.modele.classificateur,'LinearSVC');
   for(const p of [.21,.26,.31]){await aller(page,p);const noms=await page.locator('.ea-final-etiquettes span').allTextContents();assert(noms.every(n=>data.emotions.includes(n)));}
  });
  await test('Remontée, arrêt intermédiaire et changements rapides sans dérive',async()=>{
   await aller(page,.44);await capture(page);
   const difference=await page.evaluate(()=>{let somme=0,max=0;for(let i=0;i<conclusionQA.pixels.length;i++){const d=Math.abs(conclusionQA.pixels[i]-conclusionQA.reference[i]);somme+=d;max=Math.max(max,d);}return{moyenne:somme/conclusionQA.pixels.length,max};});assert(difference.moyenne<.01,JSON.stringify(difference));
   const c=await capture(page);await page.waitForTimeout(300);assert.equal((await capture(page)).hash,c.hash);
   for(const p of [.85,.2,.95,.3,.8,.1,.7])await page.evaluate(p=>{const a=ScrollTrigger.getById('ea-conclusion-relais'),b=ScrollTrigger.getById('ea-conclusion');scrollTo(0,a.start+p*(b.end-a.start));},p);
   await aller(page,.44);assert.equal((await capture(page)).buffers,buffers);return difference;
  });
  await test('Actions réelles, clavier et fin naturelle du document',async()=>{
   await aller(page,1);await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(900);
   assert(+(await page.locator('#ea-conclusion').getAttribute('data-progression'))>.999);
   const bouton=page.getByRole('link',{name:/EXPLORE THE PROJECT/});await bouton.focus();assert(await bouton.evaluate(el=>el===document.activeElement));
   assert.equal(await bouton.getAttribute('aria-controls'),'ea-apercu');
   assert.equal(await page.getByRole('link',{name:/VIEW THE CODE/}).count(),0);
   await page.screenshot({path:`${out}/fin-document.png`});
   const position=await page.evaluate(()=>scrollY);await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>scrollY),position);
   const url=page.url();await bouton.press('Enter');assert(await page.locator('#ea-apercu').isVisible());assert.equal(page.url(),url);await page.keyboard.press('Escape');assert(!(await page.locator('#ea-apercu').isVisible()));
  });
  await test('Redimensionnement, mobile, paysage et thèmes',async()=>{
   await aller(page,.59);await page.setViewportSize({width:375,height:812});await page.waitForTimeout(1000);assert(Math.abs(+(await page.locator('#ea-conclusion').getAttribute('data-progression'))-.59)<.02);
   for(const v of [{width:375,height:812},{width:375,height:667},{width:768,height:1024},{width:844,height:390}]){await page.setViewportSize(v);await page.waitForTimeout(800);for(const p of [.23,.44,.7,1]){await aller(page,p);await page.screenshot({path:`${out}/${v.width}-${v.height}-${p}.png`});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}const r=await page.getByRole('link',{name:/EXPLORE THE PROJECT/}).boundingBox();assert(r.y>=0&&r.y+r.height<=v.height);}
   await page.evaluate(()=>document.body.setAttribute('data-theme','light'));await page.waitForTimeout(200);await page.screenshot({path:`${out}/clair.png`});assert.equal((await capture(page)).errors.length,0);
  });
  await test('Retour aux scènes précédentes et console',async()=>{for(const id of ['ea-comprendre','ea-inside','ea-words','ea-learning','ea-experience']){await page.evaluate(id=>{const t=ScrollTrigger.getById(id);scrollTo(0,t.start+.5*(t.end-t.start));},id);await page.waitForTimeout(750);}assert.equal(report.errors.length,0,report.errors.join('\n'));});await ctx.close();
  for(const options of [{reducedMotion:'reduce'},{sansWebGL:true}])await test('Alternative accessible '+JSON.stringify(options),async()=>{const {ctx,page}=await ouvrir(b,options);await page.waitForTimeout(900);assert(await page.locator('.ea-final-phase').first().isVisible());assert(await page.getByRole('link',{name:/EXPLORE THE PROJECT/}).isVisible());await page.locator('.ea-final-accessible summary').click();assert.match(await page.locator('.ea-final-accessible').textContent(),/anxiété/);await ctx.close();});
  await test('Scroll tactile natif puis action finale',async()=>{const {ctx,page}=await ouvrir(b,{viewport:{width:390,height:844},isMobile:true,hasTouch:true});await aller(page,.4);const cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:190,y:630}]});for(const y of [550,450,340,220])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:190,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(900);assert(+(await page.locator('#ea-conclusion').getAttribute('data-progression'))>.4);await aller(page,1);await page.getByRole('link',{name:/EXPLORE THE PROJECT/}).tap();assert(await page.locator('#ea-apercu').isVisible());await page.keyboard.press('Escape');await ctx.close();});
 }finally{await b.close();fs.writeFileSync(`${out}/rapport.json`,JSON.stringify(report,null,2));}
 if(report.tests.some(t=>!t.ok)||report.errors.length)process.exitCode=1;
})();
