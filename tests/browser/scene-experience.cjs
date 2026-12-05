const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const fs=require('fs'),assert=require('assert/strict');
const out='artifacts/experience-tests';fs.mkdirSync(out,{recursive:true});
const report={tests:[],errors:[],limits:['Chromium Edge GPU local ; mobile tactile émulé, pas de matériel physique, Safari ni Firefox.','Données pédagogiques, pas de modèle Python connecté.']};
async function test(name,fn){try{const details=await fn();report.tests.push({name,ok:true,details});console.log('OK '+name);}catch(e){report.tests.push({name,ok:false,error:e.stack});console.log('ECHEC '+name+' '+e.message);}}
async function ouvrir(browser,options={}){
 const {sansWebGL,...opts}=options;
 const ctx=await browser.newContext({viewport:{width:1440,height:900},...opts});const page=await ctx.newPage();
 await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(()=>{
  window.experienceQA={errors:[],buffers:0,draws:0,capture:false,hash:null,state:null};
  const proto=WebGL2RenderingContext.prototype,draw=proto.drawArraysInstanced,points=proto.drawArrays,create=proto.createBuffer,del=proto.deleteBuffer;
  proto.createBuffer=function(...a){experienceQA.buffers++;return create.apply(this,a);};
  proto.deleteBuffer=function(...a){experienceQA.buffers--;return del.apply(this,a);};
  proto.drawArraysInstanced=function(...a){const r=draw.apply(this,a);experienceQA.draws++;const e=this.getError();if(e)experienceQA.errors.push(e);return r;};
  proto.drawArrays=function(...a){const r=points.apply(this,a);if(experienceQA.capture&&!this.isEnabled(this.RASTERIZER_DISCARD)){
   const pr=this.getParameter(this.CURRENT_PROGRAM),u=this.getUniformLocation(pr,'uExperience');
   if(u&&a[0]===this.POINTS){const arr=new Uint8Array(this.drawingBufferWidth*this.drawingBufferHeight*4);this.readPixels(0,0,this.drawingBufferWidth,this.drawingBufferHeight,this.RGBA,this.UNSIGNED_BYTE,arr);let h=2166136261;for(let i=0;i<arr.length;i++)h=Math.imul(h^arr[i],16777619);experienceQA.hash=h>>>0;experienceQA.pixels=arr;experienceQA.state=this.getUniform(pr,u);experienceQA.capture=false;}
  }return r;};
 });
 if(sansWebGL)await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:get.call(this,t,...a);};});
 page.on('pageerror',e=>report.errors.push(e.message));
 page.on('console',m=>{if(['warning','error'].includes(m.type())&&!m.text().startsWith('Failed to load resource'))report.errors.push(m.text());});
 await page.goto('http://127.0.0.1:8879/emotion-ai.php?id=projet_6acb63d1d1a7e',{waitUntil:'domcontentloaded'});
 if(!sansWebGL&&opts.reducedMotion!=='reduce')await page.waitForFunction(()=>window.ScrollTrigger?.getById('ea-experience'));
 return {ctx,page};
}
async function aller(page,p,id='ea-experience'){
 await page.evaluate(({p,id})=>{const a=ScrollTrigger.getById(id+'-relais'),b=ScrollTrigger.getById(id);scrollTo(0,a.start+p*(b.end-a.start));},{p,id});
 await page.waitForTimeout(800);
 await page.waitForFunction(id=>{const t=ScrollTrigger.getById(id),r=ScrollTrigger.getById(id+'-relais');return !t.getTween()?.isActive()&&!r.getTween()?.isActive();},id);
}
async function capture(page){await page.evaluate(()=>{experienceQA.capture=true;document.body.setAttribute('data-theme',document.body.getAttribute('data-theme')||'dark');});await page.waitForTimeout(50);return page.evaluate(()=>({hash:experienceQA.hash,p:experienceQA.state,buffers:experienceQA.buffers,draws:experienceQA.draws,errors:experienceQA.errors}));}
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
 try{
  const {ctx,page}=await ouvrir(b);let ref,buffers;
  page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1')&&r.status()>=400)report.errors.push(r.status()+' '+r.url());});
  await test('Raccordement exact avec le noyau, trois composantes de scène 5',async()=>{
   for(const composante of [0,1,2]){await aller(page,1,'ea-learning');await page.locator(`[data-composante="${composante}"]`).click();await page.waitForTimeout(450);const avant=await capture(page);await aller(page,0);const apres=await capture(page);assert.equal(apres.hash,avant.hash);await aller(page,.02);assert.equal((await capture(page)).errors.length,0);}
  });
  await test('Six phases, ouverture, messages, colonnes, contextes et constellation',async()=>{
   for(const p of [.09,.25,.45,.62,.84,1]){await aller(page,p);const c=await capture(page);assert(Math.abs(c.p-p)<.001,JSON.stringify(c));assert.equal(c.errors.length,0);await page.screenshot({path:`${out}/desktop-${p}.png`});if(p===.45){ref=c;await page.evaluate(()=>experienceQA.reference=experienceQA.pixels);}}
   assert.equal(await page.locator('.ea-stage canvas').count(),1);buffers=(await capture(page)).buffers;return{buffers};
  });
  await test('Filtres, messages, contextes, effectifs exacts et état vide',async()=>{
   await aller(page,.84);const d=await page.locator('#ea-experience-donnees').textContent().then(JSON.parse);
   for(let c=0;c<3;c++){
    await page.locator(`#ea-experience button[data-contexte="${c}"]`).click();
    assert.equal(await page.locator('#ea-experience button[data-message]:visible').count(),d.contextes[c].messages.length);
    for(const f of [-1,0,1,2,3]){await page.locator(`#ea-experience button[data-emotion="${f}"]`).click();const selection=+(await page.locator('#ea-experience').getAttribute('data-message'));const matching=d.contextes[c].messages.filter(i=>f<0||d.messages[i].emotion===d.emotions[f]);if(!matching.length){assert.equal(selection,-1);assert.match(await page.locator('.ea-experience-detail').textContent(),/Aucun message/);}else assert(matching.includes(selection));}
    for(const emotion of d.emotions){const n=d.contextes[c].messages.filter(i=>d.messages[i].emotion===emotion).length;assert((await page.locator('.ea-experience-effectifs').textContent()).includes(emotion+' : '+n));}
   }
   await page.locator('#ea-experience button[data-emotion="-1"]').click();
   for(let i=0;i<8;i++){await page.locator(`#ea-experience button[data-message="${i}"]`).click();assert((await page.locator('.ea-experience-detail').textContent()).includes(d.messages[i].texte));}
   await page.waitForTimeout(450);return await capture(page);
  });
  await test('Clics rapides, clavier et compatibilité avec le scroll',async()=>{
   await aller(page,.84);
   for(const c of [1,0,2,0,2])await page.locator(`#ea-experience button[data-contexte="${c}"]`).click();
   for(const i of [5,0,6,2,7])await page.locator(`#ea-experience button[data-message="${i}"]`).click();
   await page.waitForTimeout(500);assert.equal(await page.locator('#ea-experience').getAttribute('data-message'),'7');
   await page.locator('#ea-experience button[data-emotion="3"]').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#ea-experience button[data-emotion="3"]').getAttribute('aria-pressed'),'true');
   assert(Math.abs(+(await page.locator('#ea-experience').getAttribute('data-progression'))-.84)<.01);
   await aller(page,.45);await capture(page);const difference=await page.evaluate(()=>{let somme=0,max=0;for(let i=0;i<experienceQA.pixels.length;i++){let d=Math.abs(experienceQA.pixels[i]-experienceQA.reference[i]);somme+=d;max=Math.max(max,d);}return{moyenne:somme/experienceQA.pixels.length,max};});assert(difference.moyenne<.01,JSON.stringify(difference));return difference;
  });
  await test('Arrêts, remontées et changements de direction, ressources stables',async()=>{
   const avant=await capture(page);await page.waitForTimeout(350);assert.equal((await capture(page)).hash,avant.hash);
   for(const p of [.8,.2,.95,.3,.7,.1,.9])await page.evaluate(p=>{const a=ScrollTrigger.getById('ea-experience-relais'),b=ScrollTrigger.getById('ea-experience');scrollTo(0,a.start+p*(b.end-a.start));},p);
   await aller(page,.45);assert.equal((await capture(page)).buffers,buffers);
   await aller(page,1,'ea-learning');assert.equal((await capture(page)).errors.length,0);await aller(page,1);
  });
  await test('Responsive, progression conservée, thèmes et interface tactile',async()=>{
   await aller(page,.62);await page.setViewportSize({width:375,height:812});await page.waitForTimeout(1100);assert(Math.abs(+(await page.locator('#ea-experience').getAttribute('data-progression'))-.62)<.02);
   for(const viewport of [{width:375,height:812},{width:768,height:1024},{width:844,height:390}]){await page.setViewportSize(viewport);await page.waitForTimeout(800);for(const p of [.25,.45,.62,.84,1]){await aller(page,p);await page.screenshot({path:`${out}/${viewport.width}-${p}.png`});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}await aller(page,.84);await page.locator('#ea-experience button[data-contexte="2"]').click();await page.locator('#ea-experience button[data-message="0"]').click();}
   await page.evaluate(()=>document.body.setAttribute('data-theme','light'));await page.waitForTimeout(100);await page.screenshot({path:`${out}/clair.png`});assert.equal((await capture(page)).errors.length,0);
  });
  await test('Retour aux scènes 2 à 5 et console',async()=>{for(const id of ['ea-comprendre','ea-inside','ea-words','ea-learning']){await page.evaluate(id=>{const t=ScrollTrigger.getById(id);scrollTo(0,t.start+.5*(t.end-t.start));},id);await page.waitForTimeout(750);}assert.equal(report.errors.length,0,report.errors.join('\n'));});await ctx.close();
  for(const options of [{reducedMotion:'reduce'},{sansWebGL:true}])await test('Repli interactif '+JSON.stringify(options),async()=>{const {ctx,page}=await ouvrir(b,options);await page.waitForTimeout(1000);assert(await page.locator('.ea-experience-phase').first().isVisible());await page.locator('#ea-experience button[data-contexte="0"]').click();assert.equal(await page.locator('#ea-experience button[data-message]:visible').count(),3);await page.locator('#ea-experience button[data-message="1"]').click();assert.match(await page.locator('.ea-experience-detail').textContent(),/disappointed/);await ctx.close();});
  await test('Glissement tactile natif émulé et sélection',async()=>{const {ctx,page}=await ouvrir(b,{viewport:{width:390,height:844},isMobile:true,hasTouch:true});await aller(page,.4);const cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:190,y:630}]});for(const y of [550,450,340,220])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:190,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(900);assert(+(await page.locator('#ea-experience').getAttribute('data-progression'))>.4);await aller(page,.84);await page.locator('#ea-experience button[data-contexte="0"]').tap();await page.locator('#ea-experience button[data-message="1"]').tap();assert.match(await page.locator('.ea-experience-detail').textContent(),/disappointed/);await ctx.close();});
 }finally{await b.close();fs.writeFileSync(`${out}/rapport.json`,JSON.stringify(report,null,2));}
 if(report.tests.some(t=>!t.ok)||report.errors.length)process.exitCode=1;
})();