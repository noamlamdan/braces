// Getting braces: the home screen with its three big buttons (movie, puzzle, game), and the puzzle.
// The movie is its own page (movie/), because it stops for taps and drags; its home button comes back here.
import { Text } from '../vendor/pixi.min.mjs';
import { Container, Graphics, Circle, COL, E, stage, defineScreen, go, drag, punch, sfx, sparkle, confetti, captions, invite } from './engine.js';
import { makeButton } from './art.js';
import { BTN, homeButton } from './braces_ui.js';
import { t } from './lang.js';
const tr = t;

const BG = 0xf7ec45, INK = 0x3e2648, PINK = 0xf186b5, PINK_D = 0xdd5a9a, PAD = 0xaeb7c3, WING = 0xced5de, WING_D = 0x7f8999, WIRE = 0x7f8999, YEL = 0xf2e703;
const FONT = 'Comfortaa, Nunito, sans-serif';
const label = (text, size, fill = INK) => { const t = new Text({ text: tr(text), style: { fontFamily: FONT, fontWeight: '700', fontSize: size, fill, align: 'center' } }); t.anchor.set(0.5); return t; };
const cap = () => document.getElementById('cap');
const say = words => { captions.set(true, false); cap().textContent = t(words); cap().classList.add('on'); };

// ---------- home ----------
defineScreen('hub', ({ view, tl }) => {
  const { cx } = stage;
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(BG));
  cap().classList.remove('on');
  homeButton(tl, view);                           // always there, left of the CC button
  const title = view.addChild(label('Getting braces', 96)); title.position.set(cx, 190);
  const sub = view.addChild(label('Watch how braces work, build one, then try it on Yeti!', 34)); sub.position.set(cx, 290);
  const items = [['movie', 'Watch', () => { location.href = 'movie/'; }], ['puzzle', 'Puzzle', () => go('puzzle')], ['game', 'Play', () => go('braces', { round: 1 })]];
  items.forEach(([k, words, onTap], n) => {
    const b = view.addChild(makeButton(tl, { ...BTN[k], r: 120, onTap }));
    b.position.set(cx + (n - 1) * 340, 530); b.scale.set(0);
    tl.wait(0.15 + n * 0.12).then(() => tl.tween(b, { s: 1 }, 0.4, E.outBack));
    const t = view.addChild(label(words, 44)); t.position.set(b.x, 710);
  });
  return {};
});

