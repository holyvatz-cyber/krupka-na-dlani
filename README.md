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
- `simulace.html`: 3D jízda lanovkou a let paraglidem
- `map.json`: mapová data
- `sim/`: výšková data pro 3D terén
- `vendor/`: knihovna three.js
- `sw.js`, `manifest.webmanifest`: instalace na plochu a režim bez signálu (po každé změně webu zvyšte číslo verze v `sw.js`)
- `img/`: fotografie, v `img/t/` jejich náhledy

## Zdroje

- Mapová data: © přispěvatelé [OpenStreetMap](https://www.openstreetmap.org/copyright)
- Výšková data: Mapzen Terrain Tiles (SRTM)
- 3D zobrazení: [three.js](https://threejs.org/), licence MIT
- Fotografie: [Wikimedia Commons](https://commons.wikimedia.org/), autoři a licence jsou uvedeni na stránce
