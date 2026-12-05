#!/usr/bin/env python3
"""Deterministic clean-up of the guide sprite sheets.

Reads the untouched source sheets in art-src/ and writes:
  public/art/aion.png, public/art/omer.png  cleaned sheets (128x128 cells)
  src/atlas.ts                              typed atlas used by the scene renderer

Usage: python3 scripts/sprites.py [--preview DIR]

What it does, in order:
 1. Grid analysis. The sources are downscaled AI renders; adjacent-pixel
    differences show no periodic phase for block sizes 2, 3 or 4 (the spread
    is printed as grid_phase_spread), so there is no hidden low-resolution
    grid to recover. Instead each character gets a uniform block size chosen
    so that block x scene draw scale = the scene's `density = 2`:
      Aion is drawn at 2x in scenes  -> 1 px blocks (128x128 logical),
      Omer is drawn at 1x            -> 2 px blocks (64x64 logical).
    Either way one sprite logical pixel is exactly one background pixel.
 2. Each block becomes one logical pixel: opaque when at least half of its
    source pixels are opaque, colour = mean of the opaque source pixels, or,
    for 2 px blocks, the darkest/brightest source pixel when the block holds
    a line or a highlight (so eye rims and highlights survive).
    Alpha is hard: 0 or 255.
 3. Silhouette clean-up: orphan pixels (fewer than 2 opaque neighbours) are
    removed, pin holes (7+ opaque neighbours) filled.
 4. One shared palette per character: weighted k-means in CIELAB over every
    logical pixel of every frame (no dithering). Very dark and highly
    saturated pixels get extra weight so the outline and eye colours keep
    their own entries.
 5. Colour specks: a pixel whose colour appears in none of its 8 neighbours
    and is close (dE < 22) to the dominant neighbour colour is merged into it.
    High-contrast singles (eye highlights, pupils) are kept.
 6. Outline repair: silhouette pixels that are lighter than the palette's
    outline shade of their hue are replaced by the darkest palette entry of a
    similar hue, giving a consistent dark rim.
 7. Baseline and pivot lock: every frame is shifted by whole logical pixels so
    its lowest opaque row ends exactly on the foot line and the centre of its
    feet sits on pivotX.
 8. Derived frames are built from the cleaned originals by part-level edits on
    whole logical pixels (row removal/duplication for squash and stretch,
    region shifts for wings and gills). Vertical jumps are not baked into the
    cells; they are per-frame offsets in the atlas so the cell foot line never
    moves.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'art-src'
OUT = ROOT / 'public' / 'art'
ATLAS = ROOT / 'src' / 'atlas.ts'
CELL = 128
BLOCK = 2
LOW = CELL // BLOCK


def set_block(block: int) -> None:
    """Select the logical pixel size (in sheet pixels) for the character being built."""
    global BLOCK, LOW
    BLOCK = block
    LOW = CELL // block
TRANSPARENT = -1

# block x scale must equal the scene density (2): one logical pixel of the
# sprite is then exactly one logical pixel of the background.
#  - Aion is drawn at 2x in scenes, so his sheet keeps 1 px logical pixels.
#  - Omer is drawn at 1x, so his sheet uses 2 px logical pixels.
CHARACTERS = {
    'aion': {'colors': 48, 'foot': 112, 'pivotX': 64, 'source_frames': 9, 'block': 1, 'scale': 2, 'shadowWidth': 24, 'shadowOffset': 11},
    'omer': {'colors': 32, 'foot': 124, 'pivotX': 64, 'source_frames': 3, 'block': 2, 'scale': 1, 'shadowWidth': 20, 'shadowOffset': 5},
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


def kmeans(points: np.ndarray, weights: np.ndarray, k: int, iterations: int = 40) -> np.ndarray:
    rng = np.random.default_rng(20261205)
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


# ------------------------------------------------------------- grid analysis
def phase_profile(sheet: np.ndarray) -> dict:
    rgb = sheet[..., :3].astype(float)
    mask = sheet[..., 3] > 127
    dx = np.abs(np.diff(rgb, axis=1)).sum(-1)
    both = mask[:, 1:] & mask[:, :-1]
    result = {}
    for n in (2, 3, 4):
        phases = [float(dx[:, p::n][both[:, p::n]].mean()) for p in range(n)]
        result[n] = round((max(phases) - min(phases)) / (sum(phases) / n), 3)
    return result


# ------------------------------------------------------------ frame clean-up
def neighbours(mask: np.ndarray) -> np.ndarray:
    p = np.pad(mask.astype(int), 1)
    return sum(p[1 + dy:LOW + 1 + dy, 1 + dx:LOW + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx)


def downsample(cell: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    blocks = cell.reshape(LOW, BLOCK, LOW, BLOCK, 4).transpose(0, 2, 1, 3, 4).reshape(LOW, LOW, BLOCK * BLOCK, 4)
    solid = blocks[..., 3] > 127
    count = solid.sum(-1)
    rgb = (blocks[..., :3].astype(float) * solid[..., None]).sum(2) / np.maximum(count, 1)[..., None]
    # Contrast-preserving pick: plain averaging washes out the 1 px dark line
    # work (eye rims, mouth, outline) and the eye highlights. Where a block
    # holds a strong dark or bright detail, keep that source pixel instead.
    L = srgb_to_lab(blocks[..., :3])[..., 0]
    Ls = np.where(solid, L, np.nan)
    with np.errstate(all="ignore"), __import__("warnings").catch_warnings():
        __import__("warnings").simplefilter("ignore")
        mean_l = np.nanmean(Ls, -1)
        lo = np.nanargmin(np.where(solid, L, 1e9), -1)
        hi = np.nanargmax(np.where(solid, L, -1e9), -1)
        min_l = np.nanmin(Ls, -1)
        max_l = np.nanmax(Ls, -1)
    take = blocks[..., :3].astype(float)
    ii, jj = np.indices((LOW, LOW))
    highlight = (count >= 2) & (max_l > 86) & (max_l - mean_l > 18)
    dark = (count >= 2) & ~highlight & (mean_l - min_l > 20) & (min_l < 55)
    rgb[dark] = take[ii, jj, lo][dark]
    rgb[highlight] = take[ii, jj, hi][highlight]
    mask = count * 2 >= BLOCK * BLOCK
    for _ in range(2):
        n = neighbours(mask)
        mask = (mask & (n >= 2)) | (~mask & (n >= 7))
    # Filled pin holes take the mean colour of their neighbours.
    holes = mask & (count == 0)
    if holes.any():
        p = np.pad(rgb * (count > 0)[..., None], ((1, 1), (1, 1), (0, 0)))
        w = np.pad((count > 0).astype(float), 1)
        acc = sum(p[1 + dy:LOW + 1 + dy, 1 + dx:LOW + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        wn = sum(w[1 + dy:LOW + 1 + dy, 1 + dx:LOW + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        rgb[holes] = acc[holes] / np.maximum(wn[holes], 1)[:, None]
    return rgb, mask


def build_palette(frames: list[tuple[np.ndarray, np.ndarray]], k: int) -> np.ndarray:
    pts = np.concatenate([srgb_to_lab(rgb[mask]) for rgb, mask in frames])
    chroma = np.hypot(pts[:, 1], pts[:, 2])
    weights = 1 + 3 * (pts[:, 0] < 30) + 2 * (chroma > 45) + 2 * (pts[:, 0] > 90)
    # Snap to integer sRGB, then de-duplicate.
    centres = kmeans(pts, weights.astype(float), k)
    rgb = np.unique(lab_to_srgb(centres), axis=0)
    order = np.argsort(srgb_to_lab(rgb)[:, 0])
    return rgb[order]


def index_frame(rgb: np.ndarray, mask: np.ndarray, palette_lab: np.ndarray) -> np.ndarray:
    idx = np.full((LOW, LOW), TRANSPARENT, int)
    lab = srgb_to_lab(rgb[mask])
    idx[mask] = np.argmin(((lab[:, None, :] - palette_lab[None]) ** 2).sum(-1), 1)
    return idx


def despeckle(idx: np.ndarray, palette_lab: np.ndarray) -> np.ndarray:
    out = idx.copy()
    p = np.pad(idx, 1, constant_values=TRANSPARENT)
    for y in range(LOW):
        for x in range(LOW):
            c = idx[y, x]
            if c == TRANSPARENT:
                continue
            ring = [p[y + 1 + dy, x + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]
            ring = [v for v in ring if v != TRANSPARENT]
            if c in ring or len(ring) < 5:
                continue
            values, counts = np.unique(ring, return_counts=True)
            mode = values[np.argmax(counts)]
            if counts.max() >= 3 and np.linalg.norm(palette_lab[c] - palette_lab[mode]) < 22:
                out[y, x] = mode
    return out


def flatten(idx: np.ndarray, palette_lab: np.ndarray, passes: int = 2, limit: float = 14) -> np.ndarray:
    """Merge low-contrast noise into the dominant neighbour colour (5+ of 8)."""
    for _ in range(passes):
        out = idx.copy()
        p = np.pad(idx, 1, constant_values=TRANSPARENT)
        for y in range(LOW):
            for x in range(LOW):
                c = idx[y, x]
                if c == TRANSPARENT:
                    continue
                ring = [p[y + 1 + dy, x + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]
                ring = [v for v in ring if v != TRANSPARENT]
                if not ring:
                    continue
                values, counts = np.unique(ring, return_counts=True)
                mode = values[np.argmax(counts)]
                if mode != c and counts.max() >= 5 and np.linalg.norm(palette_lab[c] - palette_lab[mode]) < limit:
                    out[y, x] = mode
        idx = out
    return idx


def repair_outline(idx: np.ndarray, palette_lab: np.ndarray) -> np.ndarray:
    """Darken silhouette pixels to the darkest palette shade of a similar hue."""
    out = idx.copy()
    solid = idx != TRANSPARENT
    p = np.pad(solid, 1)
    edge = solid & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    L = palette_lab[:, 0]
    hue = np.arctan2(palette_lab[:, 2], palette_lab[:, 1])
    chroma = np.hypot(palette_lab[:, 1], palette_lab[:, 2])
    for y, x in zip(*np.nonzero(edge)):
        c = idx[y, x]
        if L[c] < 45:
            continue
        dh = np.abs(np.angle(np.exp(1j * (hue - hue[c]))))
        similar = (dh < 0.6) | (chroma < 12)
        candidates = np.nonzero(similar & (L < min(45, L[c] - 15)))[0]
        if len(candidates):
            out[y, x] = candidates[np.argmax(L[candidates])]
    return out


# ------------------------------------------------------------ anchor locking
def bottom_row(idx: np.ndarray) -> int:
    return int(np.nonzero((idx != TRANSPARENT).any(1))[0].max())


def feet_centre(idx: np.ndarray, rows: int = 3) -> float:
    b = bottom_row(idx)
    xs = np.nonzero((idx[b - rows + 1:b + 1] != TRANSPARENT).any(0))[0]
    return (xs.min() + xs.max() + 1) / 2


def shift(idx: np.ndarray, dx: int, dy: int) -> np.ndarray:
    out = np.full_like(idx, TRANSPARENT)
    ys, xs = np.nonzero(idx != TRANSPARENT)
    ny, nx = ys + dy, xs + dx
    ok = (ny >= 0) & (ny < LOW) & (nx >= 0) & (nx < LOW)
    out[ny[ok], nx[ok]] = idx[ys[ok], xs[ok]]
    return out


def bbox_centre(idx: np.ndarray) -> float:
    xs = np.nonzero((idx != TRANSPARENT).any(0))[0]
    return (xs.min() + xs.max() + 1) / 2


def head_dx(ref: np.ndarray, idx: np.ndarray, rows: int) -> int:
    """Whole-pixel horizontal shift that best overlays idx's head on ref's head."""
    a = ref != TRANSPARENT
    top_a = np.nonzero(a.any(1))[0].min()
    b0 = idx != TRANSPARENT
    best = (-1.0, 0)
    for dy in range(-4, 5):
        for dx in range(-6, 7):
            b = shift(np.where(b0, 0, TRANSPARENT), dx, dy) != TRANSPARENT
            sl = slice(top_a, top_a + rows)
            iou = (a[sl] & b[sl]).sum() / max(1, (a[sl] | b[sl]).sum())
            if iou > best[0] + 1e-9 or (abs(iou - best[0]) < 1e-9 and abs(dx) < abs(best[1])):
                best = (iou, dx)
    return best[1]


def register(frames: list[np.ndarray], foot_low: int, pivot_low: float, groups: list[list[int]],
             head_rows: int) -> tuple[list[np.ndarray], list[int]]:
    """Lock the foot line and the horizontal pivot.

    The first frame of each group is centred on pivotX by its bounding box; the
    other frames of the group are moved by whole pixels so their head overlays
    the first frame's head (the head is what the eye tracks, so this is what
    removes visible jitter)."""
    out = list(frames)
    shifts = [0] * len(frames)
    for group in groups:
        first = group[0]
        base = shift(frames[first], 0, foot_low - 1 - bottom_row(frames[first]))
        dx = int(round(pivot_low - bbox_centre(base)))
        out[first] = shift(base, dx, 0)
        shifts[first] = dx
        for i in group[1:]:
            f = shift(frames[i], 0, foot_low - 1 - bottom_row(frames[i]))
            dx = head_dx(out[first], f, head_rows)
            out[i] = shift(f, dx, 0)
            shifts[i] = dx
    return out, shifts


def lock(idx: np.ndarray, foot_low: int, pivot_low: float, dx: int | None = None) -> tuple[np.ndarray, int, int]:
    dy = foot_low - 1 - bottom_row(idx)
    if dx is None:
        dx = int(round(pivot_low - feet_centre(idx)))
    return shift(idx, dx, dy), dx, dy


# ------------------------------------------------------- part-level editing
def squash(idx: np.ndarray, row: int, n: int = 1) -> np.ndarray:
    """Remove n rows at `row`; everything above moves down, feet stay put."""
    out = np.full_like(idx, TRANSPARENT)
    out[n:row + n] = idx[:row]
    out[row + n:] = idx[row + n:]
    return out


def stretch(idx: np.ndarray, row: int, n: int = 1) -> np.ndarray:
    """Duplicate row `row` n times; everything above moves up, feet stay put."""
    out = np.full_like(idx, TRANSPARENT)
    out[:row - n + 1] = idx[n:row + 1]
    out[row - n + 1:row + 1] = idx[row]
    out[row + 1:] = idx[row + 1:]
    return out


def region_shift(idx: np.ndarray, box: tuple[int, int, int, int], dx: int, dy: int,
                 keep: np.ndarray | None = None) -> np.ndarray:
    """Move the opaque pixels inside box (x0, y0, x1, y1, exclusive) by (dx, dy).

    Vacated pixels become transparent unless `keep` (a reference frame) has a
    non-region pixel there, in which case that pixel shows through."""
    x0, y0, x1, y1 = box
    out = idx.copy()
    part = np.full_like(idx, TRANSPARENT)
    part[y0:y1, x0:x1] = idx[y0:y1, x0:x1]
    out[y0:y1, x0:x1] = TRANSPARENT if keep is None else keep[y0:y1, x0:x1]
    moved = shift(part, dx, dy)
    sel = moved != TRANSPARENT
    out[sel] = moved[sel]
    return out


def mask_shift(idx: np.ndarray, mask: np.ndarray, dx: int, dy: int, backfill: np.ndarray | None = None) -> np.ndarray:
    out = idx.copy()
    part = np.where(mask, idx, TRANSPARENT)
    out[mask] = TRANSPARENT if backfill is None else backfill[mask]
    moved = shift(part, dx, dy)
    sel = moved != TRANSPARENT
    out[sel] = moved[sel]
    return out


# ------------------------------------------------------------------- output
def render(idx: np.ndarray, palette: np.ndarray) -> np.ndarray:
    rgba = np.zeros((LOW, LOW, 4), np.uint8)
    solid = idx != TRANSPARENT
    rgba[solid, :3] = palette[idx[solid]]
    rgba[solid, 3] = 255
    return rgba.repeat(BLOCK, 0).repeat(BLOCK, 1)


def sheet_of(frames: list[np.ndarray], palette: np.ndarray) -> Image.Image:
    return Image.fromarray(np.concatenate([render(f, palette) for f in frames], 1), 'RGBA')


def save_png(img: Image.Image, path: Path) -> None:
    # Deterministic output: no metadata, fixed compression.
    img.save(path, optimize=False, compress_level=9)


def load_cells(path: Path) -> list[np.ndarray]:
    a = np.array(Image.open(path).convert('RGBA'))
    return [a[:, i * CELL:(i + 1) * CELL] for i in range(a.shape[1] // CELL)]


def stats(cells: list[np.ndarray], foot_rows: list[int] | None = None) -> dict:
    colours = [int(len(np.unique(c[c[..., 3] > 0].reshape(-1, 4), axis=0))) for c in cells]
    soft = [int(((c[..., 3] > 0) & (c[..., 3] < 255)).sum()) for c in cells]
    bottoms = [int(np.nonzero((c[..., 3] > 127).any(1))[0].max()) + 1 for c in cells]
    feet = []
    for c in cells:
        m = c[..., 3] > 127
        b = np.nonzero(m.any(1))[0].max()
        xs = np.nonzero(m[b - 5:b + 1].any(0))[0]
        feet.append((xs.min() + xs.max() + 1) / 2)
    union = np.unique(np.concatenate([c[c[..., 3] > 0].reshape(-1, 4) for c in cells]), axis=0)
    return {'colours_per_frame': colours, 'colours_total': int(len(union)), 'soft_alpha_pixels': soft,
            'foot_rows': bottoms, 'feet_centre_x': feet}


# ---------------------------------------------------------- characters
def clean_character(name: str) -> tuple[list[np.ndarray], np.ndarray, dict]:
    cfg = CHARACTERS[name]
    set_block(cfg['block'])
    cells = load_cells(SRC / f'{name}.png')
    assert len(cells) == cfg['source_frames'], name
    low = [downsample(c) for c in cells]
    palette = build_palette(low, cfg['colors'])
    plab = srgb_to_lab(palette)
    frames = [repair_outline(flatten(despeckle(index_frame(rgb, mask, plab), plab), plab), plab) for rgb, mask in low]
    return frames, palette, cfg


def head_offset(ref: np.ndarray, idx: np.ndarray, box: tuple[int, int, int, int]) -> tuple[int, int]:
    """(dx, dy) that best maps idx onto ref inside box, by palette-index agreement."""
    x0, y0, x1, y1 = box
    best = (-1, 0, 0)
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            moved = shift(idx, dx, dy)[y0:y1, x0:x1]
            score = int((moved == ref[y0:y1, x0:x1]).sum())
            if score > best[0]:
                best = (score, dx, dy)
    return best[1], best[2]


def transplant(base: np.ndarray, donor: np.ndarray, box: tuple[int, int, int, int]) -> np.ndarray:
    """Copy the donor's pixels (already aligned to base) into box, opaque only."""
    x0, y0, x1, y1 = box
    out = base.copy()
    part = donor[y0:y1, x0:x1]
    sel = part != TRANSPARENT
    out[y0:y1, x0:x1][sel] = part[sel]
    return out


