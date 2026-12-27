// Nota da fala: número escrito e falado valem o mesmo. Roda com `npm test` e dentro do `npm run checar`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compareSpoken, hasSpeech, numberToFrench } from '../src/engine/spoken.js';

const nota = (alvo, ouviu) => compareSpoken(alvo, ouviu).score;
const cem = (alvo, ouviu) => assert.equal(nota(alvo, ouviu), 100, `"${alvo}" × "${ouviu}" = ${nota(alvo, ouviu)}`);
const DE_0_A_20 = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];

DE_0_A_20.forEach((w, n) => test(`${n} = ${w}, sozinho e em frase, nos dois sentidos`, () => {
  assert.equal(numberToFrench(n), w);
  cem(w, String(n)); cem(String(n), w); cem(w, w.replace('-', ' '));
  cem(`Il y a ${w} enfants.`, `Il y a ${n} enfants`); cem(`Il y a ${n} enfants.`, `il y a ${w} enfants`);
}));
test('número errado nunca vale como certo (0 a 20, todos contra todos)', () => {
  DE_0_A_20.forEach((w, a) => DE_0_A_20.forEach((_, b) => { if (a !== b) { assert.ok(nota(w, String(b)) < 100, `${w} × ${b}`); assert.ok(nota(`J'ai ${w} ans`, `j'ai ${b} ans`) < 100, `${w} × ${b} em frase`); } }));
});
test('o caso que deu origem: il y a deux enfants', () => cem('Il y a deux enfants.', 'Il y a 2 enfants.'));
test('1 vale un e une', () => { cem('Une baguette, s’il vous plaît.', "1 baguette s'il vous plaît"); cem('Un café.', '1 café'); });
test('sem algarismo, un e une continuam diferentes', () => assert.ok(nota('Une baguette', 'un baguette') < 100));
test('números acima de 20', () => {
  for (const [w, n] of [['vingt et un', 21], ['vingt-deux', 22], ['trente et un', 31], ['cinquante-cinq', 55], ['soixante-dix', 70], ['soixante et onze', 71], ['soixante-quinze', 75], ['quatre-vingts', 80], ['quatre-vingt-un', 81], ['quatre-vingt-dix', 90], ['quatre-vingt-dix-neuf', 99], ['cent', 100], ['cent un', 101], ['deux cents', 200], ['deux cent cinquante', 250], ['mille', 1000], ['deux mille vingt-six', 2026]]) { cem(w, String(n)); cem(String(n), w); }
  cem('mille cinq cents habitants', '1 500 habitants');
});
test('vingt et une', () => cem('Vingt et une heures.', '21 heures'));
test('horas', () => {
  cem('Il est huit heures.', 'Il est 8h.'); cem('Il est huit heures.', 'il est 8 heures'); cem('Il est une heure.', 'Il est 1h');
  cem('Il est huit heures et demie.', 'Il est 8h30.'); cem('Il est huit heures trente.', 'Il est 8h30.'); cem('Il est huit heures trente.', 'Il est 8:30');
  cem('Il est sept heures et quart.', 'Il est 7h15'); cem('Il est neuf heures moins le quart.', 'Il est 8h45'); cem('Il est midi.', 'il est 12h');
  cem('Dans le train de 14 h.', 'dans le train de quatorze heures'); cem('Le train de 14 h 30.', 'le train de 14h30');
});
test('preço, porcentagem, peso e ordem', () => {
  cem('Ça fait trois euros.', 'Ça fait 3 €.'); cem('Ça fait deux euros cinquante.', 'ça fait 2,50 €'); cem('Dix pour cent.', '10%');
  cem('Deux kilos de pommes.', '2 kg de pommes'); cem('Le premier mai.', 'le 1er mai'); cem('Le deuxième étage.', 'le 2e étage'); cem('Le cinquième étage', 'le 5ème étage');
});
test('número errado continua contando como erro', () => {
  assert.ok(nota('Il y a deux enfants.', 'Il y a 3 enfants.') <= 80);
  assert.ok(nota('Il est huit heures.', 'Il est 9h.') < 100);
  assert.ok(nota('Il est huit heures et demie.', 'Il est 8h15.') < 100);
});
test('a tela mostra cada palavra escrita uma vez, com o próprio resultado', () => {
  assert.deepEqual(compareSpoken('Il a dix-sept ans.', 'il a 17 ans').words.map((w) => [w.display, w.status]), [['Il', 'good'], ['a', 'good'], ['dix-sept', 'good'], ['ans', 'good']]);
  assert.deepEqual(compareSpoken('Il y a deux enfants.', 'il y a 3 enfants').words.map((w) => w.status), ['good', 'good', 'good', 'miss', 'good']);
});
test('silêncio e frase sem número', () => { assert.equal(nota('Bonjour', ''), 0); cem('Bonjour !', 'bonjour'); assert.ok(nota('Je voudrais un café', 'je veux un thé') < 70); });
test('só algarismos não é silêncio', () => { assert.ok(hasSpeech('2')); assert.ok(hasSpeech('1, 2, 3.')); assert.ok(!hasSpeech(' ... ')); cem('un, deux, trois', '1, 2, 3.'); });
