# The spots patch_coin.py mends on each coin (fahmi 26 Nov), traced on the original bake's shaded height and checked
# against his reference. Coordinates ref px (grid px through G for those traced on the height).

def grid_to_ref(k, ox, oy):
    return lambda pts: [((x - ox) / k, (y - oy) / k) for x, y in pts]


# --- Website (coin-b3.png): grid = ref * 1.26700680 + 5 ---------------------------------------------------------------
_G = grid_to_ref(1.26700680, 5, 5)
_c = lambda pts: _G([(x + 100, y + 100) for x, y in pts])         # (traced on the 1000 x 1200 crop from grid (100, 100))
B3_FEATHER = _c([(95, 385), (130, 362), (180, 352), (260, 378), (340, 436), (420, 516), (490, 616), (560, 736),
                 (600, 846), (612, 905), (585, 890), (520, 852), (440, 802), (350, 742), (280, 672), (228, 602),
                 (188, 522), (148, 462), (108, 412)])
B3_NIB = _c([(585, 880), (615, 880), (668, 1012), (640, 1018)])
B3_STAR = _c([(560, 112), (640, 60), (655, 0), (680, 60), (760, 110), (815, 128), (700, 160), (668, 275), (630, 160)])
B3_ROLL = _c([(505, 285), (1000, 275), (1000, 435), (505, 430)])
SPOTS = {
    'coinb3': [
        # 1. the smear round the top left (no part of the drawing: the depth model's lump behind the feather)
        {'kind': 'field', 'zone': _c([(30, 430), (70, 300), (160, 200), (300, 115), (460, 85), (590, 95), (610, 190),
                                      (535, 262), (530, 470), (500, 560), (420, 560), (330, 640), (300, 760), (260, 830),
                                      (160, 960), (60, 1000), (30, 800)]),
         'keep': [B3_FEATHER, B3_NIB, B3_STAR, B3_ROLL], 'keep_pad': 1.5, 'lo': -1e9},
        # 2. the sheet's left edge (faded into the field: the sheet, the frame's left side and the lines' left ends)
        {'kind': 'level', 'outline': [(493, 396), (640, 394), (640, 884), (521, 886), (510, 760), (503, 640), (497, 520)],
         'smooth': False, 'take': [(470, 380), (625, 380), (625, 900), (470, 900)], 'take_soft': 10,
         'probe': [(675, 405), (755, 405), (755, 850), (675, 850)], 'bevel': 1.6, 'over': 5},
        # 3. the stray diagonal across the ink pot's lower left (not in the drawing)
        {'kind': 'mirror', 'cx': 481, 'zone': [(299, 1086), (322, 1100), (362, 1140), (420, 1196), (470, 1228), (505, 1234), (508, 1258),
                                                (440, 1258), (330, 1244), (296, 1236), (286, 1222), (292, 1204), (302, 1194),
                                                (300, 1120)],
         'probe': [(360, 1060), (620, 1060), (620, 1200), (480, 1200)], 'low': 3.0},
    ],
}
