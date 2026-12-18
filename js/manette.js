/* ==========================================================
   LE SERMENT DES CENDRES — manette (Xbox / XInput, PlayStation, 8BitDo…)
   Tout le jeu se joue à la manette :
     Stick gauche / croix : se déplacer (plateau) ou passer d'un bouton à l'autre
     A : valider · B : retour, annuler · X : fouiller · Y : carnet
     LB / RB : bouton précédent / suivant (sur le plateau : les boutons de la page)
     LT / RT : zoom − / + · stick droit : faire défiler le texte
     Select : carte du donjon (sur le plateau), sinon progression · Start : menu
   Le clavier marche aussi : flèches, Entrée, Échap, M pour la carte.
   ========================================================== */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const CLIQUABLE = 'button, input:not([type=hidden]), select, textarea, a[href], [onclick], [data-pad]';
let actif = false, courant = null, signature = null, panneau = false;
const dernier = {}; let stickT = 0, stickDir = null, stickRelache = null, alerte = false;

const S = () => window.Jeu && window.Jeu.S;
const enCombat = () => !!(window.Jeu && window.Jeu.enCombat && window.Jeu.enCombat());
const ouvert = id => { const e = document.getElementById(id); return e && !e.hidden && e.style.display !== 'none'; };
const surPlateau = () => { const s = S(); return !!(s && s.scene === 'plateau' && !enCombat() && !racine()); };

/* ---------- Ce que la manette peut atteindre ---------- */
function racine(){
  if (ouvert('clavier')) return $('#clavier');
  if (ouvert('cine')) return $('#cine');
  if (ouvert('des')) return $('#des');
  if (ouvert('modale')) return $('#modale');
  return null;
}
function visible(e){
  if (!e.isConnected) return false;
  const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
  const st = getComputedStyle(e); return st.visibility !== 'hidden' && st.display !== 'none' && st.pointerEvents !== 'none';
}
function cibles(){
  const r = racine();
  let l;
  if (r) l = $$(CLIQUABLE, r);
  else if (enCombat()){
    const vis = $$('.unite.cible').filter(visible);
    if (vis.length) return vis;
    l = $$(CLIQUABLE, $('#vue'));
  } else {
    l = [...$$(CLIQUABLE, $('#hud')), ...$$(CLIQUABLE, $('#vue'))];
  }
  l = l.filter(e => !e.disabled && !e.closest('.plateau') && visible(e));
  // un élément cliquable rangé dans un autre ne compte pas deux fois
  return l.filter(e => !l.some(p => p !== e && p.contains(e)));
}
const sig = e => e ? (e.dataset.t ? 'touche:' + e.dataset.t : (e.getAttribute('onclick') || '') + '|' + (e.id || '') + '|' + e.textContent.trim().slice(0, 40)) : null;
function parDefaut(l){
  if (surPlateau() && !panneau) return null;
  const pref = l.find(e => e.matches('#cine button, #des button, #clavier .touche, .commandes button, #modale .choix button, #vue .choix button, #vue .gros, #vue .lieu.ici, .fin-combat button'));
  return pref || l.find(e => !e.classList.contains('ferme')) || l[0] || null;
}
function marquer(){
  $$('.pad-focus').forEach(e => e.classList.remove('pad-focus'));
  if (!actif) return;
  const l = cibles();
  if (!courant || !l.includes(courant)){
    courant = (signature && l.find(e => sig(e) === signature)) || parDefaut(l);
  }
  if (!courant) return;
  courant.classList.add('pad-focus'); signature = sig(courant);
  try { courant.scrollIntoView({block:'nearest', inline:'nearest'}); } catch(e){}
}
function choisir(e){ courant = e; signature = sig(e); marquer(); if (window.Sons) window.Sons.jouer('clic'); }

