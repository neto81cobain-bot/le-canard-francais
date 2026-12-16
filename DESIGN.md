# DESIGN.md — Le Canard

Lei visual do app. Toda tela nova ou revisada segue este arquivo e a skill
`.claude/skills/skill-2-0`. Os valores moram em `src/theme/index.js`: nunca escreva cor,
tamanho ou raio solto numa tela. Se algo aqui conflitar com o gosto do momento, vale o arquivo.

## Assinatura (repaginada "Bleu canard")
- **Azul-pato com ondas** (`Hero`, `hero` `#0B4A50` claro / `#11393D` escuro) é **só da lição**: a lição do dia em Aprender,
  a abertura da aula e o resultado. Nenhuma outra aba usa o `Hero` (se tudo é destaque, nada é: Von Restorff).
- **Cada aba tem um destaque com forma própria**, em papel (`surface`, raio `xl`):
  Aprender = cartão azul da lição · Praticar = número do dia em Fraunces 64 na cor `ink`, faixa de tinta à esquerda e o botão primário ·
  Falar = o microfone (alvo de 112 dentro de dois anéis, 184 no total) · Clube = cartaz com faixa tricolor larga, nome da divisão em
  itálico 56 e escada de degraus · Perfil = nome do título em itálico 48 com a barra até o próximo.
- **Título de aba** (`TabTitle`): nome em português em Fraunces 34 e, acima, o mesmo nome em francês em itálico (`link`).
- As abas internas de Aprender (Hoje/Trilha/Explorar) são texto com sublinhado de tinta, nunca caixa segmentada.
- **Fraunces** nos títulos e números (`fonts.display` 700, `displaySemi` 600). Itálico de Fraunces só para francês
  e para o nome da pessoa na saudação. Nunito 400/700 para o resto.
- **Papel com relevo**: cards brancos sobre o creme com borda fina e sombra baixa (ver Relevo).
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
Duas famílias, dois pesos de Nunito (400 corpo, 700 ênfase; `bodyHeavy` também aponta para 700: o 800 deixava o app infantil).
display Fraunces 700 40/44 · h1 32/38 · h2 24/30 · h3 Fraunces 600 20/26 · title Nunito 700 17/22 · body 16/24 ·
small 14/20 · caption 13/18 · eyebrow Nunito 700 13/18 · num Fraunces 24/28 tabular · fr Fraunces 600 itálico 22/30 · frBig 28/36.
Títulos grandes com letterSpacing negativo (-0.2 a -1). Escala: 13 / 14 / 16 / 20 / 24 / 32 / 40 (64 só no número do destaque).
**Itálico de Fraunces é a marca do francês**: só em texto francês (nome da unidade, frases, "À toi !"). Título de lição
(mistura PT e FR) e números são sempre em pé. Nada abaixo de 12.

## Ícones
- Uma família (`Icon.js`), traço óptico: `opticalStroke` mantém a linha entre ~1.6 e 2px na tela em qualquer tamanho.
  Não passe `stroke` grosso para "destacar": destaque com `IconTile`.
- `IconTile` (fundo tonal, raio 30% do lado, ícone em 50%) para todo ícone que abre linha, card ou missão.
  Tons com papel fixo: brand, success, xp, streak, error, neutral, hero.
- Metáfora certa: notícias = `newspaper`, música = `music`, viagem = `plane`, mãos livres = `car`, diário = `notebook`,
  cultura = `croissant`, teatro = `mask`, TCF = `cap`, offline = `cloudOff`. Nada de emoji como ícone de interface.

## Identidade: Paris (metrô, placas, bilhetes)
O Le Canard é dono de Paris, como o Duolingo é dono do mascote. Toda peça nova usa um destes objetos, nunca a grade
genérica de "ícone num quadradinho + título".
- **Letreiro** (`fonts.sign`, Barlow Condensed): só em sinalização, em maiúsculas: placa, estação, bilhete, painel.
- **Trilha = linha de metrô**: cada unidade tem a cor de uma linha real (`METRO`); cada lição é uma estação; a próxima
  mostra "VOUS ÊTES ICI" e o pato. A linha inteira é tocável.
