// Coleção de ilustrações do Le Canard (desenhadas para o app, não um pacote de ícones).
// Regra do estilo: grade de 64, traço de 2,2 na cor da tinta, pontas redondas, UMA cor de acento por tema
// (ACC) e papel (PAPER) para preencher volumes. Nada de sombra, gradiente ou detalhe fino demais: o desenho
// precisa ler a 56 px e a 140 px. Tokens trocados na hora de desenhar: INK, ACC, PAPER.
// Cada nó: [tag, atributos]. 'P' = path, 'C' = circle, 'R' = rect, 'E' = ellipse, 'L' = line.

const P = (d, fill = 'none') => ['path', { d, fill }];
const C = (cx, cy, r, fill = 'none') => ['circle', { cx, cy, r, fill }];
const R = (x, y, w, h, rx = 0, fill = 'none') => ['rect', { x, y, width: w, height: h, rx, fill }];
const E = (cx, cy, rx, ry, fill = 'none') => ['ellipse', { cx, cy, rx, ry, fill }];

export const MOTIFS = {
  // ─── viagem ─────────────────────────────────────────────
  train: [R(15, 12, 34, 34, 7, 'PAPER'), R(20, 17, 24, 11, 2, 'ACC'), C(23, 37, 2.2, 'INK'), C(41, 37, 2.2, 'INK'), P('M20 46 L15 53 M44 46 L49 53'), P('M9 53 H55'), R(15, 31, 34, 3, 0, 'ACC2'), P('M32 17 V28'), P('M14 53 V56 M24 53 V56 M34 53 V56 M44 53 V56')],
  plane: [P('M10 36 L48 22 Q56 19 54 26 L17 41 Z', 'PAPER'), P('M31 29 L23 15 L28 14 L39 26', 'ACC'), P('M28 36 L31 47 L36 46 L36 33', 'ACC'), P('M15 38 L10 29 L14 28 L19 35'), P('M46 25 L48 27')],
  bus: [R(14, 11, 36, 37, 6, 'PAPER'), R(18, 15, 28, 13, 2, 'ACC'), P('M14 34 H50'), C(21, 41, 1.8, 'INK'), C(43, 41, 1.8, 'INK'), P('M19 48 V53 M45 48 V53')],
  car: [P('M11 42 L15 31 Q17 26 23 26 H41 Q47 26 49 31 L53 42 V46 H11 Z', 'PAPER'), P('M19 34 L22 29 H42 L45 34 Z', 'ACC'), C(22, 46, 4.5, 'PAPER'), C(42, 46, 4.5, 'PAPER'), P('M32 29 V34'), C(50, 38, 1.8, 'ACC2'), C(22, 46, 1.6, 'INK'), C(42, 46, 1.6, 'INK'), P('M5 46 H9 M55 46 H59')],
  bike: [C(19, 40, 9), C(45, 40, 9), P('M19 40 L28 26 H40 L45 40 M28 26 L33 40 H19 M33 40 L40 26'), P('M24 21 H32'), P('M37 20 H42 L40 26'), C(33, 40, 2.5, 'ACC'), C(19, 40, 3, 'ACC'), C(45, 40, 3, 'ACC'), P('M8 49 H56'), R(23, 19, 10, 3, 1.5, 'ACC2')],
  suitcase: [R(13, 22, 38, 26, 4, 'PAPER'), P('M25 22 V16 H39 V22'), R(21, 22, 5, 26, 0, 'ACC'), R(38, 22, 5, 26, 0, 'ACC'), C(19, 51, 2, 'INK'), C(45, 51, 2, 'INK')],
  map: [P('M11 18 L24 13 L40 19 L53 15 V46 L40 51 L24 45 L11 49 Z', 'PAPER'), P('M24 13 V45 M40 19 V51'), P('M16 39 Q23 30 31 35 T46 25', 'none', 'dash'), C(46, 25, 3.2, 'ACC')],
  globe: [C(32, 32, 19, 'PAPER'), P('M23 19 Q28 24 25 29 Q22 33 26 37 L22 45 Q15 38 14 30 Q17 22 23 19 Z', 'ACC'), P('M38 15 Q44 22 39 26 Q36 30 42 34 Q47 37 49 31', 'ACC'), E(32, 32, 8, 19), P('M13 32 H51'), P('M26 54 H38 M32 51 V54')],
  tent: [P('M9 48 L32 14 L55 48 Z', 'PAPER'), P('M25 48 L32 30 L39 48 Z', 'ACC'), P('M6 48 H58'), P('M32 14 V8 L38 10 L32 12')],
  beach: [P('M11 31 Q32 7 53 31 Z', 'ACC'), P('M11 31 Q16 27 22 31 Q27 27 32 31 Q37 27 42 31 Q47 27 53 31'), P('M32 19 V51'), P('M7 51 Q19 46 32 51 T57 51'), C(47, 47, 4.5, 'ACC2'), P('M42.5 47 H51.5'), P('M14 49 L16 47 L18 49')],
  mountain: [P('M7 49 L26 19 L34 31 L41 23 L57 49 Z', 'PAPER'), P('M21 27 L26 19 L31 27 L28 25 L25 28 Z', 'ACC'), C(47, 14, 4.5, 'ACC')],
  compass: [C(32, 32, 19, 'PAPER'), C(32, 32, 14), P('M32 19 L36 32 L32 45 L28 32 Z', 'PAPER'), P('M32 19 L36 32 H28 Z', 'ACC'), C(32, 32, 1.8, 'INK')],
  sea: [C(45, 18, 6.5, 'ACC'), P('M7 34 Q15 28 23 34 T39 34 T55 34'), P('M7 44 Q15 38 23 44 T39 44 T55 44'), P('M14 26 L22 26 L18 20 Z', 'PAPER'), P('M18 20 V26'), P('M12 26 H24 L22 29 H14 Z', 'ACC2'), P('M29 15 Q31 13 33 15 Q35 13 37 15'), P('M7 52 Q15 47 23 52 T39 52 T55 52')],

  // ─── casa e família ─────────────────────────────────────
  house: [P('M13 30 L32 13 L51 30 V50 H13 Z', 'PAPER'), R(28, 37, 9, 13, 1, 'ACC'), R(18, 34, 7, 7, 1), P('M42 21 V14 H46 V25'), P('M21.5 34 V41 M18 37.5 H25'), C(34.5, 44, 1, 'INK'), R(41, 43, 7, 7, 1, 'ACC2'), P('M44.5 43 Q42 38 45 35 Q47 39 44.5 43'), P('M44 11 Q42 8 45 5')],
  key: [C(21, 32, 10, 'ACC'), C(21, 32, 3.5, 'PAPER'), P('M31 32 H53 M45 32 V39 M51 32 V37')],
  door: [R(19, 9, 26, 43, 2, 'PAPER'), R(23, 13, 18, 15, 1, 'ACC'), C(40, 35, 1.9, 'INK'), P('M12 52 H52')],
  bed: [R(9, 20, 6, 28, 2, 'PAPER'), R(9, 34, 46, 8, 2, 'PAPER'), R(17, 28, 12, 6, 3, 'ACC'), P('M31 34 H55 V42 H31 Z', 'ACC'), P('M13 42 V49 M51 42 V49')],
  cake: [R(13, 34, 38, 15, 3, 'PAPER'), R(18, 24, 28, 10, 3, 'ACC'), P('M25 24 V17 M32 24 V15 M39 24 V17'), E(25, 14, 1.6, 2.4, 'ACC'), E(32, 12, 1.6, 2.4, 'ACC'), E(39, 14, 1.6, 2.4, 'ACC'), P('M13 41 Q19 45 25 41 Q31 45 37 41 Q43 45 51 41'), C(22, 29, 1.4, 'ACC2'), C(32, 29, 1.4, 'ACC2'), C(42, 29, 1.4, 'ACC2')],
  gift: [R(14, 29, 36, 21, 2, 'PAPER'), R(12, 22, 40, 8, 2, 'PAPER'), R(29, 22, 6, 28, 0, 'ACC'), P('M32 22 Q24 11 19 17 Q21 22 32 22 Q40 11 45 17 Q43 22 32 22'), C(20, 40, 1.6, 'ACC2'), C(44, 44, 1.6, 'ACC2'), C(22, 46, 1.6, 'ACC2'), C(42, 35, 1.6, 'ACC2'), P('M50 12 L52 10 M52 12 L50 10')],
  balloons: [E(24, 22, 8.5, 10.5, 'ACC'), E(40, 27, 8.5, 10.5, 'PAPER'), P('M24 33 Q21 41 26 51 M40 38 Q43 45 38 51'), P('M12 44 L15 42 M50 46 L53 48 M48 12 L51 10'), P('M20 18 Q21 15 24 14'), P('M36 23 Q37 20 40 19'), P('M9 20 L11 22 M11 20 L9 22')],
  dog: [P('M19 24 Q12 31 16 43 L22 37 Z', 'ACC'), P('M45 24 Q52 31 48 43 L42 37 Z', 'ACC'), C(32, 34, 13, 'PAPER'), C(27, 32, 1.8, 'INK'), C(37, 32, 1.8, 'INK'), E(32, 39, 3, 2.2, 'INK'), P('M32 41 V44')],
  cat: [P('M20 29 L21 15 L30 24 Z', 'ACC'), P('M44 29 L43 15 L34 24 Z', 'ACC'), C(32, 36, 13, 'PAPER'), C(27, 34, 1.8, 'INK'), C(37, 34, 1.8, 'INK'), P('M30 39 L32 41 L34 39 M14 38 H22 M42 38 H50 M15 43 L22 41 M49 43 L42 41')],
  frame: [R(11, 13, 42, 36, 2, 'PAPER'), R(16, 18, 32, 26, 0, 'ACC'), P('M16 44 L26 31 L32 38 L37 33 L48 44'), C(40, 25, 3, 'PAPER')],
  camera: [R(11, 22, 42, 27, 4, 'PAPER'), P('M23 22 L27 16 H37 L41 22'), C(32, 35, 8.5, 'ACC'), C(32, 35, 4), C(46, 27, 1.6, 'INK'), P('M28 32 Q29.5 30 32 30'), R(17, 18, 6, 4, 1, 'ACC2'), P('M5 18 L7 20 M7 18 L5 20')],
  letter: [R(11, 17, 42, 30, 3, 'PAPER'), P('M11 20 L32 35 L53 20'), R(41, 21, 8, 9, 1, 'ACC'), C(32, 35, 2.8, 'ACC2'), P('M43 24 H47 M43 27 H47'), P('M7 12 L9 14 M9 12 L7 14')],
  baby: [P('M14 30 H50 Q50 46 32 46 Q14 46 14 30 Z', 'PAPER'), P('M14 30 Q14 16 30 16 L32 30', 'ACC'), C(22, 50, 3), C(42, 50, 3), P('M50 30 L55 24')],
  ring: [C(32, 38, 12), C(32, 38, 8.5), P('M26 22 L32 16 L38 22 L32 27 Z', 'ACC')],

  // ─── comida ─────────────────────────────────────────────
  coffee: [P('M15 27 H44 V39 Q44 50 30 50 Q15 50 15 39 Z', 'PAPER'), R(15, 27, 29, 5, 0, 'ACC'), P('M44 31 Q52 31 52 37 Q52 43 44 42'), P('M24 21 Q22 17 25 13 M32 21 Q30 17 33 13'), P('M11 53 H49')],
  croissant: [P('M8 38 Q10 30 18 30 Q20 22 26 20 Q32 16 38 20 Q44 22 46 30 Q54 30 56 38 Q50 44 44 40 Q40 36 32 36 Q24 36 20 40 Q14 44 8 38 Z', 'ACC'), P('M20 32 Q22 36 20 40 M28 21 Q31 28 28 36 M36 21 Q33 28 36 36 M44 32 Q42 36 44 40')],
  plate: [C(32, 32, 14, 'PAPER'), C(32, 32, 9, 'ACC'), P('M11 18 V46 M8 18 V24 Q8 28 11 28 Q14 28 14 24 V18'), P('M53 18 V46 M53 18 Q57 22 57 31 H53'), C(29, 30, 2.4, 'ACC2'), C(35, 33, 2.4, 'ACC2'), P('M27 36 Q32 39 37 36'), P('M24 54 H40')],
  baguette: [P('M13 47 Q9 43 13 38 L41 13 Q46 9 50 13 Q54 18 50 22 L21 47 Q17 51 13 47 Z', 'ACC'), P('M22 36 L27 35 M29 29 L34 28 M36 22 L41 21')],
  cart: [P('M9 15 H15 L21 40 H47'), P('M17 23 H53 L48 39 H21 Z', 'PAPER'), C(30, 19, 5, 'ACC'), R(36, 14, 8, 9, 1, 'ACC'), C(24, 46, 3, 'INK'), C(44, 46, 3, 'INK')],
  fruit: [C(32, 36, 15, 'ACC'), P('M32 21 Q36 13 43 15 Q39 22 32 21 Z', 'PAPER'), P('M32 21 V15'), P('M25 30 Q27 26 31 25'), P('M47 46 L49 44 M49 46 L47 44')],
  wine: [P('M23 12 H41 Q42 28 32 30 Q22 28 23 12 Z', 'PAPER'), P('M24 20 H40 Q38 28 32 28 Q26 28 24 20 Z', 'ACC'), P('M32 30 V48 M24 50 H40')],
  cheese: [P('M10 44 L44 22 L54 34 V44 Z', 'ACC'), P('M10 44 H54'), C(30, 38, 2.5, 'PAPER'), C(44, 34, 2, 'PAPER'), C(41, 40, 1.6, 'PAPER')],

  // ─── escola e trabalho ──────────────────────────────────
  school: [P('M11 50 V28 L32 15 L53 28 V50 Z', 'PAPER'), P('M32 15 V7 L38 9 L32 11'), R(28, 38, 8, 12, 1, 'ACC'), R(16, 32, 6, 6, 1), R(42, 32, 6, 6, 1), C(32, 27, 3), P('M32 7 L38 9 L32 11 Z', 'ACC2'), P('M19 32 V38 M16 35 H22 M45 32 V38 M42 35 H48'), P('M24 50 H40 M26 53 H38'), P('M32 27 V25.5 M32 27 L33.5 27.6')],
  backpack: [P('M17 27 Q17 16 32 16 Q47 16 47 27 V50 H17 Z', 'PAPER'), R(22, 35, 20, 11, 3, 'ACC'), P('M27 16 Q32 9 37 16'), R(26, 22, 12, 6, 2, 'ACC2'), P('M17 33 H12 V45 H17 M47 33 H52 V45 H47'), C(32, 41, 1.6, 'INK')],
  books: [R(13, 19, 9, 31, 1, 'ACC'), R(22, 15, 10, 35, 1, 'PAPER'), R(32, 23, 8, 27, 1, 'PAPER'), P('M41 50 L47 22 L54 24 L48 52 Z', 'ACC'), P('M9 50 H57')],
  briefcase: [R(11, 24, 42, 25, 3, 'PAPER'), P('M25 24 V18 H39 V24'), P('M11 33 H53'), R(29, 30, 6, 6, 1, 'ACC')],
  clock: [C(20, 18, 5.5, 'ACC'), C(44, 18, 5.5, 'ACC'), C(32, 34, 15, 'PAPER'), P('M32 34 V25 M32 34 L38 37'), P('M22 47 L18 52 M42 47 L46 52'), P('M32 21 V23 M32 45 V47 M19 34 H21 M43 34 H45'), C(32, 34, 1.6, 'ACC2')],
  book: [P('M32 20 Q22 14 11 18 V47 Q22 43 32 49 Q42 43 53 47 V18 Q42 14 32 20 Z', 'PAPER'), P('M32 20 V49'), P('M16 25 H27 M16 30 H27 M16 35 H24'), P('M42 14 V26 L45 23 L48 26 V15', 'ACC')],
  laptop: [R(15, 15, 34, 23, 2, 'PAPER'), R(18, 18, 28, 17, 1, 'ACC'), P('M9 42 H55 L51 47 H13 Z', 'PAPER'), P('M21 22 H33 M21 26 H40 M21 30 H29'), C(41, 30, 2.4, 'ACC2'), P('M28 44.5 H36')],
  phone: [P('M21 15 Q14 17 15 26 Q18 41 35 49 Q43 52 47 46 L43 40 L36 42 Q28 38 24 30 L27 24 Z', 'ACC'), P('M39 18 Q46 20 47 27 M40 11 Q52 14 54 27'), C(51, 34, 1.8, 'ACC2'), P('M8 10 L10 12 M10 10 L8 12'), P('M24 22 L22 26')],
  mobile: [R(21, 9, 22, 46, 5, 'PAPER'), R(25, 15, 14, 30, 1, 'ACC'), C(32, 50, 1.5, 'INK'), R(27, 18, 8, 4.5, 2, 'PAPER'), R(29, 25, 8, 4.5, 2, 'ACC2'), R(27, 32, 7, 4.5, 2, 'PAPER'), P('M29 12 H35')],
  idea: [P('M24 38 Q16 32 18 22 Q21 12 32 12 Q43 12 46 22 Q48 32 40 38 V44 H24 Z', 'ACC'), P('M26 48 H38 M28 52 H36'), P('M29 30 L32 34 L35 30'), P('M32 7 V4 M19 13 L17 11 M45 13 L47 11 M13 24 H10 M51 24 H54'), C(32, 25, 4, 'ACC2'), P('M29 30 L32 34 L35 30')],
  pen: [R(30, 26, 24, 28, 2, 'PAPER'), P('M35 33 H49 M35 38 H49 M35 43 H45'), P('M14 50 L18 38 L42 14 Q46 11 49 14 Q52 17 49 21 L25 45 Z', 'PAPER'), P('M38 18 L45 25', 'none'), P('M14 50 L18 38 L25 45 Z', 'ACC'), P('M10 54 H40'), P('M26 54 Q34 50 42 54')],

  // ─── cidade e cultura ───────────────────────────────────
  museum: [P('M9 26 L32 13 L55 26 Z', 'ACC'), P('M11 28 H53'), P('M16 30 V45 M24 30 V45 M40 30 V45 M48 30 V45'), R(11, 45, 42, 5, 1, 'PAPER'), C(32, 20.5, 2.2, 'PAPER'), R(28.5, 35, 7, 10, 1, 'ACC2'), P('M8 53 H56')],
  palette: [P('M32 12 Q52 12 54 30 Q55 40 46 40 Q40 40 40 46 Q40 54 32 54 Q12 54 11 34 Q10 12 32 12 Z', 'PAPER'), C(22, 26, 3.5, 'ACC'), C(32, 20, 3.5, 'ACC'), C(43, 24, 3.5, 'ACC'), C(20, 38, 3.5, 'INK'), C(30, 44, 3.5)],
  guitar: [C(25, 41, 11, 'PAPER'), C(33, 30, 8, 'PAPER'), C(27, 38, 3.5, 'ACC'), P('M35 28 L50 13'), R(47, 8, 8, 7, 2, 'ACC'), P('M19 45 L24 44')],
  bell: [P('M15 43 Q15 24 32 24 Q49 24 49 43 Z', 'ACC'), R(11, 43, 42, 6, 2, 'PAPER'), P('M32 24 V19'), C(32, 17, 2.2, 'PAPER')],
  bag: [P('M15 24 H49 L46 53 H18 Z', 'ACC'), P('M24 24 V20 Q24 13 32 13 Q40 13 40 20 V24'), P('M36 24 L42 10 L45 11 L40 24', 'ACC2'), P('M21 31 H43'), C(32, 40, 3, 'PAPER')],
  dress: [P('M32 9 Q35 9 35 12 Q35 14 32 15 V17'), P('M24 19 L32 17 L40 19 L38 28 L48 52 H16 L26 28 Z', 'ACC'), P('M26 28 H38'), C(32, 33, 1.6, 'ACC2'), C(28, 41, 1.6, 'ACC2'), C(36, 45, 1.6, 'ACC2'), C(31, 48, 1.6, 'ACC2')],
  newspaper: [R(11, 15, 42, 35, 2, 'PAPER'), R(16, 20, 32, 7, 1, 'ACC'), P('M16 33 H30 M16 38 H30 M16 43 H30'), R(34, 32, 14, 12, 1)],
  chat: [R(9, 13, 31, 21, 8, 'PAPER'), P('M17 34 L15 42 L25 34'), R(25, 28, 30, 19, 8, 'ACC'), P('M47 47 L49 53 L40 47'), C(33, 37.5, 1.5, 'INK'), C(40, 37.5, 1.5, 'INK'), C(47, 37.5, 1.5, 'INK'), P('M15 20 H33 M15 25 H28'), C(53, 13, 1.8, 'ACC2'), P('M8 50 L10 48 M10 50 L8 48')],
  building: [R(15, 12, 22, 40, 1, 'PAPER'), R(37, 24, 14, 28, 1, 'ACC'), P('M20 18 H24 M28 18 H32 M20 25 H24 M28 25 H32 M20 32 H24 M28 32 H32 M20 39 H24 M28 39 H32'), R(23, 45, 6, 7, 0), P('M9 52 H57'), R(28, 24, 4, 2, 0, 'ACC2'), R(20, 38, 4, 2, 0, 'ACC2'), R(28, 31, 4, 2, 0, 'ACC2'), P('M41 30 H47 M41 36 H47 M41 42 H47'), C(53, 13, 2.5, 'ACC2')],
  mic: [R(24, 9, 16, 27, 8, 'ACC'), P('M18 28 Q18 42 32 42 Q46 42 46 28'), P('M32 42 V50 M24 51 H40'), P('M24 17 H40 M24 22 H40 M24 27 H40'), P('M12 19 Q9 24 12 29 M52 19 Q55 24 52 29')],
  note: [P('M27 44 V18 L47 13 V39'), P('M27 22 L47 17'), C(22, 44, 5.5, 'ACC'), C(42, 39, 5.5, 'ACC')],
  ball: [C(32, 32, 17, 'PAPER'), P('M32 25 L39 30 L36 38 H28 L25 30 Z', 'ACC'), P('M32 25 V15 M39 30 L48 26 M36 38 L41 46 M28 38 L23 46 M25 30 L16 26')],

  // ─── natureza e saúde ───────────────────────────────────
  tree: [C(32, 25, 14, 'ACC'), P('M32 50 V33 M32 40 L26 34 M32 36 L38 31'), P('M14 50 H50'), C(25, 22, 2.2, 'ACC2'), C(37, 27, 2.2, 'ACC2'), C(30, 31, 2.2, 'ACC2'), C(36, 18, 2.2, 'ACC2'), P('M18 50 L20 46 M44 50 L46 46')],
  moon: [P('M37 11 A21 21 0 1 0 53 41 A16 16 0 1 1 37 11 Z', 'ACC'), P('M15 16 L17 18 M17 16 L15 18'), C(48, 15, 1.5, 'INK')],
  sun: [C(32, 32, 10, 'ACC'), P('M32 13 V17 M32 47 V51 M13 32 H17 M47 32 H51 M18 18 L21 21 M43 43 L46 46 M18 46 L21 43 M43 21 L46 18'), R(33, 39, 22, 11, 5.5, 'PAPER'), P('M38 39 Q41 34 46 36')],
  pill: [['g', { transform: 'rotate(-35 32 32)' }, [R(13, 25, 38, 14, 7, 'PAPER'), P('M20 25 H32 V39 H20 Q13 39 13 32 Q13 25 20 25 Z', 'ACC')]], P('M44 46 H52 M48 42 V50'), C(49, 17, 5, 'ACC2'), P('M45.5 17 H52.5'), P('M10 16 L12 14 M12 16 L10 14')],
  flower: [C(32, 21, 5.5, 'ACC'), C(24, 27, 5.5, 'ACC'), C(40, 27, 5.5, 'ACC'), C(27, 35, 5.5, 'ACC'), C(37, 35, 5.5, 'ACC'), C(32, 29, 4, 'PAPER'), P('M32 41 V53 M32 48 Q26 44 22 46')],
  snow: [P('M32 12 V52 M15 22 L49 42 M15 42 L49 22'), P('M28 15 L32 19 L36 15 M28 49 L32 45 L36 49'), C(32, 32, 5, 'ACC')],
  leaf: [P('M14 50 Q12 22 46 14 Q52 44 22 46 Z', 'ACC'), P('M14 50 L40 22')],
  yoga: [C(32, 14, 5, 'ACC'), P('M32 20 V36'), P('M32 25 L22 17 M32 25 L42 17'), P('M14 46 Q32 34 50 46 Q32 50 14 46 Z', 'ACC'), P('M32 36 L24 44 M32 36 L40 44')],
};

