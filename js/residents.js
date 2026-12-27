// Shops open in the morning. At sundown the lamplighter tends the lane,
// then stays on her doorstep so even the midnight ending is reachable.
import { dist, move, pos, miraPatrol, miraEvening, birdPatrol, birdEvening } from "./world.js";
import { advanceGait, newGait } from "./motion.js";

const schedules = {
  mira: {
    dawn: miraPatrol,
    day: [pos(492,353), pos(538,306), pos(602,332), pos(585,430)],
    dusk: miraEvening,
    night: [pos(570,303)],
  },
  fox: {
    dawn: [pos(1150,492), pos(1262,479), pos(1210,461)],
    day: [pos(1242,473), pos(1171,528), pos(1161,464)],
    dusk: [pos(1155,489), pos(1220,478), pos(1300,465)],
    night: [pos(1192,445)],
  },
  blue: {
    dawn: birdPatrol,
    day: [pos(385,377), pos(527,411), pos(456,487), pos(339,409)],
    dusk: birdEvening,
    night: [pos(284,359)],
  },
};

// Place a newly loaded sleeping resident at home. An in-progress change of
// watch never teleports them, even if the player skips time at the inn.
export function settleResident(actor, sky) {
  actor.gait = newGait();
  actor.watch = sky.phase;
  actor.waypoint = 1;
  actor.wait = actor.id === "fox" ? 1.6 : 0;
  actor.resting = sky.night;
  actor.gait.settle = sky.night ? 1 : 0;
  if (sky.night) Object.assign(actor, schedules[actor.id].night[0]);
  return actor;
}

function advance(game, o, sky, dt) {
  const x = o.x, y = o.y;
  const mira = o.id === "mira", bird = o.id === "blue";
  const route = schedules[o.id][sky.phase];
  if (sky.phase !== o.watch) {
    o.watch = sky.phase;
    o.resting = false;
    o.waypoint = o.wait = 0;
    if (mira) game.miraIdx = game.miraWait = 0;
  }
  const close = dist(o, game.p) <= (mira ? 135 : 128);
  // A directed route reserves its destination across object-list refreshes.
  if (!o.resting && !close && game.target?.id !== o.id) {
    const index = (mira ? game.miraIdx : o.waypoint) % route.length;
    const target = route[index], d = dist(o, target);
    if ((mira ? game.miraWait : o.wait) > 0) {
      if (mira) game.miraWait -= dt;
      else o.wait -= dt;
    } else if (d < 2) {
      o.resting = sky.night;
      o.waypoint = (index + 1) % route.length;
      o.wait = bird ? 1.8 : 2.4;
      if (mira) {
        game.miraIdx = o.waypoint;
        game.miraWait = o.wait;
      }
    } else {
      const pace = bird ? 60 : mira ? 36 : 52;
      const k = Math.min(1, dt * Math.min(pace, 12 + d * 1.8) / d);
      move(game.s.zone, o, (target.x - x) * k, (target.y - y) * k);
    }
  }
  if (advanceGait(o.gait, o.x - x, o.y - y, dt, bird ? 84 : 88, mira ? 23 : 26) && mira)
    game.emit("fx", "step", o, 0);
  const atRest = o.resting && !close ? 1 : 0;
  o.gait.settle += (atRest - o.gait.settle) * (1 - Math.exp(-dt * 5));
  if (close && Math.abs(game.p.x - o.x) > 12) o.gait.face = Math.sign(game.p.x - o.x);
}

export function tickResidents(game, sky, dt) {
  if (game.arena || game.nian) return;
  if (game.mira) advance(game, game.mira, sky, dt);
  if (game.fox) advance(game, game.fox, sky, dt);
  if (game.bird) advance(game, game.bird, sky, dt);
}

// The ring is owned by one visit to a zone. Its clock includes bed skips,
// so prints left before a long rest are gone when Lumi opens the door.
export function snowTrail() {
  return { cursor: 0, marks: Array.from({ length: 36 }, () => ({
    x: 0, y: 0, angle: 0, time: -Infinity,
  })) };
}

export function stepInSnow(trail, p, now) {
  const mark = trail.marks[trail.cursor];
  const angle = Math.atan2(p.vy, p.vx);
  const side = trail.cursor % 2 ? 5 : -5;
  mark.x = p.x - side * Math.sin(angle);
  mark.y = p.y + side * Math.cos(angle);
  mark.angle = angle;
  mark.time = now;
  trail.cursor = (trail.cursor + 1) % trail.marks.length;
}
