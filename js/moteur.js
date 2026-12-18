/* ==========================================================
   LE SERMENT DES CENDRES — moteur
   Toutes les modifications de l'état passent par les fonctions
   du moteur (Jeu.*), pour pouvoir plus tard synchroniser une
   partie à plusieurs (mode Salle) sans réécrire le jeu.
   ========================================================== */
(function(){
'use strict';

const CLE_SAUVEGARDE = 'serment_cendres_v1';
const STATN = {FOR:'Force', AGI:'Agilité', ESP:'Esprit', CHA:'Charisme', PER:'Perception'};
const $ = s => document.querySelector(s);
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// Les données du contenu (scènes, preuves, etc.) sont fournies par prologue.js
const D = window.DONNEES = window.DONNEES || {};

let S = null;          // état de la partie (sauvegardé)
let C = null;          // combat en cours (non sauvegardé)
let choixVisibles = [];

/* ---------------- Outils de texte ---------------- */
function hashTexte(s){ let x = 5381; for (const ch of s){ x = (Math.imul(x, 33) ^ ch.codePointAt(0)) >>> 0; } return x.toString(16).padStart(8, '0'); }
const T = {
  P: (...ps) => ps.filter(Boolean).map(p => `<p>${p}</p>`).join(''),
  dit: (qui, txt) => {
    const id = hashTexte(txt), v = D.VOIX && D.VOIX[id];
    return `<p class="say"${v ? ` data-voix="${v}"` : ''}><b>${qui}</b>${v ? ` <button class="voix-btn" onclick="Jeu._jouer(this)" title="Écouter">▶</button>` : ''} — « ${txt} »</p>`;
  },
  note: txt => `<p class="note">${txt}</p>`
};

/* ---------------- Illustrations ---------------- */
function teinte(s){ let h = 0; for (const c of s) h = (h*31 + c.charCodeAt(0)) % 360; return h; }
const estPerso = c => /^(portraits|ennemis)\//.test(c || '');
const estObjet = c => /^objets\//.test(c || '');
/* Image d'un personnage : version détourée (webp transparent) si elle existe, sinon l'aquarelle d'origine en fondu. */
const imgPerso = (c, extra) => `<img src="img/detoure/${c}.webp" alt="" ${extra||''} onerror="Jeu._persoErr(this,'${c}')">`;
function persoErr(el, c){
  el.onerror = () => {
    const s = D.IMG_SECOURS && D.IMG_SECOURS[c];   // image pas encore générée : un personnage proche, ou rien
    if (s && !el.dataset.secours){ el.dataset.secours = 1; el.classList.remove('vignette'); el.onerror = () => { el.onerror = () => { el.parentNode && el.parentNode.classList.add('missing'); el.remove(); }; el.src = `img/${s}.jpg`; el.classList.add('vignette'); }; el.src = `img/detoure/${s}.webp`; return; }
    el.parentNode && el.parentNode.classList.add('missing'); el.remove();
  };
  el.src = `img/${c}.jpg`; el.classList.add('vignette');
}
function art(chemin, cls){
  if (!chemin) return '';
  if (estPerso(chemin)) return `<div class="art detoure ${cls||''}" style="--h:${teinte(chemin)}">${imgPerso(chemin)}<span class="todo">img/${chemin}.jpg</span></div>`;
  return `<div class="art ${cls||'scene'}" style="--h:${teinte(chemin)}">`+
    `<img src="img/${chemin}.jpg" alt="" onerror="Jeu._imgErr(this)">`+
    `<span class="todo">Image à générer :<br>img/${chemin}.jpg</span></div>`;
}
/* Décor plein écran, derrière tout le jeu */
let decorCourant = null;
function fond(chemin, sombre){
  document.body.classList.toggle('sombre', !!sombre);
  const f = $('#fond'); if (!f || !chemin || chemin === decorCourant) return;
  decorCourant = chemin; if (S) S.decor = chemin;
  if (window.Cine) window.Cine.fond(chemin);
  const im = new Image();
  im.onload = () => { if (decorCourant !== chemin) return; f.style.backgroundImage = `url("img/${chemin}.jpg")`; f.dataset.manque = ''; };
  im.onerror = () => {
    if (decorCourant !== chemin) return;
    const s = D.IMG_SECOURS && D.IMG_SECOURS[chemin];
    if (s && !im.dataset.s){ im.dataset.s = 1; im.onload = () => { if (decorCourant !== chemin) return; f.style.backgroundImage = `url("img/${s}.jpg")`; f.dataset.manque = ''; }; im.src = `img/${s}.jpg`; return; }
    f.style.backgroundImage = ''; f.dataset.manque = `Décor à générer : img/${chemin}.jpg`;
  };
  im.src = `img/${chemin}.jpg`;
}
/* Mise en page « livre » : le décor occupe l'écran, le personnage est détouré à gauche, le texte à droite */
function livre(chemin, page){
  if (chemin && !estPerso(chemin) && !estObjet(chemin)) fond(chemin);
  else fond(decorCourant || (S && S.decor) || 'lieux/bastion_exterieur');
  let fig = '';
  if (estPerso(chemin)) fig = `<div class="figure perso">${imgPerso(chemin)}</div>`;
  else if (estObjet(chemin)) fig = `<div class="figure objet"><img class="vignette" src="img/${chemin}.jpg" alt="" onerror="this.remove()"></div>`;
  return `<div class="livre"><div class="figure-zone">${fig}</div><div class="page">${page}</div></div>`;
}
function imgErr(el){
  if (!el.dataset.essai){ el.dataset.essai = 'png'; el.src = el.src.replace(/\.jpg$/, '.png'); return; }
  el.parentNode.classList.add('missing'); el.remove();
}

/* ---------------- État ---------------- */
function nouvelEtat(){
  return {
    v:1, scene:'creation', nom:'', origine:null, vocation:null,
    stats:{FOR:1, AGI:1, ESP:1, CHA:1, PER:1},
    niv:1, xp:0, pv:0, ps:0,
    arme:'epee_grise', inv:{potion:2, ecaille:0, antidote:1, onguent:0, sels:0, elixir:0, grande_potion:0, panacee:0}, or:0,
    pouvoirs:[], pointsStats:0, pointsPouvoir:0, etats:{},
    allie:null, equipe:[], allies:{}, loy:{}, rep:{},
    jour:1, moment:'soir', usageEl:{},
    preuves:[], codex:[], drap:{}, temps:'',
    donjon:{pos:'entree', vues:{entree:true}, faites:{}},
    interro:{reste:3, faits:{}},
    tmp:null
  };
}
function derive(){
  const st = S.stats, a = D.ARMES[S.arme];
  const b = window.Compagnons ? window.Compagnons.bonus('heros') : {};   // talisman
  return {
    pvMax: 20 + st.FOR*3 + (S.niv-1)*6 + (b.pv || 0),
    psMax: 6 + st.ESP*2 + (S.niv-1)*2 + (b.ps || 0),
    atk: 2 + Math.max(st.FOR, st.AGI) + a.atk + (S.niv - 1) + (b.atk || 0),
    def: 2 + Math.floor(st.FOR/2) + Math.floor((S.niv - 1) / 2) + (b.def || 0),
    agi: st.AGI + (b.agi || 0), esp: st.ESP + (b.esp || 0), crit: .05 + st.PER * .02 + (b.crit || 0)
  };
}
function migrer(s){
  if (!s) return s;
  if (!s.reserve) s.reserve = [];
  if (!s.cartes) s.cartes = {};
  if (!s.plateaux) s.plateaux = {};
  if (!s.nouvelles) s.nouvelles = [];
  if (!s.equipe) s.equipe = s.allie ? [s.allie] : [];
  if (s.or == null) s.or = 0;
  if (!s.rep) s.rep = {};
  if (!s.usageEl) s.usageEl = {};
  Object.keys(D.OBJETS_COMBAT || {}).forEach(k => { if (s.inv && s.inv[k] == null) s.inv[k] = 0; });
  if (!s.pouvoirs) s.pouvoirs = [];
  if (s.pointsStats == null){ s.pointsStats = Math.max(0, (s.niv || 1) - 1) * 2; s.pointsPouvoir = Math.max(0, (s.niv || 1) - 1); }
  if (!s.etats) s.etats = {};
  if (!s.jour) s.jour = 2;
  for (const k in D.ALLIES){ if (!s.allies[k]) s.allies[k] = {pv:D.ALLIES[k].pvMax, ps:D.ALLIES[k].psMax}; if (s.loy[k] == null) s.loy[k] = 40; }
  return s;
}
function sauver(){ try { localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(S)); } catch(e){} }
function charger(){ try { const r = localStorage.getItem(CLE_SAUVEGARDE); return r ? migrer(JSON.parse(r)) : null; } catch(e){ return null; } }

/* ---------------- Actions sur l'état ---------------- */
function drapeau(k, v){ S.drap[k] = (v === undefined ? true : v); }
function a(k){ return !!S.drap[k]; }
function aPreuve(id){ return S.preuves.includes(id); }
function ajoutePreuve(id){
  if (aPreuve(id)) return;
  S.preuves.push(id); toast(`Nouvelle preuve : <b>${D.PREUVES[id].n}</b>`);
}
function ajouteCodex(id){
  if (S.codex.includes(id)) return;
  S.codex.push(id); toast(`Codex : <b>${D.CODEX[id].n}</b>`);
}
function loyaute(qui, n){
  S.loy[qui] = Math.max(0, Math.min(100, (S.loy[qui]||40) + n));
  const nom = D.ALLIES[qui].court;
  toast(n > 0 ? `${nom} apprécie.` : `${nom} n'apprécie pas.`);
}
function blesse(n){ S.pv = Math.max(1, S.pv - n); toast(`Vous perdez ${n} points de vie.`); majHud(); }
function soigne(n){ S.pv = Math.min(derive().pvMax, S.pv + n); majHud(); }
function gagneXp(n){
  S.xp += n;
  const seuils = D.SEUILS_NIVEAU;
  while (S.niv < seuils.length && S.xp >= seuils[S.niv]){
    S.niv++; const d = derive(); S.pv = d.pvMax; S.ps = d.psMax;
    S.pointsStats = (S.pointsStats || 0) + (D.POINTS_PAR_NIVEAU || 2); S.pointsPouvoir = (S.pointsPouvoir || 0) + 1;
    toast(`<b>Niveau ${S.niv} !</b> Points de vie et Souffle au maximum. Ouvrez « Niveau » en haut de l'écran pour répartir vos points et choisir un pouvoir.`);
    if (window.Sons) window.Sons.jouer('niveau');
  }
}
const MOMENTS = ['matin','soir'];
function horloge(jour, moment){
  const avant = S.jour * 2 + MOMENTS.indexOf(S.moment || 'matin');
  S.jour = jour; S.moment = moment;
  S.temps = `Jour ${jour} — ${moment === 'matin' ? 'le matin' : 'le soir'}`;
  const apres = jour * 2 + MOMENTS.indexOf(moment);
  (D.EVENEMENTS || []).forEach(ev => {
    const t = ev.jour * 2 + MOMENTS.indexOf(ev.moment || 'matin');
    if (t > avant && t <= apres && !S.drap['ev_'+ev.id] && (!ev.si || ev.si(S))){ S.drap['ev_'+ev.id] = true; if (ev.fx) ev.fx(S, Jeu); }
  });
}
function avancer(demi){
  let j = S.jour, mi = MOMENTS.indexOf(S.moment || 'matin') + demi;
  j += Math.floor(mi / 2); mi = mi % 2;
  horloge(j, MOMENTS[mi]);
}
function argent(n){
  S.or = Math.max(0, S.or + n);
  toast(n >= 0 ? `+${n} couronnes` : `${n} couronnes`); majHud();
}
function recrute(k){
  S.reserve = S.reserve || [];
  if (S.equipe.includes(k) || S.reserve.includes(k)) return;
  if (S.equipe.length >= 2){
    S.reserve.push(k); if (!S.allies[k]) S.allies[k] = {pv:D.ALLIES[k].pvMax, ps:D.ALLIES[k].psMax}; if (S.loy[k] == null) S.loy[k] = 40;
    toast(`<b>${D.ALLIES[k].court}</b> vous rejoint, en réserve. Changez votre équipe dans le Carnet.`); return;
  }
  if (!S.equipe.includes(k)){ S.equipe.push(k); if (!S.allies[k]) S.allies[k] = {pv:D.ALLIES[k].pvMax, ps:D.ALLIES[k].psMax}; if (S.loy[k] == null) S.loy[k] = 40; toast(`<b>${D.ALLIES[k].court}</b> rejoint votre équipe.`); }
  majHud();
}
function renvoie(k){
  S.reserve = (S.reserve || []).filter(x => x !== k);
  if (S.equipe.includes(k)){ S.equipe = S.equipe.filter(x => x !== k); toast(`<b>${D.ALLIES[k].court}</b> quitte votre équipe.`); }
  majHud();
}
function reputation(r, n){
  S.rep[r] = (S.rep[r] || 0) + n;
  toast(`Réputation ${D.NOMS_REP ? D.NOMS_REP[r] : r} : ${n > 0 ? '+'+n : n}`);
}
function repos(){
  const d = derive(); S.pv = d.pvMax; S.ps = d.psMax; S.etats = {};
  S.equipe.forEach(k => { S.allies[k] = {pv:D.ALLIES[k].pvMax, ps:D.ALLIES[k].psMax}; });
  majHud();
}
function equipe(id){ S.arme = id; toast(`Arme équipée : <b>${D.ARMES[id].n}</b>`); }

/* ---------------- Toasts ---------------- */
let dernierToast = {h:'', t:0};
/* Pastille de bouton de manette (Xbox), visible quand une manette est branchée */
const PADB = {A:['A','a'], B:['B','b'], X:['X','x'], Y:['Y','y'], LB:['LB','lb'], RB:['RB','rb'], LT:['LT','lb'], RT:['RT','rb'], START:['☰','st'], SELECT:['⧉','st']};
function padB(k){ const [g, c] = PADB[k] || [k, 'st']; return `<span class="pad-b ${c}" aria-hidden="true">${g}</span>`; }
function toast(html){
  const now = Date.now();
  if (html === dernierToast.h && now - dernierToast.t < 3500) return;   // pas de répétition en rafale
  dernierToast = {h: html, t: now};
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html;
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3800);
}

