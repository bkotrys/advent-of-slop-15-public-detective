// Audio stays local. A second pair of boots moves independently of the listener.
export class Sound {
  private ctx?: AudioContext;
  private bus?: GainNode;
  private boots?: AudioBuffer;
  private breath?: AudioBufferSourceNode;
  private lungs?: GainNode;
  private rain?: GainNode;
  private echo?: ConvolverNode;
  private haunted = false;
  private inside = false;
  private enabled = true;
  private timers: number[] = [];
  constructor() {
    const button = document.getElementById('sound')!;
    button.ariaPressed = 'true';
    button.onclick = () => {
      this.enabled = !this.enabled;
      button.ariaPressed = String(this.enabled);
      document.getElementById('sound-name')!.textContent = this.enabled ? 'Sound on' : 'Sound off';
      if (this.enabled) this.start();
      this.volume();
    };
    document.addEventListener('visibilitychange', () => this.volume());
  }
  private volume() {
    if (!this.ctx || !this.bus) return;
    const gain = this.enabled && !document.hidden ? 0.77 : 0;
    this.bus.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.065);
  }
  start() {
    if (!window.AudioContext || !this.enabled) return;
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const ctx = (this.ctx = new AudioContext());
    void ctx.resume();
    document.getElementById('sound')!.dataset.playing = 'true';
    const bus = (this.bus = ctx.createGain());
    bus.connect(ctx.destination);
    this.volume();
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.17), ctx.sampleRate);
    for (let i = 0; i < 2; i++) {
      const channel = impulse.getChannelData(i);
      for (let j = 0; j < channel.length; j++)
        channel[j] = (Math.random() * 2 - 1) * (1 - j / channel.length) ** 3;
    }
    const echo = (this.echo = ctx.createConvolver());
    const decay = ctx.createGain();
    decay.gain.value = 0.29;
    echo.buffer = impulse;
    echo.connect(decay).connect(bus);
    for (const name of ['rain', 'boots', 'breath']) {
      void fetch('./sound/' + name + '.mp3')
        .then((r) => r.arrayBuffer())
        .then((raw) => ctx.decodeAudioData(raw))
        .then((buffer) => {
          if (name === 'boots') {
            this.boots = buffer;
            return;
          }
          const source = ctx.createBufferSource(),
            gain = ctx.createGain();
          gain.gain.value = 0;
          source.buffer = buffer;
          source.loop = true;
          source.connect(gain).connect(bus);
          source.start();
          if (name === 'rain') {
            this.rain = gain;
            gain.gain.setTargetAtTime(0.47, ctx.currentTime, 0.6);
          } else {
            this.breath = source;
            this.lungs = gain;
          }
        })
        .catch(() => console.warn('Missing audio', name));
    }
    for (const hz of [49, 49.33, 73.42, 98.33]) {
      const sine = ctx.createOscillator(),
        gain = ctx.createGain();
      sine.frequency.value = hz;
      gain.gain.value = 0.009;
      const lfo = ctx.createOscillator(),
        depth = ctx.createGain();
      lfo.frequency.value = 0.065 + Math.random() * 0.15;
      depth.gain.value = 0.006;
      lfo.connect(depth).connect(gain.gain);
      lfo.start();
      sine.connect(gain).connect(bus);
      sine.start();
    }
  }
  enter(inside: boolean) {
    this.inside = inside;
    this.haunted = false;
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    if (inside) this.start();
    if (this.lungs && this.ctx)
      this.lungs.gain.setTargetAtTime(inside ? 0.36 : 0, this.ctx.currentTime, 0.25);
    if (this.rain && this.ctx)
      this.rain.gain.setTargetAtTime(inside ? 0.32 : 0.71, this.ctx.currentTime, 0.4);
  }
  ambient(walking: boolean, x: number, z: number, yaw: number) {
    const c = this.ctx;
    if (!c || !this.inside) return;
    this.breath?.playbackRate.setTargetAtTime(
      (walking ? 1.05 : 0.86) + (this.haunted ? 0.15 : 0),
      c.currentTime,
      0.4,
    );
    this.lungs?.gain.setTargetAtTime(
      (walking ? 0.57 : 0.41) + (this.haunted ? 0.18 : 0),
      c.currentTime,
      0.35,
    );
    this.rain?.gain.setTargetAtTime(0.31 + Math.max(0, -z) * 0.11, c.currentTime, 0.33);
    const l = c.listener;
    if (l.positionX) {
      l.positionX.value = x;
      l.positionZ.value = z;
      l.positionY.value = 1.56;
      l.forwardX.value = -Math.sin(yaw);
      l.forwardZ.value = -Math.cos(yaw);
    }
  }
  foot(x?: number, z = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this.boots) return;
    const src = ctx.createBufferSource();
    src.buffer = this.boots;
    const g = ctx.createGain();
    src.playbackRate.value = (x == null ? 0.91 : 0.73) + Math.random() * 0.11;
    const offsets = [0.902, 1.71, 2.52, 3.35, 4.2, 5.04];
    g.gain.value = x == null ? 0.47 : 1.04;
    g.gain.setTargetAtTime(0.0001, ctx.currentTime + 0.35, 0.05);
    src.connect(g);
    if (x != null) {
      const pan = ctx.createPanner();
      pan.panningModel = 'HRTF';
      pan.refDistance = 2.8;
      pan.setPosition(x, 0, z);
      g.connect(pan).connect(this.bus);
    } else g.connect(this.bus);
    if (this.echo) g.connect(this.echo);
    src.start(0, offsets[Math.floor(Math.random() * offsets.length)]!, 0.56);
  }
  haunt(tracks?: { position: { x: number; z: number }; visible: boolean }[]) {
    this.haunted = true;
    for (let i = 0; i < (tracks?.length ?? 7); i++)
      this.timers.push(
        window.setTimeout(
          () => {
            const track = tracks?.[i];
            if (track) {
              track.visible = true;
              this.foot(track.position.x, track.position.z);
            } else this.foot(3 - i, Math.sin(i * 0.48) * 1.3);
          },
          350 + i * 548,
        ),
      );
  }
  tone(hz = 730, duration = 0.08, volume = 0.07, delay = 0) {
    if (!this.ctx || !this.bus) return;
    const osc = this.ctx.createOscillator(),
      g = this.ctx.createGain();
    const t = this.ctx.currentTime + delay;
    osc.frequency.value = hz;
    g.gain.setValueAtTime(0.00001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.00001, t + duration);
    osc.connect(g).connect(this.bus);
    if (this.echo) g.connect(this.echo);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }
  click() {
    this.tone(795);
    this.tone(216, 0.15, 0.13, 0.017);
  }
  unlock() {
    this.tone(138, 0.4, 0.19);
    this.tone(64, 1.5, 0.19, 0.175);
    this.tone(410, 0.9, 0.085, 0.131);
  }
  play() {
    // A scratch comes round once per revolution on a 78 rpm disc.
    const ctx = this.ctx;
    if (ctx && this.bus) {
      const crackle = ctx.createBuffer(1, Math.floor((ctx.sampleRate * 60) / 78), ctx.sampleRate);
      const samples = crackle.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const level = i < 90 ? 0.29 : Math.random() < 0.001 ? 0.15 : 0.012;
        samples[i] = (Math.random() * 2 - 1) * level;
      }
      const groove = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        fade = ctx.createGain();
      groove.buffer = crackle;
      groove.loop = true;
      filter.frequency.value = 3100;
      fade.gain.setTargetAtTime(0, ctx.currentTime + 3.89, 0.12);
      groove.connect(filter).connect(fade).connect(this.bus);
      groove.start();
      groove.stop(ctx.currentTime + 4.4);
    }
    for (let i = 0; i < 4; i++) {
      this.tone(116, 0.65, 0.225, i * 0.87 + 0.3);
      this.tone(265, 0.23, 0.09, i * 0.87 + 0.325);
    }
    this.tone(171, 5, 0.045, 3.91);
    this.tone(175, 4.81, 0.034, 3.91);
  }
}
