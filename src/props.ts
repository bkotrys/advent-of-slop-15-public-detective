import * as T from 'three';
import { type Materials, PI, seed, standard, painted } from './materials';
import { box, group, tube, ball, cable, ring, lathe, page, mesh } from './model';
type Parent = T.Object3D;
export function props(m: Materials) {
  const rand = seed(24);
  function frame(
    g: Parent,
    face: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
  ) {
    const f = group(g, x, y, z);
    f.rotation.z = angle;
    box(f, m.walnut, 0, 0, 0, w + 0.12, h + 0.12, 0.07, 0.012);
    box(f, m.brass, 0, 0, 0.033, w + 0.052, h + 0.052, 0.02, 0.007);
    box(f, m.sheet, 0, 0, 0.045, w + 0.029, h + 0.029, 0.01);
    mesh(f, face, new T.PlaneGeometry(w, h), 0, 0, 0.051);
    for (const s of [-1, 1]) {
      box(f, m.oak, s * (w / 2 + 0.043), 0, 0.05, 0.024, h + 0.086, 0.019, 0.005);
      box(f, m.oak, 0, s * (h / 2 + 0.043), 0.05, w + 0.11, 0.024, 0.019, 0.005);
    }
    return f;
  }
  function book(parent: Parent, x: number, y: number, z: number, angle = 0, w = 0.205) {
    const b = group(parent, x, y, z, angle);
    const mat = m.shades[Math.floor(rand() * 5)]!;
    const h = w * 0.17;
    box(b, m.sheet, 0, h * 0.5, 0, w, h * 0.74, w * 1.41);
    for (const a of [0, h]) box(b, mat, 0, a, 0, w * 1.04, 0.007, w * 1.47, 0.002);
    box(b, mat, -w / 2, h * 0.5, 0, 0.018, h + 0.005, w * 1.47, 0.006);
    for (const a of [-1, 1]) box(b, m.brass, -w / 2 - 0.002, h * 0.5, a * w * 0.48, 0.018, h + 0.007, 0.006);
    return b;
  }
  function books(parent: Parent, x: number, y: number, z: number, count: number) {
    for (let i = 0; i < count; i++)
      book(parent, x, y + i * 0.04, z, rand() * 0.45 - 0.23, 0.205 + rand() * 0.027);
  }
  function shelves(g: Parent, x: number, z: number, angle: number, w = 1.18) {
    const s = group(g, x, 0, z, angle);
    page(s, m.shadow, 0, 0.008, 0, w * 1.35, 1.05);
    box(s, m.walnut, 0, 1.27, -0.16, w, 2.54, 0.06);
    for (const side of [-1, 1]) {
      box(s, m.oak, (w / 2 - 0.045) * side, 1.3, 0, 0.09, 2.54, 0.43, 0.01);
      box(s, m.brass, (w / 2 - 0.045) * side, 1.3, 0.217, 0.015, 2.42, 0.012);
    }
    for (let j = 0; j <= 6; j++) {
      const y = 0.12 + j * 0.405;
      box(s, m.oak, 0, y, 0, w - 0.1, 0.042, 0.41);
      if (j === 6) break;
      for (let xx = -w / 2 + 0.13; xx < w / 2 - 0.18;) {
        const bw = 0.032 + rand() * 0.064;
        const h = 0.214 + rand() * 0.128;
        const d = 0.12 + rand() * 0.065;
        if (rand() > 0.935) {
          xx += 0.131;
          continue;
        }
        const b = group(s, xx + bw / 2, y + 0.021, d / 2);
        b.rotation.z = rand() > 0.94 ? -0.125 : 0;
        box(b, m.shades[Math.floor(rand() * 5)]!, 0, h / 2, 0, bw, h, d, 0.004);
        for (const py of [0.12, 0.78, 0.85]) box(b, m.brass, 0, h * py, d * 0.5, bw * 0.91, 0.005, 0.003);
        if (rand() > 0.53) box(b, m.sheet, 0, h * 0.58, d * 0.5, bw * 0.55, 0.022, 0.002);
        xx += bw + 0.006;
      }
    }
    for (const y of [0.08, 2.58]) box(s, m.walnut, 0, y, 0, w + 0.09, 0.12, 0.52, 0.019);
    box(s, m.oak, 0, 2.68, 0, w + 0.16, 0.084, 0.56, 0.014);
  }
  function desk(g: Parent, w: number, d: number, h = 0.82) {
    page(g, m.shadow, 0, 0.008, 0, w * 1.4, d * 1.9);
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1])
      for (const z of [-d / 2 + 0.1, d / 2 - 0.1]) {
        tube(g, m.walnut, x, 0.335, z, 0.056, 0.67, 0.035, 10);
        for (const y of [0.055, 0.48, 0.56]) tube(g, m.oak, x, y, z, 0.063, 0.029, 0.058);
        ball(g, m.walnut, x, 0.112, z, 0.059, 0.068);
      }
    box(g, m.walnut, 0, h - 0.151, 0, w - 0.1, 0.218, d - 0.11, 0.012);
    for (let i = -1; i <= 1; i++) {
      const x = (i * (w - 0.12)) / 3;
      box(g, m.oak, x, h - 0.14, d * 0.5 - 0.045, (w - 0.16) / 3, 0.162, 0.055, 0.009);
      for (const a of [-1, 1]) ball(g, m.brass, x + a * w * 0.072, h - 0.14, d * 0.5, 0.024, 0.021);
    }
    box(g, m.oak, 0, h - 0.032, 0, w, 0.064, d, 0.014);
    box(g, m.walnut, 0, h - 0.072, 0, w - 0.039, 0.026, d - 0.025, 0.005);
  }
  function lamp(parent: Parent, x: number, y: number, z: number) {
    const g = group(parent, x, y, z);
    page(g, m.shadow, 0, 0.004, 0, 0.38, 0.38);
    lathe(g, m.brass, 0, 0, 0, [
      [0.114, 0],
      [0.112, 0.015],
      [0.095, 0.028],
      [0.055, 0.046],
      [0.054, 0.061],
      [0.068, 0.068],
      [0.073, 0.115],
      [0.042, 0.151],
      [0.038, 0.168],
      [0.069, 0.18],
      [0.07, 0.2],
      [0, 0.2],
    ]);
    for (const dy of [0.014, 0.064, 0.149, 0.198, 0.425])
      tube(g, m.iron, 0, dy, 0, dy < 0.02 ? 0.11 : 0.056, 0.01);
    tube(g, m.glass, 0, 0.31, 0, 0.055, 0.22, 0.069);
    ball(g, m.flame, 0, 0.258, 0, 0.023, 0.058);
    for (const a of [-1, 1]) {
      cable(
        g,
        m.iron,
        [
          [a * 0.085, 0.018, 0],
          [a * 0.102, 0.083, 0],
          [a * 0.102, 0.345, 0],
          [a * 0.074, 0.435, 0],
          [a * 0.038, 0.449, 0],
        ],
        0.009,
      );
      ball(g, m.brass, a * 0.094, 0.353, 0, 0.015);
    }
    tube(g, m.brass, 0, 0.448, 0, 0.034, 0.045, 0.086);
    tube(g, m.iron, 0, 0.479, 0, 0.043, 0.028);
    ring(g, m.brass, 0, 0.531, 0, 0.043, 0.007);
    const hot = group(g, 0, 0.265, 0);
    return hot;
  }
  function chair(g: Parent, x: number, z: number, angle: number) {
    const c = group(g, x, 0, z, angle);
    page(c, m.shadow, 0, 0.011, 0, 0.92, 0.89);
    for (const a of [-1, 1]) {
      for (const b of [-1, 1])
        tube(c, m.walnut, 0.206 * a, 0.24, 0.191 * b, 0.022, 0.46, 0.017).rotation.z = a * 0.068;
      tube(c, m.walnut, 0.207 * a, 0.745, -0.193, 0.024, 0.625).rotation.x = -0.14;
      ball(c, m.oak, a * 0.207, 1.065, -0.239, 0.034);
      box(c, m.oak, 0.208 * a, 0.18, 0, 0.023, 0.025, 0.398);
    }
    for (let j = -2; j <= 2; j++) tube(c, m.oak, j * 0.064, 0.74, -0.197, 0.012, 0.51).rotation.x = -0.14;
    box(c, m.walnut, 0, 0.463, 0, 0.49, 0.05, 0.48, 0.018);
    box(c, m.leather, 0, 0.505, 0, 0.469, 0.056, 0.437, 0.027);
    box(c, m.oak, 0, 0.981, -0.221, 0.45, 0.115, 0.045, 0.016);
  }
  function bottles(g: Parent, x: number, y: number, z: number, n: number) {
    for (let i = 0; i < n; i++) {
      const h = 0.18 + 0.13 * rand(),
        gg = group(g, x + i * 0.118, y, z + rand() * 0.051);
      lathe(gg, rand() > 0.4 ? m.green : m.iron, 0, 0, 0, [
        [0.042, 0],
        [0.046, 0.01],
        [0.046, h * 0.57],
        [0.04, h * 0.65],
        [0.018, h * 0.73],
        [0.018, h],
        [0.021, h],
        [0.021, h + 0.013],
        [0, h + 0.013],
      ]);
      tube(gg, m.oak, 0, h + 0.024, 0, 0.016, 0.026);
      if (rand() > 0.31) tube(gg, m.sheet, 0, h * 0.3, 0, 0.0465, h * 0.31);
    }
  }
  function mug(g: Parent, x: number, y: number, z: number) {
    tube(g, m.ivory, x, y + 0.057, z, 0.058, 0.114, 0.045);
    tube(g, m.dark, x, y + 0.115, z, 0.053, 0.001);
    ring(g, m.iron, x, y + 0.112, z, 0.057, 0.0035).rotation.x = PI / 2;
    ring(g, m.ivory, x + 0.053, y + 0.058, z, 0.034, 0.008);
  }
  function trunk(g: Parent, x: number, y: number, z: number, angle = 0) {
    const b = group(g, x, y, z, angle);
    box(b, m.leather, 0, 0.204, 0, 0.85, 0.39, 0.45, 0.033);
    for (const u of [-0.32, 0.32]) {
      box(b, m.walnut, u, 0.203, 0, 0.046, 0.404, 0.46);
      box(b, m.brass, u, 0.257, 0.235, 0.06, 0.085, 0.023, 0.005);
      for (const h of [0.07, 0.33]) ball(b, m.brass, u, h, 0.23, 0.009);
    }
    box(b, m.brass, 0, 0.261, 0, 0.854, 0.008, 0.454);
    box(b, m.brass, 0, 0.235, 0.231, 0.093, 0.083, 0.012, 0.009);
    cable(
      b,
      m.dark,
      [
        [-0.081, 0.18, 0.23],
        [-0.06, 0.146, 0.274],
        [0.06, 0.146, 0.274],
        [0.081, 0.18, 0.23],
      ],
      0.014,
    );
    if (!y) page(b, m.shadow, 0, 0.014, 0, 1.31, 0.91);
  }
  function gramophone(g: Parent) {
    box(g, m.walnut, 0, 0.083, 0, 0.6, 0.155, 0.48, 0.02);
    for (const y of [0.016, 0.17]) box(g, m.oak, 0, y, 0, 0.64, 0.035, 0.512, 0.008);
    box(g, m.brass, 0, 0.09, 0.243, 0.195, 0.068, 0.005);
    for (let i = 0; i < 5; i++) box(g, m.dark, 0, 0.069 + i * 0.01, 0.248, 0.12, 0.005, 0.004);
    tube(g, m.brass, 0, 0.2, 0, 0.207, 0.036);
    tube(g, m.dark, 0, 0.224, 0, 0.2, 0.018);
    tube(g, m.red, 0, 0.236, 0, 0.062, 0.007);
    tube(g, m.brass, 0, 0.244, 0, 0.012, 0.023);
    cable(
      g,
      m.brass,
      [
        [0.232, 0.189, -0.161],
        [0.254, 0.39, -0.152],
        [0.224, 0.42, -0.084],
        [0.104, 0.263, 0.083],
      ],
      0.014,
    );
    ball(g, m.brass, 0.104, 0.256, 0.083, 0.037);
    cable(
      g,
      m.brass,
      [
        [-0.19, 0.175, -0.15],
        [-0.17, 0.43, -0.232],
        [0.015, 0.627, -0.196],
        [0.033, 0.675, -0.172],
      ],
      0.042,
    );
    const horn = group(g, 0.033, 0.675, -0.172, -0.46);
    horn.rotation.x = 1.175;
    const bell = lathe(horn, m.brass, 0, 0, 0, [
      [0.041, -0.06],
      [0.044, 0.02],
      [0.057, 0.092],
      [0.084, 0.166],
      [0.125, 0.211],
      [0.194, 0.254],
      [0.3, 0.29],
      [0.319, 0.308],
      [0.314, 0.32],
      [0.293, 0.307],
      [0.193, 0.273],
      [0.12, 0.228],
      [0.074, 0.175],
      [0.049, 0.101],
      [0.033, 0.021],
      [0.033, -0.03],
    ]);
    bell.rotation.y = 0.13;
    ring(horn, m.brass, 0, 0.314, 0, 0.317, 0.011).rotation.x = PI / 2;
    for (let i = 0; i < 14; i++) {
      const rib = group(horn, 0, 0, 0, (i * PI) / 7);
      cable(
        rib,
        m.walnut,
        [
          [0, 0.049, 0.043],
          [0, 0.163, 0.082],
          [0, 0.24, 0.165],
          [0, 0.305, 0.315],
        ],
        0.003,
      );
    }
    tube(horn, m.dark, 0, 0.025, 0, 0.039, 0.006);
    cable(
      g,
      m.brass,
      [
        [0.29, 0.1, 0],
        [0.39, 0.1, 0],
        [0.39, 0.223, 0],
        [0.47, 0.223, 0],
      ],
      0.009,
    );
    ball(g, m.dark, 0.477, 0.22, 0, 0.04, 0.021, 0.022);
  }
  function slate() {
    return standard(
      '#eddcbf',
      0.7,
      0,
      painted(512, 400, (c) => {
        c.fillStyle = '#293331';
        c.fillRect(0, 0, 512, 400);
        c.fillStyle = '#d2cbb7';
        c.font = 'italic 46px serif';
        c.fillText('15th December', 42, 82);
        c.fillRect(41, 104, 417, 2);
        c.font = 'italic 35px serif';
        c.fillText('9 am     Wind', 42, 166);
        c.fillText('Barometer', 42, 226);
        c.fillText('Thermometer', 42, 286);
        c.fillText('Light out', 42, 354);
        for (let i = 0; i < 18000; i++) {
          c.fillStyle = '#c9d1c217';
          c.fillRect(rand() * 512, rand() * 400, 3, 1);
        }
      }),
    );
  }
  return { frame, book, books, shelves, desk, lamp, chair, bottles, mug, trunk, gramophone, slate };
}
