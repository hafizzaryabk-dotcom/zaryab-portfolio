import { useEffect, useRef, useState } from 'react';

const PORTRAIT_FRAMES: Record<string, string> = {
  rest: '/src/assets/images/zaryab_portrait_rest_1797712300969.jpg',
  half: '/src/assets/images/zaryab_portrait_half_1797712300688.jpg',
  closed: '/src/assets/images/zaryab_portrait_closed_1797712302482.jpg',
  left: '/src/assets/images/zaryab_portrait_left_1797712301834.jpg',
  right: '/src/assets/images/zaryab_portrait_right_1797712302638.jpg',
  up: '/src/assets/images/zaryab_portrait_up_1797713534267.jpg',
  down: '/src/assets/images/zaryab_portrait_down_1797713533958.jpg',
  grin: '/src/assets/images/zaryab_portrait_grin_1797712304394.jpg',
  laugh: '/src/assets/images/zaryab_portrait_laugh_1797713536061.jpg',
  wink: '/src/assets/images/zaryab_portrait_wink_1797713537755.jpg',
  shock: '/src/assets/images/zaryab_portrait_shock_1797713536271.jpg',
  angry: '/src/assets/images/zaryab_portrait_angry_1797713536066.jpg',
};

type GazeDir = 'rest' | 'left' | 'right' | 'up' | 'down' | 'closed' | 'half';

interface ActExtra {
  jolt?: [number, number, number, number, number];
  lean?: [number, number];
  call?: (now: number) => void;
}

type ActStep = [string, number, number, ActExtra?];

