(() => {
  'use strict';

  /* --------------------------------------------------------------------------
   * 1. Assemble email address at runtime (keeps raw HTML free of mail text)
   * ----------------------------------------------------------------------- */
  const MAIL_LOCAL_PARTS = ['kontakt', 'bateni'];
  const MAIL_DOMAIN_PARTS = ['out', 'look', 'com'];

  function mountContactEmail() {
    const link = document.getElementById('mail-link');
    if (!link) return;

    const local = MAIL_LOCAL_PARTS.join('.');
    const domain = MAIL_DOMAIN_PARTS[0] + MAIL_DOMAIN_PARTS[1] + '.' + MAIL_DOMAIN_PARTS[2];
    const address = local + String.fromCharCode(64) + domain;

    link.href = 'mailto:' + address;
    link.hidden = false;
  }

  /* --------------------------------------------------------------------------
   * 2. Midnight Liquid Ink Nebula & Subtle 3D Typography Tilt
   *    - Deep obsidian & midnight-cobalt volumetric silk drifting smoothly
   *    - Zero lines, zero particles, zero gold: cool glacier-blue accent
   *    - Smooth spring-driven pointer wake + gentle 3D tilt on desktop
   * ----------------------------------------------------------------------- */
  const canvas = document.getElementById('silk-canvas');
  if (!canvas) {
    mountContactEmail();
    return;
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;

  let width = 0;
  let height = 0;

  const pointer = {
    x: 0.65,
    y: 0.36,
    vx: 0,
    vy: 0,
    targetX: 0.65,
    targetY: 0.36,
    active: 0,
    targetActive: 0,
    stiffness: 46,
    damping: 15,
  };

  function setPointer(clientX, clientY) {
    if (prefersReducedMotion || width === 0 || height === 0) return;
    pointer.targetX = Math.max(0, Math.min(1, clientX / width));
    pointer.targetY = Math.max(0, Math.min(1, clientY / height));
    pointer.targetActive = 1;
  }

  function releasePointer() {
    pointer.targetActive = 0;
    pointer.targetX = 0.65;
    pointer.targetY = 0.36;
  }

  window.addEventListener(
    'pointerdown',
    (e) => setPointer(e.clientX, e.clientY),
    { passive: true }
  );

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch' && pointer.targetActive === 0) return;
      setPointer(e.clientX, e.clientY);
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerType === 'touch') releasePointer();
    },
    { passive: true }
  );

  window.addEventListener('pointercancel', releasePointer, { passive: true });
  document.addEventListener('mouseleave', releasePointer, { passive: true });
  window.addEventListener('blur', releasePointer, { passive: true });

  /* --------------------------------------------------------------------------
   * 3. WebGL2 Volumetric Liquid Silk Shader & Canvas 2D Fallback
   * ----------------------------------------------------------------------- */
  let glState = null;
  let ctx2d = null;

  function initRenderer() {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });

    if (!gl) {
      ctx2d = canvas.getContext('2d', { alpha: false });
      return;
    }

    const vsSource = `#version 300 es
      in vec2 a_pos;
      out vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSource = `#version 300 es
      precision highp float;
      in vec2 v_uv;
      out vec4 outColor;

      uniform vec2 u_res;
      uniform float u_time;
      uniform float u_intro;
      uniform vec2 u_pointer;
      uniform float u_pointerActive;

      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      // Smooth 3-octave domain-warped liquid ink
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p = rot * p * 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = v_uv;
        float aspect = u_res.x / max(1.0, u_res.y);
        vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
        vec2 ptr = vec2((u_pointer.x - 0.5) * aspect, u_pointer.y - 0.5);

        float t = u_time * 0.12;

        // Smooth pointer ripple pushing liquid ink outward softly
        vec2 dPtr = p - ptr;
        float ptrDist = length(dPtr);
        float ptrWake = exp(-ptrDist * ptrDist * 4.5) * u_pointerActive;
        vec2 q = p + dPtr * ptrWake * 0.22;

        // Nested domain warping for organic slow-motion ink folds
        vec2 warp1 = vec2(
          fbm(q * 1.4 + vec2(t * 0.6, -t * 0.4)),
          fbm(q * 1.4 + vec2(-t * 0.5, t * 0.5) + 4.2)
        );
        float ink = fbm(q * 1.65 + warp1 * 1.85 + vec2(t * 0.25, -t * 0.2));

        // Focus the midnight navy ink symmetrically around the centered hero stage
        vec2 bloomCenter = vec2(0.08 * aspect, 0.04);
        float spatialMask = exp(-length((p - bloomCenter) * vec2(0.72, 1.0)) * 1.35);
        float centerClear = smoothstep(0.06, 0.45, length(vec2(p.x * 0.65, p.y)));

        float density = smoothstep(0.28, 0.88, ink) * (0.35 + 0.65 * spatialMask) * (0.52 + 0.48 * centerClear);
        density = clamp(density + ptrWake * 0.28, 0.0, 1.0) * u_intro;

        vec3 base = vec3(0.0157, 0.0235, 0.0392);   // #04060a deep obsidian-navy
        vec3 abyssNavy = vec3(0.038, 0.075, 0.165);
        vec3 navy = vec3(0.115, 0.225, 0.45);
        vec3 steelMist = vec3(0.46, 0.59, 0.79);

        vec3 col = base;
        col = mix(col, abyssNavy, smoothstep(0.05, 0.52, density));
        col += navy * pow(density, 1.7) * 0.62;
        col += steelMist * pow(smoothstep(0.55, 0.98, ink) * spatialMask + ptrWake * 0.42, 2.2) * 0.20 * u_intro;

        // Soft outer vignette
        float vig = smoothstep(1.55, 0.25, length(p * vec2(0.7, 0.9)));
        col = mix(base, col, 0.35 + 0.65 * vig);

        // Micro grain dither prevents 8-bit banding
        float grain = (hash(gl_FragCoord.xy + fract(u_time) * 127.0) - 0.5) * 0.013;
        col = clamp(col + grain, 0.0, 1.0);

        outColor = vec4(col, 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) {
      ctx2d = canvas.getContext('2d', { alpha: false });
      return;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      ctx2d = canvas.getContext('2d', { alpha: false });
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const locPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    glState = {
      gl,
      prog,
      vao,
      uRes: gl.getUniformLocation(prog, 'u_res'),
      uTime: gl.getUniformLocation(prog, 'u_time'),
      uIntro: gl.getUniformLocation(prog, 'u_intro'),
      uPointer: gl.getUniformLocation(prog, 'u_pointer'),
      uPointerActive: gl.getUniformLocation(prog, 'u_pointerActive'),
    };
  }

  function render2DFallback(t, intro, ptrX, ptrY, ptrActive) {
    if (!ctx2d) return;

    ctx2d.fillStyle = '#04060a';
    ctx2d.fillRect(0, 0, width, height);

    const maxR = Math.max(width, height);
    const drift1X = width * 0.68 + Math.sin(t * 0.22) * width * 0.05 + (ptrX - 0.65) * width * 0.08;
    const drift1Y = height * 0.34 + Math.cos(t * 0.18) * height * 0.04 + (ptrY - 0.36) * height * 0.06;

    const g1 = ctx2d.createRadialGradient(drift1X, drift1Y, 0, drift1X, drift1Y, maxR * 0.52);
    g1.addColorStop(0, `rgba(38, 72, 140, ${(0.22 * intro).toFixed(3)})`);
    g1.addColorStop(0.42, `rgba(20, 40, 86, ${(0.11 * intro).toFixed(3)})`);
    g1.addColorStop(1, 'rgba(4, 6, 10, 0)');
    ctx2d.fillStyle = g1;
    ctx2d.fillRect(0, 0, width, height);

    const drift2X = width * 0.44 + Math.cos(t * 0.16) * width * 0.06;
    const drift2Y = height * 0.46 + Math.sin(t * 0.2) * height * 0.05;
    const g2 = ctx2d.createRadialGradient(drift2X, drift2Y, 0, drift2X, drift2Y, maxR * 0.44);
    g2.addColorStop(0, `rgba(74, 108, 165, ${(0.10 * intro).toFixed(3)})`);
    g2.addColorStop(0.55, `rgba(14, 28, 58, ${(0.05 * intro).toFixed(3)})`);
    g2.addColorStop(1, 'rgba(4, 6, 10, 0)');
    ctx2d.fillStyle = g2;
    ctx2d.fillRect(0, 0, width, height);

    if (ptrActive > 0.01) {
      const px = ptrX * width;
      const py = ptrY * height;
      const sheen = ctx2d.createRadialGradient(px, py, 0, px, py, maxR * 0.28);
      sheen.addColorStop(0, `rgba(88, 124, 182, ${(0.14 * ptrActive * intro).toFixed(3)})`);
      sheen.addColorStop(1, 'rgba(4, 6, 10, 0)');
      ctx2d.fillStyle = sheen;
      ctx2d.fillRect(0, 0, width, height);
    }
  }

  /* --------------------------------------------------------------------------
   * 4. Render Loop & Reduced Motion
   * ----------------------------------------------------------------------- */
  let simTime = 0;
  let lastTimestamp = 0;
  let rafId = 0;

  function easeOutCubic(t) {
    const u = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - u, 3);
  }

  function renderFrame(dt) {
    if (!glState && !ctx2d) return;

    if (dt > 0 && !prefersReducedMotion) {
      const ax = (pointer.targetX - pointer.x) * pointer.stiffness - pointer.vx * pointer.damping;
      const ay = (pointer.targetY - pointer.y) * pointer.stiffness - pointer.vy * pointer.damping;
      pointer.vx += ax * dt;
      pointer.vy += ay * dt;
      pointer.x += pointer.vx * dt;
      pointer.y += pointer.vy * dt;

      const activeTau = pointer.targetActive > pointer.active ? 0.08 : 0.28;
      pointer.active += (pointer.targetActive - pointer.active) * (1 - Math.exp(-dt / activeTau));
      if (pointer.active < 0.002 && pointer.targetActive === 0) pointer.active = 0;
    }

    const intro = prefersReducedMotion ? 1.0 : easeOutCubic(simTime / 1.15);

    if (glState) {
      const { gl, prog, vao, uRes, uTime, uIntro, uPointer, uPointerActive } = glState;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, prefersReducedMotion ? 2.5 : simTime);
      gl.uniform1f(uIntro, intro);
      gl.uniform2f(uPointer, pointer.x, 1.0 - pointer.y);
      gl.uniform1f(uPointerActive, prefersReducedMotion ? 0.0 : pointer.active);

      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.bindVertexArray(null);
    } else {
      render2DFallback(
        prefersReducedMotion ? 2.5 : simTime,
        intro,
        pointer.x,
        pointer.y,
        prefersReducedMotion ? 0.0 : pointer.active
      );
    }
  }

  function resize() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = width;
    canvas.height = height;
    renderFrame(0);
  }

  function tick(timestamp) {
    if (prefersReducedMotion || document.hidden) {
      rafId = 0;
      return;
    }

    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;

    simTime += dt;
    renderFrame(dt);

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (prefersReducedMotion || document.hidden || rafId) return;
    lastTimestamp = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  reducedMotionQuery.addEventListener('change', (e) => {
    prefersReducedMotion = e.matches;
    if (prefersReducedMotion) {
      stopLoop();
      releasePointer();
      pointer.active = 0;
      renderFrame(0);
    } else {
      startLoop();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
      releasePointer();
    } else if (!prefersReducedMotion) {
      startLoop();
    }
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 90);
  });

  mountContactEmail();
  initRenderer();
  resize();

  if (!prefersReducedMotion) {
    startLoop();
  }
})();
