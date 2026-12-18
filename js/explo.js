/* ==========================================================
   LE SERMENT DES CENDRES — exploration
   1. Plateaux à cases, façon HeroQuest (intérieurs, donjons)
   2. Cartes décorées avec trajets (extérieur)
   ========================================================== */
(function(){
'use strict';
const D = window.DONNEES;
const I = () => window.Jeu._int;
const J = () => window.Jeu;
const $ = s => document.querySelector(s);
const cle = (x, y) => x + ',' + y;
const DIRS = [[1,0],[-1,0],[0,1],[0,-1]];

/* ---------- Pictogrammes ---------- */
const ICONES = {
  coffre: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="11" rx="1.5" fill="#8a5a2b" stroke="#3b2414" stroke-width="1.4"/><path d="M3 12h18" stroke="#3b2414" stroke-width="1.4"/><path d="M5 9c0-4 14-4 14 0" fill="#a06a35" stroke="#3b2414" stroke-width="1.4"/><rect x="10.5" y="11" width="3" height="4" fill="#d9b24a" stroke="#3b2414"/></svg>',
  sortie: '<svg viewBox="0 0 24 24"><path d="M4 20h4v-4h4v-4h4V8h4" fill="none" stroke="#33281f" stroke-width="2.2"/><path d="M16 4l4 4-4 4" fill="none" stroke="#8f3b26" stroke-width="2"/></svg>',
  piege: '<svg viewBox="0 0 24 24"><path d="M3 20l3-9 3 9 3-11 3 11 3-9 3 9z" fill="#7d7a74" stroke="#33281f" stroke-width="1.2"/></svg>',
  evenement: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#efe5cf" stroke="#8f3b26" stroke-width="2"/><path d="M12 6v8M12 16.5v1.5" stroke="#8f3b26" stroke-width="2.4" stroke-linecap="round"/></svg>',
  levier: '<svg viewBox="0 0 24 24"><rect x="5" y="16" width="14" height="4" fill="#7d7a74" stroke="#33281f"/><path d="M12 16L17 5" stroke="#33281f" stroke-width="2.2"/><circle cx="17" cy="5" r="2.4" fill="#8f3b26"/></svg>',
  ville: '<path d="M4 20V10l4-3 4 3v10M12 20V7l4-4 4 4v13M2 20h20" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  foret: '<path d="M8 21v-4M16 21v-3M8 3l-5 9h10zM8 8l-6 10h12zM16 6l-4 8h8zM16 10l-5 9h10z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  tour: '<path d="M8 21V8h8v13M7 8V4h2v2h2V4h2v2h2V4h2v4M11 21v-4h2v4" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  grotte: '<path d="M2 20c2-9 5-14 10-14s8 5 10 14zM8 20c0-4 2-7 4-7s4 3 4 7" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  ruine: '<path d="M4 21V9M9 21V6M15 21v-8M20 21V10M2 21h20M3 9h3M8 6h3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  camp: '<path d="M2 20L12 5l10 15zM12 5v15M9 20l3-6 3 6" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  pont: '<path d="M2 15c4-6 16-6 20 0M2 15v4M22 15v4M7 12v7M12 11v8M17 12v7" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  source: '<path d="M12 3c-4 6-6 9-6 12a6 6 0 0012 0c0-3-2-6-6-12z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  maison: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  temple: '<path d="M3 9l9-5 9 5M4 9h16M6 9v10M10 9v10M14 9v10M18 9v10M3 20h18" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  forge: '<path d="M4 10h12l4 3H8l-4-3zM9 13v4h6v-4M7 20h10M12 3v4M9 5l1 2M15 5l-1 2" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  mine: '<path d="M4 20L14 6M10 4c4 0 8 2 10 6M2 20h20" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  porte: '<path d="M6 21V7a6 6 0 0112 0v14M3 21h18M12 12v2" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  puits: '<ellipse cx="12" cy="9" rx="8" ry="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 9v7c0 2 4 3 8 3s8-1 8-3V9" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  brume: '<path d="M3 9h12M6 13h15M3 17h11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  dragon: '<path d="M3 15c3-1 5-4 6-8 2 3 4 4 7 4l5-3-2 5 2 4-6-1c-2 2-6 4-12 3 2-1 3-2 0-4z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  palais: '<path d="M3 20V11h4V7l5-4 5 4v4h4v9M3 20h18M10 20v-5h4v5M7 11h10" fill="none" stroke="currentColor" stroke-width="1.7"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" class="glyphe">${ICONES[n] || ICONES.evenement}</svg>`;

/* ==========================================================
   1. PLATEAU
   ========================================================== */
// Construit la carte d'un plateau à partir de salles rectangulaires et de couloirs.
// salles : [lettre, x1, y1, x2, y2] ; couloirs : [x1, y1, x2, y2] (lignes droites)
// portes, secrets : [x, y] ; objets : [lettre, x, y] ; depart : [x, y]
function construire(p){
  const g = Array.from({length:p.h}, () => Array(p.w).fill(' '));
  const met = (x, y, c) => { if (g[y] && x >= 0 && x < p.w) g[y][x] = c; };
  (p.salles || []).forEach(([l,x1,y1,x2,y2]) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) met(x, y, l); });
  (p.couloirs || []).forEach(([x1,y1,x2,y2]) => {
    const dx = Math.sign(x2-x1), dy = Math.sign(y2-y1); let x = x1, y = y1;
    while (true){ if (g[y][x] === ' ') met(x, y, '.'); if (x === x2 && y === y2) break; x += dx; y += dy; }
  });
  (p.lave || []).forEach(([x1,y1,x2,y2]) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) met(x, y, '~'); });
  (p.portes || []).forEach(([x,y]) => met(x, y, '+'));
  (p.secrets || []).forEach(([x,y]) => met(x, y, '='));
  (p.objets || []).forEach(([l,x,y]) => met(x, y, l));
  if (p.depart) met(p.depart[0], p.depart[1], '@');
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++){
    if (g[y][x] !== ' ') continue;
    let pres = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const c = g[y+dy] && g[y+dy][x+dx]; if (c && c !== ' ' && c !== '#') pres = true; }
    if (pres) g[y][x] = '#';
  }
  return g.map(r => r.join(''));
}

/* ---------- Habillage des plateaux : sols, murs, portes, mobilier, pions vus de dessus ----------
   Les images vivent dans img/plateau/. Tant qu'une image manque, le plateau garde son rendu simple. */
const MEUBLES = {            // l x h en cases, 'mur' = adossé à un mur, 'centre' = au milieu de la salle
  tonneau:[1,1,'mur'], caisse:[1,1,'mur'], jarre:[1,1,'mur'], chandelier:[1,1,'mur'], brasero:[1,1,'centre'],
  ossements:[1,1,'mur'], cranes:[1,1,'mur'], gravats:[1,1,'mur'], statue:[1,1,'mur'], chaines:[1,1,'mur'],
  niche:[2,1,'mur'], stele:[1,1,'mur'], enclume:[1,1,'centre'], colonne:[1,1,'centre'], seau:[1,1,'mur'],
  etagere:[2,1,'mur'], etabli:[2,1,'mur'], lit_camp:[2,1,'mur'], rack_armes:[2,1,'mur'],
  table:[2,1,'centre'], sarcophage:[2,1,'centre'], tombeau_noir:[2,1,'centre'], autel:[2,1,'mur'],
  forge_foyer:[2,2,'centre'], puits_eau:[2,2,'centre'], nid:[2,2,'centre']
};
const HABILLAGE = {
  caves:{theme:'cave', salles:{
    e:['gravats','tonneau'], b:['etagere','etagere','etagere','table','chandelier'], c:['tonneau','tonneau','tonneau','caisse','caisse','jarre'],
    o:['tombeau_noir','ossements','cranes','cranes','ossements'], p:['puits_eau','seau'], s:['gravats','caisse']}},
  catacombes:{theme:'crypte', salles:{
    a:['chandelier','gravats'], r:['sarcophage','sarcophage','sarcophage','sarcophage','chandelier','chandelier'],
    g:['niche','niche','niche','niche','rack_armes'], o:['cranes','cranes','cranes','ossements','ossements'],
    c:['lit_camp','lit_camp','rack_armes','autel','jarre'], k:['statue','statue','chaines'], z:['ossements','statue','gravats'],
    y:['colonne','colonne','colonne','colonne','brasero','brasero']}},
  engloutie:{theme:'forge', salles:{
    a:['gravats','caisse'], e:['enclume','enclume','enclume','enclume','brasero'], l:['brasero'],
    c:['chaines','chaines','chaines','seau','gravats'], t:['forge_foyer','enclume','etabli','rack_armes'],
    n:['brasero','brasero','brasero'], s:['statue','statue','brasero','brasero','colonne','colonne']}},
  puits:{theme:'puits', salles:{
    c:['gravats','ossements'], e:['ossements','ossements','cranes'], n:['nid','ossements'], v:['colonne','colonne','statue'],
    m:['stele','stele','stele','chandelier'], a:['colonne','colonne','brasero','brasero'], f:['colonne','colonne','colonne','colonne']}}
};
const PIONS = {   // portrait -> pion vu de dessus
  'portraits/heros_lame':'heros_lame', 'portraits/heros_eclaireur':'heros_eclaireur', 'portraits/heros_lettre':'heros_lettre', 'portraits/heros_parleur':'heros_parleur',
  'ennemis/rat_cendre':'rat_cendre', 'ennemis/gisant':'gisant', 'ennemis/mort_catacombes':'mort_catacombes', 'ennemis/chasseur_pale':'chasseur_pale',
  'ennemis/gardien_rois':'gardien_rois', 'ennemis/garde_braise':'garde_braise', 'ennemis/efface':'efface',
  'ennemis/morvann_braise':'morvann_braise', 'ennemis/korrath_revenant':'korrath_revenant', 'ennemis/echo_pale':'echo_pale'
};
const SPRITE_NOMS = {'portraits/lysa':'lysa', 'portraits/brann':'brann', 'portraits/odo':'odo', 'portraits/dorran':'dorran', 'portraits/neris':'neris', 'portraits/braise':'braise'};
function alea(graine){ let a = 0; for (const c of graine) a = (Math.imul(a, 31) + c.charCodeAt(0)) | 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function habiller(id, A, def){
  A.deco = []; A.bloc = new Set();
  const base = HABILLAGE[id] || {salles:{}}, sup = {};
  Object.entries((def && def.salles) || {}).forEach(([l, sd]) => { if (sd && sd.deco) sup[l] = sd.deco; });
  const H = {theme: (def && def.theme) || base.theme, salles: Object.assign({}, sup, base.salles)};
  if (!Object.keys(H.salles).length) return;
  const at = (x, y) => (A.g[y] && A.g[y][x]) || {t:'vide'};
  const murLike = c => c.t === 'mur' || c.t === 'secret' || c.t === 'vide';
  const porteLike = c => c.t === 'porte' || c.t === 'secret';
  const interdits = new Set();
  A.objets.forEach(o => { interdits.add(cle(o.x,o.y)); DIRS.forEach(([dx,dy]) => interdits.add(cle(o.x+dx, o.y+dy))); });
  if (A.depart) interdits.add(cle(A.depart.x, A.depart.y));
  for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++){
    const cc = A.g[y][x]; if (!porteLike(cc) && !(cc.t === 'sol' && !cc.s)) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) interdits.add(cle(x+dx, y+dy));
    if (porteLike(cc)) for (const [dx,dy] of DIRS) for (let k = 2; k <= 3; k++) interdits.add(cle(x+dx*k, y+dy*k));
  }
  const atteignables = bloc => {   // toutes les portes ouvertes, secrets compris
    if (!A.depart) return 0;
    const vu = new Set([cle(A.depart.x, A.depart.y)]), f = [[A.depart.x, A.depart.y]];
    while (f.length){ const [x,y] = f.pop();
      for (const [dx,dy] of DIRS){ const nx = x+dx, ny = y+dy, k = cle(nx,ny), c = at(nx,ny);
        if (vu.has(k) || bloc.has(k) || !(c.t === 'sol' || porteLike(c))) continue; vu.add(k); f.push([nx,ny]); } }
    return vu.size;
  };
  // les statues d'énigme sont des obstacles permanents
  A.objets.forEach(o => { const d = (def && def.objets && def.objets[o.lettre]) || {}; if (d.type === 'statue') A.bloc.add(cle(o.x, o.y)); });
  let reference = atteignables(A.bloc);
  for (const s in H.salles){
    const rnd = alea(id + s), cases = [];
    for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++) if (A.g[y][x].s === s && A.g[y][x].t === 'sol') cases.push([x,y]);
    const libre = (x, y) => { const c = at(x,y); return c.t === 'sol' && c.s === s && !interdits.has(cle(x,y)) && !A.bloc.has(cle(x,y)); };
    for (const nom of H.salles[s]){
      const [l, h, mode] = MEUBLES[nom];
      const essais = [];
      for (const [x,y] of cases) for (const rot of (l === h ? [0] : [0, 1])){
        const w = rot ? h : l, hh = rot ? l : h, cel = [];
        for (let dy = 0; dy < hh; dy++) for (let dx = 0; dx < w; dx++) cel.push([x+dx, y+dy]);
        if (!cel.every(([a,b]) => libre(a,b))) continue;
        // côté du mur : 0 haut, 1 droite, 2 bas, 3 gauche
        const cotes = [cel.every(([a,b]) => b !== y || murLike(at(a,b-1))), cel.every(([a,b]) => a !== x+w-1 || murLike(at(a+1,b))),
                       cel.every(([a,b]) => b !== y+hh-1 || murLike(at(a,b+1))), cel.every(([a,b]) => a !== x || murLike(at(a-1,b)))];
        const contreMur = cotes.findIndex((v,i) => v && ((i % 2 === 0) ? w >= hh : hh >= w));
        const auCentre = cel.every(([a,b]) => DIRS.every(([dx,dy]) => !murLike(at(a+dx,b+dy))));
        if (mode === 'mur' && contreMur < 0) continue;
        const score = (mode === 'centre' ? (auCentre ? 2 : 0) : 2) + rnd();
        essais.push({x, y, w, h:hh, cel, cote: mode === 'mur' ? contreMur : (rot ? 1 : 0), score});
      }
      essais.sort((a,b) => b.score - a.score);
      for (const e of essais.slice(0, 12)){
        const test = new Set(A.bloc); e.cel.forEach(([a,b]) => test.add(cle(a,b)));
        if (atteignables(test) !== reference - e.cel.length) continue;
        e.cel.forEach(([a,b]) => A.bloc.add(cle(a,b)));
        // garder un espace autour pour ne pas tout coller
        reference -= e.cel.length;
        A.deco.push({nom, x:e.x, y:e.y, w:e.w, h:e.h, cote:e.cote, l, hl:h});
        break;
      }
    }
  }
}
const cache = {}, GEN = {};
/* Définition du plateau pour la partie en cours : générée (graine) ou fixe (anciennes sauvegardes) */
function graineDe(id){
  const S = I().S, P = S.plateaux && S.plateaux[id];
  if (!window.Donjons || !window.Donjons.gabarit(id) || window.__donjonsFixes) return null;
  if (P && !P.graine) return null;                 // partie commencée avant les donjons générés
  if (P && P.graine) return P.graine;
  S.graines = S.graines || {};
  if (!S.graines[id]) S.graines[id] = Math.floor(Math.random() * 1e9).toString(36);
  return S.graines[id];
}
function defP(id){
  const g = graineDe(id);
  if (!g) return D.PLATEAUX[id];
  const k = id + ':' + g;
  if (!GEN[k]) GEN[k] = window.Donjons.generer(id, g);
  return GEN[k];
}
function analyser(id){
  const gr = graineDe(id), ck = id + ':' + (gr || 'fixe');
  if (cache[ck]) return cache[ck];
  const def = defP(id);
  const lignes = def.carte;
  const H = lignes.length, W = Math.max(...lignes.map(l => l.length));
  const brut = (x, y) => (lignes[y] && lignes[y][x]) || ' ';
  const g = [];
  const objets = [];
  let depart = null;
  for (let y = 0; y < H; y++){
    g.push([]);
    for (let x = 0; x < W; x++){
      const c = brut(x, y);
      let t = 'vide', s = null;
      if (c === '#') t = 'mur';
      else if (c === '.') t = 'sol';
      else if (/[a-z]/.test(c)){ t = 'sol'; s = c; }
      else if (c === '+') t = 'porte';
      else if (c === '~') t = 'lave';
      else if (c === ':') t = 'eau';
      else if (c === '=') t = 'secret';
      else if (c === '@' || /[A-Z0-9!$%&*?^<>{}|;]/.test(c)){
        t = 'sol';
        for (const [dx,dy] of DIRS){ const n = brut(x+dx, y+dy); if (/[a-z]/.test(n)){ s = n; break; } }
        if (c === '@') depart = {x, y};
        else objets.push({id:c + '_' + x + '_' + y, lettre:c, x, y});
      }
      g[y].push({t, s});
    }
  }
  // seconde passe : un objet entouré d'objets hérite de la salle d'un voisin
  for (let pass = 0; pass < 3; pass++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const c = g[y][x]; if (c.t !== 'sol' || c.s || !/[A-Z0-9@!$%&*?^<>{}|;]/.test(brut(x,y))) continue;
    for (const [dx,dy] of DIRS){ const n = g[y+dy] && g[y+dy][x+dx]; if (n && n.s){ c.s = n.s; break; } }
  }
  const res = cache[ck] = {W, H, g, objets, depart};
  habiller(id, res, def);
  return res;
}
function etat(id){
  const S = I().S;
  S.plateaux = S.plateaux || {};
  if (!S.plateaux[id]){
    const A = analyser(id);
    S.plateaux[id] = {x:A.depart.x, y:A.depart.y, vus:{}, portes:{}, secrets:{}, faits:{}, trouves:{}, fouilles:{}, salle:null, combat:null, etats:{}, seq:{}, graine: graineDe(id)};
  }
  return S.plateaux[id];
}
/* Les donjons générés ont des niveaux avant la salle de l'histoire : on entre au premier qui n'est pas fini */
function etageCourant(id){
  const S = I().S;
  if (String(id).includes('~') || !window.Donjons || !window.Donjons.etages) return id;
  const n = window.Donjons.etages(id);
  if (!n || !graineDe(id)) return id;
  if (S.plateaux && S.plateaux[id]) return id;          // déjà arrivé au fond
  S.drap = S.drap || {};
  for (let k = 1; k <= n; k++) if (!S.drap['etage_' + id + '_' + k]) return id + '~' + k;
  return id;
}
function entrerPlateau(id, reset){
  const S = I().S;
  if (reset && S.plateaux) delete S.plateaux[id];
  id = etageCourant(id);
  S.explo = {type:'plateau', id};
  const P = etat(id);
  reveler(id, P.x, P.y);
  P.salle = analyser(id).g[P.y][P.x].s;
  S.scene = 'plateau'; I().sauver(); I().afficher();
}
function defObjet(id, o){ return defP(id).objets[o.lettre] || {}; }
function objetsActifs(id){
  const S = I().S, P = etat(id), A = analyser(id);
  return A.objets.filter(o => {
    const d = defObjet(id, o);
    if (P.faits[o.id]) return false;
    if (d.si && !d.si(S)) return false;
    return true;
  }).map(o => { const m = P.mob && P.mob[o.id]; return m ? Object.assign({}, o, {x: m[0], y: m[1]}) : o; });
}
function objetEn(id, x, y){ return objetsActifs(id).find(o => o.x === x && o.y === y); }
function cellule(id, x, y){ const A = analyser(id); return (A.g[y] && A.g[y][x]) || {t:'vide'}; }
function estPorte(id, P, x, y){ const c = cellule(id,x,y); return c.t === 'porte' || (c.t === 'secret' && P.secrets[cle(x,y)]); }
function passable(id, P, x, y){
  const c = cellule(id, x, y);
  if (c.t === 'sol') return !analyser(id).bloc.has(cle(x,y));
  if (estPorte(id, P, x, y)) return !!P.portes[cle(x,y)];
  return false;
}
function voirSalle(id, P, s){
  const A = analyser(id);
  for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++){
    if (A.g[y][x].s !== s) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
      const c = A.g[y+dy] && A.g[y+dy][x+dx]; if (!c) continue;
      if (c.s === s || c.t !== 'sol') P.vus[cle(x+dx,y+dy)] = 1;
      if (c.t === 'lave' || c.t === 'eau') P.vus[cle(x+dx,y+dy)] = 1;
    }
  }
}
function voirLigne(id, P, x0, y0){
  for (const [dx,dy] of DIRS){
    let x = x0, y = y0;
    for (let k = 0; k < 30; k++){
      x += dx; y += dy;
      const c = cellule(id, x, y);
      P.vus[cle(x,y)] = 1;
      // murs de part et d'autre du couloir
      P.vus[cle(x+dy, y+dx)] = 1; P.vus[cle(x-dy, y-dx)] = 1;
      if (c.t !== 'sol') break;
      if (c.s){ voirSalle(id, P, c.s); break; }
    }
  }
}
function reveler(id, x, y){
  const P = etat(id), c = cellule(id, x, y);
  P.vus[cle(x,y)] = 1;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) P.vus[cle(x+dx,y+dy)] = 1;
  if (c.s) voirSalle(id, P, c.s);
  else voirLigne(id, P, x, y);
}
function ouvrir(id, x, y){
  const P = etat(id);
  if (window.Sons) window.Sons.jouer('porte');
  P.portes[cle(x,y)] = 1;
  for (const [dx,dy] of DIRS){
    const c = cellule(id, x+dx, y+dy);
    if (c.t !== 'sol') continue;
    if (c.s) voirSalle(id, P, c.s); else { P.vus[cle(x+dx,y+dy)] = 1; voirLigne(id, P, x+dx, y+dy); }
  }
}
function chemin(id, P, cible, autoriserCible){
  const A = analyser(id);
  const bloque = new Set(objetsActifs(id).filter(o => defObjet(id,o).type === 'monstre' || interactif(defObjet(id,o))).map(o => cle(o.x,o.y)));
  const dep = cle(P.x, P.y), but = cle(cible.x, cible.y);
  const prev = {[dep]: null}, file = [[P.x, P.y]];
  while (file.length){
    const [x, y] = file.shift();
    if (cle(x,y) === but) break;
    for (const [dx,dy] of DIRS){
      const nx = x+dx, ny = y+dy, k = cle(nx,ny);
      if (k in prev) continue;
      if (!P.vus[k] || !passable(id, P, nx, ny)) continue;
      if (bloque.has(k) && !(autoriserCible && k === but)) continue;
      prev[k] = [x, y]; file.push([nx, ny]);
    }
  }
  if (!(but in prev)) return null;
  const res = []; let k = but;
  while (k !== dep){ const [x,y] = k.split(',').map(Number); res.unshift({x,y}); const p = prev[k]; k = cle(p[0], p[1]); }
  return res;
}
let enMarche = false;
function cliquer(x, y){
  const S = I().S, id = S.explo.id, P = etat(id);
  if (enMarche || !P.vus[cle(x,y)] || J().enCombat() || S.scene !== 'plateau') return;
  const adjacent = (a, b) => Math.abs(a.x-b.x) + Math.abs(a.y-b.y) === 1;
  // monstre visible : on s'en approche et on l'attaque
  const o = objetEn(id, x, y);
  if (o && defObjet(id,o).type === 'monstre'){
    if (adjacent(P, {x,y})) return declencher(id, o);
    const voisins = DIRS.map(([dx,dy]) => ({x:x+dx, y:y+dy})).filter(v => passable(id, P, v.x, v.y));
    const ch = voisins.map(v => chemin(id, P, v)).filter(Boolean).sort((a,b) => a.length - b.length)[0];
    if (ch) marcher(id, ch, () => { const o2 = objetEn(id, x, y); if (o2 && adjacent(etat(id), {x, y})) declencher(id, o2); });
    return;
  }
  // objet d'énigme (statue, levier, stèle) : on s'en approche et on l'actionne
  if (o && interactif(defObjet(id,o))){
    const agir = () => defObjet(id,o).type === 'statue' ? tournerStatue(id, o) : declencher(id, o);
    if (adjacent(P, {x,y}) || (P.x === x && P.y === y)) return agir();
    const voisins = DIRS.map(([dx,dy]) => ({x:x+dx, y:y+dy})).filter(v => passable(id, P, v.x, v.y));
    const ch = voisins.map(v => chemin(id, P, v)).filter(Boolean).sort((a,b) => a.length - b.length)[0];
    if (ch) marcher(id, ch, agir);
    return;
  }
  // porte fermée (éventuellement verrouillée)
  if (estPorte(id, P, x, y) && !P.portes[cle(x,y)]){
    const v = (defP(id).verrous || []).find(v => v[0] === x && v[1] === y);
    if (v && !v[2](S)){ I().toast((typeof v[3] === 'function' ? v[3](S) : v[3]) || 'Cette porte est verrouillée.'); return; }
    if (adjacent(P, {x,y})){ ouvrir(id, x, y); I().sauver(); return dessiner(); }
    const voisins = DIRS.map(([dx,dy]) => ({x:x+dx, y:y+dy})).filter(v => passable(id, P, v.x, v.y) && P.vus[cle(v.x,v.y)]);
    const ch = voisins.map(v => chemin(id, P, v)).filter(Boolean).sort((a,b) => a.length - b.length)[0];
    if (ch) marcher(id, ch, () => { ouvrir(id, x, y); I().sauver(); dessiner(); });
    return;
  }
  if (!passable(id, P, x, y)) return;
  const ch = chemin(id, P, {x, y}, true);
  if (ch && ch.length) marcher(id, ch);
}
let auto = null;   // marche à la souris en déplacement libre : {id, ch, fin, t}
function marcher(id, ch, fin){
  const P = etat(id);
  if (libreActif() && !vueEntiere && document.getElementById('heros-libre')){
    auto = {id, ch: ch.slice(), fin, t: performance.now(), best: 1e9};
    return;
  }
  enMarche = true;
  let i = 0;
  const pas = () => {
    if (J().enCombat() || I().S.scene !== 'plateau'){ enMarche = false; return; }
    if (i >= ch.length){ enMarche = false; I().sauver(); dessiner(); if (fin) fin(); return; }
    const c = ch[i++];
    P.x = c.x; P.y = c.y;
    if (window.Sons && i % 2) window.Sons.jouer('pas');
    reveler(id, c.x, c.y);
    const arret = apresPas(id);
    if (I().S.scene !== 'plateau'){ enMarche = false; return; }
    dessiner();
    if (arret){ enMarche = false; I().sauver(); return; }
    setTimeout(pas, 110);
  };
  pas();
}
// Renvoie true si quelque chose interrompt la marche
function apresPas(id){
  const S = I().S, P = etat(id), cel = cellule(id, P.x, P.y);
  // piège caché
  const o = objetEn(id, P.x, P.y);
  if (o){
    const d = defObjet(id, o);
    if (d.type === 'piege'){ declencher(id, o); return true; }
    if (!interactif(d) && ['coffre','evenement','sortie','levier','enigme'].includes(d.type)){ declencher(id, o); return true; }
  }
  // monstre adjacent visible : il attaque
  const m = objetsActifs(id).find(ob => defObjet(id,ob).type === 'monstre' && Math.abs(ob.x-P.x) + Math.abs(ob.y-P.y) === 1);
  if (m && performance.now() > grace){ setTimeout(() => { if (!J().enCombat() && I().S.scene === 'plateau') declencher(id, m); }, 250); return true; }
  // entrée dans une salle
  if (cel.s !== P.salle){
    P.salle = cel.s;
    if (window.Lore && cel.s) window.Lore.bavarder(S);
    if (cel.s){
      const sd = (defP(id).salles || {})[cel.s];
      if (sd && sd.scene){ const sc = sd.scene(S); if (sc){ I().sauver(); setTimeout(() => I().aller(sc), 200); return true; } }
    }
  }
  return false;
}
function declencher(id, o){
  const S = I().S, P = etat(id), d = defObjet(id, o);
  if (d.type === 'monstre'){
    P.combat = o.id; I().sauver();
    if (d.avant) return I().aller(d.avant);
    return J()._combat(d.rencontre, d.victoire || 'plateau');
  }
  if (d.type === 'piege'){
    P.faits[o.id] = 1;
    if (P.trouves[o.id]){ I().toast('Vous désamorcez le piège.'); return dessiner(); }
    const [st, dd] = d.test || ['AGI', 12];
    return I().lancerDe(st, dd, ok => {
      if (ok) I().toast(d.esquive || 'Un déclic sous votre pied… vous esquivez de justesse.');
      else { I().toast(d.texte || 'Un piège !'); J().blesse(d.degats || 6); if (window.Sons) window.Sons.jouer('piege'); }
      I().sauver(); dessiner();
    });
  }
  if (d.type === 'levier' && d.enigme){
    if (S.drap[d.enigme]){ I().toast('Le mécanisme est déjà ouvert.'); return dessiner(); }
    if (window.Sons) window.Sons.jouer('levier');
    P.seq = P.seq || {}; const seq = P.seq[d.enigme] = (P.seq[d.enigme] || []).concat(d.symbole);
    const bon = seq.every((k, i) => k === d.solution[i]);
    if (!bon){ P.seq[d.enigme] = []; J().blesse(4); I().toast(`${d.nom} : un claquement sec, tous les leviers remontent. Une aiguille vous pique la main.`); }
    else if (seq.length === d.solution.length){ S.drap[d.enigme] = true; if (window.Sons) window.Sons.jouer('enigme'); J().gagneXp(25); I().toast('Le dernier levier s\'abaisse. Un grondement : une porte se déverrouille quelque part.'); }
    else I().toast(`${d.nom} s'abaisse avec un déclic.`);
    I().sauver(); return dessiner();
  }
  if (d.type === 'enigme'){
    if (S.drap[d.enigme]){ I().toast('La stèle s\'est tue. La porte est ouverte.'); return dessiner(); }
    S.tmp = {q:d.devinette.q, r:d.devinette.r, b:d.devinette.b, eid:d.enigme, oid:o.id, img:defP(id).imgEnigme || null};
    I().sauver(); return I().aller('_enigme');
  }
  if (d.fragment){
    P.faits[o.id] = 1; if (window.Sons) window.Sons.jouer('coffre');
    const n = S.drap[d.fragment + '_n'] = (S.drap[d.fragment + '_n'] || 0) + 1;
    I().toast(n >= 3 ? 'Le dernier fragment ! Le sceau est complet : vous pouvez le reposer sur la porte.' : `Un fragment de sceau (${n} sur 3).`);
    I().sauver(); return dessiner();
  }
  if (d.type === 'coffre' || d.type === 'levier' || d.type === 'evenement'){
    if (d.scene){ if (d.unique !== false) P.faits[o.id] = 1; I().sauver(); return I().aller(typeof d.scene === 'function' ? d.scene(S) : d.scene); }
    if (d.unique !== false) P.faits[o.id] = 1;
    if (window.Sons) window.Sons.jouer(d.type === 'coffre' ? 'coffre' : d.type === 'levier' ? 'levier' : 'clic');
    butin(d.butin || {});
    if (d.fx) d.fx(S, J());
    if (d.texte) I().toast(d.texte);
    I().sauver(); return dessiner();
  }
  if (d.type === 'sortie' && d.descendre){
    S.drap['etage_' + d.base + '_' + d.etage] = true;
    if (window.Sons) window.Sons.jouer('porte');
    J().gagneXp(20 * d.etage);
    I().toast('Vous descendez. Plus bas, la lumière de votre torche semble plus faible.');
    return entrerPlateau(d.base);
  }
  if (d.type === 'sortie'){
    const sc = typeof d.scene === 'function' ? d.scene(S) : d.scene;
    if (sc) return I().aller(sc);
  }
}
function butin(b){
  const S = I().S;
  if (b.or) J().argent(b.or);
  if (b.potion){ S.inv.potion += b.potion; I().toast(`+${b.potion} potion${b.potion>1?'s':''} de soin`); }
  if (b.ecaille){ S.inv.ecaille += b.ecaille; I().toast(`+${b.ecaille} fragment d'écaille`); }
  Object.keys(D.OBJETS_COMBAT || {}).filter(k => k !== 'potion').forEach(k => { if (b[k]){ S.inv[k] = (S.inv[k] || 0) + b[k]; I().toast(`+${b[k]} ${D.OBJETS_COMBAT[k].n.toLowerCase()}`); } });
  if (b.equip && window.Compagnons) [].concat(b.equip).forEach(e => window.Compagnons.donner(e));
  if (b.preuve) J().ajoutePreuve(b.preuve);
  if (b.codex) J().ajouteCodex(b.codex);
  if (b.xp) J().gagneXp(b.xp);
}
function fouiller(){
  const S = I().S, id = S.explo.id, P = etat(id), A = analyser(id);
  const ici = cellule(id, P.x, P.y);
  const zone = ici.s ? 'salle_' + ici.s : 'c_' + P.x + '_' + P.y;
  if (P.fouilles[zone]){ I().toast('Vous avez déjà fouillé ici.'); return; }
  P.fouilles[zone] = 1;
  const dansZone = (x, y) => ici.s ? (cellule(id,x,y).s === ici.s) : (Math.abs(x-P.x) + Math.abs(y-P.y) <= 4 && P.vus[cle(x,y)]);
  const trouve = [];
  objetsActifs(id).forEach(o => {
    const d = defObjet(id, o);
    if (!dansZone(o.x, o.y)) return;
    if ((d.type === 'piege' || d.cache) && !P.trouves[o.id]){ P.trouves[o.id] = 1; trouve.push(d.type === 'piege' ? 'un piège' : (d.nom || 'quelque chose')); }
  });
  for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++){
    if (A.g[y][x].t !== 'secret' || P.secrets[cle(x,y)]) continue;
    if (DIRS.some(([dx,dy]) => dansZone(x+dx, y+dy) && cellule(id,x+dx,y+dy).t === 'sol')){ P.secrets[cle(x,y)] = 1; P.vus[cle(x,y)] = 1; trouve.push('une porte secrète'); }
  }
  I().toast(trouve.length ? `Vous découvrez : ${trouve.join(', ')}.` : 'Vous fouillez avec soin. Rien.');
  I().sauver(); dessiner();
}
function retourCombatPlateau(){
  const S = I().S;
  if (S.explo && S.explo.type === 'plateau'){
    const id = S.explo.id, P = etat(id);
    if (P.combat){
      const o = analyser(id).objets.find(x => x.id === P.combat);
      P.faits[P.combat] = 1;
      if (o && defObjet(id, o).groupe) analyser(id).objets.forEach(x => { if (x.lettre === o.lettre) P.faits[x.id] = 1; });
      P.combat = null;
    }
  }
}
const DIR4 = [[0,-1],[1,0],[0,1],[-1,0]];
function interactif(d){ return d.type === 'statue' || !!d.enigme || d.image === 'stele'; }
function orientation(id, o){
  const P = etat(id); P.etats = P.etats || {};
  if (P.etats[o.id] === undefined){ let h = 0; for (const c of o.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; P.etats[o.id] = h % 4; }
  return P.etats[o.id];
}
function directionVoulue(o, d){
  const dx = d.porte[0] - o.x, dy = d.porte[1] - o.y;
  return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
}
function tournerStatue(id, o){
  const S = I().S, P = etat(id), d = defObjet(id, o);
  if (S.drap[d.enigme]){ I().toast('Les veilleurs regardent la porte. Elle est ouverte.'); return; }
  P.etats[o.id] = (orientation(id, o) + 1) % 4;
  const statues = analyser(id).objets.filter(x => x.lettre === o.lettre);
  if (window.Sons) window.Sons.jouer('levier');
  if (statues.every(x => orientation(id, x) === directionVoulue(x, d))){ S.drap[d.enigme] = true; if (window.Sons) window.Sons.jouer('enigme'); J().gagneXp(25); I().toast('Le dernier veilleur se tourne vers la porte. Un déclic profond : elle se déverrouille.'); }
  else I().toast('La statue pivote sur son socle avec un grincement.');
  I().sauver(); dessiner();
}
function marquerFaitId(oid){ const S = I().S; if (!S.explo || S.explo.type !== 'plateau') return; etat(S.explo.id).faits[oid] = 1; }
function marquerFait(lettreOuId){
  const S = I().S; if (!S.explo || S.explo.type !== 'plateau') return;
  const id = S.explo.id, P = etat(id);
  analyser(id).objets.forEach(o => { if (o.id === lettreOuId || o.lettre === lettreOuId) P.faits[o.id] = 1; });
  if (P.combat && (P.combat === lettreOuId || P.combat[0] === lettreOuId)) P.combat = null;
}
const OBJ_IMG = {coffre:'coffre', piege:'piege', levier:'levier', sortie:'escalier'};
function pionHTML(img, genre, nom){
  const p = PIONS[img];
  const sec = D.IMG_SECOURS && D.IMG_SECOURS[img];
  return `<div class="pion ${genre}" title="${nom||''}" style="background-image:url(img/${img}.jpg)${sec ? `,url(img/${sec}.jpg)` : ''}">${p ? `<img src="img/plateau/pions/${p}.webp" alt="" onload="this.parentNode.classList.add('fig')" onerror="this.remove()">` : ''}</div>`;
}
/* Planche de personnage façon RPG Maker (3 colonnes × 4 lignes : bas, gauche, droite, haut) si elle existe */
function figureHTML(img, genre, nom){
  const base = String(img || '').split('/').pop();
  const p = PIONS[img] || SPRITE_NOMS[img] || (window.SPRITES && window.SPRITES[base] ? base : null);
  if (p && window.SPRITES && window.SPRITES[p]) return `<div class="charset ${genre}" data-cs="${p}" title="${nom||''}" style="background-image:url(img/plateau/sprites/${p}.webp)"></div>`;
  return pionHTML(img, genre, nom);
}
let cam = null, vueEntiere = false, derniereSalle = null;
const HAUT_HUD = 62;
function zoomNiv(){ try { const z = +localStorage.getItem('serment_zoom'); return isNaN(z) || localStorage.getItem('serment_zoom') === null ? 2 : Math.max(0, Math.min(3, z)); } catch(e){ return 2; } }
function zoom(d){ try { localStorage.setItem('serment_zoom', Math.max(0, Math.min(3, zoomNiv() + d))); } catch(e){} vueEntiere = false; cam = null; dessiner(); }
function dessiner(){
  J().fond(null, true);
  const S = I().S, id = S.explo.id, def = defP(id), A = analyser(id), P = etat(id);
  I().majHud();
  const zone = $('#vue');
  document.body.classList.add('immersif'); majTactile();
  // plein écran : le donjon occupe toute la fenêtre sous la barre du haut
  const hautHud = 0;
  const largeur = window.innerWidth;
  const hauteur = window.innerHeight;
  const cw = largeur, ch = hauteur;
  const niveauZoom = zoomNiv();
  const tFit = Math.max(12, Math.floor(Math.min(cw / A.W, ch / A.H)));
  const tBase = largeur > 860 ? [56, 68, 80, 96][niveauZoom] : [40, 48, 58, 70][niveauZoom];
  const t = vueEntiere ? tFit : Math.max(tFit, tBase);
  // caméra : suit le héros, avec une zone morte au centre pour éviter les secousses
  const axe = (taille, vue, pos, prev) => {
    if (taille <= vue) return Math.round((vue - taille) / 2);
    const voulu = vue / 2 - (pos + .5) * t;
    let o = prev === null ? voulu : prev;
    const ecran = pos * t + o;
    if (ecran < vue * .3 || ecran > vue * .7 - t) o = voulu;
    return Math.round(Math.min(0, Math.max(vue - taille, o)));
  };
  if (!cam || cam.id !== id || cam.t !== t) cam = {id, t, x:null, y:null};
  const libre = libreActif() && !vueEntiere;
  if (libre){ posLibre(id, P); cam.x = axeF(A.W * t, cw, L.x, cam.x, t); cam.y = axeZ(A.H * t, ch, L.y, cam.y, t); }
  else { cam.x = axe(A.W * t, cw, P.x, cam.x); cam.y = axe(A.H * t, ch, P.y, cam.y); }
  vue = {id, t, cw, ch, W: A.W * t, H: A.H * t};
  const obs = {}; let mobs = '';
  objetsActifs(id).forEach(o => { obs[cle(o.x,o.y)] = o; });
  let cases = '';
  for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++){
    const k = cle(x,y), c = A.g[y][x];
    if (c.t === 'vide'){ cases += `<div class="cv"></div>`; continue; }
    if (!P.vus[k]){ cases += `<div class="cb" onclick="Explo._clic(${x},${y})"></div>`; continue; }
    let cls = 'c-' + c.t;
    if (c.t === 'sol') cls = c.s ? 'c-salle v' + (c.s.charCodeAt(0) % 3) : 'c-couloir';
    if (c.t === 'secret') cls = P.secrets[k] ? 'c-porte' : 'c-mur';
    if ((c.t === 'porte' || (c.t === 'secret' && P.secrets[k])) && P.portes[k]) cls = 'c-ouverte';
    let porte = '';
    if (cls === 'c-porte' || cls === 'c-ouverte'){
      const vert = A.g[y-1] && A.g[y+1] && /mur|secret/.test(A.g[y-1][x].t) && /mur|secret/.test(A.g[y+1][x].t);
      const verrou = (def.verrous || []).some(v => v[0] === x && v[1] === y);
      const f = cls === 'c-ouverte' ? (c.t === 'secret' ? 'passage_secret' : 'porte_ouverte') : (verrou ? 'porte_fer' : 'porte');
      porte = `<img class="porte-img ${vert?'vert':''}" src="img/plateau/portes/${f}.webp" alt="" onload="this.parentNode.classList.add('fig')" onerror="this.remove()">`;
      if (vert) cls += ' vert';
    }
    let pion = '';
    const o = obs[k];
    if (o){
      const d = defObjet(id, o);
      const visible = !(d.type === 'piege' || d.cache) || P.trouves[o.id];
      if (visible){
        if (d.type === 'monstre' && libre){
          const v = mobVue[o.id] || (mobVue[o.id] = {x: o.x, y: o.y});
          mobs += `<div class="mob ${agressif(o) && mobile(id, o, d) ? 'agressif' : ''}" data-oid="${o.id}" title="${d.nom||''}" style="width:${t}px;height:${t}px;transform:translate(${v.x * t}px,${v.y * t}px)"><div class="ombre"></div>${figureHTML(d.img, 'monstre', d.nom)}</div>`;
        }
        else if (d.type === 'monstre' || (d.img && d.type === 'evenement')) pion = figureHTML(d.img, d.type==='monstre'?'monstre':'pnj', d.nom);
        else if (d.type === 'statue'){
          const r = orientation(id, o) * 90, ok = S.drap[d.enigme];
          pion = `<div class="obj statue ${ok?'resolu':''}" title="${d.nom}"><img src="img/plateau/mobilier/statue.webp" alt="" style="transform:rotate(${r+180}deg)"><span class="fleche" style="transform:rotate(${r}deg)">▲</span></div>`;
        } else {
          const im = d.image || OBJ_IMG[d.type] || (d.type === 'enigme' ? 'stele' : null);
          const bas = d.type === 'levier' && d.enigme && (S.drap[d.enigme] || ((P.seq||{})[d.enigme] || []).includes(d.symbole));
          pion = `<div class="obj ${bas?'abaisse':''}" title="${d.nom||''}">${ico(d.type)}${im ? `<img src="img/plateau/mobilier/${im}.webp" alt="" onload="this.parentNode.classList.add('fig')" onerror="this.remove()">` : ''}${d.glyphe ? `<span class="glyphe-badge">${d.glyphe}</span>` : ''}</div>`;
        }
      }
    }
    if (P.x === x && P.y === y && !libre) pion = figureHTML(D.VOCATIONS[S.vocation].img, 'heros');
    cases += `<div class="${cls}" style="--x:${x};--y:${y}" onclick="Explo._clic(${x},${y})">${porte}${pion}</div>`;
  }
  const meubles = A.deco.filter(m => P.vus[cle(m.x,m.y)]).map(m => {
    const rot = m.cote * 90, tourne = m.cote % 2 === 1;
    return `<div class="meuble" title="${m.nom.replace('_',' ')}" style="left:calc(var(--t)*${m.x});top:calc(var(--t)*${m.y});width:calc(var(--t)*${m.w});height:calc(var(--t)*${m.h})">`+
      `<img src="img/plateau/mobilier/${m.nom}.webp" alt="" style="width:calc(var(--t)*${m.l});height:calc(var(--t)*${m.hl});transform:translate(-50%,-50%) rotate(${rot}deg)" onload="this.parentNode.classList.add('fig')" onerror="this.remove()"></div>`;
  }).join('');
  const ici = cellule(id, P.x, P.y);
  const sd = ici.s ? (def.salles || {})[ici.s] : null;
  const zoneF = ici.s ? 'salle_' + ici.s : 'c_' + P.x + '_' + P.y;
  const anciens = cam && cam.id === id && cam.t === t ? garderAnimes(zone) : null;
  const nomSalle = id + '|' + (ici.s || 'c');
  const neuve = nomSalle !== derniereSalle; derniereSalle = nomSalle;
  zone.innerHTML = `<div class="explo">
    <div class="plateau-cadre" style="height:${hauteur}px;top:${hautHud}px"><div class="plateau th-${def.theme || (HABILLAGE[id]||{}).theme || 'cave'} ${libre ? 'libre' : ''}" style="--t:${t}px;grid-template-columns:repeat(${A.W},var(--t));transform:translate(${cam.x}px,${cam.y}px)">${cases}${meubles}${mobs}${libre ? suiveursHTML(S, t) + `<div id="heros-libre" class="heros-libre ${L.face < 0 ? 'gauche' : ''}" style="width:${t}px;height:${t}px;transform:translate(${(L.x - .5) * t}px,${(L.y - .5) * t}px)"><div class="ombre"></div><div class="corps">${figureHTML(D.VOCATIONS[S.vocation].img, 'heros')}</div></div>` : ''}</div>
      <div class="zoom"><button onclick="Explo._zoom(-1)" title="Dézoomer">−</button><button onclick="Explo._zoom(1)" title="Zoomer">+</button><button onclick="Explo._vueEntiere()" title="Voir tout le donjon">${vueEntiere ? '⊙' : '⤢'}</button></div></div>
    <div class="page panneau-salle ${neuve ? 'neuve' : 'vue'}" tabindex="-1">
      <h2>${def.titre}</h2>
      <p class="nom-salle"><b>${sd ? sd.n : 'Couloir'}</b></p>
      <div class="desc">${sd && sd.d ? `<p>${typeof sd.d === 'function' ? sd.d(S) : sd.d}</p>` : ''}${def.commentaire ? def.commentaire(S, I().T) : ''}</div>
      <div class="choix actions-donjon ${actionsOuvertes ? 'ouvert' : ''}">
        <button class="bascule-actions" onclick="Explo._actions()" aria-label="Actions du donjon">⋯</button>
        <button onclick="Explo._carte()">${J().padB('SELECT')}Carte du donjon <span class="test">touche M</span></button>
        <button onclick="Explo._fouiller()" ${P.fouilles[zoneF]?'disabled':''}>${J().padB('X')}Fouiller ${ici.s ? 'la salle' : 'les environs'} <span class="test">touche F · pièges, passages</span></button>
        <button onclick="Explo._repos()" ${P.repos?'disabled':''}>${J().padB('LB')}Souffler un moment <span class="test">touche R · ${P.repos ? 'déjà fait ici' : 'soins complets, une fois par niveau'}</span></button>
        <button onclick="Jeu.carnet('equipe')">${J().padB('B')}Potions, changer d'alliés <span class="test">touche P</span></button>
      </div>
      <p class="note aide-pad" style="font-size:.85em;margin-top:14px">${J().padB('A')} ouvrir, actionner · ${J().padB('Y')} carnet · ${J().padB('RB')} niveau · ${J().padB('START')} menu · ${J().padB('LT')}${J().padB('RT')} zoom</p>
      <p class="note aide-clavier" style="font-size:.8em;margin-top:16px">${libre ? 'Flèches ou ZQSD : marcher · Espace ou Entrée : ouvrir, actionner · F fouiller · R souffler · P potions · M carte · C carnet · Échap menu.' : 'Cliquez une case pour vous y rendre, une porte pour l\'ouvrir. Flèches du clavier ou manette : se déplacer · M : carte.'}</p>
    </div></div>`;
  recoller(zone, anciens);
}
// Redessiner sans à-coup : images déjà chargées affichées tout de suite,
// héros, alliés et monstres gardés tels quels (position, image de marche, animation)
const imagesChargees = new Set();
document.addEventListener('load', e => { const im = e.target; if (im && im.tagName === 'IMG') imagesChargees.add(im.getAttribute('src')); }, true);
function garderAnimes(zone){
  const pl = zone.querySelector('.plateau'); if (!pl) return null;
  const a = {h: pl.querySelector(':scope > #heros-libre'), s: {}, m: {}};
  pl.querySelectorAll(':scope > .suiveur').forEach(e => a.s[e.dataset.k] = e);
  pl.querySelectorAll(':scope > .mob').forEach(e => a.m[e.dataset.oid] = e);
  return a;
}
function recoller(zone, a){
  zone.querySelectorAll('.plateau img[onload]').forEach(im => { if (imagesChargees.has(im.getAttribute('src')) || (im.complete && im.naturalWidth)) im.parentNode.classList.add('fig'); });
  if (!a) return;
  const pl = zone.querySelector('.plateau'); if (!pl) return;
  const n = pl.querySelector(':scope > #heros-libre');
  if (n && a.h && n.style.width === a.h.style.width) n.replaceWith(a.h);
  pl.querySelectorAll(':scope > .suiveur').forEach(e => { const o = a.s[e.dataset.k]; if (o && o.style.width === e.style.width && o.dataset.i === e.dataset.i) e.replaceWith(o); });
  pl.querySelectorAll(':scope > .mob').forEach(e => { const o = a.m[e.dataset.oid]; if (o && o.style.width === e.style.width && o.className === e.className) e.replaceWith(o); });
}

