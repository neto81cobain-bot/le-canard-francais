# DESIGN.md — Le Canard

Lei visual do app. Toda tela nova ou revisada segue este arquivo e a skill
`.claude/skills/app-design-polish`. Se algo aqui conflitar com o gosto do momento, vale o arquivo.

## As 4 cores

| Papel | Claro | Escuro | Onde pode aparecer |
|---|---|---|---|
| **Papel** (fundo) | `#F6F2EA` | `#14130F` | Fundo de todas as telas |
| **Tinta** (texto) | `#1D1B17` | `#F1ECE2` | Texto, ícones, barras de progresso, links |
| **Encre** (ação) | `#26407A` | `#5470B2` | Só no CTA principal da tela, na aba ativa e no nó atual da trilha |
| **Brique** (alerta) | `#B5442F` | `#E88B72` | Erro, resposta errada, ofensiva em risco. Nunca decoração |

Estado de acerto: **Sálvia** `#2F6F5A` / `#7FBF9C`, só no retorno de resposta certa dentro dos exercícios.

O amarelo-mostarda `#E3AC3F` existe apenas no bico e nas patas do pato (arte do mascote).

### Escala neutra (derivada da tinta)
- Texto 2 (secundário): `#55504A` / `#BDB5A7`
- Texto 3 (legenda): `#6B655C` / `#9A9284`
- Superfície (único nível de container): `#FFFDF8` / `#1D1B17`
- Superfície 2 (campo, trilho de progresso): `#EFE9DE` / `#26231E`
- Linha: `#E4DBCB` / `#34302A` (1px)

## Tipografia
Hierarquia por tamanho, peso e cor. Nunca por caixa.

| Token | Fonte | Tamanho / linha |
|---|---|---|
| h1 | Fraunces 700 | 30 / 36 |
| h2 | Fraunces 700 | 24 / 30 |
| h3 | Fraunces 600 | 19 / 25 |
| title | Nunito 700 | 17 / 23 |
| body | Nunito 500 | 16 / 23 |
| small | Nunito 600 | 14 / 20 |
| caption / label | Nunito 700 | 13 / 18 |
| fr (frase em francês) | Fraunces 600 itálico | 22 / 30 |
| num | Nunito 700, `tabular-nums` | 22 / 26 |

Números (XP, dias, placar, %, datas, contadores) sempre com `tabular-nums` (`type.num` ou `tnum`).

## Espaço e grade
- Grade de 4px. Valores permitidos: 4, 8, 12, 16, 20, 24, 32, 40.
- Margem lateral das telas: **20px**.
- Entre seções: **32px** de espaço (ou 24px + linha de 1px). Dentro de uma seção: 8–16px.
- Listas: linhas de 1px entre itens, sem caixa em volta de cada item.
- No celular, uma coluna. Grade de 2 colunas só para coisas que são de fato pares (ex.: duas opções de resposta lado a lado).

## Superfícies e bordas
- No máximo **2 níveis**: fundo (Papel) + 1 container (Superfície). Nada de card dentro de card.
- Sem sombra. Sem gradiente. Sem brilho.
- Raio: 12 (botões, campos, opções de resposta), 16 (o container), 24 (topo das folhas inferiores).
- Ícones são de linha (traço 2), na cor do texto, **soltos**: nunca dentro de círculo ou quadrado colorido.
- Etiquetas (pílulas) só quando carregam um estado que muda a decisão do usuário. Metadados vão como texto: `Unidade 3 · A1 · 12 min`.

## Componentes base (`src/components/ui.js`)
- `Button` primário: fundo Encre, texto branco, 52px, raio 12, sem degrau 3D. Secundário: contorno de 1px na cor da linha, texto tinta. Fantasma: só texto.
- `Card`: o único container. Superfície, raio 16, sem borda, sem sombra. Use só quando o conteúdo precisa ser lido como um bloco; seções comuns ficam soltas no fundo.
- `Row`: ícone solto + texto + chevron, linha de 1px embaixo.
- `Chip`: metadado em texto secundário com ícone pequeno, sem fundo.
- `ProgressBar` e `Ring`: trilho Superfície 2, preenchimento Tinta, 4px de altura.
- `Stat`: número grande em `tabular-nums` + legenda, sem caixa.

## Proibido (resumo da skill)
Card-itis, ícone em caixinha colorida, gradiente, glow, sombra colorida, paleta slate/indigo/blue-500, excesso de pílulas coloridas, cor de ação fora do CTA principal e da navegação.
