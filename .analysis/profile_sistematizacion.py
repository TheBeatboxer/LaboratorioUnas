import json
import re
from collections import Counter
from pathlib import Path

import openpyxl

ROOT = Path("/Users/efertello/Documents/Default Project")
SRC = ROOT / "documentosCliente" / "SISTEMATIZACION 2022.xlsx"
OUT = ROOT / ".analysis" / "notes" / "sistematizacion-2022-perfil.txt"
OUT.parent.mkdir(parents=True, exist_ok=True)

wb = openpyxl.load_workbook(SRC, data_only=True)
lines = []
lines.append(f"ARCHIVO: {SRC.name}")
lines.append(f"HOJAS: {wb.sheetnames}")

for ws in wb.worksheets:
    lines.append(f"\n\n########## HOJA: {ws.title} | dims={ws.dimensions} | max_row={ws.max_row} | max_col={ws.max_column}")
    rows = []
    for row in ws.iter_rows(values_only=True):
        if any(v is not None and str(v).strip() != "" for v in row):
            rows.append(["" if v is None else str(v).strip() for v in row])

    lines.append(f"FILAS CON DATOS: {len(rows)}")
    if not rows:
        continue

    # Encabezados: primera fila con >=2 celdas no vacías
    header_idx = 0
    for i, r in enumerate(rows[:15]):
        if sum(1 for c in r if c) >= 2:
            header_idx = i
            break
    header = rows[header_idx]
    lines.append(f"POSIBLE ENCABEZADO (fila {header_idx + 1}): {header}")
    lines.append("\nPRIMERAS 6 FILAS:")
    for r in rows[header_idx : header_idx + 6]:
        lines.append("  " + " | ".join(r))

    lines.append("\nÚLTIMAS 3 FILAS:")
    for r in rows[-3:]:
        lines.append("  " + " | ".join(r))

    # Perfil por columna
    ncols = max(len(r) for r in rows)
    lines.append(f"\nPERFIL DE COLUMNAS ({ncols} columnas):")
    for c in range(ncols):
        values = [r[c] for r in rows[header_idx + 1 :] if c < len(r) and r[c] != ""]
        if not values:
            continue
        uniq = Counter(values)
        label = header[c] if c < len(header) and header[c] else f"col_{c + 1}"
        lines.append(
            f"  [{c + 1}] {label!r}: {len(values)} valores, {len(uniq)} únicos. "
            f"Top: {uniq.most_common(8)}"
        )

    # Detección de años/meses en cualquier celda
    years = Counter()
    for r in rows:
        for v in r:
            for m in re.findall(r"\b(20\d{2})\b", v):
                years[m] += 1
    if years:
        lines.append(f"\nAÑOS DETECTADOS: {years.most_common()}")

wb.close()
OUT.write_text("\n".join(lines), encoding="utf-8")
print(f"Perfil escrito en {OUT}")
print(f"Líneas: {len(lines)}")
