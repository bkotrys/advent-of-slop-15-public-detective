import * as T from 'three';
import { house, type Target } from './house';
import { names, type Find } from './story';
import { keeper } from './keeper';
import { PI, seed } from './materials';
const el = (s: string) => document.getElementById(s)!;
const interactive = el('game');
const shortAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const fine = matchMedia('(pointer: fine)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export type Callbacks = {
  frozen: () => boolean;
  active: () => boolean;
  open: (id: Find) => void;
  seen: (id: Find) => boolean;
  current: (id: Find) => boolean;
  safe: () => boolean;
  listening: () => boolean;
  visit: () => void;
  foot: () => void;
  ambient: (walking: boolean, x: number, z: number, yaw: number) => void;
  mouseLook: () => boolean;
};

export async function explore(cb: Callbacks) {
  const renderer = new T.WebGLRenderer({
    canvas: el('world'),
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color('#121a1e');
  scene.fog = new T.FogExp2(0x19262c, 0.044);
  const camera = new T.PerspectiveCamera(64, 1, 0.038, 24);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  const hemi = new T.HemisphereLight(0xc8e0ef, 0x806752, 0.54);
  scene.add(hemi);
  const flashlight = new T.SpotLight(0xffedcc, 8.5, 9, 0.48, 0.85, 1.63);
  flashlight.position.set(0.16, -0.15, -0.04);
  flashlight.target.position.set(0.02, -0.08, -3);
  flashlight.castShadow = true;
  flashlight.shadow.mapSize.set(512, 512);
  flashlight.shadow.normalBias = 0.021;
  flashlight.shadow.bias = -0.0002;
  camera.add(flashlight, flashlight.target);
  const manager = new T.LoadingManager();
  const loaded = new Promise<void>((resolve) => {
    manager.onLoad = () => resolve();
  });
  manager.onProgress = (_, done, count) => {
    if (!interactive.hidden)
      el('load').textContent = 'Opening the house…  ' + Math.round((done / count) * 100) + '%';
  };
  const world = house(scene, manager);
  const witness = keeper(scene);
  let apparition = 0;
  const silhouette = new T.Vector3(0.34, 1.56, -3.6);
  const rand = seed(372);
  const points = new T.BufferGeometry();
  const particles = new Float32Array(810 * 3);
  for (let i = 0; i < particles.length; i += 3) {
    particles[i] = (rand() - 0.5) * 14;
    particles[i + 1] = rand() * 3.05;
    particles[i + 2] = (rand() - 0.5) * 7.5;
  }
  points.setAttribute('position', new T.BufferAttribute(particles, 3));
  const motes = new T.Points(
    points,
    new T.PointsMaterial({
      color: 0xffe1b5,
      size: 0.009,
      opacity: 0.32,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(motes);
  const marks = world.targets.map((target) => {
    const button = document.createElement('button');
    button.className = 'mark';
    button.ariaLabel = names[target.id];
    button.dataset.id = target.id;
    button.hidden = true;
    interactive.append(button);
    button.onclick = () => approach(target);
    return { button, target };
  });
  const held = new Set<string>();
  const pos = camera.position;
  let yaw = 0,
    pitch = 0,
    clock = 0,
    sway = 0,
    previous = 0,
    nearest: Target | undefined;
  let destination: Target | undefined;
  let path: T.Vector2[] = [];
  let walkingPointer = -1,
    lookPointer = -1,
    lookX = 0,
    lookY = 0,
    dx = 0,
    dz = 0;
  let lastRoom = '',
    dimAt = 0,
    helpTime = 0;
  function size() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 0.87 ? 77 : 63;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(1.75, devicePixelRatio, Math.sqrt(2350000 / (innerWidth * innerHeight))));
    renderer.setSize(innerWidth, innerHeight, false);
  }
  window.addEventListener('resize', size);
  size();
  function reset() {
    pos.set(0.02, 1.57, 1.8);
    yaw = 0;
    pitch = -0.136;
    lastRoom = '';
    witness.visible = false;
    apparition = 0;
    world.pivot.rotation.y = PI;
    for (const mark of world.tracks) mark.visible = false;
    destination = undefined;
    nearest = undefined;
    flashlight.visible = true;
    el('flash').ariaPressed = 'true';
    stop();
    helpTime = clock + 11;
    el('controls').textContent = fine.matches
      ? 'WASD or arrows to walk  /  Mouse to look  /  E to inspect'
      : 'Left thumb to walk · Drag to look · Tap a glint';
  }
  const stick = el('stick');
  let turnX = 0,
    turnY = 0;
  function stopTurning() {
    turnX = turnY = 0;
  }
  function stop() {
    stopTurning();
    held.clear();
    lookPointer = walkingPointer = -1;
    dx = dz = 0;
    (stick.firstElementChild as HTMLElement).style.transform = '';
    stick.hidden = fine.matches;
  }
  function toggle() {
    flashlight.visible = !flashlight.visible;
    el('flash').ariaPressed = String(flashlight.visible);
  }
  el('flash').onclick = toggle;
  window.addEventListener('blur', stop);
  window.addEventListener('keydown', (e) => {
    if (!cb.active() || cb.frozen() || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'e' && !e.repeat && nearest) {
      approach(nearest);
      return;
    }
    if (k === 'f' && !e.repeat) toggle();
    if (['w', 's', 'a', 'd', 'arrowright', 'arrowleft', 'arrowup', 'arrowdown'].includes(k)) {
      e.preventDefault();
      destination = undefined;
      held.add(k);
    }
  });
  window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()));
  function look(x: number, y: number, sensitivity: number) {
    yaw -= x * sensitivity;
    pitch = T.MathUtils.clamp(pitch - y * sensitivity, -1.34, 1.18);
  }
  interactive.addEventListener('mousemove', (e) => {
    if (!cb.mouseLook() || !cb.active() || cb.frozen() || destination) return;
    if (!document.pointerLockElement) {
      // When the browser declines pointer lock, keep turning at the edge
      // of the viewport so the player can still look all the way behind.
      const edge = (pos: number, size: number) => (pos < 10 ? -1 : pos > size - 10 ? 1 : 0);
      turnX = edge(e.clientX, innerWidth);
      turnY = edge(e.clientY, innerHeight);
    }
    look(e.movementX, e.movementY, 0.0028);
  });
  interactive.addEventListener('mouseleave', stopTurning);
  document.addEventListener('pointerlockchange', stopTurning);
  function drag(e: PointerEvent) {
    if (e.pointerId === walkingPointer) {
      const bounds = stick.getBoundingClientRect();
      let x = e.clientX - bounds.x - bounds.width / 2,
        y = e.clientY - bounds.y - bounds.height / 2;
      const norm = Math.max(37, Math.hypot(x, y));
      dx = x / norm;
      dz = y / norm;
      (stick.firstElementChild as HTMLElement).style.transform =
        'translate(' + dx * 33 + 'px,' + dz * 33 + 'px)';
    } else if (e.pointerId === lookPointer) {
      look(e.clientX - lookX, e.clientY - lookY, e.pointerType === 'touch' ? 0.005 : 0.0028);
      lookX = e.clientX;
      lookY = e.clientY;
    }
  }
  interactive.addEventListener('pointerdown', (e) => {
    if (!cb.active() || cb.frozen() || e.button !== 0) return;
    if (document.pointerLockElement === interactive) {
      if (nearest && !destination) approach(nearest);
      return;
    }
    if ((e.target as Element).closest('button')) return;
    destination = undefined;
    if (e.pointerType === 'mouse') return;
    interactive.setPointerCapture(e.pointerId);
    if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.4 && e.clientY > innerHeight * 0.47) {
      stick.hidden = false;
      walkingPointer = e.pointerId;
      drag(e);
    } else {
      lookPointer = e.pointerId;
      lookX = e.clientX;
      lookY = e.clientY;
    }
  });
  interactive.addEventListener('pointermove', drag);
  interactive.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId === walkingPointer) {
      walkingPointer = -1;
      dx = dz = 0;
      (stick.firstElementChild as HTMLElement).style.transform = '';
    }
    if (e.pointerId === lookPointer) lookPointer = -1;
  });
  function obstructed(x: number, z: number) {
    return world.barriers.some(
      ([left, right, front, back]) => x > left && x < right && z > front && z < back,
    );
  }
  function clearLine(x: number, z: number) {
    // Crossing either wall is only possible through its open doorway.
    for (const wall of [-2.8, 2.8]) {
      if (
        (pos.x - wall) * (x - wall) < 0 &&
        Math.abs(pos.z + ((z - pos.z) * (wall - pos.x)) / (x - pos.x)) > 0.75
      )
        return false;
    }
    return true;
  }
  // The notebook can guide a walk to an exhibit. Search the same collision
  // grid used for free movement so the route goes through the actual doorways.
  function route(target: T.Vector3) {
    type Cell = { point: T.Vector2; from?: Cell };
    const cells: Cell[] = [{ point: new T.Vector2(pos.x, pos.z) }],
      seen = new Set<number>();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!,
        { x, y: z } = c.point;
      if (
        Math.hypot(x - target.x, z - target.z) < 1.32 &&
        (Math.abs(target.x) < 2.8 ? Math.abs(x) < 2.5 : Math.abs(x) > 3.1)
      ) {
        const result: T.Vector2[] = [];
        for (let cell: Cell | undefined = c; cell?.from; cell = cell.from) result.unshift(cell.point);
        return result;
      }
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const nx = x + 0.18 * a,
          nz = z + 0.18 * b,
          k = Math.round(nx / 0.18) * 100 + Math.round(nz / 0.18);
        if (Math.abs(nx) > 7.3 || Math.abs(nz) > 4.5 || seen.has(k) || obstructed(nx, nz)) continue;
        seen.add(k);
        cells.push({ point: new T.Vector2(nx, nz), from: c });
      }
    }
    return [];
  }
  function approach(target: Target) {
    if (cb.frozen()) return;
    stop();
    path = route(target.point);
    destination = target;
  }
  el('inspect').onclick = () => {
    if (nearest) approach(nearest);
  };
  function markers() {
    let best = Infinity;
    nearest = undefined;
    for (const { target, button } of marks) {
      const { id, point } = target;
      const loc = point.clone().project(camera),
        dist = pos.distanceTo(point);
      const focus = cb.current(id);
      const visible =
        loc.z < 1 &&
        loc.z > 0 &&
        Math.abs(loc.x) < 0.96 &&
        Math.abs(loc.y) < 0.9 &&
        dist < (focus ? 7.2 : 5.7) &&
        clearLine(point.x, point.z);
      button.hidden = !visible;
      if (!visible) continue;
      button.style.transform =
        'translate(' +
        (((loc.x + 1) * innerWidth) / 2 - 22) +
        'px,' +
        (((1 - loc.y) * innerHeight) / 2 - 22) +
        'px)';
      button.classList.toggle('focus', focus);
      button.classList.toggle('seen', !focus && cb.seen(id));
      const score = Math.hypot(loc.x * camera.aspect, loc.y);
      if (score < best && score < (dist < 2.1 ? 0.77 : 0.32)) {
        nearest = target;
        best = score;
      }
    }
    const prompt = el('inspect');
    prompt.hidden = !nearest || !fine.matches || !!destination;
    if (nearest) {
      const text =
        (pos.distanceTo(nearest.point) > 2.18 ? 'Approach ' : 'Inspect ') + names[nearest.id].toLowerCase();
      if (prompt.dataset.text !== text) {
        prompt.innerHTML = '<kbd>E</kbd> ' + text;
        prompt.dataset.text = text;
      }
    }
  }
  function move(dt: number) {
    if (!cb.mouseLook() || document.pointerLockElement || destination) stopTurning();
    else if (turnX || turnY) look(turnX, turnY, 1.65 * dt);
    const key = (letter: string, arrow: string) => Number(held.has(letter) || held.has(arrow));
    const vx = dx + key('d', 'arrowright') - key('a', 'arrowleft'),
      vz = dz + key('s', 'arrowdown') - key('w', 'arrowup');
    const scale = (1.86 * dt) / Math.max(1, Math.hypot(vx, vz));
    let mx = (vx * Math.cos(yaw) + vz * Math.sin(yaw)) * scale,
      mz = (vz * Math.cos(yaw) - vx * Math.sin(yaw)) * scale;
    const ox = pos.x,
      oz = pos.z;
    if (destination) {
      while (path.length && path[0]!.distanceTo(new T.Vector2(pos.x, pos.z)) < 0.079) path.shift();
      const waypoint = path[Math.min(3, path.length - 1)];
      // Stop short of the last entry so the player looks up from the desk.
      const lastLook =
        destination.id === 'book' && cb.seen('record') && apparition < 1.6 && !waypoint && pos.z > -2;
      const target = lastLook
        ? silhouette
        : waypoint
          ? new T.Vector3(waypoint.x, 1.43, waypoint.y)
          : destination.point;
      const angle = Math.atan2(pos.x - target.x, pos.z - target.z);
      const dist = Math.hypot(pos.x - target.x, pos.z - target.z);
      yaw += shortAngle(angle - yaw) * Math.min(1, dt * 9);
      pitch += (Math.atan2(target.y - pos.y, dist) - pitch) * Math.min(1, dt * 9);
      if (path.length) {
        const step = path[0]!;
        const len = Math.max(scale, Math.hypot(step.x - pos.x, step.y - pos.z));
        mx = ((step.x - pos.x) / len) * scale;
        mz = ((step.y - pos.z) / len) * scale;
      } else if (lastLook) {
        mx = mz = 0;
      } else if (dist < 1.46) {
        if (Math.abs(shortAngle(angle - yaw)) < 0.055) {
          const id = destination.id;
          destination = undefined;
          cb.open(id);
        }
      } else {
        mx = ((target.x - pos.x) / dist) * scale;
        mz = ((target.z - pos.z) / dist) * scale;
      }
    }
    if (!obstructed(ox + mx, oz)) pos.x += mx;
    if (!obstructed(pos.x, oz + mz)) pos.z += mz;
    const distance = Math.hypot(ox - pos.x, oz - pos.z);
    if (destination && (mx || mz) && distance < dt * 0.06) {
      if (pos.distanceTo(destination.point) < 2.57) {
        const id = destination.id;
        destination = undefined;
        cb.open(id);
      } else destination = undefined;
    }
    const old = sway;
    sway += distance * 3.86;
    if (Math.floor(old / PI) !== Math.floor(sway / PI)) cb.foot();
    const amount = reduced.matches ? 0 : 1;
    pos.y = 1.565 + amount * (Math.sin(clock * 1.44) * 0.009 + Math.sin(sway * 2) * 0.018);
    camera.rotation.set(
      pitch + amount * Math.sin(clock * 1.44) * 0.0019,
      yaw,
      amount * Math.sin(sway) * 0.005,
      'YXZ',
    );
    camera.updateMatrixWorld();
    cb.ambient(distance > 0, pos.x, pos.z, yaw);
    witness.visible = cb.seen('record') && apparition < 1.6;
    if (witness.visible) {
      const look = silhouette.clone().project(camera);
      if (
        apparition > 0 ||
        (pos.x > -2.57 &&
          pos.x < 2.57 &&
          look.z < 1 &&
          look.z > 0 &&
          Math.abs(look.x) < 0.76 &&
          Math.abs(look.y) < 0.64)
      ) {
        if (!apparition) cb.visit();
        apparition += dt;
        witness.rotation.y = Math.sin(apparition * 2.7) * 0.006;
      }
    }
    const room = pos.x > 2.8 ? 'Sleeping room' : pos.x < -2.8 ? 'Chart room' : 'Watch room';
    if (lastRoom !== room) {
      lastRoom = room;
      dimAt = clock + 3.6;
      el('location').textContent = room;
      el('location').style.opacity = '1';
    }
    if (clock > dimAt) el('location').style.opacity = '.3';
    el('controls').hidden = clock > helpTime;
    markers();
  }
  function render(now: number) {
    requestAnimationFrame(render);
    if (!cb.active() || document.hidden) {
      previous = now;
      return;
    }
    const elapsed = (now - previous) / 1000;
    if (elapsed < (cb.frozen() ? 0.1 : 0.014)) return;
    const dt = Math.min(0.1, elapsed);
    previous = now;
    clock += dt;
    if (!cb.frozen()) move(dt);
    if (cb.listening() && !reduced.matches) {
      // A faint answer to the knocks, out beyond the window.
      hemi.intensity = 0.54 + Math.max(0, Math.cos(clock * 7.23)) ** 8 * 0.54;
    } else hemi.intensity = 0.54;
    for (const [i, { light, base, glare }] of world.lightSources.entries()) {
      const f = 1 + Math.sin(clock * 7 + i) * 0.045 + Math.cos(clock * 19 + i * 11) * 0.02;
      light.intensity = base * f * (cb.safe() && i === 0 ? 0.19 : 1);
      glare.material.opacity = (light.intensity / base) * 0.74;
    }
    world.pivot.rotation.y = T.MathUtils.damp(world.pivot.rotation.y, PI + (cb.safe() ? -1.31 : 0), 3, dt);
    if (!reduced.matches) {
      for (const tex of world.rainWindows) tex.offset.y = clock * 0.027;
      motes.position.y = Math.sin(clock * 0.239) * 0.189;
      motes.position.x = Math.cos(clock * 0.26) * 0.12;
    }
    renderer.render(scene, camera);
  }
  reset();
  await loaded;
  await renderer.compileAsync(scene, camera);
  requestAnimationFrame(render);
  return {
    reset,
    stop,
    tracks: world.tracks,
    walk: (id: Find) => approach(world.targets.find((t) => t.id === id)!),
  };
}
