import * as THREE from "three";

/** A radial relief surface: the original light-coloured artwork is physically raised. */
export function createBadgeRelief(pixels: Uint8ClampedArray, size: number) {
  const rings = 112;
  const segments = 192;
  const radius = 1.75;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let ring = 0; ring <= rings; ring++) {
    const r = ring / rings;
    for (let segment = 0; segment <= segments; segment++) {
      const theta = (segment / segments) * Math.PI * 2;
      const x = Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      const u = (x + 1) / 2;
      const v = (y + 1) / 2;
      const px = Math.min(size - 1, Math.round(u * (size - 1)));
      const py = Math.min(size - 1, Math.round((1 - v) * (size - 1)));
      const offset = (py * size + px) * 4;
      const lightness = Math.min(pixels[offset], pixels[offset + 1], pixels[offset + 2]) / 255;
      const relief = THREE.MathUtils.smoothstep(lightness, 0.35, 0.9) * 0.045;
      positions.push(x * radius, y * radius, 0.115 + relief);
      uvs.push(u, v);
      if (ring < rings && segment < segments) {
        const a = ring * (segments + 1) + segment;
        const b = a + segments + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}