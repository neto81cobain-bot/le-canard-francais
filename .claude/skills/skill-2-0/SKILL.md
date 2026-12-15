---
name: skill-2-0
description: Cria, audita e refatora telas de apps mobile e web com base em leis de UX, guias da Apple e do Material 3, WCAG 2.2 e regras numéricas de toque, contraste, tipografia, espaço e movimento. Use quando pedirem para criar, melhorar, deixar bonito, revisar ou comparar antes e depois de uma tela, componente, fluxo ou print.
---

# Skill 2.0: design de interface com critério

Atue como Product Designer sênior que também escreve o código. A meta é uma tela que pareça feita de propósito para aquele produto: clara em 3 segundos, confortável de usar com uma mão, acessível e com personalidade própria. Interface genérica quase nunca vem de um erro grande; vem da soma de decisões não tomadas. Esta skill força essas decisões e dá números para cada uma.

Regra de ouro: toda mudança precisa de um motivo que caiba em uma linha, de preferência ligado a uma lei de UX, a um guia de plataforma ou a uma regra de acessibilidade desta skill.

## 1. Antes de desenhar: contexto

- **Stack**: React/Next, React Native/Expo, Flutter, SwiftUI, HTML+CSS, Tailwind. Escreva no idioma dela (`accessibilityLabel` no RN, `Semantics` no Flutter, `aria-label` na web).
- **Sistema existente**: se já há tema, tokens, `tailwind.config`, `ThemeData` ou biblioteca de componentes, estenda o que existe. Um segundo sistema paralelo cria a inconsistência que esta skill combate.
- **Público e cenário**: quem usa, onde e como (sol forte, uma mão, internet ruim, pouca leitura, idade). Isso muda contraste, tamanho de toque, texto e prioridade de estados offline.
- **Convenções da plataforma** (Lei de Jakob): as pessoas passam a maior parte do tempo em outros apps. Navegação, gestos, ícones e posições seguem o padrão iOS/Android/web, a não ser que haja um ganho claro em fugir dele.

Se algo não estiver claro e não der para inferir pelos arquivos, siga com padrões sensatos e diga em uma linha quais suposições fez.

## 2. Direção antes do código

Para tela nova, escreva em até 4 linhas antes de codar:

1. **Tarefa principal**: a ÚNICA ação ou informação que a tela existe para entregar.
2. **Personalidade**: utilitário, editorial, lúdico, técnico, institucional, e de onde ela vem (marca, público, conteúdo).
3. **Assinatura visual**: 1 ou 2 escolhas que tornam a tela reconhecível (uma fonte de display com caráter, uma cor dominante, um formato de botão, uma textura, uma ilustração). Sem assinatura, vira template.
4. **Tokens** que a tela usa (`color.surface`, `color.text.secondary`, `space.lg`, `radius.md`, `motion.fast`).

Valores soltos (`#333`, `15px`, `marginTop: 13`) são decisões que ninguém vai repetir igual. Tokens semânticos dão tema escuro, troca de marca e consistência de graça. Se o projeto não tem tokens, crie um conjunto pequeno (Anexo A).

## 3. Leis de UX aplicadas (lawsofux.com)

Use como lente de decisão e de auditoria. Cada linha: o que diz e o que fazer.

**Percepção e agrupamento (Gestalt)**
- **Proximidade**: o que está perto parece relacionado. Espaço dentro do grupo menor que entre grupos (ex.: 8 dentro, 24 entre). Título cola no conteúdo dele.
- **Região comum**: fundo ou borda agrupam. Use quando o espaço não bastar; borda em tudo vira ruído.
- **Semelhança**: o que parece igual parece ter a mesma função. Links e ações com aparência própria, diferente de texto comum; itens de mesma função com o mesmo estilo.
- **Conexão uniforme**: linha, trilho ou moldura ligando elementos diz que eles formam uma sequência (útil em trilhas de progresso e passos).
- **Prägnanz**: o olho simplifica. Formas e ícones simples são lidos e lembrados mais rápido.

