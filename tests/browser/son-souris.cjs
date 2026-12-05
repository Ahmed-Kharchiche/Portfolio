// Serveur PHP requis. PLAYWRIGHT_MODULE et BROWSER_EXECUTABLE sont facultatifs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:8765';

(async () => {
    const browser = await playwright.chromium.launch({ headless: true,
        ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
    const errors = [], report = {};
    try {
        const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
        page.on('pageerror', e => errors.push(e.message));
        await page.route('**/son-souris-qa', route => route.fulfill({ contentType: 'text/html', body: `
            <button id="start">Démarrer</button><script type="module">
            import { creerSonsImmersifs, creerDynamiqueSouris } from '/assets/js/projets/sons-immersifs.js';
            window.trajectoire = (hz, vitesse = 1000) => {
                const d = creerDynamiqueSouris(); d.deplacer(0, 0, 0, 1000); d.actualiser(0);
                let e; for (let t=1000/hz; t<=1100; t+=1000/hz) {
                    d.deplacer(vitesse*t/1000, 0, t, 1000); e=d.actualiser(t);
                } return e;
            };
            window.sources = [];
            const start = AudioBufferSourceNode.prototype.start;
            AudioBufferSourceNode.prototype.start = function(...args) {
                if (this.context === window.ac) sources.push({ loop: this.loop, buffer: this.buffer, offset: args[1] || 0 });
                return start.apply(this, args);
            };
            document.querySelector('button').onclick = async () => {
                window.ac = new AudioContext(); await ac.resume();
                window.master = ac.createGain(); master.gain.value=.16; master.connect(ac.destination);
                window.analyse = ac.createAnalyser(); master.connect(analyse);
                window.sons = creerSonsImmersifs(ac, master);
                sons.premierVoyage(.8, .15); // Délai court dans ce test ; l'application impose 2,5 secondes.
                await sons.pret;
                const frame = () => { sons.actualiser(false); requestAnimationFrame(frame); }; frame();
                window.ready = true;
            };
            addEventListener('pointermove', e => window.sons?.deplacer(e.clientX,e.clientY,performance.now(),Math.hypot(innerWidth,innerHeight)));
            window.niveau = () => { const d = new Float32Array(analyse.fftSize); analyse.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); };
            </script>` }));
        // Chargement volontairement retardé pour exercer le son du premier clic.
        await page.route('**/assets/sons/*', async route => {
            await new Promise(resolve => setTimeout(resolve, 150)); await route.continue();
        });
        await page.goto(`${base}/son-souris-qa`);
        await page.waitForFunction(() => window.trajectoire);
        report.vitesses = await page.evaluate(() => ({ lent: trajectoire(60, 100), rapide: trajectoire(60, 4000),
            hz30: trajectoire(30), hz120: trajectoire(120) }));
        assert(report.vitesses.rapide > report.vitesses.lent * 3);
        assert(report.vitesses.rapide <= 1);
        assert(Math.abs(report.vitesses.hz30 - report.vitesses.hz120) < .01);
        await page.click('#start'); await page.waitForFunction(() => window.ready);
        await page.waitForTimeout(1200);
        report.intro = await page.evaluate(() => sources.filter(s => !s.loop).map(s => ({ duration: s.buffer.duration, offset: s.offset })));
        assert.equal(report.intro.length, 1);
        assert.equal(report.intro[0].offset, 0, 'Le son doit commencer au début du fichier, après son délai.');
        report.repos = await page.evaluate(() => niveau());
        assert(report.repos < .00001);
        for (let i=0; i<45; i++) {
            await page.mouse.move(150 + i*10, 350);
            await page.waitForTimeout(16);
        }
        report.mouvement = await page.evaluate(() => niveau());
        assert(report.mouvement > .00001);
        await page.waitForTimeout(80);
        report.pauseCourte = await page.evaluate(() => niveau());
        assert(report.pauseCourte > .00001);
        report.texture = await page.evaluate(async () => {
            const boucles = sources.filter(s => s.loop), buffer = boucles[0].buffer;
            const offline = new OfflineAudioContext(2, 44100*6, 44100);
            boucles.forEach((b,i) => { const s=offline.createBufferSource(); s.buffer=b.buffer;
                s.loop=true; s.playbackRate.value=i?1.015:.975;
                s.connect(offline.destination); s.start(0,i*buffer.duration/2); });
            const rendu = await offline.startRendering(), d = rendu.getChannelData(0), rms=[];
            for(let i=0;i<d.length;i+=2205) {let somme=0; for(let j=i;j<Math.min(i+2205,d.length);j++)somme+=d[j]*d[j];rms.push(Math.sqrt(somme/2205));}
            return { boucles: boucles.length, duree: buffer.duration, minimumRms: Math.min(...rms), maximumRms: Math.max(...rms) };
        });
        assert.equal(report.texture.boucles, 2);
        assert(report.texture.minimumRms > .01, 'Aucun blanc dans la texture, y compris aux raccords.');
        assert(report.texture.maximumRms / report.texture.minimumRms < 4);
        await page.waitForTimeout(3500);
        report.apresArret = await page.evaluate(() => niveau());
        assert(report.apresArret < .00001);
        for (let i=0; i<20; i++) {
            await page.evaluate(() => sons.gesteCamera(.6));
            await page.waitForTimeout(16);
        }
        report.sonCameraSansCurseur = await page.evaluate(() => niveau());
        assert(report.sonCameraSansCurseur > .00001);
        await page.mouse.move(800, 300, { steps: 20 }); await page.waitForTimeout(200);
        report.sourcesApresReprise = await page.evaluate(() => sources.filter(s => s.loop).length);
        assert.equal(report.sourcesApresReprise, 2, 'Les gestes ne recréent pas les sources audio.');
        await page.evaluate(() => { sons.activer(false); master.gain.setTargetAtTime(0, ac.currentTime, .1); });
        await page.waitForTimeout(1000);
        report.muet = await page.evaluate(() => niveau());
        assert(report.muet < .00001);
        assert.deepEqual(errors, []);
        console.log(JSON.stringify(report, null, 2));
    } finally {
        fs.mkdirSync('artifacts/emotion-ai', { recursive: true });
        fs.writeFileSync('artifacts/emotion-ai/son-souris-tests.json', JSON.stringify({ ...report, errors }, null, 2));
        await browser.close();
    }
})().catch(e => { console.error(e); process.exitCode = 1; });
