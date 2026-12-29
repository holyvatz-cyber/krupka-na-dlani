#!/usr/bin/env python3
"""Po zveřejnění oznámí změněné adresy vyhledávačům Seznam a Bing (IndexNow):  python3 nastroje/oznamit.py
Google tuhle službu nepoužívá, tomu slouží sitemap.xml v Google Search Console."""
import json, re, urllib.request
from pathlib import Path
R = Path(__file__).resolve().parent.parent
klic = next(p.stem for p in R.glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}', p.stem))
adresy = re.findall(r'<url><loc>([^<]+)</loc>', (R / 'sitemap.xml').read_text())
data = json.dumps({'host': 'krupkanadlani.cz', 'key': klic, 'keyLocation': f'https://krupkanadlani.cz/{klic}.txt', 'urlList': adresy}).encode()
for sluzba in ('https://api.indexnow.org/indexnow', 'https://search.seznam.cz/indexnow'):
    try:
        with urllib.request.urlopen(urllib.request.Request(sluzba, data, {'Content-Type': 'application/json; charset=utf-8'}), timeout=30) as r:
            print(sluzba, r.status, len(adresy), 'adres')
    except Exception as e:
        print(sluzba, 'nepovedlo se:', e)
