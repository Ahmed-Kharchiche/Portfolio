const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const base=process.env.BASE_URL||'http://127.0.0.1:8879';
const out='artifacts/audit-global/complements';fs.mkdirSync(out,{recursive:true});
const report={tests:[],limites:[]};
async function test(nom,fn){try{report.tests.push({nom,ok:true,details:await fn()});console.log('OK '+nom);}catch(e){report.tests.push({nom,ok:false,erreur:e.stack});console.log('ECHEC '+nom+' '+e.message);}}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.route('https://**/*',r=>r.abort());
  const erreurs=[];page.on('pageerror',e=>erreurs.push(e.message));
  await page.goto(base+'/emotion-ai.php?id=projet_6acb63d1d1a7e');
  await page.waitForFunction(()=>window.ScrollTrigger?.getById('ea-conclusion'));
  await test('Mini TF-IDF : répétitions, IDF et norme L2',async()=>{
   const poids=await page.evaluate(async()=>{
    const {calculerPoidsMots}=await import('/assets/js/projets/langage-cibles.js');
    return [...calculerPoidsMots([{phrase:'the rare rare'},{phrase:'the common'}])];
   });
   const rare=2*(Math.log(3/2)+1),norme=Math.hypot(1,rare);
   assert(Math.abs(poids[0]-1/norme)<1e-6);assert(Math.abs(poids[1]-rare/norme)<1e-6);
   assert.equal(poids[1],poids[2]);assert(poids[17]>poids[16]);return poids;
  });
  await test('Rechargement avec position restaurée',async()=>{
   const resultats=[];
   for(const id of ['ea-words','ea-experience','ea-conclusion']){
    await page.evaluate(id=>{const a=ScrollTrigger.getById(id+'-relais'),b=ScrollTrigger.getById(id);scrollTo(0,a.start+.64*(b.end-a.start));},id);
    await page.waitForTimeout(1000);await page.reload();await page.waitForFunction(()=>window.ScrollTrigger?.getById('ea-conclusion'));
    await page.waitForFunction(id=>Math.abs(+document.getElementById(id).dataset.progression-.64)<.02,id,{timeout:10000});
    resultats.push({id,p:await page.locator('#'+id).getAttribute('data-progression')});
   }return resultats;
  });
  await test('Thèmes clair et sombre sur les sept scènes',async()=>{
   for(const theme of ['light','dark'])for(const id of ['ea-signal','ea-comprendre','ea-inside','ea-words','ea-learning','ea-experience','ea-conclusion']){
    await page.evaluate(({id,theme})=>{const t=ScrollTrigger.getById(id);document.body.setAttribute('data-theme',theme);scrollTo(0,t.start+.65*(t.end-t.start));},{id,theme});
    await page.waitForTimeout(700);await page.screenshot({path:`${out}/${theme}-${id}.png`});
   }assert.deepEqual(erreurs,[]);
  });
  await test('Perte réelle du contexte : repli lisible et interactif',async()=>{
   await page.evaluate(()=>document.querySelector('.ea-stage canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
   await page.waitForFunction(()=>!document.querySelector('.exp').classList.contains('exp-anime'));
   assert.equal(await page.locator('.ea-stage canvas').count(),0);
   assert.equal(await page.evaluate(()=>ScrollTrigger.getAll().length),0);
   await page.locator('#ea-words [data-phrase="5"]').click();assert.equal(await page.locator('.ea-words-resultat').textContent(),'NEUTRAL');
   await page.getByRole('link',{name:'EXPLORE THE PROJECT'}).click();assert(await page.locator('#ea-apercu').isVisible());
   assert.deepEqual(erreurs,[]);
  });
  await test('Présentation standard accessible et description actuelle',async()=>{
   const response=await page.goto(base+'/standard.php?id=projet_6acb63d1d1a7e');assert.equal(response.status(),200);
   const texte=await page.locator('body').innerText();assert(texte.includes('TF-IDF')&&texte.includes('LinearSVC'));assert(!texte.includes('MultinomialNB'));
  });
  await page.close();
  // Cette page utilise réellement Three.js depuis son CDN, contrairement aux sept scènes autonomes.
  const intro=await browser.newPage({viewport:{width:1280,height:800}});
  const erreursIntro=[];intro.on('pageerror',e=>erreursIntro.push(e.message));
  intro.on('requestfailed',r=>{if(r.url().includes('three@'))erreursIntro.push(r.url()+': '+r.failure()?.errorText);});
  intro.on('response',r=>{if(r.status()>=400)erreursIntro.push('HTTP '+r.status()+' '+r.url());});
  await intro.addInitScript(()=>{
   window.audioAudit={contexts:0,sources:[],geste:0};
   const AC=window.AudioContext;window.AudioContext=class extends AC{constructor(...a){super(...a);audioAudit.contexts++;}};
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(when=0,...args){audioAudit.sources.push({loop:this.loop,duree:this.buffer?.duration,delai:performance.now()-audioAudit.geste+(Math.max(0,when-this.context.currentTime)*1000)});return start.call(this,when,...args);};
  });
  try{
   await intro.goto(base+'/detail-projet.php?id=projet_6acb63d1d1a7e',{waitUntil:'domcontentloaded'});
   await intro.waitForFunction(()=>{const c=document.querySelector('#scene-3d');return c?.width>500;},null,{timeout:15000});
   await test('Introduction réelle : souris silencieuse, clic puis son différé',async()=>{
    await intro.mouse.move(550,350,{steps:30});await intro.waitForTimeout(1500);
    assert.equal(await intro.evaluate(()=>audioAudit.contexts),0);
    await intro.evaluate(()=>audioAudit.geste=performance.now());await intro.mouse.click(600,400);await intro.waitForTimeout(4000);
    const audio=await intro.evaluate(()=>audioAudit);assert(audio.contexts>0);assert(audio.sources.some(s=>!s.loop&&s.delai>=2400&&s.delai<4000));assert.deepEqual(erreursIntro,[]);return audio;
   });
  }catch(e){report.limites.push('Introduction Three.js non validée : '+e.message+' ; '+erreursIntro.join('; '));}
  await intro.close();
 }finally{await browser.close();fs.writeFileSync(out+'/rapport.json',JSON.stringify(report,null,2));}
 if(report.tests.some(t=>!t.ok))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
