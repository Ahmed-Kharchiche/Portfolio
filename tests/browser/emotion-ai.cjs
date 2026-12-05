/*
 * Tests d'intégration dans un vrai Chromium/Edge, avec les bibliothèques du projet.
 * Exemple : PLAYWRIGHT_MODULE=/chemin/vers/playwright node tests/browser/emotion-ai.cjs
 * BASE_URL, PROJECT_ID, BROWSER_EXECUTABLE, ARTIFACT_DIR, PROXY_REMOTE_ASSETS et SOFTWARE_WEBGL sont facultatifs.
 * PROXY_REMOTE_ASSETS=1 transporte les fichiers HTTPS d'origine via Node (sans remplacer les bibliothèques).
 * Le GPU natif est utilisé par défaut ; SOFTWARE_WEBGL=1 permet de comparer le repli SwiftShader.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const base = (process.env.BASE_URL || 'http://127.0.0.1:8765').replace(/\/$/, '');
const projectId = process.env.PROJECT_ID || 'projet_6acb63d1d1a7e';
const destination = `${base}/emotion-ai.php?id=${encodeURIComponent(projectId)}`;
const artifacts = path.resolve(process.env.ARTIFACT_DIR || 'artifacts/emotion-ai');
const remoteProxy = process.env.PROXY_REMOTE_ASSETS === '1';
const softwareWebGL = process.env.SOFTWARE_WEBGL === '1';
const expectedTriggers = ['ea-comprendre', 'ea-relais', 'ea-signal'];
const allowedMissing = new Set([
    '/assets/images/projets/6acb63f078586_apercu-ia1.png',
    '/assets/images/projets/6acb6409422b6_apercu-ia2.png',
]);
const report = { startedAt: new Date().toISOString(), base, projectId, remoteProxy, softwareWebGL,
    scrollTolerance: 'max(0.0001, 2 / (trigger.end - trigger.start)) ; au plus deux pixels de scroll réel, scrubTween terminé, aucune timeline forcée',
    toleranceRationale: 'Edge/SwiftShader peut terminer le scrub sur une coordonnée fractionnaire : une passe à un pixel a relevé 1,266 px d’écart sur une plage de 2268 px, sans changement de phase ni défaut de composition. Le seuil de deux pixels borne cet arrondi ; les assertions des états et des transitions restent distinctes.',
    tests: [], captures: [], observations: [] };
const fetched = new Map();
let browser;
fs.mkdirSync(artifacts, { recursive: true });

async function check(name, run) {
    const start = Date.now();
    try {
        const details = await run();
        report.tests.push({ name, status: 'passed', durationMs: Date.now() - start, details });
        console.log(`OK ${name}`);
        return true;
    } catch (error) {
        report.tests.push({ name, status: 'failed', durationMs: Date.now() - start, error: error.stack || String(error) });
        console.error(`ECHEC ${name}: ${error.message}`);
        return false;
    }
}

async function newSession(name, { noWebGL = false, blockGsap = false, viewport = { width: 1440, height: 900 } } = {}) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    const events = { name, errors: [], warnings: [], missing: [], knownMissing: [], failures: [], localResources: [] };
    await context.route('**/*', async (route) => {
        const url = route.request().url();
        if (blockGsap && /\/(gsap|ScrollTrigger)\.min\.js(?:[?#]|$)/.test(url)) {
            await route.abort('blockedbyclient');
            return;
        }
        if (remoteProxy && url.startsWith('https://')) {
            try {
                if (!fetched.has(url)) {
                    fetched.set(url, fetch(url, { signal: AbortSignal.timeout(20000) }).then(async (response) => ({
                        status: response.status,
                        contentType: response.headers.get('content-type') || 'application/octet-stream',
                        body: Buffer.from(await response.arrayBuffer()),
                    })));
                }
                const response = await fetched.get(url);
                await route.fulfill({ status: response.status, contentType: response.contentType, body: response.body });
            } catch (error) {
                events.failures.push({ url, error: `Transport HTTPS Node : ${error.message}` });
                await route.abort('failed');
            }
            return;
        }
        await route.continue();
    });
    if (noWebGL) {
        await context.addInitScript(() => {
            const original = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (type, ...args) {
                return /^(webgl2?|experimental-webgl)$/.test(type) ? null : original.call(this, type, ...args);
            };
        });
    }
    const page = await context.newPage();
    page.on('pageerror', error => events.errors.push(error.stack || String(error)));
    page.on('console', message => {
        if (message.type() === 'warning') events.warnings.push(message.text());
    });
    page.on('response', response => {
        const url = response.url();
        if (url.startsWith(base + '/')) {
            events.localResources.push({ url, status: response.status() });
            if (response.status() >= 400) {
                (allowedMissing.has(new URL(url).pathname) ? events.knownMissing : events.missing).push({ url, status: response.status() });
            }
        }
    });
    page.on('requestfailed', request => {
        if (allowedMissing.has(new URL(request.url()).pathname)) return;
        if (blockGsap && /\/(gsap|ScrollTrigger)\.min\.js/.test(request.url())) return;
        events.failures.push({ url: request.url(), error: request.failure()?.errorText });
    });
    return { context, page, events };
}

