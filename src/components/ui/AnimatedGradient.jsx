import { useEffect, useMemo, useRef } from 'react'

/**
 * A full-bleed animated gradient drawn by a WebGL2 shader (swirled noise between three colours).
 * Sits behind its parent's content: position absolute, inset 0, z-index -1.
 *
 * Adapted from a TypeScript component for this JavaScript app, with a few changes:
 * - `resolution` draws at a fraction of the screen's pixels (the pattern is soft, so 0.5 looks the same at a quarter of the cost).
 * - `paused` draws one still frame (use it for reduced motion).
 * - Colours and settings update live without rebuilding the WebGL program.
 * - It stops drawing while off screen, and frees its WebGL objects when unmounted.
 */

const SHAPES = { Checks: 0, Stripes: 1, Edge: 2 }

export const gradientPresets = {
  Prism: { color1: '#050505', color2: '#66B3FF', color3: '#FFFFFF', rotation: -50, proportion: 1, scale: 0.01, speed: 30, distortion: 0, swirl: 50, swirlIterations: 16, softness: 47, offset: -299, shape: 'Checks', shapeSize: 45 },
  Lava: { color1: '#FF9F21', color2: '#FF0303', color3: '#000000', rotation: 114, proportion: 100, scale: 0.52, speed: 30, distortion: 7, swirl: 18, swirlIterations: 20, softness: 100, offset: 717, shape: 'Edge', shapeSize: 12 },
  Plasma: { color1: '#B566FF', color2: '#000000', color3: '#000000', rotation: 0, proportion: 63, scale: 0.75, speed: 30, distortion: 5, swirl: 61, swirlIterations: 5, softness: 100, offset: -168, shape: 'Checks', shapeSize: 28 },
  Pulse: { color1: '#66FF85', color2: '#000000', color3: '#000000', rotation: -167, proportion: 92, scale: 0, speed: 20, distortion: 54, swirl: 75, swirlIterations: 3, softness: 28, offset: -813, shape: 'Checks', shapeSize: 79 },
  Vortex: { color1: '#000000', color2: '#FFFFFF', color3: '#000000', rotation: 50, proportion: 41, scale: 0.4, speed: 20, distortion: 0, swirl: 100, swirlIterations: 3, softness: 5, offset: -744, shape: 'Stripes', shapeSize: 80 },
  Mist: { color1: '#050505', color2: '#FF66B8', color3: '#050505', rotation: 0, proportion: 33, scale: 0.48, speed: 39, distortion: 4, swirl: 65, swirlIterations: 5, softness: 100, offset: -235, shape: 'Edge', shapeSize: 48 },
}

const CUSTOM_DEFAULTS = {
  rotation: 0,
  proportion: 35,
  scale: 1,
  speed: 25,
  distortion: 12,
  swirl: 80,
  swirlIterations: 10,
  softness: 100,
  offset: 0,
  shape: 'Checks',
  shapeSize: 10,
}

function resolveParams(config) {
  if (config.preset === 'custom') {
    const { preset, ...rest } = config
    return { ...CUSTOM_DEFAULTS, ...rest }
  }
  const preset = gradientPresets[config.preset] || gradientPresets.Prism
  return { ...preset, speed: config.speed ?? preset.speed }
}