/* Navigation dans l'espace : on va vers le bouton le plus proche dans la direction donnée */
function direction(dx, dy){
  const l = cibles(); if (!l.length) return;
  if (!courant || !l.includes(courant)){ courant = null; marquer(); if (!courant) choisir(l[0]); return; }
  const a = courant.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let best = null, bs = Infinity;
  for (const e of l){
    if (e === courant) continue;
    const b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
    // distance au bord le plus proche dans l'axe, pour que les grandes cartes se comportent bien
    const vx = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : 0;
    const vy = dy ? (dy > 0 ? b.top - a.bottom : a.top - b.bottom) : 0;
    const along = dx ? (bx - ax) * dx : (by - ay) * dy;
    if (along <= 2) continue;
    const ecart = dx ? Math.max(0, Math.abs(by - ay) - (a.height + b.height) / 2) : Math.max(0, Math.abs(bx - ax) - (a.width + b.width) / 2);
    const s = Math.max(0, dx ? vx : vy) + along * .2 + ecart * 3;
    if (s < bs){ bs = s; best = e; }
  }
  if (best) choisir(best);
  else lineaire(dx + dy > 0 ? 1 : -1);
}
function lineaire(d){
  const l = cibles(); if (!l.length) return;
  const i = l.indexOf(courant);
  choisir(l[i < 0 ? 0 : (i + d + l.length) % l.length]);
}

/* ---------- Actions ---------- */
const libre = () => !!(window.Explo && window.Explo.libre && window.Explo.libre());
function valider(){
  if (surPlateau() && !panneau){ if (libre()) return window.Explo._agir(); panneau = true; courant = null; marquer(); return; }
  const l = cibles();
  if (!courant || !l.includes(courant)){ marquer(); return; }
  const el = courant;
  if (el.matches('input[type=text], input:not([type]), textarea')) return ouvrirClavier(el);
  if (el.tagName === 'SELECT'){ el.selectedIndex = (el.selectedIndex + 1) % el.options.length; el.dispatchEvent(new Event('change', {bubbles:true})); return; }
  el.click();
  if (window.Sons) window.Sons.jouer('clic');
  setTimeout(marquer, 80); setTimeout(marquer, 400);
}
function retour(){
  if (ouvert('clavier')) return fermerClavier(false);
  if (ouvert('cine')){ const b = $('#cine button'); if (b) b.click(); return; }
  if (ouvert('des')){ const b = $('#desok'); if (b && getComputedStyle(b).visibility !== 'hidden') b.click(); return; }
  if (ouvert('modale')){ window.Jeu.fermer(); setTimeout(marquer, 60); return; }
  if (enCombat()){ window.Jeu._annuler && window.Jeu._annuler(); setTimeout(marquer, 60); return; }
  if (panneau){ panneau = false; courant = null; marquer(); return; }
}
function pas(dx, dy){
  if (surPlateau() && !panneau && libre()) return;   // le déplacement libre lit la manette lui-même
  if (surPlateau() && !panneau){
    const s = S(), P = s.plateaux[s.explo.id];
    window.Explo._clic(P.x + dx, P.y + dy);
    return;
  }
  if (surPlateau() && panneau && (dx || dy)){
    // depuis les boutons, une direction sans voisin ramène sur le plateau
    const avant = courant; direction(dx, dy);
    if (courant === avant){ panneau = false; courant = null; marquer(); }
    return;
  }
  direction(dx, dy);
}
function presse(b){
  const etaitActif = actif; actif = true;
  if (!etaitActif && !surPlateau()){ marquer(); if (/HAUT|BAS|GAUCHE|DROITE/.test(b)) return; }
  const s = S();
  switch (b){
    case 'A': return valider();
    case 'B':
      if (surPlateau() && !panneau) return window.Jeu.carnet('equipe');
      return retour();
    case 'X':
      if (ouvert('clavier')) return toucheClavier('⌫');
      if (surPlateau()) window.Explo._fouiller(); return;
    case 'Y':
      if (ouvert('clavier')) return toucheClavier(' ');
      if (ouvert('modale')){ window.Jeu.fermer(); return; }
      if (s && !['creation','titre'].includes(s.scene) && !enCombat() && !racine()) window.Jeu.carnet(); return;
    case 'START':
      if (ouvert('clavier')) return fermerClavier(true);
      if (ouvert('modale')){ window.Jeu.fermer(); return; }
      if (s && !['creation','titre'].includes(s.scene) && !enCombat()) window.Jeu.menu(); return;
    case 'SELECT':
      if (surPlateau()) return window.Explo._carte();
      if (ouvert('modale')){ window.Jeu.fermer(); return; }
      if (s && s.vocation && !enCombat() && window.Progression) window.Progression.ecran(); return;
    case 'LB':
      if (surPlateau() && !panneau) return window.Explo._repos();
      return lineaire(-1);
    case 'RB':
      if (ouvert('modale') && $('#modale .progression, #modale [data-progression]')){ window.Jeu.fermer(); return; }
      if (s && s.vocation && !enCombat() && !racine() && window.Progression) return window.Progression.ecran();
      return lineaire(1);
    case 'LT': if (surPlateau()) window.Explo._zoom(-1); return;
    case 'RT': if (surPlateau()) window.Explo._zoom(1); return;
    case 'L3': case 'R3': if (surPlateau()) window.Explo._vueEntiere(); return;
    case 'HAUT': return pas(0, -1);
    case 'BAS': return pas(0, 1);
    case 'GAUCHE': return pas(-1, 0);
    case 'DROITE': return pas(1, 0);
  }
}