/* ---------------- HUD ---------------- */
const aRepartir = () => window.Progression && window.Progression.aPrendre ? window.Progression.aPrendre(S) : (S.pointsStats||0)+(S.pointsPouvoir||0);
function barre(v, m, cls){ return `<div class="barre ${cls||''}"><i style="width:${Math.max(0,Math.min(100,100*v/m))}%"></i></div>`; }
function majHud(){
  const h = $('#hud');
  if (!S || ['creation','titre'].includes(S.scene)){ h.hidden = true; return; }
  h.hidden = false;
  const d = derive();
  const mini = (n, pv, pvM, ps, psM) => `<div class="mini"><b>${n}</b><div class="ligne"><span>PV ${pv}/${pvM}</span>${barre(pv,pvM)}</div><div class="ligne"><span>Souffle ${ps}/${psM}</span>${barre(ps,psM,'sp')}</div></div>`;
  let persos = mini(esc(S.nom), S.pv, d.pvMax, S.ps, d.psMax);
  (S.equipe || []).forEach(k => {
    const al = D.ALLIES[k], e = S.allies[k];
    persos += mini(al.court, e.pv, al.pvMax, e.ps, al.psMax);
  });
  h.innerHTML = `<div class="temps">${S.temps||''}${S.or ? `<br><span style="color:var(--or)">${S.or} couronnes</span>` : ''}</div><div class="persos">${persos}</div>
    <button class="btn-hud ${aRepartir() ? 'niveau' : ''}" onclick="Progression.ecran()">${padB('RB')}Niveau ${S.niv}${aRepartir() ? ' +' : ''}</button>
    <button class="btn-hud" onclick="Jeu.carnet()">${padB('Y')}Carnet</button>
    <button class="btn-hud" onclick="Jeu.menu()">${padB('START')}Menu</button>`;
  if (window.Sons) window.Sons.musique(window.Sons.ambiance(S, C && !C.fini ? {boss: C.unites.some(u => u.boss)} : null));
}

/* ---------------- Scènes ---------------- */
function aller(id){
  if (D.GARDE && S){ const r = D.GARDE(S, id); if (r) id = r; }
  if (typeof id === 'string' && id.startsWith('@carte:')){ const [, cid, k] = id.split(':'); return window.Explo._arriver(cid, k); }
  if (id === 'plan') return allerPlan();
  if (id === 'plateau' || id === 'carte'){ if (window.Explo) window.Explo.retourCombatPlateau(); return allerPlan(); }
  const sc = D.SCENES[id];
  if (!sc){ console.error('Scène inconnue', id); toast('Scène introuvable : '+id); return; }
  S.scene = id;
  if (sc.temps) S.temps = sc.temps;
  if (sc.entree) sc.entree(S, Jeu);
  if (window.Cine && window.Cine.avant(id, () => { sauver(); afficher(); })){ sauver(); return; }
  sauver(); afficher();
  window.scrollTo({top:0, behavior:'smooth'});
}
function afficher(){
  document.body.classList.toggle('immersif', S && S.scene === 'plateau');
  majHud();
  if (S.scene === 'creation') return ecranCreation();
  if (S.scene === 'plan') return ecranPlan();
  if (S.scene === 'plateau') return window.Explo.plateau();
  if (S.scene === 'carte') return window.Explo.carte();
  const sc = D.SCENES[S.scene];
  if (!sc){ S.scene = 'creation'; return afficher(); }
  const texte = typeof sc.texte === 'function' ? sc.texte(S, T, Jeu) : sc.texte;
  let img = sc.img; for (let k = 0; k < 3 && typeof img === 'function'; k++) img = img(S);
  if (sc.decor){ const dc = typeof sc.decor === 'function' ? sc.decor(S) : sc.decor; if (dc) fond(dc); }   // décor derrière un personnage
  let tousChoix = (typeof sc.choix === 'function' ? sc.choix(S) : (sc.choix||[])).slice();
  // choix ajoutés par le monde (écouter les gens, livres…), placés avant le dernier choix (souvent « repartir »)
  if (D.EXTRAS && D.EXTRAS[S.scene]){ const ex = D.EXTRAS[S.scene](S); if (tousChoix.length > 1) tousChoix.splice(tousChoix.length - 1, 0, ...ex); else tousChoix.push(...ex); }
  choixVisibles = tousChoix.filter(c => !c.si || c.si(S, Jeu));
  const boutons = choixVisibles.map((c,i) => {
    const lab = typeof c.l === 'function' ? c.l(S) : c.l;
    const test = c.test ? `<span class="test">${STATN[c.test[0]]} ${c.test[1]}</span>` : (c.prix ? `<span class="test">${c.prix} couronnes</span>` : '');
    const off = c.prix && S.or < c.prix;
    return `<button class="${c.fort?'fort':''}" onclick="Jeu.choisir(${i})" ${off?'disabled':''}>${test}${lab}</button>`;
  }).join('');
  $('#vue').innerHTML = livre(img, `${sc.titre ? `<h2>${typeof sc.titre==='function'?sc.titre(S):sc.titre}</h2>` : ''}
    ${texte}<div class="choix">${boutons}</div>`);
  voixScene();
  if (window.Sons) window.Sons.scene(S.scene);
}
/* ---------------- Voix ---------------- */
let audio = null, file = [];
/* Un seul lecteur réutilisé : sur iPad/iPhone, il est « débloqué » au premier toucher, puis peut enchaîner les répliques. */
const lecteur = new Audio(); lecteur.preload = 'auto';
let debloque = false;
function debloquer(){ if (debloque) return; debloque = true;
  try { lecteur.src = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAACAAABhgC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAAAYYoRBqpAAAAAAAAAAAAAAAAAAAA';
    const pr = lecteur.play(); if (pr) pr.then(() => lecteur.pause()).catch(() => {}); } catch(e){} }
['pointerdown','touchstart','keydown'].forEach(ev => document.addEventListener(ev, debloquer, {once:false, passive:true}));
/* Lancé par JOUER.bat (serveur local) : plein écran au premier geste, et un signe de vie au serveur
   pour qu'il s'arrête tout seul quand la fenêtre du jeu est fermée */
