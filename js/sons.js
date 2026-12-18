/* ==========================================================
   LE SERMENT DES CENDRES — sons et musique
   Les bruitages courants sont fabriqués par le navigateur (aucun fichier).
   Les fichiers sons/*.mp3 (bruitages marquants) et musique/*.mp3 sont
   joués s'ils existent, sinon le jeu reste silencieux pour eux.
   ========================================================== */
(function(){
'use strict';
let ctx = null, maitre = null;
const reglage = (k, def) => { try { const v = localStorage.getItem(k); return v === null ? def : v; } catch(e){ return def; } };
const actifs = () => reglage('serment_sons', 'oui') !== 'non';
const volume = () => +reglage('serment_volume', '0.7');
function audio(){
  if (!actifs()) return null;
  if (!ctx){
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); maitre = ctx.createGain(); maitre.connect(ctx.destination); } catch(e){ return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  maitre.gain.value = volume() * .6;
  return ctx;
}
['pointerdown','keydown','touchstart'].forEach(ev => document.addEventListener(ev, () => { if (ctx && ctx.state === 'suspended') ctx.resume(); }, {passive:true}));

/* --- briques de synthèse --- */
function bruit(duree){
  const c = ctx, n = Math.floor(c.sampleRate * duree), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b; return s;
}
function env(g, t0, a, h, r, v){ g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.setValueAtTime(v, t0 + a + h); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + h + r); }
function souffle(t0, f1, f2, duree, v, type){
  const s = bruit(duree + .05), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type || 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f1, t0); f.frequency.exponentialRampToValueAtTime(f2, t0 + duree);
  s.connect(f); f.connect(g); g.connect(maitre); env(g, t0, .01, duree * .3, duree * .7, v); s.start(t0); s.stop(t0 + duree + .05);
}
function ton(t0, f1, f2, duree, v, forme){
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = forme || 'sine'; o.frequency.setValueAtTime(f1, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + duree);
  o.connect(g); g.connect(maitre); env(g, t0, .005, duree * .2, duree * .8, v); o.start(t0); o.stop(t0 + duree + .05);
}
const RECETTES = {
  lame(t){ souffle(t, 3000, 700, .18, .5, 'highpass'); souffle(t + .06, 1800, 400, .12, .35); ton(t + .08, 180, 90, .12, .25, 'triangle'); },
  griffe(t){ for (let k = 0; k < 3; k++) souffle(t + k * .05, 2500, 900, .07, .35); },
  fleche(t){ souffle(t, 4000, 1500, .14, .25, 'highpass'); ton(t + .15, 220, 120, .08, .35, 'triangle'); souffle(t + .15, 600, 300, .06, .3, 'lowpass'); },
  impact(t){ ton(t, 140, 50, .25, .6, 'sine'); souffle(t, 900, 200, .15, .35, 'lowpass'); },
  marteau(t){ ton(t, 110, 40, .35, .8, 'sine'); souffle(t, 500, 120, .3, .5, 'lowpass'); ton(t, 900, 600, .1, .12, 'square'); },
  rupture(t){ ton(t, 90, 30, .7, .9, 'sine'); souffle(t, 1200, 100, .6, .6, 'lowpass'); ton(t + .05, 440, 880, .35, .15, 'sawtooth'); },
  feu(t){ souffle(t, 300, 1400, .45, .45, 'lowpass'); souffle(t + .1, 2000, 600, .35, .2); },
  glace(t){ [1760, 2349, 2637].forEach((f, k) => ton(t + k * .05, f, f * 1.01, .35, .12, 'triangle')); souffle(t, 6000, 3000, .2, .15, 'highpass'); },
  lumiere(t){ [523, 659, 784, 1047].forEach((f, k) => ton(t + k * .04, f, null, .7, .1, 'sine')); },
  magie(t){ ton(t, 300, 1200, .35, .2, 'sine'); ton(t + .05, 450, 1800, .3, .1, 'triangle'); },
  soin(t){ [523, 659, 784, 1047].forEach((f, k) => ton(t + k * .07, f, null, .35, .12, 'sine')); },
  poison(t){ for (let k = 0; k < 4; k++) ton(t + k * .07, 300 + Math.random() * 300, 150, .1, .12, 'sine'); },
  ombre(t){ ton(t, 120, 70, .6, .3, 'sawtooth'); souffle(t, 400, 150, .6, .2, 'lowpass'); },
  sommeil(t){ ton(t, 660, 440, .5, .1, 'sine'); ton(t + .25, 550, 330, .5, .08, 'sine'); },
  // interface et exploration
  clic(t){ ton(t, 900, 700, .04, .06, 'triangle'); },
  pas(t){ souffle(t, 300, 150, .06, .12, 'lowpass'); },
  porte(t){ ton(t, 140, 90, .5, .18, 'sawtooth'); souffle(t, 700, 300, .45, .15); ton(t + .45, 80, 50, .15, .3, 'sine'); },
  coffre(t){ ton(t, 200, 120, .12, .25, 'triangle'); [1318, 1568, 2093, 1760].forEach((f, k) => ton(t + .12 + k * .06, f, null, .25, .08, 'triangle')); },
  piege(t){ ton(t, 1200, 300, .1, .2, 'square'); souffle(t + .05, 2000, 800, .15, .3, 'highpass'); },
  enigme(t){ [392, 523, 659, 784].forEach((f, k) => ton(t + k * .1, f, null, .5, .12, 'triangle')); ton(t + .45, 98, 60, .7, .35, 'sine'); },
  levier(t){ ton(t, 300, 180, .12, .2, 'square'); ton(t + .1, 90, 60, .15, .25, 'sine'); },
  niveau(t){ [523, 659, 784, 1047, 784, 1047].forEach((f, k) => ton(t + k * .09, f, null, .3, .14, 'triangle')); },
  victoire(t){ [392, 523, 659, 784].forEach((f, k) => ton(t + k * .12, f, null, .5, .14, 'triangle')); },
  defaite(t){ [392, 330, 262, 196].forEach((f, k) => ton(t + k * .18, f, null, .6, .14, 'sine')); }
};
// Bruitages en fichier (sons/xxx.mp3) : ils remplacent la recette du même nom quand ils existent
const fichiers = {}, manquants = new Set();
function jouerFichier(nom){
  if (manquants.has(nom)) return false;
  let a = fichiers[nom];
  if (!a){ a = fichiers[nom] = new Audio(`sons/${nom}.mp3`); a.preload = 'auto'; a.onerror = () => { manquants.add(nom); }; }
  if (a.readyState < 2){ return false; }
  try { const b = a.cloneNode(); b.volume = volume(); b.play().catch(() => {}); return true; } catch(e){ return false; }
}
const FICHIERS_CONNUS = ['dragon', 'porte_crypte', 'chasseur', 'cloche', 'foule', 'marteau_juge', 'gisant', 'grille', 'souffle_veilleur', 'effondrement', 'battement', 'cri_braise', 'cri', 'ruisseau', 'vent_gouffre'];
FICHIERS_CONNUS.forEach(n => { const a = fichiers[n] = new Audio(`sons/${n}.mp3`); a.preload = 'auto'; a.onerror = () => manquants.add(n); });
function jouer(nom, decal){
  if (jouerFichier(nom)) return;
  const c = audio(); if (!c || !RECETTES[nom]) return;
  try { RECETTES[nom](c.currentTime + (decal || 0)); } catch(e){}
}

