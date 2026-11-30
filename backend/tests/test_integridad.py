import json
import subprocess
import sqlite3

import pytest

from relitree.construir import ESQUEMA
from relitree.integridad import REGISTRO, perdidas_sin_registrar, verificar_sqlite
from relitree.modelo import Religion


def test_detecta_perdidas_y_exige_revision_para_esa_base(tmp_path):
    def escribir(ruta, texto):
        archivo = tmp_path / ruta
        archivo.parent.mkdir(parents=True, exist_ok=True)
        archivo.write_text(texto, encoding="utf-8")
        return archivo

    def git(*args):
        return subprocess.check_output(["git", "-C", str(tmp_path), *args]).decode().strip()

    fuente = escribir("religiones/precursor/ficha.json", '{"id":"precursor"}')
    ruta_ficha = "religiones/iglesia/ficha.json"
    escribir(ruta_ficha, json.dumps({
        "id": "iglesia",
        "padres": [{"id": "precursor", "relacion": "derivacion"}],
        "influencias": ["tradicion"],
    }))
    articulo = escribir("enciclopedia/es/religiones/precursor.md", "# Un precursor")
    ruta_iglesia = "enciclopedia/es/religiones/iglesia.md"
    escribir(ruta_iglesia, "---\nestado: completo\n---\n# Una iglesia")
    git("init", "-q")
    git("add", ".")
    git("-c", "user.name=Pruebas", "-c", "user.email=pruebas@example.org", "commit", "-qm", "Inventario")
    base = git("rev-parse", "HEAD")

    assert perdidas_sin_registrar(tmp_path, base) == set()
    fuente.unlink()
    articulo.unlink()
    escribir(ruta_ficha, '{"id":"iglesia"}')
    escribir(ruta_iglesia, "---\nestado: borrador\n---\n# Una iglesia")
    esperadas = {
        "entidad:precursor",
        "relacion:derivacion:precursor:iglesia:principal",
        "relacion:influencia:tradicion:iglesia",
        "articulo:enciclopedia/es/religiones/precursor.md",
        f"articulo-completo:{ruta_iglesia}",
    }
    assert perdidas_sin_registrar(tmp_path, base) == esperadas
    escribir(REGISTRO, json.dumps([{
        "base": base, "clave": "relacion:influencia:tradicion:iglesia",
        "motivo": "Corrección documentada de la relación", "fuente": "enciclopedia/es/religiones/iglesia.md",
    }, {
        "base": base, "clave": "entidad:precursor", "motivo": "", "fuente": "fuente original",
    }, {
        "base": "f" * 40, "clave": f"articulo-completo:{ruta_iglesia}",
        "motivo": "Otra revisión", "fuente": "fuente original",
    }]))
    assert perdidas_sin_registrar(tmp_path, base) == esperadas - {"relacion:influencia:tradicion:iglesia"}



def test_sqlite_detecta_desapariciones_en_el_resultado(tmp_path):
    modelo = {
        "origen": Religion("origen", "Origen", "eur", 0, None, "pol", 1, ""),
        "rama": Religion("rama", "Rama", "eur", 1, None, "pol", 1, "",
                         padres=[{"id": "origen", "relacion": "derivacion"}]),
    }
    ruta = tmp_path / "es/religiones"
    ruta.mkdir(parents=True)
    (ruta / "rama.md").write_text("# Rama", encoding="utf-8")
    (ruta / "entrada.md").write_text("# Entrada", encoding="utf-8")
    with sqlite3.connect(":memory:") as bd:
        bd.executescript(ESQUEMA)
        for identidad in modelo:
            bd.execute("INSERT INTO religiones(id) VALUES (?)", (identidad,))
            bd.execute("INSERT INTO textos(idioma,id) VALUES ('es',?)", (identidad,))
        bd.execute("INSERT INTO relaciones VALUES ('origen','rama','derivacion',1)")
        bd.execute("INSERT INTO articulos(idioma,id,html) VALUES ('es','rama','<p>Rama</p>')")
        bd.execute("INSERT INTO articulos(idioma,id,destino_indice) VALUES ('es','entrada','rama')")
        verificar_sqlite(bd, modelo, tmp_path)
        bd.execute("DELETE FROM relaciones")
        bd.execute("DELETE FROM articulos")
        with pytest.raises(ValueError, match=r"relaciones:.*artículos:"):
            verificar_sqlite(bd, modelo, tmp_path)