// Seis temas: cada um tem sua cor de acento e seu desenho de reserva (quando o assunto não tem desenho próprio).
export const THEMES = {
  // Escuro: fundos na família marinho (azul > verde), nunca verde. bg = cartão · mid = forma de fundo e sombra · acc = cor principal do desenho · acc2 = detalhe (contraste quente/frio)
  viagem: { name: 'Viagem e transporte', motif: 'train', light: { bg: '#E2ECF4', mid: '#C9DCEB', acc: '#7BA8CE', acc2: '#F0A458' }, dark: { bg: '#18243A', mid: '#22324E', acc: '#5F8DB0', acc2: '#C98543' } },
  casa: { name: 'Casa e família', motif: 'house', light: { bg: '#F7E7DA', mid: '#EFD2BA', acc: '#E59C6C', acc2: '#5FA39A' }, dark: { bg: '#2A2234', mid: '#382C44', acc: '#B67950', acc2: '#4E8C84' } },
  comida: { name: 'Comida e compras', motif: 'croissant', light: { bg: '#F6EDD3', mid: '#EDDCA9', acc: '#E3B947', acc2: '#D9694F' }, dark: { bg: '#2A2634', mid: '#383246', acc: '#B8923A', acc2: '#B35A45' } },
  escola: { name: 'Estudo e trabalho', motif: 'books', light: { bg: '#DEEFEA', mid: '#C2E1D7', acc: '#62B39E', acc2: '#F2B84B' }, dark: { bg: '#1A2A3C', mid: '#243A52', acc: '#4C9783', acc2: '#C2943E' } },
  cidade: { name: 'Cidade e cultura', motif: 'museum', light: { bg: '#ECE5F3', mid: '#D9CCEA', acc: '#A088CB', acc2: '#F0A27A' }, dark: { bg: '#282331', mid: '#372F45', acc: '#7F68A6', acc2: '#C0815F' } },
  natureza: { name: 'Natureza e saúde', motif: 'tree', light: { bg: '#E3EFDA', mid: '#CBE2BA', acc: '#82B764', acc2: '#F2C14E' }, dark: { bg: '#1C283A', mid: '#26364E', acc: '#66944F', acc2: '#C29E42' } },
};