export function LivingPortrait() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flyRef = useRef<SVGSVGElement>(null);
  const handRef = useRef<SVGSVGElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const fly = flyRef.current;
    const hand = handRef.current;
    if (!wrap || !canvas || !fly || !hand) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      preserveDrawingBuffer: false,
    });
    if (!gl) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let contextLost = false;
    let rafId = 0;

    // 72x72 elastic damped wave mesh constants
    const OVER = 1.7;
    const N = 72;
    const M = N + 1;
    const SPAN = OVER / N;
    const ORIGIN = 0.5 - OVER / 2;
    const WOBBLE = 2.3 * 2 * Math.PI;
    const REACH = 0.085 / SPAN;
    const C = REACH * WOBBLE;
    const GAMMA = 2 * 0.14 * WOBBLE;
    const NU = 0.2 * C;

    const VS = `attribute vec2 a, d; attribute float s; varying vec2 vUv; varying float vS;
      uniform vec2 lean; uniform float overS;
      void main(){
        vUv = a;
        vS = s;
        vec2 p = a + d + lean;
        gl_Position = vec4(vec2(p.x - 0.5, 0.5 - p.y) * 2.0 / overS, 0.0, 1.0);
      }`;

    // Single-frame crossfade with soft elliptical/shoulder edge feather so portrait melts cleanly into #0C0C0C
    const FS = `precision highp float; varying vec2 vUv; varying float vS;
      uniform sampler2D faceA, faceB;
      uniform float fade;
      void main(){
        if(vUv.x < 0.0 || vUv.y < 0.0 || vUv.x > 1.0 || vUv.y > 1.0){
          gl_FragColor = vec4(0.0);
          return;
        }
        vec4 c = mix(texture2D(faceA, vUv), texture2D(faceB, vUv), fade);
        vec2 edge = (vUv - vec2(0.5, 0.50)) / vec2(0.47, 0.48);
        float radial = 1.0 - smoothstep(0.76, 1.02, length(edge));
        float topFade = smoothstep(0.0, 0.08, vUv.y);
        float botFade = smoothstep(0.0, 0.14, 1.0 - vUv.y);
        float leftFade = smoothstep(0.0, 0.08, vUv.x);
        float rightFade = smoothstep(0.0, 0.08, 1.0 - vUv.x);
        float mask = radial * topFade * botFade * leftFade * rightFade;
        float alpha = c.a * mask;
        if(alpha < 0.004){
          gl_FragColor = vec4(0.0);
          return;
        }
        vec3 bg = vec3(0.047, 0.047, 0.047);
        vec3 lit = mix(bg, c.rgb * vS, smoothstep(0.0, 0.25, alpha));
        gl_FragColor = vec4(lit * alpha, alpha);
      }`;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VS);
    const fs = compileShader(gl.FRAGMENT_SHADER, FS);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const uOverS = gl.getUniformLocation(program, 'overS');
    const uLean = gl.getUniformLocation(program, 'lean');
    const uFaceA = gl.getUniformLocation(program, 'faceA');
    const uFaceB = gl.getUniformLocation(program, 'faceB');
    const uFade = gl.getUniformLocation(program, 'fade');
    gl.uniform1f(uOverS, OVER);
    gl.uniform1i(uFaceA, 0);
    gl.uniform1i(uFaceB, 1);

    const count = M * M;
    const ux = new Float32Array(count);
    const uy = new Float32Array(count);
    const vx = new Float32Array(count);
    const vy = new Float32Array(count);
    const rest = new Float32Array(count * 2);
    const dyn = new Float32Array(count * 3);
    const sx = new Float32Array(count);
    const sy = new Float32Array(count);
    const restX = new Float32Array(count);
    const restY = new Float32Array(count);

    for (let j = 0, k = 0; j < M; j++) {
      for (let i = 0; i < M; i++) {
        rest[k++] = ORIGIN + i * SPAN;
        rest[k++] = ORIGIN + j * SPAN;
      }
    }
    for (let k = 0; k < count; k++) {
      restX[k] = rest[k * 2];
      restY[k] = rest[k * 2 + 1];
      dyn[k * 3 + 2] = 1;
    }

    const idx = new Uint16Array(N * N * 6);
    for (let j = 0, k = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = j * M + i;
        const b = a + 1;
        const c = a + M;
        const d = c + 1;
        idx[k++] = a;
        idx[k++] = c;
        idx[k++] = b;
        idx[k++] = b;
        idx[k++] = c;
        idx[k++] = d;
      }
    }

    const restBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, restBuf);
    gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
    const aa = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(aa);
    gl.vertexAttribPointer(aa, 2, gl.FLOAT, false, 0, 0);

    const dynBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
    const ad = gl.getAttribLocation(program, 'd');
    const as = gl.getAttribLocation(program, 's');
    gl.enableVertexAttribArray(ad);
    gl.vertexAttribPointer(ad, 2, gl.FLOAT, false, 12, 0);
    gl.enableVertexAttribArray(as);
    gl.vertexAttribPointer(as, 1, gl.FLOAT, false, 12, 8);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    // Sync canvas backing size only when dimensions actually change (prevents blanking framebuffer)
    const syncCanvasSize = (): boolean => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const b = canvas.getBoundingClientRect();
      if (b.width <= 0 || b.height <= 0) return false;
      const nextW = Math.round(b.width * dpr);
      const nextH = Math.round(b.height * dpr);
      if (canvas.width === nextW && canvas.height === nextH) return false;
      canvas.width = nextW;
      canvas.height = nextH;
      gl.viewport(0, 0, nextW, nextH);
      return true;
    };
    syncCanvasSize();

    interface BrushState {
      u: number;
      v: number;
      list: Array<[number, number, number, number]>;
      px: number;
      py: number;
    }
    let brush: BrushState | null = null;

    const takeHold = (u: number, v: number, radius = 0.22) => {
      const list: Array<[number, number, number, number]> = [];
      for (let k = 0; k < count; k++) {
        const dx = rest[k * 2] + ux[k] - u;
        const dy = rest[k * 2 + 1] + uy[k] - v;
        const w = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
        if (w > 0.02) list.push([k, w, ux[k], uy[k]]);
      }
      brush = { u, v, list, px: 0, py: 0 };
    };

    const GAP = SPAN * 0.34;
    const lineA = new Float32Array(M);
    const lineB = new Float32Array(M);
    const lineP = new Float32Array(M);

    const orderLine = (start: number, stride: number, field: Float32Array, base: Float32Array) => {
      for (let i = 0; i < M; i++) {
        const k = start + i * stride;
        lineP[i] = base[k] + field[k];
      }
      lineA[0] = lineP[0];
      for (let i = 1; i < M; i++) lineA[i] = Math.max(lineP[i], lineA[i - 1] + GAP);
      lineB[N] = lineP[N];
      for (let i = N - 1; i >= 0; i--) lineB[i] = Math.min(lineP[i], lineB[i + 1] - GAP);
      for (let i = 0; i < M; i++) {
        const k = start + i * stride;
        field[k] = (lineA[i] + lineB[i]) / 2 - base[k];
      }
    };

    const untangle = () => {
      for (let pass = 0; pass < 2; pass++) {
        for (let j = 0; j < M; j++) orderLine(j * M, 1, sx, restX);
        for (let i = 0; i < M; i++) orderLine(i, M, sy, restY);
      }
    };

    const H = 1 / 240;
    let simLeft = 0;

    const stepPhysics = (dt: number) => {
      const c2 = C * C;
      const wo2 = WOBBLE * WOBBLE;
      for (let j = 1; j < N; j++) {
        for (let i = 1; i < N; i++) {
          const k = j * M + i;
          const l = k - 1;
          const r = k + 1;
          const t = k - M;
          const b = k + M;
          const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k];
          const ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k];
          const lvx = vx[l] + vx[r] + vx[t] + vx[b] - 4 * vx[k];
          const lvy = vy[l] + vy[r] + vy[t] + vy[b] - 4 * vy[k];
          vx[k] += (c2 * lx - wo2 * ux[k] - GAMMA * vx[k] + NU * lvx) * dt;
          vy[k] += (c2 * ly - wo2 * uy[k] - GAMMA * vy[k] + NU * lvy) * dt;
        }
      }
      if (brush) {
        for (const [k, w, u0, v0] of brush.list) {
          const K = 3000 * w;
          const D = 90 * w;
          vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt;
          vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt;
        }
      }
      for (let k = 0; k < count; k++) {
        ux[k] += vx[k] * dt;
        uy[k] += vy[k] * dt;
      }
    };

    const poke = (u: number, v: number, dx: number, dy: number, radius = 0.09) => {
      for (let k = 0; k < count; k++) {
        const ax = rest[k * 2] - u;
        const ay = rest[k * 2 + 1] - v;
        const w = Math.exp(-(ax * ax + ay * ay) / (radius * radius));
        vx[k] += dx * w;
        vy[k] += dy * w;
      }
    };

    // Texture loader — pre-decode image off-thread before uploading to WebGL (with 1 automatic retry)
    const tex: Record<string, WebGLTexture> = {};
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const loadImg = (src: string, retries = 1): Promise<HTMLImageElement | null> =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = async () => {
          try {
            if (typeof img.decode === 'function') await img.decode();
          } catch {
            // onload already succeeded; proceed with texture upload
          }
          resolve(img);
        };
        img.onerror = () => {
          if (retries > 0) {
            setTimeout(() => {
              void loadImg(src, retries - 1).then(resolve);
            }, 250);
          } else {
            resolve(null);
          }
        };
        img.src = src;
      });

    const upload = (name: string, img: HTMLImageElement) => {
      const t = gl.createTexture();
      if (!t) return;
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      tex[name] = t;
    };

    // Flood-fill hit-map protecting dark hair, beard, glasses, and polo
    let hitMask: Uint8Array | null = null;
    const buildHitMap = (img: HTMLImageElement) => {
      const sz = 128;
      const off = document.createElement('canvas');
      off.width = off.height = sz;
      const ctx = off.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, sz, sz);
      const data = ctx.getImageData(0, 0, sz, sz).data;
      const mask = new Uint8Array(sz * sz);
      mask.fill(1);
      const bgR = data[0];
      const bgG = data[1];
      const bgB = data[2];
      const queue = new Int32Array(sz * sz * 2);
      let head = 0;
      let tail = 0;

      const isBg = (p: number) => {
        const o = p * 4;
        const dr = Math.abs(data[o] - bgR);
        const dg = Math.abs(data[o + 1] - bgG);
        const db = Math.abs(data[o + 2] - bgB);
        return dr + dg + db < 28;
      };

      const push = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= sz || y >= sz) return;
        const p = y * sz + x;
        if (mask[p] === 0 || !isBg(p)) return;
        mask[p] = 0;
        queue[tail++] = x;
        queue[tail++] = y;
      };

      for (let i = 0; i < sz; i++) {
        push(i, 0);
        push(i, sz - 1);
        push(0, i);
        push(sz - 1, i);
      }
      while (head < tail) {
        const x = queue[head++];
        const y = queue[head++];
        push(x + 1, y);
        push(x - 1, y);
        push(x, y + 1);
        push(x, y - 1);
      }
      hitMask = mask;
    };

    const solid = (u: number, v: number) => {
      if (!hitMask || u < 0 || v < 0 || u >= 1 || v >= 1) return false;
      const x = Math.min(127, Math.max(0, (u * 128) | 0));
      const y = Math.min(127, Math.max(0, (v * 128) | 0));
      return hitMask[y * 128 + x] === 1;
    };

    // Precise facial zones matching Zaryab's eyeglasses portrait proportions
    const zoneAt = (u: number, v: number) => {
      const a = (u - 0.5) / 0.25;
      const b = (v - 0.48) / 0.35;
      if (a * a + b * b > 1 || v < 0.24) return 'hair';
      if (v < 0.39) return 'brow';
      if (Math.abs(v - 0.465) < 0.06 && u > 0.31 && u < 0.47) return 'eyeL';
      if (Math.abs(v - 0.465) < 0.06 && u > 0.53 && u < 0.69) return 'eyeR';
      if (Math.abs(u - 0.5) < 0.06 && v < 0.6) return 'nose';
      if (v > 0.59 && v < 0.72 && Math.abs(u - 0.5) < 0.13) return 'mouth';
      return v > 0.72 ? 'chin' : 'cheek';
    };

    // Viewport-normalized gaze direction picker with hysteresis + debounce (prevents flickering on diagonals)
    let currentGazeDir: GazeDir = 'rest';
    let pendingGazeDir: GazeDir = 'rest';
    let pendingGazeSince = 0;
    const pickGazeDir = (gx: number, gy: number, now: number): GazeDir => {
      const mag = Math.hypot(gx, gy);
      let candidate: GazeDir = 'rest';
      if (mag >= 0.13) {
        const ax = Math.abs(gx);
        const ay = Math.abs(gy);
        const bias = currentGazeDir === 'left' || currentGazeDir === 'right' ? 0.85 : 1.15;
        candidate = ax >= ay * bias ? (gx < 0 ? 'left' : 'right') : gy < 0 ? 'up' : 'down';
      }
      if (candidate !== pendingGazeDir) {
        pendingGazeDir = candidate;
        pendingGazeSince = now;
      }
      if (candidate !== currentGazeDir && now - pendingGazeSince >= 70) {
        return candidate;
      }
      return currentGazeDir;
    };

    // Animated SVG props
    let flyPos: [number, number] = [1.4, 0];
    let flyFrom: [number, number] = [1.4, 0];
    let flyTo: [number, number] = [1.4, 0];
    let handFrom: [number, number] = [1.4, 0.9];
    let handTo: [number, number] = [1.4, 0.9];
    let handGrip: false | 'on' | 'pull' | 'off' = false;
    let handHeld = false;
    let moveT = 0;
    let moveMs = 1;
    let lookAt: (() => [number, number]) | null = null;
    let wantEyes: GazeDir | null = null;
    let wantLean: [number, number] = [0, 0];

    const place = (el: SVGElement, u: number, v: number) => {
      el.style.left = `${(u - 0.5) * 100 + 50}%`;
      el.style.top = `${(v - 0.5) * 100 + 50}%`;
    };
    const moveHand = (u: number, v: number, ms: number) => (now: number) => {
      handFrom = handTo;
      handTo = [u, v];
      moveT = now;
      moveMs = ms;
    };
    const moveFly = (u: number, v: number, ms: number) => (now: number) => {
      flyFrom = flyTo;
      flyTo = [u, v];
      moveT = now;
      moveMs = ms;
    };

    const SPOT = { nose: [0.5, 0.54] as const, cheekR: [0.66, 0.57] as const };

    const buildFlyAct = (): ActStep[] => {
      flyTo = [1.35, 0.04];
      fly.style.opacity = '1';
      lookAt = () => flyPos;
      const hop = (u: number, v: number, ms: number): ActStep => [
        'rest',
        40,
        ms,
        { call: moveFly(u, v, ms * 0.9) },
      ];
      return [
        hop(0.88, 0.22, 600),
        hop(0.14, 0.34, 660),
        hop(0.85, 0.62, 620),
        hop(0.2, 0.58, 580),
        hop(SPOT.nose[0], SPOT.nose[1], 500),
        ['shock', 60, 520, { jolt: [0.5, 0.54, 0, 0.38, 0.06] }],
        ['angry', 80, 480, { call: moveFly(0.5, 0.25, 280) }],
        ['up', 60, 380, { call: moveFly(SPOT.nose[0], SPOT.nose[1], 280) }],
        ['closed', 60, 260, { jolt: [0.5, 0.54, 0, 0.32, 0.06] }],
        ['grin', 80, 620, { call: moveFly(1.48, -0.35, 620) }],
      ];
    };

    const buildTugAct = (): ActStep[] => {
      handTo = [1.3, 0.86];
      hand.style.opacity = '1';
      hand.classList.remove('shut');
      const g = (
        u: number,
        v: number,
        ms: number,
        face: string,
        grip: false | 'on' | 'pull' | 'off'
      ): ActStep => [
        face,
        70,
        ms,
        {
          call: (now) => {
            moveHand(u, v, ms * 0.8)(now);
            handGrip = grip;
          },
        },
      ];
      return [
        g(SPOT.cheekR[0], SPOT.cheekR[1], 680, 'eye:right', false),
        g(SPOT.cheekR[0], SPOT.cheekR[1], 240, 'shock', 'on'),
        g(0.92, 0.5, 580, 'angry', 'pull'),
        g(0.84, 0.55, 240, 'shock', 'pull'),
        g(0.94, 0.49, 240, 'angry', 'pull'),
        g(1.38, 0.22, 850, 'laugh', 'off'),
      ];
    };

    const STATIC_ACTS: Record<string, ActStep[]> = {
      lookaround: [
        ['eye:left', 60, 620, { lean: [-0.012, 0] }],
        ['eye:up', 60, 560, { lean: [0, -0.01] }],
        ['eye:right', 60, 620, { lean: [0.012, 0] }],
        ['eye:down', 60, 560, { lean: [0, 0.01] }],
        ['eye:rest', 60, 420, { lean: [0, 0] }],
      ],
      smile: [
        ['grin', 80, 900],
        ['laugh', 80, 1100, { lean: [0, -0.004] }],
        ['grin', 80, 700],
        ['rest', 90, 400],
      ],
      playful: [
        ['wink', 70, 950],
        ['grin', 80, 750],
        ['rest', 90, 350],
      ],
      curious: [
        ['shock', 60, 650, { lean: [0, -0.006] }],
        ['eye:left', 60, 520],
        ['eye:right', 60, 520],
        ['grin', 80, 750],
      ],
      moody: [
        ['angry', 80, 820],
        ['wink', 70, 750],
        ['laugh', 80, 900],
      ],
    };

    const ROTATION = ['lookaround', 'smile', 'playful', 'curious', 'fly', 'tug', 'moody'];
    let rotation: string[] = [];
    let act: ActStep[] | null = null;
    let actI = 0;
    let actT = 0;
    let nextIdle = 6500;

    // Expression & gaze state
    let ready = false;
    let tStart = 0;
    let last = performance.now();
    let pu = 0.5;
    let pv = 0.46;
    let gazeX = 0; // normalized -1..1 across viewport relative to portrait center
    let gazeY = 0; // normalized -1..1 across viewport relative to portrait center
    let smoothGX = 0;
    let smoothGY = 0;
    let cursorActive = false;

    let onHead = false;
    let zone: string | null = null;
    let zoneSince = 0;
    let lastInput = -1e9;
    let pressed = false;
    let downAt = 0;
    let downU = 0;
    let downV = 0;
    let lastX = 0;
    let lastY = 0;
    let speed = 0;
    let shake = 0;
    let pulls: number[] = [];
    let moodFace: string | null = null;
    let moodUntil = 0;
    let lastScroll = window.scrollY;
    let scrollUntil = 0;

    let faceA = 'rest';
    let faceB = 'rest';
    let fadeT = 0;
    let fadeMs = 1;
    let logical = 'rest';
    let logicalMs = 70;
    let eyeNow: GazeDir = 'rest';
    let eyeNowMs = 45;
    let nextBlink = performance.now() + 2400;
    let blinkStep = -1;
    let blinkT = 0;
    let leanX = 0;
    let leanY = 0;
    let lvX = 0;
    let lvY = 0;

    const showFrame = (name: string, ms: number, now: number) => {
      if (!tex[name] || name === faceB) return;
      const nextMs = Math.min(120, Math.max(40, ms));
      const progress = Math.min(1, Math.max(0, (now - fadeT) / fadeMs));
      if (name === faceA && progress < 1) {
        // Reverse smoothly from the exact current blend weight without snapping back to rest
        faceA = faceB;
        faceB = name;
        fadeT = now - (1 - progress) * nextMs;
        fadeMs = nextMs;
        return;
      }
      faceA = progress >= 0.5 ? faceB : faceA;
      faceB = name;
      fadeT = now;
      fadeMs = nextMs;
    };

    const setFace = (name: string, ms: number) => {
      logical = tex[name] ? name : 'rest';
      logicalMs = ms;
    };

    const setEye = (dir: GazeDir, ms: number) => {
      if (tex[dir]) {
        eyeNow = dir;
        eyeNowMs = ms;
        if (dir !== 'closed' && dir !== 'half') {
          currentGazeDir = dir;
        }
      }
    };

    const compose = (now: number) => {
      if (logical !== 'rest') {
        showFrame(logical, logicalMs, now);
      } else {
        showFrame(eyeNow, eyeNowMs, now);
      }
    };

    const endAct = () => {
      act = null;
      fly.style.opacity = '0';
      hand.style.opacity = '0';
      lookAt = null;
      wantEyes = null;
      wantLean = [0, 0];
      if (handHeld) {
        handHeld = false;
        brush = null;
      }
      handGrip = false;
    };

    const advance = (now: number) => {
      actI++;
      if (!act || actI >= act.length) {
        endAct();
        return;
      }
      const [frameName, fade, , extra] = act[actI];
      actT = now;
      if (frameName.startsWith('eye:')) {
        const dir = frameName.slice(4) as GazeDir;
        setFace('rest', fade);
        setEye(dir, fade);
        wantEyes = dir;
      } else if (frameName === 'left' || frameName === 'right' || frameName === 'up' || frameName === 'down') {
        setFace('rest', fade);
        setEye(frameName, fade);
        wantEyes = frameName;
      } else {
        wantEyes = null;
        setFace(frameName, fade);
      }
      if (extra) {
        if (extra.jolt) poke(...extra.jolt);
        wantLean = extra.lean || [0, 0];
        if (extra.call) extra.call(now);
      } else {
        wantLean = [0, 0];
      }
    };

    const startAct = (name: string, now: number) => {
      endAct();
      if (name === 'fly') act = buildFlyAct();
      else if (name === 'tug') act = buildTugAct();
      else act = STATIC_ACTS[name] || null;
      if (!act) return;
      actI = -1;
      actT = now;
      advance(now);
    };

    const toUv = (x: number, y: number): [number, number] => {
      const r = canvas.getBoundingClientRect();
      return [
        ((x - r.left) / r.width - 0.5) * OVER + 0.5,
        ((y - r.top) / r.height - 0.5) * OVER + 0.5,
      ];
    };

    const updateGazeFromClient = (clientX: number, clientY: number) => {
      const r = wrap.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.46;
      const rx = Math.max(window.innerWidth * 0.42, r.width * 0.85, 220);
      const ry = Math.max(window.innerHeight * 0.36, r.height * 0.75, 200);
      gazeX = Math.max(-1, Math.min(1, (clientX - cx) / rx));
      gazeY = Math.max(-1, Math.min(1, (clientY - cy) / ry));
    };

    const noteInput = (now: number) => {
      lastInput = now;
      nextIdle = 7500 + Math.random() * 4500;
    };

    // Event handlers
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      cursorActive = true;
      [pu, pv] = toUv(e.clientX, e.clientY);
      updateGazeFromClient(e.clientX, e.clientY);
      speed += Math.hypot(dx, dy) * 0.004;
      noteInput(now);

      // End idle acts immediately on pointer movement (unless user is dragging)
      if (act && !pressed) endAct();

      onHead = solid(pu, pv);
      const z = onHead ? zoneAt(pu, pv) : null;
      if (z !== zone) {
        zone = z;
        zoneSince = now;
      }
      wrap.style.cursor = pressed ? 'grabbing' : onHead ? 'grab' : '';

      // Subtle living skin ripple as pointer brushes across the face
      if (onHead && !pressed) {
        poke(pu, pv, dx * 0.00038, dy * 0.00038, 0.075);
      }

      if (pressed && brush) {
        let px = pu - brush.u;
        let py = pv - brush.v;
        const L = Math.hypot(px, py);
        const lim = 0.24;
        if (L > 0) {
          const k = (lim * (1 - Math.exp(-L / lim))) / L;
          px *= k;
          py *= k;
        }
        brush.px = px;
        brush.py = py;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const now = performance.now();
      const [u, v] = toUv(e.clientX, e.clientY);
      updateGazeFromClient(e.clientX, e.clientY);
      if (!solid(u, v)) return;
      noteInput(now);
      endAct();
      pressed = true;
      downAt = now;
      downU = u;
      downV = v;
      takeHold(u, v);
      moodFace = null;
      wrap.setPointerCapture(e.pointerId);
      e.preventDefault();
    };

    const onRelease = () => {
      if (!pressed || !brush) return;
      const now = performance.now();
      const L = Math.hypot(brush.px, brush.py);
      const z = zoneAt(downU, downV);
      const held = now - downAt;
      pressed = false;
      brush = null;
      wrap.style.cursor = onHead ? 'grab' : '';
      pulls = pulls.filter((t) => now - t < 12000);

      // Clean click / tap reactions per facial zone
      if (L < 0.03 && held < 380) {
        if (z === 'brow') {
          moodFace = 'angry';
          moodUntil = now + 1500;
        } else if (z === 'eyeL' || z === 'eyeR') {
          moodFace = 'shock';
          moodUntil = now + 1200;
        } else if (z === 'nose') {
          moodFace = 'wink';
          moodUntil = now + 1200;
        } else if (z === 'mouth') {
          moodFace = 'laugh';
          moodUntil = now + 1800;
        } else if (z === 'cheek' || z === 'chin') {
          moodFace = 'grin';
          moodUntil = now + 1400;
        } else {
          moodFace = 'wink';
          moodUntil = now + 1100;
        }
        poke(downU, downV, 0, 0.55, 0.07);
        return;
      }

      // Elastic drag release reactions
      pulls.push(now);
      if (pulls.length >= 3) {
        moodFace = 'angry';
        moodUntil = now + 1800;
      } else if (L > 0.12) {
        moodFace = 'laugh';
        moodUntil = now + 1400;
      } else {
        moodFace = 'grin';
        moodUntil = now + 1100;
      }
    };

    const onWindowLeave = () => {
      zone = null;
      onHead = false;
      cursorActive = false;
      gazeX = 0;
      gazeY = 0;
    };

    const onScroll = () => {
      const now = performance.now();
      if (Math.abs(window.scrollY - lastScroll) > 2) {
        scrollUntil = now + 500;
        lastScroll = window.scrollY;
      }
      noteInput(now);
    };

    const contactButtons = Array.from(document.querySelectorAll('.contact-btn'));
    const onContactEnter = () => {
      moodFace = 'grin';
      moodUntil = performance.now() + 1e7;
    };
    const onContactLeave = () => {
      moodFace = 'laugh';
      moodUntil = performance.now() + 750;
    };
    contactButtons.forEach((btn) => {
      btn.addEventListener('pointerenter', onContactEnter);
      btn.addEventListener('pointerleave', onContactLeave);
    });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    wrap.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onRelease);
    window.addEventListener('pointercancel', onRelease);
    document.addEventListener('mouseleave', onWindowLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const drawMesh = (now: number) => {
      if (contextLost || !tex.rest) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex[faceA] || tex.rest);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex[faceB] || tex.rest);
      gl.uniform1f(uFade, Math.min(1, Math.max(0, (now - fadeT) / fadeMs)));
      gl.uniform2f(uLean, leanX, leanY);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const ro = new ResizeObserver(() => {
      if (syncCanvasSize() && ready) {
        drawMesh(performance.now());
      }
    });
    ro.observe(canvas);

    // Main render loop
    const frame = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (!ready || !visible || contextLost) return;

      const f = (r: number) => 1 - Math.exp(-dt * r);
      speed *= Math.exp(-dt * 6);
      shake += ((speed > 1.6 ? 1 : 0) - shake) * f(speed > 1.6 ? 1.4 : 1.0);

      // Smoothly interpolate gaze vector toward cursor (or center when cursor leaves)
      const targetGX = cursorActive ? gazeX : 0;
      const targetGY = cursorActive ? gazeY : 0;
      smoothGX += (targetGX - smoothGX) * f(10);
      smoothGY += (targetGY - smoothGY) * f(10);

      // Automatic idle acts when nobody interacts
      if (act) {
        if (now - actT > act[actI][2]) advance(now);
      } else if (!reduced && !pressed && tStart && now - Math.max(lastInput, tStart) > nextIdle) {
        if (!rotation.length) rotation = [...ROTATION];
        startAct(rotation.shift()!, now);
        lastInput = now;
        nextIdle = 7500 + Math.random() * 4500;
      }

      // Update animated SVG props
      const mk = Math.min(1, (now - moveT) / moveMs);
      const me = mk * mk * (3 - 2 * mk);
      flyPos = [
        flyFrom[0] +
          (flyTo[0] - flyFrom[0]) * me +
          Math.sin(now * 0.02) * 0.012 * (1 - (mk >= 1 ? 0.85 : 0)),
        flyFrom[1] +
          (flyTo[1] - flyFrom[1]) * me +
          Math.cos(now * 0.027) * 0.012 * (1 - (mk >= 1 ? 0.85 : 0)),
      ];
      place(fly, flyPos[0], flyPos[1]);

      const hp: [number, number] = [
        handFrom[0] + (handTo[0] - handFrom[0]) * me,
        handFrom[1] + (handTo[1] - handFrom[1]) * me,
      ];
      place(hand, hp[0], hp[1]);
      if (handGrip === 'on' && !handHeld) {
        takeHold(hp[0], hp[1], 0.22);
        handHeld = true;
        hand.classList.add('shut');
        handGrip = 'pull';
      }
      if (handHeld && brush) {
        brush.px = hp[0] - brush.u;
        brush.py = hp[1] - brush.v;
      }
      if (handGrip === 'off' && handHeld) {
        handHeld = false;
        brush = null;
        hand.classList.remove('shut');
        handGrip = false;
      }

      // Expression state machine (does NOT freeze gaze on cheeks/brow/hair!)
      let want: string | null = 'rest';
      const pull = brush ? Math.hypot(brush.px, brush.py) : 0;
      if (act) {
        want = null;
      } else if (pressed) {
        want = pull > 0.13 ? 'angry' : pull > 0.025 ? 'shock' : null;
      } else if (moodFace && now < moodUntil) {
        want = moodFace;
      } else if (shake > 0.65) {
        want = 'shock';
      } else if (zone && now - zoneSince > 180) {
        if (zone === 'mouth') want = 'grin';
        else if (zone === 'eyeL') want = 'wink';
        else want = 'rest';
      }
      if (want) setFace(want, want === 'rest' ? 85 : 75);

      // Eye tracking & automatic blinking whenever resting
      if (logical === 'rest') {
        if (wantEyes) {
          setEye(wantEyes, 65);
        } else if (blinkStep >= 0) {
          const s = ((now - blinkT) / 70) | 0;
          if (s !== blinkStep) {
            blinkStep = s;
            if (s === 0) setEye('closed', 45);
            else if (s === 1) setEye('closed', 45);
            else {
              blinkStep = -1;
              setEye(pickGazeDir(smoothGX, smoothGY, now), 65);
            }
          }
        } else {
          let gx = smoothGX;
          let gy = smoothGY;
          if (lookAt) {
            const p = lookAt();
            gx = (p[0] - 0.5) * 2.2;
            gy = (p[1] - 0.46) * 2.2;
          } else if (now < scrollUntil) {
            gx = 0;
            gy = 1;
          }
          setEye(pickGazeDir(gx, gy, now), 65);

          if (now > nextBlink) {
            blinkStep = 0;
            blinkT = now;
            setEye('closed', 45);
            nextBlink = now + 2400 + Math.random() * 2800;
          }
        }
      }

      compose(now);

      // Natural head lean following gaze + gentle breathing sway
      const tx =
        (pressed || handHeld ? (brush ? brush.px * 0.16 : 0) : smoothGX * 0.024) +
        wantLean[0] +
        Math.sin(now * 0.0009) * 0.0022;
      const ty =
        (pressed || handHeld ? (brush ? brush.py * 0.16 : 0) : smoothGY * 0.018) +
        wantLean[1] +
        Math.sin(now * 0.0013) * 0.0028;
      lvX += ((tx - leanX) * 75 - lvX * 9) * dt;
      lvY += ((ty - leanY) * 75 - lvY * 9) * dt;
      leanX += lvX * dt;
      leanY += lvY * dt;

      // Fixed-step damped wave simulation
      simLeft += dt;
      let steps = 0;
      while (simLeft >= H && steps < 9) {
        stepPhysics(H);
        simLeft -= H;
        steps++;
      }
      if (steps === 9) simLeft = 0;

      for (let j = 0; j < M; j++) {
        for (let i = 0; i < M; i++) {
          const k = j * M + i;
          const edge = i === 0 || j === 0 || i === N || j === N;
          sx[k] = edge
            ? ux[k]
            : (ux[k] * 4 + ux[k - 1] + ux[k + 1] + ux[k - M] + ux[k + M]) / 8;
          sy[k] = edge
            ? uy[k]
            : (uy[k] * 4 + uy[k - 1] + uy[k + 1] + uy[k - M] + uy[k + M]) / 8;
        }
      }
      untangle();

      for (let k = 0, o = 0; k < count; k++) {
        dyn[o++] = sx[k];
        dyn[o++] = sy[k];
        const r = k % M;
        const c = (k / M) | 0;
        let sh = 1;
        if (r > 0 && r < N && c > 0 && c < N) {
          sh = Math.max(
            0.86,
            Math.min(1.16, 1 - (sx[k + 1] - sx[k - 1] + (sy[k + M] - sy[k - M])) * 1.8)
          );
        }
        dyn[o++] = sh;
      }

      drawMesh(now);
    };

    // Preload AND upload ALL 12 aligned frames before revealing WebGL canvas (zero mid-animation pops or fallback flashes)
    (async () => {
      const entries = await Promise.all(
        Object.entries(PORTRAIT_FRAMES).map(async ([name, src]) => {
          const img = await loadImg(src);
          return [name, img] as const;
        })
      );
      if (disposed) return;

      const restImg = entries.find(([name]) => name === 'rest')?.[1];
      if (!restImg) return;

      for (const [name, img] of entries) {
        if (img) upload(name, img);
      }
      buildHitMap(restImg);
      syncCanvasSize();
      ready = true;
      tStart = performance.now();
      last = tStart;
      fadeT = tStart - fadeMs;
      nextBlink = tStart + 2400;
      // Paint first complete animated frame before fading canvas in
      drawMesh(tStart);
      setCanvasReady(true);
      rafId = requestAnimationFrame(frame);
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      document.removeEventListener('mouseleave', onWindowLeave);
      window.removeEventListener('scroll', onScroll);
      contactButtons.forEach((btn) => {
        btn.removeEventListener('pointerenter', onContactEnter);
        btn.removeEventListener('pointerleave', onContactLeave);
      });
      Object.values(tex).forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(restBuf);
      gl.deleteBuffer(dynBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="Zaryab Khan — interactive living portrait"
      className="hero-portrait-wrap pointer-events-auto"
      id="magnetWrap"
    >
      <div className="hero-portrait-inner" id="magnetInner">
        <canvas
          ref={canvasRef}
          id="faceGl"
          aria-hidden="true"
          className={`transition-opacity duration-300 ${canvasReady ? 'opacity-100' : 'opacity-0'}`}
        />
        <div id="faceProps" aria-hidden="true">
          <svg ref={flyRef} id="faceFly" viewBox="0 0 32 32">
            <path
              className="wing"
              d="M15 15C12 9.500 4.500 8.500 2 13c2.500 4.500 10 4.500 13 2z"
            />
            <path
              className="wing r"
              d="M17 15c3-5.500 10.500-6.500 13-2-2.500 4.500-10 4.500-13 2z"
            />
            <ellipse cx="16" cy="19.500" rx="4" ry="6.500" />
            <circle cx="16" cy="11.500" r="3.300" />
          </svg>
          <svg ref={handRef} id="faceHand" viewBox="0 0 32 32">
            <path
              className="open"
              d="M10.500 16.500V8.200a1.800 1.800 0 0 1 3.600 0V14v-8a1.800 1.800 0 0 1 3.600 0V14 7a1.800 1.800 0 0 1 3.600 0v8-5a1.800 1.800 0 0 1 3.600 0v10.500c0 5-3.400 8.500-8.400 8.500-3.600 0-5.700-1.600-7.600-4.600l-3.500-5.600c-.6-1 .1-2.200 1.200-2.400 1-.2 1.900.2 2.600 1z"
            />
            <path
              className="grab"
              d="M10.500 17v-3.300a1.800 1.800 0 0 1 3.600 0V14v-1.800a1.800 1.800 0 0 1 3.600 0V14v-1.300a1.800 1.800 0 0 1 3.600 0V14v-.3a1.800 1.800 0 0 1 3.600 0v6.800c0 5-3.400 8.500-8.400 8.500-3.600 0-5.700-1.600-7.600-4.600l-2.300-3.700c-.6-1 .1-2.200 1.200-2.400 1-.2 1.900.2 2.700 1z"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
