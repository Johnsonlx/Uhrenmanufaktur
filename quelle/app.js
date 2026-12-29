import * as T from 'three';
import { an as tonFrei, abschalten, ausgang } from './ton.js';
import { baue, blattbild, BLAETTER, ZAEHNE as Z, greif } from './modell.js';
const $ = s => document.querySelector(s), klemme = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, weich = t => t * t * (3 - 2 * t), TAU = Math.PI * 2;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = $('#uhr');

/* ---------- Auswahl ---------- */
const WAHL = {
  gehaeuse: ['Gehäuse', { stahl: ['Stahl', '#dfe3e6', .17], gold: ['Roségold', '#e6ab8c', .18], gelb: ['Gelbgold', '#e8c06a', .18], schwarz: ['Schwarzer Stahl', '#2a2d33', .3] }],
  blatt: ['Zifferblatt', Object.fromEntries(Object.entries(BLAETTER).map(([k, v]) => [k, [v[0], v[1]]]))],
  zeiger: ['Zeiger', { blau: ['Gebläuter Stahl', '#2447b4'], silber: ['Polierter Stahl', '#e8ebee'], gold: ['Vergoldet', '#e8c06a'], rot: ['Rubinrot', '#c01540'] }],
  leder: ['Band', { kastanie: ['Kastanie', '#6b3720'], tinte: ['Tinte', '#1a2747'], schwarz: ['Schwarz', '#1b1b1d'], sand: ['Sand', '#c9a67c'], moos: ['Moos', '#3f4a2c'] }]
};
const wahl = { gehaeuse: 'stahl', blatt: 'porzellan', zeiger: 'blau', leder: 'kastanie' };
for (const t of location.hash.slice(1).split('&')) { const [k, v] = t.split('='); if (WAHL[k]?.[1][v]) wahl[k] = v; }
$('#wahl').innerHTML = Object.entries(WAHL).map(([k, [t, l]]) => `<fieldset><legend>${t}<span id="w-${k}"></span></legend><div class="felder ${k === 'leder' ? 'eckig' : ''}">${Object.entries(l).map(([v, [n, f]]) => `<label title="${n}"><input type="radio" name="${k}" value="${v}" aria-label="${n}" ${wahl[k] === v ? 'checked' : ''}><i style="--c:${f}"></i></label>`).join('')}</div></fieldset>`).join('');

/* ---------- Zeit ---------- */
const zeit = $('#zeit'); const uhrtext = () => { const t = new Date(); zeit.textContent = t.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }; uhrtext(); setInterval(uhrtext, 1000);

/* ---------- Ton ---------- */
let tonAn = false, naechster = 0;
/* Ein Schlag besteht aus drei kurzen Teilen: Auslösen, Antrieb und Fall des Ankers, dazu klingt das Gehäuse nach. */
const tick = (t, tief) => { const { ac, aus } = ausgang(), sr = ac.sampleRate, l = Math.ceil(sr * .06), b = ac.createBuffer(1, l, sr), d = b.getChannelData(0), h = tief ? 2350 : 2900; for (const [ab, st] of [[0, .55], [.0045, .4], [.0105, 1]]) { const o = Math.floor(ab * sr); for (let i = 0; i + o < l; i++) { const z = i / sr; d[i + o] += st * ((Math.random() * 2 - 1) * Math.exp(-z * 1500) + .7 * Math.sin(z * 6.283 * h) * Math.exp(-z * 420) + .35 * Math.sin(z * 6.283 * h * 2.37) * Math.exp(-z * 700) + .3 * Math.sin(z * 6.283 * 910) * Math.exp(-z * 260)); } } const q = ac.createBufferSource(), g = ac.createGain(); g.gain.value = tief ? 1.12 : .9; q.buffer = b; q.connect(g).connect(aus); q.start(t); };
const planen = () => { if (!tonAn) return; const { ac } = ausgang(); if (naechster < ac.currentTime) naechster = ac.currentTime + .03; while (naechster < ac.currentTime + .4) { tick(naechster, Math.round(naechster * 8) % 2); naechster += .125; } setTimeout(planen, 120); };
$('#ton').onclick = async e => { const k = e.currentTarget; tonAn = !tonAn; k.setAttribute('aria-pressed', tonAn); k.textContent = tonAn ? 'Ticken ausschalten' : 'Ticken anhören'; if (!tonAn) return abschalten(); const frei = await tonFrei(); $('#tonhinweis').textContent = frei ? '' : 'Dein Browser gibt gerade keinen Ton frei. Tippe noch einmal, oder beende zuerst einen laufenden Anruf.'; naechster = 0; planen(); };