/* ---------- Clavier virtuel pour écrire son nom ---------- */
let champ = null, tampon = '';
const TOUCHES = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBNÉÈ\'-', ['Maj', 'Espace', '⌫', 'OK']];
let majuscules = true;
function ouvrirClavier(el){
  champ = el; tampon = el.value || '';
  let c = $('#clavier');
  if (!c){ c = document.createElement('div'); c.id = 'clavier'; document.body.appendChild(c); }
  c.hidden = false; dessinerClavier();
  courant = null; signature = null; marquer();
}
function dessinerClavier(){
  const c = $('#clavier');
  const lignes = TOUCHES.map(l => `<div class="ligne">${(typeof l === 'string' ? l.split('') : l).map(t => {
    const aff = t.length === 1 ? (majuscules ? t : t.toLowerCase()) : t;
    return `<button class="touche ${t.length > 1 ? 'large' : ''}" data-t="${t}" onclick="Manette._t(this.dataset.t)">${aff}</button>`; }).join('')}</div>`).join('');
  c.innerHTML = `<div class="clavier-boite"><div class="clavier-champ">${tampon.replace(/</g,'&lt;') || '<i>…</i>'}<span class="curseur">|</span></div>${lignes}
    <div class="clavier-aide">A : lettre · X : effacer · Y : espace · Start : valider · B : annuler</div></div>`;
}
function toucheClavier(t){
  if (t === 'OK') return fermerClavier(true);
  if (t === 'Maj'){ majuscules = !majuscules; }
  else if (t === '⌫') tampon = tampon.slice(0, -1);
  else if (t === 'Espace' || t === ' ') tampon += ' ';
  else if (tampon.length < 24){ tampon += majuscules ? t : t.toLowerCase(); if (majuscules && tampon.length === 1) majuscules = false; }
  const s = signature; dessinerClavier(); signature = s; courant = null; marquer();
}
function fermerClavier(ok){
  const c = $('#clavier'); if (c) c.hidden = true;
  if (ok && champ){ champ.value = tampon; champ.dispatchEvent(new Event('input', {bubbles:true})); }
  const el = champ; champ = null; courant = el && el.isConnected ? el : null; signature = null;
  setTimeout(() => { if (ok) direction(0, 1); else marquer(); }, 30);
}

