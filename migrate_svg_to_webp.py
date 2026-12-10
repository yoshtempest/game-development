
from pathlib import Path
from io import BytesIO
import shutil
import os

from playwright.sync_api import sync_playwright
from PIL import Image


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

MAX_DIMENSION = 16000


def find_svgs():
    return [
        path
        for path in ROOT.rglob("*")
        if path.is_file()
        and path.suffix.lower() == ".svg"
        and not any(part in IGNORED_DIRS for part in path.parts)
    ]


def get_svg_dimensions(page):
    return page.evaluate("""
        () => {
            const svg = document.documentElement;
            const viewBox = svg.viewBox.baseVal;

            let width = svg.width.baseVal.value;
            let height = svg.height.baseVal.value;

            if (!width || !height) {
                if (viewBox.width && viewBox.height) {
                    width = width || viewBox.width;
                    height = height || viewBox.height;
                }
            }

            return {
                width: Math.ceil(width || 300),
                height: Math.ceil(height || 150)
            };
        }
    """)


def convert_svg(page, svg_path, output_path):
    # Abre o SVG diretamente no Chromium.
    page.goto(
        svg_path.as_uri(),
        wait_until="load",
        timeout=30000,
    )

    dimensions = get_svg_dimensions(page)

    width = dimensions["width"]
    height = dimensions["height"]

    if width > MAX_DIMENSION or height > MAX_DIMENSION:
        raise ValueError(
            f"Dimensões muito grandes: {width}x{height}"
        )

    if width <= 0 or height <= 0:
        raise ValueError("Dimensões inválidas.")

    # Define o viewport com as dimensões originais.
    page.set_viewport_size({
        "width": width,
        "height": height,
    })

    # Captura o SVG sem fundo, preservando transparência.
    png_data = page.screenshot(
        omit_background=True,
        animations="disabled",
        full_page=False,
        type="png",
    )

    # Converte a captura para WebP sem perdas.
    with Image.open(BytesIO(png_data)) as image:
        image.save(
            output_path,
            format="WEBP",
            lossless=True,
            method=6,
        )

    # Valida o arquivo gerado.
    with Image.open(output_path) as image:
        image.verify()


def main():
    svgs = find_svgs()

    print(f"\nSVGs encontrados: {len(svgs)}")

    if not svgs:
        return

    TEMP_DIR.mkdir(exist_ok=True)

    converted = []
    failed = []

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                headless=True,
                args=["--allow-file-access-from-files"],
            )

            page = browser.new_page(
                viewport={
                    "width": 1280,
                    "height": 720,
                },
                device_scale_factor=1,
            )

            # ETAPA 1: converter todos os SVGs.

            for index, svg in enumerate(svgs, 1):
                relative = svg.relative_to(ROOT)

                temp_output = (
                    TEMP_DIR / relative.with_suffix(".webp")
                )

                temp_output.parent.mkdir(
                    parents=True,
                    exist_ok=True,
                )

                try:
                    convert_svg(page, svg, temp_output)

                    converted.append((svg, temp_output))

                    print(
                        f"[{index}/{len(svgs)}] "
                        f"[OK] {relative}"
                    )

                except Exception as error:
                    failed.append((svg, str(error)))

                    print(
                        f"[{index}/{len(svgs)}] "
                        f"[IGNORADO] {relative}"
                    )
                    print(f"    Motivo: {error}")

            browser.close()

        # ETAPA 2: instalar os WebPs válidos.

        installed = []

        print("\nInstalando WebPs...")

        for svg, temp_output in converted:
            destination = svg.with_suffix(".webp")

            if destination.exists():
                failed.append((
                    svg,
                    "O arquivo WebP de destino já existe."
                ))
                continue

            destination.parent.mkdir(
                parents=True,
                exist_ok=True,
            )

            os.replace(temp_output, destination)
            installed.append(svg)

        # ETAPA 3: remover apenas os SVGs convertidos.

        for svg in installed:
            svg.unlink()

        # ETAPA 4: atualizar referências de forma conservadora.

        updated = 0

        successful_names = {
            svg.name
            for svg in installed
            if sum(1 for other in svgs if other.name == svg.name) == 1
        }

        for path in ROOT.rglob("*"):
            if not path.is_file():
                continue

            if any(part in IGNORED_DIRS for part in path.parts):
                continue

            if path.suffix.lower() not in {
                ".ts", ".tsx", ".js", ".jsx",
                ".css", ".scss", ".json", ".html",
            }:
                continue

            try:
                content = path.read_text(encoding="utf-8")
                new_content = content

                for name in successful_names:
                    new_content = new_content.replace(
                        name,
                        Path(name).with_suffix(".webp").name,
                    )

                if new_content != content:
                    path.write_text(
                        new_content,
                        encoding="utf-8",
                    )
                    updated += 1

            except (UnicodeDecodeError, OSError):
                continue

        # RELATÓRIO FINAL.

        print("\n" + "=" * 50)
        print("MIGRAÇÃO CONCLUÍDA!")
        print("=" * 50)

        print(f"SVGs encontrados: {len(svgs)}")
        print(f"Convertidos: {len(installed)}")
        print(f"SVGs removidos: {len(installed)}")
        print(f"Falhas ou destinos existentes: {len(failed)}")
        print(f"Referências atualizadas: {updated}")

        if failed:
            print("\nARQUIVOS PRESERVADOS:")

            for svg, error in failed:
                print(f"- {svg.relative_to(ROOT)}")
                print(f"  {error}")

    finally:
        shutil.rmtree(TEMP_DIR, ignore_errors=True)


if __name__ == "__main__":
    main()
