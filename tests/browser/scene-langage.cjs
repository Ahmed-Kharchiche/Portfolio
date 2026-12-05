const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:8765';
const dossier=path.resolve('artifacts/words-tests');
const report={tests:[],erreurs:[],limites:['Tactile Chromium émulé ; téléphone physique, Safari et Firefox non testés.','Polices distantes bloquées, polices système de repli.']};

async function session(browser,options={}){
 const {sansWebGL,...opts}=options;
 const context=await browser.newContext({viewport:{width:1440,height:900},...opts}),page=await context.newPage();
 await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(()=>{
  window.wordsQA={capture:false,hash:null,etat:null,record:false,poses:[],tampons:0,erreurs:[]};
  const P=WebGL2RenderingContext.prototype,draw=P.drawArrays,create=P.createBuffer,del=P.deleteBuffer,cache=new WeakMap();
  P.createBuffer=function(...args){wordsQA.tampons++;return create.apply(this,args);};
  P.deleteBuffer=function(...args){wordsQA.tampons--;return del.apply(this,args);};
  P.drawArrays=function(...args){
   const out=draw.apply(this,args);
   if((!wordsQA.capture&&!wordsQA.record)||args[0]!==this.POINTS||this.isEnabled(this.RASTERIZER_DISCARD))return out;
   const pr=this.getParameter(this.CURRENT_PROGRAM);
   if(!cache.has(pr))cache.set(pr,{p:this.getUniformLocation(pr,'uWords'),r:this.getUniformLocation(pr,'uReplay'),e:this.getUniformLocation(pr,'uExample')});
   const u=cache.get(pr);if(!u.p)return out;
   const pixels=new Uint8Array(this.drawingBufferWidth*this.drawingBufferHeight*4);
   this.readPixels(0,0,this.drawingBufferWidth,this.drawingBufferHeight,this.RGBA,this.UNSIGNED_BYTE,pixels);
   let hash=2166136261;for(let i=0;i<pixels.length;i+=4)hash=Math.imul(hash^pixels[i]^(pixels[i+1]<<8)^(pixels[i+2]<<16),16777619);
   wordsQA.lastPixels=pixels;wordsQA.hash=hash>>>0;wordsQA.etat={p:this.getUniform(pr,u.p),replay:this.getUniform(pr,u.r),exemple:this.getUniform(pr,u.e)};
   if(wordsQA.record){
    if(!wordsQA.poses.length)wordsQA.referencePixels=pixels;
    let changes=0,max=0,sum=0;
    for(let i=0;i<pixels.length;i++){const d=Math.abs(pixels[i]-wordsQA.referencePixels[i]);if(d)changes++;max=Math.max(max,d);sum+=d;}
    wordsQA.poses.push({hash:wordsQA.hash,...wordsQA.etat,difference:{changes,max,moyenne:sum/pixels.length}});
   }
   wordsQA.capture=false;const erreur=this.getError();if(erreur)wordsQA.erreurs.push(erreur);return out;
  };
 });
 if(sansWebGL)await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:original.call(this,t,...a);};});
 page.on('pageerror',e=>report.erreurs.push(e.message));
 page.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!m.text().startsWith('Failed to load resource'))report.erreurs.push(m.text());});
 await page.goto(base+'/emotion-ai.php?id=projet_6acb63d1d1a7e',{waitUntil:'domcontentloaded'});
 if(opts.reducedMotion!=='reduce')await page.waitForFunction(()=>window.ScrollTrigger?.getById('ea-comprendre'));
 return{context,page};
}
async function capture(page){
 await page.evaluate(()=>{wordsQA.capture=true;document.body.setAttribute('data-theme',document.body.getAttribute('data-theme')||'dark');});
 await page.waitForFunction(()=>!wordsQA.capture);return page.evaluate(()=>({hash:wordsQA.hash,etat:wordsQA.etat,tampons:wordsQA.tampons}));
}
async function aller(page,p,attente=850){
 await page.evaluate(p=>{const a=ScrollTrigger.getById('ea-words-relais'),b=ScrollTrigger.getById('ea-words');scrollTo(0,a.start+p*(b.end-a.start));},p);
 await page.waitForTimeout(attente);if(attente>100)await page.waitForFunction(p=>Math.abs(+document.querySelector('#ea-words').dataset.progression-p)<.0005,p,{timeout:10000});return attente>100?capture(page):null;
}
async function test(nom,action){try{const details=await action();report.tests.push({nom,resultat:'réussi',details});console.log('OK '+nom);}catch(e){report.tests.push({nom,resultat:'échec',erreur:e.stack});console.error('ECHEC '+nom+': '+e.message);}}
async function verifierRasterReference(page){
 const difference=await page.evaluate(()=>{
  const a=wordsQA.originalPixels,b=wordsQA.lastPixels;let max=0,sum=0,changes=0;
  for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);max=Math.max(max,d);sum+=d;if(d)changes++;}
  return{max,moyenne:sum/a.length,changes};
 });
 // Une poignée de sous-pixels peut changer avec les arrondis GPU ; pas de dérive géométrique admise.
 assert(difference.max<=32&&difference.moyenne<.001&&difference.changes<1000,JSON.stringify(difference));
 return difference;
}

