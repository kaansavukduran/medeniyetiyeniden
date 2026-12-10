# Anatomy kit (vendored)

Source: the Anatomy skill (MIT, see `LICENSE`), copied unchanged from its `kit/` and `scripts/` folders on 2026-12-10 (changelog head: `[Unreleased]` after 1.1.0).

Used by `figures/` at build time (`kit/iso-kit.mjs`, `lathe.mjs`, `tube.mjs`, `audit.mjs`, `turn-build.mjs`, `turn-audit.mjs`) and at runtime by `src/figure3d.ts` (`kit/turn.mjs`, imported as an ES module). `scripts/` holds the browser checks (`turn-check.mjs`, `drive.mjs`, `capture.mjs`, `lines.mjs`) and their helpers.

Not copied: `turn-fixed.mjs`, `canvas-painter.mjs`, `gl-shared.mjs` (only `fixedScript()` and `glSharedScript()` in `scripts/inline-kit.mjs` refer to them; nothing here calls those two). No vendored file is modified. Browser fallbacks for Chrome 83 (no `color-mix()`, no `inset`) are applied to the generated CSS by `scripts/figures.mjs`, not here.
