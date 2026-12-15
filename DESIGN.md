# DESIGN.md — Le Canard

Lei visual do app. Toda tela nova ou revisada segue este arquivo e a skill
`.claude/skills/skill-2-0`. Os valores moram em `src/theme/index.js`: nunca escreva cor,
tamanho ou raio solto numa tela. Se algo aqui conflitar com o gosto do momento, vale o arquivo.

## Assinatura (repaginada "Bleu canard")
- **Azul-pato** (`hero` `#0B4A50` claro / `#11393D` escuro): o cartão de destaque de cada aba é um `Hero`
  com textura de **ondas** (`Waves`, linhas finas em `heroLine`), lembrando água do canal.
- **Fraunces** nos títulos e números (`fonts.display` 700, `displaySemi` 600). Itálico de Fraunces só para francês
  e para o nome da pessoa na saudação. Nunito para o resto.
- **Laranja do bico** (`accent`, texto `onAccent`): só a lição atual da trilha, o passo atual e o botão flutuante.
  Nunca é o único sinal de um estado.
- **Rótulo pequeno** (`Eyebrow`) acima de cada título de cartão: diz o que é o cartão antes do título.
- **O Canard** aparece em poucos estados ligados a situações reais. Ele torce, nunca cobra.

## Cores com papel fixo
| Papel | Token | Claro | Escuro |
|---|---|---|---|
| Fundo | `bg` | `#F3EFE6` | `#0D1415` |
| Container | `surface` | `#FFFDF8` | `#152022` |
| Campo, trilho | `surface2` | `#E9E3D6` | `#1C2B2D` |
| Texto 1 / 2 / 3 | `text` `text2` `text3` | `#10292C` `#3F5457` `#566768` | `#EEF1EC` `#B5C2C0` `#8C9B99` |
| Marca, link, ícone, progresso | `primary` `link` `icon` `ink` | `#0D5E64` | `#74CFCB` / link `#8EDCD8` |
| Fundo suave da marca | `primarySoft` `tabPill` | `#DCEBE8` | `#173638` |
| Destaque (bico) | `accent` / `onAccent` | `#F39A3D` / `#1E1206` | `#FFA24C` |
| Ofensiva | `streak` | `#C4511A` | `#FF7A2F` |
| XP e recompensa | `xp` | `#9C6B00` | `#FFC23D` |
| Erro | `error`, `btn.error` | `#B42A38` | `#FF6B76` |
| Acerto | `success` | `#1F7A4D` | `#3DCB82` |
| Contorno de campo | `inputBorder` | `#857C6B` | `#6E8382` |

Botões (`Button variant`): `primary` sólido azul-pato · `inverse` claro sobre o `Hero` · `secondary` tonal
(`primarySoft`) · `outline` · `ghost` · `success` / `danger`. **Um primário por tela.**

Cor por família de treino (`toneOf` em `Home.js`): escuta verde-água, escrita verde, fala coral,
palavras e gramática ocre, provas e viagem ameixa, rapidez azul-pato.

## Contraste (WCAG 2.2 AA, conferido nos dois temas)
- Texto: 4.5:1 (texto grande 3:1). Ícone que informa, borda de campo e estado: 3:1.
- Conferidos: `text3` 4.86 no fundo claro, `primary`/`onPrimary` 7.37, `heroText` no `hero` 8.84, `text3` escuro 5.76.
- Selo numérico (pendentes) usa o par `btn.error.bg` / `btn.error.fg`, nunca branco fixo.

## Tipografia (`type` no tema)
h1 Fraunces 700 34/40 · h2 Fraunces 700 26/32 · h3 Fraunces 700 21/27 · num Fraunces 24/28 com algarismos tabulares ·
eyebrow Nunito 800 12/16 · title Nunito 800 17/23 · body Nunito 500 16/23 · small Nunito 600 14/20 ·
caption Nunito 700 13/18 · fr Fraunces 600 itálico 22/30. Nada abaixo de 12. Texto que informa não é cortado em uma linha.

## Espaço, raio e superfície
- Grade de 4. Margem lateral 20. Entre seções 32 a 36; dentro da seção 8 a 16.
- Raio: `radius` = sm 8, md 12, btn 16, lg 18, xl 28, pílula. Botões 16 (pequenos 12). `Hero` 28.
- Opções de exercício têm borda inferior de 3 (sensação de tecla); selecionada = borda `primary` e fundo `primarySoft`.
- Barra de abas: ícone ativo dentro de uma pílula `tabPill`.
- Dois níveis: fundo + container. Sombra só no segmento ativo das abas da Home.

## Estados
- Todo botão só de ícone tem `accessibilityLabel`; alvo de toque ≥ 44 (use `hitSlop`).
- Opção, peça e par anunciam o estado (`accessibilityState.selected`); o resultado de cada questão é anunciado ao leitor de tela.
- Bloqueado = cadeado, nunca só um ponto ou só cor.
- Feito hoje = check verde no card. Pendente = selo com número.
- Vazio explica o porquê e oferece a ação (`Empty` em `ui.js`).

## Motivação sem culpa
O pato mostrado nunca fica triste ou aflito (`friendlyFace` em `Duck.js`). Errar ou não passar não toca som de erro no fim nem pinta o título de vermelho.
Uma palavra para os dias seguidos: **ofensiva** (nunca "streak"). Texto de botão em caixa normal, nunca em caixa alta.
Sem "está em risco", "não perca", pato aflito ou triste por falta de prática.
Diga o que a pessoa ganha ("uma rodada de 5 minutos já conta") e celebre marcos.
