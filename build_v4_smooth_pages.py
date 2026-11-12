# Builds the two v4 "smooth leave" pages from their v3 sources (which stay as they are):
#   src/hero-v7-reveal4.js  from src/hero-v7-reveal3.js
#   src/demo-medallion2.js  from src/demo-medallion.js
# with patch_smooth_leave.apply (no hard trail cut, eased fall, wider dissolve, torch fades with the metal).
import pathlib, patch_smooth_leave as P
for src, dst, t_old, t_new in (('src/hero-v7-reveal3.js', 'src/hero-v7-reveal4.js', "Greek hero v7 reveal 3", "Greek hero v7 reveal 4"),
                               ('src/demo-medallion.js', 'src/demo-medallion2.js', "Medallion hover demo", "Medallion hover demo 2")):
    s = pathlib.Path(src).read_text(encoding='utf-8')
    assert s.count("document.title = '%s';" % t_old) == 1
    s = s.replace("document.title = '%s';" % t_old, "document.title = '%s';" % t_new)
    s = P.apply(s)
    pathlib.Path(dst).write_text(s, encoding='utf-8')
    print(dst, 'written')