async function ready(page, withFace = true) {
    await page.waitForFunction((ids) => window.gsap && window.ScrollTrigger && ids.every(id => ScrollTrigger.getById(id)),
        withFace ? expectedTriggers : ['ea-signal', 'ea-comprendre'], { timeout: 20000 });
    await page.evaluate(async () => { await document.fonts.ready; ScrollTrigger.refresh(); });
    await page.waitForFunction(() => document.querySelectorAll('.ea-stage').length === 1);
    // matchMedia reconstruit ses timelines sur une frame distincte lors d'un resize.
    // Ne pas lancer le scroll depuis les bornes de l'ancien breakpoint.
    await page.waitForFunction((withFace) => {
        const a = ScrollTrigger.getById('ea-signal'), b = ScrollTrigger.getById('ea-comprendre');
        const factor = matchMedia('(min-width: 1024px)').matches ? 1.8 : 1.2;
        return a && b && Math.abs(a.end - a.start - Math.round(innerHeight * factor * (withFace ? 1.6 : 1))) < 2 &&
            Math.abs(b.end - b.start - Math.round(innerHeight * factor * 2.2)) < 2;
    }, withFace, { timeout: 10000 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => {
        ScrollTrigger.refresh(); resolve();
    }))));
}

// Le navigateur arrondit le scroll au pixel. On attend la progression EFFECTIVE correspondante,
// puis la fin du vrai scrub tween ciblé et sa convergence dans deux pixels de scroll (minimum 1e-4).
// Les timelines inactives peuvent conserver un epsilon GSAP ; les tests d'état vérifient
// séparément l'absence de morph/retournement résiduels. Aucune timeline n'est forcée par le test.
async function scroll(page, id, progress) {
    const expected = await page.evaluate(({ id, progress }) => {
        const trigger = ScrollTrigger.getById(id);
        window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: 'instant' });
        return Math.max(0, Math.min(1, (window.scrollY - trigger.start) / (trigger.end - trigger.start)));
    }, { id, progress });
    try {
        await page.waitForFunction(({ id, expected }) => {
            const trigger = ScrollTrigger.getById(id);
            if (!trigger) return false;
            const tolerance = Math.max(0.0001, 2 / (trigger.end - trigger.start));
            const scrubTween = trigger.getTween?.();
            return Math.abs(trigger.progress - expected) < 0.0001 &&
                (!trigger.animation || Math.abs(trigger.animation.totalProgress() - trigger.progress) <= tolerance) &&
                (!scrubTween || !scrubTween.isActive());
        }, { id, expected }, { timeout: 10000 });
    } catch (error) {
        const diagnostics = await page.evaluate(() => ({ scrollY, viewport: [innerWidth, innerHeight],
            triggers: ScrollTrigger.getAll().map(t => ({ id: t.vars.id, start: t.start, end: t.end, progress: t.progress,
                animation: t.animation?.totalProgress() })) }));
        throw new Error(`Convergence scroll ${id} vers ${progress} (effectif ${expected}) : ${JSON.stringify(diagnostics)}\n${error.message}`);
    }
    return expected;
}

async function state(page) {
    return page.evaluate(() => {
        const value = ScrollTrigger.getAll().flatMap(t => t.animation?.getChildren(true, true, true) || [])
            .flatMap(t => t.targets?.() || []).find(t => t && 'morph' in t);
        if (!value) throw new Error('État du sablier introuvable dans les timelines réelles');
        return Object.fromEntries(Object.entries(value).filter(([, item]) => typeof item === 'number'));
    });
}

async function capture(page, name) {
    const file = `${name}.png`;
    await page.screenshot({ path: path.join(artifacts, file), animations: 'allow' });
    report.captures.push(file);
}