/* --- Musique : un morceau par ambiance, fondu enchaîné --- */
const SECOURS_MUSIQUE = {gue:'ysmerie', port:'bastion', marais:'puits', col:'sombrecime', brumecombe:'orvane', pierres:'acte3', donjon_eau:'donjon'};
let piste = null, cle = null;
const musiqueActive = () => reglage('serment_musique', 'oui') !== 'non';
function musique(nom){
  if (nom === cle) return;
  cle = nom;
  const ancienne = piste; piste = null;
  if (ancienne) fondu(ancienne, ancienne.volume, 0, 1200, () => ancienne.pause());
  if (!nom || !musiqueActive()) return;
  const a = new Audio(`musique/${nom}.mp3`); a.loop = true; a.volume = 0;
  // nouvelle ambiance pas encore installée : on prend la plus proche
  a.onerror = () => { if (piste !== a) return; piste = null; const s = SECOURS_MUSIQUE[nom]; if (s){ cle = null; musique(s); cle = nom; } };
  piste = a;
  a.play().then(() => fondu(a, 0, volume() * .45, 1500)).catch(() => { /* lecture bloquée tant qu'on n'a pas touché l'écran */
    const relance = () => { if (piste === a) a.play().then(() => fondu(a, 0, volume() * .45, 1500)).catch(() => {}); document.removeEventListener('pointerdown', relance); };
    document.addEventListener('pointerdown', relance);
  });
}
function fondu(a, de, vers, ms, fin){
  const t0 = performance.now();
  const pas = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, de + (vers - de) * k)); if (k < 1) requestAnimationFrame(pas); else if (fin) fin(); };
  pas();
}
// Quelle musique pour quel moment du jeu
function ambiance(S, combat){
  if (!S) return 'titre';
  if (combat) return combat.boss ? 'boss' : 'combat';
  const sc = S.scene || '';
  if (sc === 'plateau' && S.explo){ return {caves:'donjon', catacombes:'donjon', engloutie:'forge', puits:'puits', galeries:'forge', fort_corbeaux:'col', crypte_silence:'pierres',
    tour_noyee:'donjon_eau', grottes_maree:'donjon_eau', scriptorium:'donjon_eau', crypte_aube:'donjon', egouts:'donjon'}[String(S.explo.id).split('~')[0]] || 'donjon'; }
  if (/^gue/.test(sc)) return 'gue';
  if (/^port/.test(sc)) return 'port';
  if (/^(marais|tn_)/.test(sc)) return 'marais';
  if (/^(col|fc_|grisemine|gr_|gg_)/.test(sc)) return 'col';
  if (/^(brumecombe|br_|sc_|sanctuaire|sa_)/.test(sc)) return 'brumecombe';
  if (/^(egouts|eg_)/.test(sc)) return 'orvane';
  if (/^(pierres|pi_|cs_)/.test(sc)) return 'pierres';
  if (/^p2_|proces|confront/.test(sc)) return 'proces';
  if (/^a3_|^fin_/.test(sc)) return 'acte3';
  if (/^o_|orvane|haute/.test(sc)) return 'orvane';
  if (/^y_|sylve|lysandre/.test(sc)) return 'ysmerie';
  if (/^s_|^f2_|varkhal|forge/.test(sc)) return 'sombrecime';
  if (sc === 'carte' && S.explo) return {haute_ferre:'orvane', sylve:'ysmerie', varkhal:'sombrecime', terres_grises:'acte3'}[S.explo.id] || 'bastion';
  return 'bastion';
}
// Bruitages marquants joués à l'entrée de certaines scènes
const SCENES = {
  c_ysgarath:'dragon', a3_fond:'souffle_veilleur', vision:'dragon', a3_boss_avant:'dragon',
  o_descente:'porte_crypte', c_sortir:'porte_crypte', r_escalier:'grille', f2_sanctuaire:'grille',
  chasseur_avant:'chasseur', c_chasseur:'chasseur', f2_chasseur:'chasseur', a3_chasseur_combat:'chasseur',
  aube:'cloche', jour8_force:'cloche', p2_arrivee:'foule', p2_verdict:'marteau_juge',
  r_ossuaire:'gisant', a3_boss_vaincu:'effondrement', s_revolte:'effondrement',
  y_arbre:'battement', y_coeur:'battement', f2_nid:'cri_braise', a3_nids:'cri_braise',
  nuit:'cri', f_source:'ruisseau', a3_puits:'vent_gouffre', a3_bord_terres:'vent_gouffre',
  gue:'ruisseau', marais:'vent_gouffre', pi_chant:'battement', br_aubin:'cloche', tn_dame:'cri', gg_vouivre:'dragon', cs_muet:'vent_gouffre', col:'vent_gouffre'
};
let derniereScene = null;
window.Sons = {
  scene(id){ if (id === derniereScene) return; derniereScene = id; if (SCENES[id]) setTimeout(() => jouer(SCENES[id]), 250); },
  jouer,
  fx(type, crit){ jouer(type); if (crit) jouer('impact', .05); },
  musique, ambiance,
  attenuer(on){ if (piste) fondu(piste, piste.volume, on ? volume() * .08 : volume() * .45, 600); },
  reglages(){ return {sons: actifs(), musique: musiqueActive(), volume: volume()}; },
  basculer(k){ try { const cle2 = k === 'musique' ? 'serment_musique' : 'serment_sons'; localStorage.setItem(cle2, reglage(cle2, 'oui') === 'non' ? 'oui' : 'non'); } catch(e){} if (k === 'musique'){ const c2 = cle; cle = null; musique(musiqueActive() ? c2 : null); } },
  volume(v){ try { localStorage.setItem('serment_volume', String(v)); } catch(e){} if (piste) piste.volume = v * .45; }
};
})();
