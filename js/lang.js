// The site's words in French. Every line is written in English where it is used; t() gives its French when French is chosen.
// The choice is shared with the movie page (localStorage 'braces-lang'); ?lang=fr asks for it too.
const FR = {
 "Getting braces": "Les broches",
 "Getting braces?": "Des broches bientôt?",
 "We’re here to help kids learn how braces work, so the first visit feels easy.": "On aide les enfants à découvrir comment fonctionnent les broches, pour que la première visite se passe bien.",
 "A movie, a puzzle and a game": "Un film, un casse-tête et un jeu",
 "Nothing to download": "Rien à télécharger",
 "© 2026 Zizzlelab. All rights reserved.": "© 2026 Zizzlelab. Tous droits réservés.",
 "Made with curiosity by": "Créé avec curiosité par",
 "Watch how braces work, build one, then try it on Yeti!": "Regarde, construis, puis pose des broches à Yeti!",
 "Watch": "Regarder",
 "Puzzle": "Casse-tête",
 "Play": "Jouer",
 "Tooth": "Dent",
 "Glue": "Colle",
 "Bracket": "Boîtier",
 "Wire": "Fil",
 "Band": "Élastique",
 "Wax": "Cire",
 "Braces!": "Des broches!",
 "This is the tooth the braces will move.": "Voici la dent que les broches vont déplacer.",
 "A dab of special glue sticks the bracket to the tooth.": "Une goutte de colle spéciale fixe le boîtier sur la dent.",
 "The bracket is a tiny handle, one on each tooth.": "Le boîtier est une toute petite poignée, une sur chaque dent.",
 "The wire slides into the slot and gently pulls the teeth into line.": "Le fil se glisse dans la fente et aligne doucement les dents.",
 "A stretchy band holds the wire in. You choose the colour!": "Un petit élastique retient le fil. C’est toi qui choisis la couleur!",
 "Roll a little wax into a ball and press it over a bracket that rubs your cheek. It stays on until you take it off.": "Roule un peu de cire en boule et presse-la sur un boîtier qui frotte contre ta joue. Elle reste en place jusqu’à ce que tu l’enlèves.",
 "Build the braces! Drag each part onto the tooth, starting with the tooth.": "Construis les broches! Glisse chaque pièce à sa place, en commençant par la dent.",
 "You built it! Tooth, glue, bracket, wire, band and wax.": "Tu as réussi! Dent, colle, boîtier, fil, élastique et cire.",
 "Not yet! First the tooth.": "Pas encore! D’abord la dent.",
 "Not yet! First the glue.": "Pas encore! D’abord la colle.",
 "Not yet! First the bracket.": "Pas encore! D’abord le boîtier.",
 "Not yet! First the wire.": "Pas encore! D’abord le fil.",
 "Not yet! First the band.": "Pas encore! D’abord l’élastique.",
 "Not yet! First the wax.": "Pas encore! D’abord la cire.",
 "Banana": "Banane",
 "Apple": "Pomme",
 "Carrot": "Carotte",
 "Soft and easy.": "Molle et facile.",
 "Crunchy! Worth double.": "Croquante! Ça vaut le double.",
 "Very hard! Worth triple, if every bracket holds.": "Très dure! Ça vaut le triple, si tous les boîtiers tiennent.",
 "Hold the bracket to squeeze on the glue. Let go when the dab fills the ring.": "Appuie sur le boîtier pour mettre la colle. Relâche quand la goutte remplit l’anneau.",
 "A bit little": "Pas assez",
 "Too much!": "Trop!",
 "Just right!": "Parfait!",
 "Now drag it to the middle of the tooth.": "Maintenant, glisse-le au milieu de la dent.",
 "Right in the middle!": "En plein milieu!",
 "Close": "Presque",
 "Crooked": "De travers",
 "Pick up the blue light and hold its tip on each bracket until the ring is full. That makes the glue hard.": "Prends la lumière bleue et tiens son bout sur chaque boîtier jusqu’à ce que l’anneau soit plein. Ça durcit la colle.",
 "Still soft": "Encore molle",
 "Drag the wire through every bracket.": "Glisse le fil dans tous les boîtiers.",
 "Boing! The wire will not sit in a crooked bracket. Drag that bracket to the middle of its tooth.": "Boing! Le fil ne tient pas dans un boîtier de travers. Glisse ce boîtier au milieu de sa dent.",
 "Now the wire again.": "Maintenant, le fil encore une fois.",
 "Pick a colour, then tap each bracket to snap its band on.": "Choisis une couleur, puis touche chaque boîtier pour y mettre son élastique.",
 "The bite test! What should Yeti bite? Harder food is worth more, but weak brackets pop off.": "Le test de la bouchée! Que va croquer Yeti? Un aliment plus dur vaut plus de points, mais les boîtiers fragiles se décollent.",
 "Pop!": "Pop!",
 "Uh-oh, one bracket popped off! Put it on again: a good dab of glue, and a full blue light.": "Oh oh, un boîtier s’est décollé! Remets-le : une bonne goutte de colle, et la lumière bleue jusqu’au bout.",
 "Every bracket held. Watch the teeth line up!": "Tous les boîtiers ont tenu. Regarde les dents s’aligner!",
 "Tap to play again": "Touche pour rejouer"
};
const PAT = [
  [/^Round (\d+): (\d+) teeth this time, and the targets are smaller\.$/, m => `Manche ${m[1]} : ${m[2]} dents cette fois, et les cibles sont plus petites.`],
  [/^Uh-oh, (\d+) brackets popped off! .*$/, m => `Oh oh, ${m[1]} boîtiers se sont décollés! Remets-les : une bonne goutte de colle, et la lumière bleue jusqu’au bout.`],
  [/^Tap for round (\d+)$/, m => `Touche pour la manche ${m[1]}`],
  [/^Round (\d+): (\d+) of (\d+) brackets held on the first bite\. (.*)$/, m => `Manche ${m[1]} : ${m[2]} boîtiers sur ${m[3]} ont tenu à la première bouchée. ${m[4] === 'A perfect job!' ? 'Un travail parfait!' : 'Vise les trois étoiles!'}`],
];
let saved = null;
try { saved = localStorage.getItem('braces-lang'); } catch (e) { /* private window */ }
const asked = new URLSearchParams(location.search).get('lang');
export const lang = asked === 'fr' || asked === 'en' ? asked : saved === 'fr' ? 'fr' : 'en';
document.documentElement.lang = lang;
export function t(s) {
  if (lang !== 'fr' || typeof s !== 'string') return s;
  if (FR[s]) return FR[s];
  for (const [re, f] of PAT) { const m = re.exec(s); if (m) return f(m); }
  return s;
}
// the round language button, right of the captions button: it names the other language, and a tap changes to it
export function langButton() {
  const b = document.getElementById('lg');
  b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-size="36" font-weight="700" fill="#fff">' + (lang === 'fr' ? 'EN' : 'FR') + '</text></svg>';      // drawn letters: dead centre in the circle, and never cut off
  b.setAttribute('aria-label', lang === 'fr' ? 'English' : 'Français');
  b.addEventListener('click', () => {
    try { localStorage.setItem('braces-lang', lang === 'fr' ? 'en' : 'fr'); } catch (e) { /* private window */ }
    const u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.href;
  });
}
