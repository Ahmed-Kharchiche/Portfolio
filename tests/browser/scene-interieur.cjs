/* Intégration réelle : PHP + GSAP/ScrollTrigger du projet + WebGL natif. */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:8765';
const url = base + '/emotion-ai.php?id=projet_6acb63d1d1a7e';
const dossier = path.resolve('artifacts/inside-tests');
const report = { tests: [], erreurs: [], limites: ['Gestes testés par émulation tactile Chromium, pas sur un téléphone physique.', 'Polices distantes bloquées par le banc ; polices système de repli.'] };

async function instrumenter(page) {
    await page.addInitScript(() => {
        window.insideQA = { capture: false, image: null, etat: null, erreurs: [], tampons: 0 };
        const proto = WebGL2RenderingContext.prototype, cache = new WeakMap();
        const draw = proto.drawArrays, create = proto.createBuffer, del = proto.deleteBuffer;
        proto.createBuffer = function (...args) { window.insideQA.tampons++; return create.apply(this, args); };
        proto.deleteBuffer = function (...args) { window.insideQA.tampons--; return del.apply(this, args); };
        proto.drawArrays = function (...args) {
            const result = draw.apply(this, args);
            if (!window.insideQA.capture || args[0] !== this.POINTS) return result;
            const program = this.getParameter(this.CURRENT_PROGRAM);
            if (!cache.has(program)) cache.set(program, {
                p: this.getUniformLocation(program, 'uProgress'), k: this.getUniformLocation(program, 'uKind'),
                c: this.getUniformLocation(program, 'uCamera'), s: Array.from({length:6},(_,i)=>this.getUniformLocation(program, `uSelection[${i}]`)),
            });
            const u = cache.get(program);
            if (!u.p || this.getUniform(program, u.k) !== 2) return result;
            window.insideQA.etat = { p: this.getUniform(program, u.p), camera: [...this.getUniform(program, u.c)], selection: u.s.map(l=>this.getUniform(program,l)) };
            const bytes = new Uint8Array(this.drawingBufferWidth * this.drawingBufferHeight * 4);
            this.readPixels(0, 0, this.drawingBufferWidth, this.drawingBufferHeight, this.RGBA, this.UNSIGNED_BYTE, bytes);
            let h = 2166136261;
            for (let i = 0; i < bytes.length; i += 4) h = Math.imul(h ^ bytes[i] ^ (bytes[i + 1] << 8) ^ (bytes[i + 2] << 16), 16777619);
            window.insideQA.image = h >>> 0;
            const error = this.getError(); if (error) window.insideQA.erreurs.push(error);
            window.insideQA.capture = false;
            return result;
        };
    });
    page.on('pageerror', e => report.erreurs.push(e.message));
    page.on('console', m => {
        if ((m.type() === 'error' || m.type() === 'warning') && !m.text().startsWith('Failed to load resource')) report.erreurs.push(m.text());
    });
    await page.route('https://**/*', route => route.abort());
}

async function preparer(browser, options = {}) {
    const { sansWebGL, ...browserOptions } = options;
    const contexte = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...browserOptions });
    const page = await contexte.newPage(); await instrumenter(page);
    if (sansWebGL) await page.addInitScript(() => {
        const original=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:original.call(this,type,...args);};
    });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    if (options.reducedMotion !== 'reduce') await page.waitForFunction(() => window.ScrollTrigger?.getById('ea-comprendre'));
    return { contexte, page };
}
async function aller(page, p, attente = 850) {
    await page.evaluate(p => {
        const a = ScrollTrigger.getById('ea-inside-relais'), b = ScrollTrigger.getById('ea-inside');
        window.insideQA.capture = true;
        scrollTo(0, a.start + p * (b.end - a.start));
    }, p);
    await page.waitForTimeout(attente);
    if (attente > 100) {
        await page.evaluate(() => { insideQA.capture=true;document.body.setAttribute('data-theme',document.body.getAttribute('data-theme')||'dark'); });
        await page.waitForTimeout(30);
    }
    return page.evaluate(() => ({ p: +document.querySelector('#ea-inside').dataset.progression,
        image: insideQA.image, gpu: insideQA.etat, tampons: insideQA.tampons }));
}
async function test(nom, action) {
    const debut = Date.now();
    try { const resultat = await action(); report.tests.push({ nom, resultat: 'réussi', ms: Date.now() - debut, details: resultat }); console.log('OK ' + nom); }
    catch (e) { report.tests.push({ nom, resultat: 'échec', erreur: e.stack }); console.error('ECHEC ' + nom + ': ' + e.message); }
}

