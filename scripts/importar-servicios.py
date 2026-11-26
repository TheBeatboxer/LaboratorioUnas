#!/usr/bin/env python3
"""
Genera src/lib/servicios-seed.ts a partir de documentosCliente/PRECIOS DE SUELOS2026.xlsx
Extrae los 172 servicios en las 5 matrices con códigos, tramos, unidades y métodos.
"""

import zipfile
import xml.etree.ElementTree as ET
import json
import os

wb_path = os.path.join(os.getcwd(), "documentosCliente", "PRECIOS DE SUELOS2026.xlsx")
ns = {
    "s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
}

def determine_grupo(matriz, num, nombre, obs):
    nom_upper = nombre.upper()
    if "MUESTREO" in nom_upper:
        return "Muestreo"
    if "INTERPRETACION" in nom_upper:
        return "Interpretación"
    if "EAA" in nom_upper:
        return "Lectura EAA"
    if "ALQUILER" in nom_upper:
        return "Alquiler"
    
    if matriz == "SUELO":
        if num in [1, 2, 3]:
            return "Paquetes"
        if num == 4:
            return "Paquetes"
        if num in [5, 6, 7, 34, 51]:
            return "Básicos"
        if num in [8, 9, 13, 14, 15, 16]:
            return "Disponibles"
        if num in [10, 11, 12]:
            return "Disponibles especiales"
        if num in [17, 18]:
            return "CIC / CICE"
        if num in [19, 20, 21, 22, 23, 24]:
            return "Cationes cambiables"
        if num in [25, 26, 27]:
            return "Cálculos"
        if num in [28, 29, 30, 31, 32, 33]:
            return "Físicos"
        if num in [35, 36, 37, 42, 43, 44]:
            return "Totales"
        if num in [38, 39, 40, 41]:
            return "Totales peligrosos"
        if num in [45, 46, 47]:
            return "Materia orgánica y nutrientes"
        return "Otros"

    elif matriz == "FOLIAR":
        if num == 1:
            return "Paquetes"
        if num in [2, 3, 4, 5, 6, 7, 27, 30]:
            return "Físicos y humedad"
        if num in [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]:
            return "Nutrientes y metales"
        if num in [22, 23, 24, 25, 26]:
            return "Especiales y tóxicos"
        return "Otros"

    elif matriz == "AGUA":
        if num in [1, 3, 23]:
            return "Básicos"
        if num in [2, 14, 15, 16, 17, 18, 19, 25]:
            return "Aniones y especiales"
        if num in [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 20, 21, 22]:
            return "Cationes y metales"
        if num in [24, 26, 27, 28]:
            return "Físicos"
        return "Otros"

    elif matriz == "ABONO":
        if num in [7, 35, 36]:
            return "Paquetes"
        if num in [1, 2, 3, 4, 5, 6]:
            return "Humedad y cenizas"
        if num in [18, 19]:
            return "Básicos"
        return "Nutrientes y elementos"

    elif matriz == "ENMIENDA":
        if num in [1, 2]:
            return "Humedad y materia seca"
        if num in [13, 14]:
            return "Básicos"
        return "Nutrientes y elementos"

    return "General"

def determine_unidad(nombre):
    nom = nombre.upper()
    if "X HORA" in nom or "POR HORA" in nom:
        return "hora"
    if "X  DIA" in nom or "X DIA" in nom or "POR DIA" in nom:
        return "día"
    return "muestra"

def determine_tramos(matriz, num):
    if matriz == "SUELO" and num == 1:
        return [
            {"desde": 1, "hasta": 50, "precio": 70},
            {"desde": 51, "hasta": 100, "precio": 60},
            {"desde": 101, "hasta": None, "precio": 50}
        ]
    return []

