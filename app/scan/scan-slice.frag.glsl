varying float vSurfaceHeight;
uniform float uScanY;
uniform float uScanStrength;
uniform float uDetection;
uniform vec3 uAlert;

void main() {
  float offset = vSurfaceHeight - uScanY;
  float distanceToSlice = abs(offset);
  float antialias = clamp(fwidth(offset), 0.002, 0.028);
  if (distanceToSlice > 0.24) discard;

  float coreWidth = mix(0.007, 0.022, uDetection);
  float core = 1.0 - smoothstep(coreWidth, coreWidth + antialias, distanceToSlice);
  float halo = exp(-distanceToSlice * mix(33.0, 16.0, uDetection));
  float trail = smoothstep(0.0, 0.025, offset) * exp(-max(offset, 0.0) * 13.0);
  float fade = 1.0 - smoothstep(0.15, 0.24, distanceToSlice);
  float facing = gl_FrontFacing ? 1.0 : 0.39;
  vec3 gold = mix(vec3(1.0, 0.54, 0.16), vec3(1.0, 0.97, 0.78), core);
  vec3 red = mix(uAlert, mix(uAlert, vec3(1.0), 0.2), core);
  vec3 color = mix(gold, red, uDetection);
  float alpha = core * 0.82 + halo * mix(0.26, 0.57, uDetection) + trail * 0.14;
  alpha *= facing * fade * uScanStrength;
  gl_FragColor = vec4(color, alpha);
}
