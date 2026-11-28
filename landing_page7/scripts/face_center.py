"""Gera retratos 4:5 com o rosto centrado a partir das fotos em public/filosofos.

Uso:  python scripts/face_center.py

As fotos originais não são alteradas: os resultados vão para
public/filosofos/centered/ e são os ficheiros usados pela página.
O topo é preenchido com textura das paredes laterais da própria foto
(nunca com a cabeça) quando a janela 4:5 centrada no rosto ultrapassa
o limite superior da imagem original.
"""
from pathlib import Path

from PIL import Image

BASE = Path(__file__).resolve().parents[1] / "public" / "filosofos"
DEST = BASE / "centered"
DEST.mkdir(parents=True, exist_ok=True)

# Centro do rosto (altura dos olhos) como fração da altura da foto original.
FACE_Y = {
    "platao.jpg": 0.337,
    "aristoteles.jpg": 0.316,
    "descartes.jpg": 0.306,
    "espinosa.jpg": 0.358,
    "hume.jpg": 0.400,
    "kant.jpg": 0.400,
    "nietzsche.jpg": 0.369,
    "marco-aurelio.jpg": 0.358,
    "beauvoir.jpg": 0.379,
    "wittgenstein.jpg": 0.400,
    "kierkegaard.jpg": 0.390,
}

OUT_W, OUT_H = 640, 800  # 4:5, a mesma proporção da moldura


def wall_padding(im: Image.Image, pad: int) -> Image.Image:
    """Estende o topo da foto só com a parede das laterais."""
    w, h = im.size
    side_w = int(w * 0.24)
    src_h = min(pad, h)
    left = im.crop((0, 0, side_w, src_h))
    right = im.crop((w - side_w, 0, w, src_h))
    pieces = [
        left,
        left.transpose(Image.Transpose.FLIP_LEFT_RIGHT),
        right,
        right.transpose(Image.Transpose.FLIP_LEFT_RIGHT),
    ]
    strip = Image.new("RGB", (w, src_h))
    x = 0
    while x < w:
        piece = pieces[(x // side_w) % len(pieces)]
        strip.paste(piece, (x, 0))
        x += piece.width
    if src_h < pad:
        strip = strip.resize((w, pad), Image.Resampling.BICUBIC)

    # Funde a textura estendida com as primeiras linhas da foto.
    if pad > 32:
        blend = 24
        strip = strip.crop((0, 0, w, pad - blend))
        orig_top = im.crop((0, 0, w, blend))
        seam = Image.new("RGB", (w, pad))
        seam.paste(strip, (0, 0))
        edge = strip.crop((0, pad - blend - 1, w, pad - blend))
        for i in range(blend):
            row = Image.blend(edge, orig_top.crop((0, i, w, i + 1)), (i + 1) / blend)
            seam.paste(row, (0, pad - blend + i))
    else:
        seam = strip

    padded = Image.new("RGB", (w, h + pad))
    padded.paste(seam, (0, 0))
    padded.paste(im, (0, pad))
    return padded


def main() -> None:
    for name, face_y in FACE_Y.items():
        im = Image.open(BASE / name).convert("RGB")
        w, h = im.size
        window_h = round(w * 5 / 4)
        top = face_y * h - window_h / 2
        if top < 0:
            pad = int(-top) + 4
            im = wall_padding(im, pad)
            top += pad

        crop = im.crop((0, round(top), w, round(top) + window_h))
        crop = crop.resize((OUT_W, OUT_H), Image.Resampling.LANCZOS)
        crop.save(DEST / name, "JPEG", quality=88, optimize=True, progressive=True)
        print(f"{name}: {w}x{h} -> {OUT_W}x{OUT_H}")


if __name__ == "__main__":
    main()
