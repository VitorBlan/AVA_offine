#!/usr/bin/env python3
"""Aplica a camada Fluent 2 a uma exportação estática do AVA."""
import argparse
import json
import os
from pathlib import Path
import re
import shutil
import tempfile

from atividades import adequar

ASSETS = "_recursos_AVA/fluent2"
FILES = ("tokens.css", "moodle.css", "theme.js", "dark_theme_24_regular.svg",
         "FLUENT_ICONS_LICENSE.txt")
BLOCK = re.compile(r"<!-- fluent2:inicio -->.*?<!-- fluent2:fim -->", re.S)
BODY = re.compile(r"<body\b[^>]*>", re.I)
CLASS = re.compile(r"""\sclass=(["'])(.*?)\1""", re.I)
LEGACY = re.compile(r"""<link\b[^>]*\bhref=["'][^"']*/tema_pirata\.css["'][^>]*>""", re.I)
ROOT_PAGES = {
    "PaginaInicial_offline/index.html": "inicio",
    "Painel_offline/index.html": "painel",
    "MeusCursos_offline/index.html": "meuscursos",
}


def transform(source, route, assets):
    body = BODY.search(source)
    if body is None:
        raise ValueError("Elemento body ausente")
    classes = CLASS.search(body[0])
    names = classes[2].split() if classes else []
    family = ROOT_PAGES.get(route, "curso" if "pagelayout-course" in names else "pagina")
    families = [family]
    if "page-mod-page-view" in body[0]:
        families.append("conteudo")
    if "assets/offline.js" in source or route.startswith("BancoDeDadosII_offline/"):
        families.append("banco")
    if "page-mod-assign-" in body[0] or Path(route).name.startswith("assign_"):
        source, _ = adequar(source)
        families = ["curso", "atividade", *[name for name in families if name == "banco"]]

    names = list(dict.fromkeys(names + ["ava-offline"] + [
        "ava-familia-" + name for name in families
    ]))
    attribute = ' class="' + " ".join(names) + '"'
    new_body = CLASS.sub(lambda _: attribute, body[0], count=1) if classes else body[0][:-1] + attribute + ">"
    source = BODY.sub(lambda _: new_body, source, count=1)
    source = LEGACY.sub("", BLOCK.sub("", source))
    viewport = ""
    if not re.search(r"""<meta\b[^>]*\bname=["']viewport["']""", source, re.I):
        viewport = '<meta name="viewport" content="width=device-width, initial-scale=1">'
    block = (
        "<!-- fluent2:inicio -->" + viewport
        + f'<link rel="stylesheet" href="{assets}/tokens.css">'
        + f'<link rel="stylesheet" href="{assets}/moodle.css">'
        + f'<script src="{assets}/rotas.js"></script>'
        + f'<script src="{assets}/theme.js"></script>'
        + "<!-- fluent2:fim -->"
    )
    source, count = re.subn(r"</head\s*>", lambda match: block + match[0], source, count=1, flags=re.I)
    if not count:
        raise ValueError("Elemento head ausente")
    return source


def apply(origin, destination):
    origin, destination = origin.resolve(strict=True), destination.resolve()
    if destination.exists() or origin in destination.parents:
        raise ValueError("Escolha um destino novo, fora da origem")
    if not (origin / "Abrir AVA.html").is_file():
        raise ValueError("A origem deve ser a raiz da exportação do AVA")
    with tempfile.TemporaryDirectory(dir=destination.parent) as temporary:
        stage = Path(temporary) / "site"
        shutil.copytree(origin, stage, ignore=shutil.ignore_patterns(".git", "fluent2"))
        assets = stage / ASSETS
        assets.mkdir(parents=True, exist_ok=True)
        for name in FILES:
            shutil.copyfile(Path(__file__).with_name(name), assets / name)
        routes = []
        for page in sorted(stage.glob("*_offline/**/*.html")):
            relative = page.relative_to(stage)
            if len(relative.parts) > 2 and relative.parts[1] != "paginas":
                continue
            route = relative.as_posix()
            try:
                source = page.read_bytes().decode("utf-8")
                prefix = Path(os.path.relpath(assets, page.parent)).as_posix()
                page.write_bytes(transform(source, route, prefix).encode("utf-8"))
            except ValueError as error:
                raise ValueError(f"{route}: {error}") from error
            routes.append(route)
        if not routes:
            raise ValueError("Nenhuma página offline encontrada")
        (assets / "rotas.js").write_text(
            "window.__avaRotas = " + json.dumps(routes, ensure_ascii=True) + ";\n",
            encoding="utf-8",
        )
        stage.rename(destination)
    return len(routes)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origem", type=Path)
    parser.add_argument("destino", type=Path)
    args = parser.parse_args()
    try:
        print(f"{apply(args.origem, args.destino)} páginas atualizadas.")
    except (OSError, ValueError) as error:
        parser.exit(1, f"{error}\n")
