/**
 * Sets the blue painting in motion. The colours drift and part around the
 * pointer while the paper grain stays put, like light moving behind a print.
 *
 * The first frame equals the CSS background exactly, so the canvas can fade in
 * over it unnoticed. No WebGL2, no real GPU, too slow or reduced motion: the
 * still painting simply stays.
 */
import paintUrl from '../assets/canvas.webp?url';

/* Colours come from a tiny copy; dividing the full painting by it leaves grain */
const SMALL = { width: 40, height: 18 };
const MAX_DPR = 1.25;
const RAMP_SECONDS = 3;
/* Average frame time over the first frames that still counts as smooth */
const TRIAL_FRAMES = 40;
const MAX_FRAME_SECONDS = 0.03;

const VERTEX = `#version 300 es
in vec2 corner;
out vec2 at;
void main() {
  at = vec2(corner.x, 1. - corner.y);
  gl_Position = vec4(corner * 2. - 1., 0., 1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D paint, soft;
uniform vec4 crop;      // scale.xy, offset.xy of the background-size: cover window
uniform float aspect, time, ramp, presence;
uniform vec2 pointer, drag;

vec4 weights(float t) {
  float s = 1. - t;
  return vec4(s * s * s, 4. - 6. * t * t + 3. * t * t * t, 4. - 6. * s * s + 3. * s * s * s, t * t * t) / 6.;
}
vec3 colorAt(vec2 uv) {
  ivec2 size = textureSize(soft, 0);
  vec2 st = uv * vec2(size) - .5;
  ivec2 base = ivec2(floor(st));
  vec4 wx = weights(fract(st.x)), wy = weights(fract(st.y));
  vec3 sum = vec3(0.);
  for (int y = 0; y < 4; y++)
    for (int x = 0; x < 4; x++)
      sum += wx[x] * wy[y] * texelFetch(soft, clamp(base + ivec2(x, y) - 1, ivec2(0), size - 1), 0).rgb;
  return sum;
}
/* Passes negatives through and levels off below top; zero stays zero */
float limit(float value, float top) {
  return (log(1. + exp(top * 50.)) - log(1. + exp((top - value) * 50.))) / 50.;
}
void main() {
  vec2 uv = at * crop.xy + crop.zw;
  vec2 wave = vec2(
    sin(uv.y * 4.6 + time * .62) + sin(uv.x * 5.3 - time * .43 + 1.7) - 1.1,
    sin(uv.x * 6.2 + time * .47) + sin(uv.y * 2.6 + time * .31 + .6)
  ) * vec2(.058, .17);
  vec2 away = (at - pointer) * vec2(aspect, 1.);
  float near = exp(-dot(away, away) * 4.5);
  vec2 push = (at - pointer) * near * 1.15 * presence + drag * near;
  vec2 shift = (wave - push * crop.xy) * ramp;
  /* Light sits right of and above the small print. Limiting its pull in those
     two directions keeps the white copy readable wherever the pointer goes. */
  shift = vec2(limit(shift.x, .02), -limit(-shift.y, .07));
  vec2 moved = uv + shift;
  vec3 grain = (texture(paint, uv).rgb + .02) / (colorAt(uv) + .02);
  color = vec4(colorAt(clamp(moved, 0., 1.)) * clamp(grain, .55, 1.7), 1.);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'shader failed');
  }
  return shader;
}

function texture(gl: WebGL2RenderingContext, unit: number, source: TexImageSource, filter: number) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, filter],
    [gl.TEXTURE_MAG_FILTER, filter],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) {
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  }
}

/* Browsers can hand out WebGL that runs on the CPU, which stalls the page */
function hasGpu(gl: WebGL2RenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}

function setUp(gl: WebGL2RenderingContext, paint: HTMLImageElement, small: HTMLCanvasElement) {
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  texture(gl, 0, paint, gl.LINEAR);
  texture(gl, 1, small, gl.NEAREST);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(uniform('paint'), 0);
  gl.uniform1i(uniform('soft'), 1);
  return uniform;
}

function flow(host: HTMLElement, paint: HTMLImageElement, small: HTMLCanvasElement) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: false, failIfMajorPerformanceCaveat: true });
  if (!gl || !hasGpu(gl)) return;
  const uniform = setUp(gl, paint, small);
  const at = Object.fromEntries(
    ['crop', 'aspect', 'time', 'ramp', 'presence', 'pointer', 'drag'].map((name) => [name, uniform(name)])
  );
  canvas.className = 'flow';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  /* A lost context would leave a black panel; the painting is still behind it */
  canvas.addEventListener('webglcontextlost', () => canvas.remove());

  const target = { x: 0.6, y: 0.5, presence: 0 };
  const eased = { x: 0.6, y: 0.5, presence: 0 };
  host.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    target.x = (event.clientX - box.left) / box.width;
    target.y = (event.clientY - box.top) / box.height;
    target.presence = 1;
  });
  host.addEventListener('pointerleave', () => (target.presence = 0));

  function resize() {
    const scale = Math.min(devicePixelRatio, MAX_DPR);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    const aspect = canvas.width / canvas.height;
    const paintAspect = paint.naturalWidth / paint.naturalHeight;
    const width = Math.min(1, aspect / paintAspect);
    const height = Math.min(1, paintAspect / aspect);
    const style = getComputedStyle(host);
    const x = parseFloat(style.backgroundPositionX) / 100;
    const y = parseFloat(style.backgroundPositionY) / 100;
    gl!.uniform4f(at.crop, width, height, (1 - width) * x, (1 - height) * y);
    gl!.uniform1f(at.aspect, aspect);
  }
  new ResizeObserver(resize).observe(canvas);

  let frame = 0;
  let clock = 0;
  let last = 0;
  let frames = 0;
  let elapsed = 0;
  function draw(now: number) {
    const gap = last ? (now - last) / 1000 : 0;
    const step = Math.min(0.05, gap);
    if (gap && frames < TRIAL_FRAMES) {
      frames += 1;
      elapsed += gap;
      if (frames === TRIAL_FRAMES && elapsed / frames > MAX_FRAME_SECONDS) {
        visibility.disconnect();
        canvas.remove();
        return;
      }
    }
    last = now;
    clock += step;
    const follow = 1 - Math.exp(-step * 5);
    const from = { x: eased.x, y: eased.y };
    eased.x += (target.x - eased.x) * follow;
    eased.y += (target.y - eased.y) * follow;
    eased.presence += (target.presence - eased.presence) * follow;
    const progress = Math.min(1, clock / RAMP_SECONDS);
    gl!.uniform1f(at.time, clock);
    gl!.uniform1f(at.ramp, progress * progress * (3 - 2 * progress));
    gl!.uniform1f(at.presence, eased.presence);
    gl!.uniform2f(at.pointer, eased.x, eased.y);
    gl!.uniform2f(at.drag, (eased.x - from.x) * 9, (eased.y - from.y) * 9);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
    frame = requestAnimationFrame(draw);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  });
  visibility.observe(canvas);
}

async function start() {
  const hosts = document.querySelectorAll<HTMLElement>('.canvas');
  if (!hosts.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const paint = new Image();
  paint.src = paintUrl;
  await paint.decode();
  const small = Object.assign(document.createElement('canvas'), SMALL);
  const context = small.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(paint, 0, 0, SMALL.width, SMALL.height);
  /* One at a time, shortly before each banner scrolls in */
  const upcoming = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        upcoming.unobserve(target);
        flow(target as HTMLElement, paint, small);
      }
    },
    { rootMargin: '300px' }
  );
  hosts.forEach((host) => upcoming.observe(host));
}

/* Decoration waits its turn: text and images first */
addEventListener('load', () => {
  setTimeout(() => start().catch((error) => console.warn('[flow] still painting:', error)), 200);
});