def ellipse(cx: float, cy: float, rx: float, ry: float) -> np.ndarray:
    yy, xx = np.indices((LOW, LOW))
    return ((xx + 0.5 - cx) / rx) ** 2 + ((yy + 0.5 - cy) / ry) ** 2 <= 1


def column_shear(idx: np.ndarray, mask: np.ndarray, lift_for_x, shadow: tuple[int, int] | None = None,
                 keep_under: bool = False) -> np.ndarray:
    """Lift the masked part column by column (whole pixels).

    Vacated pixels clear, except in columns >= shadow[0], which lie in front of
    the body: there they take the shadow colour index shadow[1]."""
    out = idx.copy()
    if not keep_under:  # keep_under: the part grows upwards instead of leaving holes
        out[mask] = TRANSPARENT
    if shadow is not None:
        cols = np.zeros_like(mask)
        cols[:, shadow[0]:] = True
        out[mask & cols & (idx != TRANSPARENT)] = shadow[1]
    for x in range(LOW):
        lift = lift_for_x(x)
        ys = np.nonzero(mask[:, x] & (idx[:, x] != TRANSPARENT))[0]
        for y in ys:
            if 0 <= y - lift < LOW:
                out[y - lift, x] = idx[y, x]
    return drop_orphans(out)


def drop_orphans(idx: np.ndarray) -> np.ndarray:
    out = idx.copy()
    for _ in range(2):
        solid = out != TRANSPARENT
        out[solid & (neighbours(solid) < 2)] = TRANSPARENT
    return out


