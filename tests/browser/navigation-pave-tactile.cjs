// Serveur PHP requis. Variables facultatives : PLAYWRIGHT_MODULE, BROWSER_EXECUTABLE, THREE_RUNTIME_DIR.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
    const browser = await playwright.chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
    const report={}, errors=[];
    try {
        const page=await browser.newPage({viewport:{width:1000,height:800}});
        page.on('pageerror', e=>errors.push(e.message));
        if(process.env.THREE_RUNTIME_DIR) await page.route('https://cdn.jsdelivr.net/npm/three@0.186.0/**',async r=>r.fulfill({body:await fs.readFile(path.join(process.env.THREE_RUNTIME_DIR,r.request().url().split('three@0.186.0/')[1])),contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}}));
        await page.route('**/pave-qa',r=>r.fulfill({contentType:'text/html',body:`
            <canvas style="width:800px;height:600px"></canvas><button>Interface</button>
            <script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js"}}</script>
            <script type="module">
            import * as THREE from 'three';
            import {creerNavigationPaveTactile} from '/assets/js/projets/navigation-pave-tactile.js';
            const canvas=document.querySelector('canvas');
            window.camera=new THREE.PerspectiveCamera(60,800/600,.1,200);camera.position.set(0,0,12);
            window.look=new THREE.Vector3();camera.lookAt(look);
            window.authorized=true;window.blocked=false;window.obstacles=[];window.spaceCount=0;window.motion=[];
            window.nav=creerNavigationPaveTactile(canvas,camera,look,{autorise:()=>authorized&&!blocked,bloque:()=>blocked,obstacles:()=>obstacles,surMouvement:e=>motion.push(e)});
            addEventListener('keydown',e=>{if(e.code==='Space')spaceCount++;});
            window.wheel=(x,y,ctrl=false,target=canvas)=>{const e=new WheelEvent('wheel',{deltaX:x,deltaY:y,ctrlKey:ctrl,bubbles:true,cancelable:true});target.dispatchEvent(e);return e.defaultPrevented;};
            window.pose=()=>({position:camera.position.toArray(),look:look.toArray(),q:camera.quaternion.toArray(),fov:camera.fov,free:nav.vueLibre});
            window.reset=()=>{nav.liberer();camera.position.set(0,0,12);look.set(0,0,0);camera.lookAt(look);obstacles=[];};
            window.collision=()=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshBasicMaterial());p.position.z=6;p.updateMatrixWorld();obstacles=[p];};
            let last=performance.now();function frame(t){nav.retirer();nav.actualiser((t-last)/1000);last=t;requestAnimationFrame(frame);}requestAnimationFrame(frame);
            </script>`}));
        await page.goto((process.env.BASE_URL||'http://127.0.0.1:8765')+'/pave-qa');await page.waitForFunction(()=>window.nav);
        await page.evaluate(()=>wheel(120,0));await page.waitForTimeout(650);report.yaw=await page.evaluate(()=>pose());
        assert.deepEqual(report.yaw.position,[0,0,12]);assert(report.yaw.look[0]>1);assert.equal(report.yaw.fov,60);
        await page.evaluate(()=>{reset();for(let i=0;i<3;i++)wheel(800/3/1.1,0);});await page.waitForTimeout(700);report.halfTurn=await page.evaluate(()=>pose());
        assert(report.halfTurn.look[2]>12);assert.deepEqual(report.halfTurn.position,[0,0,12]);
        await page.evaluate(()=>{for(let i=0;i<9;i++)wheel(800/3/1.1,0);});await page.waitForTimeout(800);report.twoTurns=await page.evaluate(()=>pose());
        assert(report.twoTurns.look[2]<1);assert(Math.abs(report.twoTurns.look[0])<.001);assert.deepEqual(report.twoTurns.position,[0,0,12]);
        await page.evaluate(()=>{reset();for(let i=0;i<2;i++)wheel(800/4/1.1,0);});await page.waitForTimeout(700);
        await page.evaluate(()=>wheel(0,-80));await page.waitForTimeout(700);report.forwardAfterYaw=await page.evaluate(()=>pose());
        assert(report.forwardAfterYaw.position[0]>1);assert(Math.abs(report.forwardAfterYaw.position[2]-12)<.001);
        await page.evaluate(()=>wheel(0,80));await page.waitForTimeout(700);report.backward=await page.evaluate(()=>pose());assert(Math.abs(report.backward.position[0])<.001);
        await page.evaluate(()=>wheel(0,-80,true));await page.waitForTimeout(700);report.pinch=await page.evaluate(()=>pose());assert(report.pinch.position[0]>2);assert.equal(report.pinch.fov,60);
        // Une rotation annule l'inertie linéaire : aucun déplacement latéral ni orbite.
        const stopped=await page.evaluate(()=>{wheel(0,-200);wheel(100,0);return pose();});await page.waitForTimeout(700);
        report.rotationAfterMove=await page.evaluate(()=>pose());assert.deepEqual(report.rotationAfterMove.position,stopped.position);
        await page.evaluate(()=>{nav.liberer();blocked=true;});const focusPose=await page.evaluate(()=>pose());
        report.focusBlocked=await page.evaluate(()=>[wheel(200,0),wheel(0,-200),wheel(0,100,true)]);
        await page.waitForTimeout(500);assert.deepEqual(await page.evaluate(()=>pose()),focusPose);assert.deepEqual(report.focusBlocked,[true,true,true]);
        await page.evaluate(()=>{blocked=false;nav.figer();});await page.waitForTimeout(500);assert.deepEqual((await page.evaluate(()=>pose())).position,focusPose.position);
        await page.evaluate(()=>wheel(-100,0));await page.waitForTimeout(600);report.afterFocus=await page.evaluate(()=>pose());assert.notDeepEqual(report.afterFocus.q,focusPose.q);
        await page.evaluate(()=>{reset();collision();for(let i=0;i<20;i++)wheel(0,-240);});await page.waitForTimeout(750);report.collision=await page.evaluate(()=>pose());assert(report.collision.position[2]>=6.6499);
        await page.evaluate(()=>{for(let i=0;i<20;i++)wheel(0,-240);});await page.waitForTimeout(650);assert((await page.evaluate(()=>pose())).position[2]>=6.6499);
        report.interfaceHandled=await page.evaluate(()=>wheel(0,-100,true,document.querySelector('button')));assert.equal(report.interfaceHandled,false);
        await page.keyboard.press('Space');assert.equal(await page.evaluate(()=>spaceCount),1);
        report.motionSound=await page.evaluate(()=>({events:motion.length,max:Math.max(...motion)}));assert(report.motionSound.events>0);assert(report.motionSound.max<=1);
        assert.deepEqual(errors,[]);console.log(JSON.stringify(report,null,2));
    } finally {
        await fs.mkdir('artifacts/emotion-ai',{recursive:true});await fs.writeFile('artifacts/emotion-ai/navigation-pave-tests.json',JSON.stringify({...report,errors},null,2));await browser.close();
    }
})().catch(e=>{console.error(e);process.exitCode=1;});