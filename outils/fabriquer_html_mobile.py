#!/usr/bin/env python3
# Construit un seul fichier HTML jouable hors ligne (téléphone / tablette).
import os, re, base64, json, sys
SRC = '/home/claude/serment/'
MOB = '/tmp/mob/'          # médias allégés
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/out/Serment_des_Cendres_mobile.html'
FNT = '/tmp/fnt/'

def mime(b, nom):
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP': return 'image/webp'
    if b[:3] == b'\xff\xd8\xff': return 'image/jpeg'
    if b[:8] == b'\x89PNG\r\n\x1a\n': return 'image/png'
    if nom.endswith('.mp4'): return 'video/mp4'
    if nom.endswith('.mp3'): return 'audio/mpeg'
    return 'application/octet-stream'

pack = {}
for racine in ['img', 'musique', 'voix', 'sons', 'video']:
    for d, _, fs in os.walk(MOB + racine):
        for f in fs:
            p = os.path.join(d, f); cle = p[len(MOB):]
            if cle.endswith('.txt'): continue
            b = open(p, 'rb').read()
            pack[cle] = [mime(b, cle), base64.b64encode(b).decode()]

# polices embarquées (Google Fonts n'est pas joignable hors ligne)
def ff(fam, w, st, fic):
    b = base64.b64encode(open(fic, 'rb').read()).decode()
    return f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2')}}"
cz = FNT + 'fontsource-cinzel/files/'; cg = FNT + 'fontsource-cormorant-garamond/files/'
polices = ''.join([ff('Cinzel', w, 'normal', f'{cz}cinzel-latin-{w}-normal.woff2') for w in (500, 700)] +
                  [ff('Cormorant Garamond', w, st, f'{cg}cormorant-garamond-latin-{w}-{st}.woff2') for w in (500, 600, 700) for st in ('normal', 'italic')])

CHARGEUR = r"""
(function(){
  var P = window.__PACK || {}, U = {};
  var RX = /(?:\.\/)?((?:img|sons|musique|voix|video|narr)\/[^"'()\s<>]+?\.(?:jpg|jpeg|png|webp|mp3|mp4|webm|ogg))/g;
  function R(s){
    if (typeof s !== 'string') return s;
    var k = s.replace(/^\.\//, '').split('?')[0];
    try { k = decodeURIComponent(k); } catch(e){}
    if (U[k]) return U[k];
    var e = P[k]; if (!e) return s;
    var bin = atob(e[1]), n = bin.length, a = new Uint8Array(n);
    for (var i = 0; i < n; i++) a[i] = bin.charCodeAt(i);
    U[k] = URL.createObjectURL(new Blob([a], {type: e[0]})); P[k] = null;
    return U[k];
  }
  function RT(t){ return typeof t === 'string' && t.indexOf('/') >= 0 ? t.replace(RX, function(m, p){ var r = R(p); return r === p ? m : r; }) : t; }
  window.__R = R; window.__RT = RT;
  function crochet(proto, prop, f){
    var d = Object.getOwnPropertyDescriptor(proto, prop); if (!d || !d.set) return;
    Object.defineProperty(proto, prop, {configurable:true, enumerable:d.enumerable, get:d.get, set:function(v){ d.set.call(this, f(v)); }});
  }
  crochet(HTMLImageElement.prototype, 'src', R);
  crochet(HTMLMediaElement.prototype, 'src', R);
  crochet(HTMLSourceElement.prototype, 'src', R);
  crochet(Element.prototype, 'innerHTML', RT);
  crochet(Element.prototype, 'outerHTML', RT);
  (function(){ var d = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    Object.defineProperty(Node.prototype, 'textContent', {configurable:true, get:d.get, set:function(v){ d.set.call(this, this.nodeName === 'STYLE' ? RT(v) : v); }}); })();
  crochet(CSSStyleDeclaration.prototype, 'cssText', RT);
  var CSP = (window.CSS2Properties || CSSStyleDeclaration).prototype;
  ['background', 'backgroundImage', 'maskImage', 'webkitMaskImage', 'listStyleImage', 'borderImage', 'content'].forEach(function(p){ crochet(CSSStyleDeclaration.prototype, p, RT); if (CSP !== CSSStyleDeclaration.prototype) crochet(CSP, p, RT); });
  var sp = CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty = function(n, v, pr){ return sp.call(this, n, RT(v), pr); };
  var sa = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function(n, v){ return sa.call(this, n, (n === 'src' || n === 'style' || n === 'poster' || n === 'href') ? RT(String(v)) : v); };
  var iah = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function(p, t){ return iah.call(this, p, RT(t)); };
  var A = window.Audio;
  window.Audio = function(src){ var a = new A(); if (src !== undefined) a.src = src; return a; };
  window.Audio.prototype = A.prototype;
  // filet de sécurité : tout ce qui aurait échappé aux crochets
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      if (m.type === 'attributes'){ var el = m.target, v = el.getAttribute(m.attributeName); if (v && RX.test(v)){ RX.lastIndex = 0; sa.call(el, m.attributeName, RT(v)); } RX.lastIndex = 0; }
    });
  }).observe(document.documentElement, {attributes:true, subtree:true, attributeFilter:['src', 'style', 'poster']});
  var fe = window.fetch;
  window.fetch = function(u, o){ if (typeof u === 'string' && /^\/__/.test(u)) return Promise.reject(new Error('hors ligne')); return fe.apply(this, arguments); };
})();
"""

