/* ==========================================================
   LE SERMENT DES CENDRES — vidéos (facultatives)
   Déposez les fichiers .mp4 dans le dossier video/ avec le nom exact.
   Un fichier absent ne gêne rien : le jeu garde l'image fixe.
   1. Décors animés (boucles muettes) : video/<décor>.mp4
      ex. video/titre/ecran_titre.mp4 remplace img/titre/ecran_titre.jpg
   2. Cinématiques (une seule fois, avec le son) : video/cine/<nom>.mp4
   ========================================================== */
(function(){
'use strict';
const $ = s => document.querySelector(s);

// Décors qui peuvent avoir une boucle animée
const FONDS = [
  'titre/ecran_titre',
  'lieux/bastion_exterieur', 'lieux/salle_concile', 'lieux/forge_engloutie', 'lieux/grande_forge',
  'lieux/catacombes', 'lieux/crypte_rois', 'lieux/source_sylve', 'lieux/lisiere_sylve', 'lieux/coeur_arbre',
  'lieux/puits_des_ailes', 'lieux/fond_du_puits', 'lieux/terres_grises', 'lieux/haute_ferre', 'lieux/temple_flamme',
  'fins/nouveau_serment', 'fins/couronne_cendre', 'fins/aube_braise', 'fins/long_oubli', 'fins/paix_des_rois',
  'lieux/gue_saules', 'lieux/brumecombe', 'lieux/sanctuaire_aube', 'lieux/pierres_aldwen', 'lieux/port_senheir', 'lieux/marais_brume',
  'lieux/tour_noyee', 'lieux/col_corbeaux', 'lieux/grisemine', 'lieux/grottes_maree', 'lieux/crypte_silence'
];
// Scène du jeu → cinématique jouée avant elle, une seule fois par partie
const CINES = {
  arrivee: 'intro',             // début de partie
  c_ysgarath: 'veilleur_eveil', // l'œil du dragon dans les catacombes
  a3_boss_avant: 'veilleur_envol',
  a3_boss_vaincu: 'effondrement',
  generique: 'generique_fin'     // le générique de fin, avant le bilan
};

/* --- Décor animé --- */
function fond(chemin){
  const f = $('#fond'); if (!f) return;
  let v = f.querySelector('video');
  if (!chemin || !FONDS.includes(chemin)){ if (v) v.remove(); return; }
  if (v && v.dataset.nom === chemin) return;
  if (v) v.remove();
  v = document.createElement('video');
  Object.assign(v, {muted:true, loop:true, playsInline:true, autoplay:true});
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.className = 'fond-video'; v.dataset.nom = chemin;
  v.addEventListener('playing', () => v.classList.add('pret'));
  v.addEventListener('error', () => v.remove());
  v.src = `video/${chemin}.mp4`;
  f.appendChild(v);
  const p = v.play(); if (p) p.catch(() => {});
}

/* --- Cinématique --- */
let enCours = null;
function avant(scene, suite){
  const S = window.Jeu && window.Jeu.S;
  const nom = CINES[scene];
  if (!nom || !S || (S.cines && S.cines[scene])) return false;
  try { if (localStorage.getItem('serment_cines') === 'non') return false; } catch(e){}
  S.cines = S.cines || {}; S.cines[scene] = 1;
  if (scene === 'generique'){ try { localStorage.setItem('serment_fin_vue', '1'); } catch(e){} }
  jouer(nom, suite);
  return true;
}
function jouer(nom, suite){
  fin(true);
  let o = $('#cine');
  if (!o){ o = document.createElement('div'); o.id = 'cine'; document.body.appendChild(o); }
  o.hidden = true;
  o.innerHTML = `<video playsinline preload="auto"></video><button class="passer" onclick="Cine.passer()">Passer ▸</button>`;
  const v = o.querySelector('video');
  let fini = false;
  enCours = () => { if (fini) return; fini = true; enCours = null; v.pause(); o.hidden = true; o.innerHTML = ''; if (window.Sons && Sons.attenuer) Sons.attenuer(false); suite && suite(); };
  v.addEventListener('playing', () => { o.hidden = false; if (window.Sons && Sons.attenuer) Sons.attenuer(true); if (window.Manette) Manette.focus(); });
  v.addEventListener('ended', () => enCours && enCours());
  v.addEventListener('error', () => enCours && enCours());
  v.src = `video/cine/${nom}.mp4`;
  const p = v.play();
  if (p) p.catch(() => { v.muted = true; v.play().catch(() => enCours && enCours()); });
  // si rien ne démarre (fichier absent hors ligne), on n'attend pas
  const moi = enCours;
  setTimeout(() => { if (enCours === moi && v.readyState < 2 && o.hidden) moi(); }, 4000);
}
function fin(){ if (enCours) enCours(); }

const css = document.createElement('style');
css.textContent = `
#fond .fond-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s ease;pointer-events:none}
#fond .fond-video.pret{opacity:1}
#cine{position:fixed;inset:0;background:#000;z-index:90;display:flex;align-items:center;justify-content:center}
#cine[hidden]{display:none}
#cine video{width:100%;height:100%;object-fit:contain}
#cine .passer{position:absolute;right:24px;bottom:24px;background:rgba(0,0,0,.55);color:#f3e6c8;border:1px solid #f3e6c8;padding:8px 16px;border-radius:6px;font-size:1em;cursor:pointer}`;
document.head.appendChild(css);

window.Cine = {avant, jouer, passer: fin, fond, FONDS, CINES};
})();
