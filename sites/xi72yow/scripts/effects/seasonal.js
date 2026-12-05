import { isDevHost } from "../season.js";

export function startSeasonalEffects(el, { season, slime }) {
  let canvas = document.createElement("canvas");
  let w = el.offsetWidth, h = el.offsetHeight;
  canvas.width = w; canvas.height = h;
  canvas.style.width = "100%"; canvas.style.height = "100%";
  el.appendChild(canvas);
  let ctx = canvas.getContext("2d");
  const isDev = isDevHost;

  // ---- WINTER: subtle snow ----
  // Full snow for winter
  let snowCount = Math.floor(w / 40);
  let snow = [];
  for (let i = 0; i < snowCount; i++) {
    snow.push({ x: Math.random()*w, y: -(Math.random()*800+20), r: Math.random()*5+2, speed: Math.random()*0.5+0.5, amp: Math.random(), wl: Math.random()*100+200 });
  }
  // Subtle snow for newyear background
  let snowLiteCount = Math.floor(w / 80);
  let snowLite = [];
  for (let i = 0; i < snowLiteCount; i++) {
    snowLite.push({ x: Math.random()*w, y: -(Math.random()*800+20), r: Math.random()*3+1, speed: Math.random()*0.3+0.3, amp: Math.random()*0.5, wl: Math.random()*100+200 });
  }
  function drawSnowFlakes(flakes, opacity) {
    for (let i = 0; i < flakes.length; i++) {
      let f = flakes[i];
      f.y += f.speed; f.x += f.amp * Math.sin(f.y*2*Math.PI/f.wl);
      if (f.y > h) { f.y = -(Math.random()*200+20); f.x = Math.random()*w; }
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      ctx.fillStyle = "rgba(255,255,255,"+opacity+")"; ctx.fill();
    }
  }
  function drawSnow() { drawSnowFlakes(snow, 0.8); }
  function drawSnowLite() { drawSnowFlakes(snowLite, 0.5); }

  // ---- NEW YEAR: fireworks ----
  let rockets = [];
  let sparks = [];
  let fwColors = ["#ff3366","#ffbb00","#33ccff","#ff6600","#cc33ff","#00ff88"];
  let lastRocket = 0;
  function spawnRocket() {
    let tx = Math.random()*w*0.6+w*0.2;
    let ty = Math.random()*h*0.3+h*0.1;
    // start from bottom with random horizontal offset, creating an angled trajectory
    let sx = tx + (Math.random()-0.5)*w*0.4;
    let sy = h;
    let dx = tx-sx, dy = ty-sy;
    let dist = Math.sqrt(dx*dx+dy*dy) || 1;
    let spd = 3+Math.random()*2;
    rockets.push({ x: sx, y: sy, tx: tx, ty: ty, vx: dx/dist*spd, vy: dy/dist*spd, color: fwColors[Math.floor(Math.random()*fwColors.length)], trail: [] });
  }
  function drawFireworks() {
    // subtle snow in background during new year
    drawSnowLite();
    let t = Date.now();
    if (t - lastRocket > 600 + Math.random()*800) { spawnRocket(); lastRocket = t; }
    // rockets
    for (let i = rockets.length-1; i >= 0; i--) {
      let r = rockets[i];
      r.trail.push({x:r.x,y:r.y,a:1});
      r.x += r.vx; r.y += r.vy;
      // trail
      for (let j = r.trail.length-1; j >= 0; j--) {
        r.trail[j].a -= 0.04;
        if (r.trail[j].a <= 0) { r.trail.splice(j,1); continue; }
        ctx.beginPath(); ctx.arc(r.trail[j].x,r.trail[j].y,1.5,0,Math.PI*2);
        ctx.fillStyle = "rgba(255,255,255,"+r.trail[j].a+")"; ctx.fill();
      }
      // head
      ctx.beginPath(); ctx.arc(r.x,r.y,2,0,Math.PI*2);
      ctx.fillStyle = r.color; ctx.fill();
      // explode when close to target
      let ddx = r.x-r.tx, ddy = r.y-r.ty;
      if (Math.sqrt(ddx*ddx+ddy*ddy) < 10) {
        for (let s = 0; s < 40+Math.random()*20; s++) {
          let angle = Math.random()*Math.PI*2;
          let vel = 1+Math.random()*3;
          sparks.push({ x:r.x, y:r.y, vx:Math.cos(angle)*vel, vy:Math.sin(angle)*vel, a:1, color:r.color, gravity:0.03+Math.random()*0.02 });
        }
        rockets.splice(i,1);
      }
    }
    // sparks
    for (let i = sparks.length-1; i >= 0; i--) {
      let s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += s.gravity; s.a -= 0.012;
      if (s.a <= 0) { sparks.splice(i,1); continue; }
      ctx.beginPath(); ctx.arc(s.x,s.y,1.5,0,Math.PI*2);
      ctx.globalAlpha = s.a; ctx.fillStyle = s.color; ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  // ---- SPRING: cherry blossom petals (physics-based) ----
  let petalCount = Math.floor(w / 50);
  let petals = [];
  let petalColors = ["rgba(255,183,197,0.7)","rgba(255,150,170,0.6)","rgba(255,200,210,0.8)","rgba(255,130,160,0.5)"];
  for (let i = 0; i < petalCount; i++) {
    let pr = Math.random()*4+3;
    petals.push({
      x: Math.random()*w, y: -(Math.random()*800+20),
      vx: 0, vy: 0,
      r: pr, mass: pr*pr*0.01,
      rot: Math.random()*Math.PI*2,
      rotSpeed: 0.01+Math.random()*0.02,
      wobble: Math.random()*Math.PI*2,
      wobbleSpeed: 0.02+Math.random()*0.02,
      color: petalColors[Math.floor(Math.random()*petalColors.length)]
    });
  }
  // wind gust system — localized streaks
  let gusts = [];
  let lastGust = 0;
  let gustInterval = 2000 + Math.random()*3000;
  let GUST_DEBUG = isDev;
  function spawnGust() {
    let angle = Math.random()*Math.PI*2;
    let strength = 0.05 + Math.random()*0.12;
    let gw = w*0.08 + Math.random()*w*0.4;
    let diag = Math.sqrt(w*w+h*h);
    let waveSpeed = 1.5 + Math.random()*2.5;
    let waveWidth = 80 + Math.random()*200;
    // spawn origin: offset back from a random canvas point so wave enters from outside
    let cx = Math.random()*w;
    let cy = Math.random()*h;
    let startOffset = -diag*0.6;
    gusts.push({
      cx: cx, cy: cy, gw: gw, angle: angle,
      dirX: Math.cos(angle), dirY: Math.sin(angle),
      fx: Math.cos(angle)*strength,
      fy: Math.sin(angle)*strength,
      wavePos: startOffset, waveSpeed: waveSpeed, waveWidth: waveWidth,
      life: 0, duration: 8000+Math.random()*12000,
      peak: 0.2+Math.random()*0.5
    });
    gustInterval = 5000 + Math.random()*7000;
    lastGust = Date.now();
  }
  function updateGusts() {
    let now = Date.now();
    if (now - lastGust > gustInterval) spawnGust();
    for (let i = gusts.length-1; i >= 0; i--) {
      let g = gusts[i];
      g.life += 16;
      g.wavePos += g.waveSpeed;
      if (g.life > g.duration) { gusts.splice(i,1); continue; }
      let t = g.life / g.duration;
      let envelope = t < g.peak ? t/g.peak : (1-t)/(1-g.peak);
      g._envelope = envelope*envelope*(3-2*envelope);
    }
  }
  function getGustAt(px, py) {
    let wx = 0, wy = 0;
    for (let i = 0; i < gusts.length; i++) {
      let g = gusts[i];
      let dx = px - g.cx, dy = py - g.cy;
      // perpendicular distance (across the streak)
      let perpDist = Math.abs(-g.dirY*dx + g.dirX*dy);
      let half = g.gw*0.5;
      if (perpDist > half) continue;
      let crossFalloff = 1 - (perpDist/half)*(perpDist/half);
      // along-direction distance relative to wave front
      let alongDist = g.dirX*dx + g.dirY*dy;
      let waveDelta = alongDist - g.wavePos;
      let hw = g.waveWidth*0.5;
      if (Math.abs(waveDelta) > hw) continue;
      let waveFalloff = 1 - (waveDelta/hw)*(waveDelta/hw);
      let f = g._envelope * crossFalloff * waveFalloff;
      wx += g.fx * f;
      wy += g.fy * f;
    }
    return { x: wx, y: wy };
  }
  function drawGustDebug() {
    if (!GUST_DEBUG) return;
    for (let i = 0; i < gusts.length; i++) {
      let g = gusts[i];
      let env = g._envelope || 0;
      if (env < 0.01) continue;
      let half = g.gw*0.5;
      let hw = g.waveWidth*0.5;
      ctx.save();
      // translate to wave front center
      let waveCx = g.cx + g.dirX*g.wavePos;
      let waveCy = g.cy + g.dirY*g.wavePos;
      ctx.translate(waveCx, waveCy);
      ctx.rotate(g.angle - Math.PI*0.5);
      // cross gradient (perpendicular falloff)
      let a = env*0.15;
      let grad = ctx.createLinearGradient(-half,0,half,0);
      grad.addColorStop(0,"rgba(255,255,255,0)");
      grad.addColorStop(0.25,"rgba(255,255,200,"+a+")");
      grad.addColorStop(0.5,"rgba(255,255,200,"+a*1.5+")");
      grad.addColorStop(0.75,"rgba(255,255,200,"+a+")");
      grad.addColorStop(1,"rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(-half, -hw, g.gw, g.waveWidth);
      // direction arrow
      ctx.strokeStyle = "rgba(255,255,100,"+(env*0.4)+")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(0, 30);
      ctx.moveTo(0, 30);
      ctx.lineTo(-8, 18);
      ctx.moveTo(0, 30);
      ctx.lineTo(8, 18);
      ctx.stroke();
      ctx.restore();
    }
  }
  function drawPetals() {
    updateGusts();
    drawGustDebug();
    for (let i = 0; i < petals.length; i++) {
      let p = petals[i];
      let wind = getGustAt(p.x, p.y);
      let gravity = 0.0008 + p.mass*0.02;
      p.wobble += p.wobbleSpeed;
      let projectedArea = 0.5 + 0.5*Math.abs(Math.cos(p.rot));
      let drag = 0.04 * projectedArea;
      p.vy += gravity;
      p.vx += wind.x * (0.8+Math.random()*0.4) * projectedArea;
      p.vy += wind.y * (0.8+Math.random()*0.4) * projectedArea;
      p.vx += Math.sin(p.wobble)*0.01;
      p.vx *= (1 - drag);
      p.vy *= (1 - drag*0.5);
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotSpeed + p.vx*0.02;
      if (p.y > h+10) { p.y = -(Math.random()*200+20); p.x = Math.random()*w; p.vx = 0; p.vy = 0; }
      if (p.x < -20) p.x = w+20;
      if (p.x > w+20) p.x = -20;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.moveTo(0,-p.r);
      ctx.bezierCurveTo(p.r*0.8,-p.r*0.3, p.r*0.6,p.r*0.5, 0,p.r);
      ctx.bezierCurveTo(-p.r*0.6,p.r*0.5, -p.r*0.8,-p.r*0.3, 0,-p.r);
      ctx.fillStyle = p.color; ctx.fill();
      ctx.restore();
    }
  }

  // ---- SPRING: grass tufts ----
  let grassGlowColors = ["175,0,105","255,187,0","51,204,255","0,255,136","204,51,255"];
  function randDarkGreen() {
    let hue = 100 + Math.random() * 40;
    let sat = 15 + Math.random() * 20;
    let lit = 6 + Math.random() * 8;
    return "hsl(" + hue + "," + sat + "%," + lit + "%)";
  }
  let grassGrowStart = 0;
  let grassStarted = false;
  let tufts = [];
  let tuftCount = 4 + Math.floor(Math.random() * 3); // 4-6 tufts
  for (let t = 0; t < tuftCount; t++) {
    let cx = Math.random() * w * 0.9 + w * 0.05;
    let bladeCount = 6 + Math.floor(Math.random() * 8); // 6-13 blades per tuft
    let tuftDelay = t * 2500 + Math.random() * 1500;
    let glowCol = grassGlowColors[Math.floor(Math.random() * grassGlowColors.length)];
    for (let b = 0; b < bladeCount; b++) {
      let spread = 25 + Math.random() * 15;
      tufts.push({
        x: cx + (Math.random() - 0.5) * spread,
        height: 25 + Math.random() * 55,
        width: 3 + Math.random() * 4,
        lean: (b / bladeCount - 0.5) * 0.8 + (Math.random() - 0.5) * 0.3,
        curve: 0.3 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.01,
        color: randDarkGreen(),
        hasGlow: Math.random() < 0.25,
        glowColor: glowCol,
        glowPhase: Math.random() * Math.PI * 2,
        glowSpeed: 0.01 + Math.random() * 0.015,
        growDelay: tuftDelay + b * 300 + Math.random() * 200
      });
    }
  }
  // start grass growth when footer becomes visible
  let footerEl = document.querySelector("footer");
  if (footerEl) {
    let grassObs = new IntersectionObserver(function(entries) {
      if (entries[0].isIntersecting && !grassStarted) {
        grassStarted = true;
        grassGrowStart = Date.now();
        grassObs.disconnect();
      }
    }, { threshold: 0.1 });
    grassObs.observe(footerEl);
  }

  function drawGrass() {
    if (!grassStarted) return;
    let elapsed = Date.now() - grassGrowStart;

    for (let i = 0; i < tufts.length; i++) {
      let g = tufts[i];
      let bladeElapsed = elapsed - g.growDelay;
      if (bladeElapsed <= 0) continue;
      let growFactor = Math.min(1, bladeElapsed / 3000);
      growFactor = 1 - Math.pow(1 - growFactor, 3);

      g.phase += g.swaySpeed;
      let sway = Math.sin(g.phase) * 5 + g.lean * g.height;
      let gh = g.height * growFactor;
      let cpx = g.x + sway * g.curve;
      let cpy = h - gh * 0.5;
      let tipx = g.x + sway;
      let tipy = h - gh;

      ctx.beginPath();
      ctx.moveTo(g.x - g.width * 0.4, h);
      ctx.bezierCurveTo(
        g.x - g.width * 0.5, h - gh * 0.3,
        cpx - g.width * 0.4, h - gh * 0.6,
        tipx, tipy
      );
      ctx.bezierCurveTo(
        cpx + g.width * 0.4, h - gh * 0.6,
        g.x + g.width * 0.5, h - gh * 0.3,
        g.x + g.width * 0.4, h
      );
      ctx.fillStyle = g.color;
      ctx.fill();

      if (g.hasGlow && growFactor > 0.5) {
        g.glowPhase += g.glowSpeed;
        let glowA = (Math.sin(g.glowPhase) + 1) / 2 * 0.4 + 0.1;
        let gr = ctx.createRadialGradient(tipx, tipy, 0, tipx, tipy, 12);
        gr.addColorStop(0, "rgba(" + g.glowColor + "," + glowA + ")");
        gr.addColorStop(1, "rgba(" + g.glowColor + ",0)");
        ctx.beginPath();
        ctx.arc(tipx, tipy, 12, 0, Math.PI * 2);
        ctx.fillStyle = gr;
        ctx.fill();
      }
    }
  }


  // ---- SUMMER: fireflies ----
  // females: dark, slow wanderers. males: glowing, swarm the nearest female
  // and occasionally gather into the logo silhouette (creepy smile).
  let maleCount = Math.floor(w / 26);
  let femaleCount = Math.max(2, Math.floor(w / 380));
  let males = [], females = [];
  function mkFly() {
    return { x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-0.5)*0.5, vy: (Math.random()-0.5)*0.5, phase: Math.random()*Math.PI*2, pulseSpeed: 0.02+Math.random()*0.03, r: Math.random()*1.6+1.3, heading: Math.random()*Math.PI*2, turn: 0, smile: null, dancing: false };
  }
  for (let i = 0; i < maleCount; i++) males.push(mkFly());
  for (let i = 0; i < femaleCount; i++) { let fm = mkFly(); fm.r = Math.random()*1.2+1.4; fm.vx *= 0.4; fm.vy *= 0.4; females.push(fm); }

  // logo silhouette sample points (centered, normalized to a unit box), loaded from the footer logo
  let smilePts = null;
  (function loadSmile() {
    let img = new Image();
    img.onload = function() {
      let S = 180, oc = document.createElement("canvas"); oc.width = S; oc.height = S;
      let octx = oc.getContext("2d");
      octx.drawImage(img, 0, 0, S, S);
      let data;
      try { data = octx.getImageData(0,0,S,S).data; } catch(e) { return; }
      let raw = [], minX = 1, minY = 1, maxX = 0, maxY = 0;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (data[(y*S+x)*4+3] > 128) {
          let nx = x/S, ny = y/S;
          raw.push([nx, ny]);
          if (nx < minX) minX = nx; if (nx > maxX) maxX = nx;
          if (ny < minY) minY = ny; if (ny > maxY) maxY = ny;
        }
      }
      if (!raw.length) return;
      let bs = Math.max(maxX-minX, maxY-minY) || 1, cxn = (minX+maxX)/2, cyn = (minY+maxY)/2;
      let pts = [];
      for (let k = 0; k < raw.length; k++) pts.push([(raw[k][0]-cxn)/bs, (raw[k][1]-cyn)/bs]);
      smilePts = pts;
    };
    img.src = "/assets/logo_ani.svg";
  })();

  // gathering event state machine
  let gather = false, gatherStart = 0;
  let nextGather = Date.now() + 20000 + Math.random()*3000;
  let GATHER_FORM = 5000, GATHER_HOLD = 7000, GATHER_RELEASE = 3200;
  function assignSmile() {
    if (!smilePts) return false;
    // fixed, small, near the top edge — on the eyes of the creepy face in the hero background
    let sz = Math.min(w, h) * 0.32;
    let cx = w*0.5, cy = h*0.15;
    for (let i = 0; i < males.length; i++) {
      let p = smilePts[Math.floor(Math.random()*smilePts.length)];
      males[i].smile = { x: cx + p[0]*sz, y: cy + p[1]*sz };
      males[i].dancing = false;
    }
    return true;
  }
  if (isDev) window.__smile = function() { nextGather = Date.now(); };

  // pick the next dance figure; starts at the male's current relative position for a seamless transition
  function startDanceMove(m) {
    let f = m.danceFemale, rx = m.x-f.x, ry = m.y-f.y;
    m.moveR = Math.sqrt(rx*rx+ry*ry) || 1;
    m.moveTheta = Math.atan2(ry, rx);
    m.moveDir = Math.random()<0.5 ? 1 : -1;
    m.moveP = 0;
    let r = Math.random();
    if (r < 0.18) { m.moveType = "circle"; m.moveR2 = 26+Math.random()*18; m.moveDur = 380+Math.random()*180; }
    else if (r < 0.36) { m.moveType = "arc"; m.moveR2 = 26+Math.random()*18; m.moveDur = 280+Math.random()*140; }
    else if (r < 0.54) { m.moveType = "tiny"; m.moveR2 = 12+Math.random()*6; m.moveDur = 240+Math.random()*120; }
    else if (r < 0.72) { m.moveType = "swoop"; m.moveDur = 280+Math.random()*120; }
    else if (r < 0.88) { m.moveType = "pendulum"; m.moveDur = 300+Math.random()*140; }
    else { m.moveType = "hover"; m.moveDur = 150+Math.random()*100; }
    m.moveDp = 1/m.moveDur;
  }
  // eased target offset around the female for the current figure (s = smoothstep(moveP))
  function danceTarget(m, s) {
    let f = m.danceFemale, ox, oy;
    if (m.moveType === "swoop") {
      let x0 = Math.cos(m.moveTheta)*m.moveR, y0 = Math.sin(m.moveTheta)*m.moveR;
      ox = x0*(1-2*s); oy = y0*(1-2*s); // straight across, through the female
    } else if (m.moveType === "pendulum") {
      let rp = m.moveR*(1-Math.sin(Math.PI*s)); // in toward her and back out
      ox = Math.cos(m.moveTheta)*rp; oy = Math.sin(m.moveTheta)*rp;
    } else if (m.moveType === "hover") {
      ox = Math.cos(m.moveTheta)*m.moveR; oy = Math.sin(m.moveTheta)*m.moveR;
    } else {
      let sweep = m.moveType === "arc" ? Math.PI : Math.PI*2;
      let th = m.moveTheta + m.moveDir*sweep*s;
      let rr = m.moveR + (m.moveR2-m.moveR)*s;
      ox = Math.cos(th)*rr; oy = Math.sin(th)*rr;
    }
    return { x: f.x+ox, y: f.y+oy };
  }

  function drawFireflies() {
    let t = Date.now();
    // schedule + advance the gathering event
    // only gather while the hero is in view (smile sits where the bg face is)
    if (!gather && t > nextGather && smilePts) {
      if (window.scrollY < window.innerHeight*0.6) { if (assignSmile()) { gather = true; gatherStart = t; } }
      else nextGather = t + 5000;
    }
    let gx = 0;
    if (gather) {
      let el = t - gatherStart;
      if (el < GATHER_FORM) gx = el / GATHER_FORM;
      else if (el < GATHER_FORM + GATHER_HOLD) gx = 1;
      else if (el < GATHER_FORM + GATHER_HOLD + GATHER_RELEASE) gx = 1 - (el - GATHER_FORM - GATHER_HOLD) / GATHER_RELEASE;
      else { gather = false; for (let i = 0; i < males.length; i++) males[i].smile = null; nextGather = t + 60000 + Math.random()*60000; }
    }

    // females: dark, slow wanderers covering the whole screen (heading-based, no center bias)
    for (let i = 0; i < females.length; i++) {
      let f = females[i];
      f.turn += (Math.random()-0.5)*0.006; f.turn *= 0.94; f.heading += f.turn;
      f.vx += Math.cos(f.heading)*0.004; f.vy += Math.sin(f.heading)*0.004;
      f.vx *= 0.97; f.vy *= 0.97;
      f.x += f.vx; f.y += f.vy;
      if (f.x < -10) f.x = w+10; if (f.x > w+10) f.x = -10;
      if (f.y < -10) f.y = h+10; if (f.y > h+10) f.y = -10;
      // females never glow, only dark bodies
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      ctx.fillStyle = "rgba(86,92,64,0.5)"; ctx.fill();
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r*0.55,0,Math.PI*2);
      ctx.fillStyle = "rgba(150,160,108,0.35)"; ctx.fill();
    }

    // males: wander the whole screen; sometimes dance a glowing circle around a nearby female;
    // gently drift into the smile during a gathering
    let ge = gx*gx*(3-2*gx); // smoothstep so the gathering eases in/out of the random flight
    for (let i = 0; i < males.length; i++) {
      let m = males[i];
      let danceGlow = 0;
      // base: free curving wander ALWAYS runs (never a straight line); only dampened, never replaced
      m.turn += (Math.random()-0.5)*0.008; m.turn *= 0.94; m.heading += m.turn;
      let wmul = m.smile ? (1 - 0.45*ge) : 1;
      let ax = Math.cos(m.heading)*0.005*wmul;
      let ay = Math.sin(m.heading)*0.005*wmul;
      if (m.dancing) {
        // choreographed dance: a queue of distinct figures, each eased, overlaid on the wander
        m.danceTimer++;
        if (m.moveP >= 1) {
          if (m.movesLeft <= 0) m.dancing = false;
          else { m.movesLeft--; startDanceMove(m); }
        }
        if (m.dancing) {
          m.moveP += m.moveDp; if (m.moveP > 1) m.moveP = 1;
          let s = m.moveP*m.moveP*(3-2*m.moveP);
          let dt = danceTarget(m, s);
          ax += (dt.x-m.x)*0.012; ay += (dt.y-m.y)*0.012;
          danceGlow = 0.4 * Math.min(1, m.danceTimer/60);
          if (m.movesLeft <= 0) danceGlow *= (1-s); // fade out over the last figure
        }
      } else if (ge === 0 && Math.random() < 0.001) {
        // occasionally start a dance around a nearby female (not during a gathering)
        let nf = null, nd = 80*80;
        for (let j = 0; j < females.length; j++) {
          let ndx = females[j].x-m.x, ndy = females[j].y-m.y, d2 = ndx*ndx+ndy*ndy;
          if (d2 < nd) { nd = d2; nf = females[j]; }
        }
        if (nf) { m.dancing = true; m.danceFemale = nf; m.danceTimer = 0; m.movesLeft = 2 + Math.floor(Math.random()*4); m.moveP = 1; m.pink = Math.random() < 0.12; }
      }
      // smile "arrive" pull added ON TOP of the wander (overlay, not replace): cruise + ease to a stop, no distance yank
      if (m.smile && ge > 0) {
        let dsx = m.smile.x-m.x, dsy = m.smile.y-m.y, dsd = Math.sqrt(dsx*dsx+dsy*dsy) || 1;
        let slow = dsd < 140 ? dsd/140 : 1;
        let dvx = dsx/dsd*2.2*slow, dvy = dsy/dsd*2.2*slow;
        ax += (dvx-m.vx)*0.04*ge; ay += (dvy-m.vy)*0.04*ge;
      }
      // faint shimmer so nothing fully freezes (tiny, stays calm)
      ax += (Math.random()-0.5)*0.005; ay += (Math.random()-0.5)*0.005;
      m.vx += ax; m.vy += ay;
      m.vx *= 0.99; m.vy *= 0.99;
      let sp = Math.sqrt(m.vx*m.vx+m.vy*m.vy);
      if (sp > 2.4) { m.vx = m.vx/sp*2.4; m.vy = m.vy/sp*2.4; }
      m.x += m.vx; m.y += m.vy;
      if (m.x < -10) m.x = w+10; if (m.x > w+10) m.x = -10;
      if (m.y < -10) m.y = h+10; if (m.y > h+10) m.y = -10;
      // individual pulse, brighter while dancing, blending into a synchronized unison flash while held
      m.phase += m.pulseSpeed;
      let indGlow = (Math.sin(m.phase)+1)/2 * 0.6 + 0.1 + danceGlow;
      let syncGlow = (Math.sin(t*0.005)+1)/2 * 0.7 + 0.25;
      let glow = indGlow*(1-ge) + syncGlow*ge;
      // rare pink tint while dancing
      let pk = (m.dancing && m.pink) ? Math.min(1, danceGlow/0.4) : 0;
      let or = (180+75*pk)|0, og = (255-165*pk)|0, ob = (80+110*pk)|0;
      let cr = (200+55*pk)|0, cg = (255-145*pk)|0, cb = (100+100*pk)|0;
      let grad = ctx.createRadialGradient(m.x,m.y,0,m.x,m.y,m.r*6);
      grad.addColorStop(0,"rgba("+or+","+og+","+ob+","+glow*0.3+")");
      grad.addColorStop(1,"rgba("+or+","+og+","+ob+",0)");
      ctx.beginPath(); ctx.arc(m.x,m.y,m.r*6,0,Math.PI*2);
      ctx.fillStyle = grad; ctx.fill();
      ctx.beginPath(); ctx.arc(m.x,m.y,m.r,0,Math.PI*2);
      ctx.fillStyle = "rgba("+cr+","+cg+","+cb+","+Math.min(glow,1)+")"; ctx.fill();
    }
  }

  // ---- AUTUMN: falling leaves ----
  let leafCount = Math.floor(w / 60);
  let leaves = [];
  let leafColors = ["#c0392b","#e67e22","#d4a017","#b5651d","#cc5500","#8B4513"];
  for (let i = 0; i < leafCount; i++) {
    leaves.push({ x: Math.random()*w, y: -(Math.random()*800+20), r: Math.random()*5+4, speed: Math.random()*0.4+0.3, drift: Math.random()*1.5-0.5, wobble: Math.random()*Math.PI*2, wobbleSpeed: 0.015+Math.random()*0.015, rot: Math.random()*Math.PI*2, rotSpeed: 0.008+Math.random()*0.015, color: leafColors[Math.floor(Math.random()*leafColors.length)] });
  }
  function drawLeaves() {
    for (let i = 0; i < leaves.length; i++) {
      let l = leaves[i];
      l.y += l.speed; l.wobble += l.wobbleSpeed;
      l.x += l.drift*0.3 + Math.sin(l.wobble)*1.2;
      l.rot += l.rotSpeed;
      if (l.y > h+10) { l.y = -(Math.random()*200+20); l.x = Math.random()*w; }
      ctx.save(); ctx.translate(l.x,l.y); ctx.rotate(l.rot);
      ctx.beginPath();
      // leaf shape
      ctx.moveTo(0,-l.r);
      ctx.bezierCurveTo(l.r*1.2,-l.r*0.5, l.r*0.8,l.r*0.5, 0,l.r);
      ctx.bezierCurveTo(-l.r*0.8,l.r*0.5, -l.r*1.2,-l.r*0.5, 0,-l.r);
      ctx.fillStyle = l.color; ctx.globalAlpha = 0.7; ctx.fill();
      // stem
      ctx.beginPath(); ctx.moveTo(0,-l.r); ctx.lineTo(0,l.r);
      ctx.strokeStyle = l.color; ctx.lineWidth = 0.5; ctx.globalAlpha = 0.5; ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  // ---- HALLOWEEN: fog clouds + green fire (bottom right) ----
  let fogParticles = [];
  let fogCount = Math.floor(w / 80);
  for (let i = 0; i < fogCount; i++) {
    fogParticles.push({ x: Math.random()*w, y: Math.random()*h, r: 80+Math.random()*150, vx: (Math.random()-0.5)*0.2, vy: (Math.random()-0.5)*0.05, a: Math.random()*0.1+0.03, phase: Math.random()*Math.PI*2, phaseSpeed: 0.002+Math.random()*0.003 });
  }
  // green fire across entire bottom, reaching up to 80% height
  let fireParticles = [];
  let fireCount = 15;
  for (let i = 0; i < fireCount; i++) {
    fireParticles.push({ x: Math.random()*w, y: h+Math.random()*10, r: 3+Math.random()*5, speed: 0.3+Math.random()*0.8, life: 1, decay: 0.001+Math.random()*0.003, drift: (Math.random()-0.5)*0.3, wobble: Math.random()*Math.PI*2, wobbleSpeed: 0.02+Math.random()*0.03 });
  }
  function resetFireParticle(p) {
    p.x = Math.random()*w; p.y = h+Math.random()*10;
    p.life = 1; p.speed = 0.3+Math.random()*0.8;
    p.r = 3+Math.random()*5; p.decay = 0.001+Math.random()*0.003;
    p.drift = (Math.random()-0.5)*0.3;
  }
  function drawHalloween() {
    // green fire rising from bottom right
    for (let i = 0; i < fireParticles.length; i++) {
      let p = fireParticles[i];
      p.y -= p.speed; p.wobble += p.wobbleSpeed;
      p.x += p.drift + Math.sin(p.wobble)*0.5;
      p.life -= p.decay;
      if (p.life <= 0) { resetFireParticle(p); continue; }
      let intensity = p.life;
      let g = Math.floor(180*intensity+40);
      let r = Math.floor(30*intensity);
      let br = Math.floor(10*intensity);
      // glow
      let grad = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);
      grad.addColorStop(0,"rgba("+r+","+g+","+br+","+intensity*0.4+")");
      grad.addColorStop(1,"rgba("+r+","+g+","+br+",0)");
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r*4,0,Math.PI*2);
      ctx.fillStyle = grad; ctx.fill();
      // core
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r*intensity,0,Math.PI*2);
      ctx.fillStyle = "rgba("+Math.min(r+60,255)+","+Math.min(g+40,255)+","+br+","+intensity*0.8+")";
      ctx.fill();
    }
    // large fog clouds drifting across screen
    for (let i = 0; i < fogParticles.length; i++) {
      let f = fogParticles[i];
      f.phase += f.phaseSpeed;
      f.x += f.vx + Math.sin(f.phase)*0.15;
      f.y += f.vy + Math.cos(f.phase*0.7)*0.08;
      if (f.x < -f.r*1.5) f.x = w+f.r;
      if (f.x > w+f.r*1.5) f.x = -f.r;
      if (f.y < -f.r) f.y = h*0.5+Math.random()*h*0.3;
      if (f.y > h+f.r) f.y = -f.r;
      let pulsed = f.a + Math.sin(f.phase)*0.015;
      let grad = ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);
      grad.addColorStop(0,"rgba(220,220,230,"+pulsed+")");
      grad.addColorStop(0.4,"rgba(210,210,220,"+pulsed*0.6+")");
      grad.addColorStop(0.7,"rgba(200,200,210,"+pulsed*0.3+")");
      grad.addColorStop(1,"rgba(180,180,190,0)");
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      ctx.fillStyle = grad; ctx.fill();
    }
  }

  // ---- BIRTHDAY: confetti cannon from mascot ----
  let confetti = [];
  let confettiColors = ["#ff3366","#ffbb00","#33ccff","#ff6600","#cc33ff","#00ff88","#ff69b4","#af0069","#ffd700","#ff1493"];
  let lastConfetti = 0;
  function spawnConfettiBurst() {
    let pos = slime.position();
    if (!pos) return;
    // random cannon direction: up, up-left, up-right
    let baseAngle = -Math.PI/2 + (Math.random()-0.5)*Math.PI*0.8;
    for (let i = 0; i < 30; i++) {
      let angle = baseAngle + (Math.random()-0.5)*Math.PI*0.5;
      let vel = 2+Math.random()*4;
      let size = 2+Math.random()*10;
      // shape: 0=rect, 1=circle, 2=triangle, 3=glitter
      let shape = Math.random() < 0.25 ? 3 : Math.floor(Math.random()*3);
      confetti.push({ x:pos.x, y:pos.y, vx:Math.cos(angle)*vel, vy:Math.sin(angle)*vel, rot:Math.random()*Math.PI*2, rotSpeed:0.03+Math.random()*0.08, size:size, a:1, color:confettiColors[Math.floor(Math.random()*confettiColors.length)], shape:shape, glitterPhase:Math.random()*Math.PI*2 });
    }
  }
  function drawBirthday() {
    let t = Date.now();
    if (t - lastConfetti > 2500+Math.random()*2000) { spawnConfettiBurst(); lastConfetti = t; }
    for (let i = confetti.length-1; i >= 0; i--) {
      let c = confetti[i];
      c.x += c.vx; c.y += c.vy;
      c.vy += 0.025; // lighter gravity, slower fall
      c.vx *= 0.995; // less air resistance
      c.rot += c.rotSpeed;
      c.a -= 0.003;
      if (c.a <= 0 || c.y > h+20) { confetti.splice(i,1); continue; }
      ctx.save(); ctx.translate(c.x,c.y); ctx.rotate(c.rot);
      ctx.globalAlpha = c.a;
      if (c.shape === 3) {
        // glitter: flashing sparkle
        c.glitterPhase += 0.1;
        let flash = (Math.sin(c.glitterPhase)+1)/2;
        ctx.globalAlpha = c.a * (0.3+flash*0.7);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        // 4-point star sparkle
        let gs = c.size*0.5;
        ctx.moveTo(0,-gs); ctx.lineTo(gs*0.2,-gs*0.2); ctx.lineTo(gs,0);
        ctx.lineTo(gs*0.2,gs*0.2); ctx.lineTo(0,gs); ctx.lineTo(-gs*0.2,gs*0.2);
        ctx.lineTo(-gs,0); ctx.lineTo(-gs*0.2,-gs*0.2); ctx.closePath();
        ctx.fill();
        // colored core
        ctx.globalAlpha = c.a * flash * 0.5;
        ctx.fillStyle = c.color;
        ctx.beginPath(); ctx.arc(0,0,gs*0.3,0,Math.PI*2); ctx.fill();
      } else {
        ctx.fillStyle = c.color;
        if (c.shape === 0) { // rectangle
          ctx.fillRect(-c.size/2,-c.size/4,c.size,c.size/2);
        } else if (c.shape === 1) { // circle
          ctx.beginPath(); ctx.arc(0,0,c.size/3,0,Math.PI*2); ctx.fill();
        } else { // triangle
          ctx.beginPath(); ctx.moveTo(0,-c.size/2); ctx.lineTo(c.size/3,c.size/3); ctx.lineTo(-c.size/3,c.size/3); ctx.closePath(); ctx.fill();
        }
      }
      ctx.globalAlpha = 1; ctx.restore();
    }
  }

  // ---- VALENTINE: hearts from mascot ----
  let hearts = [];
  let heartColors = ["rgba(255,60,100,0.8)","rgba(255,100,130,0.7)","rgba(220,30,70,0.8)","rgba(255,150,170,0.6)"];
  let lastHeart = 0;
  function drawHeart(cx,cy,size) {
    ctx.beginPath();
    let x = cx, y = cy;
    ctx.moveTo(x, y+size*0.3);
    ctx.bezierCurveTo(x,y, x-size,y, x-size,y+size*0.3);
    ctx.bezierCurveTo(x-size,y+size*0.7, x,y+size, x,y+size*1.2);
    ctx.bezierCurveTo(x,y+size, x+size,y+size*0.7, x+size,y+size*0.3);
    ctx.bezierCurveTo(x+size,y, x,y, x,y+size*0.3);
    ctx.fill();
  }
  function drawValentine() {
    let t = Date.now();
    let pos = slime.position();
    if (pos && t - lastHeart > 1200+Math.random()*800) {
      hearts.push({ x:pos.x, y:pos.y, vx:(Math.random()-0.5)*1.5, vy:-(0.5+Math.random()*1), size:5+Math.random()*8, a:1, rot:Math.random()*0.4-0.2, color:heartColors[Math.floor(Math.random()*heartColors.length)] });
      lastHeart = t;
    }
    for (let i = hearts.length-1; i >= 0; i--) {
      let hrt = hearts[i];
      hrt.x += hrt.vx; hrt.y += hrt.vy;
      hrt.vy -= 0.003;
      hrt.a -= 0.006;
      if (hrt.a <= 0) { hearts.splice(i,1); continue; }
      ctx.save(); ctx.translate(hrt.x,hrt.y); ctx.rotate(hrt.rot);
      ctx.globalAlpha = hrt.a; ctx.fillStyle = hrt.color;
      drawHeart(0,0,hrt.size);
      ctx.globalAlpha = 1; ctx.restore();
    }
  }

  // ---- CHRISTMAS: snow + golden stars ----
  let xmasStars = [];
  let xmasStarCount = Math.floor(w / 100);
  for (let i = 0; i < xmasStarCount; i++) {
    xmasStars.push({ x: Math.random()*w, y: -(Math.random()*800+20), r: 3+Math.random()*4, speed: 0.2+Math.random()*0.3, rot: Math.random()*Math.PI*2, rotSpeed: 0.01+Math.random()*0.02, wobble: Math.random()*Math.PI*2, wobbleSpeed: 0.01+Math.random()*0.01, a: 0.5+Math.random()*0.4 });
  }
  function drawStar(cx,cy,r,points,rot) {
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < points*2; i++) {
      let rad = i%2===0 ? r : r*0.4;
      let angle = Math.PI/points*i - Math.PI/2;
      if (i===0) ctx.moveTo(Math.cos(angle)*rad, Math.sin(angle)*rad);
      else ctx.lineTo(Math.cos(angle)*rad, Math.sin(angle)*rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawChristmas() {
    drawSnowLite();
    // golden stars
    for (let i = 0; i < xmasStars.length; i++) {
      let s = xmasStars[i];
      s.y += s.speed; s.wobble += s.wobbleSpeed;
      s.x += Math.sin(s.wobble)*0.3;
      s.rot += s.rotSpeed;
      if (s.y > h+10) { s.y = -(Math.random()*200+20); s.x = Math.random()*w; }
      ctx.globalAlpha = s.a;
      // star glow
      let grad = ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r*3);
      grad.addColorStop(0,"rgba(255,187,0,0.3)");
      grad.addColorStop(1,"rgba(255,187,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r*3,0,Math.PI*2); ctx.fill();
      // star shape
      ctx.fillStyle = "#ffbb00";
      drawStar(s.x,s.y,s.r,5,s.rot);
      ctx.globalAlpha = 1;
    }
  }

  // ---- NIKOLAUS: lite snow + shooting stars ----
  let shootingStars = [];
  let lastShootingStar = 0;
  function spawnShootingStar() {
    let sx = Math.random()*w*0.9;
    let sy = -10;
    let angle = Math.PI/5 + Math.random()*Math.PI/5;
    let speed = 2+Math.random()*2;
    shootingStars.push({ x:sx, y:sy, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed, life:1, decay:0.002+Math.random()*0.001, trail:[] });
  }
  function drawNikolaus() {
    drawSnowLite();
    let t = Date.now();
    if (t - lastShootingStar > 8000+Math.random()*12000) { spawnShootingStar(); lastShootingStar = t; }
    for (let i = shootingStars.length-1; i >= 0; i--) {
      let ss = shootingStars[i];
      ss.trail.push({x:ss.x,y:ss.y,a:ss.life});
      // slow down as it fades
      ss.x += ss.vx*ss.life; ss.y += ss.vy*ss.life;
      ss.life -= ss.decay;
      // only remove once trail is also gone
      if (ss.life <= 0 && ss.trail.length === 0) { shootingStars.splice(i,1); continue; }
      // draw trail
      for (let j = ss.trail.length-1; j >= 0; j--) {
        ss.trail[j].a -= 0.015;
        if (ss.trail[j].a <= 0) { ss.trail.splice(j,1); continue; }
        let tr = ss.trail[j];
        let trSize = 4*tr.a;
        ctx.beginPath(); ctx.arc(tr.x,tr.y,trSize,0,Math.PI*2);
        ctx.fillStyle = "rgba(255,220,130,"+tr.a*0.6+")"; ctx.fill();
      }
      if (ss.life <= 0) continue;
      // head glow — shrinks with life
      let glowR = 25*ss.life;
      let grad = ctx.createRadialGradient(ss.x,ss.y,0,ss.x,ss.y,glowR);
      grad.addColorStop(0,"rgba(255,240,180,"+ss.life*0.6+")");
      grad.addColorStop(1,"rgba(255,200,80,0)");
      ctx.beginPath(); ctx.arc(ss.x,ss.y,glowR,0,Math.PI*2);
      ctx.fillStyle = grad; ctx.fill();
      // head core — shrinks with life
      ctx.beginPath(); ctx.arc(ss.x,ss.y,5*ss.life,0,Math.PI*2);
      ctx.fillStyle = "rgba(255,255,220,"+ss.life+")"; ctx.fill();
    }
  }

  const drawers = {
    winter: drawSnow,
    newyear: drawFireworks,
    spring: function() { drawGrass(); drawPetals(); },
    summer: drawFireflies,
    autumn: drawLeaves,
    birthday: drawBirthday,
    halloween: drawHalloween,
    valentine: drawValentine,
    nikolaus: drawNikolaus,
    christmas: drawChristmas,
  };
  const drawSeason = drawers[season];

  function draw() {
    ctx.clearRect(0,0,w,h);
    drawSeason();
    requestAnimationFrame(draw);
  }
  draw();

  window.addEventListener("resize", function() {
    w = el.offsetWidth; h = el.offsetHeight;
    canvas.width = w; canvas.height = h;
  });
}
