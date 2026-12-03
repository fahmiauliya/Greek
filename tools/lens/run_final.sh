set -e
cd "$(dirname "$0")"
PY=../bpyenv/bin/python
FR="MODE=front FRAMEW=1000 FRAMEH=1000 CX=500 CY=500 DIA=800 RES=1000 STEP=1 SPP=96 SRC=out GAP=0.03 SAG=30"
B="FILL=25 FRONT=0 KEY=260 FIELD=0.34 POL=0.72 RF=0.5 RP=0.40 KZ=1.8 W1=0.10 BUMP=0.02 NS2=180 N2W=1.0 DIRT=0.25"
env $FR $B OUT=rim-1000.png $PY render_lens.py > log-final.txt 2>&1
echo done > final.done
