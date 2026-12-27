# DESIGN.md — Le Canard

Lei visual do app. Toda tela nova ou revisada segue este arquivo e a skill `.claude/skills/skill-2-0`.
Os valores moram em `src/theme/index.js`: nunca escreva cor, tamanho ou raio solto numa tela.
Fonte da identidade: PDF "Identidade visual do Le Canard" (dez. 2026). Este arquivo substitui as versões
anteriores ("Bleu canard", "Minimalismo"); nada delas continua valendo.

## Conceito: o pato tem um café
O Le Canard é o café onde o pato de óculos escuros te recebe todo dia, te serve francês em doses curtas e comemora
cada frase que sai. Três pilares:
1. **Café parisiense**: toldo listrado rouge e creme, papel quente, tinta escura, luz âmbar no escuro.
2. **Pato anfitrião**: recebe, serve, torce e comemora. Grande, de óculos, com fala curta. Nunca enfeite, nunca cobrador.
3. **Jornada por Paris**: progresso é trajeto (trilha-metrô, estações, carimbo VALIDÉ). Não se inventa um segundo sistema.

O app **não é** sala de aula (nada de vermelho de correção em título), **não é** cassino (XP e ofensiva celebram,
nunca ameaçam), **não é** clone de Duolingo (nada de verde-limão nem mascote gritando) e **não é** minimalista bege
(espaço em branco sim, ausência de cor não).

**Teste de identidade**: tampando o nome do app, a tela é reconhecível como Le Canard em 2 segundos, pelo toldo,
pelo rouge ou pelo pato de óculos. Se "podia ser qualquer app de estudo", a tela não passou.

## Cor
### Papéis
| Papel | Token | Claro | Escuro |
|---|---|---|---|
| Fundo (papel / noite) | `bg` | `#FBF3E4` | `#0E1526` |
| Cartão | `surface` | `#FFFDF7` | `#182238` |
| Campo, trilho, prato | `surface2` | `#F1E4CC` | `#222F4A` |
| Gaveta, diálogo, celebração | `raised` | `#FFFDF7` | `#263453` |
| Texto 1 / 2 / 3 | `text` `text2` `text3` | `#1D1A16` `#5A5148` `#6C6153` | `#F4EFE6` `#B9C2D6` `#97A2BC` |
| **Rouge (assinatura)** | `accent` / `onAccent` | `#C93B2E` / `#FFF6E9` | `#FF7A59` / `#1D1206` |
| Rouge como texto pequeno | `accentText` | `#B02E22` | `#FF7A59` |
| Bleu canard (tinta) | `primary` `link` `icon` `ink` | `#0F4C5C` | `#7FD1D8` |
| Âmbar (recompensa) | `xp` `gold` / `xpText` | `#FFB03A` / `#8A5A00` | `#FFC24D` |
| Acerto / erro | `success` / `error` | `#1F7A4D` / `#B42A38` | `#3DCB82` / `#FF7580` |
| Hero da lição (marinho) | `hero` / `heroText` | `#14213D` / `#FFF6E9` | `#14213D` / `#F4EFE6` |
| Barra de abas | `tabBar` / `tabActive` / `tabPill` | `#FFFDF7` / `#B02E22` / `#F9E3DC` | `#0B1120` / `#FF7A59` / `#2A1E22` |
| Fundo de cena | `sceneBg` / `halo` | `#F1E4CC` / — | `#1B2A4A` / âmbar 22% |

Botões (`t.btn`): **primary = rouge** (`#C93B2E` com texto `#FFF6E9`, borda inferior 3dp `#9E2A20`; no escuro `#FF7A59`
com texto `#1D1206`). **secondary = tonal rouge suave** (`#F9E3DC` com texto `#B02E22`). Desabilitado `disabledBg`/`disabledFg`
(≥ 4,5:1 nos dois temas). **Um primário por tela.**

### Regras de uso
- **Rouge pode**: botão primário (um por tela), toldo do destaque e divisores de assinatura, "você está aqui" (lição atual,
  passo atual, aba ativa), lenço do pato, carimbo, selo de marco.
- **Rouge não pode**: texto corrido, parágrafo, lista inteira, fundo de tela ou de cartão comum, erro (erro tem o
  vermelho dele, mais fechado), acerto, ícone de lista repetido (ícone de lista é tinta ou bleu canard).
- **Proporção**: teto de 12% da área visível de cada tela; até 25% só no fim de lição e em celebração. **Sem piso**: tela com
  menos de 4% está certa. Não se inventa botão nem faixa rouge para bater número.
