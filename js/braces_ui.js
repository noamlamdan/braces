// Small things every braces screen shares.
import { COL, go } from './engine.js';
import { makeButton } from './art.js';

export const BTN = {
  movie: { icon: 'play', color: COL.button, dark: COL.buttonDark },
  puzzle: { icon: 'puzzle', color: COL.teal, dark: COL.tealDark },
  game: { icon: 'game', color: COL.orange, dark: 0xcf6c0f },
  home: { icon: 'home', color: COL.plum, dark: 0x271629 },
};
export function homeButton(tl, parent) {
  const b = makeButton(tl, { ...BTN.home, r: 46, onTap: () => go('hub') });
  b.position.set(78, 78);           // top left; the CC button sits just to its right, on the same line
  parent.addChild(b);
  return b;
}
