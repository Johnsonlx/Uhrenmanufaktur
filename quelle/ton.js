/** Gemeinsamer Tonausgang. Auf dem iPhone zählt berechneter Ton sonst als Bedienton und bleibt bei Stummschalter still. Ein lautloses Musikstück meldet die Seite als Wiedergabe an. */
let ac, aus, still, laeuft = 0;
export const ausgang = () => {
  if (!ac) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
    ac = new (window.AudioContext || window.webkitAudioContext)(); aus = ac.createDynamicsCompressor(); aus.threshold.value = -16; aus.knee.value = 14; aus.ratio.value = 5; aus.attack.value = .002; aus.release.value = .16; const g = ac.createGain(); g.gain.value = 1.05; aus.connect(g).connect(ac.destination);
    still = new Audio('bilder/stille.wav'); still.loop = true; still.setAttribute('playsinline', '');
    const wecke = () => { if (laeuft && ac.state !== 'running') ac.resume().catch(() => { }); }; document.addEventListener('visibilitychange', () => { if (!laeuft) return; if (document.hidden) { still.pause(); ac.suspend(); } else { still.play().catch(() => { }); ac.resume(); } }); ac.addEventListener('statechange', () => { if (!document.hidden) setTimeout(wecke, 250); }); addEventListener('pointerdown', wecke); }
  return { ac, aus }; };
/** Muss direkt im Klick aufgerufen werden. Liefert false, wenn der Browser keinen Ton freigibt. */
export const an = async () => { ausgang(); laeuft++; const p = still.play(); if (p) p.catch(() => { }); await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 800))]); return ac.state === 'running'; };
export const abschalten = () => { laeuft = Math.max(0, laeuft - 1); if (!laeuft) still?.pause(); };