- **Filtro selecionado** é "você está aqui": rouge cheio com check, 44dp. Chave ligada também.
- **Âmbar é recompensa**: XP, ofensiva, baú, marco. Em lista (missões), só no ícone e na barra, nunca no fundo. Nunca botão de ação comum. XP ganho sempre com sinal e âmbar ("+20 XP").
- **Bleu canard é tinta**: link, ícone informativo, placa de unidade, linha de progresso secundária. Nunca fundo de bloco
  grande no claro; no escuro, nunca fundo.
- **Escuro = noite em Paris, sem verde**: em todo token escuro de fundo, o canal azul é maior que o verde. Verde só em
  `success` e em cena desenhada. Cena no escuro tem fundo marinho `#14213D`→`#1B2A4A` com halo âmbar atrás do pato;
  proibido prato creme flutuando. O pato não apaga no escuro: quem apaga é o fundo.
- **Metrô**: cores de linha (`METRO`) fixas nos dois temas, só na trilha e na bolinha da unidade.
- **Hex solto em tela é proibido**: tudo entra por token. Arte (motifs, cenas, `ART`) mora em arquivos de arte.

### Contraste (WCAG 2.2 AA, conferido)
`npm run checar` recalcula todos os pares, inclusive `text3` sobre `surface2` e `raised`.
Claro: `text` 15,7 · `text2` 7,0 · `text3` 5,5 (4,8 no prato) · rouge/`onAccent` 4,7 · `accentText` 5,8 · bleu 8,6 · `xpText` 5,4 · hero 14,9.
Escuro: `text` 15,9 · `text2` 10,2 · `text3` 7,0 (4,8 na gaveta) · rouge 7,1 nos dois sentidos · link 10,4 · âmbar 11,3 · hero 14,0.

## Mascote: o anfitrião, não o enfeite
Um pato só: `DuckIllustration` (`art/illustration.js`). `Duck.js` fica no máximo como selo (≤ 40dp).
Padrão do componente: **óculos escuros + lenço rouge**. Tirar os óculos exige motivo escrito no código; ele só tira
dormindo (vazio noturno, sem revisão) e ouvindo de olhos fechados (escuta). Erro não tira os óculos nem entristece:
ele inclina a cabeça e torce junto.

| Contexto | Tamanho | Regra |
|---|---|---|
| Home (anfitrião) | 120–160dp | Fora de cartão, sobre o papel, com balão de fala |
| Destaque de aba | 96–128dp | Um por aba. Cena com fundo próprio, sem prato |
| Exercício | 72–96dp | Ao lado do enunciado, centro alinhado; fone encostado na cabeça |
| Fim de lição / celebração | 160–220dp | Centro da tela; maior elemento depois do título |
| Estado vazio | 112–144dp | Ele convida; nunca menor |
| Avatar / selo / aba | 28–40dp | Só a cabeça, de óculos |
| Topo do Perfil | 96dp | Recebe pelo nome ("Bonjour, Nome !"), nome inteiro. Se a maior palavra não cabe ao lado, a fala desce para baixo do pato |
| Capa da Biblioteca | 72–96dp | Cenário, pose e objeto por título (`art/covers.js`); nenhuma capa repete a vizinha |
| Entrada de treino | 96–128dp | Cena própria por treino (`treino-*` em `art/illustration.js`), sob o toldo |

**Proibido pato entre 41 e 71dp.** Lenço rouge sempre presente a partir de 72dp. Contorno `#2E2723` fica.

**Voz**: uma fala por tela, no máximo 8 palavras, numa linha, em balão de papel com cauda; francês em Fraunces itálico
17–20, português 15–16. A fala reconhece o que já foi feito antes de pedir o próximo passo; nunca cobra, nunca ameaça a
ofensiva. Falas fixas: manhã "Bonjour ! Café e uma lição?", noite "Bonsoir. Uma rodada curta?", acerto "Voilà ! Era isso
mesmo.", erro "Quase. Olha o truque aqui.", fim "Validé ! Mesa reservada amanhã.", meta "Meta do dia servida. Santé !",
sem revisão "Nada vencendo. Descansa ou avança?", ofensiva "Dia novo na conta. On continue !".
Humores: happy, proud, encouraging, listening, speaking, resting + host (xícara), stamping (carimbando), toast (brinde),
sleepingChair (dormindo na cadeira). Pisca a cada 3–6s; pulinho no acerto. Nada em loop infinito novo.