// Tema de cada desenho.
export const MOTIF_THEME = {
  train: 'viagem', plane: 'viagem', bus: 'viagem', car: 'viagem', bike: 'viagem', suitcase: 'viagem', map: 'viagem', globe: 'viagem', tent: 'natureza', beach: 'viagem', mountain: 'natureza', compass: 'viagem', sea: 'natureza',
  house: 'casa', key: 'casa', door: 'casa', bed: 'casa', cake: 'casa', gift: 'casa', balloons: 'casa', dog: 'casa', cat: 'casa', frame: 'cidade', camera: 'casa', letter: 'casa', baby: 'casa', ring: 'casa',
  coffee: 'comida', croissant: 'comida', plate: 'comida', baguette: 'comida', cart: 'comida', fruit: 'comida', wine: 'comida', cheese: 'comida', bag: 'comida', dress: 'comida',
  school: 'escola', backpack: 'escola', books: 'escola', briefcase: 'escola', clock: 'escola', book: 'escola', laptop: 'escola', phone: 'escola', mobile: 'escola', idea: 'escola', pen: 'escola', chat: 'escola',
  museum: 'cidade', palette: 'cidade', guitar: 'cidade', bell: 'cidade', newspaper: 'cidade', building: 'cidade', mic: 'cidade', note: 'cidade', ball: 'natureza',
  tree: 'natureza', moon: 'natureza', sun: 'natureza', pill: 'natureza', flower: 'natureza', snow: 'natureza', leaf: 'natureza', yoga: 'natureza',
};