def build_aion() -> tuple[list[np.ndarray], np.ndarray, dict, dict]:
    frames, palette, cfg = clean_character('aion')
    foot = cfg['foot'] // BLOCK
    pivot = cfg['pivotX'] / BLOCK
    u = LOW // 64  # coordinates below are written on a 64 grid
    frames, _ = register(frames, foot, pivot, [[0, 1, 2], [3, 4, 5, 6, 7, 8]], head_rows=18 * u)
    names = ['idle', 'talk', 'wink', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6']
    neck = 41 * u  # first row below the head in the standing frames
    chin = 36 * u  # stretch row: lower head, above the tail so the tail is not striped

    def gills_up(f: np.ndarray, lift: int) -> np.ndarray:
        head = ellipse(40 * u, 31 * u, 14 * u, 11 * u)
        yy, xx = np.indices((LOW, LOW))
        gills = (f != TRANSPARENT) & ~head & (((xx < 28 * u) & (yy < 36 * u)) | ((xx >= 50 * u) & (yy < neck)))
        return column_shear(f, gills, lambda x: lift * u, keep_under=True)

    breath = squash(frames[0], neck, u)
    crouch = squash(frames[2], neck, u)
    rise = gills_up(stretch(frames[2], chin, u), 1)
    peak = gills_up(stretch(frames[2], chin, u), 2)
    frames += [breath, crouch, rise, peak]
    names += ['breath', 'crouch', 'jump', 'jump-peak']
    animations = {
        'idle': {'frames': [0, 0, 0, 0, 9, 9, 0, 0, 0, 1], 'fps': 4},
        'talk': {'frames': [0, 1], 'fps': 6},
        'walk': {'frames': [3, 4, 5, 6, 7, 8], 'fps': 12},
        'celebrate': {'frames': [10, 11, 12, 11, 10, 2], 'fps': 10, 'loop': False,
                      'offsets': [[0, 0], [0, -3], [0, -5], [0, -3], [0, 0], [0, 0]]},
        'work': {'frames': [0, 9, 9, 0, 1, 0], 'fps': 6},
    }
    return frames, palette, cfg, {'names': names, 'animations': animations}


def build_omer() -> tuple[list[np.ndarray], np.ndarray, dict, dict]:
    frames, palette, cfg = clean_character('omer')
    foot = cfg['foot'] // BLOCK
    pivot = cfg['pivotX'] / BLOCK
    frames, _ = register(frames, foot, pivot, [[0, 1, 2]], head_rows=24)
    names = ['open', 'half', 'closed']
    base = frames[0]
    # Blink without moving the body: the eye area of the half/closed source
    # frames is aligned to frame 0 and transplanted into it.
    face = (33, 18, 58, 34)
    blinks = []
    for donor in frames[1:3]:
        dx, dy = head_offset(base, donor, (20, 6, 60, 18))
        blinks.append(transplant(base, shift(donor, dx, dy), face))
    belly = 50  # squash/stretch row: lower chest, above the feet
    yy, xx = np.indices((LOW, LOW))
    crouch = squash(base, belly, 1)
    tall = stretch(base, belly, 1)
    wing = (tall != TRANSPARENT) & (xx < 34) & (yy >= 35) & ~((xx >= 26) & (yy >= 54))
    shade = (24, int(np.argmin(np.where(np.isin(np.arange(len(palette)), np.unique(base[50:58, 24:34])),
                                         srgb_to_lab(palette)[:, 0], 999))))
    flap1 = column_shear(tall, wing, lambda x: 1 if x >= 22 else 2, shade)
    flap2 = column_shear(tall, wing, lambda x: 1 if x >= 28 else (2 if x >= 18 else 3), shade)
    frames += blinks + [crouch, tall, flap1, flap2]
    names += ['blink-half', 'blink-closed', 'crouch', 'stretch', 'flap-1', 'flap-2']
    hop = [5, 6, 7, 8, 7, 6, 5, 0]
    hop_offsets = [[0, 0], [0, -4], [0, -8], [0, -10], [0, -8], [0, -4], [0, 0], [0, 0]]
    animations = {
        'idle': {'frames': [0, 0, 0, 0, 5, 5, 0, 0, 3, 4, 3, 0], 'fps': 6},
        # Source cells 1 and 2 (sleepy eyes) stay in the sheet for the existing
        # step panel; talking is a small nod so the body never jumps sideways.
        'talk': {'frames': [0, 5], 'fps': 6},
        'walk': {'frames': hop, 'fps': 12, 'offsets': hop_offsets},
        'celebrate': {'frames': hop + [3, 4], 'fps': 12, 'loop': False,
                      'offsets': hop_offsets + [[0, 0]] * 2},
        'work': {'frames': [0, 5, 5, 0, 6, 0], 'fps': 6},
    }
    return frames, palette, cfg, {'names': names, 'animations': animations}


def write_atlas(data: dict) -> None:
    body = json.dumps(data, indent=2, ensure_ascii=False)
    # Collapse innermost arrays onto one line so the atlas stays readable.
    import re
    inner = re.compile(r'\[\s*([^\[\]{}]*?)\s*\]', re.S)
    body = inner.sub(lambda m: '[' + re.sub(r',\s+', ', ', m.group(1).strip()) + ']', body)
    body = re.sub(r'\[\s*(\[[^{}]*?\])\s*\]', lambda m: '[' + re.sub(r'\],\s+\[', '], [', m.group(1)) + ']', body)
    ATLAS.write_text(
        '// Generated by scripts/sprites.py. Do not edit by hand; rerun the script.\n'
        'export interface SpriteAnimation {\n'
        '  frames: number[]\n'
        '  fps: number\n'
        '  /** Optional per-frame offsets in sheet pixels (multiples of the block size). */\n'
        '  offsets?: [number, number][]\n'
        '  loop?: boolean\n'
        '}\n\n'
        'export interface SpriteSheet {\n'
        '  /** Row just below the lowest opaque pixel in every cell. */\n'
        '  foot: number\n'
        '  /** Horizontal anchor inside each cell. */\n'
        '  pivotX: number\n'
        '  /** Number of cells in the sheet (sheet width = frames x cell). */\n'
        '  frames: number\n'
        '  /** Logical pixel size of the cleaned art in sheet pixels. */\n'
        '  block: number\n'
        '  /** Draw scale in scene canvas pixels; block x scale equals the scene density (2). */\n'
        '  scale: number\n'
        '  colors: number\n'
        '  frameNames: string[]\n'
        '  /** Ground shadow half-width and horizontal offset in scene logical pixels. */\n'
        '  shadowWidth: number\n'
        '  shadowOffset: number\n'
        '  animations: {\n'
        '    idle: SpriteAnimation\n'
        '    walk: SpriteAnimation\n'
        '    talk: SpriteAnimation\n'
        '    celebrate?: SpriteAnimation\n'
        '    work?: SpriteAnimation\n'
        '  }\n'
        '}\n\n'
        'export type GuideName = \'aion\' | \'omer\'\n\n'
        'export interface Atlas {\n'
        '  cell: number\n'
        '  sheets: Record<GuideName, SpriteSheet>\n'
        '}\n\n'
        f'export const atlas: Atlas = {body}\n',
        encoding='utf-8')


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--preview', type=Path, help='write contact sheets and GIFs here')
    args = parser.parse_args()
    atlas = {'cell': CELL, 'sheets': {}}
    report = {}
    for name, builder in (('aion', build_aion), ('omer', build_omer)):
        source = load_cells(SRC / f'{name}.png')
        frames, palette, cfg, meta = builder()
        sheet = sheet_of(frames, palette)
        save_png(sheet, OUT / f'{name}.png')
        cleaned = load_cells(OUT / f'{name}.png')
        widths = []
        for f in frames:
            xs = np.nonzero((f != TRANSPARENT).any(0))[0]
            widths.append(int(xs.max() - xs.min() + 1))
        atlas['sheets'][name] = {
            'foot': cfg['foot'], 'pivotX': cfg['pivotX'], 'frames': len(frames), 'block': cfg['block'], 'scale': cfg['scale'],
            'colors': int(len(palette)), 'frameNames': meta['names'],
            'shadowWidth': cfg['shadowWidth'], 'shadowOffset': cfg['shadowOffset'],
            'animations': meta['animations'],
        }
        report[name] = {
            'grid_phase_spread': phase_profile(np.concatenate(source, 1)),
            'before': stats(source), 'after': stats(cleaned[:len(source)]),
            'after_all_frames': stats(cleaned), 'palette': len(palette),
        }
        if args.preview:
            preview(args.preview, name, source, cleaned, atlas['sheets'][name])
    write_atlas(atlas)
    print(json.dumps(report, indent=1))


# ------------------------------------------------------------------ preview
def composite(cell: np.ndarray, bg=(200, 220, 200)) -> Image.Image:
    base = Image.new('RGBA', (cell.shape[1], cell.shape[0]), bg + (255,))
    base.alpha_composite(Image.fromarray(cell, 'RGBA'))
    return base


def preview(directory: Path, name: str, source: list[np.ndarray], cleaned: list[np.ndarray], sheet: dict) -> None:
    directory.mkdir(parents=True, exist_ok=True)
    s = 3
    n = len(cleaned)
    img = Image.new('RGBA', (n * CELL, 2 * CELL), (200, 220, 200, 255))
    for i, c in enumerate(source):
        img.alpha_composite(Image.fromarray(c, 'RGBA'), (i * CELL, 0))
    for i, c in enumerate(cleaned):
        img.alpha_composite(Image.fromarray(c, 'RGBA'), (i * CELL, CELL))
    px = img.load()
    for x in range(img.width):
        px[x, CELL + sheet['foot']] = (255, 0, 0, 255)
    for i in range(n):
        for y in range(CELL, 2 * CELL, 2):
            px[i * CELL + sheet['pivotX'], y] = (0, 0, 255, 255)
            px[i * CELL, y] = (90, 90, 90, 255)
    img.resize((img.width * s, img.height * s), Image.NEAREST).save(directory / f'{name}_before_after_3x.png')
    for anim, spec in sheet['animations'].items():
        offsets = spec.get('offsets') or [[0, 0]] * len(spec['frames'])
        imgs = []
        for f, (ox, oy) in zip(spec['frames'], offsets):
            frame = Image.new('RGBA', (CELL, CELL + 16), (200, 220, 200, 255))
            frame.alpha_composite(Image.fromarray(cleaned[f], 'RGBA'), (ox, 16 + oy))
            imgs.append(frame.resize((frame.width * s, frame.height * s), Image.NEAREST).convert('RGB'))
        strip = Image.new('RGB', (len(imgs) * imgs[0].width, imgs[0].height))
        for i, im in enumerate(imgs):
            strip.paste(im, (i * im.width, 0))
        strip.save(directory / f'{name}_{anim}_strip_3x.png')
        imgs[0].save(directory / f'{name}_{anim}_3x.gif', save_all=True, append_images=imgs[1:],
                     duration=int(1000 / spec['fps']), loop=0)


if __name__ == '__main__':
    main()