- **Unidade = placa de rua** (`Plaque`): esmalte azul `PLAQUE.bg`, filete branco, moldura verde, selo da linha com o número.
- **Lição do dia = painel de partidas** (`DepartureBoard`): o único painel grafite do app nos dois temas, texto âmbar.
- **Treinos e atalhos = bilhetes**: canhoto colorido com ícone branco, picote tracejado e entalhes, nome em letreiro.
- **Progresso da aula = trecho de linha** (`MetroProgress`); **fim da aula = bilhete validado** com carimbo roxo "VALIDÉ".
- **Números do dia = bilhete deitado** (`TicketRow`): meta de XP, ofensiva, carteira. **Plano do dia = itinerário** (`Itinerary`).
- **Rótulos acima de título** (`Eyebrow`) e ícones de papel fixo (`IconTile`) seguem o letreiro e o canhoto em todo o app.
- **Opção escolhida = bilhete composté**: borda de tinta e um furo de picotador no canto.
- **Perfil = passe** na proporção de cartão (1,586), com foto, nome em letreiro, título e barra até o próximo.

- O **francês é o maior texto da tela**: sai num balão do pato (`Prompt`, papel com cauda), em Fraunces itálico 24 a 28.
  A instrução em português fica acima, como rótulo `h3` em `text2`.
- No painel de erro, o título fica em `text` (a cor de erro fica no selo e no fundo) e a **resposta certa** é o maior texto,
  em Fraunces 20. Rótulo "Resposta certa" em `label`.
- Escala de tamanhos sem degraus soltos: 19, 21, 23 e 26 foram arredondados para 20 e 24.
- Nível de verbo (A1 a C1) é selo tonal único com 5 pontinhos que enchem: forma, não cinco cores.
- Emoji de palavra (ilustração) mora num quadro `surface2` de 36: não confunde com ícone de interface.
- Aviso offline fica embaixo (acima da barra de abas) e some durante aula e exercício.
- Nada de cor fora do tema (`#EAF0FB` da loja e o cinza-azulado do cartão offline viraram `primarySoft` e `surface2`).

## Espaço, raio e superfície
- Grade de 4. Margem lateral 20. Entre seções 32; dentro da seção 8 a 16.
- Raio: `radius` = xs 6, sm 8, md 12, btn 14, lg 20, xl 28, pílula. Aninhado: externo = interno + espaçamento (`inner()`).
- **Relevo** (`elevation(t, n)`): claro = borda fina `hairline` + sombra em duas camadas (contato + ambiente) na cor da tinta;
  escuro = só a borda fina (sombra não aparece no escuro). Nível 1 = cards; nível 2 = folhas, flutuantes, toast.
  Todo container `surface` usa `surface(t)` ou `...elevation(t, 1)`. Divisórias internas em `hairline`.
- Opções de exercício e peças têm borda inferior de 3 (sensação de tecla) que afunda ao apertar.
  Certa/errada mostram também uma marca (check/x) no canto, não só cor.

## Movimento (`motion` no tema)
- Durações: instant 100 (toque), fast 160, base 260 (componentes), slow 420 (entradas, barras).
- Curvas: `enter` desacelera, `exit` acelera, `standard` dentro da tela. Mola sem quique (`motion.spring`).
- Entrada de tela em cascata: `<Appear i={n}>` (45ms por item, no máximo 300ms).
- Barra de progresso anima `transform`, nunca largura. Nada em loop infinito: o nó atual da trilha respira 3 vezes e para.
- Feedback da questão sobe de baixo (`Appear from={48}`); cada questão nova entra com fade curto.
- Redução de movimento: tudo vira estado final sem animação.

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

## Organização e movimento (app mais leve)

- **Uma tarefa por aba.** Aprender = lição do dia + meta + trilha (sem sub-abas). Praticar = revisão, itinerário do dia, treinos da unidade, biblioteca e frase do dia. Clube = liga, missões do dia com baú, desafio e baú da semana. Perfil = passe, próximo marco e plano da semana.
- **Avisos.** Caixa de diálogo só para decisão (sair, remover, apagar) e erro que precisa ser lido. Confirmação vira toast verde; orientação curta vira toast neutro com ícone de informação. O toast fica na tela ~55 ms por letra (2,2 a 6 s).
- **Gaveta (bottom sheet).** Regras de Apple HIG, Material 3 e NN/g:
  - sobe de baixo e sai por baixo (o caminho de saída é o da entrada); o fundo escurece junto;
  - cabeçalho fixo: alça, título à esquerda (diz do que se trata), X num círculo à direita; nada de título repetido no conteúdo;
  - quatro saídas: X, toque fora, voltar do Android, arrastar para baixo pela alça ou pelo conteúdo quando ele está no topo (fecha acima de 120 px ou soltando rápido; menos que isso volta com mola);
  - altura do conteúdo, até 88% da tela; nunca uma gaveta sobre outra;
  - gaveta é para tarefa curta com escolha. Só informação ("Ainda bloqueado") vira toast.