// ---------- the puzzle: the braces on one big tooth, built in the order an orthodontist works ----------
const PARTS = [
  { key: 'tooth', name: 'Tooth', line: 'This is the tooth the braces will move.' },
  { key: 'glue', name: 'Glue', line: 'A dab of special glue sticks the bracket to the tooth.' },
  { key: 'bracket', name: 'Bracket', line: 'The bracket is a tiny handle, one on each tooth.' },
  { key: 'wire', name: 'Wire', line: 'The wire slides into the slot and gently pulls the teeth into line.' },
  { key: 'band', name: 'Band', line: 'A stretchy band holds the wire in. You choose the colour!' },
  { key: 'wax', name: 'Wax', line: 'Roll a little wax into a ball and press it over a bracket that rubs your cheek. It stays on until you take it off.' },
];
function drawPart(key, k) {
  const g = new Graphics();
  if (key === 'tooth') {
    g.moveTo(-118 * k, -20 * k).bezierCurveTo(-150 * k, -130 * k, -170 * k, -260 * k, -90 * k, -260 * k).lineTo(90 * k, -260 * k)
      .bezierCurveTo(170 * k, -260 * k, 150 * k, -130 * k, 118 * k, -20 * k).bezierCurveTo(112 * k, 150 * k, 72 * k, 290 * k, 20 * k, 322 * k)
      .quadraticCurveTo(0, 332 * k, -20 * k, 322 * k).bezierCurveTo(-72 * k, 290 * k, -112 * k, 150 * k, -118 * k, -20 * k).fill(0xffffff);
    g.circle(-26 * k, -80 * k, 9 * k).fill(INK).circle(26 * k, -80 * k, 9 * k).fill(INK);
    g.moveTo(-16 * k, -62 * k).quadraticCurveTo(0, -44 * k, 16 * k, -62 * k).stroke({ width: 6 * k, color: INK, cap: 'round' });
    g.ellipse(-52 * k, -62 * k, 16 * k, 10 * k).fill(0xf87964).ellipse(52 * k, -62 * k, 16 * k, 10 * k).fill(0xf87964);
  } else if (key === 'glue') {
    g.circle(0, 0, 44 * k).fill(0xf2a900).circle(-26 * k, 22 * k, 20 * k).fill(0xf2a900).circle(28 * k, -18 * k, 18 * k).fill(0xf2a900);      // amber, so the glue shows on the yellow page and on the white tooth
  } else if (key === 'bracket') {
    const s = 1.3 * k;
    g.roundRect(-30 * s, -30 * s, 60 * s, 60 * s, 9 * s).fill(PAD);
    for (const x0 of [-26, 4]) for (const y0 of [-26, 6.5]) { g.roundRect(x0 * s, y0 * s, 22 * s, 19.5 * s, 4.5 * s).fill(WING_D); g.roundRect(x0 * s, y0 * s, 22 * s, 16 * s, 4.5 * s).fill(WING); }
  } else if (key === 'wings') {               // the bracket's four tie-wings on their own: they sit over the wire and the band
    const s = 1.3 * k;
    for (const x0 of [-26, 4]) for (const y0 of [-26, 6.5]) { g.roundRect(x0 * s, y0 * s, 22 * s, 19.5 * s, 4.5 * s).fill(WING_D); g.roundRect(x0 * s, y0 * s, 22 * s, 16 * s, 4.5 * s).fill(WING); }
  } else if (key === 'wire') {
    g.roundRect(-250 * k, -6 * k, 500 * k, 12 * k, 6 * k).fill(WIRE);
  } else if (key === 'band') {
    const s = 1.3 * k;
    g.roundRect(-37 * s, -16.5 * s, 74 * s, 33 * s, 15 * s).stroke({ width: 7 * s, color: PINK });
  } else if (key === 'wax') {
    g.circle(0, 0, 30 * k).fill(0xfff3d6).stroke({ width: 4, color: 0xe2c98f });      // a little ball of soft wax, rolled between the fingers
    g.ellipse(-9 * k, -10 * k, 9 * k, 5 * k).fill({ color: 0xffffff, alpha: 0.7 });
  }
  return g;
}
defineScreen('puzzle', ({ view, tl }) => {
  const { cx } = stage, K = 1.15;
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(BG));
  const T = { x: cx - 250, y: 470 };                              // the tooth's neck
  const AT = { tooth: [0, 0], glue: [0, -196], bracket: [0, -196], wire: [0, -196], band: [0, -196], wax: [0, -196] };
  const ghost = view.addChild(drawPart('tooth', K)); ghost.position.set(T.x, T.y); ghost.tint = 0x000000; ghost.alpha = 0.08;      // where it all goes
  const built = view.addChild(new Container());
  const shelf = view.addChild(new Container());
  const ui = view.addChild(new Container());
  homeButton(tl, ui);
  const nameT = ui.addChild(label('', 54)); nameT.position.set(cx + 330, 120);
  say('Build the braces! Drag each part onto the tooth, starting with the tooth.');
  const spots = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
  const order = [3, 0, 5, 1, 4, 2];                               // where each part waits on the shelf, mixed up
  let placed = 0, wings = null;
  PARTS.forEach((part, n) => {
    const [sx, sy] = spots[order[n]];
    const home = { x: cx + 110 + sx * 220, y: 330 + sy * 260 };
    const small = part.key === 'tooth' ? 0.36 : part.key === 'wire' ? 0.42 : 0.9;
    const p = shelf.addChild(drawPart(part.key, K));
    p.position.set(home.x, home.y + (part.key === 'tooth' ? -10 : 0)); p.scale.set(small);
    p.eventMode = 'static'; p.cursor = 'pointer'; p.hitArea = new Circle(0, part.key === 'tooth' ? 0 : 0, part.key === 'tooth' ? 330 : part.key === 'wire' ? 260 : 90);
    const goal = { x: T.x + AT[part.key][0] * K, y: T.y + AT[part.key][1] * K };
    p.on('pointerdown', e => {
      if (p.done) return;
      sfx.lift(); shelf.addChild(p);
      nameT.text = t(part.name); say(part.line);
      tl.tween(p, { s: 1 }, 0.15);
      const off = { x: p.x - shelf.toLocal(e.global).x, y: p.y - shelf.toLocal(e.global).y };
      drag(e, {
        move(q) { p.position.set(q.x + off.x * 0.3, q.y + off.y * 0.3); },
        end() {
          const near = Math.hypot(p.x - goal.x, p.y - goal.y) < (part.key === 'tooth' ? 220 : 130);
          if (near && n === placed) {
            p.done = true; p.eventMode = 'none'; placed++;
            built.addChild(p); tl.tween(p, { x: goal.x, y: goal.y }, 0.18, E.outBack); sfx.clunk(); punch(tl, built, 0.03);
            if (part.key === 'wax') tl.wait(0.2).then(() => { tl.tween(p, { sx: 1.9, sy: 1.5, alpha: 0.9 }, 0.35, E.out); });      // pressed on: the ball squashes into a soft cap over the whole bracket, and stays
            if (part.key === 'wire' || part.key === 'band') {      // the wire lies in the slot behind the wings, and the band hooks under them: over the wire, behind the wings
              if (!wings) { wings = drawPart('wings', K); wings.position.set(T.x + AT.bracket[0] * K, T.y + AT.bracket[1] * K); }
              built.addChild(wings);
            }
            sparkle(goal, [0xffffff, PINK], 6, 80);
            if (placed === 1) ghost.visible = false;
            if (placed === PARTS.length) finish();
          } else {
            if (near) { say(`Not yet! First the ${PARTS[placed].name.toLowerCase()}.`); sfx.hm(); } else sfx.boing();
            tl.tween(p, { x: home.x, y: home.y, s: small }, 0.3, E.outBack);
          }
        },
      });
    });
  });
  async function finish() {
    await tl.wait(0.4);
    confetti(); sfx.fanfare(); nameT.text = t('Braces!');
    say('You built it! Tooth, glue, bracket, wire, band and wax.');
    const items = [['game', () => go('braces', { round: 1 })], ['puzzle', () => go('puzzle')], ['movie', () => { location.href = 'movie/'; }]];
    items.forEach(([k, onTap], n) => {
      const b = ui.addChild(makeButton(tl, { ...BTN[k], r: n === 0 ? 100 : 70, onTap }));
      b.position.set(cx + 180 + n * 200, 520); b.scale.set(0);
      tl.wait(0.2 + n * 0.12).then(() => tl.tween(b, { s: 1 }, 0.4, E.outBack));
    });
  }
  return {};
});
