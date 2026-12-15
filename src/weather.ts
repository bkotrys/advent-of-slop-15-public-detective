export function titleWeather() {
  const grain = document.createElement('canvas');
  grain.width = grain.height = 230;
  const noise = grain.getContext('2d')!;
  const pixels = noise.createImageData(230, 230);
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = Math.random() * 255;
    pixels.data[i + 3] = 255;
  }
  noise.putImageData(pixels, 0, 0);
  document.getElementById('grain')!.style.backgroundImage = 'url(' + grain.toDataURL() + ')';
  const rain = document.querySelector<HTMLCanvasElement>('#rain')!;
  const ctx = rain.getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const drops = Array.from({ length: 720 }, () => [Math.random(), Math.random(), Math.random()] as const);
  let last = 0;
  function paint(now: number) {
    requestAnimationFrame(paint);
    if (now - last < 33 || document.getElementById('cover')!.hidden || still.matches) return;
    last = now;
    const w = innerWidth,
      h = innerHeight;
    if (rain.width !== w || rain.height !== h) {
      rain.width = w;
      rain.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    const flash = Math.sin(now * 0.00032);
    if (flash > 0.98) {
      ctx.fillStyle = 'rgba(153,195,223,' + (flash - 0.98) * 1.75 * (1 + Math.sin(now * 0.023)) + ')';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.lineWidth = 0.68;
    for (const [a, b, c] of drops) {
      const speed = (0.45 + c) * now;
      const x = ((a * (w + 150) + speed * 0.26) % (w + 150)) - 50;
      const y = ((b * (h + 90) + speed) % (h + 90)) - 45;
      ctx.strokeStyle = 'rgba(196,215,220,' + (0.024 + c * 0.078) + ')';
      ctx.beginPath();
      ctx.moveTo(w - x, y);
      ctx.lineTo(w - x - (2 + c * 5), y + 7 + c * 19);
      ctx.stroke();
    }
  }
  requestAnimationFrame(paint);
}