async function unique(page, face = true) {
    const counts = await page.evaluate(() => ({
        stage: document.querySelectorAll('.ea-stage').length,
        canvas: document.querySelectorAll('.ea-sablier').length,
        frame: document.querySelectorAll('.ea-cadre').length,
        triggers: ScrollTrigger.getAll().map(t => t.vars.id).sort(),
    }));
    assert.equal(counts.stage, 1, 'Un seul plateau partagé');
    assert.equal(counts.canvas, face ? 1 : 0, 'Nombre de canevas');
    assert.equal(counts.frame, 1, 'Un seul cadre de détection');
    assert.deepEqual(counts.triggers, face ? expectedTriggers : ['ea-comprendre', 'ea-signal']);
}

async function readable(page, face = true) {
    const layout = await page.evaluate(() => {
        const bounds = selector => {
            const e = document.querySelector(selector), r = e.getBoundingClientRect();
            return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height,
                display: getComputedStyle(e).display, opacity: Number(getComputedStyle(e).opacity) };
        };
        return { width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth,
            header: bounds('body > header'), content: bounds('.ea-comprendre-contenu'), frame: bounds('.ea-cadre'),
            phrase: bounds('.ea-comprendre-phrase'), note: bounds('.ea-comprendre-note'),
            title: document.querySelector('.ea-comprendre-titre').textContent.replace(/\s+/g, ' ').trim() };
    });
    assert.ok(layout.scrollWidth <= layout.width + 1, `Débordement horizontal : ${JSON.stringify(layout)}`);
    assert.ok(layout.content.x >= -1 && layout.content.right <= layout.width + 1, 'Texte contenu dans la largeur disponible');
    assert.ok(layout.content.y >= layout.header.bottom - 2 && layout.content.bottom <= layout.height + 2,
        `Scène 2 lisible sous l'en-tête et dans le viewport : ${JSON.stringify(layout)}`);
    assert.ok(layout.phrase.opacity > 0.95 && layout.note.opacity > 0.95, 'Phrase et note entièrement révélées');
    assert.equal(layout.title, 'UNDERSTANDING HUMAN EMOTIONS');
    if (face && layout.frame.display !== 'none' && layout.frame.opacity > 0.1) {
        const overlapWidth = Math.min(layout.content.right, layout.frame.right) - Math.max(layout.content.x, layout.frame.x);
        const overlapHeight = Math.min(layout.content.bottom, layout.frame.bottom) - Math.max(layout.content.y, layout.frame.y);
        assert.ok(overlapWidth <= 1 || overlapHeight <= 1, `Le visage chevauche le texte : ${JSON.stringify(layout)}`);
    }
    return layout;
}

function healthy(events, { allowWarnings = false } = {}) {
    assert.deepEqual(events.errors, [], 'Aucune exception JavaScript');
    assert.deepEqual(events.missing, [], 'Aucune ressource locale manquante hors deux images ACL connues');
    assert.deepEqual(events.failures, [], 'Aucune ressource en échec de chargement');
    if (!allowWarnings) assert.equal(events.warnings.filter(s => /\[(projet-core|emotion-ai|sablier)\]/.test(s)).length, 0,
        `Aucun échec silencieux de scène : ${JSON.stringify(events.warnings)}`);
}

