const fs=require('fs');const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});try{
 const p=await b.newPage({viewport:{width:1440,height:900}});await p.route('https://**/*',r=>r.abort());
 await p.goto((process.env.BASE_URL||'http://127.0.0.1:8879')+'/emotion-ai.php?id=projet_6acb63d1d1a7e');
 await p.waitForFunction(()=>window.ScrollTrigger?.getById('ea-conclusion'));
 const resultats=[];
 for(const id of ['ea-words','ea-experience','ea-conclusion']){
  await p.evaluate(id=>{const a=ScrollTrigger.getById(id+'-relais'),b=ScrollTrigger.getById(id);scrollTo(0,a.start+.64*(b.end-a.start));},id);await p.waitForTimeout(1100);
  const etat=()=>p.evaluate(id=>({id,y:scrollY,p:document.getElementById(id).dataset.progression,histoire:history.state,hauteur:document.documentElement.scrollHeight,triggers:window.ScrollTrigger?.getAll().length}),id);
  const avant=await etat();await p.reload();await p.waitForFunction(()=>window.ScrollTrigger?.getById('ea-conclusion'));await p.waitForTimeout(1800);const apres=await etat();
  resultats.push({avant,apres});
 }
 fs.writeFileSync('artifacts/audit-global/recharge.json',JSON.stringify(resultats,null,2));console.log(JSON.stringify(resultats,null,2));
 if(resultats.some(r=>Math.abs(+r.apres.p-.64)>.02))process.exitCode=1;
}finally{await b.close();}})();
