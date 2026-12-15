import * as T from 'three';
import { ball, group, lathe, tube, bake } from './model';
import { PI } from './materials';

// Seen against the window only on the last visit. The folds hang from
// the shoulders down to the hem of a wet travelling coat.
export function keeper(scene: T.Scene) {
  const figure = group(scene);
  const coat = group(figure, 0.34, 0, -3.6, -0.38);
  const black = new T.MeshBasicMaterial({ color: 0x03070a, transparent: true });
  const oilskin = lathe(coat, black, 0, 0, 0, [
    [0.36, 0.41],
    [0.332, 0.68],
    [0.262, 1.02],
    [0.237, 1.24],
    [0.256, 1.38],
    [0.28, 1.52],
    [0.223, 1.566],
    [0.103, 1.609],
    [0.08, 1.65],
  ]);
  oilskin.scale.z = 0.66;
  const points = oilskin.geometry.getAttribute('position');
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i);
    const a = Math.atan2(x, z);
    points.setZ(
      i,
      z + (0.012 + 0.014 * (1.55 - y)) * Math.sin(13 * a + Math.cos(6 * y)) + 0.012 * Math.sin(33 * y),
    );
    points.setY(i, y + 0.012 * Math.sin(6 * a));
  }
  for (const a of [-1, 1]) {
    tube(coat, black, 0.133 * a, 0.354, 0, 0.11, 0.69, 0.077);
    ball(coat, black, 0.253 * a, 1.225, -0.021, 0.096, 0.317, 0.115).rotation.z = a * 0.11;
    ball(coat, black, 0.274 * a, 0.956, 0.042, 0.083, 0.237, 0.094).rotation.x = -0.26;
  }
  const head = group(coat, 0, 1.59, 0.01, -0.11);
  head.rotation.x = 0.24;
  tube(head, black, 0, 0.02, 0, 0.085, 0.139);
  ball(head, black, 0, 0.126, 0.024, 0.105, 0.148, 0.115);
  ball(head, black, 0, 0.108, 0.13, 0.017, 0.041, 0.026);
  ball(head, black, 0, 0.065, 0.071, 0.093, 0.104, 0.091);
  tube(head, black, 0, 0.203, 0.024, 0.131, 0.057, 0.127);
  ball(head, black, 0, 0.244, 0.017, 0.148, 0.06, 0.147);
  ball(head, black, 0, 0.181, 0.115, 0.139, 0.014, 0.101).rotation.x = 0.12;
  const collar = lathe(coat, black, 0, 1.533, 0, [
    [0.224, 0.01],
    [0.15, 0.095],
    [0.175, 0.143],
    [0.137, 0.142],
    [0.104, 0.094],
  ]);
  collar.rotation.x = PI * 0.074;
  bake(figure);
  figure.visible = false;
  return figure;
}
