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
- `map.json`: mapová data
- `img/`: fotografie, v `img/t/` jejich náhledy

## Zdroje

- Mapová data: © přispěvatelé [OpenStreetMap](https://www.openstreetmap.org/copyright)
- Fotografie: [Wikimedia Commons](https://commons.wikimedia.org/), autoři a licence jsou uvedeni na stránce