- **Movimento.** A cascata de entrada (Appear) só roda nos 2 s após abrir o app. O pato pisca a cada 3 a 6 s quando está de olhos abertos e dá um pulinho na resposta certa. Tudo respeita "reduzir movimento".
- **Modo escuro.** Elevação no escuro vem de tom mais claro + borda (`raised` / `raisedBorder`), não de sombra: gaveta, diálogo e comemoração usam isso. O painel de partidas sobe um tom e ganha borda visível; a placa de unidade bloqueada usa um cinza fundo, não ardósia clara. Todo texto passa no WCAG AA nos dois temas (auditoria automática por aba).
- **Tamanho.** Listas de opções são linhas de 56 px agrupadas num cartão (como Ajustes do iOS), não grade de cartões de ~120 px. Números de destaque no máximo 44 pt fora do painel da lição.
- **Minimalismo.** A identidade Paris fica nos elementos de assinatura (painel de partidas, placas de unidade, passe, bilhetes de ofensiva e carteira). O resto é liso: cartões de treino sem canhoto colorido (só o ícone na cor da família), missões sem quadrado cheio, um título por seção (sem rótulo em francês em cima), nota cultural só na unidade atual, unidades bloqueadas recolhidas.
- **Cor cheia no escuro.** Blocos grandes de cor passam por `solidFor(t, cor)`: 22% misturado ao fundo no escuro. O pato fica 8% mais apagado no escuro.

## Minimalismo (base)

- **Escala de letras:** 12 · 13 · 15 · 17 · 20 · 22 · 28. Título de aba 28; título de cartão 22; nada acima disso (antes ia a 64).
- **Sem sombra em cartão comum:** só um fio de contorno. Sombra suave só em gaveta, diálogo e botão flutuante. Botões chapados.
- **Uma cor de destaque:** laranja só para a ação principal e "você está aqui"; ícones de lista em uma cor só (bleu canard). Cor de linha do metrô só na bolinha da unidade e na trilha.
- **Peças de assinatura em versão fina:** o painel de partidas virou cartão liso com a linha de estações; a placa da unidade virou cabeçalho com bolinha numerada; o passe virou uma linha com foto, nome e barra; bilhetes viraram uma régua de números.

## Organização: 5 blocos, cada um com um papel

| Bloco | Para quê | Regra |
|---|---|---|
| Destaque | A única coisa principal da tela (próxima lição, revisão do dia) | Um por tela, cartão liso, um botão |
| Prateleira | Coleção visual (histórias, aventuras, notícias, músicas) | Título + "Ver tudo (n)"; cartões-capa de 112 px rolando para o lado; liberados primeiro, bloqueados no fim |
| Grade "Ver tudo" | A coleção inteira | Tela cheia (/colecao), 3 colunas, o mesmo cartão de 112 px |
| Lista agrupada | Ações e atalhos (treinos, ajustes) | Linhas de 56 px num cartão, texto + seta, sem ícone repetido |
| Gaveta | Tarefa curta sobre um item (música, lição, baú) | Título no cabeçalho, X, arrastar para fechar; nunca uma lista longa |

**Cartão-capa:** quadrado de 112, desenho do assunto (76) sobre a cor do tema, título em até 2 linhas (13, negrito), uma linha curta de contexto (11). Feito = selo de check; bloqueado = desenho apagado + cadeado, e o toque explica o motivo num toast.

**Ilustrações (src/components/art/motifs.js):** coleção própria de 58 desenhos. Grade de 64, traço 2,2 na cor da tinta, pontas redondas, quatro tons por tema (fundo do cartão, forma de fundo e sombra, cor principal, cor de detalhe), papel para volumes. Toda ilustração tem forma de fundo e sombra no chão; as 31 mais usadas têm detalhes próprios. Seis temas, cada um com fundo e acento no claro e no escuro: Viagem e transporte (azul), Casa e família (pêssego), Comida e compras (mostarda), Estudo e trabalho (verde-água), Cidade e cultura (lilás), Natureza e saúde (verde). O emoji de cada conteúdo nunca aparece: ele só diz qual desenho usar (324 de 324 conteúdos mapeados).

