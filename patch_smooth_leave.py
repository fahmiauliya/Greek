# The v4 metal-to-stone return, applied to a page's hover code (shared by hero-v7-reveal4 and demo-medallion2).
#   1. no hard trim: the strength tapers smoothly to 0 along the oldest 50% of the trail; points are dropped
#      only past the tail, where their strength is already 0 (so dropping them changes nothing on screen)
#   2. an eased, slower fall (fast at first, slowing as it nears stone; about 1.6 s from 1 to 0, also after
#      leaving), and a wider display window (edge 0.30), so areas dissolve through pewter instead of switching
#   3. on leaving, the torch stays where the cursor was and its light on the metal fades with the metal (1.6 s)
# The rise (0.13 s), brush size, hold and breakup stay as they were, so the shine while hovering is unchanged.

FALL_F = 0.99       # with the eased fall dv = -dt/F * (0.35 + 0.65 v), 1 -> 0 takes F * ln(1/0.35)/0.65 = 1.6 s
TAPER = 0.5         # share of the trail length over which the tail fades out

def apply(s):
    def rep(old, new):
        nonlocal s
        k = s.count(old)
        if k != 1: raise SystemExit('patch_smooth_leave: found %d times:\n%s' % (k, old[:140]))
        s = s.replace(old, new)
    rep("  fall: 0.50,              // s, fade-out time of the buffer",
        "  fall: %s,             // s, eased fall (about 1.6 s from metal to stone)" % FALL_F)
    rep("  leaveFall: 0.45,         // s, fade-out after the pointer leaves",
        "  leaveFall: %s,        // s, the same eased fall after the pointer leaves\n  torchFadeOut: 1.6,       // s, the torch's light on the metal fades with the metal, not faster" % FALL_F)
    rep("  edge: 0.14,              // softness of the metal edge",
        "  edge: 0.30,              // softness of the metal edge (wider: areas dissolve through pewter)")
    rep("      v = target > v ? v + (target - v) * riseK : max(target, v - fallStep);",
        "      v = target > v ? v + (target - v) * riseK : max(target, v - fallStep * (0.35 + 0.65 * v));   // eased fall")
    rep("""function trimPath() {
  let len = 0;
  for (let i = path.length - 1; i > 0; i--) {
    len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (len > TUNE.trailLength) { path.splice(0, i); break; }
  }
  if (path.length > MAXP) path.splice(0, path.length - MAXP);
}""", """function trimPath() {
  // no hard cut: the tail's strength is tapered to 0 (pathTaper), so only points beyond it are dropped
  let len = 0;
  for (let i = path.length - 1; i > 0; i--) {
    len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (len > TUNE.trailLength * 1.02) { path.splice(0, i); break; }
  }
  if (path.length > MAXP) path.splice(0, path.length - MAXP);
}
const pathDist = new Float32Array(MAXP);
function pathTaper(i) {                                  // 1 near the head, easing to 0 at the tail
  const L = TUNE.trailLength, a = L * (1 - %s);
  const t = Math.min(Math.max((pathDist[i] - a) / (L - a), 0), 1);
  return 1 - t * t * (3 - 2 * t);
}""" % TAPER)
    rep("    ptsData[i * 4 + 2] = !p.on ? 0 : i === path.length - 1 ? 1 : Math.exp(-(now - p.t) / TUNE.hold);",
        "    ptsData[i * 4 + 2] = (!p.on ? 0 : i === path.length - 1 ? 1 : Math.exp(-(now - p.t) / TUNE.hold)) * pathTaper(i);")
    rep("  for (let i = 0; i < path.length; i++) {\n    const p = path[i];",
        "  pathDist[path.length - 1] = 0;                        // distance along the path from the head\n"
        "  for (let i = path.length - 2; i >= 0; i--) pathDist[i] = pathDist[i + 1] + Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);\n"
        "  for (let i = 0; i < path.length; i++) {\n    const p = path[i];")
    rep("  torch.on += ((pointer.on ? 1 : 0) - torch.on) * (1 - Math.exp(-dt / TUNE.torchFade));",
        "  torch.on += ((pointer.on ? 1 : 0) - torch.on) * (1 - Math.exp(-dt / (pointer.on ? TUNE.torchFade : TUNE.torchFadeOut)));")
    return s