def main():
    with zipfile.ZipFile(wb_path) as z:
        shared_strings = []
        if "xl/sharedStrings.xml" in z.namelist():
            sst = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in sst.findall("s:si", ns):
                text = "".join(t.text for t in si.findall(".//s:t", ns) if t.text)
                shared_strings.append(text)

        wb_xml = ET.fromstring(z.read("xl/workbook.xml"))
        sheet_elems = wb_xml.findall(".//s:sheet", ns)
        
        rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        rel_map = {r.attrib["Id"]: r.attrib["Target"] for r in rels}

        sheet_prefix_map = {
            "SUELO": ("SUELO", "SUE"),
            "FOLIAR": ("FOLIAR", "FOL"),
            "AGUA": ("AGUA", "AGU"),
            "ABONOS": ("ABONO", "ABO"),
            "ENMIENDAS Y FERTILIZANTES": ("ENMIENDA", "ENM")
        }

        servicios = []

        for s in sheet_elems:
            name = s.attrib["name"]
            if name not in sheet_prefix_map:
                continue
            matriz, prefix = sheet_prefix_map[name]
            rid = s.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
            target = "xl/" + rel_map[rid]
            sheet_xml = ET.fromstring(z.read(target))
            rows = sheet_xml.findall(".//s:row", ns)

            for row in rows:
                cells = {}
                for cell in row.findall("s:c", ns):
                    coord = cell.attrib.get("r", "")
                    col = "".join(c for c in coord if c.isalpha())
                    t = cell.attrib.get("t")
                    v_el = cell.find("s:v", ns)
                    val = v_el.text if v_el is not None else ""
                    if t == "s" and val.isdigit():
                        val = shared_strings[int(val)]
                    cells[col] = val.strip() if val else ""

                a_val = cells.get("A", "")
                if a_val.isdigit():
                    num = int(a_val)
                    nombre = cells.get("B", "")
                    precio_str = cells.get("E", "0")
                    obs = cells.get("F", "")

                    try:
                        precio = float(precio_str)
                    except ValueError:
                        precio = 0.0

                    codigo = f"{prefix}-{num:02d}"
                    id_srv = f"srv-{prefix.lower()}-{num:02d}"
                    grupo = determine_grupo(matriz, num, nombre, obs)
                    unidad = determine_unidad(nombre)
                    tramos = determine_tramos(matriz, num)
                    metodo = obs if obs else "Estándar de laboratorio UNAS"
                    notas = ""
                    if "No incluye viaticos" in obs:
                        notas = "No incluye viáticos ni pasajes"
                    elif "garantía" in obs.lower():
                        notas = "Requiere garantía de 300 soles + DNI vigente"
                    elif "10%" in obs:
                        notas = "10% UNAS / 90% especialista"
                    elif "calienta" in obs:
                        notas = "Calentamiento de 15 min y 5 min por lámpara"

                    servicios.append({
                        "id": id_srv,
                        "codigo": codigo,
                        "nombre": nombre,
                        "matriz": matriz,
                        "grupo": grupo,
                        "metodo": metodo,
                        "unidad": unidad,
                        "precioBase": precio,
                        "tramos": tramos,
                        "activo": True,
                        "notas": notas
                    })

    print(f"Total servicios extraídos: {len(servicios)}")
    
    # Generate TypeScript code
    ts_code = """import type { Servicio } from "./types";

/**
 * Catálogo maestro de 172 servicios y precios extraído de
 * documentosCliente/PRECIOS DE SUELOS2026.xlsx
 *
 * Hojas incluidas:
 * - SUELO: 52 servicios (SUE-01 a SUE-52)
 * - FOLIAR: 31 servicios (FOL-01 a FOL-31)
 * - AGUA: 30 servicios (AGU-01 a AGU-30)
 * - ABONOS: 36 servicios (ABO-01 a ABO-36)
 * - ENMIENDAS Y FERTILIZANTES: 23 servicios (ENM-01 a ENM-23)
 */
export const SERVICIOS_SEED: Servicio[] = """ + json.dumps(servicios, indent=2, ensure_ascii=False) + ";\n"

    out_file = os.path.join(os.getcwd(), "src", "lib", "servicios-seed.ts")
    with open(out_file, "w", encoding="utf-8") as f:
        f.write(ts_code)
    print(f"Generado exitosamente: {out_file}")

if __name__ == "__main__":
    main()
