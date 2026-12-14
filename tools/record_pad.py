"""Read a standard Xbox pad on Windows. No access to game processes or networking."""
import argparse
import ctypes as ct
import json
import math
import os
from pathlib import Path
import time

class State(ct.Structure):
    _fields_ = [('packet',ct.c_uint32), ('buttons',ct.c_uint16), ('lt',ct.c_uint8),
                ('rt',ct.c_uint8), ('lx',ct.c_int16), ('ly',ct.c_int16),
                ('rx',ct.c_int16), ('ry',ct.c_int16)]

def sample(s):
    masks = dict(lb=256,rb=512,a=4096,b=8192,X=16384,Y=32768)
    return dict(x=max(-1,s.lx/32767), y=min(1,-s.ly/32767), lt=s.lt/255,
                rt=s.rt/255, **{k:int(bool(s.buttons & mask)) for k,mask in masks.items()})

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--seconds',type=int,choices=range(1,301),metavar='1..300',default=45)
    p.add_argument('--pad',type=int,choices=range(4),default=0)
    args=p.parse_args()
    if os.name!='nt': p.error('Requires Windows and XInput.')
    api=ct.WinDLL('xinput1_4.dll').XInputGetState
    api.argtypes=[ct.c_uint32,ct.POINTER(State)]
    api.restype=ct.c_uint32
    state=State()
    if api(args.pad,ct.byref(state)): p.error('No controller. Check your connection or try --pad 1.')
    print('Recording pad only. Start video, then do one isolated jump as a sync marker. Ctrl+C stops.')
    frames=[]
    start=time.perf_counter()
    try:
        while (elapsed:=time.perf_counter()-start)<args.seconds:
            if api(args.pad,ct.byref(state)):
                print('Pad disconnected. Saving partial take.')
                break
            frames.append(dict(t=round(elapsed,6),c=sample(state)))
            remaining=(math.floor(elapsed*120)+1)/120-(time.perf_counter()-start)
            if remaining>0: time.sleep(remaining)
    except KeyboardInterrupt:
        pass
    if frames:
        folder=Path(__file__).resolve().parent.parent/'captures'
        folder.mkdir(exist_ok=True)
        path=folder/('pad-'+str(time.time_ns())+'.json')
        with path.open('x',encoding='utf-8') as f:
            json.dump(dict(schema='axis-pad-1',frames=frames),f,separators=(',',':'))
        print('Saved',len(frames),'observations in',path)

if __name__=='__main__':main()
