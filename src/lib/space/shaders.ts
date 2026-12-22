/** Z tylu punktów składa się widoczny odcinek smugi (musi się zgadzać z tablicami P i Q). */
export const TRAIL_POINTS = 40;

/*
 * PYŁ: te same cząsteczki tworzą imię i smugę.
 *
 * Atrybuty każdej cząsteczki:
 *   a - jej miejsce w literach imienia (x, y, z)
 *   s - cztery losowe liczby 0..1, dzięki którym każda zachowuje się trochę inaczej
 *
 * Najważniejsze zmienne:
 *   k - 0: cząsteczka siedzi w literze, 1: leci w smudze (rośnie razem z `morph`)
 *   U - miejsce w smudze: 0 to ogon, 1 to głowa
 *   A, B - pozycja w literze i pozycja w smudze; wynik to mix(A, B, k)
 */
export const dustVertex = /* glsl */ `
attribute vec3 a;
attribute vec4 s;

uniform vec2 P[${TRAIL_POINTS}];   // punkty smugi od ogona do głowy
uniform float Q[${TRAIL_POINTS}];  // jak mocno smuga jest tam ściśnięta (0..1)
uniform vec2 mouse;
uniform float morph, time, aspect, pixel, boom, intro, glow;
uniform float nameSize, nameShift, trailWidth, density;

varying vec4 color;

void main() {
  float k = smoothstep(0., 1., clamp(morph * 1.6 - s.x * .6, 0., 1.));
  float half_way = sin(k * 3.14159);

  // Miejsce w smudze: cząsteczki powoli płyną od ogona do głowy
  float u = fract(s.x + time * .025);
  float U = 1. - pow(1. - u, 1.5);
  float f = U * ${TRAIL_POINTS - 1}.;
  int i = int(min(f, ${TRAIL_POINTS - 2}.));
  vec2 from = P[i], to = P[i + 1];
  vec2 along = to - from + vec2(1e-5, 0.);
  along /= length(along);
  float calm = mix(Q[i], Q[i + 1], f - float(i));

  // Odchylenie w bok: ogon szeroki, głowa wąska, przy tytułach smuga się zwęża
  float side = (s.y + s.z + fract(s.w * 7.3) - 1.5) * 1.5;
  float tail = 1. - U;
  float width = trailWidth * (1. - .86 * calm)
    * (.2 + 1.3 * tail * tail + .4 * tail)
    * (1. + .25 * sin(time * .7 + U * 9. + s.y * 6.));
  vec3 B = vec3(mix(from, to, f - float(i)) + vec2(-along.y, along.x) * side * width, 0.);

  vec3 A = vec3(a.x, a.y + nameShift, a.z);
  vec3 drift = normalize(s.yzw - .5);
  vec3 p = mix(A, B, k);
  p += drift * half_way * .07;
  p += .006 * mix(nameSize * nameSize * nameSize, .5, k) * sin(time * (.6 + s.y) + s.yzw * 40.);
  p += drift * intro * (1. + 2. * s.x);

  // Kursor odpycha, kliknięcie rozrzuca
  vec2 away = p.xy - mouse;
  float dist = length(away) + .001;
  p.xy += away / dist * (.09 * exp(-dist * dist * 22.) + boom * (.25 + s.x) * exp(-dist * 1.3));
  p.z += boom * (s.z - .5);

  float w = 2.8 / (2.8 - p.z);
  gl_Position = vec4(p.x * w / aspect, p.y * w, 0., 1.);
  gl_PointSize = mix(nameSize, .8, k) * pixel * w
    * (1.7 + 2.8 * s.y * s.y * s.y + glow * mix(26., 30., k));

  // Od fioletu do lawendy, a co dwudziesta cząsteczka jest cyjanowa
  vec3 tint = mix(vec3(.5, .26, 1.), vec3(.86, .78, 1.), s.z * s.z);
  if (s.w > .955) tint = vec3(.2, .87, .97);

  float trail = smoothstep(0., .45, U) * density * (1. + .5 * calm)
    * (glow > 0. ? .28 * pow(U, 8.) : (.2 + .16 * U) * step(s.w, .7));
  float light = mix(1.15, trail, k) * (1. - .5 * half_way)
    * (glow > 0. ? .05 : .6 + .6 * s.y)
    * clamp(.75 + p.z * .9, .15, 1.3)
    * (.8 + .2 * sin(time * 2. * s.z + s.w * 60.));
  color = vec4(tint, light);
}`;

export const dustFragment = /* glsl */ `
precision mediump float;
varying vec4 color;

void main() {
  float d = length(gl_PointCoord - .5);
  float soft = 1. - smoothstep(.1, .5, d);
  gl_FragColor = vec4(color.rgb * color.a * soft, 1.);
}`;

/*
 * GWIAZDY W TLE: a = (x, y, głębia, koniec).
 * Każda jest w buforze dwa razy, z końcem 0 i 1. Rysowane jako punkty stoją,
 * a rysowane jako linie rozciągają się w smugi o długości `velocity`.
 */
export const starVertex = /* glsl */ `
attribute vec4 a;
uniform vec2 offset, velocity;
uniform float pixel;
varying float light;

void main() {
  vec2 p = mod(a.xy - offset * a.z, 2.2) - 1.1;
  p += velocity * a.z * a.w;
  gl_Position = vec4(p, 0., 1.);
  gl_PointSize = pixel * (.8 + a.z * 1.7);
  light = (.25 + .6 * a.z) * (1. - a.w * .85);
}`;

export const starFragment = /* glsl */ `
precision mediump float;
varying float light;

void main() {
  gl_FragColor = vec4(vec3(.72, .66, .95) * light, 1.);
}`;
