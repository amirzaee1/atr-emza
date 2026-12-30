'use strict';
/* صدا: یک آهنگ آرام که با اولین لمس شروع می‌شود (فایلش از قبل آمده)، و یک «تینگ» بلور برای هر انتخاب. */
const Sound = (() => {
  const btn = document.getElementById('mute'), LOOP = 48, HEAD = .5; // آهنگ در فایل کمی بیشتر از یک دور است تا سر حلقه درز نداشته باشد
  let ac, out, song, tune, on = true; try { on = localStorage.getItem('atr-sound') !== 'off' } catch {}
  const paint = () => btn.setAttribute('aria-pressed', on);
  const bring = () => tune ||= fetch('sound/aram.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer() });
  function wake() {
    if (!on) return; const C = self.AudioContext || self.webkitAudioContext; if (!C) return;
    if (!ac) { try { navigator.audioSession.type = 'playback' } catch {} /* آیفون وقتی روی بی‌صداست این صدا را می‌بندد، ولی صدای فیلم را نه */ ac = new C(); out = ac.createGain(); out.gain.value = 1.8; out.connect(ac.destination) }
    if (!song) { song = true;
      bring().then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => {
        song = ac.createBufferSource(); song.buffer = b; song.loop = true; song.loopStart = HEAD; song.loopEnd = HEAD + LOOP; const g = ac.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(1.6, ac.currentTime + 1.5); song.connect(g).connect(out); song.start(0, HEAD);
      }).catch(() => { song = tune = null });
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  /* بلور: چند هماهنگِ ناهم‌ضریب با محو شدن بلند؛ همیشه از گام خود آهنگ */
  const NOTE = [1174.66, 1318.51, 1479.98, 1760, 1975.53, 2349.32];
  function ting(i = 0, v = 1) {
    if (!on) return; wake(); if (!ac) return; const t = ac.currentTime + .01, f = NOTE[i % NOTE.length];
    [[1, .030, 1.9], [2.76, .010, 1.0], [5.40, .004, .45], [1.003, .016, 2.3]].forEach(([m, a, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * v, t + .006); g.gain.exponentialRampToValueAtTime(1e-5, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05);
    });
  }
  /* پیس: هوای تیز که در یک‌پنجم ثانیه می‌زند و آرام می‌خوابد، با یک تقِ خیلی ریز دکمه */
  let hiss; function pis(v = 1) {
    if (!on) return; wake(); if (!ac) return; const t = ac.currentTime + .01, n = ac.sampleRate;
    if (!hiss) { hiss = ac.createBuffer(1, n * .7, n); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
    [['bandpass', 6800, .7, .060, .20], ['highpass', 9500, .5, .022, .34], ['bandpass', 2100, .8, .014, .12]].forEach(([type, f, q, a, d]) => {
      const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f * .72, t + .5);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * v, t + .018); g.gain.setValueAtTime(a * v, t + .15); g.gain.setTargetAtTime(0, t + .15, d / 3); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + .69);
    });
  }
  btn.addEventListener('click', () => { on = !on; try { localStorage.setItem('atr-sound', on ? 'on' : 'off') } catch {} paint(); if (on) wake(); else ac?.suspend() });
  addEventListener('click', e => { if (!btn.contains(e.target)) wake() }, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume().catch(() => {}) });
  if (document.readyState === 'complete') on && bring().catch(() => {}); else addEventListener('load', () => { on && bring().catch(() => { tune = null }) });
  paint(); return {ting, pis, wake, get state() { return ac?.state }, get song() { return !!song?.buffer }};
})();