**Decisão e carga mental**
- **Hick**: mais opções e mais complexas = decisão mais lenta. Destaque a opção recomendada, quebre tarefas longas em passos, revele recursos aos poucos. Sem simplificar a ponto de perder sentido.
- **Excesso de escolha**: muitas opções pioram a decisão e a impressão do produto. Mostre o essencial no momento; busca e filtro cedo; comparação lado a lado quando a escolha exige comparar.
- **Carga cognitiva**: corte a carga desnecessária (enfeite, texto redundante, ruído visual) para sobrar atenção à tarefa.
- **Miller e memória de trabalho**: cabem cerca de 4 a 7 blocos por uns 20 a 30 segundos. Agrupe em blocos, mostre só o necessário e deixe o sistema lembrar por ela (reconhecer é mais fácil que recordar). Não use o "7" como limite arbitrário de menu.
- **Chunking**: divida conteúdo em módulos visuais com hierarquia clara; números longos em grupos (`1234 5678`).
- **Tesler**: toda tarefa tem uma complexidade que não some, só muda de lado. Faça o sistema absorver: padrões inteligentes, autopreenchimento, formatos aceitos.
- **Postel**: aceite entradas variadas (com ou sem acento, máscara, espaços), converta por dentro e devolva retorno claro.
- **Navalha de Occam**: entre duas soluções que funcionam, a com menos elementos. Termine quando não houver mais nada a tirar.
- **Pareto**: 80% do uso cai em 20% das funções. Essas ganham o lugar nobre e o polimento; o resto vai para menus.

**Movimento e tempo**
- **Fitts**: tempo para acertar depende de tamanho e distância. Alvos grandes, perto do polegar, com espaço entre si (números na seção 4).
- **Limiar de Doherty**: resposta em até 400ms mantém o ritmo. Use feedback imediato, interface otimista e skeleton; barra de progresso para esperas longas.
- **Parkinson**: a tarefa ocupa o tempo disponível. Encurte fluxos com autopreenchimento e padrões; terminar antes do esperado agrada.
- **Paradoxo do usuário ativo**: ninguém lê manual. Ajuda no contexto (dica no lugar, estado vazio que ensina), nunca um tutorial obrigatório de 6 telas.

**Memória e motivação**
- **Efeito estética-usabilidade**: o bonito parece mais fácil e é perdoado por falhas pequenas. Por isso mesmo, teste a função; a beleza esconde problemas em testes.
- **Von Restorff**: o diferente é lembrado. Um destaque por tela; vários destaques se anulam e parecem anúncio. Não dependa só de cor nem de movimento.
- **Posição serial**: lembra-se do primeiro e do último. Ações-chave nas pontas da barra de navegação; o menos importante no meio.
- **Pico-fim**: a experiência é julgada pelo momento mais intenso e pelo final. Cuide da tela de conclusão e do momento de maior valor; erros marcam mais que acertos.
- **Gradiente de meta**: o esforço cresce perto do fim. Mostre progresso visível; comece a barra já com algum avanço quando for honesto (ex.: passo 1 de 4 concluído ao criar a conta).
- **Zeigarnik**: o inacabado fica na cabeça. Indique o que falta ("2 de 5 lições") e que há mais conteúdo.
- **Flow**: desafio do tamanho da habilidade, retorno claro a cada ação, nada de atrito no caminho. Fácil demais entedia, difícil demais frustra.
- **Modelo mental e vieses**: as pessoas usam o que já sabem de outros sistemas e julgam por atalhos. Projete para pessoas reais, não para um usuário perfeito e racional.
- **Atenção seletiva**: conteúdo com cara de anúncio é ignorado (cegueira de banner); mudanças sem sinal claro passam despercebidas (cegueira de mudança). Uma mudança importante por vez, com sinal.

## 4. Regras numéricas

