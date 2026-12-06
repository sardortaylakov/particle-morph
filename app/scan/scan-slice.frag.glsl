varying float vSurfaceHeight;
uniform float uScanY;
uniform float uScanStrength;

void main() {
  float offset = vSurfaceHeight - uScanY;
  float distanceToSlice = abs(offset);
  float antialias = clamp(fwidth(offset), 0.002, 0.028);
  if (distanceToSlice > 0.24) discard;

  float core = 1.0 - smoothstep(0.007, 0.007 + antialias, distanceToSlice);
  float halo = exp(-distanceToSlice * 33.0);
  float trail = smoothstep(0.0, 0.025, offset) * exp(-max(offset, 0.0) * 13.0);
  float fade = 1.0 - smoothstep(0.15, 0.24, distanceToSlice);
  float facing = gl_FrontFacing ? 1.0 : 0.39;
  vec3 color = mix(vec3(1.0, 0.54, 0.16), vec3(1.0, 0.97, 0.78), core);
  float alpha = (core * 0.82 + halo * 0.26 + trail * 0.14) * facing * fade * uScanStrength;
  gl_FragColor = vec4(color, alpha);
}
