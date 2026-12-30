#!/usr/bin/env python3
"""Stáhne hospodaření města Krupka z Monitoru státní pokladny (Ministerstvo financí) a uloží rozpocet/data.json.
Spouštět po uzavření měsíce: python3 nastroje/rozpocet.py. Částky jsou v Kč, [schválený, po změnách, skutečnost]."""
import json,os,sys,urllib.request,datetime
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A='https://monitor.statnipokladna.gov.cz/api/';IC='00266418'
def g(p):
    with urllib.request.urlopen(urllib.request.Request(A+p,headers={'User-Agent':'krupkanadlani.cz'}),timeout=60) as r:return json.load(r)
def b(n):q=n['budget'];return [round(q['approved']),round(q['afterChanges']),round(q['reality'])]
def listy(n):
    ch=n.get('children') or []
    if not ch:yield n
    for c in ch:yield from listy(c)
ob=[o for o in g('obdobi') if o['active'] and o['finM']];posl=max(o['loadID'] for o in ob);roky={o['year'] for o in ob}
D={'ic':IC,'stazeno':datetime.date.today().isoformat(),'obyvatel':g('ucetni-jednotka/'+IC)['population'],'r':{},'np':{},'nv':{}}
for y in sorted(roky):
    if y<2010:continue
    l=min(posl,(y%100)*100+12);d=g(f'rozpocet/souhrnny?obdobi={l}&ic={IC}');o={c['name']:c for c in d['children']};P,V={},{}
    for t in o['Revenues'].get('children') or []:
        for s in t.get('children') or []:
            for i in s.get('children') or []:
                P[i['code']]=b(i);D['np'][i['code']]=i['name'].strip()
    for t in o['Expenditures'].get('children') or []:
        for n in listy(t):
            c=n['code'];D['nv'][c]=(n.get('note') or n['name']).strip();v=V.setdefault(c,[0]*6);k=0 if t['code']=='5' else 3
            for j,x in enumerate(b(n)):v[k+j]+=x
    pr,vy=b(o['Revenues']),b(o['Expenditures'])
    for j in range(3):
        if abs(sum(x[j] for x in P.values())-pr[j])>200 or abs(sum(x[j]+x[j+3] for x in V.values())-vy[j])>200:sys.exit(f'součet nesedí {y} {j}')
    D['r'][y]={'m':l%100,'p':pr,'v':vy,'P':P,'V':V}
D['dluh']={x['year']:[round(x['deptOrg']),round(x['balanceOrg'])] for x in g(f'ucetni-jednotka/vyvoj-dluh-stav-bu?ic={IC}&withPrague=false') if x['year']>=2010}
D['dluhK']=max(o['loadID'] for o in g('obdobi') if o['balanceSheetProfitLoss'])
json.dump(D,open(R+'/rozpocet/data.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print('roky',min(D['r']),max(D['r']),'poslední měsíc',posl,'dluh k',D['dluhK'],os.path.getsize(R+'/rozpocet/data.json')//1024,'kB')
