# -*- coding: utf-8 -*-
"""
LE SERMENT DES CENDRES — installe une planche de personnage façon RPG Maker.

La planche : 3 colonnes (pas gauche, immobile, pas droit) × 4 lignes (de face / vers le bas,
vers la gauche, vers la droite, de dos / vers le haut), sur fond uni (blanc ou vert) ou transparent.

    py outils/importer_sprites.py planche.png heros_lame
    py outils/importer_sprites.py planche.png heros_lame --ordre bas,gauche,droite,haut
    py outils/importer_sprites.py planche.png heros_lame --miroir     (fabrique « droite » à partir de « gauche »)

Noms possibles : heros_lame, heros_eclaireur, heros_lettre, heros_parleur, rat_cendre, gisant,
mort_catacombes, chasseur_pale, gardien_rois, garde_braise, efface, morvann_braise, korrath_revenant, echo_pale.
Résultat : img/plateau/sprites/<nom>.webp + js/sprites.js mis à jour.
"""
import argparse, os, re, sys
from PIL import Image, ImageFilter

ICI = os.path.dirname(os.path.abspath(__file__))
JEU = os.path.abspath(os.path.join(ICI, '..'))
TAILLE = 192  # pixels par image dans la planche finale

def nettoyer(c):
    """Enlève les morceaux d'un voisin (pieds de la ligne du dessus...) : garde la grande silhouette."""
    try:
        import numpy as np
        from scipy import ndimage
    except Exception:
        return c
    a = np.array(c.split()[3]) > 40
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=3))
    if n < 2: return c
    tailles = ndimage.sum(a, lab, range(1, n + 1)); grand = tailles.max()
    garder = np.isin(lab, [i + 1 for i, t in enumerate(tailles) if t >= grand * .12])
    al = np.array(c.split()[3]); al[~garder] = 0
    c = c.copy(); c.putalpha(Image.fromarray(al)); return c

def cadrer(src):
    """Recadre la planche sur son contenu (grille plus petite que l'image)."""
    g = src.convert('L').point(lambda v: 255 if v < 235 else 0)
    if src.getextrema()[3][0] < 250: g = src.split()[3].point(lambda v: 255 if v > 30 else 0)
    bb = g.getbbox()
    if not bb: return src
    m = 8
    return src.crop((max(0, bb[0]-m), max(0, bb[1]-m), min(src.width, bb[2]+m), min(src.height, bb[3]+m)))

def detourer(im):
    """Retire le fond : rembg s'il est installé, sinon la couleur des coins."""
    im = im.convert('RGBA')
    if im.getextrema()[3][0] < 250:          # déjà transparent
        return im
    try:
        from rembg import remove, new_session
        global SESSION
        if 'SESSION' not in globals(): SESSION = new_session('u2net')   # modèle léger (170 Mo)
        return remove(im, session=SESSION)
    except Exception:
        pass
    px = im.load(); w, h = im.size
    coins = [px[0, 0], px[w-1, 0], px[0, h-1], px[w-1, h-1]]
    fond = tuple(sorted(c[i] for c in coins)[1] for i in range(3))
    seuil = 42
    out = Image.new('RGBA', im.size)
    po = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            d = abs(r - fond[0]) + abs(g - fond[1]) + abs(b - fond[2])
            po[x, y] = (r, g, b, 0 if d < seuil else (a if d > seuil * 2 else int(a * (d - seuil) / seuil)))
    a = out.split()[3].filter(ImageFilter.MinFilter(3))
    out.putalpha(a)
    return out

def principal():
    p = argparse.ArgumentParser()
    p.add_argument('planche'); p.add_argument('nom')
    p.add_argument('--ordre', default='bas,gauche,droite,haut', help="ordre des lignes dans l'image d'origine")
    p.add_argument('--miroir', action='store_true', help='refaire la ligne « droite » en retournant « gauche »')
    p.add_argument('--un-cote', choices=['gauche', 'droite'], help='les deux lignes de profil regardent du même côté : garder la ligne 2 (qui regarde de ce côté) et la retourner pour l\'autre')
    p.add_argument('--colonnes', type=int, default=3); p.add_argument('--lignes', type=int, default=4)
    p.add_argument('--cadrer', action='store_true', help='recadrer la planche sur son contenu avant de la découper')
    a = p.parse_args()
    src = Image.open(a.planche).convert('RGBA')
    if a.cadrer: src = cadrer(src)
    W, H = src.size; cw, ch = W / a.colonnes, H / a.lignes
    ordre = [o.strip() for o in a.ordre.split(',')]
    if a.un_cote: ordre = ['bas', a.un_cote, 'ignorer', 'haut']
    cible = ['bas', 'gauche', 'droite', 'haut']
    cellules = {}
    for li in range(a.lignes):
        sens = ordre[li] if li < len(ordre) else None
        if sens not in cible: continue
        for co in range(3):
            c = src.crop((round(co * cw), round(li * ch), round((co + 1) * cw), round((li + 1) * ch)))
            c = nettoyer(detourer(c))
            bb = c.getbbox()
            cellules[(sens, co)] = c.crop(bb) if bb else c
    if a.miroir or ('droite', 1) not in cellules:
        for co in range(3):
            if ('gauche', 2 - co) in cellules: cellules[('droite', co)] = cellules[('gauche', 2 - co)].transpose(Image.FLIP_LEFT_RIGHT)
    if ('gauche', 1) not in cellules:
        for co in range(3):
            if ('droite', 2 - co) in cellules: cellules[('gauche', co)] = cellules[('droite', 2 - co)].transpose(Image.FLIP_LEFT_RIGHT)
    manque = [s for s in cible if (s, 1) not in cellules]
    if manque: sys.exit('Lignes manquantes : ' + ', '.join(manque))
    # une seule échelle pour toutes les images, pieds alignés en bas
    mw = max(i.width for i in cellules.values()); mh = max(i.height for i in cellules.values())
    k = (TAILLE * .96) / max(mw, mh)
    planche = Image.new('RGBA', (TAILLE * 3, TAILLE * 4))
    for li, sens in enumerate(cible):
        for co in range(3):
            i = cellules[(sens, co)]
            i = i.resize((max(1, round(i.width * k)), max(1, round(i.height * k))), Image.LANCZOS)
            x = co * TAILLE + (TAILLE - i.width) // 2
            y = li * TAILLE + TAILLE - i.height - round(TAILLE * .02)
            planche.alpha_composite(i, (x, y))
    dossier = os.path.join(JEU, 'img', 'plateau', 'sprites'); os.makedirs(dossier, exist_ok=True)
    sortie = os.path.join(dossier, a.nom + '.webp')
    planche.save(sortie, 'WEBP', quality=88)
    # registre
    reg = os.path.join(JEU, 'js', 'sprites.js')
    noms = set(re.findall(r'"([a-z_0-9]+)":\s*1', open(reg, encoding='utf-8').read())) if os.path.exists(reg) else set()
    noms.add(a.nom)
    with open(reg, 'w', encoding='utf-8') as f:
        f.write('/* Planches de personnages façon RPG Maker installées (créé par outils/importer_sprites.py) */\n')
        f.write('window.SPRITES = Object.assign(window.SPRITES || {}, {' + ', '.join(f'"{n}": 1' for n in sorted(noms)) + '});\n')
    print('Installé :', sortie)

if __name__ == '__main__':
    principal()
