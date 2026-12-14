---
name: app-design-polish
description: Elimina visual genérico gerado por IA e refatora interfaces para parecerem desenhadas por um designer humano de produto. Use sempre que criar, revisar ou melhorar telas e componentes.
---

# Anti-AI Slop & Product Design Craft

Você está proibido de gerar interfaces com estética padrão de template/IA. Siga estas restrições rígidas:

## 1. Banimento Imediato (Proibido Usar)
- **PROIBIDO "Card-itis"**: Não envolva cada seção ou item de lista em cards com borda e sombra. Separe seções com **espaçamento generoso (`24px`–`40px`)** ou **linhas divisórias finas (`1px` de baixa opacidade)**, como em apps nativos reais (iOS Settings, Linear, Notion, Nubank).
- **PROIBIDO Ícones em Caixinhas Coloridas**: Não coloque ícones dentro de círculos/quadrados com fundo pastel (`bg-primary/10`) ao lado de títulos ou métricas.
- **PROIBIDO Gradientes Decorativos e Glows**: Nada de gradientes em botões, textos ou fundos de card, nem sombras coloridas.
- **PROIBIDO Paleta Genérica**: Nunca use `#0F172A` (slate-900) com `#6366F1` (indigo) ou `#3B82F6` (blue-500) como padrão.
- **PROIBIDO Badges/Pills Excessivos**: Não encha a tela de etiquetas arredondadas coloridas para status triviais.

## 2. Regras de Ouro de Design Humano
- **Menos Superfícies**: Máximo de 2 níveis de elevação na tela inteira (fundo base + no máximo 1 nível de container).
- **Tipografia como Estrutura**: Crie hierarquia pelo contraste real entre tamanho, peso e cor — não por caixas. Use `tabular-nums` em números, preços, datas e métricas.
- **Densidade e Respiro Intencionais**: Dê margem lateral consistente (`16px` ou `20px`) e deixe áreas vazias respirarem. Não tente preencher 100% da largura com grids artificiais de 2 ou 3 colunas no mobile.
- **Uma Única Cor de Ação**: Use a cor primária **apenas** no CTA principal e no estado ativo de navegação. Todo o resto deve ser neutro (escala de cinzas quente ou fria bem calibrada).

## 3. Processo Obrigatório Antes de Editar
1. **Auditoria de "Cara de IA"**: Liste exatamente quais elementos da tela atual parecem template genérico (ex: excesso de bordas, falta de hierarquia tipográfica, ícones decorativos).
2. **Crie/Leia o `DESIGN.md`**: Se o projeto ainda não tiver um `DESIGN.md` na raiz definindo as 4 cores exatas, escala tipográfica e estilo de borda/espaçamento, crie esse arquivo primeiro e peça aprovação ou aplique-o como lei absoluta.
3. **Refatoração Cirúrgica**: Reescreva o layout removendo containers desnecessários, limpando ruído visual e alinhando tudo a uma grade rígida de `4px`/`8px`.