// Assunto (o emoji que já vem no conteúdo) → desenho. O emoji nunca é mostrado: só diz do que a história trata.
export const EMOJI_MOTIF = {
  '🚉': 'train', '🚆': 'train', '🚂': 'train', '🚇': 'train', '🚄': 'train', '🚋': 'train',
  '✈️': 'plane', '🛫': 'plane', '🛬': 'plane', '🚌': 'bus', '🚍': 'bus', '🚕': 'car', '🚗': 'car', '🚙': 'car', '🚲': 'bike', '🛴': 'bike',
  '🧳': 'suitcase', '🗺️': 'map', '🧭': 'compass', '🌍': 'globe', '🌎': 'globe', '🌏': 'globe', '⛺': 'tent', '🏕️': 'tent',
  '🏖️': 'beach', '🏝️': 'beach', '⛱️': 'beach', '🏔️': 'mountain', '⛰️': 'mountain', '🗻': 'mountain', '🌊': 'sea', '🛶': 'sea', '⛵': 'sea', '🚢': 'sea', '🎣': 'sea',
  '🏡': 'house', '🏠': 'house', '🏘️': 'house', '🔑': 'key', '🗝️': 'key', '🚪': 'door', '🛗': 'door', '🛏️': 'bed', '🏨': 'bed', '🛎️': 'bell',
  '🎂': 'cake', '🧁': 'cake', '🎁': 'gift', '🎉': 'balloons', '🎈': 'balloons', '🥳': 'balloons', '🐕': 'dog', '🐶': 'dog', '🐱': 'cat', '🐈': 'cat',
  '🖼️': 'frame', '📷': 'camera', '📸': 'camera', '📹': 'camera', '✉️': 'letter', '📮': 'letter', '💌': 'letter', '📦': 'gift', '👶': 'baby', '🍼': 'baby', '💍': 'ring', '💒': 'ring',
  '👴': 'house', '👵': 'house', '👨‍👩‍👧': 'house', '👪': 'house', '👭': 'house', '👯': 'balloons',
  '☕': 'coffee', '🍵': 'coffee', '🥐': 'croissant', '🍽️': 'plate', '🍴': 'plate', '🧑‍🍳': 'plate', '🍳': 'plate', '🥖': 'baguette', '🍞': 'baguette',
  '🛒': 'cart', '🍅': 'fruit', '🍎': 'fruit', '🍓': 'fruit', '🥕': 'fruit', '🍷': 'wine', '🥂': 'wine', '🧀': 'cheese', '🛍️': 'bag', '👗': 'dress', '👕': 'dress', '👠': 'dress',
  '🏫': 'school', '🎓': 'school', '👩‍🏫': 'school', '🎒': 'backpack', '📚': 'books', '💼': 'briefcase', '🏢': 'building', '🏙️': 'building',
  '⏰': 'clock', '⌚': 'clock', '⏳': 'clock', '📖': 'book', '📕': 'book', '💻': 'laptop', '🖥️': 'laptop', '📞': 'phone', '☎️': 'phone', '📱': 'mobile', '📲': 'mobile', '📵': 'mobile',
  '💡': 'idea', '🧠': 'idea', '📝': 'pen', '✏️': 'pen', '🖊️': 'pen', '🗣️': 'chat', '💬': 'chat', '🤝': 'chat', '🗨️': 'chat',
  '🏛️': 'museum', '🎨': 'palette', '🎸': 'guitar', '🎻': 'note', '🎹': 'note', '🎵': 'note', '🎶': 'note', '🎤': 'mic', '🎬': 'camera', '🎭': 'museum',
  '🗞️': 'newspaper', '📰': 'newspaper', '⚽': 'ball', '🏋️': 'ball', '🎾': 'ball', '🏃': 'ball', '🎮': 'idea',
  '🌳': 'tree', '🌲': 'tree', '🌱': 'leaf', '🍂': 'leaf', '🌙': 'moon', '🌜': 'moon', '⭐': 'moon', '☀️': 'sun', '🌞': 'sun', '🥶': 'snow', '❄️': 'snow', '⛄': 'snow',
  // cauda longa: assuntos raros vão para o desenho mais próximo
  '🥞': 'plate', '🍕': 'plate', '🥗': 'plate', '🍝': 'plate', '🥩': 'plate', '🥧': 'plate', '👩‍🍳': 'plate', '🥦': 'fruit', '🍦': 'fruit', '🍫': 'fruit', '🍻': 'wine', '🧺': 'cart', '🧾': 'bag', '💸': 'bag', '👛': 'bag', '🏷️': 'bag', '🦷': 'pill', '🌡️': 'pill', '🆘': 'pill', '🚨': 'pill', '🛣️': 'car', '🚘': 'car', '🔊': 'mic', '📻': 'mic', '🎙️': 'mic', '📢': 'mic', '⛪': 'museum', '🏰': 'museum', '🏺': 'museum', '🏟️': 'museum', '🎟️': 'museum', '🎄': 'balloons', '🎆': 'balloons', '🎞️': 'camera', '📺': 'camera', '🌦️': 'sun', '⛈️': 'sun', '☔': 'sun', '💧': 'sun', '🔥': 'sun', '🐘': 'tree', '🐼': 'tree', '🦁': 'tree', '🐝': 'tree', '🌐': 'laptop', '📶': 'laptop', '🤖': 'laptop', '🧑‍💻': 'laptop', '📊': 'laptop', '📩': 'letter', '📨': 'letter', '🗒️': 'pen', '📄': 'pen', '📜': 'pen', '🗓️': 'pen', '🪑': 'house', '👨‍👩‍👦': 'house', '👩‍👦': 'house', '🛠️': 'house', '🧽': 'house', '🪴': 'leaf', '👟': 'dress', '👔': 'dress', '💇': 'dress', '🏊': 'sea', '🪂': 'mountain', '🕵️': 'chat', '🔮': 'chat', '💭': 'chat', '🤨': 'chat', '😠': 'chat', '😔': 'chat', '😩': 'chat', '🙄': 'chat', '😎': 'chat', '💔': 'chat', '🙏': 'chat', '🤲': 'chat', '🗯️': 'chat', '⚖️': 'building', '🗳️': 'building', '🏦': 'building', '🌆': 'building', '🔁': 'idea', '🇵🇹': 'globe',
  '💊': 'pill', '🏥': 'pill', '🩺': 'pill', '🤒': 'pill', '🌸': 'flower', '💐': 'flower', '🌻': 'flower', '🧘': 'yoga', '🕯️': 'moon',
};

