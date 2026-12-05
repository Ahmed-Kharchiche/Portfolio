const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const base=process.env.BASE_URL||'http://127.0.0.1:8879',out=process.env.AUDIT_DIR||'artifacts/audit-global/avant';fs.mkdirSync(out,{recursive:true});
const ids=['ea-signal','ea-comprendre','ea-inside','ea-words','ea-learning','ea-experience','ea-conclusion'];
const report={tests:[],errors:[],resources:[],metrics:{},limits:['Edge Chromium avec GPU natif, polices distantes bloquées.','Mobile émulé, pas de téléphone physique ni Safari.']};
async function test(name,fn){try{const details=await fn();report.tests.push({name,ok:true,details});console.log('OK '+name);}catch(e){report.tests.push({name,ok:false,error:e.stack});console.log('ECHEC '+name+' '+e.message);}}
async function ouvrir(browser,opts={}){
 const {sansWebGL,...options}=opts,ctx=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await ctx.newPage();
 await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(()=>{
  window.audit={buffers:0,textures:0,programs:0,vaos:0,renders:0,draws:0,errors:[],capture:false,pixels:null,hash:null,lastDraws:0};
  const p=WebGL2RenderingContext.prototype;
  for(const [suffix,key] of [['Buffer','buffers'],['Texture','textures'],['Program','programs'],['VertexArray','vaos']]){const a=p['create'+suffix],b=p['delete'+suffix];p['create'+suffix]=function(...args){const o=a.apply(this,args);if(o)audit[key]++;return o;};p['delete'+suffix]=function(o){if(o)audit[key]--;return b.call(this,o);};}
  for(const method of ['drawArrays','drawArraysInstanced','drawElements']){const f=p[method];p[method]=function(...args){if(!this.isEnabled(this.RASTERIZER_DISCARD))audit.draws++;return f.apply(this,args);};}
  const clear=p.clear;let attente=false;
  p.clear=function(...args){const r=clear.apply(this,args);if(!(args[0]&this.COLOR_BUFFER_BIT))return r;audit.renders++;if(!attente){attente=true;queueMicrotask(()=>{attente=false;const e=this.getError();if(e && !(e===this.CONTEXT_LOST_WEBGL && this.isContextLost()))audit.errors.push(e);if(audit.capture){const a=new Uint8Array(this.drawingBufferWidth*this.drawingBufferHeight*4);this.readPixels(0,0,this.drawingBufferWidth,this.drawingBufferHeight,this.RGBA,this.UNSIGNED_BYTE,a);let h=2166136261;for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619);audit.hash=h>>>0;audit.pixels=a;audit.capture=false;}});}return r;};
 });
 if(sansWebGL)await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:get.call(this,t,...a);};});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(['error','warning'].includes(m.type())&&!m.text().startsWith('Failed to load resource'))report.errors.push(m.text());});
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)report.resources.push({status:r.status(),url:r.url()});});
 await page.goto(base+'/emotion-ai.php?id=projet_6acb63d1d1a7e',{waitUntil:'domcontentloaded'});
 if(!sansWebGL&&options.reducedMotion!=='reduce')await page.waitForFunction(()=>window.ScrollTrigger?.getById('ea-conclusion'));
 return{ctx,page};
}
async function aller(page,id,p){await page.evaluate(({id,p})=>{const main=ScrollTrigger.getById(id),r=ScrollTrigger.getById(id+'-relais');scrollTo(0,(r?r.start:main.start)+p*(main.end-(r?r.start:main.start)));},{id,p});await page.waitForTimeout(150);await page.waitForFunction(id=>{const t=ScrollTrigger.getById(id),r=ScrollTrigger.getById(id+'-relais');return !t.getTween()?.isActive()&&!r?.getTween()?.isActive();},id,{timeout:8000});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));}
async function capture(page){await page.evaluate(()=>{audit.capture=true;document.body.setAttribute('data-theme',document.body.getAttribute('data-theme')||'dark');});await page.waitForFunction(()=>!audit.capture);return page.evaluate(()=>({hash:audit.hash,buffers:audit.buffers,textures:audit.textures,programs:audit.programs,vaos:audit.vaos,renders:audit.renders,draws:audit.draws,errors:audit.errors}));}
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
 try{
  const {ctx,page}=await ouvrir(b);const refs={};
  await test('Sept scènes, progression et état initial',async()=>{const structure=await page.evaluate(ids=>ids.map(id=>({id,sections:document.querySelectorAll('#'+id).length,trigger:!!ScrollTrigger.getById(id)})),ids);assert(structure.every(s=>s.sections===1&&s.trigger));return{structure,resources:await capture(page),triggers:await page.evaluate(()=>ScrollTrigger.getAll().length)};});
  await test('Parcours complet et reconstruction inverse des sept scènes',async()=>{
   for(const id of ids){await aller(page,id,.6);refs[id]=await capture(page);await page.evaluate(id=>{window.auditRefs??={};auditRefs[id]=audit.pixels;},id);await page.screenshot({path:`${out}/${id}.png`});}
   const differences=[];
   for(const id of [...ids].reverse()){await aller(page,id,.6);await capture(page);const diff=await page.evaluate(id=>{const a=auditRefs[id],b=audit.pixels;let max=0,sum=0;for(let i=0;i<a.length;i++){let d=Math.abs(a[i]-b[i]);sum+=d;max=Math.max(max,d);}return{max,moyenne:sum/a.length};},id);differences.push({id,...diff});}
   fs.writeFileSync(`${out}/inverse.json`,JSON.stringify(differences,null,2));assert(differences.every(d=>d.moyenne<.03),JSON.stringify(differences));return differences;
  });
  await test('Six raccordements, dans les deux sens',async()=>{
   const resultats=[];
   for(let i=0;i<6;i++){const suivant=ids[i+1],relais=i===0?'ea-relais':suivant+'-relais';const bounds=await page.evaluate(relais=>{const t=ScrollTrigger.getById(relais);return{start:t.start,end:t.end};},relais);
    for(const fraction of [.001,.5,.999]){await page.evaluate(y=>scrollTo(0,y),bounds.start+(bounds.end-bounds.start)*fraction);await page.waitForTimeout(700);await capture(page);assert.equal((await capture(page)).errors.length,0);if(fraction===.5)await page.screenshot({path:`${out}/raccord-${i+1}-${i+2}.png`});}
    resultats.push({de:ids[i],vers:suivant,...bounds});
   }return resultats;
  });
  await test('Mesure du rendu pendant un scroll continu',async()=>{
   await aller(page,'ea-words',.2);report.metrics=await page.evaluate(()=>new Promise(resolve=>{const a=ScrollTrigger.getById('ea-words-relais'),b=ScrollTrigger.getById('ea-conclusion');const compte={renders:audit.renders,draws:audit.draws};let debut,precedent;const dt=[];function frame(t){if(debut==null)debut=t;if(precedent!=null)dt.push(t-precedent);precedent=t;const p=Math.min(1,(t-debut)/2500);scrollTo(0,a.start+p*(b.end-a.start));if(p<1)requestAnimationFrame(frame);else{dt.sort((a,b)=>a-b);resolve({images:dt.length,renders:audit.renders-compte.renders,draws:audit.draws-compte.draws,medianeMs:dt[Math.floor(dt.length/2)],p95Ms:dt[Math.floor(dt.length*.95)],dureeMs:t-debut});}}requestAnimationFrame(frame);}));return report.metrics;
  });
  await test('Cycles mouvement réduit, restauration et ressources',async()=>{
   await aller(page,'ea-experience',.84);const initial=await capture(page),triggers=await page.evaluate(()=>ScrollTrigger.getAll().length);const cycles=[];
   for(let i=0;i<3;i++){await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);const eteint=await page.evaluate(()=>({canvases:document.querySelectorAll('.ea-stage canvas').length,triggers:ScrollTrigger.getAll().length,buffers:audit.buffers,textures:audit.textures,programs:audit.programs}));await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>ScrollTrigger.getById('ea-conclusion'));await aller(page,'ea-experience',.84);const actif=await capture(page);cycles.push({eteint,actif,triggers:await page.evaluate(()=>ScrollTrigger.getAll().length)});}
   fs.writeFileSync(`${out}/cycles.json`,JSON.stringify({initial,triggers,cycles},null,2));assert(cycles.every(c=>c.eteint.buffers===0&&c.eteint.textures===0&&c.eteint.programs===0&&c.triggers===triggers&&c.actif.buffers===initial.buffers),JSON.stringify(cycles));return cycles;
  });
  await test('Toutes les scènes sur petits écrans et tablette',async()=>{
   const mesures=[];for(const v of [{width:375,height:667},{width:844,height:390},{width:768,height:1024}]){await page.setViewportSize(v);await page.waitForTimeout(850);for(const id of ids){await aller(page,id,.7);await page.screenshot({path:`${out}/${v.width}-${v.height}-${id}.png`});mesures.push({id,...v,overflow:await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)});}}assert(mesures.every(m=>m.overflow<=1));return mesures;
  });
  await test('Aperçu modal : défilement et en-tête opaque',async()=>{await aller(page,'ea-conclusion',1);await page.locator('[data-apercu-projet]').click();await page.evaluate(()=>{document.querySelector('#ea-apercu').scrollTop=220;});await page.screenshot({path:`${out}/apercu-defile.png`});const pos=await page.evaluate(()=>({dialog:document.querySelector('#ea-apercu').getBoundingClientRect().top,entete:document.querySelector('.ea-apercu-entete').getBoundingClientRect().top}));assert(Math.abs(pos.dialog-pos.entete)<3);await page.keyboard.press('Escape');return pos;});
  report.live=await capture(page);await ctx.close();
  for(const options of [{reducedMotion:'reduce'},{sansWebGL:true}])await test('Contenu accessible '+JSON.stringify(options),async()=>{const {ctx,page}=await ouvrir(b,options);await page.waitForTimeout(500);for(const id of ids)assert(await page.locator('#'+id).isVisible());await page.getByRole('link',{name:/EXPLORE THE PROJECT/}).click();assert(await page.locator('#ea-apercu').isVisible());await ctx.close();});
 }finally{await b.close();fs.writeFileSync(`${out}/rapport.json`,JSON.stringify(report,null,2));}
 if(report.tests.some(t=>!t.ok)||report.errors.length)process.exitCode=1;
})();