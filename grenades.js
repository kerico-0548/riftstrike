// Arcade throwables. The match host simulates collisions and resolves effects.
(() => {
  'use strict';
  const {sin, cos, abs, hypot, min, max, round, PI} = Math;
  const clamp = (x, a, b) => min(b, max(a, x));
  const kinds = ['frag', 'flash', 'smoke'];
  // The short flash arc catches nearby targets; other shells have time to bounce.
  const fuse = [1.38, .57, 1.48], duration = [.62, .31, 13];
  const launch = [20.4, 18.6, 19.8], lob = [.185, .219, .16];
  const fullFlash = 4, smokeRadius = 5, squish = .69;
  const colors = ['#ff7840', '#ffe381', '#72e1d6'];
  const radius = .096;
  const eye = b => (b.y || 0) + 1.56;
  const size = cloud => {
    const age = duration[2] - cloud.life;
    return smokeRadius * clamp(min(.12+age*1.78, cloud.life/.93), 0, 1);
  };
  const centerY = cloud => cloud.y + 1.19;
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
    // Opaque interior with individual shaded lobes. Never rely on overlapping
    // translucent particles to hide a silhouette.
    const core=ctx.createRadialGradient(128,128,0,128,128,123);
    core.addColorStop(0,'#737d84');
    core.addColorStop(.82,'#879097');
    core.addColorStop(1,'#87909700');
    disc(ctx,128,128,123,core);
    for (let i = 0; i < 56; i++) {
      const a = i * 2.4, d = 94 * Math.sqrt(i / 56);
      const r = 28 + 26 * (.5 + .5 * sin(i * 5)) - .112*d;
      const x = 128 + d * cos(a), y = 128 + d * sin(a);
      const shade = round(126 + sin(i * 15) * 16 - (y - 128) * .33);
      const rgb = shade + ',' + (shade + 6) + ',' + (shade + 11);
      const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, 'rgba(' + rgb + ',.91)');
      fill.addColorStop(.46, 'rgba(' + rgb + ',.7)');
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
      this.lead = 0;
      for (const b of this.g.people) b.blind = 0;
    }
    throw(b, kind, paint) {
      const g = this.g, id = kinds.indexOf(kind), owner = g.people.indexOf(b);
      if (id < 0 || owner < 0 || !b || !(b.hp > 0) || !(b.nades?.[kind] >= 1)
        || b.reload > 0 || b.cool > 0 || g.shopping || g.finished || g.pauseTime > 0 || g.ready > 0
        || g.ops?.bomb.actor === b || !Number.isFinite(b.yaw)) return false;
      const pitch = clamp((b.pitch || 0) + lob[id], -1.32, 1.34);
      const speed = launch[id] * cos(pitch);
      // Start on the player's axis, so a nearby wall cannot be skipped at spawn.
      const finish = coating(kind, b===g.me ? g.cfg?.eq?.[kind] : paint);
      const item = {id, kind, owner, paint:finish?.id, x:b.x, y:eye(b) - .16, z:b.z,
        vx:sin(b.yaw) * speed, vz:-cos(b.yaw) * speed, vy:launch[id] * sin(pitch) + .36 * (b.vy || 0),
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
      const count = max(1, Math.ceil(dt * 186)), step = dt / count;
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
        // A direct throw loses momentum on contact instead of sailing through
        // a nearby opponent. The remaining fuse still gives time to move away.
        if (p.vx*p.vx+p.vz*p.vz > 20) {
          for (const b of this.g.people) {
            if (!b.hp || b.team===this.g.people[p.owner].team) continue;
            const dx=b.x-p.x, dz=b.z-p.z, y=p.y-b.y;
            if (dx*dx+dz*dz>.22 || y<0 || y>1.96 || dx*p.vx+dz*p.vz<=0) continue;
            p.vx *= -.12; p.vz *= -.12; p.vy = max(.65, p.vy*.14);
            break;
          }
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
        if (p.id === 0) {
          if (d >= 10.5) continue;
          // Hard cover stops the blast, waist-high cover reduces exposure.
          const visible = g.nav.trace(p,b,p.y,height) === 1;
          const exposed = g.nav.trace(p,b,p.y,eye(b)) === 1;
          if (!visible && !exposed) continue;
          const cover = visible ? (exposed ? 1 : .73) : .32;
          const damage = round(175 * cover * min(1, (10.5 - d) / 6.7));
          if (damage > 0) g.damage(b, src, damage, false, 'frag');
        } else {
          if (d >= 22 || g.nav.trace(p,b,p.y,height) < 1 || this.blocked(b,p,height,p.y)) continue;
          const pitch = b.pitch || 0;
          const facing = ((dx * sin(b.yaw) - dz * cos(b.yaw)) * cos(pitch) + dy * sin(pitch)) / max(.001, d);
          const exposure = clamp((facing + .38) / 1.02, .055, 1);
          // On touch screens a thrower's own flash is less punishing.
          const seconds = (b===src ? 1.2 : fullFlash) * exposure * min(1, (22 - d) / 7);
          if (seconds > .08) {
            b.blind = max(b.blind || 0, seconds);
            if (!b.human) { b.target = null; b.think = .12; }
          }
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
    blocked(a, b, y=eye(a), end=eye(b)) {
      if (!this.clouds.length) return false;
      // Ellipsoid in world space, shared by targeting, HUD and flash occlusion.
      const dx = b.x - a.x, dz = b.z - a.z, dy = (end - y) / squish;
      const len = max(.001, dx * dx + dy * dy + dz * dz);
      for (const p of this.clouds) {
        const rx = p.x - a.x, ry = (centerY(p) - y) / squish, rz = p.z - a.z;
        const t = clamp((rx * dx + ry * dy + rz * dz) / len, 0, 1);
        if (hypot(rx - t * dx, ry - t * dy, rz - t * dz) >= size(p)) continue;
        // A cloud on the other side of a solid wall cannot block this lane.
        if (this.g.nav.trace(p, {x:a.x + dx * t, z:a.z + dz * t}, centerY(p), y + (end-y) * t) === 1) return true;
      }
      return false;
    }
    // The guest advances only visuals between snapshots. Hits, explosions and
    // the lifetime of a cloud remain host decisions.
    interpolate(dt) {
      const step = min(dt, .135 - this.lead);
      if (!(step > 0)) return;
      this.lead += step;
      for (const b of this.g.people) if (b.blind > 0) b.blind = max(0,b.blind-step);
      for (const p of this.active) {
        const t = min(step,p.life);
        if (!p.effect && p.vy !== undefined) this.advance(p,t);
        p.life -= t;
      }
    }
    // Centimetres / centiseconds for state. Only moving shells need velocities.
    pack() {
      const objects = [], blind = [], paint = [], flight = [];
      for (const p of this.active) {
        if (!p.effect) {
          if (p.paint && this.g.people[p.owner]===this.g.me) paint[objects.length/6]=p.paint;
          flight.push(round(p.vx*100),round(p.vy*100),round(p.vz*100));
        }
        objects.push(p.id + (p.effect ? 3 : 0), round(p.x*100),
          round(p.y*100), round(p.z*100), max(1, round(100*p.life)), p.owner);
      }
      this.g.people.forEach((b,i) => { if (b.blind > 0) blind.push(i, max(1, round(100 * b.blind))); });
      return flight.length ? [objects,blind,paint,flight] : objects.length || blind.length ? [objects, blind] : null;
    }
    unpack(data) {
      this.reset();
      if (!data || !Array.isArray(data[0]) || !Array.isArray(data[1])) return;
      const [objects, blind, paint, flight] = data;
      let j=0;
      for (let i = 0; i + 5 < objects.length && i < 180; i += 6) {
        const code = objects[i], id = code % 3;
        if (!Number.isInteger(code) || code < 0 || code > 5) continue;
        const p = {id, kind:kinds[id], effect:code >= 3, x:objects[i+1]/100,
          y:objects[i+2]/100, z:objects[i+3]/100, life:objects[i+4]/100, owner:objects[i+5]};
        if (!Number.isInteger(p.owner) || !this.g.people[p.owner] || !Number.isFinite(p.x+p.y+p.z+p.life)
            || abs(p.x)>this.limitX+.01 || abs(p.z)>this.limitZ+.01 || p.y<0 || p.y>32
            || !(p.life>0) || p.life>(p.effect?duration[id]:fuse[id])) continue;
        if (!p.effect) {
          const own = this.g.people[p.owner]===this.g.me;
          p.paint = coating(p.kind,own ? this.g.cfg?.eq?.[p.kind] : paint?.[i/6])?.id;
          if (Array.isArray(flight)) {
            const vx=flight[j++]/100,vy=flight[j++]/100,vz=flight[j++]/100;
            if (max(abs(vx),abs(vy),abs(vz))<=32) Object.assign(p,{vx,vy,vz});
          }
        }
        this.active.push(p);
        if (code === 5) this.clouds.push(p);
      }
      for (let i = 0; i + 1 < blind.length && i < 20; i += 2) {
        const b = this.g.people[blind[i]];
        if (b && Number.isInteger(blind[i]) && Number.isFinite(blind[i+1])) b.blind = clamp(blind[i+1]/100, 0, fullFlash);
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
          const r = clamp(lens / depth * (.36 + Math.sqrt(age) * (p.id ? 2.8 : 4.2)), u * .65, h * 1.3);
          const glow = a.createRadialGradient(x, y, 0, x, y, r);
          glow.addColorStop(0, p.id || age<.36 ? '#fffce0' : '#bd714c');
          glow.addColorStop(.36, p.id ? '#fffde8' : age<.46 ? '#ffae34' : '#714b3e');
          glow.addColorStop(.59, p.id ? '#f5ffff90' : '#d7491a96');
          glow.addColorStop(1, p.id ? '#e5faff00' : '#4a302c00');
          a.globalAlpha = opacity; disc(a, x, y, r, glow);
          if (!p.id) {
            a.globalAlpha = opacity*opacity;
            a.strokeStyle = '#fff2b5'; a.lineWidth = max(1,r*.019);
            a.beginPath();a.arc(x,y,r*.92,0,PI*2);a.stroke();
            a.lineWidth = max(1,r*.012);
            a.beginPath();
            for (let i = 0; i < 21; i++) {
              const angle = i * 2.4, s = r * (.91 + .48 * sin(i * 12));
              const dx = s*cos(angle), dy = s*sin(angle);
              const fall = age * age * r * .66;
              a.moveTo(x + dx*.79,y + dy*.79 + fall);
              a.lineTo(x + dx,y + dy + fall);
            }
            a.stroke();
          }
          a.globalAlpha = 1;
        }
      }
      for (const p of this.clouds) {
        const cy = centerY(p), radius = size(p);
        if (radius <= 0 || !visibility(p, cy)) continue;
        const distance = hypot(view.x - p.x, (eye(view) - cy)/squish, view.z - p.z);
        const density = min(1, p.life * 6, .68 + (duration[2] - p.life) * 5);
        if (distance < radius) {
          a.globalAlpha = 1;
          a.fillStyle = '#79828b'; a.fillRect(0, 0, w, h);
          a.globalAlpha = .86;
          a.drawImage(smokeSprite(), (-.4+.12*sin(p.life*.71))*w, (-.63+.15*cos(p.life))*h, 1.8*w, 2.3*h);
        } else {
          const screen = project(p.x, cy, p.z);
          if (!screen) continue;
          const [x, y, depth] = screen;
          const r = min(2.2 * w, radius * lens / depth * 1.28);
          const v = r * squish;
          if (x + r < 0 || x - r > w || y + v < 0 || y - v > h) continue;
          a.globalAlpha = density;
          a.drawImage(smokeSprite(), x - r, y - v, r*2, v*2);
          a.globalAlpha = density * .65;
          a.drawImage(smokeSprite(), x-r*.94+.08*r*sin(p.life*1.3), y-v*(.97+.1*cos(p.life)), 1.88*r, 1.9*v);
        }
        a.globalAlpha = 1;
      }
      if (view.blind > 0) {
        const opacity = min(1,view.blind/.69);
        a.globalAlpha = opacity;
        a.fillStyle = '#eef5fa'; a.fillRect(0, 0, w, h);
        // A quiet countdown distinguishes a fully blinded screen from a frozen frame.
        if (view.blind > .2) {
          a.globalAlpha = .75 * opacity;
          a.font='700 '+max(11, u*.94)+'px Rubik,Arial';
          a.textAlign='center';a.textBaseline='middle';a.fillStyle='#455a6d';
          a.fillText('ОСЛЕПЛЕНИЕ  ·  '+view.blind.toFixed(1).replace('.',',')+' С',w/2,h*.33);
          a.fillStyle='#ccd9e1';a.fillRect(w/2-5*u,h*.33+u,10*u,3);
          a.fillStyle='#62798c';a.fillRect(w/2-5*u,h*.33+u,10*u*view.blind/fullFlash,3);
        }
      }
      a.restore();
    }
  };
})();
