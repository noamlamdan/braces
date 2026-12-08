// Brace Yeti's teeth: the kid is the orthodontist. Every step can be done well or badly, and it shows later:
//   glue (hold, let go when the dab fills the ring)  ->  place (drag the bracket to the middle of the tooth)  ->
//   blue light (hold on each bracket until the ring is full)  ->  wire (drag it through; it springs out of a crooked
//   bracket, which then has to be straightened)  ->  bands (pick a colour, tap each bracket)  ->  the bite test:
//   pick a food. Harder food is worth more, but it pops off any bracket with too little glue or soft glue.
// Popped brackets are simply put on again. Nothing ends the game.
// ROUND ONE, a playable test: the four front top teeth, big targets, no clock, no recorded voice yet (the words show).
import { Text } from '../vendor/pixi.min.mjs';
import {
  Container, Graphics, Sprite, Texture, Circle, COL, E, stage, defineScreen, go, drag, endDrag, invite, punch, shake,
  sfx, puff, sparkle, confetti, rnd, captions,
} from './engine.js';
import { makeButton } from './art.js';
import { BTN, homeButton } from './braces_ui.js';
import { t as tr } from './lang.js';

const hex = s => parseInt(s.slice(1), 16);
let MOUTH = null, FACE = null;
export async function loadBraces() {
  MOUTH = await (await fetch('art/mouth.json')).json();
  FACE = await new Promise(res => { const im = new Image(); im.onload = () => res(Texture.from(im)); im.src = 'art/face_full.png'; });
}

const FOODS = [
  { key: 'banana', name: 'Banana', times: 1, need: 0.3, col: 0xf6d94a, say: 'Soft and easy.' },
  { key: 'apple', name: 'Apple', times: 2, need: 0.55, col: 0xe8503f, say: 'Crunchy! Worth double.' },
  { key: 'carrot', name: 'Carrot', times: 3, need: 0.78, col: 0xf58a1f, say: 'Very hard! Worth triple, if every bracket holds.' },
];
const BANDS = ['PINK', 'CORAL', 'TEAL', 'BLACK', 'CLEAR'];
// The foods, drawn: flat shapes in the house style, about 100 units across, centred on 0,0.
const FOOD_ART = {
  banana(g) {
    g.moveTo(-52, -18).quadraticCurveTo(-8, 44, 50, -6).quadraticCurveTo(56, -14, 48, -22).quadraticCurveTo(-4, 14, -40, -30).quadraticCurveTo(-54, -32, -52, -18).fill(0xf6d94a);
    g.roundRect(-58, -36, 14, 12, 4).fill(0x8a6a3a); g.circle(50, -14, 5).fill(0x8a6a3a);
  },
  apple(g) {
    g.circle(-16, 6, 34).fill(0xe8503f); g.circle(16, 6, 34).fill(0xe8503f); g.ellipse(0, 16, 30, 28).fill(0xe8503f);
    g.roundRect(-3, -42, 6, 20, 3).fill(0x8a6a3a);
    g.moveTo(3, -34).quadraticCurveTo(22, -52, 36, -34).quadraticCurveTo(20, -24, 3, -34).fill(0x6fcc94);
  },
  carrot(g) {
    g.moveTo(-48, -8).quadraticCurveTo(-52, 14, -30, 16).lineTo(52, 2).quadraticCurveTo(58, -2, 50, -6).lineTo(-30, -20).quadraticCurveTo(-46, -22, -48, -8).fill(0xf58a1f);
    for (const [x, y, r] of [[-56, -22, -0.5], [-62, -6, 0], [-56, 12, 0.5]]) { const leaf = new Graphics().ellipse(0, 0, 16, 7).fill(0x6fcc94); leaf.position.set(x, y); leaf.rotation = r; g.addChild(leaf); }
  },
};
const foodPic = key => { const g = new Graphics(); FOOD_ART[key](g); return g; };

