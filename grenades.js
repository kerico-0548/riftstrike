// Arcade throwables. The match host simulates collisions and resolves effects.
(() => {
  'use strict';
  const {sin, cos, abs, hypot, min, max, round, PI} = Math;
  const clamp = (x, a, b) => min(b, max(a, x));
  const kinds = ['frag', 'flash', 'smoke'];
  const fuse = [1.46, 1.16, 1.62], duration = [.48, .29, 9];
  const colors = ['#ff7840', '#ffe381', '#72e1d6'];
  const radius = .096;
  const eye = b => (b.y || 0) + 1.56;
  const size = cloud => 3.35 * min(1, (9 - cloud.life) / .63, cloud.life / 1.04);
  const centerY = cloud => cloud.y + 1.12;
  const disc = (ctx, x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.fill();
  };
  // Only accept a known finish for this model. Never use colours, SVG or URLs from a peer.
  function coating(kind, id) {
    if (typeof id !== 'string' || id.length > 30 || typeof byID === 'undefined' || !Object.hasOwn(byID,id)) return;
    const o = byID[id];
    return o.type === kind && !o.skin?.exclusive ? o : undefined;
  }
  function shell(a,p,x,y,r) {
    const skin = coating(p.kind,p.paint)?.skin;
    const base=skin?.base || '#18212d', accent=skin?.accent || colors[p.id], trim=skin?.trim || '#e5f2fb';
    const premium=skin?.atlas || skin?.franklin;
    if (r<5) {
      disc(a,x,y,r+1,accent);
      disc(a,x,y,r*.82,base);
      disc(a,x-r*.28,y-r*.25,r*.35,trim);
      return;
    }
    // A rotating canister and pull ring at close range. The fuse ring keeps its type colour.
    a.save();a.translate(x,y);a.rotate((fuse[p.id]-p.life)*7.5);a.scale(r,r);
    const w=p.id===0 ? .81 : .59;
    a.fillStyle=base;a.strokeStyle='#05111c';a.lineWidth=.14;
    a.beginPath();a.moveTo(-w*.66,-.66);a.lineTo(w*.66,-.66);a.lineTo(w,-.37);
    a.lineTo(w,.57);a.lineTo(w*.72,.87);a.lineTo(-w*.72,.87);a.lineTo(-w,.57);
    a.lineTo(-w,-.37);a.closePath();a.fill();a.stroke();
    a.fillStyle=accent;a.fillRect(-w,-.33,2*w,.22);a.fillRect(-w,.42,2*w,.13);
    a.fillStyle=trim;a.fillRect(-w*.7,-.63,.13,1.42);a.fillRect(-w*.51,-.89,w*.98,.22);
    a.lineWidth=.095;a.strokeStyle=trim;
    a.beginPath();a.moveTo(-.21,-.95);a.lineTo(.48,-.95);a.lineTo(w+.13,-.29);a.stroke();
    a.beginPath();a.arc(-.46,-.9,.22,0,PI*2);a.stroke();
    a.fillStyle=premium?trim:accent;
    if(premium){
      a.translate(.05,.15);a.rotate(PI/4);a.fillRect(-.18,-.18,.36,.36);
    }else{
      a.fillRect(skin?.pattern%2 ? .1 : -.09,-.015,.15,.38);
      if(p.id===0)a.fillRect(.43,-.015,.12,.38);
    }
    a.restore();
  }
  // Cached layers keep large smoke clouds cheap to draw on touch screens.
  let vapor;
  function smokeSprite() {
    if (vapor) return vapor;
    vapor = document.createElement('canvas');
    vapor.width = vapor.height = 256;
    const ctx = vapor.getContext('2d');
    for (let i = 0; i < 29; i++) {
      const a = i * 2.4, d = i ? 23 + 61 * Math.sqrt(i / 29) : 0;
      const r = i ? 41 + 32 * (.5 + .5 * sin(i * 5)) : 108;
      const x = 128 + d * cos(a), y = 128 + d * sin(a);
      const shade = round(135 + sin(i * 15) * 11 - (y - 128) * .28);
      const rgb = shade + ',' + (shade + 6) + ',' + (shade + 11);
      const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, 'rgba(' + rgb + ',.95)');
      fill.addColorStop(.4, 'rgba(' + rgb + ',.82)');
      fill.addColorStop(1, 'rgba(' + rgb + ',0)');
      disc(ctx, x, y, r, fill);
    }
    return vapor;
  }
  window.Throwable = class Throwable {
    constructor(g) {
      this.g = g;
      this.limitX = g.map.width / 2 - radius;
      this.limitZ = g.map.depth / 2 - radius;
      this.walls = g.map.walls.map(w => ({
        x:w.x, z:w.z, dx:w.w / 2 + radius, dz:w.d / 2 + radius, y:w.h + radius
      }));
      this.reset();
    }
    reset() {
      this.active = [];
      this.clouds = [];
      for (const b of this.g.people) b.blind = 0;
    }
    throw(b, kind, paint) {
      const g = this.g, id = kinds.indexOf(kind), owner = g.people.indexOf(b);
      if (id < 0 || owner < 0 || !b || !(b.hp > 0) || !(b.nades?.[kind] >= 1)
        || b.reload > 0 || b.cool > 0 || g.shopping || g.finished || g.pauseTime > 0 || g.ready > 0
        || g.ops?.bomb.actor === b || !Number.isFinite(b.yaw)) return false;
      const pitch = clamp((b.pitch || 0) + .21, -1.32, 1.34);
      const speed = 16.8 * cos(pitch);
      // Start on the player's axis, so a nearby wall cannot be skipped at spawn.
      const finish = coating(kind, b===g.me ? g.cfg?.eq?.[kind] : paint);
      const item = {id, kind, owner, paint:finish?.id, x:b.x, y:eye(b) - .16, z:b.z,
        vx:sin(b.yaw) * speed, vz:-cos(b.yaw) * speed, vy:16.8 * sin(pitch),
        life:fuse[id], effect:false};
      b.nades[kind]--;
      b.cool = .48;
      b.immune = b.ads = 0;
      this.active.push(item);
      g.emit('grenade', {x:item.x, y:item.y, z:item.z, kind, owner});
      return true;
    }
    solid(x, y, z) {
      if (abs(x) > this.limitX || abs(z) > this.limitZ) return true;
      for (const w of this.walls) {
        if (y < w.y && abs(x - w.x) < w.dx && abs(z - w.z) < w.dz) return true;
      }
      return false;
    }
    advance(p, dt) {
      // Substeps are shorter than the collision diameter even at max throw speed.
      const count = max(1, Math.ceil(dt * 175)), step = dt / count;
      for (let k = 0; k < count; k++) {
        p.vy -= 17.8 * step;
        const x = p.x + p.vx * step, z = p.z + p.vz * step;
        if (this.solid(x, p.y, p.z)) p.vx *= -.51;
        else p.x = x;
        if (this.solid(p.x, p.y, z)) p.vz *= -.51;
        else p.z = z;
        let floor = radius;
        for (const w of this.walls) {
          if (w.y <= p.y && w.y > floor && abs(p.x - w.x) < w.dx && abs(p.z - w.z) < w.dz) floor = w.y;
        }
        p.y += p.vy * step;
        if (p.y < floor) {
          p.y = floor;
          const bounce = p.vy < -.95;
          p.vy = bounce ? -p.vy * .39 : 0;
          const drag = bounce ? .58 : Math.exp(-7 * step);
          p.vx *= drag; p.vz *= drag;
        }
      }
    }
    detonate(p) {
      const g = this.g, src = g.people[p.owner];
      p.effect = true;
      p.life = duration[p.id];
      if (p.id === 2) this.clouds.push(p);
      g.emit(p.id === 0 ? 'pop' : p.kind, {x:p.x, y:p.y, z:p.z, kind:p.kind, owner:p.owner});
      if (p.id === 2 || !src) return;
      for (const b of g.people) {
        if (b.hp <= 0 || b.immune > 0 || (b.team === src.team && (b !== src || p.id !== 1))) continue;
        const dx = p.x - b.x, dz = p.z - b.z;
        const height = p.id === 1 ? eye(b) : (b.y || 0) + .95;
        const dy = p.y - height, d = hypot(dx, dy, dz);
        if (d >= (p.id === 0 ? 6.6 : 14) || g.nav.trace(p, b, p.y, height) < 1) continue;
        if (p.id === 0) {
          const damage = round(114 * min(1, (6.6 - d) / 5.55));
          if (damage > 0) g.damage(b, src, damage, false, 'frag');
        } else {
          const pitch = b.pitch || 0;
          const facing = ((dx * sin(b.yaw) - dz * cos(b.yaw)) * cos(pitch) + dy * sin(pitch)) / max(.001, d);
          const exposure = clamp((facing + .15) / 1.03, .065, 1);
          const seconds = 2.48 * exposure * min(1, (14 - d) / 10);
          if (seconds > .08) b.blind = max(b.blind || 0, seconds);
        }
      }
    }
    tick(dt) {
      if (!(dt > 0)) return;
      for (const b of this.g.people) if (b.blind > 0) b.blind = max(0, b.blind - dt);
      for (let i = this.active.length - 1; i >= 0; i--) {
        const p = this.active[i];
        if (!p.effect) this.advance(p, min(p.life, dt));
        p.life -= dt;
        if (p.life > 0) continue;
        if (!p.effect) {
          const excess = -p.life;
          this.detonate(p);
          p.life -= excess;
          if (p.life > 0) continue;
        }
        this.active.splice(i, 1);
        if (p.id === 2) this.clouds.splice(this.clouds.indexOf(p), 1);
      }
    }
    blocked(a, b) {
      if (!this.clouds.length) return false;
      const dx = b.x - a.x, dz = b.z - a.z, y = eye(a), dy = eye(b) - y;
      const len = max(.001, dx * dx + dy * dy + dz * dz);
      for (const p of this.clouds) {
        const rx = p.x - a.x, ry = centerY(p) - y, rz = p.z - a.z;
        const t = clamp((rx * dx + ry * dy + rz * dz) / len, 0, 1);
        if (hypot(rx - t * dx, ry - t * dy, rz - t * dz) >= size(p)) continue;
        // A cloud on the other side of a solid wall cannot block this lane.
        if (this.g.nav.trace(p, {x:a.x + dx * t, z:a.z + dz * t}, centerY(p), y + dy * t) === 1) return true;
      }
      return false;
    }
    // Flat integer records: kind/phase, centimetres, centiseconds, owner index.
    // Blind timers are sparse pairs. No projectile velocities or player objects on the wire.
    pack() {
      const objects = [], blind = [], paint = [];
      for (const p of this.active) {
        if (p.paint && !p.effect && this.g.people[p.owner]===this.g.me) paint[objects.length/6]=p.paint;
        objects.push(p.id + (p.effect ? 3 : 0), round(p.x*100),
          round(p.y*100), round(p.z*100), max(1, round(100*p.life)), p.owner);
      }
      this.g.people.forEach((b,i) => { if (b.blind > 0) blind.push(i, max(1, round(100 * b.blind))); });
      return paint.length ? [objects,blind,paint] : objects.length || blind.length ? [objects, blind] : null;
    }
    unpack(data) {
      this.reset();
      if (!data || !Array.isArray(data[0]) || !Array.isArray(data[1])) return;
      const [objects, blind, paint] = data;
      for (let i = 0; i + 5 < objects.length; i += 6) {
        const code = objects[i], id = code % 3;
        if (!Number.isInteger(code) || code < 0 || code > 5) continue;
        const p = {id, kind:kinds[id], effect:code >= 3, x:objects[i+1]/100,
          y:objects[i+2]/100, z:objects[i+3]/100, life:objects[i+4]/100, owner:objects[i+5]};
        if (!p.effect) {
          const own = this.g.people[p.owner]===this.g.me;
          p.paint = coating(p.kind,own ? this.g.cfg?.eq?.[p.kind] : paint?.[i/6])?.id;
        }
        this.active.push(p);
        if (code === 5) this.clouds.push(p);
      }
      for (let i = 0; i + 1 < blind.length; i += 2) {
        const b = this.g.people[blind[i]];
        if (b && Number.isInteger(blind[i])) b.blind = clamp(blind[i+1]/100, 0, 2.48);
      }
    }
    draw(a, project, w, h, u, view, fieldOfView) {
      if (!view || (!this.active.length && !(view.blind > 0))) return;
      const fov = fieldOfView || 1.16 - (view.ads || 0) * (view.type === 'sniper' ? .78 : view.type === 'scout' ? .64 : view.type === 'dmr' ? .54 : .34);
      const lens = h / 2 / Math.tan(fov / 2);
      const visibility = (p, y) => this.g.nav.trace(view, p, eye(view), y) === 1;
      a.save();
      for (const p of this.active) {
        if (p.effect && p.id === 2) continue;
        const screen = project(p.x, p.y, p.z);
        if (!screen || !visibility(p, p.y)) continue;
        const [x, y, depth] = screen, col = colors[p.id];
        if (!p.effect) {
          const r = clamp(.14 * lens / depth, 2.4, u * 1.85);
          shell(a,p,x,y,r);
          a.lineWidth = max(1.7, u * .13); a.strokeStyle = col; a.beginPath();
          a.arc(x, y, r + .44 * u, -PI / 2, PI * 2 * p.life / fuse[p.id] - PI / 2);
          a.stroke();
        } else {
          const opacity = min(1, p.life / duration[p.id]), age = 1 - opacity;
          const r = clamp(lens / depth * (.3 + age * 3.2), u * .65, h * 1.3);
          const glow = a.createRadialGradient(x, y, 0, x, y, r);
          glow.addColorStop(0, '#fffce0'); glow.addColorStop(.36, p.id ? '#fffde8' : '#ffae34');
          glow.addColorStop(1, p.id ? '#e5faff00' : '#e2421400');
          a.globalAlpha = opacity; disc(a, x, y, r, glow);
          if (!p.id) for (let i = 0; i < 15; i++) {
            const angle = i * 2.4, s = r * (.78 + .55 * sin(i * 12));
            disc(a, x + s * cos(angle), y + s * sin(angle) + age * age * r * .48,
              max(1, r * .018), '#ffe49c');
          }
          a.globalAlpha = 1;
        }
      }
      for (const p of this.clouds) {
        const cy = centerY(p), radius = size(p);
        if (radius <= 0 || !visibility(p, cy)) continue;
        const distance = hypot(view.x - p.x, eye(view) - cy, view.z - p.z);
        const density = min(1, p.life * 2.8, (9 - p.life) * 5);
        if (distance < radius) {
          a.globalAlpha = density * .995;
          a.fillStyle = '#868e96'; a.fillRect(0, 0, w, h);
          a.globalAlpha = density * .64;
          a.drawImage(smokeSprite(), -.35*w, -.5*h, 1.75*w, 2*h);
        } else {
          const screen = project(p.x, cy, p.z);
          if (!screen) continue;
          const [x, y, depth] = screen;
          const r = min(2.2 * w, radius * lens / depth * 1.36);
          if (x + r < 0 || x - r > w || y + r < 0 || y - r > h) continue;
          a.globalAlpha = density;
          a.drawImage(smokeSprite(), x - r, y - r, r*2, r*2);
          a.drawImage(smokeSprite(), x-r*.96+.06*r*sin(p.life*1.6), y-r*.98, 1.96*r, 1.95*r);
        }
        a.globalAlpha = 1;
      }
      if (view.blind > 0) {
        a.globalAlpha = min(1, view.blind / .83);
        a.fillStyle = '#faffff'; a.fillRect(0, 0, w, h);
      }
      a.restore();
    }
  };
})();