(async () => {
    await fs.mkdir(dossier, { recursive: true });
    const browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_EXECUTABLE });
    try {
        const { contexte, page } = await preparer(browser);
        await page.waitForFunction(() => ScrollTrigger.getById('ea-inside'));
        await page.evaluate(() => ScrollTrigger.refresh());
        let reference, buffers;
        await test('Descente lente et phases', async () => {
            for (const p of [.001, .06, .16, .25, .374, .48, .62, .76, .89, 1]) {
                const etat = await aller(page, p); assert(Math.abs(etat.p - p) < .001, JSON.stringify({p,etat}));
                if (p === .374) reference = etat;
                await page.screenshot({ path: path.join(dossier, `desktop-${p}.png`) });
            }
            assert.equal(await page.locator('.ea-stage canvas').count(), 1);
            buffers = await page.evaluate(() => insideQA.tampons);
            return { buffers };
        });
        await test('Arrêt intermédiaire stable et reconstruction réversible', async () => {
            const retour = await aller(page, .374);
            assert.equal(retour.image, reference.image);
            assert.deepEqual(retour.gpu.camera, reference.gpu.camera);
            await page.waitForTimeout(500);
            assert.equal(await page.evaluate(() => insideQA.image), retour.image);
        });
        await test('Scroll rapide, changements de direction et cycles prolongés', async () => {
            for (let cycle = 0; cycle < 3; cycle++) {
                for (const p of [1, .14, .85, .28, .95, .374]) await aller(page, p, 35);
                await page.waitForTimeout(850);
                const final = await aller(page, .374);
                assert.equal(final.image, reference.image);
                assert.equal(final.tampons, buffers);
            }
        });
        await test('Six émotions, clics rapides, retour vers le récit', async () => {
            await aller(page, 1);
            const boutons = page.locator('#ea-inside [data-emotion]');
            for (let i = 0; i < 6; i++) {
                await page.evaluate(() => { insideQA.capture = true; });
                await boutons.nth(i).click(); await page.waitForTimeout(800);
                await page.evaluate(() => { insideQA.capture=true;document.body.setAttribute('data-theme',document.body.getAttribute('data-theme')||'dark'); });
                await page.waitForTimeout(30);
                assert.equal(await boutons.nth(i).getAttribute('aria-pressed'), 'true');
                const poids = await page.evaluate(() => insideQA.etat.selection);
                assert(poids[i] > .99); assert(Math.abs(poids.reduce((a,b) => a+b,0) - 1) < .001);
            }
            await boutons.nth(2).focus(); await page.keyboard.press('ArrowRight');
            assert.equal(await boutons.nth(3).getAttribute('aria-pressed'), 'true');
            for (const i of [5, 1, 4, 2, 0, 3]) await boutons.nth(i).click();
            await page.waitForTimeout(800);
            assert.equal(await page.locator('.ea-inside-resultat').textContent(), 'FEAR');
            const retour = await aller(page, .374);
            assert.equal(retour.image, reference.image);
            assert.equal(retour.gpu.selection[0], 1);
            await aller(page, 1);
            assert.equal(await boutons.nth(3).getAttribute('aria-pressed'), 'true');
        });
        await test('Redimensionnement, tablette, portrait et paysage', async () => {
            for (const viewport of [{width:768,height:1024},{width:390,height:844},{width:844,height:390},{width:1440,height:900}]) {
                await aller(page,.65);
                await page.setViewportSize(viewport); await page.waitForTimeout(900);
                const conserve=await page.locator('#ea-inside').getAttribute('data-progression');
                assert(Math.abs(+conserve-.65)<.01,`Progression après resize : ${conserve}`);
                await aller(page, 1);
                assert.equal(await page.locator('.ea-stage canvas').count(), 1);
                assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
                const compteur = await page.evaluate(() => ScrollTrigger.getAll().filter(t => t.vars.id === 'ea-inside').length);
                assert.equal(compteur, 1);
                assert.equal(await page.locator('#ea-inside [aria-pressed="true"]').textContent(),'FEAR');
                assert((await page.evaluate(()=>insideQA.etat.selection))[3]>.99);
                await page.screenshot({path:path.join(dossier,`responsive-${viewport.width}.png`)});
            }
        });
        await test('Thème clair et scène 2 retrouvée après remontée', async () => {
            await aller(page, .95);
            await page.evaluate(() => document.body.setAttribute('data-theme','light'));
            await page.waitForTimeout(150); await page.screenshot({path:path.join(dossier,'light.png')});
            await page.evaluate(() => document.body.setAttribute('data-theme','dark'));
            await page.evaluate(() => { const t=ScrollTrigger.getById('ea-comprendre'); scrollTo(0,t.start+(t.end-t.start)*.85); });
            await page.waitForTimeout(850);
            assert.equal(await page.locator('.ea-stage canvas').count(),1);
            await page.screenshot({path:path.join(dossier,'retour-scene2.png')});
            await page.evaluate(() => scrollTo(0,0)); await page.waitForTimeout(850);
            await page.screenshot({path:path.join(dossier,'retour-scene1.png')});
        });
        await test('Cadence mesurée pendant un scroll continu', async () => {
            const mesures = await page.evaluate(async () => {
                const debut=ScrollTrigger.getById('ea-inside-relais').start,fin=ScrollTrigger.getById('ea-inside').end;
                const temps=[]; let precedent=performance.now();
                for(let i=0;i<120;i++) { await new Promise(requestAnimationFrame); const now=performance.now(); temps.push(now-precedent); precedent=now; scrollTo(0,debut+(fin-debut)*i/119); }
                temps.sort((a,b)=>a-b); return {medianeMs:temps[60],p95Ms:temps[114],cadenceMoyenne:1000/(temps.reduce((a,b)=>a+b,0)/temps.length)};
            }); return mesures;
        });
        await test('Console et WebGL', async () => { assert.deepEqual(await page.evaluate(() => insideQA.erreurs),[]); assert.deepEqual(report.erreurs,[]); });
        await contexte.close();
        await test('Mouvement réduit : informations et sélecteur accessibles', async () => {
            const {contexte,page}=await preparer(browser,{reducedMotion:'reduce'});
            assert.equal(await page.locator('.ea-stage canvas').count(),0);
            await page.locator('#ea-inside [data-emotion="5"]').click();
            assert.equal(await page.locator('.ea-inside-resultat').textContent(),'NEUTRAL');
            await contexte.close();
        });
        await test('Repli sans WebGL : aucune zone vide et sélecteur utilisable', async () => {
            const {contexte,page}=await preparer(browser,{sansWebGL:true});
            assert.equal(await page.locator('.ea-stage canvas').count(),0);
            assert.equal(await page.locator('.ea-inside-statique').count(),1);
            await page.locator('#ea-inside [data-emotion="2"]').click();
            assert.equal(await page.locator('.ea-inside-resultat').textContent(),'ANGER');
            await contexte.close();
        });
        await test('Glissement tactile natif émulé sur mobile', async () => {
            const {contexte,page}=await preparer(browser,{viewport:{width:390,height:844},isMobile:true,hasTouch:true});
            await aller(page,.4);const avant=await page.evaluate(()=>scrollY);
            const cdp=await contexte.newCDPSession(page);
            await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:650}]});
            for(const y of [600,520,440,350]) { await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:180,y}]});await page.waitForTimeout(25); }
            await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(900);
            assert(await page.evaluate(()=>scrollY)>avant);
            await contexte.close();
        });
    } finally {
        await browser.close();
        await fs.writeFile(path.join(dossier,'rapport.json'),JSON.stringify(report,null,2));
        if(report.tests.some(t=>t.resultat==='échec'))process.exitCode=1;
    }
})().catch(e=>{console.error(e);process.exitCode=1;});
