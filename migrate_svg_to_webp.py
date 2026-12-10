
from pathlib import Path
import shutil
import os

import cairosvg
from PIL import Image
from io import BytesIO


ROOT = Path(__file__).resolve().parent
TEMP_DIR = ROOT / ".webp_migration_temp"

IGNORED_DIRS = {
    ".git",
    ".venv",
    "venv",
    "node_modules",
    "dist",
    "build",
    "__pycache__",
    ".webp_migration_temp",
}

REFERENCE_EXTENSIONS = {
    ".ts", ".tsx", ".js", ".jsx",
    ".css", ".scss", ".json", ".html",
}


def find_svgs():
    return [
        path
        for path in ROOT.rglob("*")
        if path.is_file()
        and path.suffix.lower() == ".webp"
        and not any(part in IGNORED_DIRS for part in path.parts)
    ]


def convert_svg(svg_path, output_path):
    png_data = cairosvg.svg2png(url=str(svg_path))
    
    if not png_data:
        raise ValueError("Falha ao converter SVG para PNG.")

    with Image.open(BytesIO(png_data)) as image:
        image.save(
            output_path,
            format="WEBP",
            lossless=True,
            method=6,
        )

    with Image.open(output_path) as image:
        image.verify()


def update_references(converted_svgs):
    updated = 0

    # Apenas referências dos SVGs convertidos.
    replacements = {
        str(svg.relative_to(ROOT)): str(
            svg.with_suffix(".webp").relative_to(ROOT)
        )
        for svg in converted_svgs
    }

    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue

        if any(part in IGNORED_DIRS for part in path.parts):
            continue

        if path.suffix.lower() not in REFERENCE_EXTENSIONS:
            continue

        try:
            content = path.read_text(encoding="utf-8")
            new_content = content

            for old, new in replacements.items():
                new_content = new_content.replace(old, new)

            # Também substitui referências sem caminho completo.
            for svg in converted_svgs:
                old_name = svg.name
                new_name = svg.with_suffix(".webp").name

                new_content = new_content.replace(
                    old_name,
                    new_name,
                )

            if new_content != content:
                path.write_text(new_content, encoding="utf-8")
                updated += 1

        except (UnicodeDecodeError, OSError):
            continue

    return updated


def main():
    svgs = find_svgs()

    print(f"\nSVGs encontrados: {len(svgs)}\n")

    TEMP_DIR.mkdir(exist_ok=True)

    converted = []
    failed = []

    try:
        # ETAPA 1: conversão individual.

        for index, svg in enumerate(svgs, 1):
            relative = svg.relative_to(ROOT)

            temp_output = TEMP_DIR / relative.with_suffix(".webp")
            temp_output.parent.mkdir(parents=True, exist_ok=True)

            try:
                convert_svg(svg, temp_output)
                converted.append((svg, temp_output))

                print(f"[{index}/{len(svgs)}] [OK] {relative}")

            except Exception as error:
                failed.append((svg, str(error)))

                print(f"[{index}/{len(svgs)}] [IGNORADO] {relative}")
                print(f"    Motivo: {error}")

        # ETAPA 2: instalar somente conversões válidas.

        print("\nInstalando WebPs...")

        installed = []

        for svg, temp_output in converted:
            destination = svg.with_suffix(".webp")

            destination.parent.mkdir(parents=True, exist_ok=True)

            if destination.exists():
                failed.append((
                    svg,
                    "O destino WebP já existe."
                ))
                continue

            os.replace(temp_output, destination)
            installed.append(svg)

        # ETAPA 3: apagar somente SVGs instalados.

        for svg in installed:
            svg.unlink()

        # ETAPA 4: atualizar referências.

        updated = update_references(installed)

        print("\n" + "=" * 50)
        print("MIGRAÇÃO CONCLUÍDA!")
        print("=" * 50)

        print(f"SVGs encontrados: {len(svgs)}")
        print(f"Convertidos e removidos: {len(installed)}")
        print(f"SVGs mantidos por erro: {len(failed)}")
        print(f"Referências atualizadas: {updated}")

        if failed:
            print("\nARQUIVOS NÃO CONVERTIDOS:")

            for svg, error in failed:
                print(f"- {svg.relative_to(ROOT)}: {error}")

    finally:
        shutil.rmtree(TEMP_DIR, ignore_errors=True)


if __name__ == "__main__":
    main()