(async()=>{
 await fs.mkdir(dossier,{recursive:true});
 const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
 try{
  const{context,page}=await session(b);await page.waitForFunction(()=>ScrollTrigger.getById('ea-words'));await page.evaluate(()=>ScrollTrigger.refresh());
  let reference,buffers;
  await test('Six phases et typographie réelle de particules',async()=>{
   for(const p of [.002,.075,.145,.23,.34,.42,.53,.65,.79,.87,1]){
    const etat=await aller(page,p);assert(Math.abs(etat.etat.p-p)<.001);
    if(p===.42){reference=etat;await page.evaluate(()=>{wordsQA.originalPixels=wordsQA.lastPixels;});}
    await page.screenshot({path:path.join(dossier,`phase-${p}.png`)});
   }
   buffers=await page.evaluate(()=>wordsQA.tampons);assert.equal(await page.locator('.ea-stage canvas').count(),1);return{buffers};
  });
  await test('Interruption sans saut : capture de la pose GPU courante',async()=>{
   await aller(page,1);
   const poses=await page.evaluate(()=>{wordsQA.poses=[];wordsQA.record=true;document.querySelector('#ea-words [data-phrase="3"]').click();wordsQA.record=false;return wordsQA.poses;});
   await fs.writeFile(path.join(dossier,'interruption-debug.json'),JSON.stringify(poses,null,2));
   const reprise=poses.find(p=>p.exemple===3&&p.replay===0);assert(reprise,'Première pose de la nouvelle sélection capturée');assert(reprise.difference.moyenne<.001&&reprise.difference.changes<100&&reprise.difference.max<=16);
   await page.waitForTimeout(550);
   const seconde=await page.evaluate(()=>{wordsQA.poses=[];wordsQA.record=true;document.querySelector('#ea-words [data-phrase="2"]').click();wordsQA.record=false;return wordsQA.poses;});
   const reprise2=seconde.find(p=>p.exemple===2&&p.replay===0);assert(reprise2);assert(reprise2.difference.moyenne<.001&&reprise2.difference.changes<100&&reprise2.difference.max<=16);return{premiere:poses,seconde};
  });
  await test('Six phrases, résultats associés et clics rapides',async()=>{
   const exemples=await page.locator('#ea-words-exemples').textContent().then(JSON.parse);
   for(let i=0;i<6;i++){
    await page.locator(`[data-phrase="${i}"]`).click();await page.waitForTimeout(2500);
    const etat=await capture(page);assert.equal(etat.etat.exemple,i);
    assert.equal(await page.locator('.ea-words-phrase').textContent(),exemples[i].phrase);
    assert.equal(await page.locator('.ea-words-resultat').textContent(),exemples[i].emotion);
   }
   for(const i of [4,1,5,2,3])await page.locator(`[data-phrase="${i}"]`).click();
   await page.waitForTimeout(2500);assert.equal((await capture(page)).etat.exemple,3);
   await page.locator('[data-phrase="3"]').focus();await page.keyboard.press('ArrowRight');await page.waitForTimeout(2500);
   assert.equal((await capture(page)).etat.exemple,4);
  });
  await test('Reconstruction inverse, arrêts et allers-retours rapides',async()=>{
   const inverse=await aller(page,.42);await verifierRasterReference(page);
   await page.waitForTimeout(500);await capture(page);await verifierRasterReference(page);
   for(let i=0;i<3;i++){for(const p of [1,.14,.73,.26,.91,.42])await aller(page,p,35);await page.waitForTimeout(900);await aller(page,.42);await verifierRasterReference(page);}
   assert.equal(await page.evaluate(()=>wordsQA.tampons),buffers);
   await aller(page,1);assert.equal((await capture(page)).etat.exemple,4);
  });
  await test('Raccord depuis chacune des six sélections de scène 3',async()=>{
   for(let i=0;i<6;i++){
    await page.evaluate(()=>{const t=ScrollTrigger.getById('ea-inside');scrollTo(0,t.end);});await page.waitForTimeout(850);
    await page.locator(`#ea-inside [data-emotion="${i}"]`).click();await page.waitForTimeout(750);
    await aller(page,.025);assert((await capture(page)).etat.p>.02);
   }
  });
  await test('Responsive, progression conservée, thèmes',async()=>{
   for(const viewport of [{width:768,height:1024},{width:390,height:844},{width:375,height:667},{width:844,height:390},{width:1440,height:900}]){
    await aller(page,.65);await page.setViewportSize(viewport);await page.waitForTimeout(950);
    assert(Math.abs(+(await page.locator('#ea-words').getAttribute('data-progression'))-.65)<.01);
    await aller(page,1);assert.equal(await page.locator('.ea-stage canvas').count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:path.join(dossier,`responsive-${viewport.width}.png`)});
   }
   await page.evaluate(()=>document.body.setAttribute('data-theme','light'));await page.waitForTimeout(60);await page.screenshot({path:path.join(dossier,'theme-clair.png')});
   await page.evaluate(()=>document.body.setAttribute('data-theme','dark'));return{tampons:await page.evaluate(()=>wordsQA.tampons)};
  });
  await test('Cadence pendant la narration',async()=>page.evaluate(async()=>{
   const a=ScrollTrigger.getById('ea-words-relais').start,b=ScrollTrigger.getById('ea-words').end,t=[];let precedent=performance.now();
   for(let i=0;i<120;i++){await new Promise(requestAnimationFrame);let n=performance.now();t.push(n-precedent);precedent=n;scrollTo(0,a+(b-a)*i/119);}
   t.sort((a,b)=>a-b);return{medianeMs:t[60],p95Ms:t[114],cadenceMoyenne:1000/(t.reduce((a,b)=>a+b,0)/t.length)};
  }));
  await test('Console, WebGL et absence de contexte dupliqué',async()=>{assert.deepEqual(await page.evaluate(()=>wordsQA.erreurs),[]);assert.deepEqual(report.erreurs,[]);assert.equal(await page.locator('.ea-stage canvas').count(),1);});
  await context.close();
  for(const mode of ['reduce','webgl'])await test(mode==='reduce'?'Mode réduit interactif':'Repli sans WebGL interactif',async()=>{
   const{context,page}=await session(b,mode==='reduce'?{reducedMotion:'reduce'}:{sansWebGL:true});
   await page.locator('[data-phrase="5"]').click();assert.equal(await page.locator('.ea-words-resultat').textContent(),'NEUTRAL');assert.equal(await page.locator('.ea-stage canvas').count(),0);await context.close();
  });
  await test('Scroll tactile natif émulé',async()=>{
   const{context,page}=await session(b,{viewport:{width:390,height:844},isMobile:true,hasTouch:true});await page.waitForFunction(()=>ScrollTrigger.getById('ea-words'));
   await aller(page,.4);const avant=await page.evaluate(()=>scrollY),cdp=await context.newCDPSession(page);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:640}]});
   for(const y of[580,510,440,360]){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:180,y}]});await page.waitForTimeout(25);}
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(900);assert(await page.evaluate(()=>scrollY)>avant);await context.close();
  });
 }finally{await b.close();await fs.writeFile(path.join(dossier,'rapport.json'),JSON.stringify(report,null,2));if(report.tests.some(t=>t.resultat==='échec'))process.exitCode=1;}
})().catch(e=>{console.error(e);process.exitCode=1;});
