/**
 * 組裝渲染層 — 讀取 window.RESUME_DATA 並安全組裝至 index.html
 * 資安守門員：全數採用 createElement + textContent，禁止不安全 innerHTML 與未驗證 URL
 */
(function () {
  'use strict';

  var THEME_STORAGE_KEY = 'resume-theme-preference';
  var STYLE_STORAGE_KEY = 'resume-style-preference';
  var LAYOUT_STORAGE_KEY = 'resume-page-layout-preference';
  var SECTION_LAYOUT_STORAGE_KEY = 'resume-section-layout-preference';
  var PERSPECTIVE_STORAGE_KEY = 'resume-case-perspective';
  var PARTICLE_STORAGE_KEY = 'resume-particle-mode';
  var LANGUAGE_STORAGE_KEY = 'resume-language-preference';
  var DEFAULT_LANGUAGE = 'en';
  var ALLOWED_PROTOCOLS = { 'http:': true, 'https:': true, 'mailto:': true };
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var activeSectionLayout = 'sticky-follow';
  var activeSpyExpId = null;
  var activeSpyFilterTag = null;
  var activeSpyObserver = null;
  var activeMasterDetailIndex = 0;
  var typewriterFrameId = null;
  var caseStaggerTimer = null;
  var particleState = null;
  // 由 init() 依目前語系從 data.ui.particleSwitcher.extraModes 填入
  var EXTRA_PARTICLE_MODES = [];

  function initParticleField(mode) {
    var canvas = document.getElementById('particle-field');
    if (!canvas) {
      return;
    }
    particleState = {
      canvas: canvas,
      context: canvas.getContext('2d'),
      mode: 'off',
      frame: 0,
      lastFrame: 0,
      elapsed: 0,
      particles: [],
      pointer: { x: -1000, y: -1000, active: false },
      scrollY: window.scrollY || 0,
      width: 0,
      height: 0,
      dpr: 1,
      accent: '#526b82',
      muted: '#7a8490',
      resizeHandler: null,
      pointerHandler: null,
      leaveHandler: null,
      scrollHandler: null
    };
    particleState.resizeHandler = resizeParticleCanvas;
    particleState.pointerHandler = function (event) {
      particleState.pointer.x = event.clientX;
      particleState.pointer.y = event.clientY;
      particleState.pointer.active = true;
      if (particleState.mode !== 'off' && prefersReducedMotion()) {
        drawParticleFrame(performance.now(), true);
      }
    };
    particleState.leaveHandler = function () {
      particleState.pointer.active = false;
      if (particleState.mode !== 'off' && prefersReducedMotion()) {
        drawParticleFrame(performance.now(), true);
      }
    };
    particleState.scrollHandler = function () {
      var now = performance.now();
      var nextScrollY = window.scrollY || 0;
      particleState.scrollVelocity = (nextScrollY - particleState.scrollY) / Math.max(1, now - (particleState.lastScrollAt || now));
      particleState.lastScrollAt = now;
      particleState.scrollY = nextScrollY;
    };
    window.addEventListener('resize', particleState.resizeHandler, { passive: true });
    window.addEventListener('pointermove', particleState.pointerHandler, { passive: true });
    window.addEventListener('blur', particleState.leaveHandler);
    window.addEventListener('scroll', particleState.scrollHandler, { passive: true });
    document.documentElement.addEventListener('mouseleave', particleState.leaveHandler);
    resizeParticleCanvas();
    setParticleMode(mode);
  }

  function resizeParticleCanvas() {
    if (!particleState) {
      return;
    }
    var state = particleState;
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.canvas.width = Math.round(state.width * state.dpr);
    state.canvas.height = Math.round(state.height * state.dpr);
    state.canvas.style.width = state.width + 'px';
    state.canvas.style.height = state.height + 'px';
    state.context.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    resetParticlePositions();
  }

  function readParticleColors() {
    var styles = window.getComputedStyle(document.documentElement);
    return {
      accent: styles.getPropertyValue('--accent').trim() || '#526b82',
      muted: styles.getPropertyValue('--text-muted').trim() || '#7a8490'
    };
  }

  function makeParticle(x, y) {
    return {
      x: x,
      y: y,
      originX: x,
      originY: y,
      vx: (Math.random() - 0.5) * 0.36,
      vy: (Math.random() - 0.5) * 0.36,
      phase: Math.random() * Math.PI * 2,
      size: 0.8 + Math.random() * 1.3
    };
  }

  function resetParticlePositions() {
    if (!particleState) {
      return;
    }
    var state = particleState;
    var mode = state.mode;
    var particles = [];
    var area = state.width * state.height;
    var count = document.documentElement.getAttribute('data-page-layout') === 'particle-stage'
      ? 1800
      : Math.min(190, Math.max(42, Math.round(area / 9500)));
    var i;

    if (mode === 'particle-stage') {
      for (i = 0; i < count; i += 1) {
        particles.push(makeParticle(Math.random() * state.width, Math.random() * state.height));
      }
    } else if (mode === 'dot-matrix') {
      var spacing = 27;
      for (var y = spacing / 2; y < state.height + spacing; y += spacing) {
        for (var x = spacing / 2; x < state.width + spacing; x += spacing) {
          particles.push(makeParticle(x, y));
        }
      }
    } else {
      if (mode === 'flow-field') {
        count = Math.min(540, Math.max(220, Math.round(area / 2600)));
      } else if (mode === 'constellation') {
        count = Math.min(145, Math.max(55, Math.round(area / 10500)));
      }
      for (i = 0; i < count; i += 1) {
        particles.push(makeParticle(Math.random() * state.width, Math.random() * state.height));
      }
    }
    state.particles = particles;
  }

  function setParticleMode(mode, userInitiated) {
    if (!particleState) {
      return;
    }
    var validModes = ['magnetic', 'dot-matrix', 'constellation', 'flow-field', 'magnetic-vector', 'topographic', 'silk-ribbons', 'ascii-grid', 'ripple-interference', 'orbital-rings', 'off', 'particle-stage'];
    particleState.mode = validModes.indexOf(mode) >= 0 ? mode : 'off';
    if (particleState.frame) {
      window.cancelAnimationFrame(particleState.frame);
      particleState.frame = 0;
    }
    if (document.documentElement.getAttribute('data-page-layout') === 'particle-stage') {
      particleState.mode = 'off';
      particleState.context.clearRect(0, 0, particleState.width, particleState.height);
      return;
    }
    if (prefersReducedMotion() && !userInitiated && particleState.mode !== 'off') {
      particleState.mode = 'off';
      saveStoredChoice(PARTICLE_STORAGE_KEY, 'off');
      particleState.context.clearRect(0, 0, particleState.width, particleState.height);
      return;
    }
    if (particleState.mode === 'off') {
      particleState.context.clearRect(0, 0, particleState.width, particleState.height);
      return;
    }
    var colors = readParticleColors();
    particleState.accent = colors.accent;
    particleState.muted = colors.muted;
    resetParticlePositions();
    particleState.lastFrame = 0;
    if (prefersReducedMotion()) {
      drawParticleFrame(performance.now(), true);
      return;
    }
    particleState.frame = window.requestAnimationFrame(drawParticleFrame);
  }

  function drawParticleFrame(timestamp, allowReducedMotionFrame) {
    if (!particleState || particleState.mode === 'off' || (prefersReducedMotion() && !allowReducedMotionFrame)) {
      return;
    }
    var state = particleState;
    var ctx = state.context;
    var mode = state.mode;
    var dt = state.lastFrame ? Math.min(0.05, Math.max(0, (timestamp - state.lastFrame) / 1000)) : 1 / 60;
    state.lastFrame = timestamp;
    state.elapsed += dt;
    var time = state.elapsed;
    var colors = readParticleColors();
    state.accent = colors.accent;
    state.muted = colors.muted;
    ctx.clearRect(0, 0, state.width, state.height);

    if (document.documentElement.getAttribute('data-page-layout') === 'particle-stage') {
      drawStageParticles(state, ctx, time);
    } else if (mode === 'magnetic-vector') {
      drawMagneticVector(state, ctx, dt);
    } else if (mode === 'topographic') {
      drawTopographic(state, ctx, time, dt);
    } else if (mode === 'silk-ribbons') {
      drawSilkRibbons(state, ctx, time, dt);
    } else if (mode === 'ascii-grid') {
      drawAsciiGrid(state, ctx);
    } else if (mode === 'ripple-interference') {
      drawRippleInterference(state, ctx, time, dt);
    } else if (mode === 'orbital-rings') {
      drawOrbitalRings(state, ctx, time, dt);
    } else if (mode === 'dot-matrix') {
      drawDotMatrix(state, ctx, time);
    } else if (mode === 'constellation') {
      drawConstellation(state, ctx, time);
    } else if (mode === 'flow-field') {
      drawFlowField(state, ctx, time);
    } else {
      drawMagneticDrift(state, ctx, time);
    }
    state.frame = prefersReducedMotion() ? 0 : window.requestAnimationFrame(drawParticleFrame);
  }

  function drawParticleDot(ctx, x, y, size, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMagneticVector(s, c, dt) {
    var gap = 25, len = 6, ease = Math.min(1, dt * 8);
    for (var y = 14; y < s.height; y += gap) for (var x = 14; x < s.width; x += gap) {
      var dx = s.pointer.x - x, dy = s.pointer.y - y;
      var d = Math.sqrt(dx * dx + dy * dy);
      var target = d < 260 ? Math.atan2(dy, dx) : (Math.sin(x * .01 + s.elapsed * .16) + Math.cos(y * .01) * .2);
      var current = s.vectorAngles && s.vectorAngles[y + ':' + x] || target;
      var delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
      current += delta * ease;
      if (!s.vectorAngles) s.vectorAngles = {};
      s.vectorAngles[y + ':' + x] = current;
      c.save(); c.translate(x, y); c.rotate(current);
      c.globalAlpha = .12 + (d < 260 ? (1 - d / 260) * .25 : 0);
      c.strokeStyle = d < 260 ? s.accent : s.muted; c.lineWidth = .65;
      c.beginPath(); c.moveTo(-len / 2, 0); c.lineTo(len / 2, 0); c.stroke(); c.restore();
    }
    c.globalAlpha = 1;
  }

  function drawTopographic(s, c, time) {
    var spacing = 18, rows = Math.ceil(s.height / spacing) + 1, cols = Math.ceil(s.width / spacing) + 1;
    c.lineWidth = .55; c.strokeStyle = s.muted;
    for (var level = 0; level < 12; level++) {
      c.globalAlpha = .12 + (level % 3) * .025; c.beginPath();
      for (var col = 0; col <= cols; col++) {
        var x = col * spacing, yBase = s.height * (.2 + level * .055);
        var y = yBase + Math.sin(x * .008 + time * .13 + level * .55) * (24 + level) + Math.sin(x * .017 - time * .08) * 9;
        if (s.pointer.active) { var dx=x-s.pointer.x, dy=y-s.pointer.y, d=Math.sqrt(dx*dx+dy*dy); if(d<180)y-=Math.pow(1-d/180,2)*30; }
        if (col === 0) c.moveTo(x,y); else c.lineTo(x,y);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  function drawSilkRibbons(s, c, time, dt) {
    var tension = (s.scrollVelocity || 0) * 24;
    for (var ribbon=0; ribbon<11; ribbon++) {
      c.beginPath(); c.lineWidth = .7; c.strokeStyle = ribbon % 3 === 0 ? s.accent : s.muted; c.globalAlpha = .15;
      for (var x=0; x<=s.width; x+=8) {
        var base=s.height*(.18+ribbon*.064);
        var y=base+Math.sin(x*.004+time*.2+ribbon*.55)*22+Math.sin(x*.009-time*.12)*10;
        if(s.pointer.active){var dx=x-s.pointer.x,dy=y-s.pointer.y,d=Math.sqrt(dx*dx+dy*dy);if(d<240)y+=Math.sin((x-s.pointer.x)*.012)*Math.pow(1-d/240,2)*(tension+8);}
        if(x===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.stroke();
    }
    c.globalAlpha=1; s.scrollVelocity*=Math.pow(.92,dt*60);
  }

  function drawAsciiGrid(s,c) {
    var chars=['·',':','-','+','/','×','≡'], gap=23;
    c.font='11px var(--font-mono)'; c.textAlign='center'; c.textBaseline='middle';
    for(var y=14;y<s.height;y+=gap)for(var x=14;x<s.width;x+=gap){
      var dx=x-s.pointer.x,dy=y-s.pointer.y,d=Math.sqrt(dx*dx+dy*dy),near=s.pointer.active&&d<180;
      var idx=near?Math.min(chars.length-1,Math.floor((1-d/180)*chars.length)):((Math.floor(x/gap)+Math.floor(y/gap))%3);
      c.globalAlpha=near?.34:.14;c.fillStyle=near?s.accent:s.muted;c.fillText(chars[idx],x,y);
    } c.globalAlpha=1;
  }

  function drawRippleInterference(s,c,time,dt) {
    var now=performance.now(); s.ripples=(s.ripples||[]).filter(function(r){return now-r.t<5000;});
    if(s.pointer.active&&(!s.lastRipple||now-s.lastRipple>280)){s.ripples.push({x:s.pointer.x,y:s.pointer.y,t:now});s.lastRipple=now;}
    var gap=25;
    for(var y=gap;y<s.height;y+=gap)for(var x=gap;x<s.width;x+=gap){
      var amp=0; s.ripples.forEach(function(r){var age=(now-r.t)/1000,dist=Math.hypot(x-r.x,y-r.y);amp+=Math.sin((dist-age*95)*.12)*Math.max(0,1-age/5)*Math.max(0,1-dist/(age*95+90));});
      var shift=Math.max(-4,Math.min(4,amp*2.2));drawParticleDot(c,x,y+shift,1,s.accent,.12+Math.min(.24,Math.abs(amp)*.05));
    }
    c.globalAlpha=1;
  }

  function drawOrbitalRings(s,c,time,dt) {
    var cx=s.width*.5+(s.pointer.active?(s.pointer.x/s.width-.5)*22:0),cy=s.height*.5+(s.pointer.active?(s.pointer.y/s.height-.5)*18:0);
    c.lineWidth=.65;
    for(var i=0;i<6;i++){
      var rx=100+i*47,ry=34+i*17,tilt=-.18+i*.06;
      c.save();c.translate(cx,cy);c.rotate(tilt);c.globalAlpha=.17;c.strokeStyle=i%2?s.muted:s.accent;c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.stroke();
      var a=time*(.12+i*.012)+i*1.1;drawParticleDot(c,Math.cos(a)*rx,Math.sin(a)*ry,1.5,s.accent,.42);c.restore();
    }c.globalAlpha=1;
  }

  function drawStageParticles(state, ctx, time) {
    var chapter = state.stageChapter || 0;
    var item = state.stageItem || 0;
    var width = state.width;
    var height = state.height;
    var targetX = chapter === 1 ? width * 0.72 : chapter === 3 ? width * 0.32 : width * 0.67;
    var targetY = height * 0.48;
    var scrollPhase = (state.scrollY || 0) * 0.00035;
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var color = chapter === 3 && item % 3 === 1 ? '#63c9b9' : state.accent;
    var points = chapter === 1 ? String(dataMetricForStage(item)) : '';
    var pointCanvas = null;
    var pointCtx = null;
    if (points && typeof document !== 'undefined') {
      pointCanvas = document.createElement('canvas');
      pointCanvas.width = 900;
      pointCanvas.height = 520;
      pointCtx = pointCanvas.getContext('2d');
      pointCtx.fillStyle = '#fff';
      pointCtx.font = '700 250px ui-monospace, monospace';
      pointCtx.textAlign = 'center';
      pointCtx.textBaseline = 'middle';
      pointCtx.fillText(points, 450, 260);
    }
    var mask = null;
    if (pointCtx) mask = pointCtx.getImageData(0, 0, 900, 520).data;

    state.particles.forEach(function (p, index) {
      var targetXPos;
      var targetYPos;
      var phase = time * 0.7 + p.phase + scrollPhase;
      if (chapter === 1 && mask) {
        var gridX = index % 150;
        var gridY = Math.floor(index / 150) % 86;
        var mx = Math.floor(gridX * 6);
        var my = Math.floor(gridY * 6);
        var tries = 0;
        while (mask[(my * 900 + mx) * 4 + 3] < 80 && tries < 24) {
          mx = (mx + 17) % 900;
          my = (my + 11) % 520;
          tries += 1;
        }
        targetXPos = width * 0.43 + (mx / 900 - 0.5) * width * 0.46;
        targetYPos = height * 0.5 + (my / 520 - 0.5) * height * 0.52;
      } else if (chapter === 2) {
        var col = index % 42;
        var row = Math.floor(index / 42) % 42;
        if (item % 3 === 0) {
          var t = (index % 1200) / 1200;
          targetXPos = width * 0.48 + t * width * 0.42;
          targetYPos = height * 0.68 - (t * t) * height * 0.42 + Math.sin(t * 12) * 6;
        } else if (item % 3 === 1) {
          targetXPos = width * 0.5 + (col - 21) * 9;
          targetYPos = height * 0.42 + (row - 21) * 9;
        } else {
          var ring = 100 + (index % 7) * 18;
          var angle = index * 2.399 + phase * 0.12;
          targetXPos = width * 0.72 + Math.cos(angle) * ring;
          targetYPos = height * 0.5 + Math.sin(angle) * ring;
        }
      } else if (chapter === 3) {
        var form = item % 3;
        var theta = index * 0.055 + phase * 0.22;
        if (form === 0) {
          var radius = 80 + (index % 5) * 35 + Math.sin(phase) * 12;
          targetXPos = targetX + Math.cos(theta) * radius;
          targetYPos = targetY + Math.sin(theta) * radius;
        } else if (form === 1) {
          var gx = index % 48;
          var gy = Math.floor(index / 48) % 38;
          targetXPos = targetX + (gx - 24) * 13 + (gy - 19) * 6;
          targetYPos = targetY + (gy - 19) * 8 + Math.sin(gx * 0.2 + time) * 14;
        } else {
          var u = (index % 900) / 900;
          targetXPos = targetX + Math.cos(u * Math.PI * 2) * (60 + u * 130);
          targetYPos = targetY + Math.sin(u * Math.PI * 2) * (70 + u * 55);
        }
      } else {
        var flowAngle = Math.atan2(p.originY / height - 0.5, p.originX / width - 0.5) + phase * 0.34;
        var radiusFlow = 0.15 + (index % 53) / 53 * 0.42;
        targetXPos = width * 0.5 + Math.cos(flowAngle) * width * radiusFlow;
        targetYPos = height * 0.5 + Math.sin(flowAngle * 1.25) * height * radiusFlow * 0.72;
      }

      var pointer = state.pointer;
      if (pointer.active) {
        var pdx = targetXPos - pointer.x;
        var pdy = targetYPos - pointer.y;
        var pd = Math.sqrt(pdx * pdx + pdy * pdy);
        if (pd < 150 && pd > 0) {
          var kick = (1 - pd / 150) * 34;
          targetXPos += (pdx / pd) * kick;
          targetYPos += (pdy / pd) * kick;
        }
      }
      var dx = targetXPos - p.x;
      var dy = targetYPos - p.y;
      var swirl = 0.0018;
      p.vx += dx * 0.0024 - dy * swirl;
      p.vy += dy * 0.0024 + dx * swirl;
      p.vx *= 0.91;
      p.vy *= 0.91;
      p.x += p.vx;
      p.y += p.vy;
      var depth = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(phase + index * 0.01));
      drawParticleDot(ctx, p.x, p.y, 0.7 + depth * 1.35, color, (isDark ? 0.54 : 0.36) * depth);
    });
    ctx.globalAlpha = 1;
  }

  function dataMetricForStage(index) {
    var data = window.RESUME_DATA;
    if (!data || !data.highlights.length) return '+7';
    var metrics = data.highlights.map(function (item) { return item.metric; });
    return metrics[index % metrics.length];
  }

  function drawMagneticDrift(state, ctx, time) {
    state.particles.forEach(function (p) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -8) p.x = state.width + 8;
      if (p.x > state.width + 8) p.x = -8;
      if (p.y < -8) p.y = state.height + 8;
      if (p.y > state.height + 8) p.y = -8;
      var dx = state.pointer.x - p.x;
      var dy = state.pointer.y - p.y;
      var distance = Math.sqrt(dx * dx + dy * dy);
      if (state.pointer.active && distance < 150 && distance > 0) {
        var pull = (1 - distance / 150) * 0.004;
        p.vx += dx * pull;
        p.vy += dy * pull;
      }
      p.vx *= 0.995;
      p.vy *= 0.995;
      drawParticleDot(ctx, p.x, p.y, p.size, state.accent, 0.45 + Math.sin(time + p.phase) * 0.16);
    });
    ctx.globalAlpha = 1;
  }

  function drawDotMatrix(state, ctx, time) {
    state.particles.forEach(function (p) {
      var x = p.originX;
      var y = p.originY;
      var dx = state.pointer.x - x;
      var dy = state.pointer.y - y;
      var distance = Math.sqrt(dx * dx + dy * dy);
      if (state.pointer.active && distance < 135 && distance > 0) {
        var force = (1 - distance / 135) * 11;
        x -= (dx / distance) * force;
        y -= (dy / distance) * force;
      }
      drawParticleDot(ctx, x, y, p.size * (0.72 + Math.sin(time * 2 + p.phase) * 0.1), state.muted, 0.42);
    });
    ctx.globalAlpha = 1;
  }

  function drawConstellation(state, ctx, time) {
    var ps = state.particles;
    ps.forEach(function (p) {
      p.x += p.vx;
      p.y += p.vy;
      var dx = state.pointer.x - p.x;
      var dy = state.pointer.y - p.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (state.pointer.active && d < 190 && d > 0) {
        p.vx += dx * 0.0007;
        p.vy += dy * 0.0007;
      }
      p.vx += Math.sin(time + p.phase) * 0.0007;
      p.vy += Math.cos(time * 0.8 + p.phase) * 0.0007;
      p.vx *= 0.999;
      p.vy *= 0.999;
      if (p.x < 0 || p.x > state.width) p.vx *= -1;
      if (p.y < 0 || p.y > state.height) p.vy *= -1;
      p.x = Math.max(0, Math.min(state.width, p.x));
      p.y = Math.max(0, Math.min(state.height, p.y));
    });
    ctx.lineWidth = 0.55;
    for (var i = 0; i < ps.length; i += 1) {
      for (var j = i + 1; j < ps.length; j += 1) {
        var dx = ps[i].x - ps[j].x;
        var dy = ps[i].y - ps[j].y;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 112) {
          ctx.globalAlpha = (1 - distance / 112) * 0.22;
          ctx.strokeStyle = state.muted;
          ctx.beginPath();
          ctx.moveTo(ps[i].x, ps[i].y);
          ctx.lineTo(ps[j].x, ps[j].y);
          ctx.stroke();
        }
      }
      drawParticleDot(ctx, ps[i].x, ps[i].y, ps[i].size, state.accent, 0.52);
    }
    ctx.globalAlpha = 1;
  }

  function drawFlowField(state, ctx, time) {
    var angle = state.scrollY * 0.00045;
    var cos = Math.cos(angle);
    var sin = Math.sin(angle);
    var cx = state.width / 2;
    var cy = state.height / 2;
    state.particles.forEach(function (p, index) {
      var nx = (p.originX / state.width - 0.5) * 2;
      var ny = (p.originY / state.height - 0.5) * 2;
      var theta = Math.atan2(ny, nx) + time + Math.sin(ny * 2 + time) * 0.42;
      var radius = 0.18 + Math.sqrt(nx * nx + ny * ny) * 0.34;
      var rx = Math.cos(theta) * nx - Math.sin(theta) * ny;
      var ry = Math.sin(theta) * nx + Math.cos(theta) * ny;
      var x = cx + (rx * cos - ry * sin) * cx * radius;
      var y = cy + (rx * sin + ry * cos) * cy * radius;
      var depth = 0.5 + 0.5 * Math.sin(theta + time + index * 0.04);
      if (state.pointer.active) {
        var dx = x - state.pointer.x;
        var dy = y - state.pointer.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < 130 && d > 0) {
          var stir = (1 - d / 130) * 16;
          x += (dx / d) * stir;
          y += (dy / d) * stir;
        }
      }
      drawParticleDot(ctx, x, y, 0.45 + depth * 1.15, depth > 0.55 ? state.accent : state.muted, 0.18 + depth * 0.38);
    });
    ctx.globalAlpha = 1;
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function readCssDuration(tokenName, fallbackMs) {
    var raw = window.getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
    if (!raw) {
      return fallbackMs;
    }
    if (raw.slice(-2) === 'ms') {
      return Number.parseFloat(raw) || fallbackMs;
    }
    if (raw.slice(-1) === 's') {
      return (Number.parseFloat(raw) || fallbackMs / 1000) * 1000;
    }
    return fallbackMs;
  }

  function easeOutCurve(progress) {
    var t = progress;
    var x1 = 0.22;
    var x2 = 0.36;
    var i;

    function coordinate(value, point1, point2) {
      var inverse = 1 - value;
      return (
        3 * inverse * inverse * value * point1 +
        3 * inverse * value * value * point2 +
        value * value * value
      );
    }

    function slope(value, point1, point2) {
      return (
        3 * (1 - value) * (1 - value) * point1 +
        6 * (1 - value) * value * (point2 - point1) +
        3 * value * value * (1 - point2)
      );
    }

    for (i = 0; i < 5; i += 1) {
      var currentSlope = slope(t, x1, x2);
      if (Math.abs(currentSlope) < 0.0001) {
        break;
      }
      t -= (coordinate(t, x1, x2) - progress) / currentSlope;
      t = Math.max(0, Math.min(1, t));
    }
    return coordinate(t, 1, 1);
  }

  function typewriteText(element, text) {
    if (!element) {
      return;
    }
    if (typewriterFrameId) {
      window.cancelAnimationFrame(typewriterFrameId);
      typewriterFrameId = null;
    }
    element.classList.remove('is-typing');
    if (prefersReducedMotion()) {
      element.textContent = text;
      return;
    }

    var startedAt = null;
    var stepMs = readCssDuration('--typewriter-step', 18);
    element.textContent = '';
    element.classList.add('is-typing');

    function typeFrame(timestamp) {
      if (startedAt === null) {
        startedAt = timestamp;
      }
      var count = Math.min(text.length, Math.floor((timestamp - startedAt) / stepMs) + 1);
      element.textContent = text.slice(0, count);
      if (count < text.length) {
        typewriterFrameId = window.requestAnimationFrame(typeFrame);
      } else {
        element.classList.remove('is-typing');
        typewriterFrameId = null;
      }
    }

    typewriterFrameId = window.requestAnimationFrame(typeFrame);
  }

  function restartCaseStagger(stack) {
    if (!stack) {
      return;
    }
    if (caseStaggerTimer) {
      window.clearTimeout(caseStaggerTimer);
      caseStaggerTimer = null;
    }
    if (prefersReducedMotion()) {
      stack.classList.remove('is-staggering');
      return;
    }
    stack.classList.remove('is-staggering');
    void stack.offsetWidth;
    stack.classList.add('is-staggering');
    var duration = readCssDuration('--duration-stagger', 480);
    var step = readCssDuration('--stagger-step', 80);
    var total = duration + Math.max(0, stack.children.length - 1) * step;
    caseStaggerTimer = window.setTimeout(function () {
      stack.classList.remove('is-staggering');
      caseStaggerTimer = null;
    }, total);
  }

  /**
   * 驗證外部或郵件連結協定，阻擋 javascript: / data: 等危險注入
   */
  function sanitizeUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
      return null;
    }
    try {
      var parsed = new URL(rawUrl, window.location.href);
      if (ALLOWED_PROTOCOLS[parsed.protocol]) {
        return parsed.href;
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  /**
   * 安全建立 DOM 元素（僅透過 textContent 寫入文字）
   */
  function createEl(tag, options) {
    var el = document.createElement(tag);
    if (!options) {
      return el;
    }
    if (options.className) {
      el.className = options.className;
    }
    if (typeof options.text === 'string') {
      el.textContent = options.text;
    }
    if (options.attrs) {
      Object.keys(options.attrs).forEach(function (key) {
        if (options.attrs[key] !== undefined && options.attrs[key] !== null) {
          el.setAttribute(key, String(options.attrs[key]));
        }
      });
    }
    return el;
  }

  /**
   * 安全建立外部連結或安全郵件連結
   */
  function createSafeLink(href, text, className, isExternal) {
    var safeHref = sanitizeUrl(href);
    if (!safeHref) {
      return createEl('span', { className: className, text: text });
    }
    var attrs = { href: safeHref };
    var isHttp = safeHref.indexOf('http:') === 0 || safeHref.indexOf('https:') === 0;
    if (isExternal || isHttp) {
      attrs.target = '_blank';
      attrs.rel = 'noopener noreferrer';
    }
    return createEl('a', {
      className: className,
      text: text,
      attrs: attrs
    });
  }

  /**
   * 建立簡潔線條 SVG 圖示（不使用 Emoji）
   */
  function createThemeIcon(isDarkMode) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'theme-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (isDarkMode) {
      // 目前為深色模式，顯示太陽線條圖示提示可切換回淺色
      var circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('cx', '12');
      circle.setAttribute('cy', '12');
      circle.setAttribute('r', '4');
      svg.appendChild(circle);

      var rays = [
        ['12', '2', '12', '4'],
        ['12', '20', '12', '22'],
        ['4.93', '4.93', '6.34', '6.34'],
        ['17.66', '17.66', '19.07', '19.07'],
        ['2', '12', '4', '12'],
        ['20', '12', '22', '12'],
        ['4.93', '19.07', '6.34', '17.66'],
        ['17.66', '6.34', '19.07', '4.93']
      ];
      rays.forEach(function (coords) {
        var line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('x1', coords[0]);
        line.setAttribute('y1', coords[1]);
        line.setAttribute('x2', coords[2]);
        line.setAttribute('y2', coords[3]);
        svg.appendChild(line);
      });
    } else {
      // 目前為淺色模式，顯示月亮線條圖示提示可切換為深色
      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z');
      svg.appendChild(path);
    }

    return svg;
  }

  function readStoredTheme() {
    try {
      var saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch (_err) {
      // 忽略受限儲存環境
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function saveStoredTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_err) {
      // 忽略受限儲存環境
    }
  }

  function applyTheme(theme, toggleBtn, toggleLabels) {
    var isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    if (particleState && particleState.mode !== 'off') {
      particleState.accent = readParticleColors().accent;
      particleState.muted = readParticleColors().muted;
    }
    if (!toggleBtn) {
      return;
    }
    toggleBtn.replaceChildren(
      createThemeIcon(isDark),
      createEl('span', { text: isDark ? toggleLabels.lightText : toggleLabels.darkText })
    );
    toggleBtn.setAttribute('aria-label', isDark ? toggleLabels.toLightLabel : toggleLabels.toDarkLabel);
    toggleBtn.setAttribute('aria-pressed', String(isDark));
  }

  function readStoredChoice(storageKey, validIds, fallbackId) {
    var defaultId = validIds.indexOf(fallbackId) !== -1
      ? fallbackId
      : (validIds.length > 0 ? validIds[0] : fallbackId);
    try {
      var saved = window.localStorage.getItem(storageKey);
      if (saved && validIds.indexOf(saved) !== -1) {
        return saved;
      }
    } catch (_err) {
      // 忽略受限儲存環境
    }
    return defaultId;
  }

  function saveStoredChoice(storageKey, value) {
    try {
      window.localStorage.setItem(storageKey, value);
    } catch (_err) {
      // 忽略受限儲存環境
    }
  }

  function applyRootChoice(attrName, value, buttons) {
    document.documentElement.setAttribute(attrName, value);
    if ((attrName === 'data-style' || attrName === 'data-theme') && particleState && particleState.mode !== 'off') {
      var colors = readParticleColors();
      particleState.accent = colors.accent;
      particleState.muted = colors.muted;
    }
    buttons.forEach(function (entry) {
      entry.btn.setAttribute('aria-pressed', String(entry.id === value));
    });
  }

  function renderSwitcherBar(opts) {
    var bar = document.getElementById(opts.barId);
    var config = opts.config;
    var items = config && config[opts.itemsKey];
    if (!bar || !config || !Array.isArray(items)) {
      return;
    }

    bar.setAttribute('aria-label', config.barAriaLabel);
    var inner = createEl('div', { className: 'container style-bar-inner' });
    inner.appendChild(createEl('span', { className: 'style-bar-label', text: config.label }));

    var group = createEl('div', {
      className: 'style-btn-group',
      attrs: { role: 'group', 'aria-label': config.barAriaLabel }
    });

    var validIds = items.map(function (item) {
      return item.id;
    });
    var activeId = readStoredChoice(opts.storageKey, validIds, opts.fallbackId);
    var buttons = [];

    items.forEach(function (item) {
      var isParticleStage = opts.attrName === 'data-page-layout' && item.id === 'particle-stage';
      var btn = createEl('button', {
        className: 'style-btn',
        text: item.label,
        attrs: {
          type: 'button',
          'data-choice': item.id,
          'data-stage-control': String(isParticleStage),
          'aria-pressed': String(item.id === activeId)
        }
      });
      btn.addEventListener('click', function () {
        applyRootChoice(opts.attrName, item.id, buttons);
        saveStoredChoice(opts.storageKey, item.id);
        if (opts.attrName === 'data-page-layout') {
          applyParticleStage(item.id === 'particle-stage', window.RESUME_DATA);
        }
        if (typeof opts.onChange === 'function') {
          opts.onChange(item.id);
        }
      });
      buttons.push({ id: item.id, btn: btn });
      group.appendChild(btn);
    });

    applyRootChoice(opts.attrName, activeId, buttons);
    if (typeof opts.onInit === 'function') {
      opts.onInit(activeId);
    }
    if (opts.attrName === 'data-page-layout') {
      applyParticleStage(activeId === 'particle-stage', window.RESUME_DATA);
    }
    inner.appendChild(group);
    bar.replaceChildren(inner);
  }

  function setupStudioInspector(data) {
    var openButton = document.getElementById('studio-open');
    var closeButton = document.getElementById('studio-close');
    var inspector = document.getElementById('studio-inspector');
    var backdrop = document.getElementById('studio-backdrop');
    if (!openButton || !closeButton || !inspector || !backdrop) {
      return;
    }
    var studioUi = data.ui.studio;
    if (studioUi) {
      openButton.replaceChildren(
        createEl('span', { text: '⊞', attrs: { 'aria-hidden': 'true' } }),
        document.createTextNode(' ' + studioUi.openLabel)
      );
      inspector.setAttribute('aria-label', studioUi.panelAriaLabel);
      closeButton.setAttribute('aria-label', studioUi.closeAriaLabel);
    }
    function closeInspector() {
      inspector.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      inspector.setAttribute('aria-hidden', 'true');
      inspector.setAttribute('inert', '');
      backdrop.hidden = true;
      openButton.setAttribute('aria-expanded', 'false');
      openButton.focus();
    }
    openButton.addEventListener('click', function () {
      backdrop.hidden = false;
      inspector.removeAttribute('inert');
      inspector.setAttribute('aria-hidden', 'false');
      openButton.setAttribute('aria-expanded', 'true');
      window.requestAnimationFrame(function () {
        backdrop.classList.add('is-open');
        inspector.classList.add('is-open');
        closeButton.focus();
      });
    });
    closeButton.addEventListener('click', closeInspector);
    backdrop.addEventListener('click', closeInspector);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && inspector.classList.contains('is-open')) {
        closeInspector();
      }
    });
  }

  function renderStyleSwitcher(data) {
    renderSwitcherBar({
      barId: 'style-switcher-bar',
      config: data.ui.styleSwitcher,
      itemsKey: 'styles',
      storageKey: STYLE_STORAGE_KEY,
      attrName: 'data-style',
      fallbackId: 'swiss'
    });
  }

  function renderLayoutSwitcher(data) {
    renderSwitcherBar({
      barId: 'layout-switcher-bar',
      config: data.ui.layoutSwitcher,
      itemsKey: 'layouts',
      storageKey: LAYOUT_STORAGE_KEY,
      attrName: 'data-page-layout',
      fallbackId: 'classic'
    });
  }

  function renderParticleSwitcher(data) {
    var config = Object.assign({}, data.ui.particleSwitcher, {
      modes: data.ui.particleSwitcher.modes.filter(function (mode) {
        return ['magnetic', 'dot-matrix', 'constellation', 'flow-field', 'off'].indexOf(mode.id) !== -1;
      }).concat(EXTRA_PARTICLE_MODES)
    });
    if (!config || !Array.isArray(config.modes)) {
      return;
    }
    renderSwitcherBar({
      barId: 'particle-switcher-bar',
      config: config,
      itemsKey: 'modes',
      storageKey: PARTICLE_STORAGE_KEY,
      attrName: 'data-particles',
      fallbackId: 'off',
      onInit: function (mode) {
        initParticleField(mode);
      },
      onChange: function (mode) {
        setParticleMode(mode, true);
      }
    });
    var particleStageActive = document.documentElement.getAttribute('data-page-layout') === 'particle-stage';
    if (particleStageActive) {
      applyParticleStage(true, data);
    } else {
      applyParticleStageControls(false, data);
    }
    if (particleState && prefersReducedMotion()) {
      Array.prototype.forEach.call(document.querySelectorAll('#particle-switcher-bar .style-btn'), function (button) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-choice') === particleState.mode));
      });
    }
  }

  function renderSectionLayoutSwitcher(data) {
    renderSwitcherBar({
      barId: 'section-layout-bar',
      config: data.ui.sectionLayoutSwitcher,
      itemsKey: 'layouts',
      storageKey: SECTION_LAYOUT_STORAGE_KEY,
      attrName: 'data-section-layout',
      fallbackId: 'sticky-follow',
      onInit: function (initialId) {
        activeSectionLayout = initialId;
      },
      onChange: function (nextId) {
        activeSectionLayout = nextId;
        activeSpyFilterTag = null;
        activeSpyExpId = null;
        renderCareerSuite(data);
      }
    });
  }

  function setupDocumentMeta(data) {
    if (data.meta.lang) {
      document.documentElement.lang = data.meta.lang;
    }
    if (data.meta.pageTitle) {
      document.title = data.meta.pageTitle;
    }
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && data.meta.description) {
      metaDesc.setAttribute('content', data.meta.description);
    }
    var skipLink = document.getElementById('skip-link');
    if (skipLink) {
      skipLink.textContent = data.ui.skipLink;
    }
  }

  function resolveLanguage() {
    var locales = window.RESUME_LOCALES;
    if (!locales) {
      return { lang: null, ids: [] };
    }
    var ids = Object.keys(locales);
    // 網址 ?lang= 優先：部分瀏覽器（如 Safari 直接開啟本機檔案、內嵌預覽）會停用 localStorage，
    // 只靠 localStorage 會導致切換後重新載入又回到預設語系
    var urlLang = null;
    try {
      urlLang = new URLSearchParams(window.location.search).get('lang');
    } catch (_err) {
      urlLang = null;
    }
    var lang;
    if (urlLang && ids.indexOf(urlLang) !== -1) {
      lang = urlLang;
      saveStoredChoice(LANGUAGE_STORAGE_KEY, lang);
    } else {
      lang = readStoredChoice(LANGUAGE_STORAGE_KEY, ids, DEFAULT_LANGUAGE);
    }
    window.RESUME_DATA = locales[lang];
    return { lang: lang, ids: ids };
  }

  function renderLanguageToggle(data, language) {
    var langBtn = document.getElementById('lang-toggle');
    if (!langBtn) {
      return;
    }
    var toggleUi = data.ui.languageToggle;
    if (!toggleUi || language.ids.length < 2) {
      langBtn.hidden = true;
      return;
    }
    var nextLang = language.ids[(language.ids.indexOf(language.lang) + 1) % language.ids.length];
    langBtn.replaceChildren(
      createEl('span', { text: toggleUi.text, attrs: { lang: toggleUi.textLang } })
    );
    langBtn.setAttribute('aria-label', toggleUi.ariaLabel);
    langBtn.addEventListener('click', function () {
      saveStoredChoice(LANGUAGE_STORAGE_KEY, nextLang);
      // 以 ?lang= 帶入目標語系後重新載入，不依賴 localStorage 是否可用；
      // 其他偏好（主題、風格、版面、微粒）仍由 localStorage 保留
      var nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('lang', nextLang);
      window.location.assign(nextUrl.toString());
    });
  }

  function renderHeader(data) {
    var brandEl = document.getElementById('brand-mark');
    if (brandEl) {
      brandEl.textContent = data.ui.brandCode;
    }

    var navEl = document.getElementById('site-nav');
    if (navEl) {
      navEl.setAttribute('aria-label', data.ui.navAriaLabel);
      var navFrag = document.createDocumentFragment();
      data.ui.navItems.forEach(function (item) {
        var link = createEl('a', {
          className: 'nav-link',
          text: item.label,
          attrs: { href: '#' + item.id }
        });
        navFrag.appendChild(link);
      });
      navEl.replaceChildren(navFrag);
    }

    var toggleBtn = document.getElementById('theme-toggle');
    var currentTheme = readStoredTheme();
    applyTheme(currentTheme, toggleBtn, data.ui.themeToggle);

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-keyshortcuts', 'D');
      toggleBtn.addEventListener('click', function () {
        var nextTheme =
          document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme, toggleBtn, data.ui.themeToggle);
        saveStoredTheme(nextTheme);
      });
    }
  }

  function copyTextToClipboard(text, button, actionsUi) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        function () {
          button.textContent = actionsUi.copiedEmail;
          window.setTimeout(function () {
            button.textContent = actionsUi.copyEmail;
          }, 1800);
        },
        function () {
          button.textContent = actionsUi.copyFailed;
        }
      );
      return;
    }
    button.textContent = actionsUi.copyFailed;
  }

  function renderHero(data) {
    var section = document.getElementById('top');
    if (!section) {
      return;
    }

    var grid = createEl('div', { className: 'hero-grid' });
    var mainCol = createEl('div');

    var metaRow = createEl('div', { className: 'hero-meta-row' });
    metaRow.appendChild(createEl('span', { className: 'mono-badge', text: data.profile.location }));

    var nameHeading = createEl('h1', {
      className: 'hero-name',
      text: data.profile.name,
      attrs: { id: 'hero-name' }
    });
    if (data.profile.preferredName) {
      nameHeading.appendChild(
        createEl('span', {
          className: 'hero-preferred',
          text: '(' + data.profile.preferredName + ')'
        })
      );
    }

    var headline = createEl('p', {
      className: 'hero-headline',
      text: data.profile.headline
    });
    var summary = createEl('p', {
      className: 'hero-summary',
      text: data.profile.summary
    });

    mainCol.append(metaRow, nameHeading, headline, summary);

    var contactCard = createEl('aside', { className: 'hero-contact-card' });
    data.profile.contacts.forEach(function (contact) {
      var item = createEl('div', { className: 'contact-item' });
      item.appendChild(createEl('span', { className: 'contact-label', text: contact.label }));

      var row = createEl('div', { className: 'contact-action-row' });
      row.appendChild(
        createSafeLink(contact.href, contact.value, 'contact-link', Boolean(contact.external))
      );

      if (contact.copyable) {
        var copyBtn = createEl('button', {
          className: 'control-btn',
          text: data.ui.actions.copyEmail,
          attrs: { type: 'button' }
        });
        copyBtn.addEventListener('click', function () {
          copyTextToClipboard(contact.value, copyBtn, data.ui.actions);
        });
        row.appendChild(copyBtn);
      }

      item.appendChild(row);
      contactCard.appendChild(item);
    });

    grid.append(mainCol, contactCard);

    var skillNames = [];
    (data.skills || []).forEach(function (skillGroup) {
      (skillGroup.items || []).forEach(function (skill) {
        if (skillNames.indexOf(skill) === -1) {
          skillNames.push(skill);
        }
      });
    });

    if (skillNames.length === 0) {
      section.replaceChildren(grid);
      return;
    }

    function buildSkillGroup(isClone) {
      var list = createEl('ul', { className: 'hero-skill-group' });
      if (isClone) {
        list.setAttribute('aria-hidden', 'true');
      }
      skillNames.forEach(function (skill) {
        list.appendChild(createEl('li', { className: 'hero-skill-tag', text: skill }));
      });
      return list;
    }

    var marquee = createEl('div', {
      className: 'hero-skills-marquee',
      attrs: { role: 'region', 'aria-label': data.ui.sections.coreSkillsLabel }
    });
    marquee.appendChild(
      createEl('span', { className: 'hero-skills-label', text: data.ui.sections.coreSkillsLabel })
    );
    var viewport = createEl('div', { className: 'hero-skills-viewport' });
    var track = createEl('div', { className: 'hero-skills-track' });
    track.append(buildSkillGroup(false), buildSkillGroup(true));
    viewport.appendChild(track);
    marquee.appendChild(viewport);

    section.replaceChildren(grid, marquee);
  }

  function renderLookingFor(data) {
    var section = document.getElementById('looking-for');
    if (!section) {
      return;
    }

    var card = createEl('div', { className: 'looking-for-card' });

    var headerCol = createEl('div', { className: 'looking-for-header' });
    var pill = createEl('span', { className: 'status-pill' });
    pill.append(
      createEl('span', { className: 'status-dot', attrs: { 'aria-hidden': 'true' } }),
      createEl('span', { text: data.lookingFor.statusLabel })
    );
    var title = createEl('h2', {
      className: 'looking-for-title',
      text: data.ui.sections.lookingForTitle,
      attrs: { id: 'looking-for-title' }
    });
    var loc = createEl('p', {
      className: 'looking-for-location',
      text: data.lookingFor.locationPreference
    });
    headerCol.append(pill, title, loc);

    var rolesList = createEl('ul', { className: 'looking-for-list' });
    data.lookingFor.targetRoles.forEach(function (role) {
      rolesList.appendChild(createEl('li', { text: role }));
    });

    var focusList = createEl('ul', { className: 'looking-for-list' });
    data.lookingFor.focusAreas.forEach(function (area) {
      focusList.appendChild(createEl('li', { text: area }));
    });

    card.append(headerCol, rolesList, focusList);
    section.replaceChildren(card);
  }

  function createSectionHeader(tagText, titleText, titleId, subtitleText) {
    var header = createEl('div', { className: 'section-header' });
    var group = createEl('div', { className: 'section-heading-group' });
    group.append(
      createEl('span', { className: 'section-tag', text: tagText }),
      createEl('h2', { className: 'section-title', text: titleText, attrs: { id: titleId } })
    );
    header.appendChild(group);

    if (subtitleText) {
      header.appendChild(createEl('span', { className: 'section-subtitle', text: subtitleText }));
    }
    return header;
  }

  function renderHighlights(data) {
    var section = document.getElementById('highlights');
    if (!section) {
      return;
    }

    var header = createSectionHeader(
      data.ui.sections.highlightsTag,
      data.ui.sections.highlightsTitle,
      'highlights-title'
    );

    var grid = createEl('div', { className: 'highlights-grid' });
    data.highlights.forEach(function (hl) {
      var card = createEl('article', { className: 'highlight-card' });

      var top = createEl('div', { className: 'highlight-top' });
      top.append(
        createEl('span', { className: 'highlight-id', text: hl.id }),
        createEl('span', { className: 'mono-badge', text: hl.company })
      );

      card.append(
        top,
        createEl('div', {
          className: 'highlight-metric',
          text: hl.metric,
          attrs: { 'data-count-value': hl.metric, 'aria-label': hl.metric }
        }),
        createEl('span', { className: 'highlight-baseline', text: hl.baseline }),
        createEl('h3', { className: 'highlight-title', text: hl.title }),
        createEl('p', { className: 'highlight-desc', text: hl.description })
      );
      grid.appendChild(card);
    });

    section.replaceChildren(header, grid);
  }

  function renderRoleFit(data) {
    var section = document.getElementById('role-fit');
    if (!section || !Array.isArray(data.roleFit)) {
      return;
    }

    var header = createSectionHeader(
      data.ui.sections.roleFitTag,
      data.ui.sections.roleFitTitle,
      'role-fit-title',
      data.ui.sections.roleFitSubtitle
    );
    var grid = createEl('div', { className: 'role-fit-grid' });

    data.roleFit.forEach(function (item, index) {
      var card = createEl('article', {
        className: 'role-fit-card role-fit-card--' + (index + 1)
      });
      card.append(
        createEl('span', { className: 'role-fit-id', text: item.id }),
        createEl('h3', { className: 'role-fit-pain', text: item.painPoint }),
        createEl('span', {
          className: 'role-fit-evidence-label',
          text: data.ui.sections.roleFitEvidenceLabel
        }),
        createEl('p', { className: 'role-fit-evidence', text: item.evidence })
      );
      grid.appendChild(card);
    });

    section.replaceChildren(header, grid);
  }

  function renderCaseStudies(data) {
    var section = document.getElementById('cases');
    if (!section) {
      return;
    }

    var header = createSectionHeader(
      data.ui.sections.casesTag,
      data.ui.sections.casesTitle,
      'cases-title',
      data.ui.sections.casesSubtitle
    );

    var pConfig = data.ui.sections.casePerspectiveSwitcher;
    var pOptions = pConfig && Array.isArray(pConfig.options) ? pConfig.options : [];
    var validPerspectives = pOptions.map(function (o) {
      return o.id;
    });
    var activePerspective = readStoredChoice(PERSPECTIVE_STORAGE_KEY, validPerspectives, 'ux');

    var perspectiveBar = null;
    var perspectiveHint = null;
    var perspectiveHintText = null;
    var perspectiveHintLive = null;
    var pButtons = [];
    var caseParRefs = [];
    var stack = null;

    function getPerspectiveCopy(cs, perspectiveId) {
      if (cs.perspectives && cs.perspectives[perspectiveId]) {
        return cs.perspectives[perspectiveId];
      }
      if (cs.perspectives && cs.perspectives.ux) {
        return cs.perspectives.ux;
      }
      return {
        problem: cs.problem || '',
        action: cs.action || '',
        result: cs.result || ''
      };
    }

    function applyPerspective(perspectiveId) {
      activePerspective = perspectiveId;
      pButtons.forEach(function (entry) {
        entry.btn.setAttribute('aria-pressed', String(entry.id === perspectiveId));
      });
      if (perspectiveHintText && perspectiveHintLive) {
        var matched = null;
        pOptions.forEach(function (o) {
          if (o.id === perspectiveId) {
            matched = o;
          }
        });
        var hintText = matched ? matched.hint : '';
        typewriteText(perspectiveHintText, hintText);
        perspectiveHintLive.textContent = hintText;
      }
      caseParRefs.forEach(function (ref) {
        var copy = getPerspectiveCopy(ref.cs, perspectiveId);
        ref.problemEl.textContent = copy.problem;
        ref.actionEl.textContent = copy.action;
        ref.resultEl.textContent = copy.result;
      });
      restartCaseStagger(stack);
    }

    if (pConfig && pOptions.length > 0) {
      perspectiveBar = createEl('div', { className: 'perspective-bar' });
      perspectiveBar.appendChild(
        createEl('span', { className: 'style-bar-label', text: pConfig.label })
      );
      var pGroup = createEl('div', {
        className: 'style-btn-group',
        attrs: { role: 'group', 'aria-label': pConfig.ariaLabel, 'aria-keyshortcuts': 'V' }
      });

      pOptions.forEach(function (opt) {
        var btn = createEl('button', {
          className: 'style-btn',
          text: opt.label,
          attrs: {
            type: 'button',
            'aria-pressed': String(opt.id === activePerspective)
          }
        });
        btn.addEventListener('click', function () {
          applyPerspective(opt.id);
          saveStoredChoice(PERSPECTIVE_STORAGE_KEY, opt.id);
        });
        pButtons.push({ id: opt.id, btn: btn });
        pGroup.appendChild(btn);
      });

      perspectiveBar.appendChild(pGroup);
      perspectiveHint = createEl('p', {
        className: 'perspective-hint'
      });
      perspectiveHintText = createEl('span', {
        className: 'perspective-hint-text',
        attrs: { 'aria-hidden': 'true' }
      });
      perspectiveHintLive = createEl('span', {
        className: 'sr-only',
        attrs: { 'aria-live': 'polite' }
      });
      perspectiveHint.append(perspectiveHintText, perspectiveHintLive);
    }

    var labels = data.ui.sections.caseLabels;
    stack = createEl('div', { className: 'cases-stack is-staggering' });

    data.caseStudies.forEach(function (cs, idx) {
      var card = createEl('article', { className: 'case-card' });

      var cardHeader = createEl('div', { className: 'case-header' });
      var meta = createEl('div', { className: 'case-meta' });
      var metaLeft = createEl('div', { className: 'case-meta-left' });
      metaLeft.append(
        createEl('span', { className: 'mono-badge', text: cs.id }),
        createEl('span', { className: 'mono-badge', text: cs.company })
      );
      meta.append(
        metaLeft,
        createEl('span', { className: 'mono-badge', text: cs.period })
      );

      var title = createEl('h3', { className: 'case-title', text: cs.title });
      var tags = createEl('ul', { className: 'tag-list' });
      cs.tags.forEach(function (tag) {
        tags.appendChild(createEl('li', { className: 'tech-tag', text: tag }));
      });
      cardHeader.append(meta, title, tags);

      var parGrid = createEl('div', { className: 'par-grid' });
      var initialCopy = getPerspectiveCopy(cs, activePerspective);

      var problemP = createEl('p', { className: 'par-text', text: initialCopy.problem });
      var actionP = createEl('p', { className: 'par-text', text: initialCopy.action });
      var resultP = createEl('p', { className: 'par-text', text: initialCopy.result });

      caseParRefs.push({
        cs: cs,
        problemEl: problemP,
        actionEl: actionP,
        resultEl: resultP
      });

      [
        { label: labels.problem, pEl: problemP },
        { label: labels.action, pEl: actionP },
        { label: labels.result, pEl: resultP }
      ].forEach(function (par) {
        var cell = createEl('div', { className: 'par-cell' });
        cell.append(
          createEl('span', { className: 'par-label', text: par.label }),
          par.pEl
        );
        parGrid.appendChild(cell);
      });

      card.append(cardHeader, parGrid);

      if (Array.isArray(cs.architectureNotes) && cs.architectureNotes.length > 0) {
        var footer = createEl('div', { className: 'case-footer' });
        var drawerId = 'case-drawer-' + idx;

        var toggleBtn = createEl('button', {
          className: 'case-toggle-btn',
          attrs: {
            type: 'button',
            'aria-expanded': 'false',
            'aria-controls': drawerId
          }
        });
        var chevron = createEl('span', {
          className: 'case-toggle-chevron',
          text: '›',
          attrs: { 'aria-hidden': 'true' }
        });
        var btnText = createEl('span', { text: labels.expand });
        toggleBtn.append(chevron, btnText);

        var drawer = createEl('div', {
          className: 'case-drawer',
          attrs: { id: drawerId, 'aria-hidden': 'true' }
        });
        var drawerInner = createEl('div', { className: 'case-drawer-inner' });
        var drawerContent = createEl('div', { className: 'case-drawer-content' });
        drawerContent.appendChild(
          createEl('span', { className: 'case-drawer-title', text: labels.architecture })
        );
        var archList = createEl('ul', { className: 'arch-list' });
        cs.architectureNotes.forEach(function (note) {
          archList.appendChild(createEl('li', { text: note }));
        });
        drawerContent.appendChild(archList);
        drawerInner.appendChild(drawerContent);
        drawer.appendChild(drawerInner);

        toggleBtn.addEventListener('click', function () {
          var isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
          var nextOpen = !isOpen;
          toggleBtn.setAttribute('aria-expanded', String(nextOpen));
          btnText.textContent = nextOpen ? labels.collapse : labels.expand;
          drawer.classList.toggle('is-open', nextOpen);
          drawer.setAttribute('aria-hidden', String(!nextOpen));
        });

        footer.append(toggleBtn, drawer);
        card.appendChild(footer);
      }

      stack.appendChild(card);
    });

    var children = [header];
    if (perspectiveBar && perspectiveHint) {
      children.push(perspectiveBar, perspectiveHint);
      applyPerspective(activePerspective);
    }
    children.push(stack);
    section.replaceChildren.apply(section, children);
  }

  function buildTagList(tags) {
    var ul = createEl('ul', { className: 'tag-list' });
    (tags || []).forEach(function (tag) {
      ul.appendChild(createEl('li', { className: 'tech-tag', text: tag }));
    });
    return ul;
  }

  function buildExperienceBody(exp, compactOnly) {
    var body = createEl('div', { className: 'exp-body' });

    if (compactOnly && exp.summary) {
      body.appendChild(createEl('p', { className: 'early-exp-summary', text: exp.summary }));
    } else if (Array.isArray(exp.groups)) {
      exp.groups.forEach(function (group) {
        var groupEl = createEl('div', { className: 'exp-group' });
        groupEl.appendChild(
          createEl('h4', { className: 'exp-group-title', text: group.category })
        );
        var ul = createEl('ul', { className: 'exp-bullets' });
        group.items.forEach(function (bullet) {
          ul.appendChild(createEl('li', { text: bullet }));
        });
        groupEl.appendChild(ul);
        body.appendChild(groupEl);
      });
    }

    if (Array.isArray(exp.tags) && exp.tags.length > 0) {
      body.appendChild(buildTagList(exp.tags));
    }

    return body;
  }

  function buildExperienceCard(exp, compactOnly) {
    var card = createEl('article', {
      className: 'exp-card',
      attrs: { 'data-exp-id': exp.id || exp.company }
    });

    var sidebar = createEl('div', { className: 'exp-sidebar' });
    sidebar.append(
      createEl('span', { className: 'exp-period', text: exp.period }),
      createEl('h3', { className: 'exp-company', text: exp.company }),
      createEl('p', { className: 'exp-role', text: exp.role }),
      createEl('span', { className: 'exp-location', text: exp.location })
    );

    card.append(sidebar, buildExperienceBody(exp, compactOnly));
    return card;
  }

  function buildEarlyAccordion(earlyExps, switcherUi) {
    var wrapper = createEl('div', { className: 'early-accordion-card' });
    var header = createEl('div', { className: 'early-accordion-header' });
    var meta = createEl('div', { className: 'early-accordion-meta' });
    meta.append(
      createEl('h3', { className: 'early-accordion-title', text: switcherUi.earlyAccordionTitle }),
      createEl('span', {
        className: 'mono-badge',
        text: earlyExps.length + ' ' + switcherUi.earlyAccordionCountSuffix
      })
    );

    var drawerId = 'early-exp-drawer';
    var toggleBtn = createEl('button', {
      className: 'case-toggle-btn',
      attrs: {
        type: 'button',
        'aria-expanded': 'false',
        'aria-controls': drawerId
      }
    });
    var chevron = createEl('span', {
      className: 'case-toggle-chevron',
      text: '›',
      attrs: { 'aria-hidden': 'true' }
    });
    var labelSpan = createEl('span', { text: switcherUi.earlyToggleExpand });
    toggleBtn.append(chevron, labelSpan);

    header.append(meta, toggleBtn);

    var drawer = createEl('div', {
      className: 'early-accordion-drawer',
      attrs: { id: drawerId, 'aria-hidden': 'true' }
    });
    var inner = createEl('div', { className: 'early-accordion-inner' });
    var list = createEl('div', { className: 'early-exp-list' });

    earlyExps.forEach(function (exp) {
      var item = createEl('article', {
        className: 'early-exp-item',
        attrs: { 'data-exp-id': exp.id || exp.company }
      });
      var top = createEl('div', { className: 'early-exp-top' });
      top.append(
        createEl('span', {
          className: 'early-exp-title',
          text: exp.company + ' · ' + exp.role
        }),
        createEl('span', { className: 'mono-badge', text: exp.period })
      );
      item.append(top);
      if (exp.summary) {
        item.appendChild(createEl('p', { className: 'early-exp-summary', text: exp.summary }));
      }
      if (Array.isArray(exp.tags) && exp.tags.length > 0) {
        item.appendChild(buildTagList(exp.tags));
      }
      list.appendChild(item);
    });

    inner.appendChild(list);
    drawer.appendChild(inner);

    toggleBtn.addEventListener('click', function () {
      var isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      var nextOpen = !isOpen;
      toggleBtn.setAttribute('aria-expanded', String(nextOpen));
      labelSpan.textContent = nextOpen
        ? switcherUi.earlyToggleCollapse
        : switcherUi.earlyToggleExpand;
      drawer.classList.toggle('is-open', nextOpen);
      drawer.setAttribute('aria-hidden', String(!nextOpen));
    });

    wrapper.append(header, drawer);
    return wrapper;
  }

  function renderMasterDetailExperience(section, header, data) {
    var experiences = data.experience || [];
    if (experiences.length === 0) {
      section.replaceChildren(header);
      return;
    }

    if (activeMasterDetailIndex >= experiences.length) {
      activeMasterDetailIndex = 0;
    }

    var shell = createEl('div', { className: 'master-detail-shell' });
    var tabList = createEl('div', {
      className: 'md-tabs',
      attrs: {
        role: 'tablist',
        'aria-orientation': 'vertical',
        'aria-label': data.ui.sectionLayoutSwitcher.masterDetailListLabel
      }
    });

    var stage = createEl('div', {
      className: 'md-stage',
      attrs: { role: 'tabpanel', tabindex: '0' }
    });

    var tabButtons = [];

    function selectIndex(idx, shouldFocus) {
      activeMasterDetailIndex = idx;
      var exp = experiences[idx];
      var isEarly = idx >= 3;

      tabButtons.forEach(function (btn, bIdx) {
        var isSelected = bIdx === idx;
        btn.setAttribute('aria-selected', String(isSelected));
        btn.setAttribute('tabindex', isSelected ? '0' : '-1');
      });

      if (shouldFocus && tabButtons[idx]) {
        tabButtons[idx].focus();
      }

      var tabId = 'md-tab-' + idx;
      stage.setAttribute('aria-labelledby', tabId);

      var stageHeader = createEl('div', { className: 'md-stage-header' });
      var stageTop = createEl('div', { className: 'md-stage-top' });
      stageTop.append(
        createEl('h3', { className: 'md-stage-company', text: exp.company }),
        createEl('span', { className: 'mono-badge', text: exp.period })
      );
      stageHeader.append(
        stageTop,
        createEl('p', { className: 'exp-role', text: exp.role + ' · ' + exp.location })
      );

      stage.replaceChildren(stageHeader, buildExperienceBody(exp, isEarly));
    }

    experiences.forEach(function (exp, idx) {
      var tabId = 'md-tab-' + idx;
      var btn = createEl('button', {
        className: 'md-tab',
        attrs: {
          id: tabId,
          type: 'button',
          role: 'tab',
          'aria-selected': String(idx === activeMasterDetailIndex),
          tabindex: idx === activeMasterDetailIndex ? '0' : '-1'
        }
      });

      btn.append(
        createEl('span', { className: 'md-tab-period', text: exp.period }),
        createEl('span', { className: 'md-tab-company', text: exp.company }),
        createEl('span', { className: 'md-tab-role', text: exp.role })
      );

      btn.addEventListener('click', function () {
        selectIndex(idx, false);
      });

      btn.addEventListener('keydown', function (ev) {
        var nextIdx = null;
        if (ev.key === 'ArrowDown') {
          nextIdx = (idx + 1) % experiences.length;
        } else if (ev.key === 'ArrowUp') {
          nextIdx = (idx - 1 + experiences.length) % experiences.length;
        } else if (ev.key === 'Home') {
          nextIdx = 0;
        } else if (ev.key === 'End') {
          nextIdx = experiences.length - 1;
        }
        if (nextIdx !== null) {
          ev.preventDefault();
          selectIndex(nextIdx, true);
        }
      });

      tabButtons.push(btn);
      tabList.appendChild(btn);
    });

    selectIndex(activeMasterDetailIndex, false);
    shell.append(tabList, stage);
    section.replaceChildren(header, shell);
  }

  function renderTimelineExperience(section, header, data) {
    var shell = createEl('div', { className: 'timeline-shell' });
    (data.experience || []).forEach(function (exp, idx) {
      var row = createEl('div', { className: 'timeline-item' });
      row.appendChild(
        createEl('div', {
          className: 'timeline-year',
          text: exp.yearLabel || exp.period
        })
      );

      var track = createEl('div', { className: 'timeline-track', attrs: { 'aria-hidden': 'true' } });
      track.appendChild(createEl('span', { className: 'timeline-dot' }));

      var cardWrap = createEl('div', { className: 'timeline-card-wrap' });
      // 第 4 份以後早期經歷於時間軸中精簡為 1 句核心貢獻
      cardWrap.appendChild(buildExperienceCard(exp, idx >= 3));

      row.append(track, cardWrap);
      shell.appendChild(row);
    });

    section.replaceChildren(header, shell);
  }

  function syncSpyHighlights(data, expEntries, skillTagButtons) {
    var activeExp = null;
    (data.experience || []).forEach(function (exp) {
      if ((exp.id || exp.company) === activeSpyExpId) {
        activeExp = exp;
      }
    });
    var activeTags = activeExp && Array.isArray(activeExp.tags) ? activeExp.tags : [];

    expEntries.forEach(function (entry) {
      var id = entry.exp.id || entry.exp.company;
      entry.card.classList.toggle('is-spy-active', id === activeSpyExpId);
    });

    skillTagButtons.forEach(function (btnEntry) {
      var isMatched = activeTags.indexOf(btnEntry.tag) !== -1;
      var isSelected = activeSpyFilterTag === btnEntry.tag;
      btnEntry.btn.classList.toggle('is-tag-highlighted', isMatched);
      btnEntry.btn.classList.toggle('is-tag-selected', isSelected);
      btnEntry.btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function renderCareerSuite(data) {
    if (activeSpyObserver) {
      activeSpyObserver.disconnect();
      activeSpyObserver = null;
    }

    var expSection = document.getElementById('experience');
    var skillsSection = document.getElementById('skills');
    if (!expSection || !skillsSection) {
      return;
    }

    var expHeader = createSectionHeader(
      data.ui.sections.experienceTag,
      data.ui.sections.experienceTitle,
      'experience-title'
    );
    var skillsHeader = createSectionHeader(
      data.ui.sections.skillsTag,
      data.ui.sections.skillsTitle,
      'skills-title'
    );

    var isScrollSpy = activeSectionLayout === 'scroll-spy';
    var skillTagButtons = [];
    var expEntries = [];
    var spyHintBar = null;
    var spyStatusText = null;
    var spyClearBtn = null;
    var spyEmptyNote = null;

    // 1. 渲染技能區塊（依模式支援一般篩選或 Scroll Spy 雙向按鈕）
    var skillsGrid = createEl('div', { className: 'skills-grid' });
    var skillCards = [];

    function applySpyFilter(tag) {
      activeSpyFilterTag = tag;
      var visibleCount = 0;

      expEntries.forEach(function (entry) {
        var tags = entry.exp.tags || [];
        var matches = !tag || tags.indexOf(tag) !== -1;
        entry.card.classList.toggle('is-filtered-out', !matches);
        if (matches) {
          visibleCount += 1;
        }
      });

      if (spyEmptyNote) {
        spyEmptyNote.classList.toggle('is-hidden', visibleCount > 0);
      }
      if (spyStatusText && spyClearBtn) {
        if (tag) {
          spyStatusText.textContent =
            data.ui.sectionLayoutSwitcher.scrollSpyActiveFilterPrefix + tag;
          spyClearBtn.classList.remove('is-hidden');
        } else {
          spyStatusText.textContent = data.ui.sectionLayoutSwitcher.scrollSpyHint;
          spyClearBtn.classList.add('is-hidden');
        }
      }

      syncSpyHighlights(data, expEntries, skillTagButtons);
    }

    data.skills.forEach(function (skill) {
      var card = createEl('article', { className: 'skill-card' });
      var cardHeader = createEl('div', { className: 'skill-card-header' });
      cardHeader.append(
        createEl('h3', { className: 'skill-category', text: skill.category }),
        createEl('span', {
          className: 'skill-companies',
          text: data.ui.sections.skillsAppliedPrefix + skill.companies.join(' / ')
        })
      );

      var tagsUl = createEl('ul', { className: 'tag-list' });
      skill.items.forEach(function (item) {
        var li = createEl('li');
        if (isScrollSpy) {
          var tagBtn = createEl('button', {
            className: 'tech-tag spy-skill-btn',
            text: item,
            attrs: { type: 'button', 'aria-pressed': 'false' }
          });
          tagBtn.addEventListener('click', function () {
            var nextTag = activeSpyFilterTag === item ? null : item;
            applySpyFilter(nextTag);
          });
          li.appendChild(tagBtn);
          skillTagButtons.push({ tag: item, btn: tagBtn });
        } else {
          li.className = 'tech-tag';
          li.textContent = item;
        }
        tagsUl.appendChild(li);
      });

      card.append(
        cardHeader,
        tagsUl,
        createEl('p', { className: 'skill-evidence', text: skill.evidence })
      );
      skillsGrid.appendChild(card);
      skillCards.push({ el: card, companies: skill.companies });
    });

    if (!isScrollSpy) {
      var companiesMap = {};
      var companyNames = [];
      data.skills.forEach(function (skill) {
        skill.companies.forEach(function (company) {
          if (!companiesMap[company]) {
            companiesMap[company] = true;
            companyNames.push(company);
          }
        });
      });

      var filterBar = createEl('div', {
        className: 'filter-bar',
        attrs: { role: 'group', 'aria-label': data.ui.sections.skillsFilterAriaLabel }
      });
      var filterOptions = [{ key: 'ALL', label: data.ui.sections.skillsFilterAll }].concat(
        companyNames.map(function (c) {
          return { key: c, label: c };
        })
      );
      var buttons = [];
      filterOptions.forEach(function (opt, idx) {
        var btn = createEl('button', {
          className: 'filter-btn',
          text: opt.label,
          attrs: { type: 'button', 'aria-pressed': idx === 0 ? 'true' : 'false' }
        });
        btn.addEventListener('click', function () {
          buttons.forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
          skillCards.forEach(function (cardObj) {
            var match = opt.key === 'ALL' || cardObj.companies.indexOf(opt.key) !== -1;
            cardObj.el.classList.toggle('is-hidden', !match);
          });
        });
        buttons.push(btn);
        filterBar.appendChild(btn);
      });
      skillsHeader.appendChild(filterBar);
    }

    skillsSection.replaceChildren(skillsHeader, skillsGrid);

    // 2. 依 SECTION LAYOUT 渲染工作經歷區塊
    if (activeSectionLayout === 'master-detail') {
      renderMasterDetailExperience(expSection, expHeader, data);
    } else if (activeSectionLayout === 'timeline') {
      renderTimelineExperience(expSection, expHeader, data);
    } else {
      var allExps = data.experience || [];
      var recentExps = allExps.slice(0, 3);
      var earlyExps = allExps.slice(3);
      var list = createEl('div', { className: 'experience-list' });
      var expChildren = [expHeader];

      if (isScrollSpy) {
        spyHintBar = createEl('div', { className: 'spy-hint-bar' });
        spyStatusText = createEl('span', {
          text: data.ui.sectionLayoutSwitcher.scrollSpyHint
        });
        spyClearBtn = createEl('button', {
          className: 'control-btn is-hidden',
          text: data.ui.sectionLayoutSwitcher.scrollSpyClearFilter,
          attrs: { type: 'button' }
        });
        spyClearBtn.addEventListener('click', function () {
          applySpyFilter(null);
        });
        spyHintBar.append(spyStatusText, spyClearBtn);
        expChildren.push(spyHintBar);

        spyEmptyNote = createEl('p', {
          className: 'spy-empty-note is-hidden',
          text: data.ui.sectionLayoutSwitcher.scrollSpyEmptyMatch
        });
      }

      recentExps.forEach(function (exp) {
        var card = buildExperienceCard(exp, false);
        var expId = exp.id || exp.company;
        if (isScrollSpy) {
          card.addEventListener('mouseenter', function () {
            activeSpyExpId = expId;
            syncSpyHighlights(data, expEntries, skillTagButtons);
          });
          card.addEventListener('focusin', function () {
            activeSpyExpId = expId;
            syncSpyHighlights(data, expEntries, skillTagButtons);
          });
        }
        expEntries.push({ exp: exp, card: card });
        list.appendChild(card);
      });

      expChildren.push(list);
      if (spyEmptyNote) {
        expChildren.push(spyEmptyNote);
      }

      if (earlyExps.length > 0) {
        expChildren.push(buildEarlyAccordion(earlyExps, data.ui.sectionLayoutSwitcher));
      }

      expSection.replaceChildren.apply(expSection, expChildren);

      if (isScrollSpy && expEntries.length > 0) {
        activeSpyExpId = expEntries[0].exp.id || expEntries[0].exp.company;
        syncSpyHighlights(data, expEntries, skillTagButtons);

        if (typeof window.IntersectionObserver === 'function') {
          activeSpyObserver = new window.IntersectionObserver(
            function (entries) {
              var bestEntry = null;
              entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                  if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
                    bestEntry = entry;
                  }
                }
              });
              if (bestEntry) {
                activeSpyExpId = bestEntry.target.getAttribute('data-exp-id');
                syncSpyHighlights(data, expEntries, skillTagButtons);
              }
            },
            { rootMargin: '-20% 0px -45% 0px', threshold: [0.1, 0.4, 0.7] }
          );
          expEntries.forEach(function (entry) {
            activeSpyObserver.observe(entry.card);
          });
        }
      }
    }

    // 3. 學歷與專業認證
    renderCredentials(data);
  }

  function applyParticleStage(isActive, data) {
    applyParticleStageControls(isActive, data);
    if (particleState && particleState.frame) {
      window.cancelAnimationFrame(particleState.frame);
      particleState.frame = 0;
    }
    if (isActive && particleState) {
      particleState.mode = 'particle-stage';
      particleState.accent = readParticleColors().accent;
      particleState.muted = readParticleColors().muted;
      resetParticlePositions();
      if (prefersReducedMotion()) {
        drawParticleFrame(performance.now(), true);
      } else {
        particleState.frame = window.requestAnimationFrame(drawParticleFrame);
      }
    } else if (particleState) {
      particleState.mode = 'off';
      particleState.context.clearRect(0, 0, particleState.width, particleState.height);
      if (!isActive) {
        var savedParticleModes = ['magnetic', 'dot-matrix', 'constellation', 'flow-field', 'off'].concat(
          EXTRA_PARTICLE_MODES.map(function (mode) { return mode.id; })
        );
        var savedMode = readStoredChoice(PARTICLE_STORAGE_KEY, savedParticleModes, 'off');
        if (savedMode !== 'off') {
          particleState.mode = savedMode;
          resetParticlePositions();
          if (prefersReducedMotion()) {
            drawParticleFrame(performance.now(), true);
          } else {
            particleState.frame = window.requestAnimationFrame(drawParticleFrame);
          }
        }
      }
    }
    if (isActive) {
      if (!document.getElementById('particle-stage-root')) {
        renderParticleStage(data);
      }
    } else {
      clearParticleStage();
    }
  }

  function applyParticleStageControls(isActive, data) {
    var bar = document.getElementById('particle-switcher-bar');
    var controls = bar ? bar.querySelectorAll('.style-btn') : [];
    Array.prototype.forEach.call(controls, function (button) {
      button.disabled = isActive;
      button.setAttribute('aria-disabled', String(isActive));
      if (isActive) {
        button.setAttribute('title', data.ui.particleSwitcher.stageTitle);
      } else {
        button.removeAttribute('title');
      }
    });
    if (!bar) return;
    var group = bar.querySelector('.style-btn-group');
    var hint = bar.querySelector('.particle-stage-hint');
    if (isActive && !hint && group) {
      hint = createEl('span', { className: 'particle-stage-hint', text: data.ui.particleSwitcher.stageHint });
      group.appendChild(hint);
    } else if (!isActive && hint) {
      hint.remove();
    }
  }

  function clearParticleStage() {
    var stage = document.getElementById('particle-stage-root');
    if (stage) stage.remove();
    document.body.classList.remove('particle-stage-active');
  }

  function renderParticleStage(data) {
    clearParticleStage();
    var stageConfig = data.ui.particleStage;
    if (!stageConfig) return;
    var root = createEl('div', { className: 'particle-stage-root', attrs: { id: 'particle-stage-root' } });
    var nav = createEl('nav', { className: 'stage-rail', attrs: { 'aria-label': stageConfig.label } });
    var main = createEl('main', { className: 'stage-main' });
    var sections = [];

    stageConfig.chapters.forEach(function (chapter, index) {
      var section = createEl('section', {
        className: 'stage-chapter stage-chapter--' + chapter.kind,
        attrs: { id: chapter.id, 'data-stage-kind': chapter.kind }
      });
      var side = createEl('div', { className: 'stage-side' });
      side.append(
        createEl('span', { className: 'stage-index', text: chapter.number }),
        createEl('h2', { className: 'stage-heading', text: chapter.roman + ' ' + chapter.title })
      );
      var frame = createEl('div', { className: 'stage-frame' });
      frame.setAttribute('data-stage-index', String(index));

      if (chapter.kind === 'flow') {
        frame.append(
          createEl('span', { className: 'stage-kicker', text: data.profile.headline }),
          createEl('h3', { className: 'stage-display', text: data.profile.name + ' / ' + data.profile.preferredName }),
          createEl('p', { className: 'stage-copy', text: data.profile.summary })
        );
      } else if (chapter.kind === 'metrics') {
        var metricList = createEl('div', { className: 'stage-metric-list' });
        data.highlights.forEach(function (metric) {
          var item = createEl('article', { className: 'stage-metric-item', attrs: { tabindex: '0' } });
          item.append(
            createEl('span', { className: 'stage-metric-company', text: metric.company }),
            createEl('strong', { className: 'stage-kpi', text: metric.metric }),
            createEl('span', { className: 'stage-metric-title', text: metric.title })
          );
          item.addEventListener('pointerenter', function () { setStageFocus(1, indexOfNode(item)); });
          item.addEventListener('focus', function () { setStageFocus(1, indexOfNode(item)); });
          metricList.appendChild(item);
        });
        frame.appendChild(metricList);
      } else if (chapter.kind === 'cases') {
        var caseList = createEl('div', { className: 'stage-case-list' });
        data.caseStudies.forEach(function (study, caseIndex) {
          var item = createEl('article', { className: 'stage-case-item', attrs: { tabindex: '0' } });
          item.append(
            createEl('span', { className: 'stage-metric-company', text: study.id + ' / ' + study.company }),
            createEl('h3', { text: study.title }),
            createEl('p', { text: study.perspectives && study.perspectives.business ? study.perspectives.business.result : '' })
          );
          item.addEventListener('pointerenter', function () { setStageFocus(2, caseIndex); });
          item.addEventListener('focus', function () { setStageFocus(2, caseIndex); });
          caseList.appendChild(item);
        });
        frame.appendChild(caseList);
      } else {
        var tabs = createEl('div', { className: 'stage-skill-tabs', attrs: { role: 'tablist', 'aria-label': data.ui.sections.skillsTitle } });
        var content = createEl('div', { className: 'stage-skill-content' });
        data.skills.forEach(function (skill, skillIndex) {
          var tab = createEl('button', { className: 'stage-skill-tab', text: skill.category, attrs: { type: 'button', role: 'tab', 'aria-selected': String(skillIndex === 0), 'aria-controls': 'stage-skill-content' } });
          tab.addEventListener('click', function () {
            Array.prototype.forEach.call(tabs.children, function (other) { other.setAttribute('aria-selected', String(other === tab)); });
            renderStageSkillContent(content, skill, skillIndex, stageConfig);
            setStageFocus(3, skillIndex);
          });
          tabs.appendChild(tab);
        });
        content.id = 'stage-skill-content';
        renderStageSkillContent(content, data.skills[0], 0, stageConfig);
        frame.append(tabs, content);
      }

      section.append(side, frame);
      main.appendChild(section);
      sections.push(section);
      var link = createEl('a', { className: 'stage-rail-link', text: chapter.roman, attrs: { href: '#' + chapter.id } });
      link.addEventListener('click', function (event) {
        event.preventDefault();
        section.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      });
      nav.appendChild(link);
    });
    root.append(nav, main);
    document.body.appendChild(root);
    document.body.classList.add('particle-stage-active');
    setupParticleStageObserver(sections, nav);
  }

  function indexOfNode(node) {
    return Array.prototype.indexOf.call(node.parentNode.children, node);
  }

  function renderStageSkillContent(content, skill, index, config) {
    content.replaceChildren(
      createEl('span', { className: 'stage-index', text: '0' + (index + 1) }),
      createEl('h3', { text: skill.category }),
      createEl('p', { text: skill.evidence }),
      buildTagList(skill.items)
    );
    content.setAttribute('data-form', config.skillForms[index % config.skillForms.length]);
  }

  function setupParticleStageObserver(sections, nav) {
    if (!('IntersectionObserver' in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var index = sections.indexOf(entry.target);
          Array.prototype.forEach.call(nav.children, function (link, i) { link.classList.toggle('is-active', i === index); });
          setStageFocus(index, 0);
        }
      });
    }, { threshold: 0.35 });
    sections.forEach(function (section) { observer.observe(section); });
  }

  function setStageFocus(chapter, item) {
    if (!particleState || particleState.mode !== 'particle-stage') return;
    particleState.stageChapter = chapter;
    particleState.stageItem = item;
    particleState.stageChangedAt = performance.now();
  }

  function renderCredentials(data) {
    var section = document.getElementById('education');
    if (!section) {
      return;
    }

    var creds = data.educationAndCerts || {
      education: data.education || [],
      certifications: data.certifications || []
    };

    var header = createSectionHeader(
      data.ui.sections.educationTag,
      data.ui.sections.educationTitle,
      'education-title'
    );

    var grid = createEl('div', { className: 'credentials-grid' });

    var eduPanel = createEl('div', { className: 'credential-panel' });
    eduPanel.appendChild(
      createEl('h3', { className: 'panel-subtitle', text: data.ui.sections.educationSubTitle })
    );
    (creds.education || []).forEach(function (edu) {
      var item = createEl('div', { className: 'edu-item' });
      var top = createEl('div', { className: 'edu-top' });
      top.append(
        createEl('span', { className: 'edu-school', text: edu.school }),
        createEl('span', { className: 'edu-period', text: edu.period })
      );
      item.append(top, createEl('p', { className: 'edu-degree', text: edu.degree }));
      if (edu.note) {
        item.appendChild(createEl('p', { className: 'edu-note', text: edu.note }));
      }
      eduPanel.appendChild(item);
    });

    var certPanel = createEl('div', { className: 'credential-panel' });
    certPanel.appendChild(
      createEl('h3', {
        className: 'panel-subtitle',
        text: data.ui.sections.certificationsSubTitle
      })
    );
    var certList = createEl('ul', { className: 'cert-list' });
    (creds.certifications || []).forEach(function (cert) {
      var li = createEl('li', { className: 'cert-item' });
      li.append(
        createEl('span', { className: 'cert-name', text: cert.name }),
        createEl('span', { className: 'cert-status', text: cert.status })
      );
      certList.appendChild(li);
    });
    certPanel.appendChild(certList);

    grid.append(eduPanel, certPanel);
    section.replaceChildren(header, grid);
  }

  function renderPreInterviewQA(data) {
    var section = document.getElementById('qa');
    if (!section || !Array.isArray(data.preInterviewQA)) {
      return;
    }

    var header = createSectionHeader(
      data.ui.sections.qaTag,
      data.ui.sections.qaTitle,
      'qa-title',
      data.ui.sections.qaSubtitle
    );

    var qaLabels = data.ui.sections.qaLabels;
    var toolbar = createEl('div', { className: 'qa-toolbar' });
    var flipAllButton = createEl('button', {
      className: 'control-btn qa-flip-all',
      text: qaLabels.flipAll,
      attrs: { type: 'button', 'aria-keyshortcuts': 'F' }
    });
    toolbar.appendChild(flipAllButton);

    var stack = createEl('div', {
      className: 'qa-stack',
      attrs: { 'aria-keyshortcuts': 'F' }
    });
    var cardRefs = [];

    function updateFlipAllLabel() {
      var allFlipped = cardRefs.length > 0 && cardRefs.every(function (ref) {
        return ref.button.getAttribute('aria-expanded') === 'true';
      });
      flipAllButton.textContent = allFlipped ? qaLabels.flipAllBack : qaLabels.flipAll;
      flipAllButton.setAttribute('aria-pressed', String(allFlipped));
    }

    function setCardFlipped(ref, nextFlipped) {
      ref.card.classList.toggle('is-flipped', nextFlipped);
      ref.button.setAttribute('aria-expanded', String(nextFlipped));
      ref.button.setAttribute('aria-pressed', String(nextFlipped));
      ref.front.setAttribute('aria-hidden', String(nextFlipped));
      ref.back.setAttribute('aria-hidden', String(!nextFlipped));
    }

    data.preInterviewQA.forEach(function (item) {
      var card = createEl('article', { className: 'qa-card' });
      var toggleBtn = createEl('button', {
        className: 'qa-toggle qa-flip-trigger',
        attrs: {
          type: 'button',
          'aria-expanded': 'false',
          'aria-pressed': 'false'
        }
      });

      var flipInner = createEl('span', { className: 'qa-flip-inner' });
      var front = createEl('span', {
        className: 'qa-face qa-face-front',
        attrs: { 'aria-hidden': 'false' }
      });
      var frontMeta = createEl('span', { className: 'qa-meta-row' });
      frontMeta.append(
        createEl('span', { className: 'mono-badge', text: item.id }),
        createEl('span', { className: 'mono-badge', text: qaLabels.interviewerPrefix + ' · ' + item.topic })
      );
      front.append(
        frontMeta,
        createEl('span', {
          className: 'qa-question',
          text: item.question
        }),
        createEl('span', { className: 'qa-toggle-badge', text: qaLabels.expand })
      );

      var back = createEl('span', {
        className: 'qa-face qa-face-back',
        attrs: { 'aria-hidden': 'true' }
      });
      back.append(
        createEl('span', { className: 'qa-answer-label', text: qaLabels.answerLabel }),
        createEl('span', { className: 'qa-answer-text', text: item.answer }),
        createEl('span', { className: 'qa-toggle-badge', text: qaLabels.collapse })
      );

      flipInner.append(front, back);
      toggleBtn.appendChild(flipInner);

      var ref = {
        card: card,
        button: toggleBtn,
        front: front,
        back: back
      };

      toggleBtn.addEventListener('click', function () {
        var isFlipped = toggleBtn.getAttribute('aria-expanded') === 'true';
        setCardFlipped(ref, !isFlipped);
        updateFlipAllLabel();
      });

      cardRefs.push(ref);
      card.appendChild(toggleBtn);
      stack.appendChild(card);
    });

    flipAllButton.addEventListener('click', function () {
      var allFlipped = cardRefs.every(function (ref) {
        return ref.button.getAttribute('aria-expanded') === 'true';
      });
      cardRefs.forEach(function (ref) {
        setCardFlipped(ref, !allFlipped);
      });
      updateFlipAllLabel();
    });

    updateFlipAllLabel();
    section.replaceChildren(header, toolbar, stack);
  }

  function renderFooter(data) {
    var footer = document.getElementById('site-footer');
    if (!footer) {
      return;
    }

    var inner = createEl('div', { className: 'container footer-inner' });
    var meta = createEl('div', { className: 'footer-meta' });
    meta.append(
      createEl('span', {
        className: 'footer-mono',
        text: data.ui.footer.copyrightPrefix + ' ' + data.profile.name
      }),
      createEl('span', { text: data.ui.footer.note })
    );
    inner.appendChild(meta);

    if (Array.isArray(data.ui.footer.shortcuts)) {
      var shortcuts = createEl('div', {
        className: 'footer-shortcuts',
        attrs: { 'aria-label': data.ui.footer.shortcutsLabel }
      });
      shortcuts.appendChild(
        createEl('span', { className: 'footer-shortcuts-label', text: data.ui.footer.shortcutsLabel })
      );
      var list = createEl('ul', { className: 'shortcut-list' });
      data.ui.footer.shortcuts.forEach(function (shortcut) {
        var item = createEl('li', { className: 'shortcut-item' });
        item.append(
          createEl('kbd', { className: 'shortcut-key', text: shortcut.key }),
          createEl('span', { text: shortcut.label })
        );
        list.appendChild(item);
      });
      shortcuts.appendChild(list);
      inner.appendChild(shortcuts);
    }

    footer.replaceChildren(inner);
  }

  function isTextEntryTarget(target) {
    if (!target || target.nodeType !== 1) {
      return false;
    }
    if (target.isContentEditable) {
      return true;
    }
    return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
  }

  function setupCountUps() {
    var metrics = Array.prototype.slice.call(
      document.querySelectorAll('.highlight-metric[data-count-value]')
    );
    if (metrics.length === 0) {
      return;
    }

    function animateMetric(metric) {
      if (metric.getAttribute('data-counted') === 'true') {
        return;
      }
      metric.setAttribute('data-counted', 'true');
      var original = metric.getAttribute('data-count-value') || metric.textContent;
      var match = original.match(/^([^0-9]*)([0-9][0-9,]*)(.*)$/);
      if (!match || prefersReducedMotion()) {
        metric.textContent = original;
        return;
      }

      var prefix = match[1];
      var target = Number.parseInt(match[2].replace(/,/g, ''), 10);
      var suffix = match[3];
      var duration = readCssDuration('--duration-count', 1200);
      var startedAt = null;
      metric.textContent = prefix + '0' + suffix;

      function countFrame(timestamp) {
        if (startedAt === null) {
          startedAt = timestamp;
        }
        var progress = Math.min(1, (timestamp - startedAt) / duration);
        var value = Math.round(target * easeOutCurve(progress));
        metric.textContent = prefix + value.toLocaleString('en-US') + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(countFrame);
        } else {
          metric.textContent = original;
        }
      }

      window.requestAnimationFrame(countFrame);
    }

    if (!('IntersectionObserver' in window)) {
      metrics.forEach(animateMetric);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateMetric(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    metrics.forEach(function (metric) {
      observer.observe(metric);
    });
  }

  function setupCaseEntryStagger() {
    var stack = document.querySelector('.cases-stack');
    if (!stack) {
      return;
    }
    if (caseStaggerTimer) {
      window.clearTimeout(caseStaggerTimer);
      caseStaggerTimer = null;
    }
    stack.classList.remove('is-staggering');
    if (prefersReducedMotion()) {
      return;
    }
    if (!('IntersectionObserver' in window)) {
      restartCaseStagger(stack);
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          restartCaseStagger(stack);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(stack);
  }

  function setupRippleEffects() {
    function appendRipple(event) {
      if (!event.isTrusted || prefersReducedMotion()) {
        return;
      }
      var source = event.target && event.target.nodeType === 1 ? event.target : null;
      var button = source ? source.closest('button') : null;
      if (!button || button.disabled) {
        return;
      }
      var ripple = createEl('span', {
        className: 'button-ripple',
        attrs: { 'aria-hidden': 'true' }
      });
      ripple.addEventListener('animationend', function () {
        ripple.remove();
      });
      button.appendChild(ripple);
    }

    document.addEventListener('pointerdown', appendRipple);
    document.addEventListener('click', function (event) {
      if (event.detail === 0) {
        appendRipple(event);
      }
    });
  }

  function setupKeyboardShortcuts() {
    var motionPreference = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    if (motionPreference) {
      var handleMotionPreference = function (event) {
        if (event.matches && particleState) {
          setParticleMode('off');
        }
      };
      if (motionPreference.addEventListener) {
        motionPreference.addEventListener('change', handleMotionPreference);
      } else if (motionPreference.addListener) {
        motionPreference.addListener(handleMotionPreference);
      }
    }
    document.addEventListener('keydown', function (event) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isTextEntryTarget(event.target)
      ) {
        return;
      }

      var key = event.key.toLowerCase();
      if (key === 'd') {
        var themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
          event.preventDefault();
          themeToggle.click();
        }
        return;
      }

      if (key === 'v') {
        var perspectiveButtons = Array.prototype.slice.call(
          document.querySelectorAll('.perspective-bar .style-btn')
        );
        if (perspectiveButtons.length > 1) {
          var activeIndex = perspectiveButtons.findIndex(function (button) {
            return button.getAttribute('aria-pressed') === 'true';
          });
          var nextIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % perspectiveButtons.length;
          event.preventDefault();
          perspectiveButtons[nextIndex].click();
        }
        return;
      }

      if (key === 'f') {
        var qaToggles = Array.prototype.slice.call(document.querySelectorAll('.qa-toggle'));
        if (qaToggles.length > 0) {
          var allOpen = qaToggles.every(function (button) {
            return button.getAttribute('aria-expanded') === 'true';
          });
          event.preventDefault();
          qaToggles.forEach(function (button) {
            var isOpen = button.getAttribute('aria-expanded') === 'true';
            if (isOpen === allOpen) {
              button.click();
            }
          });
        }
        return;
      }

      if (key === 'p') {
        var buttons = Array.prototype.slice.call(
          document.querySelectorAll('#particle-switcher-bar .style-btn')
        );
        if (buttons.length) {
          var currentIndex = buttons.findIndex(function (button) {
            return button.getAttribute('aria-pressed') === 'true';
          });
          buttons[(currentIndex + 1) % buttons.length].click();
          event.preventDefault();
        }
      }

    });
  }

  function init() {
    var language = resolveLanguage();
    var data = window.RESUME_DATA;
    if (!data) {
      return;
    }
    EXTRA_PARTICLE_MODES = data.ui.particleSwitcher.extraModes || [];
    setupDocumentMeta(data);
    renderLanguageToggle(data, language);
    renderStyleSwitcher(data);
    renderLayoutSwitcher(data);
    renderParticleSwitcher(data);
    renderSectionLayoutSwitcher(data);
    renderHeader(data);
    renderHero(data);
    renderLookingFor(data);
    renderHighlights(data);
    renderRoleFit(data);
    renderCaseStudies(data);
    renderCareerSuite(data);
    renderPreInterviewQA(data);
    renderFooter(data);
    setupCountUps();
    setupCaseEntryStagger();
    setupRippleEffects();
    setupKeyboardShortcuts();
    setupStudioInspector(data);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