// Palavras do título em português, para assuntos sem desenho próprio.
const WORDS = [
  [/estaç|trem|metrô|aeroporto|viag|ônibus|carro|táxi|bicic|hotel|praia|férias|mala|mapa/i, 'viagem'],
  [/casa|família|mãe|pai|avó|avô|irmã|filh|aniversário|casamento|bebê|gato|cachorro|vizinh|presente/i, 'casa'],
  [/café|padaria|restaurante|feira|mercado|compras|comida|jantar|almoço|cozinh|loja|liquida|roupa/i, 'comida'],
  [/escola|aula|professor|trabalho|escritório|entrevista|reunião|colega|estud|prova|projeto/i, 'escola'],
  [/museu|cinema|teatro|música|arte|cidade|rua|bairro|festa|notícia|jornal|concerto/i, 'cidade'],
  [/parque|campo|montanha|médico|saúde|doente|frio|calor|chuva|neve|jardim|natureza|esporte|ioga/i, 'natureza'],
];

// Desenho próprio para a ilustração de uma PALAVRA (opção de exercício, vocabulário da lição). Carinhas e gestos
// (😊 🙏 🤷 👋…) não viram desenho genérico: a palavra fica só com o texto, sem emoji de reserva.
const FACE = /[\u{1F600}-\u{1F64F}\u{1F910}-\u{1F9FF}\u{1F440}-\u{1F450}\u{1F590}-\u{1F596}\u{270B}\u{270C}\u{261D}]/u;
export function wordMotif(emoji) {
  if (!emoji || FACE.test(emoji)) return null;
  return EMOJI_MOTIF[emoji] || null;
}

