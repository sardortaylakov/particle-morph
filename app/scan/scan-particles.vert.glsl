attribute vec3 position1;
attribute vec3 position2;
attribute vec3 animationSeed;
attribute float particleScale;

uniform vec3 uGold;
uniform vec3 uAlert;
uniform float uTime;
uniform float uPair;
uniform float uMorph;
uniform float uScanY;
uniform float uScanStrength;
uniform float uDetection;
uniform float uPixelRatio;
uniform float uPointSize;

varying float vDistance;
varying vec3 vColor;
varying float vGlowSeed;

void main() {
  const float pi = 3.14159265;
  float progress = smoothstep(0.0, 1.0, uMorph);
  vec3 from = mix(position, position1, uPair);
  vec3 to = mix(position1, position2, uPair);
  vec3 point = mix(from, to, progress);
  float seed = fract(sin(dot(animationSeed, vec3(12.9898, 78.233, 45.164))) * 43758.5453);

  if (progress > 0.0 && progress < 1.0) {
    float expansion = sin(pi * progress);
    float angle = 2.0 * pi * progress + expansion * (point.y * 0.43 + (seed - 0.5) * 1.3);
    vec2 offset = 0.02 * vec2(cos(seed * 2.0 * pi), sin(seed * 2.0 * pi));
    vec2 radial = normalize(point.xz + offset);
    vec2 expanded = point.xz + radial * expansion * (0.22 + seed * 0.66);
    point.xz = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * expanded;
    point.y += sin(seed * 2.0 * pi + point.y) * expansion * 0.38;
  }

  point += 0.017 * sin(animationSeed + uTime * vec3(1.15, 0.87, 1.3));
  float scanOffset = point.y - uScanY;
  float highlightWidth = mix(0.12, 0.17, uDetection);
  float highlight = (1.0 - smoothstep(0.015, highlightWidth, abs(scanOffset))) * uScanStrength;
  float trail = step(0.0, scanOffset) * exp(-scanOffset * 7.0) * uScanStrength;
  vec3 color = mix(uGold, uAlert, highlight * 0.97 * uDetection);
  vColor = color * (1.0 + highlight * mix(1.65, 2.1, uDetection) + trail * 0.26);
  vGlowSeed = dot(animationSeed, vec3(12.9898, 78.233, 1.0));

  vec4 viewPosition = modelViewMatrix * vec4(point, 1.0);
  vDistance = -viewPosition.z;
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = (0.5 + uPointSize * particleScale) * uPixelRatio * (1.0 + highlight * 0.52);
}