async function main() {
    const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
    const executablePath = process.env.BROWSER_EXECUTABLE || (process.platform === 'win32' && fs.existsSync(edge) ? edge : undefined);
    browser = await playwright.chromium.launch({ headless: true, executablePath,
        args: softwareWebGL ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] });
    report.browserVersion = browser.version();
    const regular = await newSession('parcours principal');
    const { page } = regular;
    const initialized = await check('Chargement réel de GSAP, ScrollTrigger et des modules locaux', async () => {
        await page.goto(destination, { waitUntil: 'load' });
        await ready(page);
        await unique(page);
        const dependencies = await page.evaluate(() => ({ gsap: gsap.version, scrollTrigger: ScrollTrigger.version,
            sources: [...document.scripts].map(s => s.src).filter(s => /\/(gsap|ScrollTrigger)\.min\.js/.test(s)) }));
        assert.equal(dependencies.gsap, '3.13.0');
        assert.equal(dependencies.scrollTrigger, '3.13.0');
        assert.equal(dependencies.sources.length, 2);
        assert.ok(dependencies.sources.every(s => s.startsWith(base + '/assets/js/vendor/')), 'Bibliothèques locales du projet');
        for (const resource of ['assets/js/commun/projet-core.js', 'assets/js/commun/animations-communes.js',
            'assets/js/projets/emotion-ai.js', 'assets/js/projets/scene-comprendre.js', 'assets/js/projets/sablier.js',
            'assets/js/projets/visage.js', 'assets/js/projets/visage-points.js', 'assets/js/vendor/gsap.min.js', 'assets/js/vendor/ScrollTrigger.min.js',
            'assets/css/projets/emotion-ai.css', 'assets/css/projets/base.css']) {
            const response = await regular.context.request.get(`${base}/${resource}`);
            assert.equal(response.status(), 200, resource);
        }
        await page.evaluate(() => { window.__testCanvas = document.querySelector('.ea-sablier'); window.__testGL = __testCanvas.getContext('webgl2'); });
        report.webgl = await page.evaluate(() => {
            const gl = window.__testGL, debug = gl.getExtension('WEBGL_debug_renderer_info');
            return { version: gl.getParameter(gl.VERSION), shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
                vendor: gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR),
                renderer: gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER) };
        });
        return dependencies;
    });

    if (initialized) {
        await check('Scène 1 préservée : 16 unités, AI vertical à 9 et écoulement après 9,7', async () => {
            const timing = await page.evaluate(() => { const t = ScrollTrigger.getById('ea-signal').animation; return { duration: t.duration(), aiFin: t.labels.aiFin }; });
            assert.equal(timing.duration, 16);
            assert.equal(timing.aiFin, 9);
            await scroll(page, 'ea-signal', 5 / 16); await capture(page, '1440x900-signal-entree');
            await scroll(page, 'ea-signal', 9 / 16);
            let value = await state(page);
            assert.ok(Math.abs(value.angle0) < 0.001); assert.equal(value.flux, 0); assert.equal(value.flip, 0); assert.equal(value.morph, 0);
            await capture(page, '1440x900-signal-vertical');
            await scroll(page, 'ea-signal', 9.6 / 16); assert.equal((await state(page)).flux, 0);
            await scroll(page, 'ea-signal', 10.1 / 16); value = await state(page); assert.ok(value.flux > 0 && value.flux < 1);
            await scroll(page, 'ea-signal', 1); assert.ok((await state(page)).flux > 0.999);
            await capture(page, '1440x900-signal-fin');
            return timing;
        });

        await check('Relais réversible : retournement visible de 180 degrés sur la même instance', async () => {
            const values = [];
            for (const p of [0, 0.5, 1]) {
                await scroll(page, 'ea-relais', p); const value = await state(page); values.push(value.flip);
                assert.ok(Math.abs(value.flip - p) < 0.005, `flip attendu ${p}, obtenu ${value.flip}`);
                assert.equal(value.morph, 0, 'Le visage n’apparaît pas avant la scène 2');
                await capture(page, `1440x900-relais-${p}`);
            }
            const value = await state(page);
            assert.ok(Math.abs(value.angle0 + Math.PI * value.flip - Math.PI) < 0.005);
            assert.equal(await page.evaluate(() => window.__testCanvas === document.querySelector('.ea-sablier')), true);
            return { flip: values };
        });

        await check('Transformation, balayage, analyse et interprétation pilotés par le scroll', async () => {
            await scroll(page, 'ea-comprendre', 7 / 22); const transition = await state(page);
            assert.ok(transition.morph > 0 && transition.morph < 1); assert.ok(transition.verre < 1);
            await capture(page, '1440x900-matiere-en-transition');
            await scroll(page, 'ea-comprendre', 16 / 22); const analysis = await state(page);
            assert.ok(analysis.morph > 0.999 && analysis.scan < 2 && analysis.analyse > 0);
            await capture(page, '1440x900-balayage');
            await scroll(page, 'ea-comprendre', 19.5 / 22); const interpretation = await state(page);
            assert.ok(interpretation.sourire > 0 && interpretation.sortie === 0);
            await readable(page); await capture(page, '1440x900-interpretation');
            return { transition, analysis, interpretation };
        });

        for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 },
            { width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
            await check(`Composition et continuité ${viewport.width}×${viewport.height}`, async () => {
                await page.setViewportSize(viewport); await ready(page); await unique(page);
                assert.equal(await page.evaluate(() => window.__testCanvas === document.querySelector('.ea-sablier') &&
                    window.__testGL === document.querySelector('.ea-sablier').getContext('webgl2')), true, 'Canvas et contexte conservés au resize');
                await scroll(page, 'ea-signal', 9 / 16); await capture(page, `${viewport.width}x${viewport.height}-sablier`);
                await scroll(page, 'ea-relais', 0.5); await capture(page, `${viewport.width}x${viewport.height}-retournement`);
                await scroll(page, 'ea-comprendre', 19.5 / 22);
                const layout = await readable(page); await capture(page, `${viewport.width}x${viewport.height}-scene2`);
                return layout;
            });
        }

        await check('Défilement rapide et retour scène 2 → scène 1', async () => {
            await page.setViewportSize({ width: 1440, height: 900 }); await ready(page);
            await page.evaluate(() => {
                const a = ScrollTrigger.getById('ea-signal'), b = ScrollTrigger.getById('ea-comprendre');
                for (const y of [b.end, a.start, b.start + (b.end - b.start) * 0.9, a.start]) window.scrollTo(0, y);
            });
            await scroll(page, 'ea-signal', 8.5 / 16); let value = await state(page);
            assert.equal(value.flip, 0); assert.equal(value.morph, 0); assert.equal(value.flux, 0); assert.equal(value.verre, 1);
            await scroll(page, 'ea-comprendre', 19.5 / 22); assert.ok((await state(page)).morph > 0.999);
            await scroll(page, 'ea-signal', 10.5 / 16); value = await state(page);
            assert.equal(value.flip, 0); assert.equal(value.morph, 0); assert.ok(value.flux > 0 && value.flux < 1);
            await unique(page);
            return value;
        });

        await check('Thème clair et sombre dans la scène 2', async () => {
            await scroll(page, 'ea-comprendre', 19.5 / 22);
            for (const theme of ['light', 'dark']) {
                await page.evaluate(theme => document.body.setAttribute('data-theme', theme), theme);
                await readable(page); await capture(page, `1440x900-scene2-${theme}`);
            }
            await unique(page);
        });

        await check('Réduction des animations : démontage complet puis remontage unique', async () => {
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.waitForFunction(() => !document.querySelector('.ea-stage') && !document.querySelector('.pin-spacer'));
            const staticState = await page.evaluate(() => ({
                triggers: ScrollTrigger.getAll().length, frames: document.querySelectorAll('.ea-cadre').length,
                animationClass: document.querySelector('.ea').classList.contains('exp-anime'),
                variables: [...document.querySelector('#ea-comprendre').style].filter(s => /^--ea-[et]\d/.test(s)),
                letters: document.querySelectorAll('.ea-lettre,.ea-base,.ea-ombre').length,
                phraseOpacity: getComputedStyle(document.querySelector('.ea-comprendre-phrase')).opacity,
            }));
            assert.equal(staticState.triggers, 0); assert.equal(staticState.frames, 0); assert.equal(staticState.animationClass, false);
            assert.deepEqual(staticState.variables, []); assert.equal(staticState.letters, 0); assert.equal(Number(staticState.phraseOpacity), 1);
            await page.locator('#ea-comprendre').scrollIntoViewIfNeeded(); await capture(page, '1440x900-reduced-motion');
            await page.emulateMedia({ reducedMotion: 'no-preference' }); await ready(page); await unique(page);
            return staticState;
        });
    }
    await check('Absence d’erreurs JavaScript et de ressources manquantes dans le parcours principal', () => healthy(regular.events));
    report.observations.push(regular.events);
    await regular.context.close();

    const noGL = await newSession('sans WebGL', { noWebGL: true, viewport: { width: 390, height: 844 } });
    await check('Repli sans WebGL : même narration, textes accessibles', async () => {
        await noGL.page.goto(destination, { waitUntil: 'load' }); await ready(noGL.page, false); await unique(noGL.page, false);
        assert.equal(await noGL.page.locator('.ea').evaluate(e => e.classList.contains('ea-sans-visage')), true);
        await scroll(noGL.page, 'ea-comprendre', 19.5 / 22); await readable(noGL.page, false);
        await capture(noGL.page, '390x844-sans-webgl'); healthy(noGL.events);
    });
    report.observations.push(noGL.events); await noGL.context.close();

    const lostGL = await newSession('perte du contexte');
    await check('Perte réelle du contexte WebGL : repli textuel sans exception', async () => {
        await lostGL.page.goto(destination, { waitUntil: 'load' }); await ready(lostGL.page);
        const supported = await lostGL.page.evaluate(() => {
            const extension = document.querySelector('.ea-sablier').getContext('webgl2').getExtension('WEBGL_lose_context');
            if (!extension) return false; extension.loseContext(); return true;
        });
        assert.equal(supported, true, 'WEBGL_lose_context disponible dans le navigateur de test');
        await lostGL.page.waitForFunction(() => document.querySelector('.ea').classList.contains('ea-sans-visage'));
        await scroll(lostGL.page, 'ea-comprendre', 19.5 / 22); await readable(lostGL.page, false);
        await capture(lostGL.page, '1440x900-contexte-perdu'); healthy(lostGL.events);
    });
    report.observations.push(lostGL.events); await lostGL.context.close();

    const noGsap = await newSession('GSAP indisponible', { blockGsap: true });
    await check('GSAP local et CDN indisponibles : page statique lisible', async () => {
        const failed = noGsap.page.waitForEvent('console', { predicate: message => message.text().includes('GSAP indisponible'), timeout: 20000 });
        await noGsap.page.goto(destination, { waitUntil: 'load' }); await failed;
        assert.equal(await noGsap.page.locator('.ea-stage,.ea-cadre,.pin-spacer').count(), 0);
        assert.equal(await noGsap.page.locator('.ea').evaluate(e => e.classList.contains('exp-anime')), false);
        assert.equal(await noGsap.page.locator('.ea-comprendre-phrase').evaluate(e => Number(getComputedStyle(e).opacity)), 1);
        await noGsap.page.locator('#ea-comprendre').scrollIntoViewIfNeeded(); await capture(noGsap.page, '1440x900-sans-gsap');
        healthy(noGsap.events, { allowWarnings: true });
    });
    report.observations.push(noGsap.events); await noGsap.context.close();

    const navigation = await newSession('navigation immersive');
    await check('Mode immersif sans ancienne bascule et retour vers la présentation', async () => {
        const target = `${base}/detail-projet.php?id=${encodeURIComponent(projectId)}`;
        await navigation.page.goto(target, { waitUntil: 'load' });
        await navigation.page.waitForFunction(() => typeof document.querySelector('#suiv')?.onclick === 'function', null, { timeout: 30000 });
        assert.equal(await navigation.page.locator('#skip').count(), 0, 'Ancienne bascule supprimée');
        await navigation.page.locator('#changer-template').click(); await navigation.page.waitForURL(/\/emotion-ai\.php\?/);
        await ready(navigation.page); await unique(navigation.page);
        await navigation.page.locator('.ea-retour-immersif').click(); await navigation.page.waitForURL(/\/detail-projet\.php\?/);
        await navigation.page.waitForFunction(() => typeof document.querySelector('#suiv')?.onclick === 'function', null, { timeout: 30000 });
        assert.equal(await navigation.page.locator('#skip').count(), 0, 'Ancienne bascule supprimée');
        await navigation.page.locator('#changer-template').click(); await navigation.page.waitForURL(/\/emotion-ai\.php\?/);
        await ready(navigation.page); await unique(navigation.page); healthy(navigation.events);
    });
    await check('Navigation immersive mobile : commandes réellement cliquables à 390×844', async () => {
        await navigation.page.setViewportSize({ width: 390, height: 844 });
        await navigation.page.goto(`${base}/detail-projet.php?id=${encodeURIComponent(projectId)}`, { waitUntil: 'load' });
        await navigation.page.waitForFunction(() => typeof document.querySelector('#suiv')?.onclick === 'function', null, { timeout: 30000 });
        await capture(navigation.page, '390x844-immersif-commandes');
        assert.equal(await navigation.page.locator('#skip').count(), 0, 'Ancienne bascule supprimée');
        await navigation.page.locator('#changer-template').click();
        await navigation.page.waitForURL(/\/emotion-ai\.php\?/);
        await ready(navigation.page); await unique(navigation.page); healthy(navigation.events);
        assert.equal(navigation.events.warnings.some(s => /THREE\.Clock/.test(s)), false, 'Aucun avertissement THREE.Clock');
    });
    report.observations.push(navigation.events); await navigation.context.close();
}

(async () => {
    try { await main(); }
    catch (error) { report.tests.push({ name: 'Initialisation du banc navigateur', status: 'failed', error: error.stack || String(error) }); }
    finally {
        if (browser) await browser.close();
        report.finishedAt = new Date().toISOString();
        report.passed = report.tests.filter(t => t.status === 'passed').length;
        report.failed = report.tests.filter(t => t.status === 'failed').length;
        fs.writeFileSync(path.join(artifacts, 'rapport.json'), JSON.stringify(report, null, 2) + '\n');
        console.log(`${report.passed} réussis, ${report.failed} échecs. Rapport : ${path.join(artifacts, 'rapport.json')}`);
        if (report.failed) process.exitCode = 1;
    }
})();