const viaServeur = /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(location.host);
if (viaServeur){
  let fait = false;
  const plein = () => { if (fait) return; fait = true; try { if (!document.fullscreenElement && window.innerHeight < screen.height - 4 && localStorage.getItem('serment_pleinecran') !== 'non') document.documentElement.requestFullscreen().catch(() => {}); } catch(e){} };
  ['pointerdown','keydown'].forEach(ev => document.addEventListener(ev, plein, {once:true}));
  const vie = () => fetch('/__vie', {cache:'no-store'}).catch(() => {});
  vie(); setInterval(vie, 15000);
  document.addEventListener('fullscreenchange', () => { try { localStorage.setItem('serment_pleinecran', document.fullscreenElement ? 'oui' : (fait ? 'non' : 'oui')); } catch(e){} });
}
const voixActives = () => { try { return localStorage.getItem('serment_voix') !== 'non'; } catch(e){ return true; } };
/* --- Narrateur : lit le texte des pages. Fichier narr/<empreinte>.mp3 s'il existe, sinon la voix du navigateur --- */
const narrActif = () => { try { return localStorage.getItem('serment_narrateur') !== 'non'; } catch(e){ return true; } };
const texteLu = el => { const c = el.cloneNode(true); c.querySelectorAll('button, .test').forEach(b => b.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
let voixNav = null;
function choisirVoixNav(){
  if (!window.speechSynthesis) return null;
  const vs = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
  if (!vs.length) return null;
  const pref = [/Henri.*(Natural|Online)/i, /Remy.*(Natural|Online)/i, /(Natural|Online|Neural)/i, /Thomas/i, /Google/i, /fr-FR/i];
  const pv = (() => { try { return localStorage.getItem('serment_voix_narr'); } catch(e){ return null; } })();
  if (pv){ const v = vs.find(v => v.name === pv); if (v) return v; }
  for (const r of pref){ const v = vs.find(v => r.test(v.name) || r.test(v.lang)); if (v) return v; }
  return vs[0];
}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { voixNav = choisirVoixNav(); };
/* --- Voix des personnages secondaires : une voix d'Edge par personnage, différente du narrateur --- */
const voixPnjActives = () => { try { return localStorage.getItem('serment_voix_pnj') !== 'non'; } catch(e){ return true; } };
const FEMMES = /^(la |une |mère|maîtresse|dame|sœur|princesse|haute-druidesse|druidesse|reine|lise|lysa|néris|ysolde|maëlle|margot|wenn|dagna|garance|aëlis|seren|ortie|vase|hesta|sylvaine|ilvaine|ilda|maude|la vendeuse|la marchande)/i;
const VOIX_F = /(Denise|Eloise|Vivienne|Charline|Sylvie|Ariane|Brigitte|Celeste|Coralie|Jacqueline|Josephine|Yvette|Julie|Hortense|Amelie|Caroline|Audrey|Elsa|Virginie|Marie|Chantal)/i;
const VOIX_H = /(Henri|Remy|Gerard|Antoine|Jean|Thierry|Fabrice|Alain|Claude|Jerome|Maurice|Yves|Paul|Guillaume|Lucien|Nicolas|Mathieu|Frederick|Fran)/i;
function voixDePnj(p){
  const b = p.querySelector('b'); if (!b) return null;
  const qui = b.textContent.trim(), brut = p.textContent;
  const i = brut.indexOf('«'), j = brut.lastIndexOf('»');
  const texte = (i >= 0 && j > i ? brut.slice(i + 1, j) : brut).trim();
  const vs = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^fr/i.test(v.lang) && (!voixNav || v.name !== voixNav.name));
  const femme = FEMMES.test(qui);
  let pool = vs.filter(v => (femme ? VOIX_F : VOIX_H).test(v.name));
  if (!pool.length) pool = vs.filter(v => !(femme ? VOIX_H : VOIX_F).test(v.name));
  const h = parseInt(hashTexte(qui), 16);
  const voix = pool.length ? pool[h % pool.length] : null;
  // un timbre propre à chacun : un peu plus grave ou plus aigu, un peu plus lent ou plus vif
  return {texte, voix, hauteur: .85 + ((h >>> 4) % 31) / 100, vitesse: .92 + ((h >>> 9) % 15) / 100};
}
function manquant(h, txt){ try { const m = JSON.parse(localStorage.getItem('serment_narr_manquants') || '{}'); if (!m[h] && Object.keys(m).length < 3000){ m[h] = txt; localStorage.setItem('serment_narr_manquants', JSON.stringify(m)); } } catch(e){} }
function stopVoix(){ file = []; lecteur.onended = lecteur.onerror = null; try { lecteur.pause(); } catch(e){} try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch(e){} audio = null; document.querySelectorAll('#vue .parle, #modale .parle').forEach(p => p.classList.remove('parle')); }
function cleLu(p){ return p.dataset.voix || hashTexte(texteLu(p)); }
function suivante(){
  document.querySelectorAll('#vue .parle, #modale .parle').forEach(p => p.classList.remove('parle'));
  const p = file.shift(); if (!p) { audio = null; return; }
  if (!p.isConnected) return suivante();
  if (S && !p.closest('#modale')){ S.lu = S.lu || {}; S.lu[cleLu(p)] = 1; }
  p.classList.add('parle');
  let src = p.dataset.voix;
  if (!src){
    const txt = texteLu(p); if (!txt) return suivante();
    const h = hashTexte(txt);
    src = D.NARRATION && D.NARRATION[h];
    if (!src){
      manquant(h, txt);
      if (!window.speechSynthesis) return suivante();
      voixNav = voixNav || choisirVoixNav();
      const pnj = p.classList.contains('say') && voixPnjActives() ? voixDePnj(p) : null;
      const u = new SpeechSynthesisUtterance(pnj ? pnj.texte : txt);
      const vv = pnj && pnj.voix ? pnj.voix : voixNav;
      if (vv) u.voice = vv; u.lang = vv ? vv.lang : 'fr-FR';
      u.rate = (() => { try { return +(localStorage.getItem('serment_debit') || 1); } catch(e){ return 1; } })();
      if (pnj){ u.pitch = pnj.hauteur; u.rate *= pnj.vitesse; }
      u.onend = () => { if (file !== null) suivante(); };
      u.onerror = () => suivante();
      audio = u; speechSynthesis.speak(u);
      return;
    }
  }
  audio = lecteur; lecteur.onended = suivante; lecteur.onerror = suivante;
  lecteur.src = src;
  const pr = lecteur.play(); if (pr) pr.catch(() => { p.classList.remove('parle'); audio = null; });
}
function voixScene(){
  stopVoix();
  const v = voixActives(), n = narrActif();
  if (!v && !n) return;
  S.lu = S.lu || {};
  file = [...document.querySelectorAll('#vue .page > p, #vue .page > div > p')].filter(p => !p.closest('.choix') && !p.classList.contains('note') && (p.matches('.say[data-voix]') ? v : n))
    .filter(p => !S.lu[cleLu(p)]);   // ce qui a déjà été lu ne l'est pas une seconde fois
  if (file.length) setTimeout(suivante, 350);
}
function jouer(btn){ stopVoix(); file = [btn.closest('.say')]; suivante(); }
function choisir(i){
  const c = choixVisibles[i]; if (!c) return;
  if (c.prix){ if (S.or < c.prix) return; argent(-c.prix); }
  if (c.fx) c.fx(S, Jeu);
  if (c.test){
    return lancerDe(c.test[0], c.test[1], ok => suite(ok ? c.ok : c.ko));
  }
  if (c.combat) return demarrerCombat(c.combat, c.victoire);
  if (c.plan || c.plateau || c.carte) return allerPlan();
  if (c.presenter) return presenter(c.presenter);
  if (c.va === null) return;
  suite(c.va);
}
// "suite" accepte un id de scène, ou un objet {texte, fx} affiché dans une scène de résultat
function suite(cible){
  if (!cible) { sauver(); afficher(); return; }
  if (typeof cible === 'string') return aller(cible);
  if (cible.fx) cible.fx(S, Jeu);
  S.tmp = {texte: typeof cible.texte === 'function' ? cible.texte(S, T) : cible.texte, retour: cible.retour || S.scene, img: cible.img};
  aller('_resultat');
}

/* ---------------- Jets de dé ---------------- */
function lancerDe(stat, dd, cb){
  const bonus = S.stats[stat];
  const box = $('#des'); box.hidden = false;
  box.innerHTML = `<div class="des-boite"><h3>Jet de ${STATN[stat]}</h3>
    <div>Difficulté <b>${dd}</b> · bonus de ${STATN[stat]} : <b>+${bonus}</b></div>
    <div class="d20 roule" id="d20">?</div><div class="res" id="desres">&nbsp;</div>
    <button class="gros" id="desok" style="visibility:hidden">Continuer</button></div>`;
  const de = rnd(1,20); let n = 0;
  const anim = setInterval(() => { $('#d20').textContent = rnd(1,20); if (++n > 12){ clearInterval(anim); fin(); } }, 70);
  function fin(){
    const total = de + bonus;
    const ok = de === 20 || (de !== 1 && total >= dd);
    const d20 = $('#d20'); d20.classList.remove('roule'); d20.textContent = de;
    let msg = `${de} + ${bonus} = <b>${total}</b> → <span class="${ok?'ok':'ko'}">${ok?'Réussite':'Échec'}</span>`;
    if (de === 20) msg = `<span class="ok">20 naturel : réussite critique !</span>`;
    if (de === 1) msg = `<span class="ko">1 naturel : échec critique.</span>`;
    $('#desres').innerHTML = msg;
    const b = $('#desok'); b.style.visibility = 'visible';
    b.onclick = () => { box.hidden = true; cb(ok); };
  }
}

/* ---------------- Création du personnage ---------------- */
let crea = {nom:'', origine:null, vocation:null, difficulte:'normal'};
function ecranCreation(){
  majHud();
  const o = D.ORIGINES, v = D.VOCATIONS;
  const st = {FOR:1, AGI:1, ESP:1, CHA:1, PER:1};
  if (crea.origine) for (const k in o[crea.origine].st) st[k] += o[crea.origine].st[k];
  if (crea.vocation) for (const k in v[crea.vocation].st) st[k] += v[crea.vocation].st[k];
  fond('lieux/lames_grises');
  $('#vue').innerHTML = livre(crea.vocation ? v[crea.vocation].img : null, `
    <h2>Votre Lame Grise</h2>
    <p>Nom<br><input type="text" id="nom" maxlength="24" value="${esc(crea.nom)}" placeholder="Votre nom" oninput="Jeu._crea('nom', this.value)"></p>
    <p><b>Origine</b> — elle change ce que les gens vous disent et les portes qui s'ouvrent.</p>
    <div class="cartes">${Object.keys(o).map(k => `<div class="carte ${crea.origine===k?'on':''}" onclick="Jeu._crea('origine','${k}')"><b>${o[k].n}</b>${o[k].d}</div>`).join('')}</div>
    <p><b>Vocation</b> — votre façon de vous battre et d'enquêter.</p>
    <div class="cartes">${Object.keys(v).map(k => `<div class="carte ${crea.vocation===k?'on':''}" onclick="Jeu._crea('vocation','${k}')"><b>${v[k].n}</b>${v[k].d}<br><i>Technique : ${D.TECHNIQUES[v[k].tech].n}</i></div>`).join('')}</div>
    <p><b>Difficulté</b> — modifiable plus tard dans le menu.</p>
    <div class="cartes difficulte">${[['facile','Facile','Pour suivre l\'histoire.'],['normal','Normale','Les combats demandent un peu de préparation.'],['difficile','Difficile','Chaque potion compte.']].map(([k,n,d]) => `<div class="carte ${crea.difficulte===k?'on':''}" onclick="Jeu._crea('difficulte','${k}')"><b>${n}</b>${d}</div>`).join('')}</div>
    <div class="stats">${Object.keys(st).map(k => `<span class="stat">${STATN[k]} <b>+${st[k]}</b></span>`).join('')}</div>
    <p class="note">Aux jets de dé, on lance un d20 et on ajoute la caractéristique. Il faut atteindre la difficulté.</p>
    <button class="gros" onclick="Jeu._creaValider()" ${crea.nom.trim() && crea.origine && crea.vocation ? '' : 'disabled'} id="go">Entrer au Bastion</button>
    `);
}
function creaChamp(k, val){
  crea[k] = val;
  if (k === 'nom'){ const b = $('#go'); if (b) b.disabled = !(crea.nom.trim() && crea.origine && crea.vocation); return; }
  ecranCreation();
}
function creaValider(){
  S = nouvelEtat();
  S.nom = crea.nom.trim(); S.origine = crea.origine; S.vocation = crea.vocation; S.difficulte = crea.difficulte || 'normal';
  for (const k in D.ORIGINES[S.origine].st) S.stats[k] += D.ORIGINES[S.origine].st[k];
  for (const k in D.VOCATIONS[S.vocation].st) S.stats[k] += D.VOCATIONS[S.vocation].st[k];
  const d = derive(); S.pv = d.pvMax; S.ps = d.psMax; S.jour = 1; S.moment = 'soir';
  for (const k in D.ALLIES){ S.allies[k] = {pv: D.ALLIES[k].pvMax, ps: D.ALLIES[k].psMax}; S.loy[k] = 40; }
  ajouteCodexSilencieux('lames_grises');
  aller(D.DEPART);
}
function ajouteCodexSilencieux(id){ if (!S.codex.includes(id)) S.codex.push(id); }

/* ---------------- Écran titre ---------------- */
function ecranTitre(){
  $('#hud').hidden = true;
  const sv = charger();
  fond('titre/ecran_titre');
  $('#vue').innerHTML = `<div class="titre"><div></div><div class="page">
    <h1>Le Serment des Cendres</h1>
    <div class="sous">Un roi mort, quatorze jours, trois royaumes</div>
    <button class="gros" onclick="Jeu._nouvelleAvecGenerique()">Nouvelle partie</button>
    <button class="gros sec" onclick="Jeu.continuer()" ${sv && sv.scene !== 'creation' ? '' : 'disabled'}>Continuer${sv && sv.nom ? ' — '+esc(sv.nom) : ''}</button>
    <button class="gros sec" onclick="Jeu._generique()">Voir le générique</button>
    ${(()=>{try{return localStorage.getItem('serment_fin_vue')==='1'}catch(e){return false}})() ? `<button class="gros sec" onclick="Jeu._generiqueFin()">Générique de fin</button>` : ''}
    <button class="gros sec" onclick="Jeu._pleinEcran(true)">Plein écran</button>
    <button class="gros sec" onclick="Jeu.quitter()">Quitter le jeu</button>
    <p class="note" style="margin-top:20px">Version 4.5.1</p>
  </div></div>`;
}

/* ---------------- Plan du donjon ---------------- */
function donjon(){
  const id = S.donjon && S.donjon.id;
  if (id && D.DONJONS && D.DONJONS[id]) return D.DONJONS[id];
  return {titre:D.TITRE_DONJON, salles:D.SALLES, commentaire:D.COMMENTAIRE_PLAN};
}
function entrerDonjon(id, depart){
  S.donjon = {id, pos:depart, vues:{[depart]:true}, faites:{}};
  allerPlan();
}
function imgSalle(){ const dj = donjon(); return dj.salles[S.donjon.pos] ? dj.salles[S.donjon.pos].img : ''; }
function allerPlanAvecStop(){ stopVoix(); }
function allerPlan(){ stopVoix(); S.scene = (S.explo && S.explo.type) || 'plan'; sauver(); afficher(); }
function voisin(id){ return donjon().salles[id].adj.some(x => S.donjon.vues[x]); }
function ecranPlan(){
  const DJ = donjon(), R = DJ.salles, dj = S.donjon, ici = R[dj.pos];
  const cases = [];
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++){
    const id = Object.keys(R).find(k => R[k].x === x && R[k].y === y);
    if (!id){ cases.push(`<div class="salle brume"></div>`); continue; }
    if (dj.vues[id]){
      cases.push(`<div class="salle vue ${dj.pos===id?'ici':''}" onclick="Jeu.entrerSalle('${id}')">${R[id].n}${dj.faites[id]?'<small>explorée</small>':''}</div>`);
    } else if (voisin(id)){
      cases.push(`<div class="salle inconnue" onclick="Jeu.entrerSalle('${id}')">?</div>`);
    } else cases.push(`<div class="salle brume"></div>`);
  }
  majHud();
  $('#vue').innerHTML = livre(ici.img, `
    <h2>${DJ.titre}</h2>
    <p>Vous êtes : <b>${ici.n}</b>. Choisissez une salle. Les points d'interrogation sont des passages que vous n'avez pas encore explorés.</p>
    <div class="plan">${cases.join('')}</div>
    ${DJ.commentaire ? DJ.commentaire(S, T) : ''}
  `);
}
function entrerSalle(id){
  const R = donjon().salles[id], dj = S.donjon;
  if (!dj.vues[id] && !voisin(id)) return;
  dj.pos = id; dj.vues[id] = true;
  const sc = R.scene(S);
  if (sc) aller(sc); else { toast('Rien de plus ici.'); allerPlan(); }
}

/* ---------------- Présenter une preuve ---------------- */
function presenter(qui){
  const P = D.PREUVES;
  modale(`<button class="ferme" onclick="Jeu.fermer()">×</button><h3>Présenter une preuve à ${D.SUSPECTS[qui].n}</h3>
    <div class="liste">${S.preuves.length ? S.preuves.map(p => `<div class="item clic" onclick="Jeu._presenterPreuve('${qui}','${p}')"><b>${P[p].n}</b><p>${P[p].d}</p></div>`).join('') : '<p>Vous n\'avez aucune preuve.</p>'}</div>`);
}
function presenterPreuve(qui, p){
  fermer();
  const r = D.SUSPECTS[qui].casse;
  const bonne = r && r.find(x => x.preuves.includes(p) && !a(x.drap));
  if (bonne){ drapeau(bonne.drap); aller(bonne.scene); }
  else toast(`<b>${D.SUSPECTS[qui].court}</b> — « ${D.SUSPECTS[qui].rejet} »`);
}

