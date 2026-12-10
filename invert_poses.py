
import argparse
import base64
import io
import os
import time

from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI
from PIL import Image, ImageOps


# =========================================================
# CONFIGURAÇÕES
# =========================================================

ROOT = Path(__file__).resolve().parent

INPUT_DIR = ROOT / "characters" / "original"
OUTPUT_DIR = ROOT / "characters" / "inverted"

SUPPORTED_FORMATS = {
    ".webp",
    ".png",
    ".jpg",
    ".jpeg",
}

MODEL = "gpt-image-2.5-sunburst"

# Tempo entre requisições
REQUEST_DELAY = 2

# Qualidade da exportação WebP
WEBP_QUALITY = 95


# =========================================================
# PROMPT DE EDIÇÃO
# =========================================================

PROMPT = """
Edit the provided character image.

OBJECTIVE:
Generate a second walking pose representing the opposite
phase of the character's walking cycle.

IMPORTANT:
- Keep the character facing EXACTLY the same direction.
- DO NOT horizontally mirror or flip the character.
- DO NOT change the camera angle.
- DO NOT change the character's identity.
- DO NOT redesign the character.

WALKING POSE CHANGE:

Reverse the walking stride phase.

The leg that was previously positioned forward must now
be positioned backward.

The leg that was previously positioned backward must now
be positioned forward.

Apply the equivalent opposite movement to both arms:
the arm previously swinging forward should swing backward,
and vice versa.

The character must look like the SAME person performing
the opposite phase of the SAME walking cycle.

PRESERVE:
- Exact hairstyle and hair color.
- Face, facial expression and accessories.
- Clothing, folds and clothing colors.
- Body proportions and anatomy.
- Shoes and all other details.
- Original artistic style, linework and shading.

COMPOSITION:
- Full body visible.
- Same side-view perspective.
- Same approximate character scale.
- Same framing and positioning.
- No additional characters.
- No text or decorative elements.

BACKGROUND:
Transparent background.
Do not add shadows or environmental scenery.

The result must look like another frame from the
original character's walking animation.
"""


# =========================================================
# CLIENT
# =========================================================

load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")

if not api_key:
    raise RuntimeError(
        "OPENAI_API_KEY não encontrada no arquivo .env"
    )

client = OpenAI(api_key=api_key)


# =========================================================
# UTILITÁRIOS
# =========================================================

def prepare_output(
    generated_bytes: bytes,
    original_size: tuple[int, int],
) -> Image.Image:
    """
    Ajusta proporcionalmente a imagem gerada ao tamanho
    original, mantendo a transparência.
    """

    generated = Image.open(
        io.BytesIO(generated_bytes)
    ).convert("RGBA")

    original_width, original_height = original_size

    generated.thumbnail(
        (original_width, original_height),
        Image.Resampling.LANCZOS,
    )

    canvas = Image.new(
        "RGBA",
        original_size,
        (0, 0, 0, 0),
    )

    x = (original_width - generated.width) // 2
    y = (original_height - generated.height) // 2

    canvas.alpha_composite(generated, (x, y))

    return canvas


def invert_walking_pose(
    image_path: Path,
    output_path: Path,
) -> bool:

    print(f"\n[PROCESSANDO] {image_path.name}")

    try:
        # Obtém as dimensões originais
        with Image.open(image_path) as original:
            original_size = original.size

            # Corrige orientação, quando houver metadados
            original = ImageOps.exif_transpose(original)
            original = original.convert("RGBA")

            # Envia a imagem como PNG para manter o alpha
            image_buffer = io.BytesIO()
            original.save(image_buffer, format="PNG")
            image_buffer.seek(0)

        # Solicita a nova pose
        response = client.images.edit(
            model=MODEL,
            image=(
                image_path.stem + ".png",
                image_buffer,
                "image/png",
            ),
            prompt=PROMPT,
            background="transparent",
            output_format="png",
            size="auto",
            n=1,
        )
        
        if not response.data or not response.data[0].b64_json:
            raise RuntimeError(
                "A API não retornou dados válidos."
            )

        # Decodifica o resultado
        image_base64 = response.data[0].b64_json

        if not image_base64:
            raise RuntimeError(
                "A API não retornou uma imagem."
            )

        generated_bytes = base64.b64decode(
            image_base64
        )

        # Ajusta à dimensão original
        final_image = prepare_output(
            generated_bytes,
            original_size,
        )

        # Exporta WebP
        output_path.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        final_image.save(
            output_path,
            format="WEBP",
            quality=WEBP_QUALITY,
            method=6,
        )

        print(f"[SUCESSO] {output_path.name}")

        return True

    except Exception as error:

        print(
            f"[ERRO] {image_path.name}: {error}"
        )

        return False


# =========================================================
# PROCESSAMENTO EM LOTE
# =========================================================

def main():

    parser = argparse.ArgumentParser(
        description="Inversor de poses de caminhada"
    )

    parser.add_argument(
        "--all",
        action="store_true",
        help="Processa todas as imagens.",
    )

    parser.add_argument(
        "--limit",
        type=int,
        default=1,
        help="Quantidade máxima de imagens.",
    )

    args = parser.parse_args()

    if not INPUT_DIR.exists():
        raise FileNotFoundError(
            f"Pasta não encontrada: {INPUT_DIR}"
        )

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    images = sorted(
        file
        for file in INPUT_DIR.rglob("*")
        if file.is_file()
        and file.suffix.lower() in SUPPORTED_FORMATS
    )

    # Não processa novamente arquivos existentes
    pending = []

    for image_path in images:

        relative_path = image_path.relative_to(
            INPUT_DIR
        )

        output_path = (
            OUTPUT_DIR / relative_path
        ).with_suffix(".webp")

        if not output_path.exists():
            pending.append(
                (image_path, output_path)
            )

    if not args.all:
        pending = pending[:max(0, args.limit)]

    print("=" * 55)
    print("      CHARACTER WALKING POSE BOT")
    print("=" * 55)

    print(f"Imagens encontradas: {len(images)}")
    print(f"Já processadas: {len(images) - sum(
        1 for p in images
        if not (
            OUTPUT_DIR /
            p.relative_to(INPUT_DIR)
        ).with_suffix('.webp').exists()
    )}")

    print(f"Imagens nesta execução: {len(pending)}")

    if not pending:
        print("\nNenhuma imagem pendente.")
        return

    successful = 0
    failed = 0

    for index, (source, destination) in enumerate(
        pending,
        start=1,
    ):

        print(
            f"\n[{index}/{len(pending)}]"
        )

        if invert_walking_pose(
            source,
            destination,
        ):
            successful += 1
        else:
            failed += 1

        if index < len(pending):
            time.sleep(REQUEST_DELAY)

    print("\n" + "=" * 55)
    print("PROCESSAMENTO FINALIZADO")
    print("=" * 55)

    print(f"Sucesso: {successful}")
    print(f"Falhas: {failed}")
    print(f"Resultado: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