/* ---------- Szene ---------- */
let r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false }); } catch { document.documentElement.classList.add('ohne3d'); }
if (r) start();
async function start() {
  await Promise.race([document.fonts.load('40px Tenor', 'Achtschlag 8'), new Promise(f => setTimeout(f, 2500))]);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .86; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const sz = new T.Scene(), ka = new T.PerspectiveCamera(24, 1, 1, 600);
  // Studio aus weichen Leuchtflächen, daraus entstehen alle Spiegelungen
  { const st = new T.Scene(); st.background = new T.Color('#67747d'); const fl = (b, h, x, y, zz, st0, fa = '#ffffff') => { const m = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ color: new T.Color(fa).multiplyScalar(st0), side: T.DoubleSide })); m.position.set(x, y, zz); m.lookAt(0, 0, 0); st.add(m); }; fl(14, 5, 0, 11, 5, 9); fl(3, 14, -12, 1, 5, 7, '#eef4ff'); fl(2.4, 12, 12, 2, 2, 8, '#fff3e2'); fl(12, 3, 0, -10, 6, 1.6, '#dfe8f0'); fl(16, 7, 0, 9, -10, 6); fl(3, 12, 10, -2, -9, 6, '#fff3e2'); fl(3, 12, -11, 0, -8, 5, '#e6efff'); fl(5, 16, -5, 0, 13, .12, '#223'); fl(26, 3.5, 0, -2, -14, .1, '#223'); fl(5, 5, 6, 5, 11, 2.2); const p = new T.PMREMGenerator(r); sz.environment = p.fromScene(st, .035).texture; sz.environmentIntensity = .82; }
  const so = new T.DirectionalLight('#ffffff', 1.15); so.position.set(-26, 42, 62); so.castShadow = true; so.shadow.mapSize.set(2048, 2048); Object.assign(so.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 190 }); so.shadow.bias = -.0006; so.shadow.normalBias = .05; so.shadow.radius = 5; sz.add(so); const hi = new T.DirectionalLight('#dfe8ff', .9); hi.position.set(20, 20, -60); sz.add(hi);
  const u = baue(); sz.add(u.uhr); const { G, s, rr } = u; const bilder = {};
  const faerbe = () => { const g = WAHL.gehaeuse[1][wahl.gehaeuse]; s.gehaeuse.color.set(g[1]); s.gehaeuse.roughness = g[2]; s.blatt.map = bilder[wahl.blatt] ??= blattbild(wahl.blatt); s.blatt.needsUpdate = true; s.index.color.set(wahl.blatt === 'porzellan' || wahl.blatt === 'lachs' ? '#1a2233' : '#f0f2f3'); const zf = WAHL.zeiger[1][wahl.zeiger][1]; s.zeiger.color.set(zf); s.leder.color.set(WAHL.leder[1][wahl.leder][1]); for (const k in WAHL) $(`#w-${k}`).textContent = WAHL[k][1][wahl[k]][0]; }; faerbe();
  $('#wahl').onchange = e => { wahl[e.target.name] = e.target.value; faerbe(); wach = 60; };
  $('#zufall').onclick = () => { for (const k in WAHL) { const l = Object.keys(WAHL[k][1]).filter(v => v !== wahl[k]); wahl[k] = l[Math.random() * l.length | 0]; $(`[name=${k}][value=${wahl[k]}]`).checked = true; } faerbe(); dreh.vy += .09; };
  let teile = 0, steine = 0; u.uhr.traverse(o => { if (o.isMesh) { teile++; } if (o.isMesh && o.material === s.rubin) steine++; }); $('#d-teile').textContent = teile; $('#d-steine').textContent = `${steine} synthetische Rubine`;

  /* Stationen: Drehung, Abstand, Zerlegung, Verschiebung im Bild */
  const schmal = () => innerWidth <= 860 || innerWidth / innerHeight < 1.05;
  const STAT = () => schmal() ? [
    { rx: -.34, ry: -.42, rz: .06, d: 205, e: 0, x: .02, y: .2, m: .55, px: 0, py: 0 }, { rx: -.12, ry: .12, rz: 0, d: 158, e: 0, x: 0, y: .17, px: 0, py: 0, m: .6 }, { rx: 1.08, ry: 0, rz: -.12, d: 322, e: 1, x: .13, y: -.12, m: 1.3, px: 0, py: 0 },
    { rx: -.2, ry: Math.PI + .22, rz: 0, d: 142, e: 1.7, x: 0, y: .25, px: 0, py: 0, m: .45 }, { rx: -.35, ry: Math.PI + .35, rz: 0, d: 64, e: 1.7, x: 0, y: .22, m: .53, px: 8.4, py: -7 }, { rx: -.2, ry: -.32 + TAU, rz: 0, d: 246, e: 0, x: 0, y: .31, m: .36, px: 0, py: 0 }
  ] : [
    { rx: -.3, ry: -.5, rz: .1, d: 138, e: 0, x: .23, y: 0, px: 0, py: 0 }, { rx: -.1, ry: .2, rz: 0, d: 100, e: 0, x: .25, y: 0, px: 0, py: 0 }, { rx: .2, ry: -1.02, rz: 0, d: 196, e: 1, x: .03, y: -.09, px: 0, py: 0 },
    { rx: -.17, ry: Math.PI - .24, rz: Math.PI, d: 104, e: 1.7, x: .25, y: 0, px: 0, py: 0 }, { rx: -.3, ry: Math.PI - .3, rz: Math.PI, d: 70, e: 1.7, x: .19, y: 0, px: 8.2, py: -7 }, { rx: -.22, ry: -.38 + TAU, rz: .04 + TAU, d: 146, e: 0, x: .23, y: 0, px: 0, py: 0 }
  ];
  let W, H, stat; const messen = () => { W = cv.clientWidth; H = cv.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, W < 860 ? 2 : 2)); r.setSize(W, H, false); ka.aspect = W / H; stat = STAT(); wach = 30; }; let wach = 60; messen(); addEventListener('resize', messen);
  const kap = [...document.querySelectorAll('.k')], fortschritt = () => { const y = scrollY + innerHeight * .5; for (let i = 0; i < kap.length; i++) { const o = kap[i].offsetTop, h = kap[i].offsetHeight; if (y < o + h || i === kap.length - 1) { const q = (y - o) / h, rand = .3; return i + (q > 1 - rand && i < kap.length - 1 ? weich((q - 1 + rand) / rand) * 1 : 0); } } return 0; };
  const dreh = { x: 0, y: 0, vx: 0, vy: 0, an: false }; let zx, zy; cv.addEventListener('pointerdown', e => { dreh.an = true; zx = e.clientX; zy = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch { } }); cv.addEventListener('pointermove', e => { if (!dreh.an) return; dreh.vy = (e.clientX - zx) * .0042; dreh.vx = e.pointerType === 'mouse' ? (e.clientY - zy) * .003 : 0; zx = e.clientX; zy = e.clientY; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { dreh.an = false; });
  const NAMEN = { glas: 'Saphirglas', luenette: 'Lünette', zeiger: 'Zeiger', blatt: 'Zifferblatt', gehaeuse: 'Gehäuse', platine: 'Platine', raeder: 'Räderwerk', bruecken: 'Brücken', boden: 'Boden' }, marken = Object.entries(NAMEN).map(([k, n]) => { const e = document.createElement('span'); e.textContent = n; $('#marken').append(e); return [k, e]; });

  let p = fortschritt(), letzte = performance.now(), werk = (Date.now() / 1000) % 86400, sicht = true; new IntersectionObserver(([e]) => { sicht = !e.isIntersecting || e.intersectionRatio < .98; }, { threshold: [0, .98] }).observe($('#daten'));
  const v = new T.Vector3(); let maske = '';
  const stelle = (jetzt) => {
    const dt = Math.min(.05, (jetzt - letzte) / 1000); letzte = jetzt; const zi = fortschritt(); p = ruhig ? zi : Math.abs(zi - p) > 1.6 ? zi : mix(p, zi, 1 - Math.exp(-dt * 7));
    const i = Math.min(stat.length - 1, Math.floor(p + 1e-4)), a = stat[i], b = stat[Math.min(stat.length - 1, i + 1)], t = klemme(p - i, 0, 1), w = k => mix(a[k], b[k], t);
    if (!dreh.an) { dreh.vx *= .93; dreh.vy *= .93; dreh.x *= .965; dreh.y *= p > 1.6 && p < 2.4 ? .995 : .975; } dreh.x = klemme(dreh.x + dreh.vx, -1.2, 1.2); dreh.y += dreh.vy; if (dreh.an) { dreh.vx *= .5; dreh.vy *= .5; }
    const e = w('e'), atem = ruhig ? 0 : Math.sin(jetzt / 2600) * .035 * (e < .5 ? 1 : .4); u.uhr.rotation.set(w('rx') + dreh.x, w('ry') + dreh.y + atem, w('rz'));
    for (const k in G) { const g = G[k]; if (g.userData.weg === undefined || k === 'band') continue; const rueck = k === 'boden' || k === 'bruecken'; let zz = g.userData.weg * klemme(e, 0, 1); if (e > 1) { const q = (e - 1) / .7; if (rueck) zz = mix(zz, -190, q * q); else if (['glas', 'luenette', 'zeiger', 'blatt'].includes(k)) zz *= 1 - q; else zz *= 1 - q; } g.position.z = zz; g.visible = !(rueck && e > 1.62); }
    const be = klemme(e * 1.5, 0, 1); G.bandOben.position.y = be * 90; G.bandUnten.position.y = be * -90; G.band.visible = be < .98;
    if (a.m) { const m = Math.round(w('m') * 100), k = `linear-gradient(#000 ${m - 8}%, #0000 ${m}%)`; if (k !== maske) cv.style.maskImage = cv.style.webkitMaskImage = maske = k; } else if (maske) cv.style.maskImage = cv.style.webkitMaskImage = maske = '';
    const f = klemme(p > 3 && p < 5 ? 1 - Math.abs(p - 4) : 0, 0, 1);
    // Werk: läuft in Echtzeit, bei der Hemmung achtmal langsamer
    werk += dt * mix(1, .125, f) * (ruhig ? 0 : 1); const schlag = werk * 8, n = Math.floor(schlag), q = schlag - n, ruck = n + klemme((q - .42) / .16, 0, 1), wF = -(ruck / 480) * TAU;
    // Von der Sekunde aus rückwärts und vorwärts durch das Räderwerk, jede Zahnlücke sitzt
    const wT = greif(Z.sekTrieb, wF, Z.klein, 'F', 'T'), wC = greif(Z.kleinTrieb, wT, Z.minute, 'T', 'C'), wB = greif(Z.minutentrieb, wC, Z.feder, 'C', 'B'), wH = greif(Z.sekunde, wF, Z.hemmTrieb, 'F', 'H'); rr.sekunde.rotation.z = wF; rr.klein.rotation.z = wT; rr.minute.rotation.z = wC; rr.feder.rotation.z = wB; rr.hemmung.rotation.z = wH;
    const un = Math.sin((schlag - .5) * Math.PI) * 4.1; rr.unruh.rotation.z = un; if (e > .4 || Math.cos(u.uhr.rotation.y) < .2) u.feder(un); rr.anker.rotation.z = (n % 2 ? 1 : -1) * .15 * (1 - 2 * klemme((q - .42) / .16, 0, 1));
    // Zeiger: echte Zeit
    const d = new Date(), sek = d.getSeconds() + Math.floor(d.getMilliseconds() / 125) / 8, mi = d.getMinutes() + sek / 60, st = d.getHours() % 12 + mi / 60; u.sekunde.rotation.z = -sek / 60 * TAU; u.minute.rotation.z = -mi / 60 * TAU; u.stunde.rotation.z = -st / 12 * TAU;
    const dist = w('d') * Math.max(1, (schmal() ? .47 : 1.5) / ka.aspect); v.set(w('px'), w('py'), 0); ka.position.set(v.x, v.y, dist); ka.lookAt(v.x, v.y, 0); ka.setViewOffset(W, H, -w('x') * W, w('y') * H, W, H); ka.updateProjectionMatrix(); u.uhr.position.set(0, 0, 0);
    if (Math.abs(w('px')) > .01) { v.set(-8.2 * klemme(w('px') / 8.2, 0, 1), -5.8 * klemme(w('px') / 8.2, 0, 1), -3).applyEuler(u.uhr.rotation); ka.position.set(v.x, v.y, dist); ka.lookAt(v.x, v.y, 0); }
    const za = klemme(1 - Math.abs(p - 2) * 6, 0, 1), sm = schmal(); for (const [k, el] of marken) { if (za > 0) { u.uhr.updateMatrixWorld(); const zz = { glas: 5, luenette: 3, zeiger: 2.8, blatt: 2, gehaeuse: 0, platine: 0, raeder: -2.6, bruecken: -5, boden: -6.5 }[k], rad = { zeiger: 12, raeder: 13, bruecken: 15, platine: sm ? 16 : 25, gehaeuse: sm ? 19 : 25.5 }[k] ?? 19; v.set(sm ? -rad : 0, sm ? 0 : rad, zz + G[k].position.z); u.uhr.localToWorld(v); v.project(ka); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; el.style.transform = sm ? `translate(calc(${x}px - 100%), calc(${y}px - 50%))` : `translate(calc(${x}px - 50%), calc(${y}px - 100%))`; } el.style.opacity = za; }
  };
  const bild = t => { requestAnimationFrame(bild); if (document.hidden || !sicht) { letzte = t; return; } stelle(t); r.render(sz, ka); }; requestAnimationFrame(bild);
  $('#bild').onclick = () => { const w0 = 1600; const alt = [W, H, ka.aspect]; r.setPixelRatio(1); r.setSize(w0, w0, false); ka.clearViewOffset(); ka.aspect = 1; const pos = ka.position.clone(); ka.position.set(0, 0, 150); ka.lookAt(0, 0, 0); ka.updateProjectionMatrix(); sz.background = new T.Color('#d2dadd'); u.uhr.rotation.set(-.18, -.32, .04); r.render(sz, ka); cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'achtschlag.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('#meldung').textContent = 'Das Bild deiner Uhr liegt in deinen Downloads.'; }); sz.background = null; ka.position.copy(pos); ka.aspect = alt[2]; messen(); };
  window.__uhr = { u, r, ka, sz };
}
