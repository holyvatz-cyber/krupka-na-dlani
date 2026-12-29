# Krupka na dlani

Průvodce Krupkou pro obyvatele i návštěvníky: fotografie, místa a plán města, který jde posouvat a přibližovat.

Autor: Václav Holý

## Spuštění

Je to statický web bez sestavování. Stránka načítá `map.json`, proto ji otevřete přes webový server, ne dvojklikem na soubor:

```
python3 -m http.server
```

Pak otevřete `http://localhost:8000`.

## Obsah

- `index.html`: celá stránka
- `simulace.html`: 3D jízda lanovkou
- `paragliding.html`: hra Paragliding nad Krupkou
- `downhill.html`: hra Downhill z Komáří vížky (`sim/trat.js` tvar a povrch trati, `sim/okoli.js` kameny, kořeny, lávky, start a cíl, `sim/kolo.js` jízdní model, triky, soupeř, záznam a kamera, `sim/jezdec.js` a `sim/kostra.js` kolo s jezdcem, `sim/divaci.js` diváci, `sim/prach.js` prach, hroudy a stopy, `sim/dh/` textury a modely; naskenované povrchy a kameny jsou z Poly Haven, CC0)
- `vyprava.html`: hra Výprava do dolu (`sim/vyprava.js` kapitoly, `sim/podzemi3d.js` podzemí, chůze a obraz, `sim/zvuk3d.js` zvuky, `sim/vyprava/` předpočítané části dolu a modely; textury bere ze `sim/havir/`)
- `kutani.html`: hra Kopání po svém, vlastní důl, který se láme pod krumpáčem (`sim/kutani.js` skála a chodby, podzemí a modely sdílí s Výpravou do dolu; postup hráče zůstává uložený v jeho prohlížeči)
- `vozik.html`: hra Divoká jízda vozíkem (`sim/vozik.js` trať z ohýbaných kusů štoly a velkých komor, `sim/jizda.js` vozík, překážky, pravidla a plány tratí; podzemí, modely a předpočítané části sdílí s Výpravou do dolu)
- `havir.html`: hra Šichta havíře z pohledu horníka (`img/havir.jpg` titulní obrázek, `sim/havir3d.js` podzemí a obraz, `sim/havir/` textury a `podzemi.bin` s předpočítaným modelem a světlem)
- `map.json`: mapová data
- `dul/`: samostatná celoobrazovková aplikace Cínový důl (`dul/texty.js` texty, obraz bere ze `sim/dul.js`)
- `img/k-*.jpg`: obrázky menších karet „Zažijte Krupku ve 3D“ na úvodní stránce
- `film/`: tříminutový film o historii Krupky (`krupka.mp4`) a jeho úvodní obrázek, je u časové osy a na stránce `historie/`; popis pro vyhledávače je v `nastroje/stranky.mjs` (`FILM`). Přehrává se vždy ze sítě, `sw.js` ho neukládá.
- `sim/dul.js`: pohyblivý 3D řez dolem v části Hornictví (bez WebGL 2 se ukáže původní kreslené schéma), `img/dul.jpg` je obrázek před načtením
- `sim/`: 3D krajina (`krajina.js`), les, tráva a materiály (`les.js`, `sim/les/`), obloha a mraky (`sim/nebe/`), bazilika, lanovka, let a jejich data: terén, stromy, domy a letecké snímky. Soubory s koncovkou `-m` jsou menší verze pro telefony.
- `vendor/`: knihovna three.js
- `sw.js`, `manifest.webmanifest`: instalace na plochu a režim bez signálu (po každé změně webu zvyšte číslo verze v `sw.js`)
- `img/`: fotografie, v `img/t/` jejich náhledy

## Zdroje

- Mapová data: © přispěvatelé [OpenStreetMap](https://www.openstreetmap.org/copyright)
- Letecké snímky a výškové modely ve 3D: © [ČÚZK](https://geoportal.cuzk.gov.cz/)
- Okolní terén ve 3D: Mapzen Terrain Tiles (SRTM)
- Skeny kamene, dřeva a nářadí ve hrách Výprava do dolu, Divoká jízda vozíkem, Kopání po svém a Šichta havíře, skeny půdy, dřeva, kovu a látek a snímky oblohy ve 3D krajině: [Poly Haven](https://polyhaven.com/), CC0
- 3D zobrazení: [three.js](https://threejs.org/), licence MIT
- Fotografie: [Wikimedia Commons](https://commons.wikimedia.org/), autoři a licence jsou uvedeni na stránce

## Počítadlo návštěv

`pocitadlo.js` počítá příchody na web (úvodní stránka i hry), ne přecházení mezi stránkami. Čísla drží bezplatná služba Abacus, bez registrace a bez cookies. Číslo ukazuje patička úvodní stránky.

## Zveřejnění změny

Před každým zveřejněním spusťte `python3 nastroje/verze.py`. Zvýší číslo verze v `sw.js` i za skripty (`?v=…`), aby prohlížeč nesmíchal novou stránku se staršími uloženými soubory. Kdyby se to přesto stalo, `sim/oprava.js` uložené soubory jednou smaže a stránku načte znovu.

## Stránky pro vyhledávače
`node nastroje/stranky.mjs` vytvoří z dat v `index.html` složky `mista/`, `historie/`, `hornictvi/`, `prochazky/` a `hry/`, soubory `sitemap.xml`, `robots.txt` a `404.html`. Ručně je neupravujte. Spouští se samo z `nastroje/verze.py`. Mapky v `img/m/` jsou snímky mapy z úvodní stránky.

Po zveřejnění spusťte `python3 nastroje/oznamit.py`, oznámí změny Seznamu a Bingu. Soubor `*.txt` s dlouhým názvem v kořeni je klíč pro tuto službu, nemažte ho.