// Rounds: 1 = the four front top teeth, 2 = six, 3 = the whole top row; the targets get tighter each round.
const ROUNDS = [
  { teeth: [2, 3, 4, 5], glue: 0.55, place: 0.36 },
  { teeth: [1, 2, 3, 4, 5, 6], glue: 0.45, place: 0.31 },
  { teeth: [0, 1, 2, 3, 4, 5, 6, 7], glue: 0.38, place: 0.27 },
];
defineScreen('braces', ({ view, tl, opts }) => {
  const round = Math.min(ROUNDS.length, Math.max(1, (opts && opts.round) || 1)), R = ROUNDS[round - 1];
  const { cx } = stage;
  const C = Object.fromEntries(Object.entries(MOUTH.cols).map(([k, v]) => [k, hex(v)]));
  // Yeti's whole, friendly face is on screen (hair, brows, eyes, cheeks), the same face as everywhere else.
  // His open mouth keeps its true size and place on the face (it stays inside the face); the whole head is simply shown bigger.
  const K = MOUTH.scale, FZ = 1.28, MZ = 0.86, U = MOUTH.ZS * K * FZ * MZ;      // one mouth unit in stage units
  const F = MOUTH.face, EYES = { x: cx - 210, y: 212 };           // where his eye line sits
  const MID = { x: EYES.x, y: EYES.y + F.mouthBelowEyes * K * FZ - 34 };      // the middle of the mouth
  const mcy = (MOUTH.MY0 + MOUTH.MY1) / 2;
  const P = (x, y) => ({ x: MID.x + (x - MOUTH.MCX) * U, y: MID.y + (y - mcy) * U });
  captions.set(true, false);
  const cap = document.getElementById('cap');
  const say = words => { cap.textContent = tr(words); cap.classList.add('on'); };

  // ---------- the picture: Yeti's face, his held-open mouth, the teeth ----------
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(C.BG));
  const face = view.addChild(new Sprite(FACE));
  const fs = (F.imgW / FACE.width) * K * FZ;
  face.scale.set(fs);
  face.position.set(EYES.x - F.eyeX * K * FZ, EYES.y - F.eyeY * K * FZ);
  // his eyes: the same plain black circles, and they blink now and then
  const eyes = view.addChild(new Graphics());
  const eu = F.FS * K * FZ;
  // friendly eyes, as in the movie's close-up: round, with a white highlight (a big one up left, a small one down right)
  const drawEyes = shut => {
    eyes.clear();
    for (const ex of F.eyes) {
      const x = EYES.x + ex * eu, r = F.eyeR * eu, y = EYES.y;
      if (shut === 'glad') { eyes.arc(x, y + r * 0.3, r * 0.78, Math.PI, 0).stroke({ width: r * 0.33, color: 0x030405, cap: 'round' }); continue; }      // content: an upside-down half circle
      if (shut) { eyes.moveTo(x - r, y).quadraticCurveTo(x, y + r * 0.9, x + r, y).stroke({ width: r * 0.42, color: 0x030405, cap: 'round' }); continue; }
      eyes.circle(x, y, r).fill(0x030405);
      eyes.circle(x - r * 0.32, y - r * 0.34, r * 0.27).fill(0xffffff);      // one highlight per eye
    }
  };
  drawEyes(false);
  // his eyes are open and he blinks now and then at uneven times; they shut in happy arcs only while something is done to him (the blue light shining)
  let eyeMode = '', gladHold = false, blinkAt = 2.5, blinkEnd = 0;
  tl.every((dt, time) => {
    if (time > blinkAt) { blinkEnd = time + 0.15; blinkAt = time + 2.2 + Math.random() * 5.5; }
    const m = gladHold ? 'glad' : time < blinkEnd ? 'blink' : 'open';
    if (m !== eyeMode) { eyeMode = m; drawEyes(m === 'glad' ? 'glad' : m === 'blink'); }
  });
  const mouth = view.addChild(new Container());
  const box = { x: MOUTH.MCX - MOUTH.MW / 2, y: MOUTH.MY0, w: MOUTH.MW, h: MOUTH.MY1 - MOUTH.MY0 };
  const tl0 = P(box.x, box.y);
  // the same held-open mouth as the movie's: a big grin. Each row of teeth runs along a smile line (its ends higher than its middle);
  // the top lip follows the upper row close above the gum line, the bottom lip is one deep round curve from corner to corner.
  const arc = (x, K) => -K * ((x - MOUTH.MCX) / 540) ** 2, arcTurn = (x, K) => Math.atan(-2 * K * (x - MOUTH.MCX) / (540 * 540));
  const lipsAt = px => {
    const rt = MOUTH.RT, d = Math.min(px - box.x, box.x + box.w - px), v = Math.min(1, Math.abs(2 * (px - box.x) / box.w - 1));
    const dyt = d < rt ? rt - Math.sqrt(Math.max(0, rt * rt - (rt - d) ** 2)) : 0;
    const yt = box.y + dyt - MOUTH.UARC * v * v, yc = box.y + rt - MOUTH.UARC;
    return [yt, Math.max(yt, yc + (box.y + box.h - 26 - yc) * (1 - v ** MOUTH.LIPN) ** (1 / MOUTH.LIPN))];
  };
  const lips = [];
  { const N = 60, top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const px = box.x + (i / N) * box.w, [yt, yb] = lipsAt(px), a = P(px, yt), c = P(px, yb);
      top.push(a.x, a.y); bot.unshift(c.x, c.y);
    }
    lips.push(...top, ...bot); }
  // the cheek holder's clear lip guards, the same as the movie's: one hooked round each side of the mouth, behind the lips' edge
  { const MINT = C.MINT ?? 0xa7e3db, gap = box.w * 0.2;
    const guard = mouth.addChild(new Graphics().poly(lips).stroke({ width: 92 * U, color: MINT, join: 'round' }));
    const gm = mouth.addChild(new Graphics());
    for (const sd of [-1, 1]) {
      const a = P(sd < 0 ? box.x - 200 : MOUTH.MCX + gap, box.y - 200);
      gm.rect(a.x, a.y, (200 + box.w / 2 - gap) * U, (box.h + 400) * U).fill(0xffffff);
    }
    guard.mask = gm;
    const ends = mouth.addChild(new Graphics());
    for (const sd of [-1, 1]) {
      const gx = MOUTH.MCX + sd * (box.w / 2 - gap), [gt, gb] = lipsAt(gx), t = P(gx, gt - 24), b = P(gx, gb + 24);
      ends.circle(t.x, t.y, 22 * U).fill(MINT).circle(b.x, b.y, 22 * U).fill(MINT);
    } }
  const hole = new Graphics().poly(lips).fill(C.INK);
  mouth.addChild(hole);
  const inner = mouth.addChild(new Container());
  const mask = mouth.addChild(new Graphics().poly(lips).fill(0xffffff));
  inner.mask = mask;
  const tongue = inner.addChild(new Graphics().ellipse(P(MOUTH.MCX, 0).x, P(0, mcy + 150).y, 300 * U, 120 * U).fill(C.PINK_D));
  const lower = inner.addChild(new Container());                 // the bottom row: it comes up for the bite
  const upper = inner.addChild(new Container());
  const teeth = [];
  const drawTooth = (g, w, h, up) => {
    const r = Math.min(w * 0.42, 44 * U);
    if (up) g.roundRect(-w / 2, -h / 2 - 60 * U, w, h + 60 * U, r).fill(0xffffff);
    else g.roundRect(-w / 2, -h / 2, w, h + 60 * U, r).fill(0xffffff);
  };
  MOUTH.UP.forEach(([x, w, h], i) => {
    const [dx, dy, a] = MOUTH.UOFF[i];
    const ax = MOUTH.MCX + x, p = P(ax + dx, MOUTH.UGUM + h / 2 + dy + arc(ax, MOUTH.UARC)), turn = arcTurn(ax, MOUTH.UARC);
    const g = upper.addChild(new Graphics());
    drawTooth(g, w * 0.9 * U, h * U, true); g.position.set(p.x, p.y); g.rotation = a * Math.PI / 180 + turn;
    teeth.push({ i, g, w: w * 0.9 * U, h: h * U, turn, home: P(ax, MOUTH.UGUM + h / 2 + arc(ax, MOUTH.UARC)), slot: { x: p.x, y: p.y + 0.08 * h * U } });
  });
  MOUTH.LO.forEach(([x, w, h], i) => {
    const [dx, dy, a] = MOUTH.LOFF[i];
    const ax = MOUTH.MCX + x, p = P(ax + dx, MOUTH.LGUM - h / 2 + dy + arc(ax, MOUTH.LARC));
    const g = lower.addChild(new Graphics());
    drawTooth(g, w * 0.9 * U, h * U, false); g.position.set(p.x, p.y); g.rotation = a * Math.PI / 180 + arcTurn(ax, MOUTH.LARC);
  });
  { const up = [], lo = [];                                       // the gums follow the rows
    for (let i = 0; i <= 40; i++) {
      const px = box.x - 100 + (i / 40) * (box.w + 200), a = P(px, MOUTH.UGUM + 30 + arc(px, MOUTH.UARC)), c = P(px, MOUTH.LGUM - 30 + arc(px, MOUTH.LARC));
      up.push(a.x, a.y); lo.push(c.x, c.y);
    }
    const x0 = P(box.x - 100, 0).x, x1 = P(box.x + box.w + 100, 0).x;
    upper.addChild(new Graphics().poly([x0, tl0.y - 400 * U, ...up, x1, tl0.y - 400 * U]).fill(C.PINK));
    lower.addChild(new Graphics().poly([x0, P(0, MOUTH.LGUM).y + 500 * U, ...lo, x1, P(0, MOUTH.LGUM).y + 500 * U]).fill(C.PINK)); }
  // the cheek holder: two guards and the bow
  const hold = view.addChild(new Graphics());
  hold.moveTo(tl0.x - 70 * U, MID.y).bezierCurveTo(tl0.x - 70 * U, MID.y + (box.h / 2 + 330) * U, tl0.x + (box.w + 70) * U, MID.y + (box.h / 2 + 330) * U, tl0.x + (box.w + 70) * U, MID.y).stroke({ width: 26 * U, color: C.TEAL, cap: 'round' });
  for (const sd of [-1, 1]) hold.roundRect(MID.x + sd * (box.w / 2 + 40) * U - 66 * U, MID.y - 40 * U, 132 * U, 80 * U, 36 * U).fill(C.TEAL);
  const wires = view.addChild(new Graphics());                   // under the brackets' wings and bands
  const layer = view.addChild(new Container());                  // brackets
  const ui = view.addChild(new Container());
  homeButton(tl, ui);

  // ---------- a bracket ----------
  function makeBracket() {
    const c = new Container(), s = U;
    c.glue = c.addChild(new Graphics());
    c.addChild(new Graphics().roundRect(-30 * s, -30 * s, 60 * s, 60 * s, 9 * s).fill(C.PAD));
    c.band = c.addChild(new Graphics());
    const w = c.addChild(new Graphics());
    for (const x0 of [-26, 4]) for (const y0 of [-26, 6.5]) {
      w.roundRect(x0 * s, y0 * s, 22 * s, 19.5 * s, 4.5 * s).fill(C.WING_D);
      w.roundRect(x0 * s, y0 * s, 22 * s, 16 * s, 4.5 * s).fill(C.WING);
    }
    c.ring = c.addChild(new Graphics());
    c.q = { glue: 0, place: 0, light: 0 }; c.first = true;
    return c;
  }
  const setBand = (b, col) => { b.band.clear().roundRect(-37 * U, -16.5 * U, 74 * U, 33 * U, 15 * U).stroke({ width: 6.5 * U, color: col }); };
  const tip = (words, p, col = C.INK) => {                       // a word that pops up and floats away
    const t = ui.addChild(new Text({ text: tr(words), style: { fontFamily: 'Comfortaa, Nunito, sans-serif', fontWeight: '700', fontSize: 40, fill: col } }));
    t.anchor.set(0.5); t.position.set(p.x, p.y - 70);
    tl.tween(t, { y: p.y - 130, alpha: 0 }, 1.1, E.in).then(() => { if (!t.destroyed) t.destroy(); });
  };
  // a "touch here" ring that reads on Yeti's white fur as well as on colour: a soft dark ring under the white one
  const hint = (x, y, r, color = 0xffffff) => {
    const d = invite(tl, ui, x, y, r + 3, C.INK), w = invite(tl, ui, x, y, r, color);
    d.g.alpha = 0.35;
    return { g: w.g, stop() { d.stop(); w.stop(); }, set visible(v) { d.g.visible = v; w.g.visible = v; } };
  };
  const target = (x, y, r) => ui.addChild(new Graphics().circle(x, y, r).stroke({ width: 9, color: C.INK, alpha: 0.28 }).circle(x, y, r).stroke({ width: 5, color: 0xffffff, alpha: 0.95 }));
  const next = () => new Promise(res => { resume = res; });
  let resume = null;
  const ACTIVE = R.teeth;
  const TRAY = { x: MID.x + 600, y: MID.y - 60 * U };
  const score = { held: 0, popped: 0, food: null };

  // ---------- step 1 and 2: glue, then place ----------
  async function glueAndPlace(tooth) {
    const b = layer.addChild(makeBracket());
    tooth.b = b; b.tooth = tooth;
    b.position.set(TRAY.x, TRAY.y); b.scale.set(0);
    await tl.tween(b, { s: 1.7 }, 0.3, E.outBack);
    say('Hold the bracket to squeeze on the glue. Let go when the dab fills the ring.');
    const RT = 36 * U * 1.25;                                    // the right size of dab
    const ring = target(TRAY.x, TRAY.y, RT * 1.7);
    const inv = hint(TRAY.x, TRAY.y, 80);
    b.eventMode = 'static'; b.cursor = 'pointer'; b.hitArea = new Circle(0, 0, 60);
    let r = 0;
    for (;;) {                                                   // until some glue is on
      r = 0;
      await new Promise(res => {
        let off = null;
        b.once('pointerdown', e => {
          inv.visible = false;
          off = tl.every(dt => { r = Math.min(r + dt * RT * 0.75, RT * 1.9); b.glue.clear().circle(0, 0, r).fill(C.YEL); if (Math.random() < 0.3) sfx.slurp(Math.min(1, r / RT)); });
          drag(e, { move() {}, end() { off(); res(); } });
        });
      });
      if (r > RT * 0.15) break;
      b.glue.clear(); inv.visible = true;
    }
    inv.stop(); ring.destroy();
    const k = r / RT;
    b.q.glue = Math.max(0, 1 - Math.abs(k - 1) / R.glue);
    tip(k < 0.75 ? 'A bit little' : k > 1.3 ? 'Too much!' : 'Just right!', TRAY, k < 0.75 || k > 1.3 ? C.PINK_D : C.TEAL);
    if (k > 1.3) b.q.glue = Math.max(b.q.glue, 0.45);            // too much still holds; it just squishes out
    // place it
    say('Now drag it to the middle of the tooth.');
    const tr = target(tooth.slot.x, tooth.slot.y, 34 * U);
    const inv2 = hint(tooth.slot.x, tooth.slot.y, 46);
    await placeDrag(b, tooth, true);
    tr.destroy(); inv2.stop();
  }
  function placeDrag(b, tooth, fromTray) {
    return new Promise(res => {
      const arm = () => b.once('pointerdown', e => {
        sfx.lift();
        tl.tween(b, { s: 1.15 }, 0.15);
        drag(e, {
          move(p) { b.position.set(p.x, p.y - 30); },
          end() {
            const d = Math.hypot(b.x - tooth.slot.x, b.y - tooth.slot.y);
            if (d > tooth.w * 0.62) {                             // not on the tooth: back it goes
              sfx.boing();
              tl.tween(b, fromTray ? { x: TRAY.x, y: TRAY.y, s: 1.7 } : { x: b.was.x, y: b.was.y, s: 1 }, 0.3, E.outBack); arm(); return;
            }
            b.q.place = Math.max(0, 1 - d / (tooth.w * R.place));
            b.glue.clear().circle(0, 0, 33 * U).fill(C.YEL);
            b.was = { x: b.x, y: b.y };
            tl.tween(b, { s: 1 }, 0.2, E.outBack); sfx.clunk(); punch(tl, tooth.g, 0.05);
            tip(b.q.place > 0.75 ? 'Right in the middle!' : b.q.place > 0.45 ? 'Close' : 'Crooked', tooth.slot, b.q.place > 0.45 ? C.TEAL : C.PINK_D);
            b.eventMode = 'none'; res();
          },
        });
      });
      b.eventMode = 'static'; arm();
    });
  }

  // ---------- step 3: the blue light ----------
  // The kid picks up the curing light and holds its tip on each bracket, the way an orthodontist does, until the ring is full.
  // Taking it away early leaves that bracket's glue soft.
  function light(list) {
    say('Pick up the blue light and hold its tip on each bracket until the ring is full. That makes the glue hard.');
    return new Promise(res => {
      const BLUE = 0x3f9be0, REACH = 46 * U;
      const tool = ui.addChild(new Container());
      const glow = tool.addChild(new Graphics().circle(0, 0, 30).fill({ color: BLUE, alpha: 0.4 }));
      glow.visible = false;
      tool.addChild(new Graphics().moveTo(0, 0).lineTo(30, -30).stroke({ width: 13, color: 0x9aa3ad, cap: 'round' }).circle(0, 0, 9).fill(BLUE));
      const body = tool.addChild(new Graphics().roundRect(-20, -170, 40, 170, 18).fill(0x5ea5c9).roundRect(-20, -70, 40, 50, 10).fill(C.PINK));
      body.position.set(30, -30); body.rotation = Math.PI / 4;
      const home = { x: TRAY.x + 10, y: TRAY.y + 40 };
      tool.position.set(home.x, home.y); tool.scale.set(0);
      tl.tween(tool, { s: 1 }, 0.3, E.outBack);
      tool.eventMode = 'static'; tool.cursor = 'pointer'; tool.hitArea = new Circle(60, -60, 120);
      const inv = hint(home.x + 50, home.y - 50, 70);
      const pending = new Set(list); let held = false, cur = null;
      for (const t of list) t.b.p = 0;
      const finish = (t, full) => {
        const b = t.b; pending.delete(t); cur = null;
        b.q.light = full ? 1 : b.p; b.ring.clear(); b.glue.clear();
        if (full) { sparkle({ x: b.x, y: b.y }, [0xffffff, BLUE], 6, 60); sfx.plink(3); }
        else { tip('Still soft', b, C.PINK_D); sfx.hm(); }
        if (!pending.size) { gladHold = false; off(); endDrag(); tool.eventMode = 'none'; tl.tween(tool, { s: 0 }, 0.25, E.in).then(() => { if (!tool.destroyed) tool.destroy(); }); res(); }
      };
      const off = tl.every(dt => {
        gladHold = glow.visible;                                 // Yeti shuts his eyes, content, while the bright light shines
        if (!held) { glow.visible = false; return; }
        let near = null;
        for (const t of pending) if (Math.hypot(tool.x - t.b.x, tool.y - t.b.y) < REACH) near = t;
        if (cur && near !== cur) { if (cur.b.p > 0.08) finish(cur, false); else { cur.b.ring.clear(); cur.b.p = 0; cur = null; } }
        if (!near) { glow.visible = false; return; }
        cur = near; glow.visible = true; glow.alpha = 0.7 + 0.3 * Math.sin(tl.time * 20);
        const b = cur.b; b.p = Math.min(1, b.p + dt / 1.5);
        b.ring.clear().circle(0, 0, 46 * U).fill({ color: BLUE, alpha: 0.25 }).arc(0, 0, 50 * U, -Math.PI / 2, -Math.PI / 2 + b.p * Math.PI * 2).stroke({ width: 8, color: BLUE, cap: 'round' });
        if (b.p >= 1) finish(cur, true);
      });
      tool.on('pointerdown', e => {
        inv.stop(); held = true; sfx.lift();
        drag(e, {
          move(p) { tool.position.set(p.x - 30, p.y + 30); },
          end() {
            held = false;
            if (cur && cur.b.p > 0.08) finish(cur, false); else if (cur) { cur.b.ring.clear(); cur.b.p = 0; cur = null; }
            if (pending.size && !tool.destroyed) tl.tween(tool, { x: home.x, y: home.y }, 0.25, E.outBack);
          },
        });
      });
    });
  }

  // ---------- step 4: the wire ----------
  const row = () => ACTIVE.map(i => teeth[i]).filter(t => t.b).sort((a, b) => b.b.x - a.b.x);    // right to left, the way the wire goes in
  function drawWire(upTo, hx, hy) {
    wires.clear();
    const r = row(), x0 = MID.x + (box.w / 2 + 300) * U, y0 = r.length ? r[0].b.y : MID.y;
    wires.moveTo(x0, y0);
    r.slice(0, upTo).forEach(t => wires.lineTo(t.b.x, t.b.y));
    if (hx !== undefined) wires.lineTo(hx, hy);
    wires.stroke({ width: 9 * U * 1.4, color: C.WIRE_C, cap: 'round', join: 'round' });
  }
  async function wire() {
    say('Drag the wire through every bracket.');
    let through = 0;
    const h = ui.addChild(new Graphics().circle(0, 0, 22).fill(0xffffff).circle(0, 0, 30).stroke({ width: 5, color: C.INK, alpha: 0.3 }));
    const start = () => ({ x: (through ? row()[through - 1].b.x : MID.x + (box.w / 2 + 120) * U) - (through ? 0 : 0), y: row()[Math.min(through, row().length - 1)].b.y });
    for (;;) {
      const r = row();
      if (through >= r.length) break;
      const s0 = start(); h.position.set(s0.x - (through ? 30 : 0), s0.y); h.visible = true; drawWire(through, h.x, h.y);
      const inv = hint(h.x, h.y, 50);
      h.eventMode = 'static'; h.hitArea = new Circle(0, 0, 60);
      const bad = await new Promise(res => {
        h.once('pointerdown', e => {
          inv.stop();
          drag(e, {
            move(p) {
              if (h.destroyed || h.eventMode === 'none') return;
              h.position.set(Math.min(p.x, s0.x), r[through] ? r[through].b.y + (p.y - r[through].b.y) * 0.15 : p.y);
              while (through < r.length && h.x <= r[through].b.x) {
                if (r[through].b.q.place < 0.5) { h.eventMode = 'none'; endDrag(); res(r[through]); return; }
                through++; sfx.plink(through);
              }
              drawWire(through, h.x, h.y);
              if (through >= r.length) { h.eventMode = 'none'; endDrag(); res(null); }
            },
            end() { res(undefined); },
          });
        });
      });
      h.eventMode = 'none';
      if (bad) {                                                 // the wire springs out of a crooked bracket
        sfx.boing(); shake(5, 0.2); drawWire(through); h.visible = false;
        say('Boing! The wire will not sit in a crooked bracket. Drag that bracket to the middle of its tooth.');
        bad.b.first = false;
        const tr = target(bad.slot.x, bad.slot.y, 34 * U);
        const inv2 = hint(bad.b.x, bad.b.y, 50);
        bad.b.hitArea = new Circle(0, 0, 60);
        await placeDrag(bad.b, bad, false);
        bad.b.glue.clear(); bad.b.q.place = Math.max(bad.b.q.place, 0.5);
        tr.destroy(); inv2.stop();
        say('Now the wire again.');
      }
    }
    h.destroy(); drawWire(row().length);
    const r = row(), last = r[r.length - 1];
    wires.moveTo(last.b.x, last.b.y).lineTo(last.b.x - 60 * U, last.b.y).stroke({ width: 9 * U * 1.4, color: C.WIRE_C, cap: 'round' });
    sfx.chime();
  }

  // ---------- step 5: the bands ----------
  async function bands() {
    say('Pick a colour, then tap each bracket to snap its band on.');
    let col = C.PINK;
    const sw = BANDS.map((k, n) => {
      const g = ui.addChild(new Graphics().circle(0, 0, 30).stroke({ width: 16, color: C[k] }));
      g.position.set(TRAY.x + 6, MID.y - 150 + n * 92); g.eventMode = 'static'; g.cursor = 'pointer'; g.hitArea = new Circle(0, 0, 46);
      g.on('pointertap', () => { col = C[k]; sfx.tap(); sw.forEach(o => o.scale.set(o === g ? 1.25 : 1)); });
      return g;
    });
    sw[0].scale.set(1.25);
    await Promise.all(row().map(t => new Promise(res => {
      const b = t.b; b.eventMode = 'static'; b.hitArea = new Circle(0, 0, 54);
      const inv = hint(b.x, b.y, 40);
      b.on('pointertap', () => {
        setBand(b, col); sfx.pop(1.2); punch(tl, b, 0.18);
        if (inv.g && !inv.g.destroyed) { inv.stop(); res(); }
      });
    })));
    await tl.wait(0.4);
    row().forEach(t => { t.b.eventMode = 'none'; });
    sw.forEach(g => g.destroy());
  }

  // ---------- step 6: the bite test ----------
  async function bite() {
    say('The bite test! What should Yeti bite? Harder food is worth more, but weak brackets pop off.');
    const pickFood = () => new Promise(res => {
      const bs = FOODS.map((f, n) => {
        const c = ui.addChild(new Container());
        c.addChild(new Graphics().circle(0, 8, 78).fill({ color: C.INK, alpha: 0.18 }).circle(0, 0, 78).fill(0xffffff).circle(0, 0, 78).stroke({ width: 5, color: C.INK, alpha: 0.25 }));
        const pic = c.addChild(foodPic(f.key)); pic.position.set(0, -12); pic.scale.set(0.82);
        const t = c.addChild(new Text({ text: `${tr(f.name)}  x${f.times}`, style: { fontFamily: 'Comfortaa, Nunito, sans-serif', fontWeight: '700', fontSize: 26, fill: C.INK } }));
        t.anchor.set(0.5); t.y = 50;
        c.position.set(TRAY.x, MID.y - 200 + n * 190); c.eventMode = 'static'; c.cursor = 'pointer'; c.hitArea = new Circle(0, 0, 90);
        c.on('pointertap', () => { sfx.pop(); bs.forEach(o => o.destroy()); res(f); });
        return c;
      });
    });
    const food = score.food || await pickFood();
    score.food = food;
    say(food.say);
    const chunk = inner.addChildAt(foodPic(food.key), 1);
    chunk.position.set(MID.x, MID.y + 20 * U); chunk.scale.set(2.6 * U);
    const up = 250 * U;
    await tl.tween(lower, { y: -up }, 0.22, E.in); sfx.clunk(0.8); shake(6, 0.2);
    chunk.scale.set(3.1 * U, 1.3 * U);
    await tl.tween(lower, { y: 0 }, 0.25, E.out);
    await tl.tween(lower, { y: -up }, 0.2, E.in); sfx.clunk(0.9); shake(6, 0.2);
    chunk.destroy();
    await tl.tween(lower, { y: 0 }, 0.3, E.out);
    const popped = row().filter(t => Math.min(t.b.q.glue, t.b.q.light) < food.need);
    for (const t of popped) {
      const b = t.b; sfx.pop(0.7); puff({ x: b.x, y: b.y }, 0xffffff, 6, 14);
      tip('Pop!', b, C.PINK_D);
      tl.tween(b, { x: b.x + rnd(-200, 200), y: b.y + 700, rotation: rnd(-4, 4), alpha: 0 }, 0.8, E.in).then(() => { if (!b.destroyed) b.destroy(); });
      t.b = null; t.redo = true;
      await tl.wait(0.25);
    }
    return popped;
  }

  window.__braces = { teeth, TRAY, ACTIVE, row, score, MID, U, box, FOODS, foodPic, ui, round };      // for testing
  // ---------- the round ----------
  (async () => {
    await tl.wait(0.5);
    if (round > 1) { say(`Round ${round}: ${ACTIVE.length} teeth this time, and the targets are smaller.`); await tl.wait(2.2); }
    const todo = ACTIVE.map(i => teeth[i]);
    if (/[?&]skip/.test(location.search)) for (const t of todo) {     // test shortcut: brackets already on, straight to the bands
      const b = layer.addChild(makeBracket()); t.b = b; b.tooth = t; b.position.set(t.slot.x, t.slot.y); b.q = { glue: 1, place: 1, light: 1 };
    } else {
      for (const t of todo) await glueAndPlace(t);
      await light(todo);
      await wire();
    }
    await bands();
    let popped = await bite(), tries = 0;
    score.popped = popped.length; score.held = todo.length - popped.length;
    while (popped.length && tries++ < 4) {
      say(popped.length === 1 ? 'Uh-oh, one bracket popped off! Put it on again: a good dab of glue, and a full blue light.' : `Uh-oh, ${popped.length} brackets popped off! Put them on again: a good dab of glue, and a full blue light.`);
      await tl.wait(1.2);
      for (const t of popped) await glueAndPlace(t);
      await light(popped);
      drawWire(row().length);
      popped.forEach(t => setBand(t.b, C.PINK));
      popped = await bite();
    }
    // the teeth slide straight
    say('Every bracket held. Watch the teeth line up!');
    await tl.wait(0.4);
    for (const t of teeth) {
      const d = { x: t.home.x - t.g.x, y: t.home.y - t.g.y };
      tl.tween(t.g, { x: t.home.x, y: t.home.y, rotation: t.turn }, 1.6, E.inOut);
      if (t.b) tl.tween(t.b, { x: t.b.x + d.x, y: t.home.y + 0.08 * t.h }, 1.6, E.inOut);
    }
    await tl.run(1.6, () => drawWire(row().length));
    try { localStorage.setItem('braces-game-done', '1'); } catch (e) {}      // all three done: home shows its three buttons small, with nothing calling for a tap
    confetti(); sfx.fanfare();
    const stars = score.popped === 0 ? 3 : score.held >= todo.length / 2 ? 2 : 1;
    const points = score.held * 10 * score.food.times;
    const board = ui.addChild(new Container());
    board.addChild(new Graphics().roundRect(-330, -142, 660, 300, 60).fill({ color: C.INK, alpha: 0.18 }).roundRect(-330, -150, 660, 300, 60).fill(0xffffff).roundRect(-330, -150, 660, 300, 60).stroke({ width: 5, color: C.INK, alpha: 0.25 }));
    for (let n = 0; n < 3; n++) {
      const s = board.addChild(new Graphics().star(0, 0, 5, 46, 22).fill(n < stars ? 0xffd21f : 0xe6e2ea));
      s.position.set(-120 + n * 120, -60);
    }
    const t = board.addChild(new Text({ text: `${points} points`, style: { fontFamily: 'Comfortaa, Nunito, sans-serif', fontWeight: '700', fontSize: 54, fill: C.INK } }));
    t.anchor.set(0.5); t.y = 40;
    const again = board.addChild(new Text({ text: tr(round < ROUNDS.length ? `Tap for round ${round + 1}` : 'Tap to play again'), style: { fontFamily: 'Comfortaa, Nunito, sans-serif', fontWeight: '700', fontSize: 30, fill: C.PINK_D } }));
    again.anchor.set(0.5); again.y = 105;
    board.position.set(cx, 330); board.scale.set(0);
    await tl.tween(board, { s: 1 }, 0.4, E.outBack);
    say(`Round ${round}: ${score.held} of ${todo.length} brackets held on the first bite. ${stars === 3 ? 'A perfect job!' : 'Try for three stars!'}`);
    board.eventMode = 'static'; board.cursor = 'pointer';
    board.on('pointertap', () => go('braces', { round: round < ROUNDS.length ? round + 1 : 1 }));
    const pz = ui.addChild(makeButton(tl, { ...BTN.puzzle, r: 60, onTap: () => go('puzzle') })); pz.position.set(cx + 470, 330);
  })();
  return {};
});
