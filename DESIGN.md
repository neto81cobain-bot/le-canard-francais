# DESIGN.md — Le Canard

Lei visual do app. Toda tela nova ou revisada segue este arquivo e a skill
`.claude/skills/skill-2-0`. Os valores moram em `src/theme/index.js`: nunca escreva cor,
tamanho ou raio solto numa tela. Se algo aqui conflitar com o gosto do momento, vale o arquivo.

## Assinatura
- **Azul da noite de Paris** (`hero`) no cartão de destaque de cada aba, com a faixa tricolor pequena no topo.
- **Laranja do bico** (`primary` `#FF9F2E`, texto `#1A1206`): só no botão principal da tela e na lição atual da trilha.
- **Fraunces itálica** só para francês (títulos de lição, frases, nomes em francês dos cards). Nunito para o resto.
- **O Canard** aparece em poucos estados ligados a situações reais. Ele torce, nunca cobra.

## Cores com papel fixo
| Papel | Token | Claro | Escuro |
|---|---|---|---|
| Fundo | `bg` | `#F7F3EC` | `#0F1115` |
| Container | `surface` | `#FFFFFF` | `#191C22` |
| Campo, trilho | `surface2` | `#EFE9DF` | `#22262E` |
| Texto 1 / 2 / 3 | `text` `text2` `text3` | `#121A33` `#454E68` `#5E6780` | `#F3F4F7` `#B9BEC9` `#8F95A2` |
| Link, ícone, progresso | `link` `icon` `ink` | `#2E4FC7` | `#AFC0FF` `#8FA8FF` `#7C9BFF` |
| Ofensiva | `streak` | `#F26A1B` | `#FF7A2F` |
| XP e recompensa | `xp` | `#A87400` | `#FFC23D` |
| Erro | `error`, `btn.error` | `#B42A38` | `#FF6B76` |
| Acerto | `success` | `#1F7A4D` | `#3DCB82` |
| Contorno de campo | `inputBorder` | `#8C8577` | `#767B88` |

Cor por família de treino (`toneOf` em `Home.js`): escuta verde-água, escrita verde, fala coral,
palavras e gramática ocre, provas e viagem ameixa, rapidez azul. Ícone na cor, círculo com 12% (claro) ou 16% (escuro) dela.

## Contraste (WCAG 2.2 AA, conferido nos dois temas)
- Texto: 4.5:1 (texto grande 3:1). Ícone que informa, borda de campo e estado: 3:1.
- Selo numérico (pendentes) usa o par `btn.error.bg` / `btn.error.fg`, nunca branco fixo.
- O laranja do bico não passa 3:1 sobre o papel: nunca é o único sinal de um estado. Progresso usa `ink`.

## Tipografia (`type` no tema)
h1 Nunito 900 30/36 · h2 Nunito 900 24/30 · h3 Nunito 800 20/26 · title Nunito 800 17/23 ·
body Nunito 500 16/23 · small Nunito 600 14/20 · caption Nunito 700 13/18 · fr Fraunces 600 itálico 22/30.
Números sempre com `tnum`. Nada abaixo de 12. Texto que informa não é cortado em uma linha: use até 2.

## Espaço, raio e superfície
- Grade de 4. Margem lateral 20. Entre seções 24 a 32; dentro da seção 8 a 16.
- Raio: `radius` = 10, 14, 20, 24, pílula. Botões são pílula.
- Dois níveis: fundo + container. Sem sombra, sem gradiente, sem brilho.
- Cards em grade de 2 colunas para treinos; listas com linha de 1px para consulta (sons, configurações).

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
