#!/bin/zsh
# The About page's GPU-only maps as KTX2 (UASTC + zstd, full box-filtered mipmaps), each next to its .webp, which
# stays as the fallback. Only the maps the GPU just draws: NAME.webp (colour + alpha), NAME-normal.webp, NAME-shape.webp.
# Never -aux, -ink, moss, glyph or timing maps (exact data, or read by the CPU).
#   tools/make_ktx2.sh public/about coin coinm ...          one or more sets in one folder
#   tools/make_ktx2.sh all                                  every set the About page loads, desktop and phone
# - Source: the .webp itself (what the page shows today; the bake's PNGs went through a crop/resize and a lossy pack).
# - Flipped top to bottom before encoding: relief-mesh.js decodes with createImageBitmap(imageOrientation: 'flipY')
#   and compressed textures can't be flipped at upload, so the file holds the image already flipped (same UVs).
# - Linear, primaries none (three: NoColorSpace), as relief-mesh.js sets every map today (colorSpace NoColorSpace,
#   raw values into the shader). No --normal-mode (it moves channels).
# - Written to a temp name and moved into place, so a stopped run never leaves a half-written .ktx2.
# Env: Q (UASTC quality 0-4, default 2), Z (zstd level, default 18), KTX (the ktx tool).
set -e
cd "${0:A:h}/.."
KTX=${KTX:-$(command -v ktx || echo ~/.local/ktx-4.4.2/bin/ktx)}
Q=${Q:-2}; Z=${Z:-18}
TMP=$(mktemp -d "${TMPDIR:-/tmp}/ktx2.XXXX"); trap 'rm -rf "$TMP"' EXIT

one() {                                  # one() public/about/coin-normal  ->  public/about/coin-normal.ktx2
  local src=$1.webp out=$1.ktx2 png=$TMP/${1:t}.png
  local mode=$(python3 - "$src" "$png" <<'PY'
import sys
from PIL import Image
im = Image.open(sys.argv[1]); im.load()
im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB').transpose(Image.FLIP_TOP_BOTTOM)
im.save(sys.argv[2], compress_level=1); print(im.mode)
PY
)
  local fmt=R8G8B8_UNORM; [[ $mode == RGBA ]] && fmt=R8G8B8A8_UNORM
  "$KTX" create --format $fmt --assign-tf linear --assign-primaries none --encode uastc --uastc-quality $Q --zstd $Z \
    --generate-mipmap --mipmap-filter box --mipmap-wrap clamp "$png" "$TMP/out.ktx2"
  mv "$TMP/out.ktx2" "$out"; rm -f "$png"
  echo "$out  $(stat -f %z "$src") -> $(stat -f %z "$out")"
}
sets() { local d=$1; shift; for s in "$@"; do for x in '' -normal -shape; do one "$d/$s$x"; done; done; }

COINS=(coin coina1 coina2 coina3 coinb coinb3 coinc1 coinc2 coinc3 coind3 coine2 coine3 coinm)
if [[ $1 == all ]]; then
  sets public/about plaque plaquen $COINS
  sets public/about/phone plaquep $COINS
else
  d=$1; shift; sets "$d" "$@"
fi
