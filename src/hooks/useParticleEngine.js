import { useEffect } from 'react';

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const VS_SRC = `
attribute vec2 a_pos; attribute float a_size; attribute vec4 a_col;
uniform vec2 u_res; uniform float u_dpr; varying vec4 v_col;
void main() {
  vec2 c = a_pos / u_res * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  gl_PointSize = max(a_size * u_dpr, 1.5);
  v_col = a_col;
}`;

const FS_SRC = `
precision mediump float; varying vec4 v_col;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.15, d) * v_col.a;
  gl_FragColor = vec4(v_col.rgb * a, a);
}`;

/* Obsidian Black + Deep Navy + Slate + Cobalt Blue palette */
const BASE = [0.84, 0.9, 0.98];
const DEEP = [0.09, 0.16, 0.32];
const VOLT = [0.38, 0.65, 0.98];
const DUST_COL = [0.58, 0.68, 0.84];
const TINT = [
  [0.97, 0.98, 1.0],
  [0.38, 0.65, 0.98],
  [0.23, 0.51, 0.96],
  [0.58, 0.64, 0.72],
];

const OFF = [
  [-0.95, 0.72],
  [0.95, 0.72],
  [-0.95, -0.72],
  [0.95, -0.72],
];

export function useParticleEngine({
  rootRef,
  canvasRef,
  tagRefs,
  heroOrbRef,
  fieldOutRef,
  heldOutRef,
  stRef,
  wordRefs,
  wordData,
  howRef,
  howPinRef,
  howHeadRef,
  stepRefs,
  numRef,
  numOrbRef,
  footRef,
}) {
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root) return undefined;

    root.classList.add('is-anim');

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phone = window.matchMedia('(max-width: 719px)');
    const phoneLand = window.matchMedia('(max-width: 719px) and (max-height: 539px)');

    /* WebGL 1 Setup */
    let gl = null;
    let uRes = null;
    let uDpr = null;
    let hasGL = false;

    if (canvas) {
      try {
        gl = canvas.getContext('webgl', {
          antialias: false,
          alpha: true,
          premultipliedAlpha: true,
        });
      } catch {
        gl = null;
      }
    }

    if (gl) {
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VS_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
      if (vs && fs) {
        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          hasGL = true;
          gl.useProgram(prog);
          uRes = gl.getUniformLocation(prog, 'u_res');
          uDpr = gl.getUniformLocation(prog, 'u_dpr');
        }
      }
    }

    if (!hasGL) {
      root.classList.add('no-gl');
    }

    /* Particle Field Buffers */
    const N = phone.matches ? 4200 : 8000;
    const DUST = phone.matches ? 110 : 220;
    const GA = Math.PI * (3 - Math.sqrt(5));
    const M = Math.ceil(N / 4);

    const hmx = new Float32Array(N);
    const hmy = new Float32Array(N);
    const hmz = new Float32Array(N);
    const hsx = new Float32Array(N);
    const hsy = new Float32Array(N);
    const hsz = new Float32Array(N);
    const srcIdx = new Uint8Array(N);
    const rr = new Float32Array(N);
    const jit = new Float32Array(N);
    const dx = new Float32Array(N);
    const dy = new Float32Array(N);
    const vx = new Float32Array(N);
    const vy = new Float32Array(N);

    if (hasGL) {
      for (let i = 0; i < N; i++) {
        const ym = 1 - (2 * (i + 0.5)) / N;
        const rm = Math.sqrt(Math.max(0, 1 - ym * ym));
        const phim = i * GA;
        const jr = 1 + (hash(i + 18000) - 0.5) * 0.035;
        hmx[i] = Math.cos(phim) * rm * jr;
        hmy[i] = ym * jr;
        hmz[i] = Math.sin(phim) * rm * jr;

        const k = i % 4;
        const j = Math.floor(i / 4);
        srcIdx[i] = k;
        const ys = 1 - (2 * (j + 0.5)) / M;
        const rs = Math.sqrt(Math.max(0, 1 - ys * ys));
        const phis = j * GA + k;
        hsx[i] = Math.cos(phis) * rs;
        hsy[i] = ys;
        hsz[i] = Math.sin(phis) * rs;

        rr[i] = 0.25 + 0.75 * hash(i);
        jit[i] = hash(i + 9000);
      }
    }

    const dust = [];
    if (hasGL) {
      for (let d = 0; d < DUST; d++) {
        dust.push({
          x: hash(d + 30000),
          y: hash(d + 31000),
          s: hash(d + 32000),
          p: 6.28 * hash(d + 33000),
          w: 0.4 + hash(d + 34000),
        });
      }
    }

    let vboData = null;
    if (hasGL) {
      const prog = gl.getParameter(gl.CURRENT_PROGRAM);
      vboData = new Float32Array((N + DUST) * 7);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, vboData.byteLength, gl.DYNAMIC_DRAW);

      const aPos = gl.getAttribLocation(prog, 'a_pos');
      const aSize = gl.getAttribLocation(prog, 'a_size');
      const aCol = gl.getAttribLocation(prog, 'a_col');
      gl.enableVertexAttribArray(aPos);
      gl.enableVertexAttribArray(aSize);
      gl.enableVertexAttribArray(aCol);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 28, 0);
      gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 28, 8);
      gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, 28, 12);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.clearColor(0, 0, 0, 0);
    }

    const orbit = hasGL && !reduce;
    let isOrbit = false;
    let vw = 0;
    let vh = 0;
    let dpr = 1;
    let cardY = 0;
    let phoneHowCy = 0;
    let phoneHowR = 20;
    let lastStP = -1;
    let stDirty = true;

    const measureBand = () => {
      const howHead = howHeadRef.current;
      const stepCards = stepRefs.current.filter(Boolean);
      if (!isOrbit || !howHead || stepCards.length === 0) return;

      let maxH = 0;
      for (let i = 0; i < stepCards.length; i++) {
        const h = stepCards[i].offsetHeight;
        if (h > maxH) maxH = h;
      }
      cardY = Math.min(0.74 * vh, vh - howHead.offsetLeft - maxH / 2);
      const band0 = howHead.offsetTop + howHead.offsetHeight + 30;
      const band1 = cardY - maxH / 2 - 10;
      phoneHowCy = (band0 + band1) / 2;
      phoneHowR = Math.max(20, Math.min(0.276 * vw, (band1 - band0) / 2.3));
    };

    const checkOrbit = () => {
      const next = orbit && !phoneLand.matches;
      if (next !== isOrbit) {
        isOrbit = next;
        root.classList.toggle('is-orbit', isOrbit);
        const stepCards = stepRefs.current.filter(Boolean);
        const tags = tagRefs.current.filter(Boolean);
        if (!isOrbit) {
          for (let i = 0; i < stepCards.length; i++) {
            stepCards[i].style.transform = '';
            stepCards[i].style.opacity = '';
            stepCards[i].style.zIndex = '';
            stepCards[i].classList.remove('front');
          }
          for (let i = 0; i < tags.length; i++) {
            tags[i].style.opacity = '0';
          }
        } else {
          measureBand();
        }
      }
    };

    const onResize = () => {
      if (canvas) {
        vw = canvas.clientWidth || window.innerWidth;
        vh = canvas.clientHeight || window.innerHeight;
      } else {
        vw = window.innerWidth;
        vh = window.innerHeight;
      }
      dpr = Math.min(2, window.devicePixelRatio || 1);
      if (hasGL && canvas) {
        canvas.width = Math.round(vw * dpr);
        canvas.height = Math.round(vh * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      checkOrbit();
      measureBand();
      stDirty = true;
    };

    /* Pointer Interaction */
    let mouseX = 0;
    let mouseY = 0;
    let hasMouse = false;
    let lastMouseTime = 0;
    let holding = false;
    let burst = false;
    const taps = [];
    let lastSceneA = 1;

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      hasMouse = true;
      lastMouseTime = performance.now();
    };

    const onMouseOut = (e) => {
      if (!e.relatedTarget) hasMouse = false;
    };

    const onPointerDown = (e) => {
      if (lastSceneA < 0.5) return;
      if (e.target.closest('a, button, [tabindex="0"]')) return;
      if (e.pointerType === 'touch') {
        taps.push({ x: e.clientX, y: e.clientY });
      } else if (e.button === 0) {
        holding = true;
        root.classList.add('is-holding');
      }
    };

    const releaseHold = () => {
      if (holding) {
        holding = false;
        root.classList.remove('is-holding');
        burst = true;
      }
    };

    if (orbit) {
      root.addEventListener('pointermove', onPointerMove);
      document.addEventListener('mouseout', onMouseOut);
      root.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointerup', releaseHold);
      window.addEventListener('pointercancel', releaseHold);
      window.addEventListener('blur', releaseHold);
    }

    const blend = (A, B, t) => {
      if (reduce) {
        const base = t < 0.5 ? A : B;
        return {
          cx: base.cx,
          cy: base.cy,
          R: base.R,
          a: base.a * Math.abs(1 - 2 * t),
          s: base.s,
          g: lerp(A.g, B.g, t),
          tl: base.tl,
        };
      }
      return {
        cx: lerp(A.cx, B.cx, t),
        cy: lerp(A.cy, B.cy, t),
        R: lerp(A.R, B.R, t),
        a: lerp(A.a, B.a, t),
        s: lerp(A.s, B.s, t),
        g: lerp(A.g, B.g, t),
        tl: lerp(A.tl, B.tl, t),
      };
    };

    let lastFrameTime = performance.now();
    let theta = 0.6;
    let run = 0;
    let ghost = 0;
    let magX = 0;
    let magY = 0;
    let magInit = false;
    let act = 0;
    let hold = 0;
    let lastMeterTime = -1000;
    let rafId = null;

    const updateStatement = (stRect) => {
      const n = wordData.length;
      if (n === 0) return;
      const p = reduce
        ? 1
        : clamp((-stRect.top + 0.35 * vh) / (stRect.height - vh + 0.35 * vh));
      if (!stDirty && p === lastStP) return;
      lastStP = p;
      stDirty = false;

      for (let k = 0; k < n; k++) {
        const el = wordRefs.current[k];
        if (!el) continue;
        const w = wordData[k];
        const e = ease(clamp((p - (0.55 * k) / n) / 0.35));
        const q = 1 - e;
        el.style.transform =
          q <= 0.001
            ? ''
            : `translate(${(w.ox * vw * 0.9 * q).toFixed(2)}px, ${(w.oy * vh * 0.9 * q).toFixed(2)}px) rotate(${(w.or * q).toFixed(2)}deg)`;
        el.style.opacity = (0.12 + 0.88 * e).toFixed(3);
        el.classList.toggle('set', e > 0.98);
      }
    };

    const renderFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      const f = Math.min(2.5, dt * 60);

      if (!reduce) {
        theta += 0.11 * dt;
        run += dt;
      }

      const stRect = stRef.current
        ? stRef.current.getBoundingClientRect()
        : { top: vh, height: vh };
      updateStatement(stRect);

      if (!hasGL) {
        root.style.setProperty('--g', '1');
        return;
      }

      const hr = heroOrbRef.current.getBoundingClientRect();
      const howRect = howRef.current.getBoundingClientRect();
      const numRect = numRef.current.getBoundingClientRect();
      const nr = numOrbRef.current.getBoundingClientRect();
      const footRect = footRef.current.getBoundingClientRect();

      const t1 = ease(clamp(1 - stRect.top / vh));
      const t2 = ease(clamp(1 - howRect.top / vh));
      const t3 = ease(clamp((vh - howRect.bottom) / (0.5 * vh)));
      const tn = ease(clamp((vh - numRect.top) / (0.6 * vh)));
      const t4 = ease(clamp(1 - footRect.top / vh));
      const pHow = clamp(-howRect.top / Math.max(1, howRect.height - vh));

      let ws = 0;
      if (pHow <= 0.18) ws = 1;
      else if (pHow <= 0.42) ws = lerp(1, 0.64, ease((pHow - 0.18) / 0.24));
      else if (pHow <= 0.58) ws = 0.64;
      else if (pHow <= 0.82) ws = lerp(0.64, 0, ease((pHow - 0.58) / 0.24));
      else ws = 0;

      const isPhone = phone.matches;
      const H = {
        cx: hr.left + hr.width / 2,
        cy: hr.top + hr.height / 2,
        R: Math.min(hr.width, hr.height) / 2,
        a: 1,
        s: 0,
        g: 1,
        tl: 0.95,
      };
      const S = {
        cx: 0.5 * vw,
        cy: 0.5 * vh,
        R: isPhone ? Math.min(0.17 * vh, 0.36 * vw) : Math.min(0.26 * vh, 0.22 * vw),
        a: 0.3,
        s: 0,
        g: 0.5,
        tl: 0.34,
      };
      const W = {
        cx: 0.5 * vw,
        cy: isPhone ? phoneHowCy : 0.52 * vh,
        R: isPhone ? phoneHowR : 0.66 * Math.min(0.28 * vh, 0.21 * vw),
        a: isOrbit ? 1 : 0,
        s: ws,
        g: 0.3,
        tl: 0.34,
      };
      const G = {
        cx: W.cx,
        cy: W.cy,
        R: W.R,
        a: 0,
        s: ws,
        g: 0.16,
        tl: 0.34,
      };
      const Nm = {
        cx: nr.left + nr.width / 2,
        cy: nr.top + nr.height / 2,
        R: 0.42 * Math.min(nr.width, nr.height),
        a: 1,
        s: 0,
        g: 0.6,
        tl: 0.34,
      };
      const F = {
        cx: 0.5 * vw,
        cy: isPhone ? vh + 0.3 * vw : vh + 0.12 * vw,
        R: isPhone ? 0.9 * vw : 0.46 * vw,
        a: 1,
        s: 0,
        g: 1,
        tl: 0.34,
      };

      const sc = blend(blend(blend(blend(blend(H, S, t1), W, t2), G, t3), Nm, tn), F, t4);
      lastSceneA = sc.a;
      const heroW = 1 - t1;
      const tagW = clamp(pHow / 0.06) * (1 - t3);
      root.style.setProperty('--g', sc.g.toFixed(3));

      const it = reduce ? 1 : clamp((run - 0.2) / 2.6);
      const introA = clamp(3 * it);
      const skArr = new Float32Array(4);
      const spArr = new Float32Array(4);
      for (let k = 0; k < 4; k++) {
        const ek = ease(clamp((it - 0.05 * k) / 0.8));
        skArr[k] = Math.max(sc.s, 1 - ek);
        spArr[k] = 1 + 1.15 * (1 - ek);
      }

      const idle = (!hasMouse || now - lastMouseTime > 2600) && !holding;
      const ghostTarget = !reduce && idle && heroW > 0.5 && it > 0.6 ? 1 : 0;
      ghost += (ghostTarget - ghost) * Math.min(1, 1.2 * dt);

      let tx = 0;
      let ty = 0;
      let ta = 0;
      if (!idle) {
        tx = mouseX;
        ty = mouseY;
        ta = 1;
      } else {
        const gr = Math.min(sc.R, 0.32 * vh);
        const gy = Math.min(sc.cy, vh - 0.9 * gr);
        tx = sc.cx + 0.62 * gr * Math.cos(0.45 * run);
        ty = gy + 0.42 * gr * Math.sin(0.78 * run);
        ta = 0.7 * ghost;
      }
      if (reduce || sc.a < 0.25) ta = 0;

      if (!magInit) {
        magX = tx;
        magY = ty;
        magInit = true;
      } else {
        const mf = Math.min(1, 0.2 * f);
        magX += (tx - magX) * mf;
        magY += (ty - magY) * mf;
      }

      act += (ta - act) * Math.min(1, 0.08 * f);
      hold += ((holding ? 1 : 0) - hold) * Math.min(1, f * (holding ? 0.045 : 0.12));

      const Rm = Math.min(sc.R, 0.32 * vh);
      const Rc = Rm * lerp(0.7, 1.75, hold);
      const ring = Rm * lerp(0.3, 0.08, hold);
      const kr = lerp(0.03, 0.045, hold);
      const ks = lerp(0.45, 0.9, hold);
      const damp = Math.pow(0.88, f);
      const tap = taps.length > 0 ? taps.shift() : null;
      const tapMax = 0.7 * Rm;

      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const cosTl = Math.cos(sc.tl);
      const sinTl = Math.sin(sc.tl);
      const rScale = clamp(sc.R / 260, 0.7, 1.25);
      let heldCount = 0;

      for (let i = 0; i < N; i++) {
        const k = srcIdx[i];
        const sk = skArr[k];
        const sp = spArr[k];

        const mx0 = hmx[i];
        const my0 = hmy[i];
        const mz0 = hmz[i];
        const mx1 = mx0 * cosT + mz0 * sinT;
        const mz1 = -mx0 * sinT + mz0 * cosT;
        const my2 = my0 * cosTl - mz1 * sinTl;
        const mz2 = my0 * sinTl + mz1 * cosTl;

        const sx0 = hsx[i];
        const sy0 = hsy[i];
        const sz0 = hsz[i];
        const sx1 = sx0 * cosT + sz0 * sinT;
        const sz1 = -sx0 * sinT + sz0 * cosT;
        const sy2 = sy0 * cosTl - sz1 * sinTl;
        const sz2 = sy0 * sinTl + sz1 * cosTl;

        const sfx = 0.42 * sx1 + OFF[k][0] * sp;
        const sfy = 0.42 * sy2 + OFF[k][1] * sp;

        const qx = lerp(mx1, sfx, sk);
        const qy = lerp(my2, sfy, sk);
        const qz = lerp(mz2, sz2, sk);

        const per = 1 / (1 - 0.16 * qz);
        const hx = sc.cx + sc.R * qx * per;
        const hy = sc.cy - sc.R * qy * per;
        const front = clamp((qz + 1) / 2);

        let fl = 0;
        let w = 0;

        if (!reduce) {
          let ax = 0;
          let ay = 0;

          if (act > 0.01) {
            const mdx = magX - hx;
            const mdy = magY - hy;
            const mDist = Math.hypot(mdx, mdy);
            const frontMask = lerp(smooth(0.22, 0.55, front), 1, hold);
            w = act * (1 - smooth(0.45 * Rc, Rc, mDist)) * frontMask;
          }

          if (w > 0.35) heldCount++;

          if (w > 0.001) {
            const ux = magX - hx - dx[i];
            const uy = magY - hy - dy[i];
            const dist = Math.hypot(ux, uy) + 0.001;
            const nx = ux / dist;
            const ny = uy / dist;
            const pull = (dist - ring * rr[i] - 0.03 * Rm) * kr * w;
            ax += nx * pull - ny * ks * w;
            ay += ny * pull + nx * ks * w;

            if (burst) {
              const imp = (5 + 7 * jit[i]) * w;
              vx[i] -= nx * imp;
              vy[i] -= ny * imp;
            }
          }

          if (tap) {
            const pux = hx + dx[i] - tap.x;
            const puy = hy + dy[i] - tap.y;
            const pDist = Math.hypot(pux, puy);
            if (pDist < tapMax && pDist > 1e-4) {
              const pImp = (1 - pDist / tapMax) * 9;
              vx[i] += (pux / pDist) * pImp;
              vy[i] += (puy / pDist) * pImp;
            }
          }

          const oneMinusW = 1 - w;
          const springK = 0.012 * oneMinusW * oneMinusW;
          ax -= dx[i] * springK;
          ay -= dy[i] * springK;

          vx[i] = (vx[i] + ax * f) * damp;
          vy[i] = (vy[i] + ay * f) * damp;
          dx[i] += vx[i] * f;
          dy[i] += vy[i] * f;

          fl = Math.min(1, Math.hypot(vx[i], vy[i]) * 0.06);
        }

        const fd = smooth(0.2, 0.85, front);
        const tint = TINT[k];
        const tMix = 0.9 * sk;
        let cr = lerp(lerp(DEEP[0], BASE[0], fd), tint[0], tMix);
        let cg = lerp(lerp(DEEP[1], BASE[1], fd), tint[1], tMix);
        let cb = lerp(lerp(DEEP[2], BASE[2], fd), tint[2], tMix);

        const wMix = 0.85 * w;
        cr = lerp(lerp(cr, VOLT[0], wMix), 1, fl);
        cg = lerp(lerp(cg, VOLT[1], wMix), 1, fl);
        cb = lerp(lerp(cb, VOLT[2], wMix), 1, fl);

        const alpha =
          Math.min(1, 0.13 + 0.87 * Math.pow(front, 1.6) + 0.5 * fl + 0.5 * w) *
          (1 - 0.5 * hold * w) *
          sc.a *
          introA;

        const size = (1 + 1.1 * front) * rScale + 1.1 * w + 0.8 * fl;
        const off = i * 7;
        vboData[off] = hx + dx[i];
        vboData[off + 1] = hy + dy[i];
        vboData[off + 2] = size;
        vboData[off + 3] = cr;
        vboData[off + 4] = cg;
        vboData[off + 5] = cb;
        vboData[off + 6] = alpha;
      }

      burst = false;

      const sy = window.scrollY || window.pageYOffset || 0;
      for (let d = 0; d < DUST; d++) {
        const p = dust[d];
        const px = p.x * vw;
        const rawY = p.y * vh - sy * 0.05 * p.w - run * 4 * p.w;
        const py = vh > 0 ? ((rawY % vh) + vh) % vh : 0;
        const pSize = 0.9 + 1.2 * p.s;
        const pAlpha =
          (0.1 + 0.32 * p.s) * (reduce ? 1 : 0.6 + 0.4 * Math.sin(1.2 * run * p.w + p.p));
        const off = (N + d) * 7;
        vboData[off] = px;
        vboData[off + 1] = py;
        vboData[off + 2] = pSize;
        vboData[off + 3] = DUST_COL[0];
        vboData[off + 4] = DUST_COL[1];
        vboData[off + 5] = DUST_COL[2];
        vboData[off + 6] = pAlpha;
      }

      gl.bufferSubData(gl.ARRAY_BUFFER, 0, vboData);
      gl.uniform2f(uRes, vw, vh);
      gl.uniform1f(uDpr, dpr);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, N + DUST);

      if (isOrbit) {
        const tagOp = clamp((sc.s - 0.8) / 0.2) * tagW;
        const tags = tagRefs.current;
        for (let k = 0; k < tags.length; k++) {
          const el = tags[k];
          if (!el) continue;
          el.style.opacity = tagOp.toFixed(3);
          if (tagOp > 0.001) {
            const txPos = sc.cx + sc.R * OFF[k][0] * sc.s;
            const tyPos = sc.cy - sc.R * OFF[k][1] * sc.s - 0.44 * sc.R * sc.s - 14;
            el.style.transform = `translate(${txPos.toFixed(1)}px, ${tyPos.toFixed(1)}px) translate(-50%, -100%)`;
          }
        }

        const howPin = howPinRef.current;
        const stepCards = stepRefs.current;
        if (howPin) {
          const pinRect = howPin.getBoundingClientRect();
          if (pinRect.bottom > -0.5 * vh && pinRect.top < 1.5 * vh) {
            let fs = 0;
            if (pHow <= 0.18) fs = 0;
            else if (pHow <= 0.42) fs = ease((pHow - 0.18) / 0.24);
            else if (pHow <= 0.58) fs = 1;
            else if (pHow <= 0.82) fs = 1 + ease((pHow - 0.58) / 0.24);
            else fs = 2;

            const rx = Math.min(0.36 * vw, 540);
            const ry = 0.22 * vh;

            for (let k = 0; k < stepCards.length; k++) {
              const card = stepCards[k];
              if (!card) continue;
              const a = Math.PI / 2 + (k - fs) * ((2 * Math.PI) / 3);
              const d = (Math.sin(a) + 1) / 2;
              let cxCard;
              let cyCard;
              let scCard;
              let opCard;

              if (isPhone) {
                cxCard = vw / 2;
                cyCard = cardY;
                scCard = 1;
                opCard = clamp((d - 0.82) / 0.18);
              } else {
                cxCard = sc.cx + rx * Math.cos(a);
                cyCard = sc.cy + ry * Math.sin(a);
                scCard = 0.66 + 0.34 * d;
                opCard = 0.14 + 0.86 * d * d;

                // Keep the card inside the pinned viewport even when a preview
                // image makes it taller than the space above/below the fold.
                const halfCard = (card.offsetHeight * scCard) / 2;
                const minCy = halfCard + 12;
                const maxCy = vh - halfCard - 12;
                cyCard = Math.min(Math.max(cyCard, minCy), Math.max(minCy, maxCy));
              }

              const txCard = cxCard - pinRect.left - card.offsetWidth / 2;
              const tyCard = cyCard - card.offsetHeight / 2;
              card.style.transform = `translate(${txCard.toFixed(2)}px, ${tyCard.toFixed(2)}px) scale(${scCard.toFixed(4)})`;
              card.style.opacity = opCard.toFixed(3);
              card.style.zIndex = String(Math.round(10 * d));
              card.classList.toggle('front', d > 0.92);
            }
          }
        }
      }

      if (now - lastMeterTime >= 110) {
        lastMeterTime = now;
        if (fieldOutRef.current) {
          fieldOutRef.current.textContent = `${(0.12 + 0.06 * act + 1.08 * hold).toFixed(2)} T`;
        }
        if (heldOutRef.current) {
          heldOutRef.current.textContent = `${heldCount.toLocaleString('en-US')} pts`;
        }
      }
    };

    const tick = (now) => {
      renderFrame(now);
      if (orbit && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (orbit && !rafId && !document.hidden) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const onStaticScroll = () => renderFrame(performance.now());
    const onStaticResize = () => {
      onResize();
      renderFrame(performance.now());
    };

    onResize();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureBand();
        if (!orbit) renderFrame(performance.now());
      });
    }

    if (orbit) {
      startLoop();
      window.addEventListener('resize', onResize);
      document.addEventListener('visibilitychange', onVisibilityChange);
    } else {
      renderFrame(performance.now());
      window.addEventListener('scroll', onStaticScroll, { passive: true });
      window.addEventListener('resize', onStaticResize);
    }

    return () => {
      stopLoop();
      root.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseout', onMouseOut);
      root.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', releaseHold);
      window.removeEventListener('pointercancel', releaseHold);
      window.removeEventListener('blur', releaseHold);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('scroll', onStaticScroll);
      window.removeEventListener('resize', onStaticResize);
    };
  }, [
    rootRef,
    canvasRef,
    tagRefs,
    heroOrbRef,
    fieldOutRef,
    heldOutRef,
    stRef,
    wordRefs,
    wordData,
    howRef,
    howPinRef,
    howHeadRef,
    stepRefs,
    numRef,
    numOrbRef,
    footRef,
  ]);
}
