"""Read a standard Xbox pad on Windows. No access to game processes or networking."""
import argparse
import csv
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

def save(frames, path, hz, export_csv):
    gaps = [b['t']-a['t'] for a,b in zip(frames, frames[1:])]
    stats = dict(target_hz=hz, observed_hz=len(gaps)/sum(gaps) if sum(gaps) else 0,
                 max_gap_ms=1000*max(gaps, default=0),
                 packet_changes=sum(a['packet']!=b['packet'] for a,b in zip(frames,frames[1:])))
    with path.open('x',encoding='utf-8') as f:
        json.dump(dict(schema='axis-pad-1',frames=frames,stats=stats),f,separators=(',',':'))
    if export_csv:
        with path.with_suffix('.csv').open('x',newline='',encoding='utf-8') as f:
            w=csv.writer(f)
            w.writerow(['seconds','packet','jump_edge',*frames[0]['c']])
            for i,row in enumerate(frames):
                edge=i>0 and row['c']['a'] and not frames[i-1]['c']['a']
                w.writerow([row['t'],row['packet'],int(edge),*row['c'].values()])
    return stats

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--seconds',type=int,choices=range(1,301),metavar='1..300',default=45)
    p.add_argument('--pad',type=int,choices=range(4),default=0)
    p.add_argument('--hz',type=int,choices=(120,240),default=240,help='Target polls per second')
    p.add_argument('--csv',action='store_true',help='Also save a spreadsheet-friendly copy')
    args=p.parse_args()
    if os.name!='nt': p.error('Requires Windows and XInput.')
    api=ct.WinDLL('xinput1_4.dll').XInputGetState
    api.argtypes=[ct.c_uint32,ct.POINTER(State)]
    api.restype=ct.c_uint32
    state=State()
    if api(args.pad,ct.byref(state)): p.error('No controller. Check your connection or try --pad 1.')
    print('Recording pad only. Start video. Make isolated single jumps at the beginning and end. Ctrl+C stops.')
    frames=[]
    start=time.perf_counter()
    try:
        while (elapsed:=time.perf_counter()-start)<args.seconds:
            if api(args.pad,ct.byref(state)):
                print('Pad disconnected. Saving partial take.')
                break
            elapsed=time.perf_counter()-start
            frames.append(dict(t=round(elapsed,6),packet=state.packet,c=sample(state)))
            remaining=(math.floor(elapsed*args.hz)+1)/args.hz-(time.perf_counter()-start)
            if remaining>0: time.sleep(remaining)
    except KeyboardInterrupt:
        pass
    if frames:
        folder=Path(__file__).resolve().parent.parent/'captures'
        folder.mkdir(exist_ok=True)
        path=folder/('pad-'+str(time.time_ns())+'.json')
        stats=save(frames,path,args.hz,args.csv)
        print('Saved',len(frames),'observations in',path)
        print('{observed_hz:.1f} polls/s, longest gap {max_gap_ms:.1f} ms'.format(**stats))

if __name__=='__main__':main()