/* ---------- Déplacement libre, façon Zelda ---------- */
/* ---------- Animation des personnages ---------- */
let trace = [], dernierePoussiere = 0, tAnim = 0;
function suiveursHTML(S, t){
  const eq = (S.equipe || []).filter(k => D.ALLIES[k]).slice(0, 3);
  return eq.map((k, i) => { const pt = trace[Math.max(0, trace.length - 1 - Math.round((i + 1) * .9 / .06))] || [L.x, L.y, L.face];
    return `<div class="suiveur ${pt[2] < 0 ? 'gauche' : ''}" data-i="${i}" data-k="${k}" style="width:${t*.86}px;height:${t*.86}px;transform:translate(${(pt[0] - .43) * t}px,${(pt[1] - .43) * t}px)"><div class="ombre"></div><div class="corps">${figureHTML(D.ALLIES[k].img, 'allie')}</div></div>`; }).join('');
}
// 0 bas, 1 gauche, 2 droite, 3 haut : on ne change que si une direction domine nettement
function ligneDir(vx, vy, prev){
  const ax = Math.abs(vx), ay = Math.abs(vy);
  if (ax < .01 && ay < .01) return prev || 0;
  if (ax > ay * 1.3) return vx < 0 ? 1 : 2;
  if (ay > ax * 1.3) return vy < 0 ? 3 : 0;
  if (prev === 1 || prev === 2) return vx < 0 ? 1 : 2;   // en diagonale : on garde l'axe déjà montré
  return vy < 0 ? 3 : 0;
}
function animerPersos(dt, bouge, dx, dy){
  if (!vue || !L) return;
  const t = vue.t, h = document.getElementById('heros-libre'); if (!h) return;
  tAnim += dt;
  // penché dans le sens de la marche, comme une figurine qu'on déplace
  const corps = h.querySelector('.corps');
  const cs = h.querySelector('.charset');
  const lean = bouge && !cs ? Math.max(-9, Math.min(9, dx * 9)) : 0;   // une planche RPG Maker ne se penche pas
  if (corps) corps.style.setProperty('--penche', lean.toFixed(1) + 'deg');
  // planche RPG Maker : ligne selon la direction (avec une marge, pour ne pas changer de côté en diagonale), image 0-1-2-1
  if (cs){
    const ligne = L.ligne = ligneDir(L.dir[0], L.dir[1], L.ligne);
    const im = bouge ? [0, 1, 2, 1][Math.floor(tAnim * 7.5) % 4] : 1;
    cs.style.backgroundPosition = `${im * 50}% ${ligne * 33.333}%`;
  }
  // traînée suivie par les alliés
  const der = trace[trace.length - 1];
  if (!der || Math.hypot(der[0] - L.x, der[1] - L.y) > .06) trace.push([L.x, L.y, L.face]);
  if (trace.length > 120) trace.shift();
  document.querySelectorAll('#vue .suiveur').forEach(s => {
    const i = +s.dataset.i, recul = Math.round((i + 1) * .9 / .06);
    const pt = trace[Math.max(0, trace.length - 1 - recul)] || [L.x, L.y, L.face];
    s.style.transform = `translate(${(pt[0] - .43) * t}px,${(pt[1] - .43) * t}px)`;
    s.classList.toggle('gauche', pt[2] < 0); s.classList.toggle('marche', bouge);
    const sc = s.querySelector('.charset');
    if (sc){ const pr = trace[Math.max(0, trace.length - 7 - recul)] || pt, vx = pt[0] - pr[0], vy = pt[1] - pr[1];
      const ligne = Math.hypot(vx, vy) < .05 ? +(s.dataset.ligne || 0) : ligneDir(vx, vy, +(s.dataset.ligne || 0)); s.dataset.ligne = ligne;
      if (bouge) sc.style.backgroundPosition = `${[0, 1, 2, 1][Math.floor(tAnim * 7.5 + i) % 4] * 50}% ${ligne * 33.333}%`; }
  });
  // petits nuages de poussière sous les pas
  if (bouge && performance.now() - dernierePoussiere > 280){
    dernierePoussiere = performance.now();
    const pl = h.parentNode, d = document.createElement('div');
    d.className = 'poussiere'; d.style.width = d.style.height = (t * .34) + 'px';
    d.style.transform = `translate(${(L.x - .17 - dx * .2) * t}px,${(L.y + .12 - dy * .2) * t}px)`;
    pl.appendChild(d); setTimeout(() => d.remove(), 600);
  }
}
const libreActif = () => { try { return localStorage.getItem('serment_deplacement') !== 'cases'; } catch(e){ return true; } };
let L = null, vue = null;
const touches = new Set();
let dernierBump = 0, dernierIndice = 0, tPrec = 0, pasN = 0;
function posLibre(id, P){
  if (!L || L.id !== id || Math.floor(L.x) !== P.x || Math.floor(L.y) !== P.y){
    if (!L || L.id !== id || Math.abs(L.x - P.x - .5) + Math.abs(L.y - P.y - .5) > 2) trace = [];
    L = {id, x: P.x + .5, y: P.y + .5, dir: (L && L.dir) || [0, 1], face: (L && L.face) || 1};
  }
  return L;
}
// caméra souple : le héros peut bouger au centre de l'écran sans que la carte glisse
function axeF(taille, vueT, pos, prev, t){
  if (taille <= vueT) return Math.round((vueT - taille) / 2);
  let o = prev === null || prev === undefined ? vueT / 2 - pos * t : prev;
  const ecran = pos * t + o;
  if (ecran < vueT * .38) o += vueT * .38 - ecran;
  if (ecran > vueT * .62) o -= ecran - vueT * .62;
  return Math.min(0, Math.max(vueT - taille, o));
}
// en tactile, la barre du haut couvre une bande : la caméra garde le héros dans la partie visible
function axeZ(taille, vueT, pos, prev, t){
  const haut = tactile() ? Math.min(vueT * .4, hauteurHud()) : 0;
  if (!haut) return axeF(taille, vueT, pos, prev, t);
  const zone = vueT - haut;
  if (taille <= zone) return Math.round(haut + (zone - taille) / 2);
  const o = axeF(taille, zone, pos, prev === null || prev === undefined ? prev : prev - haut, t) + haut;
  return Math.min(haut, Math.max(vueT - taille, o));
}
function hauteurHud(){ const h = document.getElementById('hud'); return h && !h.hidden ? h.getBoundingClientRect().bottom + 4 : 0; }

