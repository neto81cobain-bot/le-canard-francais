// Pluralização por regra (Le Canard 3, 7.5): "1 par", "2 pares" — nunca "1 pares".
// pl(3, 'lição', 'lições') → "3 lições". Use em todo contador que mostra número + palavra.
export const pl = (n, one, many) => `${typeof n === 'number' ? n.toLocaleString('pt-BR') : n} ${Number(n) === 1 ? one : many}`;
export const word = (n, one, many) => (Number(n) === 1 ? one : many);