## Elemento-assinatura: o toldo (`Awning`)
Componente único em `src/components/Awning.js`, variantes `hero` e `divider`. Nenhuma tela desenha o seu.
- Faixas verticais alternadas rouge/creme de 18–24dp (claro `#C93B2E`/`#FFF6E9`; escuro `#B23A2C`/`#E8DCC4`).
- Altura: `hero` 14–20dp; `divider` 10–14dp; fim de lição até 32dp. Nunca acima de 24dp fora do fim de lição.
- Borda inferior ondulada: um semicírculo de raio 6–8dp por faixa, contorno de tinta 1,5dp só na onda. Sem sombra, sem gradiente.
- **Aparece**: topo do destaque de Hoje, Praticar, Falar e Ler; topo da cena de entrada de treino; divisor antes da seção principal da home; topo do fim de
  lição e do onboarding; ícone do app e splash (pato de óculos sob o toldo); cartaz do Clube.
- **Não aparece**: Configurações, listas, formulários, dentro de exercício, como fundo de cartão comum. **Máximo 2 por tela.**

## Tipografia: francês é o maior texto da tela
Fraunces (títulos, francês, números) + Nunito (corpo). No máximo essas duas famílias.
| Uso | Fonte e tamanho |
|---|---|
| Frase em francês (exercício, fala) | Fraunces itálico 24–32 (fala do pato 17–20). Maior texto da tela de exercício |
| Título de aba | Fraunces 700 30–36; francês acima em itálico 15–17 rouge ou bleu canard |
| Saudação com nome | Fraunces 700 28–34, nome em itálico |
| Número-herói | Nunito 800 ou Fraunces 700, 36–48 tabular; um por tela; fora de celebração teto 44 |
| Título de cartão | Fraunces 600 20–24; rótulo pequeno só onde informa |
| Corpo / metadado | Nunito 500 16/24 / 600 13; nada abaixo de 12 |
| Botão | Nunito 700 15–17, caixa normal (caixa alta só em placa e letreiro de metrô) |
Leitura longa: serifada 18/28; palavra tocada com fundo âmbar suave `#FBEFD3`. Fonte grande do sistema acima de 130%:
empilha e tira desenho decorativo (`useLargeText()`).

## Coração
### Celebrações (tetos)
| Momento | O que acontece | Teto |
|---|---|---|
| Acerto | Pulinho do pato 6–10dp, check verde, "+XP" âmbar sobe 16–24dp e some, háptico leve | 600ms, sem bloquear o próximo toque |
| Erro | Sem som de erro, sem vermelho em título; pato inclina a cabeça; resposta certa é o maior texto | — |
| Fim de lição | Tela cheia: toldo no topo, pato 160–220dp carimbando, VALIDÉ 1,3→1,0 e −6°, 3 números-herói, botão rouge fixo | 1,2s |
| Meta do dia | Anel fecha em âmbar, brinde do pato, confete só rouge/creme/âmbar, 24–40 peças | 1,5s, uma vez por dia |
| Ofensiva nova | Chama acende, número conta de n−1 até n, fala do pato; à noite cena marinho com halo | 900ms |
| Subiu de divisão | Cartaz do clube com toldo, divisão em serifada 40–48, escada acende o degrau novo | 1,5s |
**Som**: três sons curtos, só: acerto (2 notas, 180–260ms), carimbo (baque seco, 120–180ms), brinde (vidro leve, 300–450ms).
Volume abaixo da voz; respeita o silencioso. **Háptico**: leve no acerto, médio no carimbo e na meta, nenhum no erro;
máximo 2 vibrações por tela. **Redução de movimento**: tudo vira estado final (carimbo pousado, sem confete, sem contagem).
Nenhuma celebração precisa ser dispensada para continuar, exceto o fim de lição (tela própria).

### Home reconhece antes de cobrar
Ordem: saudação com nome → fala do pato reconhecendo o progresso real ("4 dias seguidos, 340 XP. On continue ?") →
lição do dia sob o toldo → o que falta. **Zero nunca é o maior número da tela**: "0 de 6" vira "6 estações até o próximo
marco" ou some; meta em 0% mostra o anel vazio com "uma rodada de 5 minutos já conta". Número-herói é sempre conquista;
falta é texto secundário 13–14.

### Estado vazio convida
Pato 112–144dp fora de cartão, título em serifada 22–26, uma frase do porquê, um botão rouge com a ação que resolve.
**Proibido título de vazio começando com "Nada" ou "0".**