/* ---------------- Carnet (journal) ---------------- */
let onglet = 'preuves';
function carnet(o){
  if (o) onglet = o;
  const ong = [['quetes','Quêtes'],['preuves','Preuves'],['suspects','Personnages'],['codex','Codex'],['biblio','Bibliothèque'],['equipe','Équipe & sac']];
  let corps = '';
  if (onglet === 'preuves'){
    corps = S.preuves.length ? S.preuves.map(p => `<div class="item"><b>${D.PREUVES[p].n}</b><p>${D.PREUVES[p].d}</p></div>`).join('') : '<p>Aucune preuve pour l\'instant.</p>';
  } else if (onglet === 'suspects'){
    const connus = Object.keys(D.SUSPECTS).filter(k => D.SUSPECTS[k].connu(S));
    corps = connus.map(k => {
      const s = D.SUSPECTS[k];
      const notes = s.notes.filter(n => n.si(S)).map(n => `<p>• ${n.t}</p>`).join('');
      return `<div class="item fiche">${art(s.img,'portrait')}<div><b>${s.n}</b><p><i>${s.titre}</i></p><p>${s.d}</p>${notes}</div></div>`;
    }).join('') || '<p>Personne pour l\'instant.</p>';
  } else if (onglet === 'quetes' && window.Monde){
    corps = window.Monde.journal(S);
  } else if (onglet === 'biblio' && window.Lore){
    corps = window.Lore.bibliotheque(S);
  } else if (onglet === 'codex'){
    corps = S.codex.map(c => `<div class="item"><b>${D.CODEX[c].n}</b>${D.CODEX[c].t}</div>`).join('') || '<p>Vide.</p>';
  } else {
    const d = derive(), ar = D.ARMES[S.arme];
    corps = `<div class="item"><b>${esc(S.nom)}</b> — ${D.ORIGINES[S.origine].n}, ${D.VOCATIONS[S.vocation].n}, niveau ${S.niv} (${S.xp} XP)
      <div class="stats">${Object.keys(S.stats).map(k => `<span class="stat">${STATN[k]} <b>+${S.stats[k]}</b></span>`).join('')}</div>
      <p>PV ${S.pv}/${d.pvMax} · Souffle ${S.ps}/${d.psMax} · Attaque ${d.atk} · Défense ${d.def}</p>
      <p>Technique : <b>${D.TECHNIQUES[D.VOCATIONS[S.vocation].tech].n}</b> — ${D.TECHNIQUES[D.VOCATIONS[S.vocation].tech].d}</p></div>
      <div class="item"><b>Arme : ${ar.n}</b><p>${ar.d}</p></div>`;
    (S.equipe || []).forEach(k => {
      const al = D.ALLIES[k], e = S.allies[k], l = S.loy[k];
      corps += `<div class="item fiche">${art(al.img,'portrait')}<div><b>${al.n}</b><p>PV ${e.pv}/${al.pvMax} · Souffle ${e.ps}/${al.psMax}</p>
        <p>Loyauté : ${l}/100 — ${l>=90?'Serment':l>=60?'Ami':l>=25?'Compagnon':'Méfiant'}${barre(l,100,'rup')}</p>
        <p>Techniques : ${(window.Progression ? Progression.techsAllie(k) : al.tech).map(t => D.TECHNIQUES[t].n).join(', ')}${S.drap['eveil_' + k] ? ' · <b>Éveillé</b>' : ''}</p></div></div>`;
    });
    (S.reserve || []).forEach(k => {
      const al = D.ALLIES[k];
      corps += `<div class="item fiche">${art(al.img,'portrait')}<div><b>${al.n}</b> <i>(en réserve)</i><p>Loyauté : ${S.loy[k]}/100</p>
        <button onclick="Jeu._echanger('${k}')">Prendre dans l'équipe</button></div></div>`;
    });
    if ((S.reserve||[]).length && S.equipe.length) corps += `<p class="note">Deux alliés au plus vous accompagnent. Prendre un allié de la réserve renvoie le premier de l'équipe en réserve, sauf si une place est libre.</p>`;
    corps += `<div class="item"><b>Sac</b><p>Couronnes : ${S.or}</p><p>Potions de soin : ${S.inv.potion} ${S.inv.potion>0?`<button onclick="Jeu._boire('heros')">Boire (vous)</button>${(S.equipe||[]).map(k => ` <button onclick="Jeu._boire('${k}')">Donner à ${D.ALLIES[k].court}</button>`).join('')}`:''}</p>
      ${S.inv.ecaille ? `<p>Fragments d'écaille : ${S.inv.ecaille} <i>(serviront à éveiller certaines armes)</i></p>` : ''}
      ${Object.keys(D.OBJETS_COMBAT).filter(k => k !== 'potion' && S.inv[k] > 0).map(k => `<p>${D.OBJETS_COMBAT[k].n} : ${S.inv[k]} <span class="note">— ${D.OBJETS_COMBAT[k].d}${D.OBJETS_COMBAT[k].guerit && Object.keys(S.etats||{}).length ? ` <button onclick="Jeu._remede('${k}')">Utiliser</button>` : ''}</span></p>`).join('')}
      ${window.Compagnons && Object.keys(S.sac || {}).length ? `<p><b>Équipement :</b> ${Object.keys(S.sac).map(k => D.EQUIP[k] ? D.EQUIP[k].n + (S.sac[k] > 1 ? ' ×' + S.sac[k] : '') : '').filter(Boolean).join(', ')} <button onclick="Progression.ecran()">Équiper</button></p>` : ''}
      ${Object.keys(S.etats||{}).length ? `<p><b>Vous souffrez de :</b> ${Object.keys(S.etats).map(e => D.ETATS[e].n.toLowerCase()).join(', ')}. Un remède ou un repos vous en débarrassera.</p>` : ''}</div>`;
  }
  modale(`<button class="ferme" onclick="Jeu.fermer()">×</button>
    <div class="onglets">${ong.map(([k,n]) => `<button class="${onglet===k?'on':''}" onclick="Jeu.carnet('${k}')">${n}</button>`).join('')}</div>
    <div class="liste">${corps}</div>`);
}
function echanger(k){
  S.reserve = S.reserve.filter(x => x !== k);
  if (S.equipe.length >= 2){ const sortant = S.equipe.shift(); S.reserve.push(sortant); }
  S.equipe.push(k); sauver(); majHud(); carnet();
}
function boire(qui){
  if (S.inv.potion <= 0) return;
  S.inv.potion--;
  if (qui === 'heros') soigne(15);
  else { const al = D.ALLIES[qui]; S.allies[qui].pv = Math.min(al.pvMax, S.allies[qui].pv + 15); }
  toast('Potion bue : +15 PV.'); sauver(); majHud(); carnet();
}

/* ---------------- Menu ---------------- */
function menu(){
  modale(`<button class="ferme" onclick="Jeu.fermer()">×</button><h3>Menu</h3>
    <p class="note">La partie est sauvegardée automatiquement à chaque page.</p>
    <button class="gros sec" onclick="Jeu._exporter()">Copier un code de sauvegarde</button>
    <button class="gros sec" onclick="Jeu._importer()">Charger un code de sauvegarde</button>
    <button class="gros sec" onclick="Jeu._basculerVoix()">Voix des personnages : ${voixActives() ? 'activées' : 'désactivées'}</button>
    <button class="gros sec" onclick="Jeu._narrateur()">Narrateur : ${narrActif() ? 'activé' : 'désactivé'}</button>
    ${narrActif() ? `<button class="gros sec" onclick="Jeu._debit()">Débit du narrateur : ${{'0.9':'posé', '1':'normal', '1.15':'rapide'}[(()=>{try{return localStorage.getItem('serment_debit')||'1'}catch(e){return '1'}})()] || 'normal'}</button>
    <button class="gros sec" onclick="Jeu._voixNarr()">Voix du narrateur : ${(voixNav || choisirVoixNav() || {name:'enregistrée'}).name.replace(/Microsoft |Online |\(Natural\) |- French \(France\)/g, '')}</button>
    <button class="gros sec" onclick="Jeu._exporterNarr()">Exporter les textes à enregistrer (${(()=>{try{return Object.keys(JSON.parse(localStorage.getItem('serment_narr_manquants')||'{}')).length}catch(e){return 0}})()})</button>` : ''}
    ${window.Sons ? `<button class="gros sec" onclick="Sons.basculer('sons');Jeu.menu()">Bruitages : ${Sons.reglages().sons ? 'activés' : 'désactivés'}</button>
    <button class="gros sec" onclick="Sons.basculer('musique');Jeu.menu()">Musique : ${Sons.reglages().musique ? 'activée' : 'désactivée'}</button>` : ''}
    <button class="gros sec" onclick="Jeu._stick()">Stick gauche de la manette : ${({croix:'comme la croix (4 directions)', analogique:'analogique', off:'désactivé'})[(()=>{try{return localStorage.getItem('serment_stick')||'croix'}catch(e){return 'croix'}})()]}</button>
    <button class="gros sec" onclick="Jeu._deplacement()">Déplacement dans les donjons : ${(()=>{try{return localStorage.getItem('serment_deplacement')==='cases'}catch(e){return false}})() ? 'case par case' : 'libre'}</button>
    <button class="gros sec" onclick="Jeu._vitesse()">Vitesse des combats : ${{lent:'lente', normal:'normale', rapide:'rapide'}[(()=>{try{return localStorage.getItem('serment_vitesse')||'normal'}catch(e){return 'normal'}})()]}</button>
    <button class="gros sec" onclick="Jeu._cines()">Cinématiques : ${(()=>{try{return localStorage.getItem('serment_cines')!=='non'}catch(e){return true}})() ? 'activées' : 'désactivées'}</button>
    <button class="gros sec" onclick="Explo._pad(); Jeu.menu()">Stick tactile pour marcher : ${({auto:'automatique (écran tactile)', oui:'toujours affiché', non:'jamais'})[window.Explo ? Explo.modePad() : 'auto']}</button>
    <button class="gros sec" onclick="Jeu._bandeaux()">Bandeaux d'attaque : ${({tous:'toutes les actions', grandes:'grandes attaques', non:'désactivés'})[modeBandeaux()] || 'toutes les actions'}</button>
    <button class="gros sec" onclick="Jeu._voixPnj()">Voix des personnages : ${voixPnjActives() ? 'variées' : 'narrateur'}</button>
    ${S && S.vocation ? `<button class="gros sec" onclick="Jeu._difficulte()">Difficulté : ${DIFF().n}</button>` : ''}
    <button class="gros sec" onclick="Jeu._pleinEcran()">Plein écran</button>
    <button class="gros sec" onclick="Jeu._testManette()">Tester la manette</button>
    <button class="gros sec" onclick="Jeu.titre()">Écran titre</button>
    <button class="gros sec" onclick="Jeu.quitter()">Quitter le jeu</button>
    <div id="zonecode"></div>`);
}
function exporter(){
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  $('#zonecode').innerHTML = `<p>Gardez ce code pour reprendre votre partie sur un autre appareil :</p><textarea readonly>${code}</textarea>`;
  try { navigator.clipboard.writeText(code); toast('Code copié.'); } catch(e){}
}
function importer(){
  $('#zonecode').innerHTML = `<p>Collez votre code :</p><textarea id="codein"></textarea><button class="gros" onclick="Jeu._importerOk()">Charger</button>`;
}
function importerOk(){
  try { S = migrer(JSON.parse(decodeURIComponent(escape(atob($('#codein').value.trim()))))); sauver(); fermer(); afficher(); toast('Partie chargée.'); }
  catch(e){ toast('Code illisible.'); }
}

/* ---------------- Modale ---------------- */
function modale(html){ const m = $('#modale'); m.innerHTML = `<div class="mod">${html}</div>`; m.hidden = false; }
function fermer(){ $('#modale').hidden = true; }
document.addEventListener('click', e => { if (e.target.id === 'modale') fermer(); });

/* ==========================================================
   COMBAT — BARRE DE TEMPS (mode attente)
   Chaque combattant a une barre qui se remplit selon sa vitesse.
   Quand celle d'un héros est pleine, le temps s'arrête jusqu'à ce
   qu'on ait choisi son action.
   ========================================================== */
const ETATS = {
  poison:     {n:'Poison',      c:'#5f7f3a', tours:3, d:'Perd des PV à chaque tour.'},
  saignement: {n:'Saignement',  c:'#8f2b26', tours:3, d:'Perd des PV à chaque tour.'},
  brulure:    {n:'Brûlure',     c:'#c2561c', tours:3, d:'Perd des PV à chaque tour et se défend moins bien.'},
  gel:        {n:'Gel',         c:'#4f86a8', tours:2, d:'Sa barre de temps avance deux fois moins vite.'},
  peur:       {n:'Peur',        c:'#6b4f7a', tours:2, d:'Frappe moins fort et peut perdre son tour.'},
  sommeil:    {n:'Sommeil',     c:'#4a5a8a', tours:2, d:'Dort. Un coup le réveille.'},
  silence:    {n:'Silence',     c:'#6f6f6f', tours:3, d:'Ne peut plus utiliser de techniques.'},
  etourdi:    {n:'Étourdi',     c:'#a08a3a', tours:1, d:'Perd son prochain tour.'},
  force:      {n:'Force',       c:'#b8860b', tours:3, bon:true, d:'Frappe plus fort.'},
  egide:      {n:'Égide',       c:'#3f6f9a', tours:3, bon:true, d:'Encaisse moins de dégâts.'},
  hate:       {n:'Hâte',        c:'#2f8a6a', tours:3, bon:true, d:'Sa barre de temps avance plus vite.'},
  regen:      {n:'Régénération',c:'#4f8a45', tours:3, bon:true, d:'Récupère des PV à chaque tour.'}
};
D.ETATS = ETATS;
D.OBJETS_COMBAT = {
  potion:        {n:'Potion de soin',    d:'Rend 15 PV.', soin:15},
  grande_potion: {n:'Grande potion',     d:'Rend 40 PV.', soin:40},
  antidote:      {n:'Antidote',          d:'Guérit poison et saignement.', guerit:['poison','saignement']},
  onguent:       {n:'Onguent',           d:'Guérit brûlure et gel.', guerit:['brulure','gel']},
  sels:          {n:'Sels',              d:'Guérit peur, sommeil et silence.', guerit:['peur','sommeil','silence']},
  elixir:        {n:'Élixir de Souffle', d:'Rend 10 de Souffle.', souffle:10},
  panacee:       {n:'Panacée',           d:'Guérit toutes les altérations et rend 20 PV.', guerit:['poison','saignement','brulure','gel','peur','sommeil','silence','etourdi'], soin:20}
};
// Animation de l'attaque de base selon qui frappe
const ANIM_HEROS = {lame:'lame', eclaireur:'fleche', lettre:'magie', parleur:'lame'};
const ANIM_ALLIES = {lysa:'fleche', brann:'marteau', odo:'lame', dorran:'lame', neris:'magie', braise:'feu'};
const DIFFICULTES = {facile:{n:'facile', pv:1, atk:0, def:0, hi:0}, normal:{n:'normale', pv:1.3, atk:1, def:0, hi:2}, difficile:{n:'difficile', pv:1.6, atk:2, def:1, hi:4}};
const DIFF = () => DIFFICULTES[(S && S.difficulte) || 'normal'] || DIFFICULTES.normal;
const VITESSE = () => { try { return {lent:.7, normal:1, rapide:1.4}[localStorage.getItem('serment_vitesse') || 'normal'] || 1; } catch(e){ return 1; } };

function statsAllie(k){ const al = D.ALLIES[k]; return {pvMax: al.pvMax, psMax: al.psMax, atk: al.atk, def: al.def, agi: al.agi}; }
const techsHeros = () => window.Progression ? window.Progression.techsHeros() : [D.VOCATIONS[S.vocation].tech];
const techsAllie = k => window.Progression ? window.Progression.techsAllie(k) : D.ALLIES[k].tech.slice();
function uniteHeros(){
  const d = derive();
  return {cle:'heros', nom:S.nom, img:D.VOCATIONS[S.vocation].img, camp:'h', pv:S.pv, pvMax:d.pvMax, ps:S.ps, psMax:d.psMax,
    atk:d.atk, def:d.def, agi:d.agi, esp:d.esp, crit:d.crit, el:D.ARMES[S.arme].el, faible:[], resiste:[],
    tech:techsHeros(), etats:Object.assign({}, S.etats || {}), anim: ANIM_HEROS[S.vocation] || 'lame', jauge: 30 + rnd(0, 30)};
}
function uniteAllie(k){
  const al = D.ALLIES[k], e = S.allies[k], st = statsAllie(k);
  return {cle:k, nom:al.court, img:al.img, camp:'h', pv:Math.max(1, Math.min(e.pv, st.pvMax)), pvMax:st.pvMax, ps:Math.min(e.ps, st.psMax), psMax:st.psMax,
    atk:st.atk, def:st.def, agi:st.agi, esp: window.Compagnons ? window.Compagnons.esp(k) : 2, crit: window.Compagnons ? window.Compagnons.crit(k) : .06,
    el: window.Compagnons ? window.Compagnons.element(k) : null, faible:[], resiste:[], tech:techsAllie(k), etats:{},
    anim: ANIM_ALLIES[k] || 'lame', jauge: 20 + rnd(0, 30)};
}
// Ennemis à votre niveau, dans les limites de leur région
function niveauRencontre(cle){
  const enc = D.RENCONTRES[cle];
  if (enc.niv) return enc.niv;
  return (D.NIV_RENCONTRES && D.NIV_RENCONTRES[cle]) || [3, 7];
}
function demarrerCombat(cle, victoire){
  const enc = D.RENCONTRES[cle];
  arreterCombat();
  C = {cle, victoire, instantane: JSON.stringify(S), journal:[], actif:null, attente:null, menu:null, flottes:[], fx:[], fini:null,
       tours:{}, prets:[], occupe:0, rupture:0};
  C.unites = [uniteHeros()];
  (S.equipe || []).forEach(k => C.unites.push(uniteAllie(k)));
  const seul = C.unites.length === 1, duo = C.unites.length === 2;
  const [lo, hi] = niveauRencontre(cle);
  // la difficulté monte progressivement : le prologue reste abordable
  const D0 = DIFF(), rampe = Math.max(0, Math.min(1, ((S.niv || 1) - 1) / 3));
  const DF = {pv: 1 + (D0.pv - 1) * rampe, atk: Math.round(D0.atk * rampe), def: S.niv >= 4 ? D0.def : 0, hi: D0.hi};
  const delta = Math.max(0, Math.min(S.niv, hi + DF.hi) - lo);
  C.delta = delta;
  enc.ennemis.forEach((e, n) => {
    const m = D.ENNEMIS[e[0]];
    let pv = Math.round(m.pv * (1 + .14 * delta) * DF.pv);
    pv = seul ? Math.round(pv * (m.boss ? .65 : .8)) : duo ? Math.round(pv * .9) : pv;
    C.unites.push({cle:'e'+n, nom:e[1]||m.n, img:m.img, camp:'e', pv, pvMax:pv, ps:0, psMax:0,
      atk: m.atk + delta + DF.atk - (seul ? 1 : 0), def: m.def + Math.floor(delta / 2) + DF.def, agi:m.agi, esp:0, crit:.05,
      faible:m.faible||[], resiste:m.resiste||[], special:m.special, boss:m.boss, fuite:m.fuite, inflige:m.inflige, etats:{},
      type:e[0], anim: m.anim || (m.boss ? 'impact' : 'griffe'), jauge: rnd(0, 40)});
  });
  log(enc.intro || 'Le combat commence !');
  dessinerCombat();
  C.horloge = setInterval(tic, 50);
}
function arreterCombat(){ if (C && C.horloge){ clearInterval(C.horloge); C.horloge = null; } }
function vivants(camp){ return C.unites.filter(u => u.camp === camp && u.pv > 0); }
function log(t){ C.journal.unshift(t); }
function a_(u, e){ return u.etats && u.etats[e]; }
function vitesse(u){ return (24 + u.agi * 4) * (a_(u,'gel') ? .5 : 1) * (a_(u,'hate') ? 1.5 : 1); }

/* --- L'horloge du combat --- */
function tic(){
  if (!C || C.fini) return;
  if (C.actif || C.occupe > Date.now() || !$('#modale').hidden) return majJauges();
  const dt = .05 * VITESSE();
  for (const u of C.unites){
    if (u.pv <= 0) continue;
    u.jauge = Math.min(100, u.jauge + vitesse(u) * dt);
    if (u.jauge >= 100 && !C.prets.includes(u)) C.prets.push(u);
  }
  // les héros d'abord quand plusieurs sont prêts en même temps
  C.prets.sort((a, b) => (a.camp === 'h' ? 0 : 1) - (b.camp === 'h' ? 0 : 1));
  if (C.prets.length) tourDe(C.prets.shift());
  else majJauges();
}
function majJauges(){
  if (!C) return;
  C.unites.forEach(u => { const el = document.querySelector(`.unite[data-cle="${u.cle}"] .jauge i`); if (el) el.style.width = (u.pv > 0 ? u.jauge : 0) + '%'; });
}
// Début du tour d'un combattant : effets d'état, puis action
function tourDe(u){
  if (u.pv <= 0) return;
  C.tours[u.cle] = (C.tours[u.cle] || 0) + 1;
  // dégâts et soins sur la durée
  const dot = (e, n, txt) => { if (!a_(u, e) || u.pv <= 0) return; const d = Math.max(1, n); u.pv = Math.max(0, u.pv - d); C.flottes.push({cle:u.cle, t:'-'+d, etat:e}); log(`${u.nom} ${txt} (${d}).`); if (u.pv <= 0) log(`${u.nom} tombe.`); };
  dot('poison', 3 + Math.round(u.pvMax * .05), 'souffre du poison');
  dot('saignement', 2 + Math.round(u.pvMax * .04), 'saigne');
  dot('brulure', 4 + Math.round(u.pvMax * .03), 'brûle');
  if (a_(u, 'regen') && u.pv > 0){ const av = u.pv; u.pv = Math.min(u.pvMax, u.pv + 6 + Math.round(u.pvMax * .05)); C.flottes.push({cle:u.cle, t:'+'+(u.pv-av), soin:true}); }
  // durée des états
  const perd = a_(u, 'etourdi') ? 'est étourdi et perd son tour' : a_(u, 'sommeil') ? 'dort' : (a_(u, 'peur') && Math.random() < .35) ? 'tremble de peur et n\'ose pas agir' : null;
  for (const e in u.etats){ u.etats[e].t--; if (u.etats[e].t <= 0){ delete u.etats[e]; if (u.pv > 0 && !ETATS[e].bon) log(`${u.nom} n'est plus sous l'effet : ${ETATS[e].n.toLowerCase()}.`); } }
  u.garde = false;
  if (verifierFin()) return;
  if (u.pv <= 0 || perd){ if (perd && u.pv > 0) log(`${u.nom} ${perd}.`); u.jauge = 0; C.occupe = Date.now() + 500; return dessinerCombat(); }
  if (u.camp === 'e'){
    const attente = actionEnnemi(u) || 0; u.jauge = 0; C.occupe = Date.now() + 900 + attente;
    dessinerCombat(); verifierFin(); return;
  }
  C.actif = u; C.attente = null; C.menu = null; dessinerCombat();
}
function degats(att, cible, puiss, el, fixe){
  let d;
  if (fixe != null) d = fixe + rnd(0, 2) + (att.camp === 'h' ? (att.esp || 0) : 0);
  else {
    let atk = att.atk;
    if (a_(att, 'force')) atk = Math.round(atk * 1.3);
    if (a_(att, 'peur')) atk = Math.round(atk * .7);
    const def = cible.def - (a_(cible, 'brulure') ? 2 : 0);
    d = Math.max(1, atk + (puiss || 0) + rnd(1, 4) - def);
  }
  let note = '', crit = false;
  if (el && cible.faible.includes(el)){ d = Math.round(d * 1.5); note = ' C\'est très efficace !'; }
  if (el && cible.resiste.includes(el)){ d = Math.max(1, Math.round(d * .5)); note = ' Peu efficace.'; }
  if (Math.random() < (att.crit || .05)){ d = Math.round(d * 1.5); crit = true; note += ' <b>Coup critique !</b>'; }
  if (cible.garde) d = Math.ceil(d / 2);
  if (a_(cible, 'egide')) d = Math.ceil(d * .6);
  return {d, note, crit};
}
function poserEtat(cible, e, chance, src){
  if (!e || cible.pv <= 0 || Math.random() > (chance == null ? 1 : chance)) return false;
  if (cible.boss && ['sommeil','etourdi','peur'].includes(e) && Math.random() < .5){ log(`${cible.nom} résiste.`); return false; }
  const neuf = !cible.etats[e];
  cible.etats[e] = {t: ETATS[e].tours};
  if (neuf) log(ETATS[e].bon ? `${cible.nom} gagne : ${ETATS[e].n.toLowerCase()}.` : `${cible.nom} est atteint : <b>${ETATS[e].n.toLowerCase()}</b>.`);
  C.fx.push({cle:cible.cle, type: {poison:'poison', brulure:'feu', gel:'glace', saignement:'lame', sommeil:'sommeil', peur:'ombre', silence:'ombre'}[e] || 'soin'});
  return true;
}
function frappe(att, cible, puiss, el, fixe, nomAction, anim){
  const r = degats(att, cible, puiss, el, fixe);
  cible.pv = Math.max(0, cible.pv - r.d);
  C.flottes.push({cle:cible.cle, t:'-'+r.d, crit:r.crit});
  C.fx.push({cle:cible.cle, type: anim || (el === 'feu' ? 'feu' : el === 'lumiere' ? 'lumiere' : el === 'glace' ? 'glace' : att.anim) || 'impact', crit:r.crit});
  if (r.crit) C.secousse = true;
  if (att.camp === 'h' && el) S.usageEl[el] = (S.usageEl[el] || 0) + 1;
  if (a_(cible, 'sommeil') && cible.pv > 0){ delete cible.etats.sommeil; log(`${cible.nom} se réveille en sursaut.`); }
  let fuit = false;
  if (cible.fuite && cible.pv > 0 && cible.pv <= cible.pvMax * cible.fuite){ cible.pv = 0; cible.enfui = true; fuit = true; C.enfuis = (C.enfuis || []).concat(cible.type); }
  log(`${att.nom}${nomAction?' — '+nomAction:''} : ${r.d} dégâts à ${cible.nom}.${r.note}${fuit ? ` <b>${cible.nom} rompt le combat et s'enfuit !</b>` : (cible.pv<=0?` ${cible.nom} tombe.`:'')}`);
  // altérations infligées par les coups normaux des ennemis
  if (att.camp === 'e' && att.inflige && !nomAction && cible.pv > 0) poserEtat(cible, att.inflige[0], att.inflige[1], att);
  if (att.camp === 'h') C.rupture = Math.min(100, C.rupture + (r.crit ? 9 : 5));
  else C.rupture = Math.min(100, C.rupture + 9);
  return r.d;
}
function soin(src, cible, n, nomAction){
  const avant = cible.pv; cible.pv = Math.min(cible.pvMax, cible.pv + n);
  C.flottes.push({cle:cible.cle, t:'+'+(cible.pv-avant), soin:true});
  C.fx.push({cle:cible.cle, type:'soin'});
  log(`${src.nom} — ${nomAction} : ${cible.nom} récupère ${cible.pv-avant} PV.`);
}
function guerir(cible, liste){
  const g = liste.filter(e => cible.etats[e]); g.forEach(e => delete cible.etats[e]);
  if (g.length){ log(`${cible.nom} est guéri : ${g.map(e => ETATS[e].n.toLowerCase()).join(', ')}.`); C.fx.push({cle:cible.cle, type:'soin'}); }
  return g.length;
}
function actionEnnemi(u){
  const cibles = vivants('h'); if (!cibles.length) return;
  C.actionsE = C.actionsE || {}; C.actionsE[u.cle] = (C.actionsE[u.cle] || 0) + 1;
  if (u.special && D.SPECIAUX[u.special] && C.actionsE[u.cle] % 3 === 0){
    const f = D.SPECIAUX[u.special], o = {frappe, log, vivants, rnd, etat: poserEtat, soin};
    const dur = modeBandeaux() === 'tous' ? BD_DUREES.special / VITESSE() : 0;
    if (!dur){ f(u, C, o); return 0; }
    const CC = C;
    bandeau(u, nomSpecial(u.special), u.special, 'special');
    setTimeout(() => { if (C !== CC || C.fini) return; f(u, C, o); dessinerCombat(); verifierFin(); }, dur);
    return dur;
  }
  const c = cibles[rnd(0, cibles.length-1)];
  frappe(u, c, 0, null, null);
}
/* --- Ce que fait le joueur --- */
function peutFuir(){ return C && !C.unites.some(x => x.camp === 'e' && x.boss) && !(D.RENCONTRES[C.cle] || {}).sansFuite; }
function chanceFuite(){
  const h = C.unites.find(x => x.cle === 'heros'), en = C.unites.filter(x => x.camp === 'e' && x.pv > 0);
  const moy = en.reduce((s, e) => s + (e.agi || 2), 0) / Math.max(1, en.length);
  return Math.max(25, Math.min(90, Math.round(55 + ((h ? h.agi : 2) - moy) * 8 - (en.length - 1) * 5)));
}
function techsDisponibles(u){ return u.tech.map(t => [t, D.TECHNIQUES[t]]).filter(([k, t]) => t); }
function commande(type, arg){
  if (C && C.bloque) return;
  const u = C.actif; if (!u || u.camp !== 'h' || C.fini) return;
  if (type === 'menu'){ C.menu = C.menu === arg ? null : arg; C.attente = null; return dessinerCombat(); }
  if (type === 'garde'){ u.garde = true; log(`${u.nom} se met en garde.`); return finAction(); }
  if (type === 'fuite'){
    if (!peutFuir()) return;
    if (Math.random() * 100 < chanceFuite()){
      log('<b>Vous prenez la fuite !</b>');
      arreterCombat();
      const h = C.unites.find(x => x.cle === 'heros');
      S.pv = Math.max(1, h.pv); S.ps = h.ps;
      S.etats = {}; Object.keys(h.etats || {}).forEach(e => { if (['poison','saignement','brulure'].includes(e)) S.etats[e] = {t: 2}; });
      (S.equipe || []).forEach(k => { const al = C.unites.find(x => x.cle === k); if (al) S.allies[k] = {pv: Math.max(1, al.pv), ps: al.ps}; });
      const v = C.victoire; C = null;
      toast('Vous avez fui. Les ennemis sont toujours là : revenez mieux préparé.');
      if (v === 'plateau' || v === 'carte'){ if (window.Explo && window.Explo._fuite) window.Explo._fuite(); return allerPlan(); }
      sauver(); return afficher();
    }
    log(`${u.nom} tente de fuir… mais l'ennemi lui coupe la route !`);
    return finAction();
  }
  if (type === 'objet'){
    const o = D.OBJETS_COMBAT[arg]; if (!o || !(S.inv[arg] > 0)) return;
    C.attente = {type:'objet', objet:arg}; return dessinerCombat();
  }
  if (type === 'rupture'){
    if (C.rupture < 100) return;
    C.rupture = 0;
    const R = D.RUPTURE ? D.RUPTURE(S) : {n:D.RUPTURE_NOM, puiss:8};
    return avecBandeau(u, R.n, 'rupture', () => {
      log(`<b>RUPTURE — ${R.n}</b>`);
      C.secousse = true;
      vivants('e').forEach(e => frappe(u, e, R.puiss, u.el, null, null, 'rupture'));
      finAction();
    });
  }
  if (type === 'attaque'){ C.attente = {type:'attaque'}; }
  if (type === 'tech'){
    const t = D.TECHNIQUES[arg]; if (u.ps < t.cout || a_(u, 'silence')) return;
    if (['tous','allies','soi'].includes(t.cible)){
      u.ps -= t.cout;
      return avecBandeau(u, t.n, arg, () => { appliquerTech(u, t, t.cible === 'tous' ? vivants('e') : t.cible === 'allies' ? vivants('h') : [u]); finAction(); }, 'tech');
    }
    C.attente = {type:'tech', tech:arg};
    if (t.cible === 'allie') return dessinerCombat();
  }
  const ennemis = vivants('e');
  if (ennemis.length === 1) return viser(ennemis[0].cle);
  dessinerCombat();
}
function appliquerTech(u, t, cibles){
  log(`<b>${u.nom} — ${t.n}</b>`);
  cibles.forEach(cible => {
    if (cible.pv <= 0 && !t.releve) return;
    if (t.releve && cible.pv <= 0){ cible.pv = Math.round(cible.pvMax * .4); log(`${cible.nom} se relève !`); C.fx.push({cle:cible.cle, type:'soin'}); return; }
    if (t.soin) soin(u, cible, t.soin + (u.camp === 'h' ? (u.esp || 0) : 0), t.n);
    if (t.guerit) guerir(cible, t.guerit);
    if (t.buff) poserEtat(cible, t.buff, 1, u);
    if (t.puiss != null || t.fixe != null){
      const coups = t.coups || 1;
      for (let k = 0; k < coups && cible.pv > 0; k++){
        let puiss = t.puiss || 0;
        if (t.executeur && cible.pv < cible.pvMax * .3) puiss += t.executeur;
        const critAvant = u.crit; if (t.critSur) u.crit = 1;
        frappe(u, cible, puiss, t.el || u.el, t.fixe, t.n, t.anim);
        u.crit = critAvant;
      }
      if (t.etourdit && cible.pv > 0) poserEtat(cible, 'etourdi', t.chanceEtourdi || 1, u);
    }
    if (t.inflige && cible.pv > 0) poserEtat(cible, t.inflige[0], t.inflige[1], u);
  });
  if (t.buffEquipe) vivants('h').forEach(h => poserEtat(h, t.buffEquipe, 1, u));
}
function viser(cle){
  const u = C.actif, a = C.attente; if (!a) return;
  const cible = C.unites.find(x => x.cle === cle); if (!cible) return;
  const t = a.type === 'tech' ? D.TECHNIQUES[a.tech] : null;
  if (cible.pv <= 0 && !(t && t.releve)) return;
  if (a.type === 'attaque'){
    if (cible.camp !== 'e') return;
    return avecBandeau(u, nomAttaque(u), 'attaque', () => { frappe(u, cible, 0, u.el, null, null); finAction(); }, 'base');
  } else if (a.type === 'objet'){
    if (cible.camp !== 'h') return;
    const o = D.OBJETS_COMBAT[a.objet];
    S.inv[a.objet]--;
    return avecBandeau(u, o.n, a.objet, () => {
      log(`<b>${u.nom} utilise : ${o.n}</b>`);
      if (o.soin) soin(u, cible, o.soin, o.n);
      if (o.guerit && !guerir(cible, o.guerit) && !o.soin) log('Cela n\'a aucun effet.');
      if (o.souffle){ const av = cible.ps; cible.ps = Math.min(cible.psMax, cible.ps + o.souffle); log(`${cible.nom} récupère ${cible.ps - av} de Souffle.`); C.fx.push({cle:cible.cle, type:'soin'}); }
      finAction();
    }, 'objet');
  } else if (a.type === 'tech'){
    if ((t.cible === 'allie') !== (cible.camp === 'h')) return;
    u.ps -= t.cout;
    return avecBandeau(u, t.n, a.tech, () => { appliquerTech(u, t, [cible]); finAction(); }, 'tech');
  }
  finAction();
}
/* --- Chaque action passe en bandeau diagonal, façon jeu de combat ---
   grand : dernières techniques et Rupture (vidéo du personnage possible)
   tech  : toutes les autres techniques et sorts
   base  : l'attaque de base, très court
   objet : potions et remèdes
   special : attaques spéciales des ennemis */