/* ---------- Lecture de la manette ---------- */
const BOUTONS = {0:'A', 1:'B', 2:'X', 3:'Y', 4:'LB', 5:'RB', 6:'LT', 7:'RT', 8:'SELECT', 9:'START', 10:'L3', 11:'R3', 12:'HAUT', 13:'BAS', 14:'GAUCHE', 15:'DROITE'};
function lirePads(){
  try { return navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected !== false) : []; }
  catch(e){
    if (!alerte){ alerte = true; if (window.Jeu && window.Jeu.toast) window.Jeu.toast('Cette page n\'a pas le droit de lire la manette. Ouvrez le jeu téléchargé (index.html) pour jouer à la manette.'); }
    return [];
  }
}
/* Disposition personnalisée (Menu > Tester la manette > Configurer) pour les manettes non standard */
function carteBoutons(p){
  let perso = null; try { perso = JSON.parse(localStorage.getItem('serment_pad_map') || 'null'); } catch(e){}
  if (perso && perso.id === p.id) return perso.b;
  return BOUTONS;
}
// croix codée comme un « chapeau » sur un axe (manettes DirectInput)
function chapeau(p){
  if (p.mapping === 'standard') return null;
  if (p.axes.length < 10) return null;
  { const i = 9; const v = p.axes[i]; if (Math.abs(v) > 1.05) return null;
    if (v < -.85) return 'HAUT'; if (v > -.55 && v < -.3) return 'DROITE'; if (v > .0 && v < .3) return 'BAS'; if (v > .55 && v < .85) return 'GAUCHE';
  }
  return null;
}
let derniereVue = '';
function boucle(){
  if (window.Jeu && window.Jeu._cfg){ requestAnimationFrame(boucle); return; }   // configuration en cours
  try {
    const pads = lirePads(), now = performance.now();
    // la première manette où l'on appuie sur quelque chose
    const p = pads.find(p => p.buttons.some(b => b && (b.pressed || b.value > .5)) || p.axes.some(a => Math.abs(a) > .5)) || pads[0];
    document.body.classList.toggle('avec-manette', !!p);
    if (p){
      const BT = carteBoutons(p);
      const ch = chapeau(p);
      ['HAUT','BAS','GAUCHE','DROITE'].forEach(k => { if (ch === k && !dernier['h' + k]){ dernier['h' + k] = now; presse(k); } else if (ch === k && now - dernier['h' + k] > 320){ dernier['h' + k] = now - 200; presse(k); } else if (ch !== k) dernier['h' + k] = 0; });
      for (const i in BT){
        const bt = p.buttons[i]; if (!bt) continue;
        const v = bt.pressed || bt.value > .5, k = BT[i];
        if (v) derniereVue = k + ' (bouton ' + i + ')';
        if (v && !dernier[k]){ dernier[k] = now; presse(k); }
        else if (v && /HAUT|BAS|GAUCHE|DROITE/.test(k) && now - dernier[k] > 320){ dernier[k] = now - 200; presse(k); }
        else if (!v) dernier[k] = 0;
      }
      // stick gauche, avec répétition
      // stick gauche dans les menus : il faut le pousser franchement, et le relâcher remet à zéro
      // (évite les mouvements fantômes quand le stick revient au centre ou passe en diagonale)
      const ax = modeStick() === 'off' ? 0 : (p.axes[0] || 0), ay = modeStick() === 'off' ? 0 : (p.axes[1] || 0);
      const comp = d => ({DROITE: ax, GAUCHE: -ax, BAS: ay, HAUT: -ay})[d];
      let dir = null;
      if (stickDir && comp(stickDir) > .35) dir = stickDir;
      else if (Math.hypot(ax, ay) > .65){
        if (Math.abs(ax) > Math.abs(ay) * 1.4) dir = ax > 0 ? 'DROITE' : 'GAUCHE';
        else if (Math.abs(ay) > Math.abs(ax) * 1.4) dir = ay > 0 ? 'BAS' : 'HAUT';
      }
      if (dir && !(surPlateau() && !panneau && libre())){
        if (dir !== stickDir){
          const oppose = {DROITE:'GAUCHE', GAUCHE:'DROITE', HAUT:'BAS', BAS:'HAUT'}[dir];
          if (!(stickRelache && stickRelache.d === oppose && now - stickRelache.t < 220)){ stickDir = dir; stickT = now + 380; presse(dir); }
        }
        else if (now > stickT){ stickT = now + 200; presse(dir); }
      } else { if (stickDir) stickRelache = {d: stickDir, t: now}; stickDir = null; }
      // stick droit : défilement
      const ry = p.axes[3] || 0, rx = p.axes[2] || 0;
      if (Math.abs(ry) > .25 || Math.abs(rx) > .25) defiler(rx * 18, ry * 22);
    }
  } catch(e){ console.error(e); }
  requestAnimationFrame(boucle);
}
function defiler(dx, dy){
  const r = racine();
  const cands = r ? [r, ...$$('*', r)] : [...$$('#vue .page'), $('#vue'), document.scrollingElement];
  const el = cands.find(e => e && e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) || (r ? r : document.scrollingElement);
  el.scrollBy(dx, dy);
}
window.addEventListener('gamepadconnected', e => {
  actif = true;
  if (window.Jeu && window.Jeu.toast) window.Jeu.toast('Manette connectée. A valider · B retour · X fouiller · Y carnet · Select carte · Start menu.');
  marquer();
});
requestAnimationFrame(boucle);