## Le Canard 3.0, Fase 1 (tokens e kit)

- Tipo: 12 · 14 · 16 · 20 · 24 · 32. Corpo 16/24 (Nunito 500), ênfase 700, legenda 600, número-herói 800 (`type.heroStat`). Títulos em Fraunces (`type.screenTitle` 24/30, `type.sectionTitle` 20/26). Leitura longa: `type.reading` 18/28.
- Duas famílias só: a Barlow Condensed saiu (`fonts.sign` agora é Nunito 700). Nunito 400 e 900 deixaram de ser carregadas.
- Raios: 8 · 12 · 16 · 24 · pílula. Movimento: 120 · 240 · 360 ms.
- Chama e XP como texto usam `streakText` / `xpText` (≥ 4.5:1); `streak` / `xp` ficam para ícone.
- Texto sobre `primary`: sempre `onPrimary` (no escuro o canard é claro e branco dá 1.8:1).
- Componentes novos em `src/components/kit.js`; conferência visual em `/kit`.

## Le Canard 3.0, Fase 2 (arte no traço do pato, Onda 1)

- Tudo em `src/components/art/illustration.js`: `<DuckIllustration mood accessory sceneTheme />`, `<SceneIllustration name />`, `<MotifIcon name />`, `<ScenePlate />`.
- Humores: happy, proud, encouraging, listening, speaking, resting. Acessórios: beret, scarf, headphones, sunglasses.
- Cenas-herói: aprender, praticar, historia, falar, noite, vazio. Objetos: bolt, target, headphones, mic, suitcase, croissant, cup, book, phone, eiffel, house, tree.
- Escuro: fundo de cena escurece 18%; desenho sem cena entra num prato (contorno #2E2723 ≥ 8:1 sobre ele).
- A Onda 2 (18 cenas de assunto + 46 objetos que faltam do motifs.js) vem na Fase 5.

## Le Canard 3.0, Fase 3 (Aprender e Praticar)

- Aprender: saudação → HeroLessonCard (único laranja) → DailyGoalRingCard → "Depois desta" (3 lições) → "Ver a trilha completa".
- A trilha do metrô mora em `/trilha` e abre já na unidade atual.
- Praticar: destaque com cena + botão laranja → grade 2×2 (5 min, erros, escuta, pronúncia) → Carnet de mots (com estado vazio) → o resto.
- Fonte grande (> 130%): `useLargeText()` empilha o que fica lado a lado, tira o desenho decorativo, deixa botão quebrar em 2 linhas; grade vira 1 coluna.
- Abertura: `BootSkeleton` no formato da aba Aprender enquanto o progresso é lido (antes: tela em branco).

## Le Canard 3.0, Fase 4 (lição, voz e fim)

- Abertura da lição: Note culturelle da unidade + botão laranja.
- Exercícios: opções em 2×2 só até fonte 130%; barra de acentos sempre à mostra; francês marcado `accessibilityLanguage="fr-FR"` (T fr/frBig/reading, SpeakableText, opções em francês, títulos e falas).
- Fim de sessão (`ResultView`): tela cheia com o pato em cena, carimbo VALIDÉ / À REVOIR, 3 números-herói, botão laranja fixo. Serve lição, história e prática.
- Ofensiva: quando a lição abre o dia, uma tela de sequência (à noite, a cena "noite").
- Microfone: `MicGate` — pré-permissão antes do pedido do sistema; cartões para acesso negado e falha de gravação, sempre com uma saída sem falar.

## Le Canard 3.0, Fase 5 (o resto do app + Onda 2)

- Leitura: serifa 18/28, palavra tocável (ouve, significado, salvar no Carnet), "Imersão" esconde toda tradução, tradução por frase em texto (sem bandeira).
- Biblioteca: História da semana (cena de assunto) + filtro CEFR.
- Clube: divisões e ranking são opcionais (`settings.league`); desligado = sem posição, sem subir/descer, semana fecha em silêncio. Conquistas em grade com medalha.
- Onboarding invertido: micro-aula de 60 s (3 frases) antes de 3 perguntas (nome, nível, ritmo).
- Onda 2: os 56 assuntos do motifs.js redesenhados no traço do pato (contorno #2E2723, chapado, segundo tom) + 18 cenas de assunto (`<tema>-1..3`). Capas da Biblioteca e cenários do Falar usam essa arte.