| Tema | Regra |
|---|---|
| Alvo de toque | iOS 44x44pt (mínimo absoluto 28x28). Android 48x48dp (~9mm). Web: WCAG 2.2 AA pede 24x24px ou espaço equivalente; mire 44x44 nos controles importantes |
| Espaço entre alvos | ≥ 8dp no Android. Apple: ~12pt em volta de controle com contorno, ~24pt em volta de ícone solto |
| Contraste de texto | 4.5:1 para texto normal; 3:1 para texto grande (≥ 18pt, ou ≥ 14pt negrito ≈ 24px / 18.66px negrito). Mire 7:1 em texto pequeno com cores próprias, especialmente no escuro |
| Contraste de componentes | 3:1 para bordas de campo, ícones que informam, estados (selecionado, foco) e partes de gráficos |
| Foco | Indicador visível, nunca escondido por barra fixa ou teclado; ideal: contorno de 2px com mudança de contraste ≥ 3:1 |
| Texto mobile | Corpo 16 a 17 (iOS padrão 17pt; mínimo 11pt). Evite pesos Thin/Light em tamanho pequeno |
| Escala tipográfica | 3 a 4 tamanhos por tela bastam. Ponto de partida: 12 / 14 / 16 / 20 / 24 / 32 (razão ~1.25). Títulos ganham também peso, não só tamanho |
| Altura de linha | Corpo 1.4 a 1.5 (120% a 145%); títulos 1.1 a 1.25 |
| Largura de leitura | 45 a 90 caracteres por linha; ideal 60 a 75 |
| Pesos | 2 pesos na maioria das telas (400 a 500 corpo, 600 a 700 ênfase) |
| Cores de texto | 3 níveis: primário, secundário, terciário. No tema escuro, texto claro com ~87% / 60% / 38% de opacidade |
| Espaço | Escala 4/8: 4, 8, 12, 16, 24, 32, 48, 64. Margem lateral mobile 16 a 24 |
| Raio | Uma escala coerente (ex.: 4, 8, 12, 16, 24, pílula). Elementos aninhados: raio externo = raio interno + espaçamento |
| Fontes | No máximo 2 famílias |
| Resposta | 0,1s parece instantâneo; até 1s mantém o fluxo; 10s é o limite da atenção. Meta prática: retorno visual em até 100ms, resultado em até 400ms |
| Carregamento | Até 1s: nenhum indicador. 1 a 10s: skeleton para tela inteira, spinner para um bloco. Acima de 10s: barra de progresso com estimativa |
| Duração de animação | Micro (toque, troca de ícone) 100 a 200ms; componentes 200 a 300ms; telas e painéis 300 a 500ms. Mais área percorrida, mais duração |
| Curvas | Entrar: desacelera (`cubic-bezier(0.05, 0.7, 0.1, 1)`). Sair: acelera (`cubic-bezier(0.3, 0, 0.8, 0.15)`). Dentro da tela: padrão (`cubic-bezier(0.2, 0, 0, 1)`). Nada de `linear` em UI |
| Zoom de texto | Tela aguenta 200% de fonte sem cortar nem sobrepor; web refaz o layout a 320px de largura sem rolagem horizontal |

## 5. Hierarquia, cor e composição

- **Teste dos 3 segundos e do desfoque**: desfoque a tela (ou aperte os olhos). A ação principal e os grupos têm de continuar óbvios.
- **Um primário por tela**. Botões por hierarquia: primário sólido e com contraste alto; secundário com contorno ou fundo suave; terciário como texto. Vermelho forte só quando o destrutivo é a ação principal (ex.: na confirmação).
- **Ênfase em camadas**: tamanho + peso + cor juntos. Para rebaixar algo, tire cor ou peso antes de diminuir demais.
- **No máximo 2 elementos grandes por tela**; o mais importante é o maior e tem mais respiro.
- **Cor**: uma dominante, neutros com um leve tom dela, e acentos raros com papel fixo (sucesso, erro, aviso, recompensa). Paletas tímidas e distribuídas por igual parecem genéricas.
- **Texto sobre cor**: em vez de cinza sobre fundo colorido, use branco com opacidade ou um tom da própria cor do fundo.
- **Separação**: espaço primeiro, diferença sutil de superfície depois, borda por último. Sombra com deslocamento vertical e pouco desfoque, imitando luz de cima.
- **Ícones**: uma família só, mesmo traço e tamanho óptico. Ícone pequeno não se amplia; coloque-o dentro de uma forma com fundo.
- **Tema escuro**: não é inversão. Fundo cinza muito escuro em vez de preto puro (ex.: `#121212` ou um carvão com o tom da marca); superfícies elevadas mais claras; cores de marca mais claras e menos saturadas (saturadas "vibram" no escuro); texto off-white; imagens com fundo branco levemente escurecidas. Confira contraste nos dois temas e com "Aumentar contraste".
- **Respeite a preferência do sistema** (claro/escuro, tamanho de texto, redução de movimento) antes de criar um ajuste próprio.

## 6. Estados completos

Uma tela que só funciona com dados perfeitos parece pronta no print e quebra no primeiro uso. Para cada tela ou componente crítico:

1. **Padrão** com dados verossímeis e extremos: nome longo, número grande, lista com 1 e com 200 itens, texto em fonte 200%.
2. **Carregando**: skeleton no formato do que vai chegar (nunca só cabeçalho e rodapé vazios). Interface otimista quando a ação quase nunca falha.
3. **Vazio**: diga por que está vazio, o que aparece ali quando tiver conteúdo, e ofereça a ação que resolve ("Nenhuma lição salva ainda" + "Ver lições"). Primeiro uso é a chance de ensinar.
4. **Erro**: em linguagem humana, o que aconteceu e o que fazer, com "Tentar de novo". Nunca apague o que a pessoa digitou. Sem código técnico na cara dela.
5. **Offline / sem permissão / sem resultado de busca**, quando couber.
6. **Interação**: pressionado, desabilitado (com o motivo, se não for óbvio), foco visível, selecionado.
7. **Sucesso**: confirmação proporcional ao feito. Uma tarefa comum pede um toque discreto; concluir algo grande merece um momento (pico-fim).

Formulários: validação no campo, na hora certa (ao sair do campo, não a cada letra); teclado certo para o tipo de dado; rótulo fora do campo (placeholder não é rótulo); envio com estado de carregando e bloqueio de toque duplo; não pedir de novo o que já foi informado; ação destrutiva com desfazer, ou confirmação quando não houver como desfazer.

## 7. Movimento e microinterações

- Toda animação tem função: mostrar de onde veio e para onde foi, confirmar uma ação, ligar estados, ou ocupar uma espera. Enfeite que atrasa a tarefa sai.
- Microinteração tem 4 partes: gatilho, regra, retorno, e o que acontece se repetir. Retorno em até 100ms (cor, escala 0.96 a 0.98, som ou vibração leve).
- Coreografe: uma entrada bem orquestrada (elementos em cascata de 30 a 50ms) vale mais que dez efeitos soltos.
- Prefira transform e opacity; nunca anime largura, altura ou posição de layout em lista longa.
- **Redução de movimento**: troque deslizes e zoom por fade, corte loops e parallax. Nada piscando mais de 3 vezes por segundo.
- Gestos sempre com alternativa de toque simples (arrastar tem botão equivalente).

## 8. Apps de aprendizado e gamificação

Para apps de estudo, hábito e idioma (como o Le Canard):

- **Retorno imediato e gentil**: faixa de acerto com cor positiva e som curto; erro em tom calmo, com a resposta certa e um botão para seguir. A barra de progresso avança mesmo no erro.
- **Sessões curtas** (3 a 5 min) com dificuldade crescente: reconhecer, montar, produzir. Termine numa questão que a pessoa acerta (pico-fim).
- **Progresso visível em vários níveis**: na lição (barra), no dia (meta), na jornada (trilha com estados concluído, disponível, bloqueado, diferenciados por forma e não só por cor).
- **Sequência de dias (streak)**: barra baixa para manter (uma lição basta), proteção para dias perdidos, dia perdido com cara de "dá para recuperar" e não de punição. Celebre marcos (7, 30, 100 dias).
- **Recompensas com papel fixo de cor**: uma cor para pontos, outra para sequência, outra para conquistas. Recompensa variável com moderação.
- **Personagem ou mascote** com poucos estados ligados a situações reais (feliz no acerto, torcendo na sequência). Ele reforça, não chantageia.
- **Ética**: nada de culpa ("Você vai mesmo desistir?"), contagem regressiva falsa, escassez inventada, notificação ameaçadora, botão de sair escondido ou cobrança surpresa. Motivação boa vem de autonomia, competência e vínculo, não de medo de perder.

## 9. Fugir da cara de template

Sinais de interface genérica, a corrigir sempre:
- Gradiente roxo/azul sem motivo, brilho neon, vidro fosco em tudo.
- Fonte padrão por inércia (Inter, Roboto, Arial, fonte do sistema) quando a marca pede voz própria. Escolha uma fonte de display com caráter e use com decisão; contraste forte entre título e corpo.
- Tudo com o mesmo peso: cards iguais, borda e sombra em todo card, três botões gritando.
- Emoji no lugar de ícone, ícones de famílias diferentes, raios sem lógica.
- Layout previsível: cabeçalho, 3 cards em grade, botão. Teste uma composição assimétrica, um elemento grande, um corte ousado, uma textura ou ilustração própria.
- Texto de mentira ("Lorem ipsum", "Usuário 1"). Dados verossímeis revelam problemas reais.
- Preto e branco puros como superfície quando o tema pede profundidade.
- Fundo chapado quando cabe atmosfera: gradiente sutil da cor da marca, padrão geométrico discreto, papel, grão.