html = open(SRC + 'index.html', encoding='utf-8').read()
html = re.sub(r'<link rel="preconnect"[^>]*>\s*', '', html)
html = re.sub(r'<link href="https://fonts.googleapis.com[^>]*>', '<style>' + polices + '</style>', html)
html = html.replace('<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="theme-color" content="#2b211a">')
# chemins écrits en dur dans la page
def statique(t):
    return re.sub(r'(?:\.\/)?((?:img|sons|musique|voix|video)/[^"\'()\s<>]+?\.(?:jpg|jpeg|png|webp|mp3|mp4))',
                  lambda m: ('data:%s;base64,%s' % tuple(pack[m.group(1)])) if m.group(1) in pack and len(pack[m.group(1)][1]) < 200000 else m.group(0), t)
avant, apres = html.split('<script src="js/moteur.js"></script>', 1)
avant = statique(avant)

def js(nom):
    if nom == 'narration.js':   # narration enregistrée non incluse : le téléphone lit avec ses propres voix
        return 'window.DONNEES = window.DONNEES || {}; window.DONNEES.NARRATION = {};'
    t = open(SRC + 'js/' + nom, encoding='utf-8').read()
    return t.replace('</script', '<\\/script')

noms = re.findall(r'<script src="js/([^"]+)"[^>]*></script>', '<script src="js/moteur.js"></script>' + apres)
scripts = ''.join(f'<script>/* {n} */\n{js(n)}\n</script>\n' for n in noms)
reste = re.sub(r'<script src="js/[^"]+"[^>]*></script>\s*', '', apres)

attente = ('<div id="chargement-pack" style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;'
           'background:#1d1712;color:#e9dcc0;font:20px Georgia,serif;z-index:99999;text-align:center;padding:20px">'
           'Le Serment des Cendres<br><small style="opacity:.7">ouverture du grimoire…</small></div>')
# le paquet : un seul objet JS, décodé à la demande
morceaux = ['window.__PACK={']
first = True
for k, (m, b) in pack.items():
    morceaux.append(('' if first else ',') + json.dumps(k) + ':["' + m + '","' + b + '"]'); first = False
morceaux.append('};')
paquet = '<script>' + ''.join(morceaux) + '</script>\n'
WEB = os.environ.get('WEB')
if WEB:
    os.makedirs(WEB, exist_ok=True); lots = []; cur = []; taille = 0
    for k, (m, b) in pack.items():
        e = json.dumps(k) + ':["' + m + '","' + b + '"]'
        if taille + len(e) > 28_000_000 and cur: lots.append(cur); cur = []; taille = 0
        cur.append(e); taille += len(e)
    if cur: lots.append(cur)
    paquet = ''
    for i, l in enumerate(lots, 1):
        open(f'{WEB}/paquet{i}.js', 'w').write('window.__PACK=Object.assign(window.__PACK||{},{' + ','.join(l) + '});')
        paquet += f'<script src="paquet{i}.js"></script>\n'
    OUT = WEB + '/index.html'
fin_attente = "<script>(function(){var e=document.getElementById('chargement-pack');if(e)e.remove();})();</script>\n"

body_i = avant.index('<body')
body_f = avant.index('>', body_i) + 1
out = avant[:body_f] + attente + avant[body_f:] + paquet + '<script>' + CHARGEUR + '</script>\n' + scripts + fin_attente + reste
out = out.replace('Version 4.3</p>', 'Version 4.5 · fichier unique</p>')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(out)
print(OUT, round(os.path.getsize(OUT) / 1e6, 1), 'Mo', len(pack), 'fichiers')
