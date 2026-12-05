// Getting braces: home, then the movie (its own page), the puzzle and the game.
import { app, boot, go, advance, clock, currentScreen, stage, root } from './engine.js';
import { loadBraces } from './braces_game.js';
import { loadArt } from './art.js';
import './braces_site.js';
import { langButton } from './lang.js';
langButton();

const q = new URLSearchParams(location.search);
await Promise.all([boot(), loadBraces(), loadArt()]);
document.getElementById('wait').classList.add('gone');
clock.manual = q.has('test');
const start = q.get('start');
if (start === 'game') go('braces', { round: Number(q.get('round')) || 1 });
else go(start === 'puzzle' ? 'puzzle' : start === 'hub' ? 'hub' : 'open');      // the opening page first; ?start=hub is the three-button home
window.__zz = { app, go, advance, stage, root, screen: currentScreen };