export default function AnimatedGradient({
  config = { preset: 'Prism' },
  noise,
  radius = '0px',
  resolution = 0.5,
  paused = false,
  style,
  className,
}) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)

  // Settings live in a ref so a new config object (every render, or a theme change) never rebuilds WebGL.
  const params = useMemo(() => resolveParams(config), [JSON.stringify(config)]) // eslint-disable-line react-hooks/exhaustive-deps
  const paramsRef = useRef(params)
  paramsRef.current = params
  const drawOnceRef = useRef(null)

  useEffect(() => {
    drawOnceRef.current?.() // repaint a paused gradient when its colours change
  }, [params])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return undefined

    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false })
    if (!gl) return undefined

    const compile = (type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
    }
    const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SHADER)
    const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vertexShader || !fragmentShader) return undefined

    const program = gl.createProgram()
    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined
    gl.useProgram(program)

    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
    const positionLocation = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(positionLocation)
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)

    const u = {}
    for (const name of [
      'u_time', 'u_resolution', 'u_pixelRatio', 'u_scale', 'u_rotation', 'u_color1', 'u_color2', 'u_color3',
      'u_proportion', 'u_softness', 'u_shape', 'u_shapeScale', 'u_distortion', 'u_swirl', 'u_swirlIterations',
    ]) {
      u[name] = gl.getUniformLocation(program, name)
    }

    // Canvas pixels per CSS pixel. The shader divides by it, so the pattern keeps its size at any resolution.
    let pixelRatio = 1
    const resize = () => {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2) * resolution
      canvas.width = Math.max(1, Math.round(container.clientWidth * pixelRatio))
      canvas.height = Math.max(1, Math.round(container.clientHeight * pixelRatio))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()

    const start = performance.now()
    const draw = (time) => {
      const p = paramsRef.current
      const elapsed = (time - start) / 1000
      gl.uniform1f(u.u_time, elapsed * (p.speed / 100) * 5 + p.offset * 0.01)
      gl.uniform2f(u.u_resolution, canvas.width, canvas.height)
      gl.uniform1f(u.u_pixelRatio, pixelRatio)
      gl.uniform1f(u.u_scale, p.scale)
      gl.uniform1f(u.u_rotation, (p.rotation * Math.PI) / 180)
      gl.uniform4f(u.u_color1, ...hexToRgba(p.color1))
      gl.uniform4f(u.u_color2, ...hexToRgba(p.color2))
      gl.uniform4f(u.u_color3, ...hexToRgba(p.color3))
      gl.uniform1f(u.u_proportion, p.proportion / 100)
      gl.uniform1f(u.u_softness, p.softness / 100)
      gl.uniform1f(u.u_shape, SHAPES[p.shape] ?? 0)
      gl.uniform1f(u.u_shapeScale, p.shapeSize / 100)
      gl.uniform1f(u.u_distortion, p.distortion / 50)
      gl.uniform1f(u.u_swirl, p.swirl / 100)
      gl.uniform1f(u.u_swirlIterations, p.swirl === 0 ? 0 : p.swirlIterations)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    let frame
    let visible = true
    const loop = (time) => {
      draw(time)
      frame = requestAnimationFrame(loop)
    }
    const play = () => {
      if (!paused && visible && frame === undefined) frame = requestAnimationFrame(loop)
    }
    const stop = () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
    }

    drawOnceRef.current = () => draw(performance.now())
    drawOnceRef.current()
    play()

    const resizeObserver = new ResizeObserver(() => {
      resize()
      draw(performance.now())
    })
    resizeObserver.observe(container)

    // Nothing to draw while it is scrolled away or hidden.
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) play()
      else stop()
    })
    intersection.observe(container)

    return () => {
      stop()
      drawOnceRef.current = null
      resizeObserver.disconnect()
      intersection.disconnect()
      gl.deleteProgram(program)
      gl.deleteShader(vertexShader)
      gl.deleteShader(fragmentShader)
      gl.deleteBuffer(positionBuffer)
      // No loseContext() here: React's development double-mount reuses this canvas, and a lost
      // context can't be revived. The browser frees the context when the canvas leaves the page.
    }
  }, [paused, resolution])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
      style={{ position: 'absolute', inset: 0, zIndex: -1, borderRadius: radius, overflow: 'hidden', ...style }}
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      {noise && noise.opacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwBAMAAAClLOS0AAAAElBMVEUAAAAAAAAAAAAAAAAAAAAAAADgKxmiAAAABnRSTlMCCgkGBAVJOAVJAAAASklEQVQ4y2NgGAWjYBSMglEwCgY/YGRgZBQUYmJiZGQEkYwMjIyMgoKCjIyMIJKBgRFIMjIyAklGRkYGRkFBYEcwMDIyMjAOUQAA1I4HwVwZAkYAAAAASUVORK5CYII=")`,
            backgroundSize: (noise.scale ?? 1) * 200,
            backgroundRepeat: 'repeat',
            opacity: noise.opacity / 2,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  )
}

