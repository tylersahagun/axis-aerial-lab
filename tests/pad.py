import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from record_pad import State,sample,ct
assert ct.sizeof(State)==16
s=State()
s.buttons=0xF300
s.lx=-32768
s.ly=32767
s.rt=255
assert sample(s)==dict(x=-1,y=-1,rt=1,lt=0,a=1,b=1,X=1,Y=1,lb=1,rb=1)
print('XInput structure and button decoding passed. Synthetic state only.')
from record_pad import save
import tempfile, json, csv
with tempfile.TemporaryDirectory() as folder:
    p=Path(folder)/'take.json'
    frames=[dict(t=i/240,packet=i//2,c={**sample(s),'a':int(i in (4,5,117))}) for i in range(241)]
    stats=save(frames,p,240,True)
    assert abs(stats['observed_hz']-240)<1e-6 and stats['packet_changes']==120
    assert json.loads(p.read_text())['frames']==frames
    rows=list(csv.DictReader(p.with_suffix('.csv').read_text().splitlines()))
    assert [i for i,r in enumerate(rows) if r['jump_edge']=='1']==[4,117]
    print('Timestamp statistics and CSV markers passed.')