### Offline discreto
Sem pílula global permanente. Aviso só na transição (caiu/voltou), 3–5s, e some. Onde a conexão muda o que dá para
fazer: ícone pequeno na barra superior ou nota dentro do cartão afetado. Onde offline não muda nada (lição, revisão,
leitura salva), nenhum aviso. O cartão offline completo (`Offline.js`) fica para telas que dependem de rede.

## Movimento
| Tipo | Duração | Curva |
|---|---|---|
| Toque e resposta de botão | 100–140ms | standard |
| Entrada de componente | 200–280ms | enter |
| Cascata de abertura | 40–50ms por item, teto 300ms | enter |
| Barra e anel de progresso | 360–520ms, só transform | enter |
| Carimbo VALIDÉ | 220–300ms, escala e rotação | mola sem quique |
| Pulinho do pato | 320–420ms, sobe e volta | mola sem quique |
Anima: chegada do anfitrião (sobe 12–20dp com fade, uma vez por abertura), toldo do destaque (desce 8dp), números que
contam, carimbo, anel da meta. Nunca anima texto corrido, lista longa, ícone de aba em loop, fundo. O nó atual da trilha
respira no máximo 3 vezes. Motor: `Animated` (sem Reanimated). Redução de movimento: estado final imediato em tudo.

## Sistema (não muda com a identidade)
- **Medidas**: componente comum até 25% da altura da tela; nenhum vão acima de 15%; toque mínimo 44dp; texto 4,5:1 nos dois
  temas. **Exceção, cartão-herói**: 30% a 55% da altura, um por tela. Aprovados: Falar 55% (microfone), Ler 47% (história da
  semana), Hoje 36% (lição do dia), entrada de treino 30% a 38% (cena de 220 a 300dp). Lista agrupada, gaveta e tabela não contam como componente.
- **Lista de conteúdo** (`ArtRow`): linha de 64 (60–72dp), desenho no traço do pato em 44, título em tinta, apoio um tom abaixo,
  barra só com progresso real. Bloqueado = um tom abaixo + cadeado; nunca opacidade em cima de texto.
- **Zero não aparece**: sem dado, uma frase de convite, e nenhuma frase de vazio se repete entre telas.
- **IA desligada**: convite curto que abre `/ia`; o passo a passo da chave é um só (`AiSteps`). "Precisa de chave" uma vez por tela.
- **Antes de todo push**: `npm run checar` (lint, cor fora de token, contraste e escuro sem verde).
- Nada esticado para preencher tela. Espaço que sobra vira
  respiro distribuído, no máximo 48dp entre blocos. Na entrada de treino, cena, título, explicação e botão dividem a sobra por
  igual, com vão de no máximo 15% da altura.
- **Capa da Biblioteca**: desenho de 108dp, cartão inteiro de 150 a 190dp. 7 categorias × 4 cenários, só com as cores que as
  cenas já usam; no escuro, marinho e luz âmbar.
- **Espaço e raio**: grade de 4; margem lateral 20. Raios `radius` 8 · 12 · 16 · 24 · pílula; aninhado = externo − espaço (`inner()`).
- **Relevo** (`elevation(t, n)`): nível 1 = fio de contorno `hairline`; nível 2 (gaveta, diálogo, flutuante) = sombra suave
  no claro, tom `raised` + borda no escuro.
- **Ícones**: uma família (`Icon.js`), traço óptico; nada de emoji como ícone de interface.
- **Toque**: alvo ≥ 44/48 (use `hitSlop`); botão só de ícone tem `accessibilityLabel`; estado nunca só por cor.
- **Francês** marcado `accessibilityLanguage="fr-FR"`.
- **Avisos**: diálogo só para decisão e erro que precisa ser lido; confirmação vira toast; ação destrutiva com "Desfazer".
- **Gaveta**: sobe e sai por baixo, cabeçalho fixo com alça, título e X; fecha por X, toque fora, voltar e arrastar.
- **Blocos**: Destaque (um por tela) · Prateleira (capas que rolam, "Ver tudo") · Grade "Ver tudo" · Lista agrupada · Gaveta.
- **Motivação sem culpa**: palavra "ofensiva" (nunca "streak"); sem "está em risco", "não perca", pato triste ou aflito.
- **Navegação, estrutura das telas, dados, SecureStore, trilha-metrô e liga opcional** ficam como estão.
