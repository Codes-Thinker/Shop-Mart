export const haloVertex = `
varying vec3 vNormal;
void main() {
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const haloFragment = `
uniform vec3 uColor;
varying vec3 vNormal;
void main() {
  float i = pow(max(0.0, 0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.0) * 2.4;
  gl_FragColor = vec4(uColor * i, i);
}
`;

export const dotVertex = `
varying float vFade;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec4 world = m * vec4(position, 1.0);
  vec3 normalW = normalize((m * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
  vec3 toCam = normalize(cameraPosition - world.xyz);
  vFade = smoothstep(0.0, 0.4, dot(normalW, toCam));
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const dotFragment = `
uniform vec3 uColor;
uniform float uOpacity;
varying float vFade;
void main() {
  gl_FragColor = vec4(uColor, vFade * uOpacity);
}
`;