/* ---------- Stick tactile (téléphone, tablette) : seulement pour marcher ---------- */
const VPAD = {x: 0, y: 0, actif: false};
function modePad(){ try { return localStorage.getItem('serment_pad') || 'auto'; } catch(e){ return 'auto'; } }
let toucherVu = false;
function tactile(){
  const m = modePad();
  if (m === 'oui') return true;
  if (m === 'non') return false;
  return toucherVu || (window.matchMedia && matchMedia('(pointer: coarse)').matches);
}
window.addEventListener('touchstart', () => { if (!toucherVu){ toucherVu = true; majTactile(); } }, {passive: true, capture: true});
function majTactile(){ document.body.classList.toggle('tactile', tactile()); const hb = hauteurHud(); if (hb) document.body.style.setProperty('--hudb', (hb + 4) + 'px'); document.body.classList.toggle('pad-libre', libreActif() && !vueEntiere); posePad(); }
function posePad(){
  let p = document.getElementById('vpad');
  if (!p){
    p = document.createElement('div'); p.id = 'vpad';
    p.innerHTML = '<div class="vp-base"><div class="vp-fl h"></div><div class="vp-fl b"></div><div class="vp-fl g"></div><div class="vp-fl d"></div><div class="vp-bouton"></div></div>';
    document.body.appendChild(p);
    const base = p.querySelector('.vp-base'), bt = p.querySelector('.vp-bouton');
    let idp = null;
    const suivre = e => {
      const r = base.getBoundingClientRect(), R = r.width / 2;
      let x = e.clientX - (r.left + R), y = e.clientY - (r.top + R);
      const d = Math.hypot(x, y), lim = R * .62;
      if (d > lim){ x *= lim / d; y *= lim / d; }
      bt.style.transform = `translate(${x}px,${y}px)`;
      const n = Math.min(1, d / lim);
      if (n < .2){ VPAD.x = 0; VPAD.y = 0; return; }
      const v = Math.max(.55, n);          // dès qu'on pousse, on marche franchement
      VPAD.x = x / (Math.hypot(x, y) || 1) * v; VPAD.y = y / (Math.hypot(x, y) || 1) * v;
    };
    const lacher = () => { idp = null; VPAD.x = VPAD.y = 0; VPAD.actif = false; bt.style.transform = ''; p.classList.remove('appui'); };
    base.addEventListener('pointerdown', e => { e.preventDefault(); idp = e.pointerId; try { base.setPointerCapture(idp); } catch(_){} VPAD.actif = true; auto = null; p.classList.add('appui'); suivre(e); });
    base.addEventListener('pointermove', e => { if (e.pointerId === idp) suivre(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => base.addEventListener(ev, e => { if (e.pointerId === idp) lacher(); }));
    base.addEventListener('contextmenu', e => e.preventDefault());
  }
}
window.addEventListener('resize', () => { if (document.body) majTactile(); });
document.addEventListener('DOMContentLoaded', majTactile);
if (document.readyState !== 'loading') setTimeout(majTactile, 0);

// actions du donjon repliées derrière un bouton, sur petit écran tactile
let actionsOuvertes = false;
function basculerActions(force){
  actionsOuvertes = force === undefined ? !actionsOuvertes : force;
  const a = document.querySelector('#vue .actions-donjon'); if (a) a.classList.toggle('ouvert', actionsOuvertes);
}
document.addEventListener('click', e => {
  if (!actionsOuvertes) return;
  if (e.target.closest && e.target.closest('.bascule-actions')) return;
  basculerActions(false);
}, true);

function solides(id){
  return new Set(objetsActifs(id).filter(o => { const d = defObjet(id, o); return d.type === 'monstre' || interactif(d); }).map(o => cle(o.x, o.y)));
}
function contact(id, P, cx, cy){
  const now = performance.now();
  const o = objetEn(id, cx, cy), d = o && defObjet(id, o);
  if (o && d.type === 'monstre'){ if (now - dernierBump > 400){ dernierBump = now; cliquer(cx, cy); } return; }
  if (estPorte(id, P, cx, cy) && !P.portes[cle(cx, cy)]){
    if (now - dernierBump > 900 && Math.abs(cx - P.x) + Math.abs(cy - P.y) === 1){ dernierBump = now; cliquer(cx, cy); }
    return;
  }
  if (o && interactif(d) && now - dernierIndice > 2500){ dernierIndice = now; I().toast(`${d.nom || 'Un mécanisme'} : A, Espace ou Entrée pour l'actionner.`); }
}
function deplacer(id, P, dx, dy, dt){
  const r = .3, sol = solides(id), v = 4.4 * dt;
  const bloque = (x, y) => {
    for (let cy = Math.floor(y - r); cy <= Math.floor(y + r); cy++)
      for (let cx = Math.floor(x - r); cx <= Math.floor(x + r); cx++){
        if (cx === P.x && cy === P.y) continue;
        if (!passable(id, P, cx, cy) || sol.has(cle(cx, cy))) return {cx, cy};
      }
    return null;
  };
  const centre = (c, axe) => { const cible = Math.floor(c) + .5, e = cible - c; return Math.abs(e) < v ? cible : c + Math.sign(e) * v; };
  if (dx){
    const nx = L.x + dx * v, b = bloque(nx, L.y);
    if (!b) L.x = nx;
    else {
      // dans un couloir : on se recentre pour passer l'angle
      const devant = Math.floor(L.x + Math.sign(dx) * (r + .05));
      if (!dy && devant !== P.x && passable(id, P, devant, Math.floor(L.y)) && !sol.has(cle(devant, Math.floor(L.y)))) L.y = centre(L.y);
      else if (!dy) contact(id, P, b.cx, b.cy);
    }
  }
  if (dy){
    const ny = L.y + dy * v, b = bloque(L.x, ny);
    if (!b) L.y = ny;
    else {
      const devant = Math.floor(L.y + Math.sign(dy) * (r + .05));
      if (!dx && devant !== P.y && passable(id, P, Math.floor(L.x), devant) && !sol.has(cle(Math.floor(L.x), devant))) L.x = centre(L.x);
      else if (!dx) contact(id, P, b.cx, b.cy);
    }
  }
  if (dx && dy){ // en diagonale contre un mur : on signale le contact sur l'axe dominant
    const b = Math.abs(dx) > Math.abs(dy) ? bloque(L.x + dx * v * 3, L.y) : bloque(L.x, L.y + dy * v * 3);
    if (b) contact(id, P, b.cx, b.cy);
  }
}
function placerHeros(){
  const h = document.getElementById('heros-libre'); if (!h || !vue || !L) return;
  const t = vue.t;
  h.style.transform = `translate(${(L.x - .5) * t}px,${(L.y - .5) * t}px)`;
  h.classList.toggle('gauche', L.face < 0);
  cam.x = axeF(vue.W, vue.cw, L.x, cam.x, t); cam.y = axeZ(vue.H, vue.ch, L.y, cam.y, t);
  const pl = h.parentNode; if (pl) pl.style.transform = `translate(${cam.x}px,${cam.y}px)`;
}
function bloqueEcran(){
  if (!$('#modale').hidden || !$('#des').hidden) return true;
  const c = document.getElementById('cine'), k = document.getElementById('clavier');
  return (c && !c.hidden) || (k && !k.hidden);
}
/* ---------- Les monstres font leur ronde, certains attaquent à vue ---------- */
const mobVue = {}, prochain = {}, alerte = {};
let grace = 0;
function hashId(s){ let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function agressif(o){ return hashId(o.id) % 5 < 2; }            // deux monstres sur cinq vous chargent
function mobile(id, o, d){
  if (!defP(id).genere || d.type !== 'monstre' || d.scene || d.fixe) return false;
  if (String(d.rencontre || '').startsWith('gardien_')) return false;
  const enc = D.RENCONTRES[d.rencontre];
  return !(enc && enc.ennemis.some(e => (D.ENNEMIS[e[0]] || {}).boss));
}
function rondes(id, P, now){
  const A = analyser(id); if (!defP(id).genere) return;
  P.mob = P.mob || {};
  const acts = objetsActifs(id);
  const occ = new Set(acts.map(o => cle(o.x, o.y)));
  if (L) for (let y = Math.floor(L.y - .35); y <= Math.floor(L.y + .35); y++) for (let x = Math.floor(L.x - .35); x <= Math.floor(L.x + .35); x++) occ.add(cle(x, y));
  const salleHeros = (A.g[P.y] && A.g[P.y][P.x] || {}).s;
  for (const o of acts){
    const d = defObjet(id, o); if (!mobile(id, o, d)) continue;
    if ((prochain[o.id] || 0) > now) continue;
    const o0 = A.objets.find(x => x.id === o.id), salle = (A.g[o0.y][o0.x] || {}).s; if (!salle) continue;
    const dist = Math.abs(o.x - P.x) + Math.abs(o.y - P.y);
    const chasse = agressif(o) && now > grace && salleHeros === salle && dist <= 7 && P.vus[cle(o.x, o.y)];
    if (dist === 1 && chasse){ prochain[o.id] = now + 1500; setTimeout(() => { if (!J().enCombat() && I().S.scene === 'plateau' && performance.now() > grace) declencher(id, o); }, 200); return; }
    let opts = DIRS.map(([dx, dy]) => [o.x + dx, o.y + dy]).filter(([x, y]) => A.g[y] && A.g[y][x] && A.g[y][x].s === salle && passable(id, P, x, y) && !occ.has(cle(x, y)));
    if (chasse){
      if (!alerte[o.id]){ alerte[o.id] = 1; const el = document.querySelector(`.mob[data-oid="${o.id}"]`); if (el){ const a = document.createElement('div'); a.className = 'alerte'; a.textContent = '!'; el.appendChild(a); setTimeout(() => a.remove(), 900); } if (window.Sons) window.Sons.jouer('clic'); }
      opts.sort((a, b) => (Math.abs(a[0] - P.x) + Math.abs(a[1] - P.y)) - (Math.abs(b[0] - P.x) + Math.abs(b[1] - P.y)));
      opts = opts.filter(([x, y]) => Math.abs(x - P.x) + Math.abs(y - P.y) < dist);
      prochain[o.id] = now + 560;
    } else {
      alerte[o.id] = 0;
      opts = opts.filter(([x, y]) => Math.abs(x - P.x) + Math.abs(y - P.y) > 1);   // une ronde ne vient pas vous toucher
      if (!opts.length || Math.random() < .3){ prochain[o.id] = now + 900 + Math.random() * 1600; continue; }
      opts = [opts[Math.floor(Math.random() * opts.length)]];
      prochain[o.id] = now + 1300 + Math.random() * 1300;
    }
    if (!opts.length) continue;
    const [nx, ny] = opts[0];
    occ.delete(cle(o.x, o.y)); occ.add(cle(nx, ny));
    P.mob[o.id] = [nx, ny];
  }
}
function animerMobs(dt){
  if (!vue) return;
  const S = I().S, id = S.explo.id, P = etat(id), t = vue.t;
  const pos = {}; objetsActifs(id).forEach(o => { pos[o.id] = o; });
  document.querySelectorAll('#vue .mob').forEach(el => {
    const oid = el.dataset.oid, o = pos[oid]; if (!o){ el.remove(); return; }
    const v = mobVue[oid] || (mobVue[oid] = {x: o.x, y: o.y});
    const dx = o.x - v.x, dy = o.y - v.y, dist = Math.hypot(dx, dy), vit = (el.classList.contains('agressif') && alerte[oid] ? 3.2 : 1.6) * dt;
    if (dist > 2.5){ v.x = o.x; v.y = o.y; }
    else if (dist > .001){ const k = Math.min(1, vit / dist); v.x += dx * k; v.y += dy * k; }
    const bouge = dist > .02;
    el.style.transform = `translate(${v.x * t}px,${v.y * t}px)`;
    el.classList.toggle('marche', bouge);
    el.style.visibility = P.vus[cle(Math.round(v.x), Math.round(v.y))] ? '' : 'hidden';
    if (Math.abs(dx) > .05) el.classList.toggle('gauche', dx < 0);
    const cs = el.querySelector('.charset');
    if (cs){
      const ligne = !bouge ? +(el.dataset.ligne || 0) : ligneDir(dx, dy, +(el.dataset.ligne || 0)); el.dataset.ligne = ligne;
      const im = bouge ? [0, 1, 2, 1][Math.floor(performance.now() / 160 + hashId(oid)) % 4] : 1;
      cs.style.backgroundPosition = `${im * 50}% ${ligne * 33.333}%`;
    }
  });
}
function fuite(){ grace = performance.now() + 4500; const S = I().S; if (S.explo && S.explo.type === 'plateau'){ const P = etat(S.explo.id); P.combat = null; } }

function boucleLibre(ts){
  requestAnimationFrame(boucleLibre);
  const dt = Math.min(.05, Math.max(0, (ts - (tPrec || ts)) / 1000)); tPrec = ts;
  const S = window.Jeu && window.Jeu._int && I().S;
  const h = document.getElementById('heros-libre');
  if (!S || S.scene !== 'plateau' || !h || enMarche || J().enCombat() || bloqueEcran() || !libreActif()){ if (h) h.classList.remove('marche'); if (auto && (!S || S.scene !== 'plateau' || J().enCombat() || !$('#modale').hidden)) auto = null; return; }
  const id = S.explo.id, P = etat(id); posLibre(id, P);
  rondes(id, P, performance.now()); animerMobs(dt);
  if (I().S.scene !== 'plateau' || J().enCombat()) return;
  let dx = 0, dy = 0;
  if (touches.has('g')) dx -= 1; if (touches.has('d')) dx += 1; if (touches.has('h')) dy -= 1; if (touches.has('b')) dy += 1;
  const g = window.Manette && window.Manette.vecteur ? window.Manette.vecteur() : {x: 0, y: 0};
  dx += g.x; dy += g.y;
  if (VPAD.actif){ dx += VPAD.x; dy += VPAD.y; }
  if (Math.hypot(dx, dy) > .08) auto = null;               // clavier ou manette reprennent la main
  else if (auto){
    if (auto.id !== id){ auto = null; }
    else {
      while (auto.ch.length && Math.hypot(auto.ch[0].x + .5 - L.x, auto.ch[0].y + .5 - L.y) < .1) auto.ch.shift();
      if (!auto.ch.length){ const f = auto.fin; auto = null; L.x = P.x + .5; L.y = P.y + .5; placerHeros(); animerPersos(dt, false, 0, 0); I().sauver(); if (f) f(); return; }
      const c = auto.ch[0], ex = c.x + .5 - L.x, ey = c.y + .5 - L.y, d = Math.hypot(ex, ey), now = performance.now();
      if (d < auto.best - .02){ auto.best = d; auto.t = now; }
      else if (now - auto.t > 700){ auto = null; }        // bloqué (un monstre passe) : on s'arrête
      if (auto){ dx = ex / d; dy = ey / d; }
    }
  }
  const m = Math.hypot(dx, dy);
  if (m < .08){ h.classList.remove('marche'); animerPersos(dt, false, 0, 0); return; }
  if (m > 1){ dx /= m; dy /= m; }
  L.dir = [dx, dy]; if (Math.abs(dx) > .15) L.face = dx < 0 ? -1 : 1;
  h.classList.add('marche');
  deplacer(id, P, dx, dy, dt);
  if (I().S.scene !== 'plateau' || J().enCombat()) return;
  const cx = Math.floor(L.x), cy = Math.floor(L.y);
  if (cx !== P.x || cy !== P.y){
    P.x = cx; P.y = cy;
    const n0 = Object.keys(P.vus).length, s0 = P.salle;
    reveler(id, cx, cy);
    if (window.Sons && (pasN++ % 2)) window.Sons.jouer('pas');
    const arret = apresPas(id);
    if (I().S.scene !== 'plateau' || J().enCombat()) return;
    if (arret){ touches.clear(); auto = null; }
    if (Object.keys(P.vus).length !== n0 || P.salle !== s0 || arret){ I().sauver(); dessiner(); const h2 = document.getElementById('heros-libre'); if (h2) h2.classList.toggle('marche', !arret); placerHeros(); animerPersos(0, !arret, dx, dy); return; }
  }
  placerHeros();
  animerPersos(dt, true, dx, dy);
}
requestAnimationFrame(boucleLibre);
// action : la porte, le levier ou la statue en face (sinon à côté)
function agir(){
  const S = I().S; if (!S || S.scene !== 'plateau' || J().enCombat()) return;
  const id = S.explo.id, P = etat(id); posLibre(id, P);
  const [dx, dy] = L.dir, ax = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0, ay = ax ? 0 : Math.sign(dy);
  const cands = [[P.x + ax, P.y + ay], ...DIRS.map(([a, b]) => [P.x + a, P.y + b])];
  for (const [x, y] of cands){
    const o = objetEn(id, x, y), d = o && defObjet(id, o);
    if ((o && (interactif(d) || d.type === 'monstre')) || (estPorte(id, P, x, y) && !P.portes[cle(x, y)])) return cliquer(x, y);
  }
  I().toast('Rien à actionner ici. X ou « Fouiller » pour chercher des passages.');
}
const TOUCHES = {ArrowLeft:'g', ArrowRight:'d', ArrowUp:'h', ArrowDown:'b', q:'g', a:'g', d:'d', z:'h', w:'h', s:'b', Q:'g', A:'g', D:'d', Z:'h', W:'h', S:'b'};
document.addEventListener('keydown', e => {
  const S = window.Jeu && window.Jeu._int && I().S;
  if (!S || S.scene !== 'plateau' || !libreActif() || J().enCombat() || bloqueEcran()) return;
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (window.Manette && window.Manette.panneau) return;
  const k = TOUCHES[e.key];
  if (k){ e.preventDefault(); touches.add(k); return; }
  if ((e.key === ' ' || e.key === 'Enter') && (!document.activeElement || document.activeElement === document.body)){ e.preventDefault(); agir(); return; }
  const raccourci = {f: () => fouiller(), r: () => window.Explo._repos(), p: () => J().carnet('equipe'), c: () => J().carnet(), Escape: () => J().menu()}[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (raccourci){ e.preventDefault(); raccourci(); }
});
document.addEventListener('keyup', e => { const k = TOUCHES[e.key]; if (k) touches.delete(k); });
window.addEventListener('blur', () => touches.clear());

document.addEventListener('keydown', e => {
  const S = window.Jeu && window.Jeu._int && window.Jeu._int.S;
  if (!S || S.scene !== 'plateau' || enMarche || window.Jeu.enCombat() || !$('#modale').hidden || !$('#des').hidden) return;
  if (libreActif()) return;
  const d = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[e.key];
  if (!d) return;
  e.preventDefault();
  const P = etat(S.explo.id);
  cliquer(P.x + d[0], P.y + d[1]);
});
// sur téléphone, la barre d'adresse qui se cache en faisant défiler déclenche « resize » : jamais de redessin pendant un combat
let minuteurResize = null, tailleVue = window.innerWidth + 'x' + window.innerHeight;
window.addEventListener('resize', () => {
  clearTimeout(minuteurResize);
  minuteurResize = setTimeout(() => {
    const S = window.Jeu && window.Jeu._int && window.Jeu._int.S;
    if (!S || J().enCombat()) return;
    const t = window.innerWidth + 'x' + window.innerHeight;
    const seuleHauteur = t.split('x')[0] === tailleVue.split('x')[0] && Math.abs(+t.split('x')[1] - +tailleVue.split('x')[1]) < 140;
    tailleVue = t;
    if (S.scene === 'plateau'){ if (seuleHauteur && vue && document.querySelector('#vue .plateau-cadre')){ vue.ch = window.innerHeight; document.querySelector('#vue .plateau-cadre').style.height = vue.ch + 'px'; posLibre(S.explo.id, etat(S.explo.id)); placerHeros(); } else dessiner(); }
    if (S.scene === 'carte') dessinerCarte();
  }, 120);
});

/* ==========================================================
   2. CARTES DÉCORÉES
   ========================================================== */
function etatCarte(id){
  const S = I().S; S.cartes = S.cartes || {};
  if (!S.cartes[id]){ const def = D.CARTES[id]; S.cartes[id] = {pos:def.depart, vus:{[def.depart]:1}}; }
  return S.cartes[id];
}
function entrerCarte(id, pos){
  const S = I().S, E = etatCarte(id);
  if (pos){ E.pos = pos; E.vus[pos] = 1; }
  S.explo = {type:'carte', id};
  S.scene = 'carte'; I().sauver(); I().afficher();
}
function routes(id){
  const S = I().S;
  return (D.CARTES[id].routes || []).filter(r => !r[3] || r[3](S));
}
function lieuVisible(id, k){
  const S = I().S, def = D.CARTES[id], l = def.lieux[k], E = etatCarte(id);
  if (l.si && !l.si(S)) return false;
  return true;
}
function lieuConnu(id, k){
  const E = etatCarte(id), l = D.CARTES[id].lieux[k];
  if (E.vus[k] || l.connu) return true;
  return false;
}
function lieuDevine(id, k){
  // un lieu inconnu, voisin d'un lieu visité, apparaît comme « ? »
  const E = etatCarte(id);
  return routes(id).some(r => (r[0] === k && E.vus[r[1]]) || (r[1] === k && E.vus[r[0]]));
}
function itineraire(id, but){
  const E = etatCarte(id);
  const R = routes(id).filter(r => lieuVisible(id, r[0]) && lieuVisible(id, r[1]));
  const dist = {[E.pos]:0}, prev = {}, vus = new Set();
  while (true){
    let u = null;
    for (const k in dist) if (!vus.has(k) && (u === null || dist[k] < dist[u])) u = k;
    if (u === null) break;
    vus.add(u);
    if (u === but) break;
    if (u !== E.pos && !E.vus[u] && !lieuConnu(id, u)) continue; // on ne traverse pas l'inconnu
    for (const r of R){
      const v = r[0] === u ? r[1] : r[1] === u ? r[0] : null;
      if (!v) continue;
      const nd = dist[u] + (r[2] || 0);
      if (dist[v] === undefined || nd < dist[v]){ dist[v] = nd; prev[v] = u; }
    }
  }
  if (dist[but] === undefined) return null;
  const etapes = []; let k = but;
  while (k !== E.pos){ etapes.unshift(k); k = prev[k]; }
  return {etapes, cout: dist[but]};
}
let enRoute = false;
function voyager(but){
  const S = I().S, id = S.explo.id, def = D.CARTES[id], E = etatCarte(id);
  if (enRoute || but === E.pos) { if (but === E.pos) arriver(id, but, true); return; }
  const it = itineraire(id, but); if (!it) return;
  enRoute = true;
  const pion = $('#pion-carte');
  let i = 0;
  const etape = () => {
    if (i >= it.etapes.length){
      enRoute = false;
      if (it.cout) J().avancer(it.cout);
      // sur les routes, on peut tomber dans une embuscade
      const pool = EMBUSCADES[id];
      if (it.cout && pool && I().S.scene === 'carte' && Math.random() < .3){
        const rc = pool[Math.floor(Math.random() * pool.length)];
        if (D.RENCONTRES[rc]){ I().toast('Embuscade sur la route !'); I().sauver(); return J()._combat(rc, '@carte:' + id + ':' + but); }
      }
      return arriver(id, but);
    }
    const k = it.etapes[i++], l = def.lieux[k];
    E.pos = k; E.vus[k] = 1;
    if (pion){ pion.style.left = l.x + '%'; pion.style.top = l.y + '%'; }
    setTimeout(etape, pion ? 650 : 0);
  };
  etape();
}
const EMBUSCADES = {monde:['freres','loups_lisiere','culte','racines'], sylve:['loups_lisiere','racines','freres'], varkhal:['culte_forge','gardes_forge','scories'], terres:['effaces2','patrouille','effaces','chevaliers']};
function arriver(id, k, deja){
  const S = I().S, l = D.CARTES[id].lieux[k];
  I().sauver();
  const sc = l.scene ? l.scene(S, !!deja) : null;
  if (sc) return I().aller(sc);
  dessinerCarte();
}
function decor(type, graine){
  // dessin de secours, si l'illustration de la carte n'existe pas encore
  let s = graine || 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let out = '';
  const n = {foret:70, montagne:40, ville:45, gris:30, sylve:90}[type] || 40;
  for (let i = 0; i < n; i++){
    const x = r()*100, y = r()*75, k = .6 + r()*.8;
    if (type === 'foret' || type === 'sylve') out += `<path d="M${x} ${y}l${-1.6*k} ${3.2*k}h${3.2*k}z" fill="rgba(79,107,69,${.35+r()*.3})"/><path d="M${x} ${y+3.2*k}v${1*k}" stroke="rgba(60,50,40,.5)" stroke-width=".25"/>`;
    else if (type === 'montagne') out += `<path d="M${x-3*k} ${y+3*k}l${3*k} ${-4.5*k}l${3*k} ${4.5*k}" fill="rgba(143,59,38,${.12+r()*.15})" stroke="rgba(51,40,31,.45)" stroke-width=".25"/>`;
    else if (type === 'ville') out += `<rect x="${x}" y="${y}" width="${2*k}" height="${1.5*k}" fill="rgba(240,235,225,.8)" stroke="rgba(51,40,31,.4)" stroke-width=".2"/><path d="M${x-.2} ${y}l${1.2*k} ${-1*k}l${1.2*k} ${1*k}" fill="rgba(143,59,38,.35)"/>`;
    else out += `<ellipse cx="${x}" cy="${y}" rx="${6*k}" ry="${1.6*k}" fill="rgba(125,122,116,${.08+r()*.12})"/>`;
  }
  return out;
}
function dessinerCarte(){
  J().fond(null, true);
  const S = I().S, id = S.explo.id, def = D.CARTES[id], E = etatCarte(id);
  I().majHud();
  const L = def.lieux;
  const visibles = Object.keys(L).filter(k => lieuVisible(id, k) && (lieuConnu(id, k) || lieuDevine(id, k)));
  let traits = '';
  routes(id).forEach(r => {
    if (!visibles.includes(r[0]) || !visibles.includes(r[1])) return;
    const a = L[r[0]], b = L[r[1]];
    const mx = (a.x + b.x)/2 + (a.y - b.y) * .12, my = (a.y + b.y)/2 * .75 + (b.x - a.x) * .06;
    traits += `<path d="M${a.x} ${a.y*.75} Q${mx} ${my} ${b.x} ${b.y*.75}" class="route"/>`;
    if (r[2]) traits += `<text x="${mx}" y="${my}" class="route-cout">${r[2] === 1 ? '½ j' : (r[2]/2) + ' j'}</text>`;
  });
  const marques = visibles.map(k => {
    const l = L[k], connu = lieuConnu(id, k);
    const it = k === E.pos ? null : itineraire(id, k);
    const atteignable = k === E.pos || !!it;
    return `<button class="lieu ${connu?'':'inconnu'} ${k===E.pos?'ici':''} ${l.important?'important':''}" style="left:${l.x}%;top:${l.y}%" ${atteignable?`onclick="Explo._voyager('${k}')"`:'disabled'} title="${connu ? l.n : 'Lieu inconnu'}${it && it.cout ? ' — ' + (it.cout/2) + ' jour(s)' : ''}">
      <span class="rond">${connu ? ico(l.icone) : '?'}</span><span class="nom">${connu ? l.n : '?'}</span></button>`;
  }).join('');
  const ici = L[E.pos];
  const dests = visibles.filter(k => k !== E.pos).map(k => ({k, it: itineraire(id, k)})).filter(o => o.it);
  const listeDest = dests.map(o => `<button onclick="Explo._voyager('${o.k}')"><span class="test">${o.it.cout ? (o.it.cout === 1 ? 'une demi-journée' : (o.it.cout/2) + ' jour' + (o.it.cout>2?'s':'')) : 'tout près'}</span>${lieuConnu(id,o.k) ? L[o.k].n : 'Lieu inconnu'}</button>`).join('');
  $('#vue').innerHTML = `<div class="explo carte-explo">
    <div class="carte-deco" style="--h:${(def.teinte||40)}">
      <img src="img/${def.fond}.jpg" alt="" onerror="if(!this.dataset.e){this.dataset.e=1;this.src=this.src.replace('.jpg','.png')}else{this.parentNode.classList.add('missing');this.remove()}">
      <svg class="decor" viewBox="0 0 100 75" preserveAspectRatio="none">${decor(def.decor, def.graine)}</svg>
      <span class="todo">Carte à générer : img/${def.fond}.jpg</span>
      <svg class="routes" viewBox="0 0 100 75" preserveAspectRatio="none">${traits}</svg>
      ${marques}
      <div id="pion-carte" class="pion heros" style="left:${ici.x}%;top:${ici.y}%;background-image:url(img/${D.VOCATIONS[S.vocation].img}.jpg)"></div>
    </div>
    <div class="page">
      <h2>${def.titre}</h2>
      <p><b>${ici.n}</b>${ici.d ? ' — ' + (typeof ici.d === 'function' ? ici.d(S) : ici.d) : ''}</p>
      ${ici.scene && ici.revisiter !== false ? `<div class="choix"><button onclick="Explo._voyager('${E.pos}')">Explorer ce lieu</button></div>` : ''}
      ${def.commentaire ? def.commentaire(S, I().T) : ''}
      ${listeDest ? `<h3 style="font-size:.8em;margin-top:16px">Se rendre à…</h3><div class="choix">${listeDest}</div>` : ''}
    </div></div>`;
}

// le mode plein écran ne vaut que pour le plateau : tout autre écran le retire
new MutationObserver(() => { if (!document.querySelector('#vue .plateau-cadre')) document.body.classList.remove('immersif'); })
  .observe(document.getElementById('vue') || document.body, {childList: true});
/* ---------- Styles propres à l'exploration ---------- */
const css = document.createElement('style');
css.textContent = `
/* ---- exploration plein écran, HUD superposé ---- */
body.immersif #app{max-width:none;padding:0}
body.immersif #vue{padding:0;overflow:hidden}
body.immersif #hud{position:fixed;top:6px;left:10px;right:10px;z-index:30;margin:0;min-height:50px;background:rgba(22,16,11,.55);backdrop-filter:blur(2px);color:#f1e6cc;box-shadow:0 2px 12px rgba(0,0,0,.35)}
body.immersif #hud .mini b,body.immersif #hud .mini span{color:#f1e6cc}
body.immersif #hud .temps{color:#e7b98a}
body.immersif #hud .barre{background:rgba(255,255,255,.18)}
body.immersif #hud .btn-hud{color:#f1e6cc;border-color:rgba(241,230,204,.55)}
body.immersif #hud .btn-hud:hover{background:rgba(255,255,255,.1)}
body.immersif #fond{display:none}
body.immersif .explo{display:block}
body.immersif .plateau-cadre{position:fixed;left:0;right:0;padding:0;border-radius:0;box-shadow:none;background:#1b1510}
body.immersif .zoom{position:fixed;right:14px;top:${HAUT_HUD + 10}px;bottom:auto;z-index:20}
body.immersif .zoom button{background:rgba(22,16,11,.6);color:#f1e6cc;border-color:rgba(241,230,204,.45)}
body.immersif .panneau-salle{position:fixed;left:14px;bottom:14px;z-index:20;width:min(440px,42vw);max-height:46vh;padding:10px 16px;
  background:rgba(22,16,11,.72);color:#efe3c8;box-shadow:0 4px 18px rgba(0,0,0,.4);backdrop-filter:none;-webkit-backdrop-filter:none;overflow:visible}
body.immersif .panneau-salle h2{font-size:.72em;color:#e7b98a;margin:0;letter-spacing:.08em}
body.immersif .panneau-salle .nom-salle{margin:.1em 0 0;font-size:1.05em}
body.immersif .panneau-salle .desc{font-size:.82em;line-height:1.4;overflow:hidden;max-height:0;opacity:0;transition:max-height .4s,opacity .4s}
body.immersif .panneau-salle .desc p{margin:.4em 0 0}
body.immersif .panneau-salle.neuve .desc{animation:descSalle 7s ease forwards}
body.immersif .panneau-salle:hover .desc,body.immersif .panneau-salle:focus-within .desc{max-height:40vh;opacity:1;animation:none}
@keyframes descSalle{0%,80%{max-height:40vh;opacity:1}100%{max-height:0;opacity:0}}
body.immersif .panneau-salle .note{display:none}
body.immersif .plateau .cb{background:#1b1510}
body.immersif .actions-donjon{position:fixed;right:14px;bottom:14px;display:flex;flex-direction:row;flex-wrap:wrap;justify-content:flex-end;gap:8px;max-width:56vw;margin:0}
body.immersif .actions-donjon button{width:auto;margin:0;padding:6px 14px 6px 8px;border-radius:22px;font-size:.78em;background:rgba(22,16,11,.7);color:#f1e6cc;border:1px solid rgba(241,230,204,.4);box-shadow:0 2px 10px rgba(0,0,0,.35)}
body.immersif .actions-donjon button:hover:not(:disabled){background:rgba(70,45,28,.85);transform:none}
body.immersif .actions-donjon button:disabled{opacity:.45}
body.immersif .actions-donjon .test{display:none}
body.immersif .toasts,body.immersif #toasts{top:${HAUT_HUD + 8}px}

/* ---- tactile : stick virtuel, barre compacte, actions repliées ---- */
.bascule-actions{display:none}
#vpad{display:none}
body.immersif.tactile.pad-libre #vpad{display:block;position:fixed;left:calc(16px + env(safe-area-inset-left));bottom:calc(16px + env(safe-area-inset-bottom));z-index:24;touch-action:none;-webkit-user-select:none;user-select:none}
#vpad .vp-base{position:relative;width:132px;height:132px;border-radius:50%;background:radial-gradient(circle,rgba(30,22,15,.35),rgba(30,22,15,.62));border:2px solid rgba(241,230,204,.38);box-shadow:0 4px 18px rgba(0,0,0,.45),inset 0 0 18px rgba(0,0,0,.4);touch-action:none}
#vpad .vp-bouton{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f3e6c8,#b89a6a 70%,#7d6443);box-shadow:0 3px 10px rgba(0,0,0,.55);transition:transform .08s;pointer-events:none}
#vpad.appui .vp-bouton{transition:none}
#vpad .vp-fl{position:absolute;width:0;height:0;border:7px solid transparent;opacity:.55;pointer-events:none}
#vpad .vp-fl.h{left:50%;top:9px;margin-left:-7px;border-bottom-color:#f1e6cc;border-top:0}
#vpad .vp-fl.b{left:50%;bottom:9px;margin-left:-7px;border-top-color:#f1e6cc;border-bottom:0}
#vpad .vp-fl.g{top:50%;left:9px;margin-top:-7px;border-right-color:#f1e6cc;border-left:0}
#vpad .vp-fl.d{top:50%;right:9px;margin-top:-7px;border-left-color:#f1e6cc;border-right:0}
body.immersif.tactile .plateau-cadre{touch-action:none;overscroll-behavior:none}
body.immersif.tactile{overscroll-behavior:none}
/* barre du haut compacte : noms + jauges, sans les chiffres */
body.immersif.tactile #hud{top:calc(4px + env(safe-area-inset-top));left:6px;right:6px;padding:4px 8px;gap:4px 10px;min-height:0;flex-wrap:nowrap;align-items:center}
body.immersif.tactile #hud .temps{font-size:.56em;line-height:1.25;flex:none}
body.immersif.tactile #hud .persos{gap:4px 10px;flex-wrap:wrap;min-width:0}
body.immersif.tactile .mini{min-width:0;width:74px;font-size:.6em}
body.immersif.tactile .mini .ligne{display:block}
body.immersif.tactile .mini .ligne span{display:none}
body.immersif.tactile .mini .barre{height:5px;margin-top:2px}
body.immersif.tactile #hud .btn-hud{padding:3px 9px;font-size:.66em;flex:none}
body.immersif.tactile #hud .btn-hud .pad-b{display:none}
/* le nom de la salle en haut à gauche, petit ; la description s'affiche puis s'efface (toucher pour la relire) */
body.immersif.tactile .panneau-salle{left:8px;right:auto;bottom:auto;top:var(--hudb,64px);width:auto;max-width:min(62vw,340px);padding:5px 11px;font-size:.92em;max-height:40vh}
body.immersif.tactile .panneau-salle h2{font-size:.62em}
body.immersif.tactile .panneau-salle .nom-salle{font-size:.95em}
body.immersif.tactile .zoom{top:var(--hudb,64px);right:8px}
body.immersif.tactile .zoom button{width:36px;height:36px;font-size:.9em}
/* actions : un bouton rond en bas à droite, qui déplie la liste */
body.immersif.tactile .actions-donjon{right:calc(16px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));flex-direction:column-reverse;align-items:flex-end;flex-wrap:nowrap;max-width:80vw;gap:8px}
body.immersif.tactile .actions-donjon button{display:none;font-size:.86em;padding:9px 16px}
body.immersif.tactile .actions-donjon.ouvert button{display:block}
body.immersif.tactile .actions-donjon .bascule-actions{display:flex;align-items:center;justify-content:center;width:62px;height:62px;padding:0;border-radius:50%;font-size:1.7em;line-height:1;background:rgba(22,16,11,.78)}
body.immersif.tactile .actions-donjon.ouvert .bascule-actions{background:rgba(110,52,30,.9)}
body.immersif.tactile .toasts,body.immersif.tactile #toasts{top:var(--hudb,64px)}
@media (orientation:landscape) and (max-height:520px){
  body.immersif.tactile #vpad .vp-base{width:116px;height:116px}
  body.immersif.tactile .panneau-salle.neuve .desc{animation-duration:4s}
}
.explo{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:24px;align-items:start}
@media (max-width:860px){.explo{grid-template-columns:1fr}}
.plateau-cadre{background:#2b231c;padding:8px;border-radius:6px;box-shadow:var(--ombre);overflow:hidden;position:relative}
.plateau{display:grid;gap:0;user-select:none;position:absolute;left:8px;top:8px;transition:transform .12s linear}
.zoom{position:absolute;right:10px;bottom:10px;display:flex;gap:4px;z-index:5}
.zoom button{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,240,210,.5);background:rgba(43,35,28,.85);color:#f4e6c4;font-size:18px;line-height:1;padding:0}
.zoom button:hover{background:#8f3b26}
.plateau > div{width:var(--t);height:var(--t);position:relative}
.cv{background:transparent}
.cb{background:#2b231c;cursor:default}
.c-mur{background:
  linear-gradient(135deg,rgba(255,255,255,.06),rgba(0,0,0,.15)),
  repeating-linear-gradient(0deg,#5d5249 0 45%,#4a4139 45% 50%,#5d5249 50% 95%,#4a4139 95% 100%);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.c-salle{background:#d9c9a6;box-shadow:inset 0 0 0 1px rgba(110,90,60,.28);cursor:pointer}
.c-salle:nth-child(odd){background:#d4c39f}
.c-couloir{background:#b9a888;box-shadow:inset 0 0 0 1px rgba(80,65,45,.3);cursor:pointer}
.c-porte{background:#7a4a24;box-shadow:inset 0 0 0 3px #4a2b12;cursor:pointer}
.c-porte::after{content:'';position:absolute;left:50%;top:50%;width:18%;height:18%;border-radius:50%;background:#d9b24a;transform:translate(-50%,-50%)}
.c-lave{background:radial-gradient(circle at 30% 30%,#ffb347,#d9481c 55%,#7a1d0b);animation:lave 2.4s ease-in-out infinite alternate}
@keyframes lave{to{filter:brightness(1.25) saturate(1.2)}}
.c-eau{background:linear-gradient(160deg,#4f6b8a,#2f4560)}
.c-ouverte{background:#b9a888;box-shadow:inset 0 0 0 2px #7a4a24;cursor:pointer}
.c-salle:hover,.c-couloir:hover,.c-ouverte:hover{filter:brightness(1.08)}
.plateau{position:relative}
.plateau .c-salle,.plateau .c-couloir,.plateau .c-mur,.plateau .c-ouverte,.plateau .c-porte,.plateau .c-lave,.plateau .c-eau{background-size:calc(var(--t)*4) calc(var(--t)*4);background-position:calc(var(--t)*var(--x)*-1) calc(var(--t)*var(--y)*-1)}
.th-cave .c-couloir{background-image:url(img/plateau/sols/cave_couloir.jpg)}
.th-cave .c-salle.v0{background-image:url(img/plateau/sols/cave_salle1.jpg)}
.th-cave .c-salle.v1{background-image:url(img/plateau/sols/cave_salle2.jpg)}
.th-cave .c-salle.v2{background-image:url(img/plateau/sols/cave_salle3.jpg)}
.th-cave .c-mur{background-image:url(img/plateau/murs/cave.jpg),linear-gradient(135deg,rgba(255,255,255,.06),rgba(0,0,0,.15)),repeating-linear-gradient(0deg,#5d5249 0 11%,#4a4139 11% 12.5%)}
.th-crypte .c-couloir{background-image:url(img/plateau/sols/crypte_couloir.jpg)}
.th-crypte .c-salle.v0{background-image:url(img/plateau/sols/crypte_salle1.jpg)}
.th-crypte .c-salle.v1{background-image:url(img/plateau/sols/crypte_salle2.jpg)}
.th-crypte .c-salle.v2{background-image:url(img/plateau/sols/crypte_salle3.jpg)}
.th-crypte .c-mur{background-image:url(img/plateau/murs/crypte.jpg),linear-gradient(135deg,rgba(255,255,255,.06),rgba(0,0,0,.15)),repeating-linear-gradient(0deg,#5d5249 0 11%,#4a4139 11% 12.5%)}
.th-forge .c-couloir{background-image:url(img/plateau/sols/forge_couloir.jpg)}
.th-forge .c-salle.v0{background-image:url(img/plateau/sols/forge_salle1.jpg)}
.th-forge .c-salle.v1{background-image:url(img/plateau/sols/forge_salle2.jpg)}
.th-forge .c-salle.v2{background-image:url(img/plateau/sols/forge_salle3.jpg)}
.th-forge .c-mur{background-image:url(img/plateau/murs/forge.jpg),linear-gradient(135deg,rgba(255,255,255,.06),rgba(0,0,0,.15)),repeating-linear-gradient(0deg,#5d5249 0 11%,#4a4139 11% 12.5%)}
.th-puits .c-couloir{background-image:url(img/plateau/sols/puits_couloir.jpg)}
.th-puits .c-salle.v0{background-image:url(img/plateau/sols/puits_salle1.jpg)}
.th-puits .c-salle.v1{background-image:url(img/plateau/sols/puits_salle2.jpg)}
.th-puits .c-salle.v2{background-image:url(img/plateau/sols/puits_salle3.jpg)}
.th-puits .c-mur{background-image:url(img/plateau/murs/puits.jpg),linear-gradient(135deg,rgba(255,255,255,.06),rgba(0,0,0,.15)),repeating-linear-gradient(0deg,#5d5249 0 11%,#4a4139 11% 12.5%)}
.plateau .c-lave{background-color:#d9481c;background-image:url(img/plateau/sols/lave.jpg);background-size:calc(var(--t)*4) calc(var(--t)*4);background-position:calc(var(--t)*var(--x)*-1) calc(var(--t)*var(--y)*-1)}
.plateau .c-eau{background-color:#2f4560;background-image:url(img/plateau/sols/eau.jpg);background-size:calc(var(--t)*4) calc(var(--t)*4);background-position:calc(var(--t)*var(--x)*-1) calc(var(--t)*var(--y)*-1)}
.plateau .c-mur::before{content:'';position:absolute;inset:0;background:rgba(25,16,8,.32);pointer-events:none}
.c-mur{background-color:#5d5249;z-index:1;box-shadow:0 0 calc(var(--t)*.25) calc(var(--t)*.06) rgba(0,0,0,.55)}
.c-porte.fig,.c-ouverte.fig{background-color:transparent;box-shadow:none}
.c-porte.fig::after{display:none}
.th-cave .c-porte.fig,.th-cave .c-ouverte.fig{background-image:url(img/plateau/sols/cave_couloir.jpg)}
.th-crypte .c-porte.fig,.th-crypte .c-ouverte.fig{background-image:url(img/plateau/sols/crypte_couloir.jpg)}
.th-forge .c-porte.fig,.th-forge .c-ouverte.fig{background-image:url(img/plateau/sols/forge_couloir.jpg)}
.th-puits .c-porte.fig,.th-puits .c-ouverte.fig{background-image:url(img/plateau/sols/puits_couloir.jpg)}
.porte-img{position:absolute;left:-12%;top:-12%;width:124%;height:124%;object-fit:contain;z-index:2;pointer-events:none}
.porte-img.vert{transform:rotate(90deg)}
.plateau.libre{transition:none}
.pad-b{display:none;align-items:center;justify-content:center;min-width:1.45em;height:1.45em;padding:0 .3em;margin-right:.45em;border-radius:1em;font:700 .78em/1 system-ui,sans-serif;color:#fff;vertical-align:.08em;box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)}
body.avec-manette .pad-b{display:inline-flex}
body.avec-manette .aide-clavier{display:none}
body:not(.avec-manette) .aide-pad{display:none}
.pad-b.a{background:#3a8f3a}.pad-b.b{background:#b8352b}.pad-b.x{background:#2f64b5}.pad-b.y{background:#c99a12}
.pad-b.lb,.pad-b.rb{background:#4a4a52;border-radius:.35em}.pad-b.st{background:#4a4a52}
.plateau > .heros-libre{position:absolute;left:0;top:0;z-index:6;pointer-events:none;will-change:transform}
/* personnages animés */
.heros-libre .pion,.suiveur .pion{inset:4%}
.heros-libre.gauche .pion img,.suiveur.gauche .pion img{transform:scaleX(-1)}
.plateau > .suiveur{position:absolute;left:0;top:0;z-index:5;pointer-events:none;will-change:transform}
.suiveur .pion{border-width:2px}
.heros-libre .corps,.suiveur .corps{position:absolute;inset:0;transform-origin:50% 85%;transform:rotate(var(--penche,0deg));transition:transform .18s ease-out}
.heros-libre .corps > *,.suiveur .corps > *{animation:respire 2.6s ease-in-out infinite}
.heros-libre.marche .corps > *,.suiveur.marche .corps > *{animation:pas-heros .36s ease-in-out infinite}
@keyframes respire{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,.985) translateY(1%)}}
@keyframes pas-heros{0%,100%{transform:translateY(0) scale(1.03,.97) rotate(0deg)}25%{transform:translateY(-8%) scale(.97,1.03) rotate(-4deg)}50%{transform:translateY(0) scale(1.03,.97) rotate(0deg)}75%{transform:translateY(-8%) scale(.97,1.03) rotate(4deg)}}
.heros-libre .ombre,.suiveur .ombre{position:absolute;left:18%;right:18%;bottom:6%;height:18%;border-radius:50%;background:radial-gradient(rgba(0,0,0,.45),rgba(0,0,0,0) 70%);transition:transform .2s}
.heros-libre.marche .ombre{animation:ombre .36s ease-in-out infinite}
@keyframes ombre{25%,75%{transform:scale(.85)}}
.plateau > .poussiere{position:absolute;left:0;top:0;z-index:4;pointer-events:none;border-radius:50%;background:radial-gradient(rgba(220,205,180,.55),rgba(220,205,180,0) 70%);animation:poussiere .6s ease-out forwards}
@keyframes poussiere{from{opacity:.9;scale:.4}to{opacity:0;scale:1.4}}
.plateau > .mob{position:absolute;left:0;top:0;z-index:4;pointer-events:none;will-change:transform}
.mob .pion{inset:7%}
.mob.gauche .pion img{transform:scaleX(-1)}
.mob .ombre{position:absolute;left:18%;right:18%;bottom:6%;height:18%;border-radius:50%;background:radial-gradient(rgba(0,0,0,.45),rgba(0,0,0,0) 70%)}
.mob .alerte{position:absolute;left:50%;top:-38%;transform:translateX(-50%);background:#b8352b;color:#fff;font:900 1.1em/1 system-ui,sans-serif;padding:.15em .45em;border-radius:.4em;box-shadow:0 2px 6px rgba(0,0,0,.5);animation:alerte .9s ease-out forwards;z-index:3}
@keyframes alerte{0%{transform:translate(-50%,40%) scale(.4);opacity:0}25%{transform:translate(-50%,0) scale(1.15);opacity:1}100%{transform:translate(-50%,-20%) scale(1);opacity:0}}
.heros-libre .corps > .charset,.suiveur .corps > .charset{animation-name:respire-cs}
.heros-libre.marche .corps > .charset,.suiveur.marche .corps > .charset{animation:pas-cs .36s ease-in-out infinite}
@keyframes pas-cs{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}
@keyframes respire-cs{0%,100%{transform:scale(1)}50%{transform:scale(1.01,.99)}}
.charset.monstre,.charset.pnj{cursor:pointer;animation:menace 2.2s ease-in-out infinite;transform-origin:50% 85%}
.charset{position:absolute;inset:-40% -24% -2%;background-size:300% 400%;background-repeat:no-repeat;background-position:50% 0;image-rendering:auto;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5))}
/* les monstres respirent et s'agitent un peu */
.pion.monstre.fig img{animation:menace 2.2s ease-in-out infinite;transform-origin:50% 80%}
.plateau > div:nth-child(3n) .pion.monstre.fig img{animation-duration:2.7s;animation-delay:-.8s}
.plateau > div:nth-child(3n+1) .pion.monstre.fig img{animation-duration:1.9s;animation-delay:-1.3s}
@keyframes menace{0%,100%{transform:scale(1) rotate(0)}40%{transform:scale(1.04,.97) rotate(-2deg)}70%{transform:scale(.98,1.03) rotate(2deg)}}
.plateau > .meuble{position:absolute;z-index:2;pointer-events:none;background:rgba(92,62,36,.55);border-radius:4px;box-shadow:inset 0 0 0 1px rgba(40,25,10,.5)}
.plateau > .meuble.fig{background:none;box-shadow:none}
.meuble img{position:absolute;left:50%;top:50%;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55))}
.obj img{position:absolute;inset:-8%;width:116%;height:116%;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
.obj.fig svg{display:none}
.obj.statue img{position:absolute;inset:-6%;width:112%;height:112%;object-fit:contain;transition:transform .3s}
.obj.statue .fleche{position:absolute;left:50%;top:50%;width:1.2em;height:1.2em;margin:-.6em 0 0 -.6em;text-align:center;line-height:1.2em;font-size:calc(var(--t)*.32);color:#ffe6b0;text-shadow:0 0 3px #000,0 0 6px #8f3b26;transform-origin:50% 50%;pointer-events:none}
.obj.statue .fleche::before{content:'';position:absolute}
.obj.statue.resolu .fleche{color:#d9f2c8}
.obj .glyphe-badge{position:absolute;right:-8%;top:-10%;font-size:calc(var(--t)*.42);color:#fff4d6;text-shadow:0 0 3px #000,0 0 5px #000;line-height:1}
.obj.abaisse img{transform:rotate(180deg);filter:brightness(.8) drop-shadow(0 2px 2px rgba(0,0,0,.5))}
.pion img{position:absolute;inset:-14%;width:128%;height:128%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.pion.fig{background:none!important;border:none!important;box-shadow:none!important}
.pion.monstre.fig img{filter:drop-shadow(0 0 3px #c0392b) drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.pion.heros.fig img{filter:drop-shadow(0 0 3px #f4e6c4) drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.pion{position:absolute;inset:7%;border-radius:50%;background-size:cover;background-position:center;background-color:#8f3b26;z-index:2}
.pion.heros{border:3px solid #f4e6c4;box-shadow:0 0 0 2px #8f3b26,0 3px 8px rgba(0,0,0,.5)}
.pion.monstre{border:3px solid #3b0f08;box-shadow:0 0 0 2px #c0392b,0 3px 8px rgba(0,0,0,.5);background-color:#5a1f14;cursor:pointer}
.pion.pnj{border:3px solid #f4e6c4;box-shadow:0 0 0 2px #3f5f78;background-color:#3f5f78}
.obj{position:absolute;inset:12%;z-index:1}
.obj svg{width:100%;height:100%;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}
.carte-deco{position:relative;aspect-ratio:4/3;border-radius:6px;overflow:hidden;box-shadow:var(--ombre);
  background:radial-gradient(circle at 30% 35%,hsla(var(--h),30%,70%,.5),transparent 60%),radial-gradient(circle at 70% 70%,hsla(calc(var(--h) + 50),25%,60%,.35),transparent 55%),var(--papier2)}
.carte-deco > img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.carte-deco .decor{position:absolute;inset:0;width:100%;height:100%;display:none}
.carte-deco.missing .decor{display:block}
.carte-deco .todo{display:none;position:absolute;right:8px;bottom:6px;font-size:.65em;font-style:italic;color:rgba(51,40,31,.6)}
.carte-deco.missing .todo{display:block}
.carte-deco .routes{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.route{fill:none;stroke:#5a3a22;stroke-width:.45;stroke-dasharray:1.2 .9;opacity:.85}
.route-cout{font-size:2px;fill:#5a3a22;font-family:var(--serif);font-style:italic;text-anchor:middle}
.lieu{position:absolute;transform:translate(-50%,-50%);background:none;border:none;padding:0;display:flex;flex-direction:column;align-items:center;cursor:pointer;z-index:3}
.lieu:disabled{cursor:default}
.lieu .rond{width:34px;height:34px;border-radius:50%;background:#f6ecd4;border:2px solid #5a3a22;display:flex;align-items:center;justify-content:center;color:#33281f;box-shadow:0 2px 6px rgba(0,0,0,.35);font-family:var(--titre)}
.lieu.important .rond{border-color:#8f3b26;border-width:3px}
.lieu.inconnu .rond{background:rgba(246,236,212,.7);border-style:dashed}
.lieu .glyphe{width:22px;height:22px}
.lieu .nom{margin-top:2px;font-size:.62em;font-family:var(--titre);background:rgba(246,236,212,.88);padding:0 6px;border-radius:8px;white-space:nowrap;color:#33281f}
.lieu.ici .rond{border-color:#8f3b26;background:#fff4dc}
.lieu:not(:disabled):hover .rond{transform:scale(1.12);border-color:#8f3b26}
#pion-carte{position:absolute;width:26px;height:26px;inset:auto;transform:translate(-80%,-110%);transition:left .6s ease-in-out,top .6s ease-in-out;z-index:4}
`;
document.head.appendChild(css);


/* ---------- Carte du donjon (M, ou Select à la manette) ---------- */
function carteDonjon(){
  const S = I().S; if (!S.explo || S.explo.type !== 'plateau') return;
  const id = S.explo.id, P = etat(id), A = analyser(id), def = defP(id);
  const larg = Math.min(window.innerWidth * .9, 1100) - 40, haut = window.innerHeight * .64;
  // on cadre sur la partie explorée
  let x0 = A.W, y0 = A.H, x1 = 0, y1 = 0;
  for (const k in P.vus){ const [x, y] = k.split(',').map(Number); if (x < 0 || y < 0 || x >= A.W || y >= A.H) continue; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(A.W - 1, x1 + 2); y1 = Math.min(A.H - 1, y1 + 2);
  const VW = x1 - x0 + 1, VH = y1 - y0 + 1;
  const t = Math.max(5, Math.min(24, Math.floor(Math.min(larg / VW, haut / VH))));
  let r = '';
  const coul = {mur:'#5b4a39', lave:'#c4552c', eau:'#6d8fad'};
  for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++){
    const k = cle(x,y); if (!P.vus[k]) continue;
    const c = A.g[y][x]; if (c.t === 'vide') continue;
    let f = coul[c.t];
    if (c.t === 'sol') f = c.s ? '#eadcbd' : '#d3c19c';
    if (c.t === 'secret') f = P.secrets[k] ? (P.portes[k] ? '#c79a62' : '#9a5a2c') : coul.mur;
    if (c.t === 'porte'){
      const verrou = (def.verrous || []).find(v => v[0] === x && v[1] === y);
      const ferme = verrou && !(typeof verrou[2] === 'function' ? verrou[2](S) : true);
      f = ferme ? '#7a1f14' : P.portes[k] ? '#c79a62' : '#9a5a2c';
    }
    r += `<rect x="${x*t}" y="${y*t}" width="${t}" height="${t}" fill="${f}"/>`;
  }
  // objets repérés
  let coffres = 0, monstres = 0, enigmes = 0;
  objetsActifs(id).forEach(o => {
    if (!P.vus[cle(o.x,o.y)]) return;
    const d = defObjet(id, o);
    if ((d.type === 'piege' || d.cache) && !P.trouves[o.id]) return;
    const cx = o.x*t + t/2, cy = o.y*t + t/2, q = t * .36;
    if (d.type === 'monstre'){ monstres++; r += `<circle cx="${cx}" cy="${cy}" r="${q}" fill="#b3261e" stroke="#3b140f"/>`; }
    else if (d.type === 'coffre'){ coffres++; r += `<rect x="${cx-q}" y="${cy-q*.8}" width="${q*2}" height="${q*1.6}" fill="#d9a72f" stroke="#5a3d0c"/>`; }
    else if (d.type === 'sortie'){ r += `<path d="M${cx-q} ${cy+q}h${q*.7}v${-q*.7}h${q*.7}v${-q*.7}h${q*.6}" fill="none" stroke="#2a1d12" stroke-width="${Math.max(1.5,t/7)}"/>`; }
    else if (d.type === 'piege'){ r += `<path d="M${cx-q} ${cy+q}l${q} ${-q*2}l${q} ${q*2}z" fill="#8a8a8a" stroke="#333"/>`; }
    else if (interactif(d) || d.type === 'levier'){ enigmes++; r += `<path d="M${cx} ${cy-q}l${q} ${q}l${-q} ${q}l${-q} ${-q}z" fill="#3f6fa8" stroke="#16304f"/>`; }
    else r += `<circle cx="${cx}" cy="${cy}" r="${q*.8}" fill="#fff6df" stroke="#8f3b26" stroke-width="1.5"/>`;
  });
  // noms des salles visitées
  const centres = {};
  for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++){ const c = A.g[y][x]; if (c.s && P.vus[cle(x,y)]){ const z = centres[c.s] = centres[c.s] || {x:0, y:0, n:0}; z.x += x; z.y += y; z.n++; } }
  if (t >= 8) for (const l in centres){
    const sd = (def.salles || {})[l]; if (!sd || !sd.n) continue;
    const z = centres[l]; if (z.n < 6) continue;
    const fs = Math.max(9, Math.min(14, t * .75));
    r += `<text x="${(z.x/z.n + .5)*t}" y="${(z.y/z.n)*t - t*.6}" font-size="${fs}" text-anchor="middle" fill="#3a2a1a" stroke="#f6eedc" stroke-width="3" paint-order="stroke" font-family="Georgia,serif">${sd.n.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;
  }
  r += `<circle cx="${P.x*t + t/2}" cy="${P.y*t + t/2}" r="${t*.48}" fill="#2f6b3a" stroke="#fff" stroke-width="2"><animate attributeName="r" values="${t*.38};${t*.55};${t*.38}" dur="1.4s" repeatCount="indefinite"/></circle>`;
  const vues = Object.keys(centres).length;
  I().modale(`<button class="ferme" onclick="Jeu.fermer()">×</button>
    <h3>Carte — ${def.titre}</h3>
    <div class="carte-donjon"><svg width="${VW*t}" height="${VH*t}" viewBox="${x0*t} ${y0*t} ${VW*t} ${VH*t}">${r}</svg></div>
    <p class="note legende-carte"><span style="color:#2f6b3a">●</span> vous · <span style="color:#b3261e">●</span> ennemis (${monstres}) · <span style="color:#d9a72f">■</span> coffres repérés (${coffres}) · <span style="color:#3f6fa8">◆</span> énigmes (${enigmes}) · <span style="color:#7a1f14">■</span> porte scellée · salles explorées : ${vues}</p>
    <div class="choix"><button onclick="Jeu.fermer()">Fermer la carte</button></div>`);
}

window.Explo = {
  plateau: dessiner, carte: dessinerCarte,
  entrerPlateau, entrerCarte, retourCombatPlateau, marquerFait, marquerFaitId, etatCarte, construire, defP,
  _clic: cliquer, _agir: agir, _fuite: fuite, libre: libreActif, _fouiller: fouiller, _carte: carteDonjon, _arriver(id, k){ const S = I().S; S.explo = {type:'carte', id}; S.scene = 'carte'; I().afficher(); arriver(id, k); }, _voyager: voyager, _A: analyser, _zoom: zoom, _actions: () => basculerActions(), _pad(){ const o = ['auto', 'oui', 'non']; try { localStorage.setItem('serment_pad', o[(o.indexOf(modePad()) + 1) % 3]); } catch(e){} majTactile(); }, modePad, tactile, _vpad: VPAD, _vueEntiere(){ vueEntiere = !vueEntiere; cam = null; dessiner(); },
  _repos(){ const S = I().S, P = etat(S.explo.id); if (P.repos) return; P.repos = 1; J().repos(); I().toast('Vous soufflez un moment. L\'équipe reprend des forces.'); I().sauver(); dessiner(); }
};
})();
