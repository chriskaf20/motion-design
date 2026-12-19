/* FX showreel — one scene per effect family, 1080×1920, 30 fps, 33 s.
   Same contract as src/main.js: window.seek(t), window.DURATION, window.READY. */
(() => {
const W = 1080, H = 1920, DUR = 33;
const RENDER = new URLSearchParams(location.search).has('render');
const $ = (s) => document.querySelector(s);
const stage = $('#stage'), cam = $('#cam');
const C = [null, ...[...document.querySelectorAll('.clip')]];   // C[1]…C[11]

function build() {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  const flashOv = FX.overlay(stage);
  FX.prep(C.slice(2));                       // every clip but the first starts hidden

  // 1 · Title — pop-up characters, subtitle rise
  tl.set(C[1], { autoAlpha: 1 }, 0);
  FX.text.popUp(tl, $('#t1'), .25, { stagger: .05 });
  FX.text.rise(tl, $('#t1s'), .9);
  FX.kenBurns(tl, C[1].querySelector('.bg'), 0, 2.8, { to: 1.15 });

  // 2 · Whip pan in; stripes keep moving like footage
  FX.tr.whip(tl, C[1], C[2], 2.6, { cam });
  tl.fromTo('#b2', { backgroundPosition: '0px 0px' }, { backgroundPosition: '-1400px 0px', duration: 2.6, ease: 'none', immediateRender: false }, 2.4);

  // 3 · Zoom in
  FX.tr.zoom(tl, C[2], C[3], 4.8, { cam });
  tl.fromTo(C[3].querySelectorAll('.ring'), { scale: .8 }, { scale: 1.15, duration: 2.4, ease: 'sine.inOut', stagger: .1, immediateRender: false }, 4.8);

  // 4 · Spin
  FX.tr.spin(tl, C[3], C[4], 7.0, { cam });
  tl.fromTo('#b4', { rotation: 0 }, { rotation: 60, duration: 2.6, ease: 'none', immediateRender: false }, 6.8);

  // 5 · Glitch cut
  FX.tr.glitch(tl, C[4], C[5], 9.2, { cam });
  FX.rgbSplit(tl, C[5].querySelector('.big'), 10.2, { dur: .5, amount: 16 });

  // 6 · Flash cut + three beat hits (shake, punch, flash, RGB split)
  FX.tr.flash(tl, C[5], C[6], 11.6, { ov: flashOv });
  [12.25, 12.85, 13.45].forEach((b, i) => {
    FX.shake(tl, cam, b, { dur: .34, seed: 3 + i });
    FX.punch(tl, $('#t6'), b, { scale: 1.16 });
    FX.flash(tl, flashOv, b, { dur: .22, peak: .55 });
    FX.rgbSplit(tl, C[6], b, { dur: .3, amount: 22, seed: 9 + i });
  });

  // 7 · Speed ramp: "footage" = dot field + label, remapped through a CapCut-style custom curve
  FX.tr.push(tl, C[6], C[7], 14.4, { cam });
  const foot = gsap.timeline({ paused: true });
  foot.fromTo('#b7', { backgroundPosition: '0px 0px' }, { backgroundPosition: '0px 12000px', duration: 40, ease: 'none' }, 0)
      .fromTo('#b7', { rotation: -4 }, { rotation: 4, duration: 2, ease: 'sine.inOut', repeat: 19, yoyo: true }, 0);
  const hud = $('#speed-hud'), src = $('#speed-src');
  FX.speedRamp(tl, foot, 14.4, 4.0, [1, 6, 6, .25, .25, .25, 7, 7, .3, 1], (s, t) => {
    hud.textContent = '×' + s.toFixed(1); src.textContent = `source ${t.toFixed(2)} s`;
  });

  // 8 · Circle mask reveal, typewriter, karaoke captions
  FX.tr.circle(tl, C[7], C[8], 18.4, { y: '45%' });
  FX.text.typewriter(tl, $('#t8a'), 18.9, { cps: 16 });
  FX.text.karaoke(tl, $('#t8b'), 19.9, { wps: 2.4 });
  const cw = [...$('#t8b').querySelectorAll('span')];
  tl.from(cw, { opacity: 0, y: 30, duration: .35, stagger: 1 / 2.4 }, 19.8);

  // 9 · Dissolve into VHS look
  FX.tr.dissolve(tl, C[8], C[9], 22.9, { dur: .7 });
  FX.vhs(tl, C[9], stage, 22.9, 26.0);
  tl.fromTo(C[9].querySelector('.big'), { y: 20 }, { y: -20, duration: 3, ease: 'sine.inOut', immediateRender: false }, 23);

  // 10 · Whip (other direction) into the cinematic look: bars, light leak, grade
  FX.tr.whip(tl, C[9], C[10], 26.0, { cam, dir: -1 });
  FX.letterbox(tl, stage, 26.1, { bar: 300, out: 29.4 });
  FX.lightLeak(tl, stage, 26.6, { dur: 2.2 });
  FX.kenBurns(tl, '#b10', 26, 4, { to: 1.12, x: -40 });
  tl.set(C[10], { filter: 'saturate(1.15) contrast(1.06)' }, 26);
  FX.text.rise(tl, $('#t10'), 26.4);

  // 11 · End card
  FX.tr.zoom(tl, C[10], C[11], 30.0, { cam });
  FX.text.popUp(tl, $('#t11'), 30.3, { by: 'words', stagger: .12 });
  FX.text.rise(tl, $('#t11s'), 30.8);
  tl.to(stage, { opacity: 0, duration: .6, ease: 'power2.in' }, DUR - .6);

  // Global looks: grain over everything, vignette
  FX.vignette(stage, .5);
  FX.grain(tl, stage, 0, DUR, { opacity: .12 });

  tl.set({}, {}, DUR);
  return tl;
}

/* ───────── Startup (same contract as the main ad) ───────── */
const fit = () => {
  if (RENDER) return;
  const s = Math.min(innerWidth / W, innerHeight / H);
  Object.assign(stage.style, { transform: `scale(${s})`, left: (innerWidth - W * s) / 2 + 'px', top: (innerHeight - H * s) / 2 + 'px' });
};
fit(); addEventListener('resize', fit);

Promise.all(['300 30px Josefin', '400 30px Josefin', '600 30px Josefin', 'italic 600 100px Cormorant'].map(f => document.fonts.load(f)))
  .then(() => document.fonts.ready).then(() => {
    const tl = build();
    for (let t = 0; t <= DUR; t += 1 / 30) tl.seek(t, false);   // dry run → deterministic
    tl.seek(0, false);
    window.tl = tl;
    window.seek = (t) => { tl.seek(Math.min(t, DUR), false); };   // must return nothing (Playwright serializes results)
    window.DURATION = DUR;
    window.READY = true;
    if (!RENDER) { tl.play(); tl.eventCallback('onComplete', () => gsap.delayedCall(1, () => tl.restart()));
      addEventListener('keydown', e => { if (e.code === 'Space') tl.paused(!tl.paused()); }); }
  });
})();
