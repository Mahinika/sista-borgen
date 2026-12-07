#!/usr/bin/env python3
"""Genererar PNG-reservikoner för Sista Borgen (ren Python, inga beroenden).

Designen speglar den adaptiva ikonen (ic_launcher_fg.xml): gyllene lott i
siluett på mörklila bakgrund, 108×108 designenheter skalad till varje densitet.
"""
import os
import struct
import zlib

BG = (0x4A, 0x2A, 0x44, 255)
GOLD = (0xF0, 0xC0, 0x4A, 255)
RED = (0xC8, 0x40, 0x38, 255)

BASE = os.path.join(os.path.dirname(__file__), "..", "android", "app", "src", "main", "res")


def write_png(path, size, pixels):
    """pixels: lista av rader, varje rad bytes (size*4, RGBA)."""
    raw = b"".join(b"\x00" + row for row in pixels)

    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)


def in_rect(x, y, rx, ry, rw, rh):
    return rx <= x < rx + rw and ry <= y < ry + rh


def in_gate(x, y):
    """Port med valv: rektangel + halvcirkel, designkoordinater."""
    if 50 <= x < 58 and 68 <= y < 76:
        return True
    if 64 <= y < 68 and 50 <= x < 58:
        return (x - 54) ** 2 + (y - 68) ** 2 <= 16
    return False


def classify(dx, dy):
    """Returnerar färg för punkt i designkoordinater (0–108)."""
    # Flagga (ritas före guldfärgen? nej: efter – hanteras som egen form)
    # Guldformer:
    gold_rects = [
        (42, 42, 24, 34),   # mittburg
        (32, 48, 10, 28),   # vänstertorn
        (66, 48, 10, 28),   # högertorn
        (43, 36, 4, 6), (52, 36, 4, 6), (61, 36, 4, 6),          # krenelering mitt
        (32, 42, 4, 6), (38, 42, 4, 6), (66, 42, 4, 6), (72, 42, 4, 6),  # krenelering sidor
        (53.5, 30, 1.5, 6),  # flaggstång
    ]
    for r in gold_rects:
        if in_rect(dx, dy, *r):
            # Port och fönster skär ut ur guldet
            if in_gate(dx, dy):
                return BG
            if in_rect(dx, dy, 47, 50, 4, 5) or in_rect(dx, dy, 57, 50, 4, 5):
                return BG
            return GOLD
    # Flaggan (triangel): x mellan 54.5 och 63, y ökar med x
    if 54.5 <= dx < 63:
        t = (dx - 54.5) / (63 - 54.5)
        half = (1 - t) * 2.5
        if abs(dy - 33) <= half:
            return RED
    return BG


def render(size):
    s = size / 108.0
    rows = []
    for py in range(size):
        row = bytearray()
        for px in range(size):
            # mappa pixelcenter till designkoordinater
            dx = (px + 0.5) / s
            dy = (py + 0.5) / s
            row.extend(classify(dx, dy))
        rows.append(bytes(row))
    return rows


def main():
    densities = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
    for dens, size in densities.items():
        path = os.path.join(BASE, f"mipmap-{dens}", "ic_launcher.png")
        write_png(path, size, render(size))
        print(f"skrev {path} ({size}×{size})")


if __name__ == "__main__":
    main()