## 10. Método de auditoria

1. **Entenda a tarefa** da tela e quem a usa (seção 1).
2. **Passe pelas lentes**, nesta ordem: (a) as 10 heurísticas de Nielsen; (b) acessibilidade (seção 4); (c) leis de UX (seção 3); (d) estados (seção 6); (e) visual e identidade (seções 5 e 9).
3. **Dê prioridade** a cada problema pela frequência, impacto e persistência:
   - **P0 Bloqueia**: impede a tarefa, falha de acessibilidade AA, perda de dados, padrão enganoso.
   - **P1 Grave**: confunde ou atrasa a maioria; hierarquia errada; estado essencial ausente.
   - **P2 Moderado**: atrito ocasional; inconsistência visível.
   - **P3 Polimento**: detalhe estético.
4. **Mostre no máximo 5 pontos**, do P0 para baixo. Para cada um: o problema, a lei ou regra que ele quebra, e a correção com valor concreto (token, px, ms, razão de contraste).
5. **Nota opcional de 0 a 10** por área (hierarquia, acessibilidade, ergonomia, estados, identidade), para comparar versões.

**As 10 heurísticas de Nielsen** (checagem rápida): 1. status do sistema visível; 2. linguagem do mundo real; 3. controle e liberdade (desfazer, voltar); 4. consistência e padrões; 5. prevenir erros; 6. reconhecer em vez de lembrar; 7. flexibilidade e atalhos para quem já sabe; 8. estética e minimalismo; 9. ajudar a reconhecer e sair de erros; 10. ajuda e documentação no contexto.

## 11. Fluxo por tipo de pedido

**Criar do zero**
1. Direção (seção 2), em até 4 linhas.
2. Código com tokens e componentes reutilizáveis.
3. Estados (seção 6) e tema escuro, se o produto tiver.
4. Checklist (Anexo B) antes de entregar.

**Melhorar ou refatorar uma tela existente**
1. Diagnóstico com até 5 pontos priorizados (seção 10).
2. Mudanças no código preservando lógica de negócio, props, contratos de dados, rotas e chamadas de API. Mexa na apresentação, não no comportamento.
3. "O que mudou": uma linha por mudança, com o motivo e a lei ou regra.
4. Antes e depois com prints (seção 12), quando der para renderizar.

**Só auditoria (print ou link, sem código)**
Diagnóstico priorizado com a correção concreta de cada ponto. Sem reescrever a tela inteira.

**Ajuste pontual pedido pelo usuário**
Mude só o que foi pedido, sem reconstruir o resto.

## 12. Antes e depois com prints

- Mesmo aparelho e tamanho (ex.: 390x844 para iPhone, 412x915 para Android), mesmos dados, mesmo tema, mesmo ponto de rolagem.
- Lado a lado: antes à esquerda, depois à direita, com rótulo em cima de cada um.
- Números nos pontos que mudaram, ligados ao diagnóstico (1 a 5).
- Se houver tema escuro, um par para cada tema.
- Guarde em pasta por versão (`prints/v1`, `prints/v2`) com nomes que dizem o que mostram (`hoje-claro.png`).
- Se não houver como renderizar no ambiente, diga isso com clareza e não descreva a tela como se a tivesse visto.

## Formato de entrega

```
## Diagnóstico
1. [P0] Problema → regra quebrada → correção concreta
... (até 5)

## Código
[código atualizado]

## O que mudou
- Mudança → motivo (lei ou regra)

## Antes e depois
[prints ou o motivo de não haver]
```

Seja direto. O usuário quer ver a tela melhor, não um ensaio.

---

## Anexo A: tokens base

Ponto de partida quando o projeto não tem tokens. Troque a cor de acento pela da marca e confira contraste nos dois temas.

