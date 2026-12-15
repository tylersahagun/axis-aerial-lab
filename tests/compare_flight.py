"""Controlled comparison in free air, with no arena contacts."""
import json,math,subprocess
from pathlib import Path
import RocketSim as rs

ROOT=Path(__file__).resolve().parents[1]
def compare(mode,roll):
    js="const F=require('./dist/model');console.log(JSON.stringify(F.run('%s',%s)))"%(mode,roll)
    rows=json.loads(subprocess.check_output(['node','-e',js],cwd=ROOT))
    a=rs.Arena(rs.GameMode.THE_VOID)
    car=a.add_car(rs.Team.BLUE,rs.CarConfig.OCTANE)
    q=rows[0]['s']
    s=rs.CarState()
    s.pos=rs.Vec(*q['p'])
    s.vel=rs.Vec(*q['v'])
    s.ang_vel=rs.Vec(*q['w'])
    s.rot_mat=rs.RotMat(*(rs.Vec(*q[d]) for d in ['f','l','u']))
    s.is_on_ground=False
    s.boost=100
    car.set_state(s)
    b=rs.BallState()
    b.pos=rs.Vec(10000,0,0)
    a.ball.set_state(b)
    params=a.get_mutator_config()
    params.boost_used_per_second=0
    a.set_mutator_config(params)
    errors=[]
    for row in rows:
        q,c=row['s'],row['c']
        s=car.get_state()
        dist=lambda a,b:math.dist(a,tuple(b))
        errors.append((dist(q['p'],s.pos),dist(q['v'],s.vel),dist(q['w'],s.ang_vel),dist(q['f'],s.rot_mat.forward),dist(q['u'],s.rot_mat.up)))
        car.set_controls(rs.CarControls(roll=c['lb']-c['b'],pitch=c['y'],yaw=-c['x'],boost=bool(c['rb']),throttle=c['rt']-c['lt']))
        a.step(1)
    worst=tuple(map(max,zip(*errors)))
    print(mode,roll, 'peak position error', round(worst[0],5))
    assert all(err<bound for err,bound in zip(worst,[.15,.05,.001,.001,.001]))
for m in ['orbit','tap','clock']:
    for r in ([0,1,-1] if m=='orbit' else [1,-1]):compare(m,r)
