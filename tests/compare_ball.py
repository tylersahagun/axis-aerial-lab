"""Validate contact-free ball translation and rotation against RocketSim 2.2.1."""
import json
import math
from pathlib import Path
import subprocess
import RocketSim as rs

root = Path(__file__).resolve().parents[1]
config = rs.ArenaConfig()
config.no_ball_rot = False
for spin in [[0,0,0], [0,-6,0], [2,-3,1]]:
    arena = rs.Arena(rs.GameMode.THE_VOID, config=config)
    b = rs.BallState()
    b.pos, b.vel, b.ang_vel = rs.Vec(0,0,950), rs.Vec(750,100,500), rs.Vec(*spin)
    arena.ball.set_state(b)
    js = """const W=require('./dist/world')
    let b=W.ballAt([0,0,950],[750,100,500],%s),rows=[]
    for(let i=0;i<240;i++){b=W.ballStep(b);rows.push(b)}
    console.log(JSON.stringify(rows))""" % spin
    rows = json.loads(subprocess.check_output(['node','-e',js],cwd=root))
    pos = angle = vel = 0
    for row in rows:
        arena.step(1)
        b = arena.ball.get_state()
        pos = max(pos, math.dist(row['p'],tuple(b.pos)))
        vel = max(vel, math.dist(row['v'],tuple(b.vel)))
        for x,y in zip(row['axes'],b.rot_mat.as_tuple()):
            angle = max(angle,math.dist(x,tuple(y)))
    print(spin, 'peak error in position, velocity and basis', pos,vel,angle)
    assert pos < .03 and vel < .03 and angle < .0001
