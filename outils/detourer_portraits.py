# -*- coding: utf-8 -*-
"""
LE SERMENT DES CENDRES — détoure les nouveaux portraits.
Pour chaque img/portraits/<nom>.jpg (ou .png) et img/ennemis/<nom>.jpg qui n'a pas encore
sa version détourée, crée img/detoure/portraits/<nom>.webp (fond transparent).
Le jeu l'affiche à côté du texte et en combat. Sans elle, il montre l'aquarelle encadrée.

Il faut Python et le paquet rembg (le .bat l'installe au premier lancement) :
    py -m pip install --user "rembg[cpu]" pillow
"""
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__))
JEU = os.path.abspath(os.path.join(ICI, '..'))
try:
    from PIL import Image
    from rembg import remove, new_session
except ImportError:
    print('Il manque rembg ou Pillow. Installez-les avec :  py -m pip install --user "rembg[cpu]" pillow'); sys.exit(1)
session = new_session('u2net')
n = 0
for dossier in ('portraits', 'ennemis'):
    src = os.path.join(JEU, 'img', dossier); dst = os.path.join(JEU, 'img', 'detoure', dossier)
    os.makedirs(dst, exist_ok=True)
    if not os.path.isdir(src): continue
    for f in sorted(os.listdir(src)):
        nom, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.jpeg', '.png'): continue
        cible = os.path.join(dst, nom + '.webp')
        if os.path.exists(cible): continue
        im = Image.open(os.path.join(src, f)).convert('RGB')
        im.thumbnail((675, 900))
        out = remove(im, session=session)
        bbox = out.split()[-1].point(lambda v: 255 if v > 30 else 0).getbbox()
        if bbox: out = out.crop(bbox)
        out.save(cible, 'WEBP', quality=88)
        n += 1; print('  détouré :', dossier + '/' + nom)
print(f'Terminé : {n} portrait(s) détouré(s).')
