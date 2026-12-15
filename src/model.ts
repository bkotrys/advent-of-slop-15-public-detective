import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PI } from './materials';
type Node = T.Object3D;
export function group(parent: Node, x = 0, y = 0, z = 0, angle = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = angle;
  parent.add(g);
  return g;
}
export function mesh(parent: Node, mat: T.Material, geo: T.BufferGeometry, x: number, y: number, z: number) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
export function box(
  parent: Node,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  round = 0,
) {
  const geo = round ? new RoundedBoxGeometry(w, h, d, 1, round) : new T.BoxGeometry(w, h, d);
  if (mat.userData.tile) {
    const uv = geo.getAttribute('uv'),
      pos = geo.getAttribute('position'),
      normal = geo.getAttribute('normal');
    const scale = mat.userData.tile;
    for (let i = 0; i < uv.count; i++) {
      const u = Math.abs(normal.getX(i)) > 0.65 ? pos.getZ(i) : pos.getX(i);
      const v = Math.abs(normal.getY(i)) > 0.65 ? pos.getZ(i) : pos.getY(i);
      uv.setXY(i, (u + x * 0.52 + z * 0.37) / scale, (v + y * 0.56) / scale);
    }
  }
  return mesh(parent, mat, geo, x, y, z);
}
export function tube(
  parent: Node,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  rad: number,
  h: number,
  bottom = rad,
  sides = 24,
) {
  return mesh(parent, mat, new T.CylinderGeometry(rad, bottom, h, sides), x, y, z);
}
export function ring(
  parent: Node,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  rad: number,
  thick: number,
) {
  return mesh(parent, mat, new T.TorusGeometry(rad, thick, 7, 40), x, y, z);
}
export function ball(
  parent: Node,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  a: number,
  b = a,
  c = a,
) {
  const m = mesh(parent, mat, new T.SphereGeometry(1, 16, 10), x, y, z);
  m.scale.set(a, b, c);
  return m;
}
export function page(
  parent: Node,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle = 0,
) {
  const m = mesh(parent, mat, new T.PlaneGeometry(w, h), x, y, z);
  m.rotation.set(-PI / 2, angle, 0, 'YXZ');
  return m;
}
export function lathe(parent: Node, mat: T.Material, x: number, y: number, z: number, points: number[][]) {
  return mesh(
    parent,
    mat,
    new T.LatheGeometry(
      points.map(([a, b]) => new T.Vector2(a, b)),
      32,
    ),
    x,
    y,
    z,
  );
}
export function cable(parent: Node, mat: T.Material, points: [number, number, number][], radius = 0.012) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
  return mesh(parent, mat, new T.TubeGeometry(curve, 24, radius, 7, false), 0, 0, 0);
}

// Furniture is built in local coordinates and batched once per material.
export function bake(root: T.Group) {
  root.updateMatrixWorld(true);
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return;
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
    geo.applyMatrix4(obj.matrixWorld);
    if (!batches.has(obj.material)) batches.set(obj.material, []);
    batches.get(obj.material)!.push(geo);
  });
  root.clear();
  for (const [mat, parts] of batches) {
    const m = mesh(root, mat, mergeGeometries(parts, false), 0, 0, 0);
    m.castShadow = m.receiveShadow = !mat.transparent && !(mat instanceof T.MeshBasicMaterial);
    parts.forEach((g) => g.dispose());
  }
}
