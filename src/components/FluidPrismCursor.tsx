import { useEffect, useRef, useState } from 'react';
import {
  computeFluidSplatForce,
  computeThinFilmIridescenceRgb,
  FLUID_SIM_CONFIG,
  shouldSleepFluidLoop,
} from '../utils/prismCursorMode';

interface FluidPrismCursorProps {
  enabled: boolean;
  isDark: boolean;
}

interface PointerImpulse {
  x: number; // normalized [0..1]
  y: number; // normalized [0..1], WebGL bottom=0, top=1
  fx: number;
  fy: number;
  phase: number;
  strength: number;
}

// ============================================================
// WebGL 2D Navier-Stokes Shader Sources (Zero External Deps)
// ============================================================

const BASE_VERTEX_SHADER = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;

  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const CLEAR_SHADER = `
  precision mediump float;
  varying highp vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;

  void main () {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`;

const SPLAT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;

  void main () {
    vec2 p = vUv - point.xy;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`;

const ADVECTION_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform float dt;
  uniform float dissipation;

  void main () {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    vec4 result = texture2D(uSource, coord);
    // Exponential frame-rate normalized dissipation (~0.97 vel, ~0.94 dye at 60fps)
    float decay = pow(dissipation, dt * 60.0);
    gl_FragColor = result * decay;
  }
`;

const DIVERGENCE_SHADER = `
  precision mediump float;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;

  void main () {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;

    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) { L = -C.x; }
    if (vR.x > 1.0) { R = -C.x; }
    if (vT.y > 1.0) { T = -C.y; }
    if (vB.y < 0.0) { B = -C.y; }

    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const CURL_SHADER = `
  precision mediump float;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;

  void main () {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;

  void main () {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;

    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;

    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity += force * dt;
    velocity = clamp(velocity, vec2(-1000.0), vec2(1000.0));
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const PRESSURE_SHADER = `
  precision mediump float;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;

  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_SUBTRACT_SHADER = `
  precision mediump float;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;

  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

/**
 * Chromatic Oil-Slick Thin-Film Iridescence Display Shader:
 * - Samples dye density & computes 2D spatial gradient (surface slope / normal)
 * - Keeps interior fluid core sleek & translucent so slide text stays legible
 * - Illuminates crisp thin-film rainbow contour ridges (pearl white, cyan, violet, magenta, gentle emerald)
 */
const CHROMATIC_DISPLAY_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uDye;
  uniform float uTime;
  uniform float uIsDark;

  // Thin-film iridescent interference spectrum (pearl-cyan-violet-magenta-mint)
  vec3 thinFilmSpectrum(float phase) {
    vec3 a = vec3(0.56, 0.54, 0.62);
    vec3 b = vec3(0.44, 0.44, 0.38);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.02, 0.32, 0.58);
    return clamp(a + b * cos(6.28318 * (c * phase + d)), 0.0, 1.0);
  }

  void main () {
    vec3 sampleC = texture2D(uDye, vUv).rgb;
    float dC = length(sampleC);
    if (dC < 0.008) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float dL = length(texture2D(uDye, vL).rgb);
    float dR = length(texture2D(uDye, vR).rgb);
    float dT = length(texture2D(uDye, vT).rgb);
    float dB = length(texture2D(uDye, vB).rgb);

    vec2 grad = vec2(dR - dL, dT - dB);
    float slope = length(grad);
    float angle = atan(grad.y, grad.x) * 0.15915494; // normalized [-0.5..0.5]

    // Sharp contour ribbon along fluid gradient + thin-film interference ridges
    float rim = smoothstep(0.014, 0.18, slope);
    float fineCrest = pow(clamp(slope * 7.2, 0.0, 1.0), 1.65);
    float filmThickness = dC * 1.45 + angle * 0.9 + uTime * 0.12 + sampleC.g * 0.4;

    vec3 irid = thinFilmSpectrum(filmThickness);
    vec3 iridShift = thinFilmSpectrum(filmThickness + 0.14);

    // Pearlescent white-cyan specular crest on sharpest oil-slick folds
    vec3 pearlSpec = mix(irid, vec3(0.97, 0.99, 1.0), 0.58) * fineCrest;

    // Dark-mode luminous screen oil-slick vs Light-mode airy crystal prism filaments (zero gray smudge)
    vec3 darkColor = irid * (rim * 0.95) + iridShift * (0.22 * smoothstep(0.05, 0.6, dC)) + pearlSpec * 0.72;
    vec3 lightPrism = mix(irid, iridShift, 0.35);
    // Keep Light Mode filaments vivid & luminous (aqua, violet, rose) without murky shadows
    vec3 lightColor = mix(lightPrism, vec3(0.45, 0.72, 0.98), 0.16) * (rim * 0.95) + pearlSpec * 0.52;

    vec3 finalRgb = mix(lightColor, darkColor, uIsDark);

    // Core stays completely transparent in Light Mode (0.0) and airy subtle in Dark Mode (0.12)
    float coreVeil = smoothstep(0.04, 0.55, dC) * mix(0.0, 0.12, uIsDark);
    float edgeAlpha = rim * mix(0.44, 0.88, uIsDark) + fineCrest * mix(0.24, 0.45, uIsDark);
    float alpha = clamp(edgeAlpha + coreVeil, 0.0, mix(0.56, 0.95, uIsDark));

    // Smooth cutoff so faint trail vanishes cleanly with zero ghosting
    alpha *= smoothstep(0.015, 0.075, dC);

    gl_FragColor = vec4(finalRgb * alpha, alpha);
  }
`;

// ============================================================
// WebGL Helper Types & Fluid Solver Class
// ============================================================

interface GLProgramBundle {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

interface TextureFormatSpec {
  internalFormat: number;
  format: number;
  type: number;
  filtering: number;
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgramBundle(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  vertexSrc: string,
  fragSrc: string
): GLProgramBundle | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) {
      uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
  }
  return { program, uniforms };
}

function testRenderTextureFormat(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  internalFormat: number,
  format: number,
  type: number
): boolean {
  const tex = gl.createTexture();
  if (!tex) return false;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

  const fbo = gl.createFramebuffer();
  if (!fbo) {
    gl.deleteTexture(tex);
    return false;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    tex,
    0
  );
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fbo);
  gl.deleteTexture(tex);
  return status === gl.FRAMEBUFFER_COMPLETE;
}

class WebGLFluidEngine {
  private gl: WebGLRenderingContext | WebGL2RenderingContext;
  private quadVbo: WebGLBuffer;
  private quadIbo: WebGLBuffer;
  private clearProg: GLProgramBundle;
  private splatProg: GLProgramBundle;
  private advectionProg: GLProgramBundle;
  private divergenceProg: GLProgramBundle;
  private curlProg: GLProgramBundle;
  private vorticityProg: GLProgramBundle;
  private pressureProg: GLProgramBundle;
  private gradSubProg: GLProgramBundle;
  private displayProg: GLProgramBundle;

  private dye: DoubleFBO;
  private velocity: DoubleFBO;
  private divergence: FBO;
  private curl: FBO;
  private pressure: DoubleFBO;
  private rgbaFormat: TextureFormatSpec;
  private rgFormat: TextureFormatSpec;
  private rFormat: TextureFormatSpec;
  private disposed = false;

  static tryCreate(canvas: HTMLCanvasElement): WebGLFluidEngine | null {
    const params: WebGLContextAttributes = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    };

    const gl2 = canvas.getContext('webgl2', params) as WebGL2RenderingContext | null;
    const isWebGL2 = Boolean(gl2);
    const gl =
      gl2 ||
      (canvas.getContext('webgl', params) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl', params) as WebGLRenderingContext | null);

    if (!gl) return null;

    let halfFloatTexType: number;
    let linearFiltering = false;

    if (isWebGL2 && gl2) {
      const floatExt = gl2.getExtension('EXT_color_buffer_float');
      linearFiltering = Boolean(gl2.getExtension('OES_texture_float_linear'));
      if (!floatExt) return null;
      halfFloatTexType = gl2.HALF_FLOAT;
    } else {
      const halfFloat = gl.getExtension('OES_texture_half_float');
      linearFiltering = Boolean(gl.getExtension('OES_texture_half_float_linear'));
      if (!halfFloat) return null;
      halfFloatTexType = halfFloat.HALF_FLOAT_OES;
    }

    const filtering = linearFiltering ? gl.LINEAR : gl.NEAREST;

    const resolveFormat = (
      preferredInternal: number,
      preferredFormat: number
    ): TextureFormatSpec | null => {
      if (testRenderTextureFormat(gl, preferredInternal, preferredFormat, halfFloatTexType)) {
        return {
          internalFormat: preferredInternal,
          format: preferredFormat,
          type: halfFloatTexType,
          filtering,
        };
      }
      if (testRenderTextureFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType)) {
        return {
          internalFormat: gl.RGBA,
          format: gl.RGBA,
          type: halfFloatTexType,
          filtering,
        };
      }
      return null;
    };

    const rgbaFormat = isWebGL2 && gl2
      ? resolveFormat(gl2.RGBA16F, gl2.RGBA)
      : resolveFormat(gl.RGBA, gl.RGBA);
    const rgFormat = isWebGL2 && gl2
      ? resolveFormat(gl2.RG16F, gl2.RG)
      : rgbaFormat;
    const rFormat = isWebGL2 && gl2
      ? resolveFormat(gl2.R16F, gl2.RED)
      : rgbaFormat;

    if (!rgbaFormat || !rgFormat || !rFormat) return null;

    try {
      return new WebGLFluidEngine(gl, rgbaFormat, rgFormat, rFormat);
    } catch {
      return null;
    }
  }

  private constructor(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
    rgbaFormat: TextureFormatSpec,
    rgFormat: TextureFormatSpec,
    rFormat: TextureFormatSpec
  ) {
    this.gl = gl;
    this.rgbaFormat = rgbaFormat;
    this.rgFormat = rgFormat;
    this.rFormat = rFormat;

    const clearProg = createProgramBundle(gl, BASE_VERTEX_SHADER, CLEAR_SHADER);
    const splatProg = createProgramBundle(gl, BASE_VERTEX_SHADER, SPLAT_SHADER);
    const advectionProg = createProgramBundle(gl, BASE_VERTEX_SHADER, ADVECTION_SHADER);
    const divergenceProg = createProgramBundle(gl, BASE_VERTEX_SHADER, DIVERGENCE_SHADER);
    const curlProg = createProgramBundle(gl, BASE_VERTEX_SHADER, CURL_SHADER);
    const vorticityProg = createProgramBundle(gl, BASE_VERTEX_SHADER, VORTICITY_SHADER);
    const pressureProg = createProgramBundle(gl, BASE_VERTEX_SHADER, PRESSURE_SHADER);
    const gradSubProg = createProgramBundle(
      gl,
      BASE_VERTEX_SHADER,
      GRADIENT_SUBTRACT_SHADER
    );
    const displayProg = createProgramBundle(
      gl,
      BASE_VERTEX_SHADER,
      CHROMATIC_DISPLAY_SHADER
    );

    if (
      !clearProg ||
      !splatProg ||
      !advectionProg ||
      !divergenceProg ||
      !curlProg ||
      !vorticityProg ||
      !pressureProg ||
      !gradSubProg ||
      !displayProg
    ) {
      throw new Error('Failed to compile fluid WebGL shaders');
    }

    this.clearProg = clearProg;
    this.splatProg = splatProg;
    this.advectionProg = advectionProg;
    this.divergenceProg = divergenceProg;
    this.curlProg = curlProg;
    this.vorticityProg = vorticityProg;
    this.pressureProg = pressureProg;
    this.gradSubProg = gradSubProg;
    this.displayProg = displayProg;

    const vbo = gl.createBuffer();
    const ibo = gl.createBuffer();
    if (!vbo || !ibo) throw new Error('Failed to allocate quad buffers');
    this.quadVbo = vbo;
    this.quadIbo = ibo;

    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW
    );
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array([0, 1, 2, 0, 2, 3]),
      gl.STATIC_DRAW
    );
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const simRes = this.getResolution(FLUID_SIM_CONFIG.simResolution);
    const dyeRes = this.getResolution(FLUID_SIM_CONFIG.dyeResolution);

    this.dye = this.createDoubleFBO(dyeRes.width, dyeRes.height, this.rgbaFormat);
    this.velocity = this.createDoubleFBO(simRes.width, simRes.height, this.rgFormat);
    this.divergence = this.createFBO(simRes.width, simRes.height, this.rFormat, gl.NEAREST);
    this.curl = this.createFBO(simRes.width, simRes.height, this.rFormat, gl.NEAREST);
    this.pressure = this.createDoubleFBO(
      simRes.width,
      simRes.height,
      this.rFormat,
      gl.NEAREST
    );
  }

  private getResolution(baseRes: number): { width: number; height: number } {
    const gl = this.gl;
    const w = Math.max(1, gl.drawingBufferWidth || window.innerWidth);
    const h = Math.max(1, gl.drawingBufferHeight || window.innerHeight);
    let aspectRatio = w / h;
    if (aspectRatio < 1) aspectRatio = 1 / aspectRatio;
    const min = Math.round(baseRes);
    const max = Math.round(baseRes * aspectRatio);
    return w > h ? { width: max, height: min } : { width: min, height: max };
  }

  private createFBO(
    w: number,
    h: number,
    spec: TextureFormatSpec,
    filterOverride?: number
  ): FBO {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!texture || !fbo) throw new Error('Failed to create FBO');

    const filter = filterOverride ?? spec.filtering;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      spec.internalFormat,
      w,
      h,
      0,
      spec.format,
      spec.type,
      null
    );

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0
    );
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach(id: number) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        return id;
      },
    };
  }

  private createDoubleFBO(
    w: number,
    h: number,
    spec: TextureFormatSpec,
    filterOverride?: number
  ): DoubleFBO {
    let fbo1 = this.createFBO(w, h, spec, filterOverride);
    let fbo2 = this.createFBO(w, h, spec, filterOverride);
    return {
      width: w,
      height: h,
      texelSizeX: fbo1.texelSizeX,
      texelSizeY: fbo1.texelSizeY,
      get read() {
        return fbo1;
      },
      set read(val: FBO) {
        fbo1 = val;
      },
      get write() {
        return fbo2;
      },
      set write(val: FBO) {
        fbo2 = val;
      },
      swap() {
        const tmp = fbo1;
        fbo1 = fbo2;
        fbo2 = tmp;
      },
    };
  }

  private blit(target: FBO | null) {
    const gl = this.gl;
    if (!target) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.quadIbo);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  resize(widthCss: number, heightCss: number) {
    if (this.disposed) return;
    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(widthCss * dpr));
    const h = Math.max(1, Math.floor(heightCss * dpr));
    if (gl.canvas.width !== w || gl.canvas.height !== h) {
      gl.canvas.width = w;
      gl.canvas.height = h;
    }
  }

  applySplat(impulse: PointerImpulse) {
    if (this.disposed) return;
    const gl = this.gl;
    const aspect =
      Math.max(1, gl.drawingBufferWidth) / Math.max(1, gl.drawingBufferHeight);
    const radius =
      aspect > 1
        ? FLUID_SIM_CONFIG.splatRadius * aspect
        : FLUID_SIM_CONFIG.splatRadius;

    // 1. Velocity splat
    gl.useProgram(this.splatProg.program);
    gl.uniform1i(this.splatProg.uniforms.uTarget, this.velocity.read.attach(0));
    gl.uniform1f(this.splatProg.uniforms.aspectRatio, aspect);
    gl.uniform2f(this.splatProg.uniforms.point, impulse.x, impulse.y);
    gl.uniform3f(this.splatProg.uniforms.color, impulse.fx, impulse.fy, 0);
    gl.uniform1f(this.splatProg.uniforms.radius, radius);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 2. Scalar dye + thin-film phase splat
    const [r, g, b] = computeThinFilmIridescenceRgb(impulse.phase);
    const boost = 0.46 + impulse.strength * 0.55;
    gl.uniform1i(this.splatProg.uniforms.uTarget, this.dye.read.attach(0));
    gl.uniform3f(
      this.splatProg.uniforms.color,
      (r / 255) * boost,
      (g / 255) * boost,
      (b / 255) * boost
    );
    gl.uniform1f(this.splatProg.uniforms.radius, radius * 0.88);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  step(dt: number, timeSec: number, isDark: boolean) {
    if (this.disposed) return;
    const gl = this.gl;
    const clampedDt = Math.min(0.022, Math.max(0.004, dt));

    gl.disable(gl.BLEND);

    // 1. Curl
    gl.useProgram(this.curlProg.program);
    gl.uniform2f(
      this.curlProg.uniforms.texelSize,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(this.curlProg.uniforms.uVelocity, this.velocity.read.attach(0));
    this.blit(this.curl);

    // 2. Vorticity Confinement
    gl.useProgram(this.vorticityProg.program);
    gl.uniform2f(
      this.vorticityProg.uniforms.texelSize,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(this.vorticityProg.uniforms.uVelocity, this.velocity.read.attach(0));
    gl.uniform1i(this.vorticityProg.uniforms.uCurl, this.curl.attach(1));
    gl.uniform1f(this.vorticityProg.uniforms.curl, FLUID_SIM_CONFIG.curlStrength);
    gl.uniform1f(this.vorticityProg.uniforms.dt, clampedDt);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 3. Divergence
    gl.useProgram(this.divergenceProg.program);
    gl.uniform2f(
      this.divergenceProg.uniforms.texelSize,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(
      this.divergenceProg.uniforms.uVelocity,
      this.velocity.read.attach(0)
    );
    this.blit(this.divergence);

    // 4. Clear Pressure
    gl.useProgram(this.clearProg.program);
    gl.uniform1i(this.clearProg.uniforms.uTexture, this.pressure.read.attach(0));
    gl.uniform1f(this.clearProg.uniforms.value, 0.8);
    this.blit(this.pressure.write);
    this.pressure.swap();

    // 5. Pressure Jacobi Solve (14 iterations)
    gl.useProgram(this.pressureProg.program);
    gl.uniform2f(
      this.pressureProg.uniforms.texelSize,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(
      this.pressureProg.uniforms.uDivergence,
      this.divergence.attach(0)
    );
    for (let i = 0; i < FLUID_SIM_CONFIG.pressureIterations; i++) {
      gl.uniform1i(
        this.pressureProg.uniforms.uPressure,
        this.pressure.read.attach(1)
      );
      this.blit(this.pressure.write);
      this.pressure.swap();
    }

    // 6. Gradient Subtract
    gl.useProgram(this.gradSubProg.program);
    gl.uniform2f(
      this.gradSubProg.uniforms.texelSize,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(
      this.gradSubProg.uniforms.uPressure,
      this.pressure.read.attach(0)
    );
    gl.uniform1i(
      this.gradSubProg.uniforms.uVelocity,
      this.velocity.read.attach(1)
    );
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 7. Advect Velocity
    gl.useProgram(this.advectionProg.program);
    gl.uniform2f(
      this.advectionProg.uniforms.texelSize,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(
      this.advectionProg.uniforms.uVelocity,
      this.velocity.read.attach(0)
    );
    gl.uniform1i(
      this.advectionProg.uniforms.uSource,
      this.velocity.read.attach(0)
    );
    gl.uniform1f(this.advectionProg.uniforms.dt, clampedDt);
    gl.uniform1f(
      this.advectionProg.uniforms.dissipation,
      FLUID_SIM_CONFIG.velocityDissipation
    );
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 8. Advect Dye
    gl.uniform2f(
      this.advectionProg.uniforms.texelSize,
      this.dye.texelSizeX,
      this.dye.texelSizeY
    );
    gl.uniform1i(
      this.advectionProg.uniforms.uVelocity,
      this.velocity.read.attach(0)
    );
    gl.uniform1i(this.advectionProg.uniforms.uSource, this.dye.read.attach(1));
    gl.uniform1f(
      this.advectionProg.uniforms.dissipation,
      FLUID_SIM_CONFIG.densityDissipation
    );
    this.blit(this.dye.write);
    this.dye.swap();

    // 9. Chromatic Oil-Slick Display Pass to Screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.displayProg.program);
    gl.uniform2f(
      this.displayProg.uniforms.texelSize,
      this.dye.texelSizeX,
      this.dye.texelSizeY
    );
    gl.uniform1i(this.displayProg.uniforms.uDye, this.dye.read.attach(0));
    gl.uniform1f(this.displayProg.uniforms.uTime, timeSec);
    gl.uniform1f(this.displayProg.uniforms.uIsDark, isDark ? 1.0 : 0.0);
    this.blit(null);
  }

  clearScreen() {
    if (this.disposed) return;
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const gl = this.gl;
    const deleteFbo = (f: FBO) => {
      gl.deleteFramebuffer(f.fbo);
      gl.deleteTexture(f.texture);
    };
    deleteFbo(this.dye.read);
    deleteFbo(this.dye.write);
    deleteFbo(this.velocity.read);
    deleteFbo(this.velocity.write);
    deleteFbo(this.divergence);
    deleteFbo(this.curl);
    deleteFbo(this.pressure.read);
    deleteFbo(this.pressure.write);
    gl.deleteBuffer(this.quadVbo);
    gl.deleteBuffer(this.quadIbo);
    [
      this.clearProg,
      this.splatProg,
      this.advectionProg,
      this.divergenceProg,
      this.curlProg,
      this.vorticityProg,
      this.pressureProg,
      this.gradSubProg,
      this.displayProg,
    ].forEach((b) => gl.deleteProgram(b.program));
  }
}

// ============================================================
// Canvas 2D Graceful Fallback (Iridescent Curl Ribbon Swirl)
// ============================================================

interface RibbonNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  radius: number;
  phase: number;
  spin: number;
}

class Canvas2DFluidFallback {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private nodes: RibbonNode[] = [];
  private width = 1;
  private height = 1;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.canvas = canvas;
    this.ctx = ctx;
  }

  resize(widthCss: number, heightCss: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = Math.max(1, widthCss);
    this.height = Math.max(1, heightCss);
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  addPoint(xCss: number, yCss: number, dx: number, dy: number, phase: number) {
    const speed = Math.hypot(dx, dy);
    const spin = (dx * 0.04 - dy * 0.04) * (Math.random() > 0.5 ? 1 : -1);
    this.nodes.push({
      x: xCss,
      y: yCss,
      vx: dx * 0.28,
      vy: dy * 0.28,
      age: 0,
      maxAge: 1.15 + Math.min(0.45, speed * 0.008),
      radius: 16 + Math.min(34, speed * 0.65),
      phase,
      spin,
    });
    if (this.nodes.length > 96) {
      this.nodes.splice(0, this.nodes.length - 96);
    }
  }

  step(dt: number, isDark: boolean) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.nodes.length === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = isDark ? 'screen' : 'source-over';

    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i];
      n.age += dt;
      if (n.age >= n.maxAge) {
        this.nodes.splice(i, 1);
        continue;
      }

      // Curl swirl advection
      const angle = n.spin * dt * 2.2;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const nvx = (n.vx * cosA - n.vy * sinA) * 0.94;
      const nvy = (n.vx * sinA + n.vy * cosA) * 0.94;
      n.vx = nvx;
      n.vy = nvy;
      n.x += n.vx * dt * 60 * 0.12;
      n.y += n.vy * dt * 60 * 0.12;
      n.radius += dt * 18;

      const life = 1 - n.age / n.maxAge;
      const alpha = Math.pow(life, 1.45) * (isDark ? 0.62 : 0.45);
      const [r1, g1, b1] = computeThinFilmIridescenceRgb(n.phase + n.age * 0.35);
      const [r2, g2, b2] = computeThinFilmIridescenceRgb(n.phase + 0.22 + n.age * 0.35);

      // Thin-film hollow iridescent ring (transparent core, crisp rainbow rim)
      const grad = ctx.createRadialGradient(
        n.x,
        n.y,
        n.radius * 0.32,
        n.x,
        n.y,
        n.radius
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.58, `rgba(${r1}, ${g1}, ${b1}, ${(alpha * 0.88).toFixed(3)})`);
      grad.addColorStop(0.78, `rgba(${r2}, ${g2}, ${b2}, ${(alpha * 0.65).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  clearScreen() {
    this.nodes = [];
    this.ctx.clearRect(0, 0, this.width, this.height);
  }
}

// ============================================================
// React Component: Fullscreen Non-Blocking Fluid Prism Overlay
// ============================================================

export function FluidPrismCursor({ enabled, isDark }: FluidPrismCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDarkRef = useRef<boolean>(isDark);
  const [rendererKind, setRendererKind] = useState<'webgl' | 'canvas2d'>('webgl');

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect prefers-reduced-motion gracefully
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const webglEngine = WebGLFluidEngine.tryCreate(canvas);
    let fallback2d: Canvas2DFluidFallback | null = null;

    if (webglEngine) {
      setRendererKind('webgl');
      webglEngine.resize(window.innerWidth, window.innerHeight);
    } else {
      try {
        fallback2d = new Canvas2DFluidFallback(canvas);
        setRendererKind('canvas2d');
        fallback2d.resize(window.innerWidth, window.innerHeight);
      } catch {
        return;
      }
    }

    let rafId: number | null = null;
    let lastFrameMs = performance.now();
    let lastActivityMs = 0;
    let colorPhase = 0.08;
    let lastX: number | null = null;
    let lastY: number | null = null;
    const pendingImpulses: PointerImpulse[] = [];

    const tick = (nowMs: number) => {
      if (shouldSleepFluidLoop(nowMs, lastActivityMs, document.hidden)) {
        if (webglEngine) {
          webglEngine.clearScreen();
        } else {
          fallback2d?.clearScreen();
        }
        rafId = null;
        return;
      }

      const dt = Math.min(0.032, Math.max(0.004, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;

      if (webglEngine) {
        while (pendingImpulses.length > 0) {
          const imp = pendingImpulses.shift();
          if (imp) webglEngine.applySplat(imp);
        }
        webglEngine.step(dt, nowMs * 0.001, isDarkRef.current);
      } else if (fallback2d) {
        fallback2d.step(dt, isDarkRef.current);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const wakeLoop = () => {
      if (document.hidden) return;
      if (rafId === null) {
        lastFrameMs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const pushPointerMotion = (clientX: number, clientY: number) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);

      if (lastX === null || lastY === null) {
        lastX = clientX;
        lastY = clientY;
        return;
      }

      const dx = clientX - lastX;
      const dy = clientY - lastY;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.2) return;

      lastActivityMs = performance.now();
      colorPhase = (colorPhase + Math.min(0.055, dist * 0.00055)) % 1;

      if (webglEngine) {
        // Sub-step long fast pointer jumps so trails remain continuous liquid ribbons
        const steps = Math.min(6, Math.max(1, Math.ceil(dist / 26)));
        const stepDx = dx / steps;
        const stepDy = dy / steps;
        const force = computeFluidSplatForce(stepDx, stepDy, w, h);

        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const px = lastX + dx * t;
          const py = lastY + dy * t;
          pendingImpulses.push({
            x: px / w,
            y: 1 - py / h,
            fx: force.fx,
            fy: force.fy,
            phase: (colorPhase + t * 0.04) % 1,
            strength: force.speedNorm,
          });
        }
        if (pendingImpulses.length > 24) {
          pendingImpulses.splice(0, pendingImpulses.length - 24);
        }
      } else if (fallback2d) {
        fallback2d.addPoint(clientX, clientY, dx, dy, colorPhase);
      }

      lastX = clientX;
      lastY = clientY;
      wakeLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pushPointerMotion(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        pushPointerMotion(touch.clientX, touch.clientY);
      }
    };

    const handlePointerLeave = () => {
      lastX = null;
      lastY = null;
    };

    const handleResize = () => {
      if (webglEngine) {
        webglEngine.resize(window.innerWidth, window.innerHeight);
      } else {
        fallback2d?.resize(window.innerWidth, window.innerHeight);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastX = null;
        lastY = null;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerout', handlePointerLeave, { passive: true });
    window.addEventListener('touchend', handlePointerLeave, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerout', handlePointerLeave);
      window.removeEventListener('touchend', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      webglEngine?.dispose();
      fallback2d?.clearScreen();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="fluid-prism-canvas"
      data-renderer={rendererKind}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none z-[9998] bg-transparent"
      style={{
        mixBlendMode: isDark ? 'screen' : 'normal',
      }}
    />
  );
}