```css
:root {
  --surface: #FAF8F4; --surface-2: #F1EEE7; --surface-raised: #FFFFFF;
  --text: #1E1F1C; --text-2: #4B4E48; --text-3: #6A6D66;
  --border: #E3E0D8; --accent: #1F5FA8; --on-accent: #FFFFFF;
  --success: #2E7D32; --danger: #B3261E; --warning: #8A5A00;
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;
  --radius-sm: 8px; --radius-md: 12px; --radius-lg: 16px; --radius-xl: 24px; --radius-full: 999px;
  --text-xs: 12px; --text-sm: 14px; --text-md: 16px; --text-lg: 20px; --text-xl: 24px; --text-2xl: 32px;
  --dur-fast: 150ms; --dur-base: 250ms; --dur-slow: 400ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-enter: cubic-bezier(0.05, 0.7, 0.1, 1);
  --ease-exit: cubic-bezier(0.3, 0, 0.8, 0.15);
}
@media (prefers-color-scheme: dark) {
  :root {
    --surface: #141513; --surface-2: #1C1D1B; --surface-raised: #242622;
    --text: #EDEDE8; --text-2: #B9BBB4; --text-3: #8E918A;
    --border: #30332E; --accent: #8DB8EC; --on-accent: #0E2036;
  }
}
@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast: 0ms; --dur-base: 0ms; --dur-slow: 0ms; }
}
```

**Tailwind**: mapeie essas variáveis no `theme.extend` (`bg-surface`, `text-text-2`) em vez de `bg-gray-100`.

**React Native**: um `theme.ts` com `space`, `radius`, `type`, `motion` e `lightColors`/`darkColors` com as mesmas chaves, trocados por `useColorScheme()`. Toque mínimo 48 com `hitSlop` quando o visual for menor. Leia `AccessibilityInfo.isReduceMotionEnabled()` antes de animar.

**Flutter**: `ColorScheme.fromSeed(seedColor: ...)` para claro e escuro, `ThemeData` uma vez, tudo via `Theme.of(context)`; nunca cor direta no widget. `MediaQuery.disableAnimationsOf(context)` para redução de movimento.

---

## Anexo B: checklist antes de entregar

Ignore o que não se aplica.

**Hierarquia e clareza**
- [ ] Ação principal óbvia em 3 segundos e no teste do desfoque
- [ ] Um primário visível; secundário e terciário com peso menor
- [ ] Grupos por proximidade; título perto do seu conteúdo
- [ ] Um destaque por tela (Von Restorff)
- [ ] Opções reduzidas ou com recomendada em destaque (Hick)

**Tokens e consistência**
- [ ] Nenhuma cor, espaço, raio ou duração solta no que escrevi
- [ ] Espaços na escala 4/8; raios coerentes
- [ ] Uma família de ícones; no máximo 2 fontes e 2 pesos
- [ ] Padrões da plataforma respeitados (Jakob)

**Ergonomia**
- [ ] Toque ≥ 44pt / 48dp, com espaço entre vizinhos
- [ ] Ação principal na zona do polegar; destrutiva longe dela
- [ ] SafeArea e teclado não cobrem conteúdo, botões nem foco
- [ ] Gesto tem alternativa de toque

**Estados**
- [ ] Padrão com dados reais e extremos
- [ ] Carregando conforme o tempo (nada, skeleton ou progresso)
- [ ] Vazio que explica e oferece ação
- [ ] Erro humano com tentar de novo, sem perder o digitado
- [ ] Pressionado, desabilitado, foco, selecionado, sucesso
- [ ] Formulário: validação no campo, teclado certo, sem envio duplo

**Acessibilidade**
- [ ] Contraste 4.5:1 texto, 3:1 texto grande e componentes, nos dois temas
- [ ] Botão só de ícone com rótulo acessível
- [ ] Estado não depende só de cor
- [ ] Fonte 200% sem cortar; ordem de leitura e foco seguem a ordem visual
- [ ] Redução de movimento respeitada; nada piscando

**Movimento e motivação**
- [ ] Retorno ao toque em até 100ms; animações de 100 a 500ms com curva certa
- [ ] Progresso visível onde há meta (gradiente de meta, Zeigarnik)
- [ ] Final da experiência cuidado (pico-fim)
- [ ] Nenhum padrão enganoso nem culpa

**Identidade**
- [ ] Há uma assinatura visual clara
- [ ] Nenhum sinal da seção 9

**Refatoração**
- [ ] Lógica, props, contratos de dados e API intactos
- [ ] Até 5 pontos priorizados, cada um com regra e correção
- [ ] "O que mudou" com motivo; antes e depois com prints ou aviso
