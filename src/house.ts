import * as T from 'three';
import { PI, createMaterials, painted, standard, seed } from './materials';
import { group, mesh, box, tube, ball, cable, ring, bake, page } from './model';
import { props } from './props';
import type { Find } from './story';
export type Target = { id: Find; point: T.Vector3 };
export type Bounds = [number, number, number, number];

export function house(scene: T.Scene, manager: T.LoadingManager) {
  const m = createMaterials(manager),
    f = props(m),
    rand = seed(126);
  const root = group(scene);
  const barriers: Bounds[] = [],
    targets: Target[] = [];
  const lightSources: { light: T.PointLight; base: number; glare: T.Sprite }[] = [];
  const moveable = group(scene);
  function obstacle(x: number, z: number, w: number, d: number) {
    barriers.push([x - w / 2 - 0.22, x + w / 2 + 0.22, z - d / 2 - 0.22, z + d / 2 + 0.22]);
  }
  function clue(id: Find, g: T.Object3D, x: number, y: number, z: number) {
    targets.push({ id, point: g.localToWorld(new T.Vector3(x, y, z)) });
  }
  function glow(hot: T.Group, strength: number, shadows = false) {
    const origin = hot.getWorldPosition(new T.Vector3());
    const light = new T.PointLight(0xffaf63, strength, 5.75, 1.8);
    light.position.copy(origin);
    light.position.y += 0.076;
    light.position.z += 0.14;
    if (shadows) {
      light.castShadow = true;
      light.shadow.mapSize.set(1024, 1024);
      light.shadow.bias = -0.00023;
      light.shadow.normalBias = 0.019;
      light.shadow.camera.near = 0.15;
      light.shadow.camera.far = 6;
      light.shadow.autoUpdate = false;
      light.shadow.needsUpdate = true;
    }
    const glare = new T.Sprite(m.glow.clone());
    glare.position.copy(origin);
    glare.scale.set(0.93, 1.06, 1);
    scene.add(light, glare);
    lightSources.push({ light, base: strength, glare });
  }
  // Each room is open to the adjoining passage. The woodwork faces inward.
  function wall(x: number, z: number, w: number, angle: number, finish = m.wall) {
    const s = group(root, x, 0, z, angle);
    box(s, finish, 0, 2.1, 0, w, 2.25, 0.148);
    box(s, m.panels, 0, 0.51, 0.008, w, 1.02, 0.16);
    for (const [y, h, d] of [
      [0.11, 0.22, 0.141],
      [0.244, 0.031, 0.13],
      [0.965, 0.11, 0.128],
      [1.028, 0.051, 0.172],
      [1.077, 0.027, 0.12],
      [3.059, 0.15, 0.13],
      [2.984, 0.038, 0.115],
      [3.16, 0.135, 0.206],
    ] as const)
      box(s, m.walnut, 0, y, d / 2, w, h, d, 0.004);
    box(s, m.brass, 0, 1.052, 0.171, w, 0.008, 0.01);
    const n = Math.max(1, Math.round(w / 0.65));
    for (let i = 0; i < n; i++) box(s, m.oak, -w / 2 + (i * w) / n, 0.56, 0.106, 0.034, 0.79, 0.026);
    obstacle(x, z, Math.abs(Math.cos(angle)) * w + 0.15, Math.abs(Math.sin(angle)) * w + 0.15);
  }
  // Salt-stained sash windows and pools of cold light on the walls.
  const rainWindows: T.Texture[] = [];
  function windowAt(x: number, z: number, angle: number, w = 1.68) {
    const g = group(root, x, 0, z, angle);
    box(g, m.walnut, 0, 1.96, 0.125, w + 0.33, 2.12, 0.172, 0.022);
    const mat = m.window.clone();
    const tex = m.window.map!.clone();
    tex.offset.x = 0.02 + rand() * 0.045;
    mat.map = tex;
    box(g, mat, 0, 1.96, 0.216, w, 1.88, 0.01);
    const drops = painted(512, 512, (c) => {
      for (let i = 0; i < 1900; i++) {
        c.fillStyle = 'rgba(195,225,230,' + rand() * 0.42 + ')';
        const x = rand() * 512,
          y = rand() * 512;
        c.fillRect(x, y, rand() * 1.6, rand() > 0.96 ? rand() * 56 : rand() * 3);
      }
    });
    drops.wrapT = T.RepeatWrapping;
    rainWindows.push(drops);
    const wet = new T.MeshBasicMaterial({ transparent: true, map: drops, opacity: 0.46, depthWrite: false });
    mesh(g, wet, new T.PlaneGeometry(w, 1.88), 0, 1.96, 0.227);
    for (let i = -2; i <= 2; i++)
      box(g, m.walnut, (i * w) / 4, 1.96, 0.25, i === 0 ? 0.077 : 0.042, 1.94, 0.067);
    for (let j = -2; j <= 2; j++)
      box(g, m.oak, 0, 1.96 + j * 0.47, 0.255, w + 0.034, j === 0 ? 0.086 : 0.041, 0.073);
    for (const a of [-1, 1]) box(g, m.oak, (w / 2 + 0.087) * a, 1.96, 0.236, 0.134, 2.07, 0.075, 0.007);
    box(g, m.oak, 0, 0.974, 0.205, w + 0.45, 0.094, 0.468, 0.011);
    box(g, m.walnut, 0, 2.978, 0.214, w + 0.465, 0.103, 0.288, 0.012);
    const cool = new T.PointLight(0x99ceff, 5.9, 5.4, 1.72);
    cool.position.copy(g.localToWorld(new T.Vector3(-0.2, 2.185, 0.68)));
    scene.add(cool);
  }
  function room(x: number, w: number, d: number) {
    box(root, m.floor, x, -0.06, 0, w, 0.12, d);
    box(root, m.plaster, x, 3.3, 0, w, 0.165, d);
    for (let i = -2; i <= 2; i++) {
      const z = (i * d) / 5;
      box(root, m.walnut, x, 3.147, z, w, 0.226, 0.198, 0.007);
      for (const a of [-1, 1]) {
        box(root, m.oak, x + a * (w * 0.5 - 0.3), 2.962, z, 0.49, 0.136, 0.254);
        box(root, m.walnut, x + a * (w * 0.5 - 0.237), 2.861, z, 0.343, 0.115, 0.214);
      }
    }
  }
  room(0, 5.68, 9.44);
  wall(0, -4.7, 5.7, 0);
  wall(0, 4.7, 5.7, PI, m.plaster);
  windowAt(0, -4.7, 0, 1.951);
  for (const a of [-1, 1]) {
    const x = a * 5.155,
      ang = (-a * PI) / 2;
    room(x, 4.72, 6.54);
    wall(x, -3.22, 4.72, 0, a < 0 ? m.plaster : m.wall);
    wall(x, 3.22, 4.72, PI);
    wall(a * 7.5, 0, 6.5, ang, m.plaster);
    for (const b of [-1, 1]) {
      wall(a * 2.8, b * 2.76, 3.93, ang);
      wall(a * 2.812, b * 2.016, 2.448, -ang);
    }
    windowAt(a < 0 ? -5.16 : 5.22, -3.22, 0, 1.56);
    const portal = group(root, a * 2.8, 0, 0, ang);
    for (const side of [-1, 1]) {
      box(portal, m.oak, side * 0.807, 1.235, 0, 0.149, 2.47, 0.411, 0.013);
      box(portal, m.walnut, side * 0.87, 1.191, 0, 0.053, 2.38, 0.467);
      box(portal, m.oak, side * 0.807, 0.138, 0, 0.194, 0.276, 0.488);
    }
    box(portal, m.walnut, 0, 2.444, 0, 1.95, 0.159, 0.43, 0.01);
    box(portal, m.wall, 0, 2.89, 0, 1.593, 0.722, 0.154);
    box(portal, m.oak, 0, 0.008, 0, 1.6, 0.02, 0.37);
    const plaque = standard(
      '#efdcaf',
      0.65,
      0,
      painted(512, 100, (c) => {
        c.fillStyle = '#25241f';
        c.fillRect(0, 0, 512, 100);
        c.strokeStyle = '#d9b677';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 504, 92);
        c.fillStyle = '#ffdda0';
        c.font = '46px serif';
        c.textAlign = 'center';
        c.fillText(a < 0 ? 'CHART  ROOM' : 'SLEEPING  ROOM', 256, 66);
      }),
    );
    mesh(portal, plaque, new T.PlaneGeometry(0.91, 0.18), 0, 2.453, 0.223);
    f.shelves(root, 1.99 * a, -4.36, 0, 1.272);
  }
  // Study. Pages, seal and old instruments sit in a circle of lamplight.
  const desk = group(root, 0, 0, -2.61);
  f.desk(desk, 2.45, 1.047);
  obstacle(0, -2.61, 2.45, 1.047);
  f.chair(root, -0.51, -3.51, 0.27);
  obstacle(-0.51, -3.51, 0.45, 0.45);
  page(root, m.rug, 0, 0.006, 0.02, 2.13, 3.97, 0.012);
  page(root, m.rug, -4.96, 0.005, -0.05, 1.91, 3.46, PI * 0.49);
  page(root, m.rug, 4.69, 0.005, 0.12, 1.52, 3.27, -0.036);
  f.books(desk, -0.933, 0.82, -0.24, 5);
  f.mug(desk, 0.57, 0.82, -0.056);
  f.books(desk, 1, 0.82, 0.16, 2);
  glow(f.lamp(desk, -0.649, 0.82, 0.13), 4.3, true);
  box(desk, m.leather, -0.008, 0.837, 0.102, 0.755, 0.035, 0.527, 0.012);
  for (const a of [-1, 1]) {
    const leaf = group(desk, 0.165 * a, 0.873, 0.094);
    leaf.rotation.z = a * 0.072;
    box(leaf, m.sheet, 0, 0, 0, 0.33, 0.041, 0.464, 0.008);
    page(leaf, m.paper, 0, 0.022, 0, 0.314, 0.44);
  }
  box(desk, m.red, 0.04, 0.893, 0.307, 0.029, 0.006, 0.287);
  ball(desk, m.red, 0.241, 0.91, 0.217, 0.024, 0.009, 0.024);
  clue('book', desk, 0, 0.943, 0.131);
  const inkpot = group(desk, 0.43, 0.82, 0.298);
  tube(inkpot, m.dark, 0, 0.04, 0, 0.055, 0.08, 0.063, 8);
  tube(inkpot, m.brass, 0, 0.09, 0, 0.035, 0.035);
  tube(inkpot, m.dark, 0, 0.18, 0, 0.005, 0.274).rotation.z = -0.285;
  const drafts = group(desk, 0.114, 0.821, -0.331, 0.125);
  for (let i = 0; i < 6; i++) page(drafts, m.paper, 0, 0.001 * i, 0, 0.22, 0.303, 0.14 * i);
  f.bottles(root, -0.85, 1.023, -4.42, 3);
  for (const a of [-1, 1]) {
    const g = group(root, 2.8 * a, 0, -2.43, (-a * PI) / 2);
    f.frame(g, m.photos[a > 0 ? 1 : 2]!, 0, 1.97, 0.099, 1.15, 0.93, 0.01 * a);
    f.trunk(g, -0.15, 0, 0.486, a * 0.04);
    obstacle(2.27 * a, -2.35, 0.52, 1.04);
    if (a < 0) f.books(g, 0.137, 0.408, 0.49, 3);
    else {
      f.bottles(g, -0.361, 0.409, 0.481, 2);
      const rope = group(g, 0.066, 0.421, 0.486);
      for (let j = 0; j < 7; j++) {
        const turn = ring(
          rope,
          m.sheet,
          Math.sin(j) * 0.017,
          j * 0.021,
          0.012 * Math.cos(j),
          0.13 + rand() * 0.035,
          0.014,
        );
        turn.rotation.x = PI / 2 + j * 0.009;
        turn.scale.x = 1.35;
      }
      cable(
        rope,
        m.sheet,
        [
          [0.139, 0.12, 0],
          [0.22, 0.07, 0.124],
          [0.23, -0.025, 0.333],
          [0.263, -0.31, 0.371],
          [0.289, -0.39, 0.42],
          [0.327, -0.399, 0.711],
        ],
        0.015,
      );
    }
    const peg = group(root, a * 2.8, 0, 2.126, (-a * PI) / 2);
    f.frame(peg, m.photos[a < 0 ? 3 : 0]!, 0, 1.98, 0.11, 0.72, 0.72, -a * 0.027);
  }
  // Loose sheets that blew off the desk and caught against the trunk.
  for (let i = 0; i < 8; i++) {
    const x = 1.5 + rand() * 0.61;
    page(
      root,
      i === 2 ? m.photos[3]! : m.paper,
      x,
      0.002 + i * 0.0006,
      -1.69 + rand() * 0.59,
      0.225,
      i === 2 ? 0.178 : 0.292,
      rand() * 2.9,
    );
  }
  f.book(root, -1.44, 0.021, -1.83, -0.27);
  f.book(root, -1.37, 0.06, -1.79, -0.67);
  // The door behind the player and a glowering stove.
  const south = group(root, 0, 0, 4.7, PI);
  box(south, m.walnut, 0, 1.255, 0.148, 1.535, 2.51, 0.18, 0.012);
  box(south, m.green, 0, 1.165, 0.261, 1.271, 2.33, 0.102);
  for (const a of [-1, 1]) {
    box(south, m.oak, 0.716 * a, 1.207, 0.247, 0.131, 2.414, 0.233);
    for (let j = 0; j < 3; j++) {
      box(south, m.walnut, 0.29 * a, 0.464 + j * 0.71, 0.316, 0.48, 0.626, 0.04);
      box(south, m.green, 0.29 * a, 0.464 + j * 0.71, 0.335, 0.425, 0.56, 0.04, 0.013);
    }
  }
  box(south, m.brass, 0.494, 1.104, 0.356, 0.094, 0.27, 0.024);
  ball(south, m.brass, 0.493, 1.127, 0.401, 0.054);
  clue('door', south, 0.177, 1.28, 0.409);
  const hearth = group(south, 1.76, 0, 0.134);
  box(hearth, m.brick, 0, 1.61, 0.14, 1.493, 3.22, 0.28);
  box(hearth, m.iron, 0, 0.062, 0.395, 1.538, 0.124, 0.932, 0.012);
  box(hearth, m.dark, 0, 0.691, 0.308, 0.947, 1.136, 0.064);
  for (const a of [-1, 1]) box(hearth, m.walnut, 0.593 * a, 0.746, 0.359, 0.231, 1.233, 0.212, 0.013);
  box(hearth, m.oak, 0, 1.371, 0.358, 1.56, 0.156, 0.396, 0.023);
  f.bottles(hearth, 0.394, 1.45, 0.37, 2);
  for (let i = 0; i < 12; i++) {
    const z = 0.42 + rand() * 0.244;
    ball(
      hearth,
      i % 3 ? m.iron : m.ember,
      rand() * 0.725 - 0.36,
      0.176 + rand() * 0.082,
      z,
      0.084,
      0.085,
      0.077,
    );
    if (i % 2) ball(hearth, m.ember, rand() * 0.64 - 0.32, 0.266, z - 0.025, 0.054, rand() * 0.123 + 0.083);
  }
  const fire = group(hearth, 0, 0.346, 0.561);
  glow(fire, 1.9);
  for (let i = -4; i <= 4; i++) tube(hearth, m.iron, i * 0.099, 0.286, 0.731, 0.013, 0.32);
  box(hearth, m.iron, 0, 0.377, 0.734, 0.978, 0.036, 0.035);
  tube(hearth, m.walnut, 0, 2.182, 0.329, 0.407, 0.115, 0.407, 52).rotation.x = PI / 2;
  mesh(hearth, m.clock, new T.CircleGeometry(0.351, 56), 0, 2.182, 0.398);
  ring(hearth, m.brass, 0, 2.182, 0.409, 0.354, 0.022);
  clue('clock', hearth, 0, 2.182, 0.42);
  obstacle(-1.76, 4.1, 1.6, 0.92);
  const safe = group(south, -1.79, 0, 0.643);
  obstacle(1.79, 4.05, 1.18, 0.98);
  box(safe, m.iron, 0, 0.716, 0, 1.21, 1.347, 0.907, 0.054);
  box(safe, m.dark, 0, 0.725, 0.461, 1.036, 1.14, 0.051, 0.026);
  for (const y of [0.068, 1.417]) box(safe, m.walnut, 0, y, 0, 1.29, 0.125, 0.98, 0.014);
  for (let i = 0; i < 5; i++) f.book(safe, 0.154, 1.484 + i * 0.039, -0.102, 0.021 * i);
  glow(f.lamp(safe, -0.29, 1.479, 0.175), 2.4);
  const pivot = group(moveable, 2.32, 0.724, 3.557, PI);
  const slab = group(pivot, 0.531, 0, 0);
  box(slab, m.green, 0, 0, 0, 1.05, 1.119, 0.094, 0.035);
  for (const a of [-1, 1]) {
    box(slab, m.brass, a * 0.463, 0, 0.051, 0.014, 1.02, 0.008);
    box(slab, m.brass, 0, a * 0.498, 0.051, 0.932, 0.014, 0.008);
    tube(slab, m.iron, -0.507, 0.365 * a, 0.047, 0.048, 0.193);
  }
  tube(slab, m.brass, -0.133, 0.096, 0.073, 0.182, 0.056).rotation.x = PI / 2;
  tube(slab, m.iron, -0.133, 0.096, 0.11, 0.145, 0.05).rotation.x = PI / 2;
  for (let i = 0; i < 40; i++) {
    const a = (i * PI) / 20;
    box(
      slab,
      m.sheet,
      Math.sin(a) * 0.151 - 0.133,
      0.096 + Math.cos(a) * 0.151,
      0.14,
      0.006,
      0.022,
      0.005,
    ).rotation.z = -a;
  }
  tube(slab, m.brass, 0.29, 0.108, 0.103, 0.042, 0.221);
  ball(slab, m.brass, 0.289, 0.218, 0.088, 0.057);
  clue('safe', safe, 0, 0.875, 0.617);
  // The west chart room.
  const west = group(root, -7.5, 0, 0, PI / 2);
  f.frame(west, m.chart, 0, 1.825, 0.144, 2.38, 1.51, -0.008);
  for (const [x, y] of [
    [-0.36, 1.839],
    [0.433, 1.447],
    [-0.44, 1.591],
  ] as const)
    ball(west, m.red, x, y, 0.223, 0.022);
  cable(
    west,
    m.red,
    [
      [-0.36, 1.839, 0.227],
      [-0.44, 1.591, 0.228],
      [0.433, 1.447, 0.223],
    ],
    0.005,
  );
  clue('chart', west, 0, 1.87, 0.233);
  const writing = group(root, -5.24, 0, -2.548);
  f.desk(writing, 2.33, 0.81);
  obstacle(-5.24, -2.55, 2.38, 0.81);
  glow(f.lamp(writing, 0.736, 0.82, -0.145), 3.12, true);
  f.books(writing, -0.85, 0.82, 0, 4);
  f.bottles(writing, -0.51, 0.82, -0.188, 2);
  page(writing, m.paper, 0.054, 0.824, 0.073, 0.345, 0.479, -0.13);
  page(writing, m.photos[2]!, 0.37, 0.826, 0.138, 0.237, 0.192, 0.197);
  for (let i = 0; i < 2; i++) tube(writing, m.brass, -0.311 + i * 0.71, 0.837, 0.214, 0.027, 0.02);
  clue('wire', writing, 0.043, 0.914, 0.127);
  f.chair(root, -6.02, -1.59, 2.81);
  obstacle(-6.02, -1.59, 0.48, 0.48);
  const music = group(root, -5.255, 0, 2.569, PI);
  f.desk(music, 1.97, 0.797, 0.941);
  obstacle(-5.255, 2.569, 1.97, 0.797);
  f.gramophone(group(music, 0.036, 0.941, 0.07, -0.29));
  f.books(music, 0.727, 0.941, 0, 3);
  glow(f.lamp(music, -0.654, 0.941, 0.034), 2.56);
  clue('record', music, 0.036, 1.388, 0.136);
  f.frame(music, m.photos[2]!, 0, 2.276, -0.51, 1.32, 0.596);
  f.shelves(root, -7.11, 2.26, PI / 2);
  obstacle(-7.14, 2.26, 0.55, 1.22);
  f.trunk(root, -7.03, 0, -2.12, 1.69);
  obstacle(-7.08, -2.12, 0.62, 0.94);
  f.trunk(root, -3.56, 0, 2.59, 0.098);
  obstacle(-3.56, 2.59, 0.96, 0.58);
  // East sleeping room.
  const bed = group(root, 6.51, 0, -1.724);
  obstacle(6.51, -1.724, 1.354, 2.37);
  page(bed, m.shadow, 0, 0.005, 0, 2.1, 3.54);
  box(bed, m.walnut, 0, 0.36, 0, 1.266, 0.205, 2.202, 0.021);
  box(bed, m.fabric, 0, 0.558, 0, 1.263, 0.227, 2.2, 0.087);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      tube(bed, m.iron, 0.607 * a, 0.528, b * 1.104, 0.031, 1.046);
      ball(bed, m.brass, 0.607 * a, 1.066, b * 1.104, 0.056);
    }
    cable(
      bed,
      m.iron,
      [
        [-0.61, 0.948, 1.105 * a],
        [0, 1.067, 1.105 * a],
        [0.61, 0.948, 1.105 * a],
      ],
      0.024,
    );
    for (let i = -4; i <= 4; i++) tube(bed, m.iron, i * 0.121, 0.738, 1.105 * a, 0.011, 0.53);
  }
  box(bed, m.fabric, 0.03, 0.732, -0.761, 0.942, 0.184, 0.491, 0.086).rotation.y = 0.11;
  const quilt = new T.PlaneGeometry(1.878, 1.406, 60, 30);
  const pts = quilt.getAttribute('position');
  for (let i = 0; i < pts.count; i++) {
    const x = pts.getX(i),
      y = pts.getY(i),
      drop = Math.max(0, Math.abs(x) - 0.605);
    pts.setXYZ(
      i,
      Math.sign(x) * (Math.min(0.605, Math.abs(x)) + 0.053 * (1 - Math.exp(-drop * 15))),
      0.707 - drop + Math.cos(25 * x + y * 3) * 0.016 + Math.sin(y * 18 + x * 5) * 0.021,
      0.312 - y,
    );
  }
  quilt.computeVertexNormals();
  mesh(bed, m.blue, quilt, 0, 0, 0);
  const stool = group(root, 5.118, 0, -2.563);
  obstacle(5.118, -2.563, 1.02, 0.776);
  f.desk(stool, 1.02, 0.736);
  const school = group(stool, 0.024, 0.978, 0.077, -0.13);
  school.rotation.x = -0.97;
  f.frame(school, f.slate(), 0, 0, 0, 0.471, 0.332);
  clue('slate', stool, 0, 1.074, 0.133);
  glow(f.lamp(stool, -0.334, 0.82, -0.124), 2.82, true);
  f.mug(stool, 0.377, 0.82, -0.061);
  const east = group(root, 7.5, 0, 0.798, -PI / 2);
  f.frame(east, m.photos[0]!, 0, 1.785, 0.19, 1.272, 1.174, -0.016);
  clue('photo', east, 0, 1.744, 0.261);
  f.trunk(east, 0, 0, 0.471);
  obstacle(6.99, 0.798, 0.518, 0.889);
  const dresser = group(root, 5.211, 0, 2.613, PI);
  obstacle(5.211, 2.613, 1.861, 0.834);
  f.desk(dresser, 1.861, 0.834, 1.007);
  box(dresser, m.oak, 0, 0.44, 0, 1.76, 0.826, 0.76, 0.019);
  for (let i = 0; i < 3; i++) {
    box(dresser, m.walnut, 0, 0.178 + i * 0.239, 0.39, 1.663, 0.202, 0.038, 0.01);
    for (const side of [-1, 1]) ball(dresser, m.brass, side * 0.41, 0.18 + i * 0.239, 0.44, 0.037);
  }
  glow(f.lamp(dresser, 0.601, 1.007, 0.115), 2.94);
  f.bottles(dresser, -0.78, 1.007, -0.087, 3);
  for (let i = 0; i < 4; i++)
    page(dresser, m.paper, 0, 1.009 + i * 0.002, 0.03, 0.327, 0.497, 0.2 - 0.092 * i);
  clue('report', dresser, 0, 1.063, 0.052);
  f.frame(dresser, m.photos[1]!, 0, 2.084, -0.472, 0.921, 0.761);
  f.chair(root, 3.567, -1.82, 0.54);
  obstacle(3.567, -1.82, 0.56, 0.58);
  f.shelves(root, 7.048, 2.421, -PI / 2, 1.149);
  obstacle(7.048, 2.4, 0.616, 1.159);
  // Brass switches, sockets and cords beside the doorways.
  for (const a of [-1, 1])
    for (const side of [-1, 1]) {
      const trim = group(root, a * 2.8, 0, side * 1.183, (-a * PI) / 2);
      box(trim, m.walnut, 0, 1.353, 0.103, 0.119, 0.174, 0.064, 0.011);
      ball(trim, m.brass, 0, 1.363, 0.143, 0.046, 0.048, 0.036);
      tube(trim, m.brass, 0, 2.247, 0.105, 0.009, 1.604);
    }
  bake(root);
  return { barriers, targets, lightSources, rainWindows, pivot, tracks: tracks(scene) };
}
// A trail of wet hobnail prints runs from the bunk to the gramophone.
// Their centres follow the second set of footsteps in the sound mix.
function tracks(scene: T.Scene) {
  const rand = seed(974);
  const texture = painted(128, 256, (c) => {
    c.fillStyle = '#77929b';
    c.beginPath();
    c.moveTo(38, 136);
    c.bezierCurveTo(13, 60, 37, 19, 66, 21);
    c.bezierCurveTo(109, 20, 107, 94, 83, 140);
    c.closePath();
    c.fill();
    c.fillRect(36, 160, 50, 42);
    c.beginPath();
    c.arc(61, 201, 25, 0, Math.PI);
    c.fill();
    c.fillStyle = '#c2d7d9';
    for (let i = 0; i < 100; i++) {
      c.globalAlpha = rand() * 0.78;
      c.beginPath();
      c.arc(12 + rand() * 104, rand() * 250, rand() * 2.2, 0, PI * 2);
      c.fill();
    }
    c.globalCompositeOperation = 'destination-out';
    c.globalAlpha = 0.72;
    for (let i = 0; i < 14; i++) {
      c.fillRect(23, 32 + i * 13, 75, 1.9);
      for (const x of [44, 78]) {
        c.beginPath();
        c.arc(x, 37 + i * 13, 2.4, 0, PI * 2);
        c.fill();
      }
    }
    for (let i = 0; i < 3300; i++) {
      c.globalAlpha = rand();
      c.fillRect(25 + rand() * 78, 20 + rand() * 210, rand() * 4, rand() * 7);
    }
  });
  const mat = new T.MeshStandardMaterial({
    map: texture,
    transparent: true,
    opacity: 0.84,
    roughness: 0.18,
    depthWrite: false,
    emissive: 0x06161a,
  });
  return Array.from({ length: 14 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const mark = page(
      scene,
      mat,
      3.98 - i * 0.625,
      0.011,
      side * 0.116 + Math.sin(i * 0.29) * 0.1,
      0.209,
      0.417,
      PI / 2 + side * 0.12 + rand() * 0.06,
    );
    mark.scale.x = side;
    mark.visible = false;
    return mark;
  });
}
