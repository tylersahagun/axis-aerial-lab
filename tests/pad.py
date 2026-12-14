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
