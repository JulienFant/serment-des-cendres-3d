# -*- coding: utf-8 -*-
"""
LE SERMENT DES CENDRES — enregistre la voix du narrateur, gratuitement.
Utilise les voix neuronales de Microsoft Edge (paquet edge-tts), sans compte ni crédits.

Utilisation (depuis le dossier du jeu) :
    py outils/narration/generer_narration.py
    py outils/narration/generer_narration.py --voix fr-FR-RemyMultilingualNeural --debit -5%

Il lit outils/narration/narration.json (+ narration_manquante.json si vous l'avez exporté du jeu,
menu > « Exporter les textes à enregistrer », à poser dans ce même dossier),
crée narr/<empreinte>.mp3 pour chaque paragraphe et met à jour js/narration.js.
On peut l'arrêter et le relancer : ce qui est déjà enregistré n'est pas refait.
"""
import argparse, asyncio, hashlib, json, os, re, sys

ICI = os.path.dirname(os.path.abspath(__file__))
JEU = os.path.abspath(os.path.join(ICI, '..', '..'))
SORTIE = os.path.join(JEU, 'narr')
INDEX = os.path.join(JEU, 'js', 'narration.js')

VOIX = {
    'henri':   'fr-FR-HenriNeural',              # grave, posé (par défaut)
    'remy':    'fr-FR-RemyMultilingualNeural',   # chaleureux, très naturel
    'vivienne':'fr-FR-VivienneMultilingualNeural',
    'denise':  'fr-FR-DeniseNeural',
}

# Les répliques des personnages (« Nom — « … » ») sont lues avec une voix propre à chaque personnage
VOIX_F = ['fr-FR-DeniseNeural', 'fr-FR-EloiseNeural', 'fr-FR-VivienneMultilingualNeural', 'fr-BE-CharlineNeural', 'fr-CA-SylvieNeural', 'fr-CH-ArianeNeural']
VOIX_H = ['fr-FR-RemyMultilingualNeural', 'fr-FR-HenriNeural', 'fr-BE-GerardNeural', 'fr-CA-AntoineNeural', 'fr-CA-JeanNeural', 'fr-CA-ThierryNeural', 'fr-CH-FabriceNeural']
FEMMES = re.compile(r"^(la |une |mère|maîtresse|dame|sœur|princesse|haute-druidesse|druidesse|reine|lise|lysa|néris|ysolde|maëlle|margot|wenn|dagna|garance|aëlis|seren|ortie|vase|hesta|sylvaine|ilvaine|ilda|maude)", re.I)
REPLIQUE = re.compile(r"^(.+?)\s*(?:▶\s*)?—\s*«\s*(.*?)\s*»\s*$", re.S)
def voix_pnj(texte, narrateur):
    m = REPLIQUE.match(texte)
    if not m: return None
    qui, dit = m.group(1).strip(), m.group(2).strip()
    pool = [v for v in (VOIX_F if FEMMES.match(qui) else VOIX_H) if v != narrateur] or VOIX_H
    h = int(hashlib.md5(qui.lower().encode('utf-8')).hexdigest(), 16)
    hauteur = (h >> 8) % 13 - 6          # de -6 à +6 Hz : un timbre propre à chacun
    return dit, pool[h % len(pool)], f'{hauteur:+d}Hz'

def textes():
    t = {}
    for nom in ('narration.json', 'narration_manquante.json'):
        f = os.path.join(ICI, nom)
        if os.path.exists(f):
            with open(f, encoding='utf-8') as fh: t.update(json.load(fh))
    # un fichier exporté laissé dans Téléchargements, posé à côté du jeu
    f = os.path.join(JEU, 'narration_manquante.json')
    if os.path.exists(f):
        with open(f, encoding='utf-8') as fh: t.update(json.load(fh))
    return t

def ecrire_index():
    fichiers = sorted(n[:-4] for n in os.listdir(SORTIE) if n.endswith('.mp3') and os.path.getsize(os.path.join(SORTIE, n)) > 1000)
    with open(INDEX, 'w', encoding='utf-8') as fh:
        fh.write('/* Narration enregistrée : empreinte du texte → fichier (généré par outils/narration) */\n')
        fh.write('window.DONNEES = window.DONNEES || {};\nwindow.DONNEES.NARRATION = {\n')
        fh.write(',\n'.join(f'"{h}": "narr/{h}.mp3"' for h in fichiers))
        fh.write('\n};\n')
    return len(fichiers)

async def un(edge_tts, h, texte, voix, debit, sem, compte, pnj=True):
    chemin = os.path.join(SORTIE, h + '.mp3')
    if os.path.exists(chemin) and os.path.getsize(chemin) > 1000: return
    rep = voix_pnj(texte, voix) if pnj else None
    dit, v, hauteur = rep if rep else (texte, voix, '+0Hz')
    async with sem:
        for essai in range(4):
            try:
                await edge_tts.Communicate(dit, v, rate=debit, pitch=hauteur).save(chemin)
                compte[0] += 1
                print(f'  {compte[0]:4d}/{compte[1]}  {texte[:70]}')
                return
            except Exception as e:
                if os.path.exists(chemin): os.remove(chemin)
                await asyncio.sleep(2 + essai * 3)
        print('  ÉCHEC', h, texte[:60])

async def principal(a):
    try:
        import edge_tts
    except ImportError:
        print('Le paquet edge-tts manque. Installez-le avec :  py -m pip install --user edge-tts'); sys.exit(1)
    voix = VOIX.get(a.voix, a.voix)
    os.makedirs(SORTIE, exist_ok=True)
    t = textes()
    a_faire = {h: x for h, x in t.items() if not (os.path.exists(os.path.join(SORTIE, h + '.mp3')) and os.path.getsize(os.path.join(SORTIE, h + '.mp3')) > 1000)}
    print(f'Voix : {voix} · {len(t)} paragraphes, {len(a_faire)} à enregistrer ({sum(len(x) for x in a_faire.values())} caractères)')
    sem = asyncio.Semaphore(4); compte = [0, len(a_faire)]
    await asyncio.gather(*(un(edge_tts, h, x, voix, a.debit, sem, compte, not a.pnj_narrateur) for h, x in a_faire.items()))
    n = ecrire_index()
    print(f'Terminé : {n} paragraphes enregistrés. Relancez le jeu (F5).')

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--voix', default='henri', help='henri, remy, vivienne, denise, ou un nom de voix Edge complet')
    p.add_argument('--debit', default='-4%', help='vitesse de lecture, ex. -10%% (plus lent), +5%%')
    p.add_argument('--essai', action='store_true', help='enregistre seulement 3 paragraphes pour écouter la voix')
    p.add_argument('--pnj-narrateur', action='store_true', help='le narrateur lit aussi les répliques des personnages (sinon, une voix par personnage)')
    a = p.parse_args()
    if a.essai:
        import itertools
        _textes = textes
        textes = lambda: dict(itertools.islice(_textes().items(), 3))
    asyncio.run(principal(a))