/* ---------- Clavier physique hors plateau ---------- */
document.addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && !['Enter','Escape','ArrowDown','ArrowUp'].includes(e.key)) return;
  if ((e.key === 'm' || e.key === 'M') && surPlateau()){ e.preventDefault(); window.Explo._carte(); return; }
  if (surPlateau() && !panneau) return; // le plateau gère ses flèches
  if (e.key === 'Escape'){ actif = true; retour(); return; }
  const D = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[e.key];
  if (D){
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) e.target.blur();
    e.preventDefault(); if (!actif){ actif = true; marquer(); return; } direction(D[0], D[1]); return;
  }
  if (e.key === 'Enter' && actif && courant && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))){ e.preventDefault(); valider(); }
});
document.addEventListener('pointerdown', e => { if (actif && !e.target.closest('#clavier')){ actif = false; panneau = false; marquer(); } }, {passive:true});
// Le jeu redessine souvent l'écran : on replace le repère après chaque changement
const obs = new MutationObserver(() => { if (actif) { clearTimeout(obs.t); obs.t = setTimeout(marquer, 40); } });
window.addEventListener('DOMContentLoaded', () => obs.observe(document.body, {childList:true, subtree:true}));
if (document.body) obs.observe(document.body, {childList:true, subtree:true});

let dirStick = null;
function modeStick(){ try { return localStorage.getItem('serment_stick') || 'croix'; } catch(e){ return 'croix'; } }
function vecteur(){
  if (panneau || racine()) return {x: 0, y: 0};
  const pads = lirePads(); if (!pads.length) return {x: 0, y: 0};
  const p = pads.find(p => p.axes.some(a => Math.abs(a) > .3 && Math.abs(a) <= 1) || p.buttons.some(b => b && b.pressed)) || pads[0];
  let x = p.axes[0] || 0, y = p.axes[1] || 0;
  const mode = modeStick();
  if (mode === 'off'){ x = 0; y = 0; }
  else if (mode === 'croix'){
    // le stick se comporte comme la croix : 4 directions franches, avec une marge pour ne pas sauter d'une à l'autre
    const ax = Math.abs(x), ay = Math.abs(y), m = Math.max(ax, ay);
    let d = dirStick;
    if (m < .35) d = null;
    else if (!d && m > .55) d = ax > ay ? (x > 0 ? 'D' : 'G') : (y > 0 ? 'B' : 'H');
    else if (d && ((d === 'D' || d === 'G') ? ay > ax * 1.6 : ax > ay * 1.6)) d = ax > ay ? (x > 0 ? 'D' : 'G') : (y > 0 ? 'B' : 'H');
    else if (d === 'D' && x < -.35 || d === 'G' && x > .35 || d === 'B' && y < -.35 || d === 'H' && y > .35) d = null;
    dirStick = d;
    x = d === 'D' ? 1 : d === 'G' ? -1 : 0; y = d === 'B' ? 1 : d === 'H' ? -1 : 0;
  } else {
    const m = Math.hypot(x, y), mort = .24;
    if (m < mort){ x = 0; y = 0; } else { const k = Math.min(1, (m - mort) / (.9 - mort)) / m; x *= k; y *= k; }
  }
  const BT = carteBoutons(p), ch = chapeau(p);
  const appui = n => ch === n || Object.keys(BT).some(i => BT[i] === n && p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5));
  if (appui('GAUCHE')) x = -1; if (appui('DROITE')) x = 1; if (appui('HAUT')) y = -1; if (appui('BAS')) y = 1;
  return {x, y};
}
window.Manette = { BOUTONS, vecteur, get panneau(){ return panneau; }, get derniere(){ return derniereVue; }, focus(){ if (actif) setTimeout(marquer, 30); }, presse, _t: toucheClavier, get actif(){ return actif; } };
})();