export function artFor(item) {
  const m = EMOJI_MOTIF[item?.emoji];
  if (m) return { motif: m, theme: MOTIF_THEME[m] };
  const text = `${item?.pt || ''} ${item?.title || ''} ${item?.desc || ''}`;
  const hit = WORDS.find(([re]) => re.test(text));
  const theme = hit ? hit[1] : 'cidade';
  return { motif: THEMES[theme].motif, theme };
}

// Camadas de fundo, iguais para todos os desenhos: uma forma suave (varia entre 3, pelo nome) e a sombra no chão.
// Ficam sem traço, no tom MID do tema. Dão profundidade sem gradiente.
const BACKDROPS = [
  ['circle', { cx: 32, cy: 31, r: 23, fill: 'MID', stroke: 'none' }],
  ['rect', { x: 10, y: 9, width: 44, height: 44, rx: 14, fill: 'MID', stroke: 'none' }],
  ['path', { d: 'M11 55 V31 Q11 9 32 9 Q53 9 53 31 V55 Z', fill: 'MID', stroke: 'none' }],
];
const SHADOW = ['ellipse', { cx: 32, cy: 55.5, rx: 17, ry: 2.6, fill: 'MID', stroke: 'none' }];
export function layered(motif) {
  const body = MOTIFS[motif] || MOTIFS.book;
  const h = [...motif].reduce((n, c) => n + c.charCodeAt(0), 0);
  return [BACKDROPS[h % BACKDROPS.length], SHADOW, ...body];
}
