export const RIPPLES = 10;

export const vertex = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0., 1.); }`;

// Black water at night, lit only by the surf player. Lengths are in device widths with y
// pointing up. The waves are measured from the bottom middle of the footer and the light from
// the middle of the device's top edge, so dragging the device moves the light and not the sea.
export const fragment = `#version 300 es
precision highp float;

uniform vec2 uSize;     // canvas, in css pixels
uniform float uPixel;   // canvas pixels per css pixel
uniform float uTime;
uniform vec3 uDevice;   // left, top and width in css pixels
uniform vec2 uText;     // middle and half height of the sentence, in css pixels
uniform float uGlow;
uniform vec4 uRipples[${RIPPLES}]; // x, y, age, strength
uniform sampler2D uClip;
out vec4 outColor;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

// Sum of sharp-crested waves. Each one drags the next along, which breaks up the pattern.
vec2 waves(vec2 p, float t) {
  vec2 slope = vec2(0.);
  float angle = .6, freq = 2.3, amp = 1., speed = .8, total = 0.;
  for (int i = 0; i < 13; i++) {
    vec2 dir = vec2(cos(angle), sin(angle));
    float phase = dot(dir, p) * freq + t * speed;
    float d = exp(sin(phase) - 1.) * cos(phase);
    slope += dir * d * amp;
    p -= dir * d * amp * .16;
    total += amp;
    angle += 2.399;
    freq *= 1.24;
    amp *= .93;
    speed *= 1.09;
  }
  return slope / total * 2.6;
}

vec2 ripples(vec2 sea) {
  vec2 slope = vec2(0.);
  for (int i = 0; i < ${RIPPLES}; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.) continue;
    vec2 to = (sea - r.xy) * vec2(1., 1.5);
    float dist = length(to) + 1e-4;
    float front = dist - r.z * .42;
    float width = .05 + r.z * .06;
    slope += to / dist * sin(front * 46.) * exp(-front * front / (width * width)) * r.w * exp(-r.z * 1.5);
  }
  return slope;
}

// The screen mirrored in the water: sharp by the device, smeared and fading further away.
vec3 mirrored(vec2 at) {
  float up = max(at.y, 0.);
  float side = smoothstep(.85, .15, abs(at.x));
  vec3 c = texture(uClip, vec2(clamp(at.x + .5, .01, .99), 1. - clamp(up / .95, .01, .99))).rgb;
  return c * sqrt(c) * side * exp(-up * 1.7) * smoothstep(-.25, .05, at.y);
}

// Light caught by a wave face: a crisp edge that fades into the face
float glint(float facing, float shift, float soft, float fade) {
  float over = facing - shift;
  return smoothstep(-soft, soft, over) * (.17 + .83 * exp(-max(over, 0.) * fade));
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, uSize.y * uPixel - gl_FragCoord.y) / uPixel;
  vec2 sea = vec2(css.x - uSize.x * .5, uSize.y - css.y) / uDevice.z;
  vec2 q = vec2(css.x - uDevice.x - uDevice.z * .5, uDevice.y - css.y) / uDevice.z;

  // Looking across the water, so it tightens towards the top
  float far = 1. + sea.y * .75;
  vec2 p = vec2(sea.x * far, sea.y * far * 2.1) * 1.9;
  vec2 slope = waves(p, uTime) + ripples(sea);

  // Keep the water flat and dark behind the words
  vec2 near = vec2(sea.x / .78, (css.y - uText.x) / (uText.y * 1.1));
  float words = exp(-pow(dot(near, near), 1.6) * .7);
  slope *= 1. - words * .5;

  // Red, green and blue bend by different amounts, so bright edges split into color
  vec2 bend = slope * vec2(.75, 1.1);
  vec3 image = vec3(
    mirrored(q + bend * .90).r,
    mirrored(q + bend).g,
    mirrored(q + bend * 1.12).b);

  float facing = slope.y + slope.x * .35 * clamp(q.x * 2., -1., 1.);
  float soft = max(.012, fwidth(facing));
  vec3 sparks = vec3(glint(facing, .20, soft, 14.), glint(facing, .222, soft, 9.), glint(facing, .25, soft, 5.));
  vec2 away = (q - vec2(0., -.1)) * vec2(.8, 1.);
  float reach = exp(-dot(away, away) * 1.35);
  vec3 tint = texture(uClip, vec2(clamp(.5 + q.x * .3 + slope.x, .05, .95), .45)).rgb;
  vec3 light = mix(vec3(1.), tint * 1.6, .6);

  vec3 color = vec3(0.);
  color += image * 1.25 * uGlow;
  color += sparks * light * (reach * 1.9 + .07) * uGlow;
  color *= 1. - words * .72;
  color = vec3(.031, .035, .039) + 1. - exp(-color * 1.3);
  color += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 255.;
  outColor = vec4(color, 1.);
}`;
