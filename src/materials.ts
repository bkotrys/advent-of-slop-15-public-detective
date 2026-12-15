import * as T from 'three';
export const PI = Math.PI;
export function seed(n: number) {
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}
export function painted(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const element = document.createElement('canvas');
  element.width = w;
  element.height = h;
  paint(element.getContext('2d')!);
  const texture = new T.CanvasTexture(element);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
export function halo(tint: string, opacity: number, hard = false) {
  return painted(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, tint);
    g.addColorStop(hard ? 0.53 : 0.15, tint + (hard ? 'bd' : '70'));
    g.addColorStop(0.58, tint + '23');
    g.addColorStop(1, tint + '00');
    c.globalAlpha = opacity;
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
export const standard = (color: T.ColorRepresentation, roughness = 0.69, metalness = 0, map?: T.Texture) =>
  new T.MeshStandardMaterial({ color, roughness, metalness, map: map ?? null });
export const basic = (color: T.ColorRepresentation, map?: T.Texture) =>
  new T.MeshBasicMaterial({ color, map: map ?? null });
export function createMaterials(manager: T.LoadingManager) {
  const loader = new T.TextureLoader(manager);
  const cache = new Map<string, T.Texture>();
  const texture = (file: string, norm = false) => {
    const existing = cache.get(file);
    if (existing) return existing;
    const tex = loader.load('./art/' + file + '.jpg');
    tex.anisotropy = 6;
    if (!norm) tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    cache.set(file, tex);
    return tex;
  };
  function surface(file: string, color: string, scale: number, rough = 0.63, bump = 0.62) {
    const material = standard(color, rough, 0, texture(file));
    material.normalMap = texture(file + '-n', true);
    material.normalScale.setScalar(bump);
    material.userData.tile = scale;
    return material;
  }
  const photos = Array.from({ length: 4 }, (_, i) => {
    const tex = texture('plates').clone();
    tex.repeat.set(0.486, 0.486);
    tex.offset.set(0.007 + (i % 2) * 0.5, 0.007 + (1 - Math.floor(i / 2)) * 0.5);
    return standard(0xfffaf0, 0.84, 0, tex);
  });
  const lampShade = standard('#354838', 0.34, 0.3);
  const brass = standard('#cb984b', 0.32, 0.68);
  const iron = standard('#363536', 0.46, 0.52);
  const glow = new T.SpriteMaterial({
    map: halo('#ffb655', 0.82),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity: 0.6,
  });
  const shadow = new T.MeshBasicMaterial({
    map: halo('#000000', 0.96, true),
    transparent: true,
    depthWrite: false,
    opacity: 0.76,
  });
  const paper = standard(
    0xffebce,
    0.88,
    0,
    painted(512, 640, (c) => {
      const rnd = seed(9);
      c.fillStyle = '#dbc59f';
      c.fillRect(0, 0, 512, 640);
      c.fillStyle = '#6f5434';
      c.font = 'bold 22px serif';
      c.textAlign = 'center';
      c.fillText('NORTHERN   LIGHTS', 256, 65);
      c.fillRect(38, 88, 436, 2);
      for (let i = 0; i < 18; i++)
        for (let j = 40; j < 440 - rnd() * 60; j += 26)
          if (rnd() > 0.1) c.fillRect(j, 130 + i * 23, 22, rnd() * 4 + 2);
      c.fillStyle = '#923c31';
      c.font = 'italic 31px serif';
      c.rotate(-0.08);
      c.fillText('E. Shaw', 327, 607);
      for (let i = 0; i < 16000; i++) {
        c.fillStyle = 'rgba(104,75,29,' + rnd() * 0.18 + ')';
        c.fillRect(rnd() * 512, rnd() * 640, 2, 2);
      }
    }),
  );
  const rug = standard(
    0xffffff,
    0.99,
    0,
    painted(600, 1024, (c) => {
      const rnd = seed(53);
      c.fillStyle = '#712f22';
      c.fillRect(0, 0, 600, 1024);
      c.translate(300, 512);
      function gem(x: number, y: number, d: number, a: string, b: string) {
        c.save();
        c.translate(x, y);
        c.rotate(PI / 4);
        c.fillStyle = a;
        c.fillRect(-d, -d, 2 * d, 2 * d);
        c.fillStyle = b;
        c.fillRect(-d * 0.7, -d * 0.7, 1.4 * d, 1.4 * d);
        c.fillStyle = a;
        c.fillRect(-d * 0.28, -d * 0.28, 0.56 * d, 0.56 * d);
        c.restore();
      }
      for (let x = -270; x <= 270; x += 30)
        for (let y = -480; y < 500; y += 30) gem(x, y, 7, '#95603a', '#501e1d');
      for (let i = 0; i < 5; i++) {
        c.strokeStyle = ['#311915', '#d4a970', '#343031', '#ba824f', '#28151b'][i]!;
        c.lineWidth = [16, 12, 43, 9, 8][i]!;
        const z = [8, 18, 45, 70, 83][i]!;
        c.strokeRect(-300 + z, -512 + z, 600 - 2 * z, 1024 - 2 * z);
      }
      for (const s of [-1, 1]) {
        for (let i = -6; i <= 6; i++) gem(i * 41, s * 467, 14, '#deae69', '#852a19');
        for (let i = -10; i <= 10; i++) gem(s * 255, i * 42, 14, '#d4ac66', '#852a19');
      }
      for (let i = -1; i <= 1; i++) {
        gem(0, i * 275, 104, '#ba854d', '#21262b');
        gem(0, i * 275, 74, '#b67e51', '#842c20');
        gem(0, i * 275, 36, '#d4a063', '#333035');
        for (const s of [-1, 1]) gem(158 * s, i * 275, 30, '#c28758', '#242027');
      }
      for (let i = 0; i < 175000; i++) {
        c.fillStyle = rnd() > 0.35 ? '#140e0b42' : '#dfbb7946';
        c.fillRect(rnd() * 600 - 300, rnd() * 1024 - 512, 2, 2);
      }
      for (let i = -512; i < 512; i += 2) {
        c.fillStyle = '#291e1a34';
        c.fillRect(-300, i, 600, 1);
      }
    }),
  );
  const chart = standard(
    '#fff2d7',
    0.91,
    0,
    painted(960, 620, (c) => {
      const rand = seed(109);
      c.fillStyle = '#bea97e';
      c.fillRect(0, 0, 960, 620);
      c.strokeStyle = '#65452e';
      c.lineWidth = 2;
      c.strokeRect(22, 22, 916, 576);
      c.strokeRect(27, 27, 906, 566);
      c.globalAlpha = 0.5;
      c.lineWidth = 1;
      for (let i = 0; i < 15; i++) {
        c.beginPath();
        c.moveTo(40 + 64 * i, 27);
        c.lineTo(40 + 64 * i, 590);
        c.stroke();
      }
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.moveTo(28, 66 + 64 * i);
        c.lineTo(932, 66 + 64 * i);
        c.stroke();
      }
      c.fillStyle = '#382c1f';
      c.globalAlpha = 0.75;
      c.font = 'italic 11px serif';
      for (let i = 0; i < 260; i++)
        c.fillText(String(Math.round(rand() * 90)), 45 + rand() * 860, 140 + rand() * 435);
      for (const [x, y, size] of [
        [478, 264, 165],
        [300, 410, 70],
        [677, 388, 75],
        [530, 505, 30],
        [153, 321, 57],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.beginPath();
        for (let i = 0; i < 180; i++) {
          const a = (i / 180) * PI * 2,
            d = (0.78 + Math.sin(7 * a) * 0.1 + Math.cos(5 * a) * 0.12 + rand() * 0.1) * size;
          c.lineTo(Math.cos(a) * d * 1.25, Math.sin(a) * d * 0.67);
        }
        c.closePath();
        c.fillStyle = '#a18655';
        c.fill();
        c.strokeStyle = '#47331d';
        c.lineWidth = 3;
        c.stroke();
        c.restore();
      }
      c.globalAlpha = 1;
      c.font = '34px serif';
      c.fillText('THE FLANNAN ISLES', 55, 84);
      c.font = 'italic 19px serif';
      c.fillText('Outer Hebrides   •   1900', 58, 115);
      c.fillText('Eilean Mòr', 443, 266);
      c.strokeStyle = '#922c1e';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(330, 288, 39, 0, 2 * PI);
      c.stroke();
      c.beginPath();
      c.moveTo(302, 321);
      c.lineTo(173, 466);
      c.stroke();
      c.fillStyle = '#82281b';
      c.fillText('West landing', 70, 491);
      c.translate(806, 144);
      for (let i = 0; i < 16; i++) {
        c.rotate(PI / 8);
        c.fillStyle = i % 2 ? '#eadabd' : '#312416';
        c.beginPath();
        c.moveTo(0, i % 4 ? -47 : -89);
        c.lineTo(12, 0);
        c.lineTo(-8, 0);
        c.fill();
      }
    }),
  );
  const clock = standard(
    '#ede0be',
    0.67,
    0,
    painted(512, 512, (c) => {
      c.fillStyle = '#e7d8ab';
      c.fillRect(0, 0, 512, 512);
      c.translate(256, 256);
      c.fillStyle = '#241a15';
      c.font = '38px serif';
      c.textAlign = 'center';
      for (let i = 1; i <= 60; i++) {
        c.rotate(PI / 30);
        c.fillRect(-2, -236, 4, i % 5 ? 7 : 20);
        if (i % 5 === 0)
          c.fillText(
            ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i / 5 - 1]!,
            0,
            -167,
          );
      }
      c.rotate(0.44);
      c.fillRect(-4, -192, 8, 212);
      c.rotate(-1.36);
      c.fillRect(-7, -130, 14, 140);
    }),
  );
  const night = texture('night');
  night.repeat.set(0.48, 0.81);
  night.offset.set(0.03, 0);
  return {
    photos,
    chart,
    clock,
    paper,
    rug,
    brass,
    iron,
    glow,
    shadow,
    lampShade,
    window: basic(0x9ec2dc, night),
    floor: surface('floor', '#c1ab96', 3.3, 0.46, 0.88),
    wall: surface('paper', '#9fa89e', 2.6, 0.89),
    panels: surface('panels', '#e8cdb9', 2.2, 0.53, 0.78),
    plaster: surface('plaster', '#b6aa90', 3.2, 0.92),
    oak: surface('oak', '#dec7ac', 1.45, 0.49),
    walnut: surface('oak', '#987560', 2.2, 0.54),
    leather: surface('leather', '#a26a5d', 0.54, 0.75),
    brick: surface('brick', '#987e68', 2.3, 0.92),
    fabric: surface('paper', '#ffefcc', 0.94, 0.97, 0.29),
    sheet: standard('#b7a481', 0.95),
    dark: standard('#181713', 0.59),
    green: standard('#253930', 0.7),
    red: standard('#882d1c', 0.48),
    blue: standard('#243641'),
    ivory: standard('#e6dcc0', 0.29),
    flame: basic(0xffedb0),
    ember: basic(0xff7523),
    glass: new T.MeshStandardMaterial({
      color: 0xbdb6a9,
      transparent: true,
      opacity: 0.16,
      roughness: 0.19,
      depthWrite: false,
    }),
    shades: [0x683328, 0x1d3430, 0x272428, 0x79613c, 0x39464d].map((x) => standard(x, 0.64)),
  };
}
export type Materials = ReturnType<typeof createMaterials>;