const GRANDES = new Set(['execution','lame_ardente','tir_parfait','danse_lames','nova','relever','tirade','feinte','seisme_brann','benediction','souffle_braise']);
const BD_DUREES = {grand:1050, tech:700, objet:620, base:340, special:760};
const NOMS_ATTAQUE = {heros_lame:"Coup d'épée", heros_eclaireur:'Tir', heros_lettre:'Trait de cendre', heros_parleur:'Coup de dague',
  lysa:'Tir', brann:'Coup de marteau', odo:'Coup de crosse', dorran:"Coup d'épée", neris:'Trait de cendre', braise:'Morsure ardente'};
function cleArt(u){
  if (u.camp !== 'e') return u.cle === 'heros' ? 'heros_' + S.vocation : u.cle;
  const im = String(u.img || '');
  return im.startsWith('portraits/') ? im.slice(10) : 'e:' + im.replace(/^ennemis\//, '');
}
function nomAttaque(u){ return NOMS_ATTAQUE[cleArt(u)] || 'Attaque'; }
function nomSpecial(k){ try { const m = String(D.SPECIAUX[k]).match(/— ([^<!]+?)(?: ?!)?<\/b>/); if (m) return m[1].trim().replace(/\.$/, ''); } catch(e){} return k.replace(/_/g, ' '); }
function modeBandeaux(){ try { return localStorage.getItem('serment_bandeaux') || 'tous'; } catch(e){ return 'tous'; } }
function grandeAttaque(u, id){
  if (id === 'rupture' || GRANDES.has(id)) return true;
  const pa = (D.POUVOIRS_ALLIES || {})[u.cle];          // le dernier pouvoir appris par un allié
  return !!(pa && pa.length && pa[pa.length - 1][0] === id);
}
const BD_VIDEO = 4800;            // une super attaque filmée : on laisse la vidéo jouer (clic pour passer)
function videoBandeau(u, id, genre){
  const VA = window.VIDEOS_ATTAQUES || [], k = cleArt(u);
  const cand = genre === 'grand' ? [k + '-' + id, id, k] : genre === 'base' ? [k + '-attaque'] : genre === 'objet' ? ['objet-' + id] : [k + '-' + id, id];
  return cand.find(c => VA.includes(c)) || null;
}
function dureeBandeau(genre, fic){ return fic ? Math.min(5000, Math.max(3600, BD_VIDEO / Math.sqrt(VITESSE()))) : BD_DUREES[genre] / VITESSE(); }
function avecBandeau(u, nom, id, suite, genre){
  genre = genre || 'tech';
  if (genre === 'tech' && grandeAttaque(u, id)) genre = 'grand';
  if (id === 'rupture') genre = 'grand';
  const mode = modeBandeaux();
  if (mode === 'non' || (mode === 'grandes' && genre !== 'grand') || !document.body){ suite(); return; }
  const fic = videoBandeau(u, id, genre);
  const dur = dureeBandeau(genre, fic);
  const CC = C; C.bloque = true; C.occupe = Date.now() + dur + 500;
  let fait = false;
  const fin = () => { if (fait) return; fait = true; if (C !== CC) return; C.bloque = false; C.occupe = Date.now() + 350; suite(); };
  bandeau(u, nom, id, genre, fic, fin);
  setTimeout(fin, dur);
}
function themeBandeau(id, genre){
  if (genre === 'objet'){ const o = D.OBJETS_COMBAT[id] || {}; return o.souffle ? 'glace' : o.soin ? 'soin' : 'poison'; }
  if (genre === 'special') return 'ennemi';
  if (genre === 'base' || id === 'rupture') return id === 'rupture' ? 'feu' : 'base';
  const t = D.TECHNIQUES[id] || {};
  if (t.el) return t.el;                                       // feu, glace, lumiere
  if (t.soin || t.guerit || t.releve) return 'soin';
  if (t.buff || t.buffEquipe) return 'lumiere';
  const inf = t.inflige ? t.inflige[0] : '';
  if (inf === 'poison') return 'poison';
  if (['sommeil','peur','silence'].includes(inf)) return 'ombre';
  return 'base';
}
const FIOLES = {potion:'#c0392b', grande_potion:'#e0483a', antidote:'#4e9a3c', onguent:'#d08a2c', sels:'#e8e2d0', elixir:'#3b7fd1', panacee:'#e7b93c'};
function fiole(id){
  const c = FIOLES[id] || '#c0392b';
  return `<svg class="bd-fiole" viewBox="0 0 60 90"><path d="M24 6h12v8h-12z" fill="#7a5a3a" stroke="#222" stroke-width="2"/><path d="M22 14h16v14c10 6 16 15 16 28a24 24 0 0 1-48 0c0-13 6-22 16-28z" fill="rgba(255,255,255,.25)" stroke="#222" stroke-width="3"/><path d="M10 56a20 20 0 0 0 40 0c0-4-1-7-3-10H13c-2 3-3 6-3 10z" fill="${c}"/><circle cx="22" cy="58" r="4" fill="rgba(255,255,255,.6)"/></svg>`;
}
function artBandeau(u, k){
  const ennemi = u.camp === 'e';
  const src = k.startsWith('e:') ? `img/detoure/ennemis/${k.slice(2)}.webp` : `img/detoure/portraits/${k}.webp`;
  const cad = (window.CADRAGES || {})[k];
  if (!cad) return `<div class="bd-portrait libre" style="background-image:url('${ennemi && u.img ? 'img/' + u.img + '.jpg' : src}')"></div>`;
  const [x, y, w, h] = cad;
  const bx = w >= 1 ? 0 : x / (1 - w) * 100, by = h >= 1 ? 0 : y / (1 - h) * 100;
  return `<div class="bd-portrait" style="background-image:url('${src}');background-size:${100 / w}% ${100 / h}%;background-position:${bx}% ${by}%"></div>`;
}
function bandeau(u, nom, id, genre, fic, fin){
  let b = document.getElementById('bandeau'); if (b) b.remove();
  const k = cleArt(u), ennemi = u.camp === 'e';
  if (fic === undefined) fic = videoBandeau(u, id, genre);
  const dur = dureeBandeau(genre, fic);
  b = document.createElement('div'); b.id = 'bandeau';
  b.className = `g-${genre} t-${themeBandeau(id, genre)}${ennemi ? ' ennemi' : ''}${fic ? ' avec-video' : ''}`;
  b.style.setProperty('--d', dur + 'ms');
  const portrait = artBandeau(u, k) + (genre === 'objet' ? fiole(id) : '');
  const art = fic ? `<div class="bd-art video"><video src="video/attaques/${fic}.mp4" muted autoplay playsinline preload="auto"></video></div>` : `<div class="bd-art">${portrait}</div>`;
  b.innerHTML = `<div class="bd-fond"></div><div class="bd-bande"><div class="bd-lignes"></div>${art}<div class="bd-nom">${nom}</div></div><div class="bd-flash"></div>${fic ? '<div class="bd-passer">Clic : passer</div>' : ''}`;
  let parti = false;
  const sortir = (vite) => {
    if (parti) return; parti = true;
    b.classList.add('sort'); setTimeout(() => b.remove(), 300);
    if (vite && fin) fin();
  };
  if (fic){
    const v = b.querySelector('video');
    v.onerror = () => { const d = v.parentNode; d.classList.remove('video'); d.innerHTML = portrait; b.classList.remove('avec-video');
      setTimeout(() => sortir(true), BD_DUREES[genre] / VITESSE()); };
    b.onclick = () => sortir(true);
  }
  document.body.appendChild(b);
  if (window.Sons){
    const s = {feu:'feu', glace:'glace', lumiere:'lumiere', soin:'soin', poison:'poison', ombre:'ombre', ennemi:'rupture'}[themeBandeau(id, genre)];
    if (genre === 'grand'){ Sons.jouer('rupture'); setTimeout(() => Sons.jouer(s || 'lame'), fic ? 900 : 380); }
    else if (genre !== 'base' && s) Sons.jouer(s);
  }
  setTimeout(() => { if (!parti){ b.classList.add('sort'); } }, Math.max(120, dur - 60));
  setTimeout(() => { parti = true; b.remove(); }, dur + 300);
}
function annuler(){ if (C){ C.attente = null; dessinerCombat(); } }
function finAction(){
  const u = C.actif;
  if (u){ u.jauge = 0; }
  C.attente = null; C.menu = null; C.actif = null;
  C.occupe = Date.now() + 650;
  dessinerCombat(); verifierFin();
}
function verifierFin(){
  if (!C || C.fini) return true;
  if (!vivants('e').length){ C.fini = 'victoire'; finCombat(); return true; }
  if (!vivants('h').length){ C.fini = 'defaite'; finCombat(); return true; }
  return false;
}
function finCombat(){
  arreterCombat();
  if (window.Sons) window.Sons.jouer(C.fini === 'victoire' ? 'victoire' : 'defaite');
  C.actif = null;
  if (C.fini === 'victoire'){
    const enc = D.RENCONTRES[C.cle];
    const h = C.unites.find(x => x.cle === 'heros');
    S.pv = Math.max(1, h.pv); S.ps = h.ps;
    // les altérations qui durent survivent au combat (poison, saignement, brûlure)
    S.etats = {}; ['poison','saignement','brulure'].forEach(e => { if (h.etats[e]) S.etats[e] = {t: 2}; });
    (S.equipe || []).forEach(k => { const al = C.unites.find(x => x.cle === k); if (al) S.allies[k] = {pv:Math.max(1,al.pv), ps:al.ps}; });
    C.gain = Math.round(enc.xp * (1 + .12 * (C.delta || 0))); C.butin = enc.or || 0;
    // butin aléatoire : de temps en temps, un remède
    if (Math.random() < .3){ const o = ['antidote','onguent','sels','potion','elixir'][rnd(0,4)]; S.inv[o] = (S.inv[o] || 0) + 1; C.trouve = D.OBJETS_COMBAT[o].n; }
    (C.enfuis || []).forEach(t => { S.drap['enfui_'+t] = true; });
  }
  dessinerCombat();
}
function apresCombat(){
  const v = C.victoire, gain = C.gain, butin = C.butin; C = null;
  gagneXp(gain || 0);
  if (butin) argent(butin);
  aller(v);
}
function recommencerCombat(){
  const cle = C.cle, v = C.victoire;
  arreterCombat();
  S = JSON.parse(C.instantane);
  // on repart d'aplomb : au moins la moitié des PV et du Souffle, sans altération
  const d = derive();
  S.pv = Math.max(S.pv, Math.ceil(d.pvMax / 2)); S.ps = Math.max(S.ps, Math.ceil(d.psMax / 2)); S.etats = {};
  (S.equipe || []).forEach(k => { const st = statsAllie(k), e = S.allies[k]; if (e){ e.pv = Math.max(e.pv, Math.ceil(st.pvMax / 2)); e.ps = Math.max(e.ps, Math.ceil(st.psMax / 2)); } });
  sauver();
  demarrerCombat(cle, v);
}
function pastillesEtats(u){
  return Object.keys(u.etats || {}).map(e => `<span class="etat-p" style="background:${ETATS[e].c}" title="${ETATS[e].d}">${ETATS[e].n}${u.etats[e].t > 1 ? ' '+u.etats[e].t : ''}</span>`).join('') + (u.garde ? `<span class="etat-p" style="background:#55606b">En garde</span>` : '');
}
function carteUnite(u){
  const a = C.attente;
  let cible = false;
  if (a){
    const t = a.type === 'tech' ? D.TECHNIQUES[a.tech] : null;
    if (u.pv > 0 || (t && t.releve && u.camp === 'h')){
      if (a.type === 'attaque' && u.camp === 'e') cible = true;
      if (a.type === 'objet' && u.camp === 'h' && u.pv > 0) cible = true;
      if (t) cible = (t.cible === 'allie') === (u.camp === 'h') && (u.pv > 0 || t.releve);
    }
  }
  const fl = C.flottes.filter(f => f.cle === u.cle).map((f, i) => `<span class="flotte ${f.soin?'soin':''} ${f.crit?'crit':''} ${f.etat?'etat-'+f.etat:''}" style="animation-delay:${i*.18}s">${f.t}</span>`).join('');
  const touche = C.flottes.some(f => f.cle === u.cle && !f.soin);
  return `<div class="unite ${C.actif===u?'actif':''} ${u.pv<=0?'mort':''} ${cible?'cible':''} ${touche?'touche':''}" data-cle="${u.cle}" ${cible?`onclick="Jeu._viser('${u.cle}')"`:''}>
    <div class="silhouette">${u.img ? (estPerso(u.img) ? imgPerso(u.img) : `<img class="vignette" src="img/${u.img}.jpg" alt="" onerror="this.remove()">`) : ''}</div>
    <div class="plaque"><b>${u.nom}</b><span class="chiffres">PV ${u.pv}/${u.pvMax}</span>${barre(u.pv,u.pvMax)}
    ${u.psMax ? `<span class="chiffres">Souffle ${u.ps}/${u.psMax}</span>${barre(u.ps,u.psMax,'sp')}` : ''}
    <div class="jauge" title="Barre de temps"><i style="width:${u.pv > 0 ? u.jauge : 0}%"></i></div>
    <div class="etats">${pastillesEtats(u)}</div></div>${fl}</div>`;
}
function dessinerCombat(){
  majHud();
  const u = C.actif, a = C.attente;
  let cmd = '', consigne = '';
  if (C.fini === 'victoire'){
    cmd = `<div class="fin-combat"><h2>Victoire</h2><p>+${C.gain} points d'expérience${C.butin ? ` · ${C.butin} couronnes` : ''}${C.trouve ? ` · ${C.trouve}` : ''}</p><button class="gros" onclick="Jeu._apresCombat()">Continuer</button></div>`;
  } else if (C.fini === 'defaite'){
    cmd = `<div class="fin-combat"><h2>Défaite</h2><p>Vous vous effondrez sur les dalles froides…</p><button class="gros" onclick="Jeu._recommencerCombat()">Recommencer le combat <span class="test">au moins 50 % de PV et de Souffle, sans altération</span></button></div>`;
  } else if (u && u.camp === 'h'){
    if (a){
      consigne = a.type === 'objet' ? `${D.OBJETS_COMBAT[a.objet].n} : sur qui ?` : (a.type === 'tech' && D.TECHNIQUES[a.tech].cible === 'allie') ? 'Sur qui ?' : 'Choisissez une cible.';
      cmd = `<div class="commandes"><button onclick="Jeu._annuler()">Annuler</button></div>`;
    } else {
      consigne = `À ${u.nom} d'agir.`;
      const sil = a_(u, 'silence');
      const techs = techsDisponibles(u).map(([k, t]) => `<button class="sous" onclick="Jeu._cmd('tech','${k}')" ${u.ps<t.cout||sil?'disabled':''} title="${t.d}">${t.n} <span class="cout">${t.cout}</span></button>`).join('');
      const objs = Object.keys(D.OBJETS_COMBAT).filter(k => S.inv[k] > 0).map(k => `<button class="sous" onclick="Jeu._cmd('objet','${k}')" title="${D.OBJETS_COMBAT[k].d}">${D.OBJETS_COMBAT[k].n} <span class="cout">×${S.inv[k]}</span></button>`).join('');
      cmd = `<div class="commandes">
        <button onclick="Jeu._cmd('attaque')" data-pad="1">Attaque</button>
        <button onclick="Jeu._cmd('menu','tech')" class="${C.menu==='tech'?'ouvert':''}" ${!u.tech.length?'disabled':''}>Techniques ${sil ? '(silence)' : '▸'}</button>
        ${C.menu === 'tech' ? `<div class="sousmenu">${techs}</div>` : ''}
        <button onclick="Jeu._cmd('menu','objet')" class="${C.menu==='objet'?'ouvert':''}" ${!objs?'disabled':''}>Objets ▸</button>
        ${C.menu === 'objet' ? `<div class="sousmenu">${objs}</div>` : ''}
        <button onclick="Jeu._cmd('garde')">Garde</button>
        ${peutFuir() ? `<button onclick="Jeu._cmd('fuite')" title="Quitter le combat. Les ennemis restent sur place.">Fuir <span class="cout">${chanceFuite()} %</span></button>` : ''}
        ${C.rupture >= 100 ? `<button class="rup" onclick="Jeu._cmd('rupture')">Rupture</button>` : ''}
      </div>`;
    }
  } else consigne = '';
  fond(decorCourant || S.decor || 'lieux/bastion_exterieur', true);
  $('#vue').innerHTML = `<div class="combat ${C.secousse ? 'secousse' : ''}">
    <div class="terrain">
      <div class="camp ennemis">${C.unites.filter(x => x.camp==='e').map(carteUnite).join('')}</div>
      <div class="consigne">${consigne}</div>
      <div class="camp heros">${C.unites.filter(x => x.camp==='h').map(carteUnite).join('')}</div>
    </div>
    <div class="pupitre">
      <div class="rupture">Jauge de Rupture ${C.rupture}%${barre(C.rupture,100,'rup')}</div>
      ${cmd}
      <div class="journalcombat">${C.journal.slice(0,8).map(l => `<div>${l}</div>`).join('')}</div>
    </div>
  </div>`;
  jouerFx(C.fx);
  if (window.Sons) C.fx.forEach(f => window.Sons.fx(f.type, f.crit));
  C.flottes = []; C.fx = []; C.secousse = false;
  if (window.Manette) window.Manette.focus();
}
// Effets visuels : entailles, flèches, flammes, soins…
function jouerFx(liste){
  liste.forEach((f, i) => {
    const el = document.querySelector(`.unite[data-cle="${f.cle}"] .silhouette`); if (!el) return;
    const d = document.createElement('div');
    d.className = `fx fx-${f.type}${f.crit ? ' fx-crit' : ''}`;
    d.style.animationDelay = (i * .12) + 's';
    if (f.type === 'fleche' || f.type === 'griffe' || f.type === 'magie' || f.type === 'feu' || f.type === 'glace' || f.type === 'soin' || f.type === 'poison' || f.type === 'lumiere')
      for (let k = 0; k < 3; k++){ const p = document.createElement('span'); p.style.setProperty('--k', k); d.appendChild(p); }
    el.appendChild(d);
    setTimeout(() => d.remove(), 1200 + i * 120);
  });
}

/* ==========================================================
   API publique
   ========================================================== */
window.Jeu = {
  T, a, drapeau, aPreuve, ajoutePreuve, ajouteCodex, loyaute, blesse, soigne, gagneXp, equipe, toast, derive,
  horloge, avancer, argent, recrute, renvoie, reputation, repos, entrerDonjon, imgSalle,
  aller, choisir, carnet, menu, fermer, entrerSalle, allerPlan,
  padB, modale, sauver,
  lireElements(els){ stopVoix(); file = els.filter(e => e && e.textContent.trim()); if (file.length) setTimeout(suivante, 150); },
  get S(){ return S; },
  demarrer(){ ecranTitre(); },
  titre(){ fermer(); ecranTitre(); },
  nouvellePartie(){ crea = {nom:'', origine:null, vocation:null, difficulte:'normal'}; S = nouvelEtat(); afficher(); },
  continuer(){ S = charger(); if (S) afficher(); },
  _sauver(){ sauver(); },
  _imgErr: imgErr, _crea: creaChamp, _creaValider: creaValider,
  _presenterPreuve: presenterPreuve, _persoErr: persoErr, fond, livre, _boire: boire,
  _exporter: exporter, _importer: importer, _importerOk: importerOk,
  _echanger: echanger,
  _jouer: jouer,
  _narrateur(){ try { localStorage.setItem('serment_narrateur', narrActif() ? 'non' : 'oui'); } catch(e){} stopVoix(); menu(); },
  _debit(){ try { const v = localStorage.getItem('serment_debit') || '1'; localStorage.setItem('serment_debit', {'0.9':'1', '1':'1.15', '1.15':'0.9'}[v] || '1'); } catch(e){} menu(); },
  _voixNarr(){ if (!window.speechSynthesis) return; const vs = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)); if (!vs.length) return; const cur = voixNav || choisirVoixNav(); voixNav = vs[(vs.indexOf(cur) + 1) % vs.length]; try { localStorage.setItem('serment_voix_narr', voixNav.name); } catch(e){} stopVoix(); const u = new SpeechSynthesisUtterance('Voici ma voix. Je serai votre narrateur.'); u.voice = voixNav; u.lang = voixNav.lang; speechSynthesis.speak(u); menu(); },
  _exporterNarr(){ let m = {}; try { m = JSON.parse(localStorage.getItem('serment_narr_manquants') || '{}'); } catch(e){} const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(m, null, 1)], {type:'application/json'})); a.download = 'narration_manquante.json'; a.click(); },
  _basculerVoix(){ try { localStorage.setItem('serment_voix', voixActives() ? 'non' : 'oui'); } catch(e){} stopVoix(); menu(); },
  hashTexte,
  enCombat: () => !!C,
  _combat: demarrerCombat,
  entrerPlateau: (id, reset) => window.Explo.entrerPlateau(id, reset),
  entrerCarte: (id, pos) => window.Explo.entrerCarte(id, pos),
  plateauFait: k => window.Explo.marquerFait(k),
  _int: {art, majHud, sauver, lancerDe, aller, toast, barre, esc, T, D, modale, fermer, get S(){ return S; }, set S(v){ S = v; }, afficher, get C(){ return C; }},
  _remede(k){ const o = D.OBJETS_COMBAT[k]; if (!(S.inv[k] > 0)) return; S.inv[k]--; (o.guerit || []).forEach(e => { if (S.etats) delete S.etats[e]; }); if (o.soin) soigne(o.soin); toast(`${o.n} : vous allez mieux.`); sauver(); carnet('equipe'); },
  _pleinEcran(garder){ try { if (document.fullscreenElement && !garder) document.exitFullscreen(); else if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); } catch(e){} fermer(); },
  quitter(){
    sauver();
    try { if (location.protocol.startsWith('http') && /localhost|127\.0\.0\.1/.test(location.host)) fetch('/__quitter', {cache:'no-store'}).catch(() => {}); } catch(e){}
    stopVoix(); try { if (window.Sons) Sons.musique(null); } catch(e){}
    setTimeout(() => { try { window.close(); } catch(e){} }, 250);
    setTimeout(() => { $('#hud').hidden = true; fond('titre/ecran_titre'); $('#vue').innerHTML = `<div class="titre"><div></div><div class="page"><h1>À bientôt</h1><p>La partie est sauvegardée. Vous pouvez fermer cette fenêtre.</p><button class="gros sec" onclick="Jeu.titre()">Revenir à l'accueil</button></div></div>`; }, 700);
  },
  _testManette(){
    let pads = [], err = null;
    try { pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean); } catch(e){ err = e.message; }
    const etat = err ? `<p class="ko">Le navigateur refuse l'accès à la manette ici (${err}). Lancez le jeu avec <b>JOUER.bat</b>.</p>`
      : !navigator.getGamepads ? `<p class="ko">Ce navigateur ne gère pas les manettes.</p>`
      : !pads.length ? `<p>Aucune manette vue pour l'instant. <b>Appuyez sur un bouton de la manette</b> (A par exemple) : le navigateur ne la montre qu'après un premier appui.</p>`
      : pads.map(p => `<p><b>${esc(p.id)}</b> (${p.mapping || 'disposition inconnue'})<br>Boutons appuyés : ${p.buttons.map((b, i) => b.pressed ? i : null).filter(x => x !== null).join(', ') || 'aucun'} · stick : ${p.axes.slice(0,2).map(a => a.toFixed(1)).join(' / ')}</p>`).join('');
    modale(`<button class="ferme" onclick="Jeu.fermer()">×</button><h3>Test de la manette</h3>${etat}
      <p>Le jeu a reçu : <b>${(window.Manette && Manette.derniere) || 'rien pour l\'instant'}</b></p>
      <p class="note">Si les boutons ne correspondent pas (A qui fait autre chose, croix qui ne marche pas), configurez-les :</p>
      <div class="choix"><button onclick="Jeu._configManette()">Configurer les boutons</button>${(()=>{try{return localStorage.getItem('serment_pad_map')}catch(e){return null}})() ? `<button onclick="localStorage.removeItem('serment_pad_map');Jeu._testManette()">Revenir aux boutons standard</button>` : ''}</div>
      <p class="note">Page : ${location.protocol === 'file:' ? 'fichier ouvert directement (si la manette ne répond pas, utilisez JOUER.bat)' : location.host} · ${window.isSecureContext ? 'contexte sécurisé' : 'contexte NON sécurisé'}</p>
      <div class="choix"><button onclick="Jeu._testManette()">Actualiser</button><button onclick="Jeu.fermer()">Fermer</button></div>`);
    clearTimeout(Jeu._tm); Jeu._tm = setTimeout(() => { if (!$('#modale').hidden && $('#modale h3') && $('#modale h3').textContent === 'Test de la manette') Jeu._testManette(); }, 250);
  },
  _configManette(){
    clearTimeout(Jeu._tm);
    const etapes = [['A','A (valider)'],['B','B (retour)'],['X','X (fouiller)'],['Y','Y (carnet)'],['LB','LB (gâchette haute gauche)'],['RB','RB (gâchette haute droite)'],['START','Start (menu)'],['SELECT','Select / View (carte)'],['HAUT','la croix vers le HAUT'],['BAS','la croix vers le BAS'],['GAUCHE','la croix vers la GAUCHE'],['DROITE','la croix vers la DROITE']];
    const carte = {}; let i = 0, id = null, avant = null;
    const lire = () => { try { return [...navigator.getGamepads()].filter(Boolean); } catch(e){ return []; } };
    const dessine = () => modale(`<button class="ferme" onclick="Jeu._finConfig()">×</button><h3>Configurer la manette</h3>
      <p>Appuyez sur <b>${etapes[i][1]}</b>…</p><p class="note">${i + 1} sur ${etapes.length} · si un bouton n'existe pas, cliquez « Passer ».</p>
      <div class="choix"><button onclick="Jeu._passerConfig()">Passer</button><button onclick="Jeu._finConfig()">Annuler</button></div>`);
    const fin = ok => { cancelAnimationFrame(Jeu._cfg); Jeu._cfg = null;
      if (ok && id){ try { localStorage.setItem('serment_pad_map', JSON.stringify({id, b: carte})); } catch(e){} toast('Manette configurée.'); }
      Jeu._testManette(); };
    Jeu._finConfig = () => fin(false);
    Jeu._passerConfig = () => { i++; if (i >= etapes.length) fin(true); else dessine(); };
    dessine();
    const tour = () => {
      const p = lire().find(p => p.buttons.some(b => b.pressed)) ;
      const presses = p ? p.buttons.map((b, k) => b.pressed ? k : -1).filter(k => k >= 0) : [];
      const cle = presses.join(',');
      if (p && presses.length === 1 && cle !== avant && !Object.keys(carte).includes(String(presses[0]))){
        id = p.id; carte[presses[0]] = etapes[i][0]; i++;
        if (i >= etapes.length) return fin(true);
        dessine();
      }
      avant = cle;
      Jeu._cfg = requestAnimationFrame(tour);
    };
    Jeu._cfg = requestAnimationFrame(tour);
  },
  _stick(){ try { const v = localStorage.getItem('serment_stick') || 'croix'; localStorage.setItem('serment_stick', {croix:'analogique', analogique:'off', off:'croix'}[v]); } catch(e){} menu(); },
  _deplacement(){ try { localStorage.setItem('serment_deplacement', localStorage.getItem('serment_deplacement') === 'cases' ? 'libre' : 'cases'); } catch(e){} menu(); },
  _generique(fin){ if (!window.Cine) return fin && fin(); if (window.Sons) Sons.attenuer(true); window.Cine.jouer('generique', () => { if (window.Sons) Sons.attenuer(false); fin ? fin() : titre(); }); },
  _generiqueFin(){ try { localStorage.setItem('serment_fin_vue', '1'); } catch(e){} if (!window.Cine) return; if (window.Sons) Sons.attenuer(true); window.Cine.jouer('generique_fin', () => { if (window.Sons) Sons.attenuer(false); afficher(); }); },
  _nouvelleAvecGenerique(){
    let vu = false; try { vu = localStorage.getItem('serment_generique_vu') === '1' || localStorage.getItem('serment_cines') === 'non'; localStorage.setItem('serment_generique_vu', '1'); } catch(e){}
    if (vu) return Jeu.nouvellePartie();
    Jeu._generique(() => Jeu.nouvellePartie());
  },
  _bd(cle, nom, id, genre){ const u = C && C.unites.find(x => x.cle === cle); if (u) bandeau(u, nom, id, genre); },
  _voixPnj(){ try { localStorage.setItem('serment_voix_pnj', voixPnjActives() ? 'non' : 'oui'); } catch(e){} menu(); },
  _bandeaux(){ const ordre = ['tous', 'grandes', 'non']; try { localStorage.setItem('serment_bandeaux', ordre[(ordre.indexOf(modeBandeaux()) + 1) % 3]); } catch(e){} menu(); },
  _cines(){ try { localStorage.setItem('serment_cines', localStorage.getItem('serment_cines') === 'non' ? 'oui' : 'non'); } catch(e){} menu(); },
  _difficulte(){ S.difficulte = {facile:'normal', normal:'difficile', difficile:'facile'}[S.difficulte || 'normal']; sauver(); menu(); },
  _vitesse(){ try { const v = localStorage.getItem('serment_vitesse') || 'normal'; localStorage.setItem('serment_vitesse', {lent:'normal', normal:'rapide', rapide:'lent'}[v]); } catch(e){} menu(); },
  _cmd: commande, _viser: viser, _annuler: annuler, _apresCombat: apresCombat, _recommencerCombat: recommencerCombat
};
})();
