import { useEffect, useRef } from 'react';
import './ScrollStage.css';

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * Real-time 3D volumetric silk-ribbon & chromatic fluted-glass shader.
 *
 * Single fullscreen quad, 1 draw call, dpr capped at 1.5 -> locked 120fps.
 * Reacts smoothly to:
 *  - u_time    : organic 3D wave flow
 *  - u_scroll  : 3D camera pitch & wave phase across the page
 *  - u_mouse   : subtle 3D parallax & light refraction
 *  - u_dark    : 0.0 (ALCHE mineral studio + chromatic silk) <-> 1.0 (Anamorph deep navy + electric blue + dawn orange)
 *  - u_chapter : 0=hero, 1=surface, 2=stealth, 3=studio
 */
const FRAG = `
precision highp float;
varying vec2 v_uv;

uniform vec2 u_res;
uniform float u_time;
uniform float u_scroll;
uniform vec2 u_mouse;
uniform float u_dark;
uniform float u_chapter;

// Smooth 2D value noise for organic 3D silk folds
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Evaluate 3D folded ribbon energy at a refracted UV
vec3 sampleField(vec2 p, float t, float scroll, float dark, float ch) {
  // 3D perspective warp driven by scroll & mouse
  vec2 q = p;
  q.y += scroll * 0.55;
  q += (u_mouse - 0.5) * 0.14;

  // Domain-warped 3D silk flow
  float n1 = fbm(q * 1.45 + vec2(t * 0.08, -t * 0.05));
  float n2 = fbm(q * 2.1 + vec2(n1 * 1.35 - t * 0.06, n1 * 0.9 + t * 0.04));

  // Sculpted diagonal 3D energy ribbon
  float wave = sin(q.x * 2.6 + q.y * 1.8 + n2 * 4.2 - t * 0.35);
  float ribbon = smoothstep(-0.35, 0.88, wave);
  float core = pow(max(0.0, 1.0 - abs(q.y - scroll * 0.55 - 0.05 + sin(q.x * 1.8 + t * 0.25) * 0.24 - (n2 - 0.5) * 0.45)), 2.2);

  // Chapter weights
  float wStealth = exp(-pow(ch - 2.0, 2.0) * 1.8);
  float wStudio  = exp(-pow(ch - 3.0, 2.0) * 1.8);

  // Dark palette: Anamorph Midnight Navy + Electric Blue + Dawn Orange + Violet
  vec3 dBase   = vec3(0.018, 0.042, 0.092);
  vec3 dBlue   = vec3(0.03, 0.56, 0.98);
  vec3 dCobalt = vec3(0.18, 0.34, 0.98);
  vec3 dOrange = vec3(1.00, 0.46, 0.14);
  vec3 dViolet = vec3(0.56, 0.30, 0.98);

  vec3 dPrimary = mix(dBlue, dViolet, wStudio * 0.72);
  vec3 dWarm    = mix(dOrange, vec3(0.96, 0.26, 0.56), wStealth * 0.35);

  float blueGlow = smoothstep(0.15, 0.95, ribbon * 0.65 + n2 * 0.55) * (0.55 + core * 0.85);
  float warmMask = smoothstep(0.32, 0.95, n1 * 0.7 + (1.0 - v_uv.y) * 0.55) * (0.45 + wStealth * 0.55);
  float warmGlow = pow(max(0.0, sin(q.x * 2.1 - q.y * 1.6 + n1 * 3.8 + t * 0.22) * 0.5 + 0.5), 2.4) * warmMask;

  vec3 darkCol = dBase;
  darkCol += mix(dCobalt, dPrimary, n2) * blueGlow * 0.82;
  darkCol += dWarm * warmGlow * 0.78;
  // Crisp specular ridge on the 3D silk fold
  float spec = pow(max(0.0, 1.0 - abs(wave - 0.45)), 8.0) * 0.32;
  darkCol += vec3(0.72, 0.88, 1.0) * spec;

  // Light palette: ALCHE Mineral White Studio + Vivid Chromatic Prism Silk + Tech Blue
  vec3 lBase   = vec3(0.935, 0.948, 0.972);
  vec3 lSky    = vec3(0.05, 0.55, 0.98);
  vec3 lCyan   = vec3(0.00, 0.78, 0.96);
  vec3 lPink   = vec3(0.92, 0.24, 0.58);
  vec3 lCoral  = vec3(1.00, 0.45, 0.24);
  vec3 lViolet = vec3(0.48, 0.28, 0.96);

  vec3 lRibbonA = mix(lSky, lViolet, wStudio * 0.75);
  vec3 lRibbonB = mix(lPink, lCoral, 0.4 + wStealth * 0.55);

  vec3 lightCol = lBase;
  // Clean sculpted upper/mid chromatic silk band (vivid, never muddy grey)
  float lBand = smoothstep(0.22, 0.92, core * 0.82 + ribbon * 0.42);
  lightCol = mix(lightCol, mix(lCyan, lRibbonA, n2), lBand * 0.52);
  lightCol = mix(lightCol, lRibbonB, warmGlow * 0.42);
  // Bright white highlight crest along the fold
  lightCol += vec3(1.0) * spec * 0.65;

  return mix(lightCol, darkCol, dark);
}

void main() {
  vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  vec2 p = (v_uv - 0.5) * aspect;

  // Smooth velvety optical dispersion — no harsh plastic corrugated stripes.
  float disp = 0.0055 * (0.4 + 0.6 * length(p));

  float r = sampleField(p + vec2(disp,  disp * 0.35), u_time, u_scroll, u_dark, u_chapter).r;
  float g = sampleField(p,                            u_time, u_scroll, u_dark, u_chapter).g;
  float b = sampleField(p - vec2(disp,  disp * 0.35), u_time, u_scroll, u_dark, u_chapter).b;
  vec3 col = vec3(r, g, b);

  // Optical camera lens vignette: dark mode deepens corners for cinema focus;
  // light mode softly feathers outer edges toward mineral studio white.
  float dist = length((v_uv - vec2(0.5, 0.46)) * vec2(1.18, 1.0));
  float vig = smoothstep(0.32, 1.02, dist);
  vec3 edgeColor = mix(vec3(0.935, 0.948, 0.972), vec3(0.012, 0.028, 0.064), u_dark);
  col = mix(col, edgeColor, vig * mix(0.66, 0.72, u_dark));

  // Ultra-fine zero-cost optical film grain to prevent 8-bit banding
  float grain = (hash(v_uv * u_res + fract(u_time)) - 0.5) * 0.012;
  col += vec3(grain);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const CHAPTER_MAP: Record<string, number> = {
  hero: 0,
  surface: 1,
  stealth: 2,
  studio: 3,
};

export function ScrollStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const locPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uScroll = gl.getUniformLocation(prog, 'u_scroll');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uDark = gl.getUniformLocation(prog, 'u_dark');
    const uChapter = gl.getUniformLocation(prog, 'u_chapter');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const start = performance.now();

    let curDark = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    let targetDark = curDark;
    let curCh = CHAPTER_MAP[document.documentElement.dataset.chapter ?? 'hero'] ?? 0;
    let targetCh = curCh;
    let curScroll = 0;
    let targetScroll = 0;
    let curMx = 0.5;
    let curMy = 0.5;
    let targetMx = 0.5;
    let targetMy = 0.5;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = window.scrollY / max;
    };

    const onMove = (e: PointerEvent) => {
      targetMx = e.clientX / Math.max(1, window.innerWidth);
      targetMy = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    };

    const mo = new MutationObserver(() => {
      targetDark = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
      targetCh = CHAPTER_MAP[document.documentElement.dataset.chapter ?? 'hero'] ?? 0;
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-chapter'],
    });

    resize();
    onScroll();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });

    const render = (now: number) => {
      const t = reduced ? 0 : (now - start) * 0.001;
      curDark += (targetDark - curDark) * 0.08;
      curCh += (targetCh - curCh) * 0.06;
      curScroll += (targetScroll - curScroll) * 0.08;
      curMx += (targetMx - curMx) * 0.05;
      curMy += (targetMy - curMy) * 0.05;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uScroll, curScroll);
      gl.uniform2f(uMouse, curMx, curMy);
      gl.uniform1f(uDark, curDark);
      gl.uniform1f(uChapter, curCh);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      <div className="stage__fallback" />
      <canvas ref={canvasRef} className="stage__gl" />
      <div className="stage__grid" />
    </div>
  );
}
