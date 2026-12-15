"""Rebuild the teaching cases with RocketSim 2.2.1. No arena meshes or game needed."""
import json
import math
from pathlib import Path

import RocketSim as rs


def simulate(offset=0, dodge=True):
    config = rs.ArenaConfig()
    config.no_ball_rot = False
    arena = rs.Arena(rs.GameMode.THE_VOID, config=config)
    assert abs(arena.tick_rate - 120) < .001
    car = arena.add_car(rs.Team.BLUE)
    s = rs.CarState()
    s.pos = rs.Vec(0, 0, 530)
    s.vel = rs.Vec(550, 0, 400)
    s.rot_mat = rs.Angle(0, -.5, math.pi).as_rot_mat()
    s.has_jumped = s.has_double_jumped = True
    s.air_time, s.air_time_since_jump = 1.6, 1.4
    s.is_on_ground = False
    s.boost = 70
    car.set_state(s)
    b = rs.BallState()
    b.pos = rs.Vec(65, offset, 800)
    b.vel = rs.Vec(550, 0, 0)
    arena.ball.set_state(b)
    frames = []
    for tick in range(133):
        s, b = car.get_state(), arena.ball.get_state()
        press = dodge and 72 <= tick < 78
        frames.append(dict(p=s.pos.as_tuple(), axes=[tuple(axis) for axis in s.rot_mat.as_tuple()],
                           ball=b.pos.as_tuple(), ballAxes=[tuple(axis) for axis in b.rot_mat.as_tuple()], spin=b.ang_vel.as_tuple(), vel=b.vel.as_tuple(),
                           wheels=sum(s.wheels_with_contact), reset=s.has_flip_reset(),
                           flip=s.has_flipped, press=press))
        car.set_controls(rs.CarControls(jump=press, pitch=-1 if press else 0))
        arena.step(1)
    return frames


def build():
    cases = dict(pop=simulate(), wide=simulate(60), coast=simulate(dodge=False))
    good, wide, coast = cases.values()
    assert all(not rows[0]['reset'] for rows in cases.values())
    assert good[72]['reset'] and good[73]['flip']
    assert not any(f['reset'] or f['flip'] for f in wide)
    assert all(g['press'] == w['press'] for g, w in zip(good, wide))
    assert good[:72] == coast[:72] and not any(f['flip'] for f in coast)
    assert good[117]['vel'][2] > 0 > coast[117]['vel'][2]
    for name, rows in cases.items():
        print(name, 'first reset tick', next((i for i,f in enumerate(rows) if f['reset']),None),
              'peak contacts',max(f['wheels'] for f in rows), 'velocity at tick 117',rows[117]['vel'])
    return cases


if __name__ == '__main__':
    out = Path(__file__).resolve().parents[1] / 'dist' / 'cases.js'
    data = json.loads(json.dumps(build()), parse_float=lambda x: round(float(x), 5))
    out.write_text('const cases=' + json.dumps(data,separators=(',',':')) + ';\n')
