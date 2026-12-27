// Desenho do assunto (lição, conversa guiada) num quadro de 44: usa o emoji do conteúdo só como chave.
// Objeto da coleção (MotifIcon) quando existe; senão, o desenho de tema de gramática (TopicIcon). Nunca um genérico repetido.
import React from 'react';
import { View } from 'react-native';
import { useTheme, radius, ART } from '../../theme';
import { EMOJI_MOTIF } from './motifs';
import { MotifIcon } from './illustration';
import { TopicIcon, topicPlate } from './topicIcons';

const MORE = {
  '👋': 'chat', '🙂': 'flower', '👂': 'headphones', '🚶': 'bike', '🏬': 'bag', '🧸': 'dog', '🌅': 'sun', '😔': 'moon', '😊': 'balloons',
  '📧': 'letter', '📋': 'pen', '🔊': 'bell', '📊': 'idea', '🏦': 'building', '🌆': 'building', '📖': 'book', '✨': 'idea',
};
const TOPIC = {
  '🪪': 'topic-cracha', '🔢': 'topic-numeros', '🧮': 'topic-numeros', '⚖️': 'topic-balanca', '🫴': 'topic-bolsa', '🧑‍🎨': 'topic-paleta',
  '🚫': 'topic-non', '🔤': 'topic-jornal', '🧈': 'topic-queijo', '📆': 'topic-calendario', '📅': 'topic-calendario', '📍': 'topic-lugar',
  '🔄': 'topic-setas', '🧩': 'topic-setas', '👉': 'topic-setas', '🔣': 'topic-setas', '🔗': 'topic-setas', '🧷': 'topic-setas', '🔁': 'topic-setas', '🙋': 'topic-setas',
  '🔀': 'topic-nuvem', '🤔': 'topic-nuvem', '🙏': 'topic-nuvem', '🔮': 'topic-nuvem', '📏': 'topic-alvo', '✔️': 'topic-alvo', '⚔️': 'topic-pergunta',
  '⏪': 'topic-ampulheta', '⏩': 'topic-ampulheta', '🕰️': 'topic-ampulheta', '📣': 'topic-boca', '✍️': 'topic-lapis', '🎩': 'topic-boina', '😎': 'topic-boina', '🐸': 'topic-boina',
};

export function TopicTile({ name, title, size = 44 }) {
  const t = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: t.mode === 'dark' ? t.sceneBg : topicPlate(ART.solid.brand, t.mode) }}>
      <TopicIcon night={t.mode === 'dark'} name={name} title={title} size={Math.round(size * 0.77)} />
    </View>
  );
}

export default function SubjectIcon({ item, size = 44 }) {
  const topic = TOPIC[item?.emoji];
  if (topic) return <TopicTile name={topic} title={item.title} size={size} />;
  return <MotifIcon name={MORE[item?.emoji] || EMOJI_MOTIF[item?.emoji] || 'book'} size={size} plate />;
}
