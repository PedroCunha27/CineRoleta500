import csv, json

with open("data/1001-filmes-2026.csv", encoding="utf-8-sig", newline="") as f:
    rows = [
        {
            "numero": int(r["numero"]),
            "titulo": r["titulo"].strip(),
            "ano": int(r["ano"]),
        }
        for r in csv.DictReader(f)
    ]

with open("data/1001-2026.json", "w", encoding="utf-8") as f:
    json.dump(rows, f, ensure_ascii=False, indent=2)

print(f"{len(rows)} filmes salvos em data/1001-2026.json")