function hexToRgba(color) {
  let r = 0
  let g = 0
  let b = 0
  let a = 1
  if (color.startsWith('rgba(') || color.startsWith('rgb(')) {
    const parts = color.slice(color.indexOf('(') + 1, -1).split(',')
    r = parseInt(parts[0], 10) / 255
    g = parseInt(parts[1], 10) / 255
    b = parseInt(parts[2], 10) / 255
    if (parts[3] !== undefined) a = parseFloat(parts[3])
  } else if (color.startsWith('hsl')) {
    const isHsla = color.startsWith('hsla(')
    const parts = color.slice(isHsla ? 5 : 4, -1).split(',')
    ;[r, g, b] = hslToRgb(parseFloat(parts[0]) / 360, parseFloat(parts[1]) / 100, parseFloat(parts[2]) / 100)
    if (isHsla) a = parseFloat(parts[3])
  } else if (color.startsWith('#')) {
    const c = color.slice(1)
    if (c.length === 3) {
      r = parseInt(c[0] + c[0], 16) / 255
      g = parseInt(c[1] + c[1], 16) / 255
      b = parseInt(c[2] + c[2], 16) / 255
    } else if (c.length >= 6) {
      r = parseInt(c.slice(0, 2), 16) / 255
      g = parseInt(c.slice(2, 4), 16) / 255
      b = parseInt(c.slice(4, 6), 16) / 255
      if (c.length === 8) a = parseInt(c.slice(6, 8), 16) / 255
    }
  }
  return [r, g, b, a]
}

function hslToRgb(h, s, l) {
  if (s === 0) return [l, l, l]
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)]
}

const VERTEX_SHADER = `#version 300 es
in vec4 a_position;
void main() {
  gl_Position = a_position;
}`

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform float u_time;
uniform float u_pixelRatio;
uniform vec2 u_resolution;

uniform float u_scale;
uniform float u_rotation;
uniform vec4 u_color1;
uniform vec4 u_color2;
uniform vec4 u_color3;
uniform float u_proportion;
uniform float u_softness;
uniform float u_shape;
uniform float u_shapeScale;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_swirlIterations;

out vec4 fragColor;

#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

vec4 blend_colors(vec4 c1, vec4 c2, vec4 c3, float mixer, float edgesWidth, float edge_blur) {
  vec3 color1 = c1.rgb * c1.a;
  vec3 color2 = c2.rgb * c2.a;
  vec3 color3 = c3.rgb * c3.a;
  float r1 = smoothstep(.0 + .35 * edgesWidth, .7 - .35 * edgesWidth + .5 * edge_blur, mixer);
  float r2 = smoothstep(.3 + .35 * edgesWidth, 1. - .35 * edgesWidth + edge_blur, mixer);
  vec3 blended_color_2 = mix(color1, color2, r1);
  float blended_opacity_2 = mix(c1.a, c2.a, r1);
  vec3 c = mix(blended_color_2, color3, r2);
  float o = mix(blended_opacity_2, c3.a, r2);
  return vec4(c, o);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float t = .5 * u_time;
  float noise_scale = .0005 + .006 * u_scale;

  uv -= .5;
  uv *= (noise_scale * u_resolution);
  uv = rotate(uv, u_rotation * .5 * PI);
  uv /= u_pixelRatio;
  uv += .5;

  float n1 = noise(uv * 1. + t);
  float n2 = noise(uv * 2. - t);
  float angle = n1 * TWO_PI;
  uv.x += 4. * u_distortion * n2 * cos(angle);
  uv.y += 4. * u_distortion * n2 * sin(angle);

  float iterations_number = ceil(clamp(u_swirlIterations, 1., 30.));
  for (float i = 1.; i <= iterations_number; i++) {
    uv.x += clamp(u_swirl, 0., 2.) / i * cos(t + i * 1.5 * uv.y);
    uv.y += clamp(u_swirl, 0., 2.) / i * cos(t + i * 1. * uv.x);
  }

  float proportion = clamp(u_proportion, 0., 1.);
  float shape = 0.;
  float mixer = 0.;
  if (u_shape < .5) {
    vec2 checks_shape_uv = uv * (.5 + 3.5 * u_shapeScale);
    shape = .5 + .5 * sin(checks_shape_uv.x) * cos(checks_shape_uv.y);
    mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
  } else if (u_shape < 1.5) {
    vec2 stripes_shape_uv = uv * (.25 + 3. * u_shapeScale);
    float f = fract(stripes_shape_uv.y);
    shape = smoothstep(.0, .55, f) * smoothstep(1., .45, f);
    mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
  } else {
    float sh = 1. - uv.y;
    sh -= .5;
    sh /= (noise_scale * u_resolution.y);
    sh += .5;
    float shape_scaling = .2 * (1. - u_shapeScale);
    shape = smoothstep(.45 - shape_scaling, .55 + shape_scaling, sh + .3 * (proportion - .5));
    mixer = shape;
  }

  vec4 color_mix = blend_colors(u_color1, u_color2, u_color3, mixer, 1. - clamp(u_softness, 0., 1.), .01 + .01 * u_scale);
  fragColor = vec4(color_mix.rgb, color_mix.a);
}
`
