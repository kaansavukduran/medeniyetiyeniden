#!/usr/bin/env python3
"""Guide sprite sheets: measure, optionally clean, ship and describe them.

Reads the untouched source sheets in art-src/atlas/ and writes:
  public/art/atlas/<name>.png   the shipped sheet (cleaned or a byte copy of the source)
  src/atlas.ts                  typed atlas used by the scene banner, camp map and preview

Usage:
  python3 scripts/sprites.py                  measure, ship and write src/atlas.ts
  python3 scripts/sprites.py --preview DIR    also write before/after contact sheets at 3x
                                              (the cleaned candidate is always built for them)

Every sheet in SHEETS is one row of square cells. The cell size is per sheet, so the
pipeline handles any cell size (the v1.6.0 sheets used 128 px cells, the v1.7.0 sheets
192 px cells).

The clean-up candidate, in order:
 1. Hard alpha: a pixel is opaque when alpha >= 128, otherwise fully transparent.
 2. Silhouette clean-up: orphan pixels (fewer than 2 opaque neighbours) are removed,
    pin holes (7+ opaque neighbours) filled.
 3. One shared palette per character: weighted k-means in CIELAB over every opaque
    pixel of every frame (no dithering). Very dark, very bright and highly saturated
    pixels get extra weight so the outline, eye and highlight colours keep entries.
 4. Colour specks: a pixel whose colour appears in none of its 8 neighbours and is
    close (dE < 22) to the dominant neighbour colour is merged into it, then two
    passes merge low-contrast noise (dE < 14) into a 5-of-8 neighbour majority.
 5. Foot line lock: each frame is moved by whole pixels so its lowest opaque row ends
    on the sheet's foot line.

`clean` in SHEETS decides what ships. It is False for the 192 px guide sheets: at
display size the 64 colour candidate lost the dark iris rim in Aion's eyes and Omer's
red tongue, so the drawn originals ship untouched (they already have hard alpha and a
common foot line). The candidate stays reproducible with --preview.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import warnings
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'art-src' / 'atlas'
OUT = ROOT / 'public' / 'art' / 'atlas'
ATLAS = ROOT / 'src' / 'atlas.ts'
TRANSPARENT = -1

# Frame meanings come from the drawn sheets (see FORGE.md, v1.6.0 and v1.6.1).
SHEETS = {
    'aion': {
        'cell': 192, 'frames': 14, 'colors': 64, 'clean': False,
        'frameNames': ['idle', 'point-1', 'point-2', 'point-3', 'note-1', 'note-2', 'note-3',
                       'tool-1', 'tool-2', 'tool-3', 'front', 'profile', 'lean-point', 'write'],
        'animations': {
            'idle': {'frames': [0], 'fps': 1},
            'point': {'frames': [1, 2, 3, 3, 3, 2], 'fps': 6},
            'tool': {'frames': [7, 8, 9, 9, 8], 'fps': 6},
            'note': {'frames': [4, 5, 6, 13, 13, 13], 'fps': 5, 'loop': False},
            'celebrate': {'frames': [2, 3, 3, 3, 12, 12, 12, 0], 'fps': 8, 'loop': False,
                          'offsets': [[0, 0], [0, -6], [0, -10], [0, -6], [0, 0], [0, -6], [0, 0], [0, 0]]},
        },
    },
    'omer': {
        'cell': 192, 'frames': 10, 'colors': 64, 'clean': False,
        'frameNames': ['idle', 'show-1', 'show-2', 'show-3', 'note-1', 'note-2', 'note-3',
                       'tool-1', 'tool-2', 'tool-3'],
        'animations': {
            'idle': {'frames': [0], 'fps': 1},
            'point': {'frames': [1, 2, 3, 3, 3, 2], 'fps': 6},
            'tool': {'frames': [7, 8, 9, 9, 8], 'fps': 6},
            'note': {'frames': [4, 5, 6, 6, 6, 6], 'fps': 5, 'loop': False},
            'celebrate': {'frames': [2, 3, 3, 3, 2, 3, 3, 0], 'fps': 8, 'loop': False,
                          'offsets': [[0, 0], [0, -6], [0, -10], [0, -6], [0, 0], [0, -6], [0, 0], [0, 0]]},
        },
    },
}


# ---------------------------------------------------------------- colour math
def srgb_to_lab(rgb: np.ndarray) -> np.ndarray:
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def lab_to_srgb(lab: np.ndarray) -> np.ndarray:
    fy = (lab[..., 0] + 16) / 116
    fx = fy + lab[..., 1] / 500
    fz = fy - lab[..., 2] / 200
    f = np.stack([fx, fy, fz], -1)
    xyz = np.where(f ** 3 > 216 / 24389, f ** 3, (116 * f - 16) / (24389 / 27)) * np.array([0.95047, 1.0, 1.08883])
    m = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]])
    c = np.clip(xyz @ m.T, 0, 1)
    c = np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)
    return np.clip(np.round(c * 255), 0, 255).astype(np.uint8)


def kmeans(points: np.ndarray, weights: np.ndarray, k: int, iterations: int = 30) -> np.ndarray:
    rng = np.random.default_rng(20261205)
    # Work on a weighted sample: the 192 px sheets hold several hundred thousand pixels.
    if len(points) > 40000:
        pick = rng.choice(len(points), 40000, replace=False, p=weights / weights.sum())
        points, weights = points[pick], np.ones(len(pick))
    centres = [points[np.argmax(weights)]]
    for _ in range(1, k):
        d = np.min(((points[:, None, :] - np.array(centres)[None]) ** 2).sum(-1), 1) * weights
        centres.append(points[rng.choice(len(points), p=d / d.sum())])
    centres = np.array(centres)
    for _ in range(iterations):
        label = np.argmin(((points[:, None, :] - centres[None]) ** 2).sum(-1), 1)
        for j in range(k):
            sel = label == j
            if sel.any():
                centres[j] = np.average(points[sel], axis=0, weights=weights[sel])
    return centres


# ------------------------------------------------------------ frame clean-up
def neighbours(mask: np.ndarray) -> np.ndarray:
    h, w = mask.shape
    p = np.pad(mask.astype(int), 1)
    return sum(p[1 + dy:h + 1 + dy, 1 + dx:w + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx)


def hard_mask(cell: np.ndarray) -> np.ndarray:
    mask = cell[..., 3] >= 128
    for _ in range(2):
        n = neighbours(mask)
        mask = (mask & (n >= 2)) | (~mask & (n >= 7))
    return mask


def build_palette(frames: list[tuple[np.ndarray, np.ndarray]], k: int) -> np.ndarray:
    pts = np.concatenate([srgb_to_lab(rgb[mask]) for rgb, mask in frames])
    chroma = np.hypot(pts[:, 1], pts[:, 2])
    weights = 1 + 3 * (pts[:, 0] < 30) + 2 * (chroma > 45) + 2 * (pts[:, 0] > 90)
    centres = kmeans(pts, weights.astype(float), k)
    rgb = np.unique(lab_to_srgb(centres), axis=0)
    return rgb[np.argsort(srgb_to_lab(rgb)[:, 0])]


def index_frame(rgb: np.ndarray, mask: np.ndarray, palette_lab: np.ndarray) -> np.ndarray:
    idx = np.full(mask.shape, TRANSPARENT, int)
    lab = srgb_to_lab(rgb[mask])
    idx[mask] = np.argmin(((lab[:, None, :] - palette_lab[None]) ** 2).sum(-1), 1)
    return idx


def majority(idx: np.ndarray, palette_lab: np.ndarray, needed: int, limit: float, unique_only: bool) -> np.ndarray:
    out = idx.copy()
    h, w = idx.shape
    p = np.pad(idx, 1, constant_values=TRANSPARENT)
    for y, x in zip(*np.nonzero(idx != TRANSPARENT)):
        c = idx[y, x]
        ring = [p[y + 1 + dy, x + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]
        ring = [v for v in ring if v != TRANSPARENT]
        if len(ring) < 5 or (unique_only and c in ring):
            continue
        values, counts = np.unique(ring, return_counts=True)
        mode = values[np.argmax(counts)]
        if mode != c and counts.max() >= needed and np.linalg.norm(palette_lab[c] - palette_lab[mode]) < limit:
            out[y, x] = mode
    return out


def lock_foot(idx: np.ndarray, foot: int) -> np.ndarray:
    rows = np.nonzero((idx != TRANSPARENT).any(1))[0]
    dy = foot - 1 - int(rows.max())
    if not dy:
        return idx
    out = np.full_like(idx, TRANSPARENT)
    if dy > 0:
        out[dy:] = idx[:-dy]
    else:
        out[:dy] = idx[-dy:]
    return out


def render(idx: np.ndarray, palette: np.ndarray) -> np.ndarray:
    rgba = np.zeros(idx.shape + (4,), np.uint8)
    solid = idx != TRANSPARENT
    rgba[solid, :3] = palette[idx[solid]]
    rgba[solid, 3] = 255
    return rgba


def clean(cells: list[np.ndarray], colors: int, foot: int) -> tuple[list[np.ndarray], int]:
    frames = [(c[..., :3].astype(float), hard_mask(c)) for c in cells]
    palette = build_palette(frames, colors)
    plab = srgb_to_lab(palette)
    out = []
    for rgb, mask in frames:
        idx = index_frame(rgb, mask, plab)
        idx = majority(idx, plab, 3, 22, True)
        for _ in range(2):
            idx = majority(idx, plab, 5, 14, False)
        out.append(render(lock_foot(idx, foot), palette))
    return out, len(palette)


# ------------------------------------------------------------------- measure
def load_cells(path: Path, cell: int) -> list[np.ndarray]:
    a = np.array(Image.open(path).convert('RGBA'))
    assert a.shape[0] == cell and a.shape[1] % cell == 0, f'{path.name}: {a.shape[1]}x{a.shape[0]} is not a row of {cell} px cells'
    return [a[:, i * cell:(i + 1) * cell] for i in range(a.shape[1] // cell)]


def measure(cells: list[np.ndarray]) -> dict:
    opaque = [c[c[..., 3] > 0][:, :4] for c in cells]
    union = np.unique(np.concatenate(opaque), axis=0)
    feet, centres = [], []
    for c in cells:
        m = c[..., 3] > 127
        b = int(np.nonzero(m.any(1))[0].max())
        xs = np.nonzero(m[b - 5:b + 1].any(0))[0]
        feet.append(b + 1)
        centres.append((xs.min() + xs.max() + 1) / 2)
    return {
        'colours_total': int(len(union)),
        'soft_alpha_pixels': int(sum(((c[..., 3] > 0) & (c[..., 3] < 255)).sum() for c in cells)),
        'foot_rows': feet,
        'feet_centre_x': centres,
    }


# ------------------------------------------------------------------- output
def write_atlas(sheets: dict) -> None:
    body = json.dumps(sheets, indent=2, ensure_ascii=False)
    inner = re.compile(r'\[\s*([^\[\]{}]*?)\s*\]', re.S)
    body = inner.sub(lambda m: '[' + re.sub(r',\s+', ', ', m.group(1).strip()) + ']', body)
    body = re.sub(r'\[\s*(\[[^{}]*?\])\s*\]', lambda m: '[' + re.sub(r'\],\s+\[', '], [', m.group(1)) + ']', body)
    ATLAS.write_text(
        '// Generated by scripts/sprites.py. Do not edit by hand; rerun the script.\n'
        'export interface SpriteAnimation {\n'
        '  frames: number[]\n'
        '  fps: number\n'
        '  /** Optional per-frame offsets in whole sheet pixels, e.g. a hop. */\n'
        '  offsets?: [number, number][]\n'
        '  loop?: boolean\n'
        '}\n\n'
        'export interface SpriteSheet {\n'
        '  /** Path below public/art/. */\n'
        '  file: string\n'
        '  /** 256 x 256 portrait for the walkthrough panel, below public/art/. */\n'
        '  portrait: string\n'
        '  /** Square cell size in sheet pixels; sheet width = frames x cell. */\n'
        '  cell: number\n'
        '  frames: number\n'
        '  /** Row just below the lowest opaque pixel, the same in every cell. */\n'
        '  foot: number\n'
        '  /** Horizontal centre of the feet in frame 0. */\n'
        '  pivotX: number\n'
        '  /** Distinct opaque colours in the shipped sheet. */\n'
        '  colors: number\n'
        '  /** True when the shipped sheet is the clean-up output, false when it is the drawn original. */\n'
        '  cleaned: boolean\n'
        '  frameNames: string[]\n'
        '  animations: {\n'
        '    idle: SpriteAnimation\n'
        '    /** Showing or pointing while the reader works. */\n'
        '    point: SpriteAnimation\n'
        '    /** Holding a tool, for benches that are handled. */\n'
        '    tool: SpriteAnimation\n'
        '    /** Taking a note after a check that did not pass. */\n'
        '    note: SpriteAnimation\n'
        '    celebrate: SpriteAnimation\n'
        '  }\n'
        '}\n\n'
        'export type GuideName = \'aion\' | \'omer\'\n'
        'export type GuideAction = keyof SpriteSheet[\'animations\']\n\n'
        f'export const atlas: Record<GuideName, SpriteSheet> = {body}\n',
        encoding='utf-8')


def contact(directory: Path, name: str, source: list[np.ndarray], candidate: list[np.ndarray], foot: int) -> None:
    cell = source[0].shape[0]
    n = len(source)
    img = Image.new('RGBA', (n * cell, 2 * cell), (150, 170, 140, 255))
    for i, (a, b) in enumerate(zip(source, candidate)):
        img.alpha_composite(Image.fromarray(a, 'RGBA'), (i * cell, 0))
        img.alpha_composite(Image.fromarray(b, 'RGBA'), (i * cell, cell))
    px = img.load()
    for x in range(img.width):
        px[x, foot] = px[x, cell + foot] = (200, 40, 40, 255)
    img.resize((img.width * 3, img.height * 3), Image.NEAREST).save(directory / f'{name}_before_after_3x.png')


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--preview', type=Path, help='write before/after contact sheets here')
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    sheets, report = {}, {}
    for name, cfg in SHEETS.items():
        source_path = SRC / f'{name}.png'
        source = load_cells(source_path, cfg['cell'])
        assert len(source) == cfg['frames'], f'{name}: {len(source)} cells, expected {cfg["frames"]}'
        before = measure(source)
        assert len(set(before['foot_rows'])) == 1, f'{name}: foot rows differ {before["foot_rows"]}'
        foot = before['foot_rows'][0]
        candidate = None
        if cfg['clean'] or args.preview:
            with warnings.catch_warnings():
                warnings.simplefilter('ignore')
                candidate, palette = clean(source, cfg['colors'], foot)
        if cfg['clean']:
            Image.fromarray(np.concatenate(candidate, 1), 'RGBA').save(OUT / f'{name}.png', optimize=False, compress_level=9)
        else:
            shutil.copyfile(source_path, OUT / f'{name}.png')
        shipped = load_cells(OUT / f'{name}.png', cfg['cell'])
        after = measure(shipped)
        sheets[name] = {
            'file': f'atlas/{name}.png', 'portrait': f'atlas/{name}-portrait.png',
            'cell': cfg['cell'], 'frames': len(shipped), 'foot': after['foot_rows'][0],
            'pivotX': after['feet_centre_x'][0], 'colors': after['colours_total'], 'cleaned': cfg['clean'],
            'frameNames': cfg['frameNames'], 'animations': cfg['animations'],
        }
        report[name] = {'source': before, 'shipped': after, 'cleaned': cfg['clean'],
                        'candidate_colours': measure(candidate)['colours_total'] if candidate else None}
        if args.preview and candidate:
            args.preview.mkdir(parents=True, exist_ok=True)
            contact(args.preview, name, source, candidate, foot)
    write_atlas(sheets)
    for name, r in report.items():
        print(name, 'cleaned' if r['cleaned'] else 'original', 'colours', r['source']['colours_total'], '->', r['shipped']['colours_total'],
              '(candidate', r['candidate_colours'], ')', 'soft alpha', r['shipped']['soft_alpha_pixels'], 'foot', sorted(set(r['shipped']['foot_rows'])))


if __name__ == '__main__':
    main()
