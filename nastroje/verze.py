#!/usr/bin/env python3
"""Zvýší číslo verze webu. Spusťte před každým zveřejněním: python3 nastroje/verze.py

Číslo se zapíše do sw.js a za každý vlastní skript a styl (?v=8). Prohlížeč tak
nikdy nesmíchá novou stránku se staršími uloženými soubory.
"""
import pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
sw = R / 'sw.js'
t = sw.read_text()
n = int(re.search(r"krupka-(\d+)'", t).group(1)) + 1
v = f'?v={n}'
t = re.sub(r"krupka-\d+'", f"krupka-{n}'", t)
sw.write_text(re.sub(r"'((?:dul/texty|web/[a-z]+)\.js)(\?v=\d+)?'", rf"'\1{v}'", t))
JS = re.compile(r"""((?:from\s*|import\(|<script src=)(['"]))((?!(?:\.{0,2}/)*vendor/)[\w./-]+\.js)(?:\?v=\d+)?(?=\2)""")
CSS = re.compile(r'(href=")((?:\.\./)?sim/[\w-]+\.css)(?:\?v=\d+)?(?=")')
k = 0
for f in [*R.glob('*.html'), *R.glob('dul/*.html'), *R.glob('dul/*.js'), *R.glob('sim/*.js')]:
    s = f.read_text()
    o, a = JS.subn(lambda m: m[1] + m[3] + v, s)
    o, b = CSS.subn(lambda m: m[1] + m[2] + v, o)
    k += a + b
    if o != s:
        f.write_text(o)
print(f'verze {n}, odkazů {k}')

# stránky o místech, historii a hornictví, mapa webu pro vyhledávače
import shutil, subprocess
if shutil.which('node'):
    subprocess.run(['node', str(R / 'nastroje/stranky.mjs'), '--dnes'], check=True)
else:
    print('Chybí node, spusťte potom ručně: node nastroje/stranky.mjs --dnes')
