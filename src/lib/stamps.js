/**
 * The rubber stamps for the doodle pad.
 *
 * Each one is a short list of shapes in a 100 x 100 box, so the same drawing works as a
 * picture in the tray (stampSvg) and as ink on the paper (drawStamp).
 *   o  outlined, filled with white     l  line only     m  thin line
 *   k  solid black                     w  thin white line on black
 *   t  hand lettering: [text, size, baseline]
 */
const dot = (x, y, rx, ry = rx, turn = 0) => {
  const a = (turn * Math.PI) / 180;
  const dx = (rx * Math.cos(a)).toFixed(2);
  const dy = (rx * Math.sin(a)).toFixed(2);
  return `M${x - dx} ${y - dy}a${rx} ${ry} ${turn} 1 1 ${2 * dx} ${2 * dy}a${rx} ${ry} ${turn} 1 1 ${-2 * dx} ${-2 * dy}Z`;
};
const ring = (count, radius, inner, x = 50, y = 50) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    const at = (r) => `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
    return inner ? `M${at(inner)}L${at(radius)}` : at(radius);
  });
const star = (points, outer, inner, x = 50, y = 50) =>
  `M${ring(points * 2, outer, 0, x, y).map((p, i) => (i % 2 ? ring(points * 2, inner, 0, x, y)[i] : p)).join('L')}Z`;

/** Two eyes and a small smile, centred on x, y */
const face = (x, y, gap = 9, r = 2.8) => [
  ['k', dot(x - gap, y, r, r * 1.2) + dot(x + gap, y, r, r * 1.2)],
  ['m', `M${x - 5} ${y + 5}q5 6 10 0`]
];
const catMouth = (x, y) => ['m', `M${x - 6} ${y}q3 5 6 0q3 5 6 0`];
const BUBBLE = 'M20 16H80Q92 16 92 28V56Q92 68 80 68H48L28 87L31 68H20Q8 68 8 56V28Q8 16 20 16Z';

export const STAMPS = [
  { id: 'cat', name: 'Cat', art: [
    ['o', 'M16 48L20 12L40 30H60L80 12L84 48Q86 88 50 88Q14 88 16 48Z'],
    ['k', dot(37, 53, 3.4, 4) + dot(63, 53, 3.4, 4)], catMouth(50, 63),
    ['m', 'M3 56L21 59M3 66L21 65M97 56L79 59M97 66L79 65']
  ] },
  { id: 'nap', name: 'Napping cat', art: [
    ['o', 'M20 86C10 84 10 70 18 60C30 44 58 40 74 48C92 57 95 78 82 86Z'],
    ['o', 'M13 60L14 40L26 48Q33 46 40 48L52 40L53 60Q53 78 33 78Q13 78 13 60Z'],
    ['m', 'M20 60q4 4 8 0M38 60q4 4 8 0'], ['m', 'M29 67q2 3 4 0q2 3 4 0'],
    ['l', 'M84 84C74 90 60 90 52 82'], ['t', ['z', 22, 34, 66]], ['t', ['z', 30, 22, 80]]
  ] },
  { id: 'sit', name: 'Sitting cat', art: [
    ['l', 'M70 88C92 90 96 68 85 58'],
    ['o', 'M35 46C24 58 22 74 24 91H72C76 74 73 58 63 46Z'],
    ['o', 'M26 30L27 8L41 17Q49 15 57 17L71 8L72 30Q72 51 49 51Q26 51 26 30Z'],
    ['k', dot(40, 31, 2.8, 3.4) + dot(58, 31, 2.8, 3.4)], ['m', 'M44 38q2.5 4 5 0q2.5 4 5 0'], ['m', 'M42 90V74M55 90V74']
  ] },
  { id: 'paw', name: 'Paw', art: [
    ['k', 'M50 48C62 48 76 64 76 76C76 88 62 87 50 83C38 87 24 88 24 76C24 64 38 48 50 48Z' + dot(20, 47, 8, 11, 0) + dot(38, 26, 8.5, 12, 0) + dot(62, 26, 8.5, 12, 0) + dot(80, 47, 8, 11, 0)]
  ] },
  { id: 'dog', name: 'Dog', art: [
    ['o', 'M26 30C32 16 68 16 74 30C86 56 76 87 50 87C24 87 14 56 26 30Z'],
    ['k', 'M30 22C12 16 2 38 9 60C14 70 25 62 26 48C27 38 26 32 30 22ZM70 22C88 16 98 38 91 60C86 70 75 62 74 48C73 38 74 32 70 22Z'],
    ['k', dot(39, 46, 3.2, 4) + dot(61, 46, 3.2, 4) + dot(50, 58, 7, 5)], ['m', 'M50 62V68M40 67q5 6 10 1q5 5 10 -1'], ['o', 'M45 72Q46 81 50 81Q54 81 55 72']
  ] },
  { id: 'fish', name: 'Fish', art: [
    ['o', 'M8 50C24 24 54 24 70 45L91 28C85 44 85 56 91 72L70 55C54 76 24 76 8 50Z'],
    ['k', dot(26, 46, 3.4)], ['m', 'M38 36q8 14 0 28M51 42q5 8 0 16']
  ] },
  { id: 'yarn', name: 'Ball of yarn', art: [
    ['l', 'M66 74C76 92 86 78 95 88'], ['o', dot(46, 48, 34)],
    ['m', 'M14 38C34 26 62 34 78 58M12 52C30 42 54 50 68 74M26 21C48 22 70 34 80 46M19 68C30 58 44 64 50 81']
  ] },
  { id: 'butterfly', name: 'Butterfly', art: [
    ['o', 'M50 50C42 18 12 8 9 28C7 46 28 56 50 50ZM50 50C58 18 88 8 91 28C93 46 72 56 50 50Z'],
    ['o', 'M50 52C30 54 18 66 26 78C34 88 48 74 50 52ZM50 52C70 54 82 66 74 78C66 88 52 74 50 52Z'],
    ['k', dot(50, 52, 4, 18) + dot(26, 31, 4) + dot(74, 31, 4)], ['m', 'M49 36C46 26 42 22 38 20M51 36C54 26 58 22 62 20']
  ] },
  { id: 'heart', name: 'Heart', art: [['k', 'M50 87C20 64 9 48 11 33C14 15 38 12 50 31C62 12 86 15 89 33C91 48 80 64 50 87Z'], ['w', 'M22 36C22 29 26 25 32 25']] },
  { id: 'star', name: 'Star', art: [['o', star(5, 44, 23, 50, 54)], ...face(50, 53, 8, 2.6)] },
  { id: 'sparkle', name: 'Sparkle', art: [['k', 'M42 14C46 42 54 50 80 54C54 58 46 66 42 94C38 66 30 58 4 54C30 50 38 42 42 14ZM80 6C82 18 86 22 97 24C86 26 82 30 80 42C78 30 74 26 63 24C74 22 78 18 80 6Z']] },
  { id: 'flower', name: 'Flower', art: [...ring(6, 25).map((p) => ['o', dot(...p.split(' ').map(Number), 15)]), ['o', dot(50, 50, 16)], ...face(50, 48, 6, 2.2)] },
  { id: 'sprig', name: 'Leaves', art: [
    ['l', 'M50 95C50 70 49 40 52 12'],
    ['o', 'M50 78C32 78 20 67 18 53C36 53 49 62 50 78ZM50 70C68 70 80 59 82 45C64 45 51 54 50 70ZM50 49C35 49 26 39 25 26C40 27 50 35 50 49ZM51 41C65 41 74 32 75 19C61 20 52 28 51 41Z']
  ] },
  { id: 'mushroom', name: 'Mushroom', art: [
    ['o', 'M37 54C39 68 35 78 32 85C34 93 66 93 68 85C65 78 61 68 63 54Z'],
    ['o', 'M9 51C11 26 29 11 50 11C71 11 89 26 91 51C91 59 84 59 77 57C60 53 40 53 23 57C16 59 9 59 9 51Z'],
    ['k', dot(32, 35, 7, 6) + dot(56, 24, 6, 5) + dot(72, 41, 6.5, 5.5)], ...face(50, 70, 6, 2.1)
  ] },
  { id: 'sun', name: 'Sun', art: [['l', ring(10, 45, 34).join('')], ['o', dot(50, 50, 24)], ...face(50, 48, 8, 2.6)] },
  { id: 'moon', name: 'Moon', art: [
    ['o', 'M66 10C40 8 18 26 18 51C18 77 42 94 68 88C50 81 41 67 41 50C41 32 50 18 66 10Z'], ['m', 'M23 50q4 4 8 0'],
    ['k', star(4, 11, 4, 73, 36) + star(4, 7, 2.5, 87, 58)]
  ] },
  { id: 'cloud', name: 'Cloud', art: [['o', 'M26 76C6 76 4 53 22 50C20 29 46 22 55 38C68 28 85 39 80 54C97 57 95 76 77 76Z'], ...face(50, 57)] },
  { id: 'rainbow', name: 'Rainbow', art: [
    ['l', 'M11 72A39 41 0 0 1 89 72M23 72A27 29 0 0 1 77 72M35 72A15 17 0 0 1 65 72'],
    ['o', 'M12 84C0 84 0 69 11 69C13 58 29 58 31 68C42 68 42 84 31 84ZM69 84C58 84 58 69 69 69C71 58 87 58 89 68C100 68 100 84 89 84Z']
  ] },
  { id: 'mug', name: 'Warm mug', art: [
    ['l', 'M70 48C90 42 90 74 68 71'], ['o', 'M18 38H71V70C71 83 62 89 50 89H39C27 89 18 83 18 70Z'],
    ['m', 'M32 28C27 21 37 17 32 9M45 28C40 21 50 17 45 9M58 28C53 21 63 17 58 9'], ...face(44, 58)
  ] },
  { id: 'cupcake', name: 'Cupcake', art: [
    ['o', 'M23 56H77L69 91H31Z'], ['m', 'M41 60L44 88M59 60L56 88'],
    ['o', 'M22 58C8 54 12 37 26 39C26 22 44 18 50 22C62 16 76 26 74 39C89 37 92 54 78 58Z'], ['k', dot(50, 14, 7)], ['m', 'M36 38l5 4M58 33l-2 6M64 47l5 -3M44 50l5 -1']
  ] },
  { id: 'ghost', name: 'Ghost', art: [
    ['o', 'M18 90V46C18 23 32 10 50 10C68 10 82 23 82 46V90C76 81 69 81 65 89C61 81 54 81 50 89C46 81 39 81 35 89C31 81 24 81 18 90Z'],
    ['k', dot(39, 41, 4, 6) + dot(61, 41, 4, 6) + dot(50, 56, 4, 5)]
  ] },
  { id: 'smile', name: 'Smile', art: [['o', dot(50, 50, 40)], ['k', dot(37, 41, 4, 6) + dot(63, 41, 4, 6)], ['l', 'M29 58C36 74 64 74 71 58']] },
  { id: 'letter', name: 'Love letter', art: [['o', 'M10 24H90V78H10Z'], ['l', 'M11 26L50 54L89 26'], ['k', 'M50 73C38 64 35 58 36 53C38 46 47 46 50 53C53 46 62 46 64 53C65 58 62 64 50 73Z']] },
  { id: 'music', name: 'Music', art: [['l', 'M36 76V22L80 13V67'], ['k', 'M36 20L80 11V25L36 34Z' + dot(27, 77, 11, 8, -18) + dot(71, 68, 11, 8, -18)]] },
  { id: 'crown', name: 'Crown', art: [['o', 'M15 80L9 32L32 53L50 20L68 53L91 32L85 80Z'], ['k', dot(9, 29, 5) + dot(50, 17, 5) + dot(91, 29, 5)], ['m', 'M17 69H83']] },
  { id: 'party', name: 'Party hat', art: [
    ['o', 'M50 16L81 83Q50 96 19 83Z'], ['m', 'M39 41Q51 47 63 43M29 63Q50 73 72 64'], ['k', dot(50, 13, 8) + dot(50, 56, 3) + dot(37, 77, 3) + dot(60, 79, 3)]
  ] },
  { id: 'shades', name: 'Sunglasses', art: [
    ['l', 'M4 36H96'], ['k', 'M7 35H47C48 58 40 68 27 68C14 68 7 56 7 35ZM53 35H93C93 56 86 68 73 68C60 68 52 58 53 35Z'], ['w', 'M16 44L24 58M62 44L70 58']
  ] },
  { id: 'bow', name: 'Bow', art: [
    ['o', 'M50 50C36 24 14 20 9 30C5 42 5 58 9 70C14 80 36 76 50 50ZM50 50C64 24 86 20 91 30C95 42 95 58 91 70C86 80 64 76 50 50Z'],
    ['m', 'M22 40Q32 46 38 48M22 60Q32 54 38 52M78 40Q68 46 62 48M78 60Q68 54 62 52'], ['o', dot(50, 50, 9, 11)]
  ] },
  { id: 'hi', name: 'Bubble that says hi', art: [['o', BUBBLE], ['t', ['hi!', 46, 56, 50]]] },
  { id: 'meow', name: 'Bubble that says meow', art: [['o', BUBBLE], ['t', ['meow', 35, 52, 50]]] },
  { id: 'yay', name: 'Bubble that says yay', art: [['o', BUBBLE], ['t', ['yay!', 42, 52, 50]]] },
  { id: 'arrow', name: 'Curly arrow', art: [['l', 'M9 26C16 78 58 84 56 58C54 40 34 50 45 66C56 80 80 66 87 38M73 45L88 35L95 52']] }
];

const INK = '#151515';
const WIDTH = { o: 5, l: 5, m: 3.6, w: 4 };
const byId = new Map(STAMPS.map((s) => [s.id, s]));
const paths = new Map();
const pathOf = (d) => {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  return paths.get(d);
};

export const stampSvg = ({ art }) => {
  const shapes = art.map(([kind, d]) => {
    if (kind === 't') return `<text x="${d[3]}" y="${d[2]}" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="${d[1]}" fill="${INK}">${d[0]}</text>`;
    if (kind === 'k') return `<path d="${d}" fill="${INK}"/>`;
    return `<path d="${d}" fill="${kind === 'o' ? '#fff' : 'none'}" stroke="${kind === 'w' ? '#fff' : INK}" stroke-width="${WIDTH[kind]}"/>`;
  });
  return `<svg viewBox="-3 -3 106 106" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes.join('')}</svg>`;
};

/** Draws a stamp centred on x, y. `turn` is in radians, `size` in canvas pixels. */
export function drawStamp(ctx, { kind, x, y, size, turn = 0, flip = false }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(((flip ? -1 : 1) * size) / 100, size / 100);
  ctx.translate(-50, -50);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  byId.get(kind).art.forEach(([type, d]) => {
    ctx.fillStyle = type === 'o' ? '#fff' : INK;
    ctx.strokeStyle = type === 'w' ? '#fff' : INK;
    if (type === 't') {
      const [text, px, baseline, at] = d;
      ctx.save();
      ctx.translate(at, baseline);
      if (flip) ctx.scale(-1, 1); // words stay readable when the stamp is flipped
      ctx.font = `700 ${px}px "Caveat", cursive`;
      ctx.textAlign = 'center';
      ctx.fillText(text, 0, 0);
      ctx.restore();
      return;
    }
    if (type === 'o' || type === 'k') ctx.fill(pathOf(d));
    if (type !== 'k') {
      ctx.lineWidth = WIDTH[type];
      ctx.stroke(pathOf(d));
    }
  });
  ctx.restore();
}
