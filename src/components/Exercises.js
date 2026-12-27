import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, Animated, useWindowDimensions } from 'react-native';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import { T, Tap } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { AudioButton, AudioPair, SpeakableText, AccentBar, Appear } from './extras';
import { useStore } from '../store';
import { RecordButton, Evaluating, PronunciationResult } from './Pronunciation';
import { speak } from '../services/speech';
import { fx } from '../services/feedback';
import { a11y } from '../services/a11y';
import { MotifIcon } from './art/illustration';
import { wordMotif } from './art/motifs';
import { EmotionIcon, wordArt } from './art/emotions';
import { useRecorder } from '../services/recorder';
import { aiAvailable, evaluatePronunciation } from '../services/ai';
import { isOnline } from '../services/net';
import { createAudioPlayer } from 'expo-audio';
import { shuffle } from '../engine/exercises';
import { useLargeText, FRENCH_INPUT } from './kit';
import MicGate from './MicGate';

// Shared option card
export function OptionCard({ label, sub, emoji, word, icon, selected, status, onPress, disabled, big, style, lang }) {
  const t = useTheme();
  // Ilustração da palavra: carinha do conjunto próprio (emotions.js) ou objeto do traço do app; sem desenho, só texto.
  // Rótulo de 3 linhas não cabe com desenho em 120dp: aí fica só o texto, bem composto.
  const art = String(label).length > 22 ? null : word ? wordArt(word) : wordMotif(emoji) ? { motif: wordMotif(emoji) } : null;
  // Escolhida = borda e fundo canard (forma + cor), certa = verde, errada = tijolo.
  const border = status === 'ok' ? t.success : status === 'bad' ? t.error : selected ? t.primary : t.border;
  const bg = status === 'ok' ? t.successSoft : status === 'bad' ? t.errorSoft : selected ? t.primarySoft : t.surface;
  return (
    <Tap testID="kb-opt" onPress={onPress} disabled={disabled} accessibilityLabel={[label, sub, status === 'ok' ? 'certa' : status === 'bad' ? 'errada' : null].filter(Boolean).join(', ')} accessibilityState={{ selected: !!selected, disabled: !!disabled }} style={[{ borderRadius: radius.sm, borderWidth: selected || status ? 2 : 1.5, borderBottomWidth: selected || status ? 2 : 3, borderColor: selected && !status ? t.primary : border, backgroundColor: bg, minHeight: 96, maxHeight: 120, paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', gap: 6 }, style]}>
      {status ? (
        // Certa/errada também pela forma (marca no canto), não só pela cor (WCAG 1.4.1)
        <View style={{ position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, backgroundColor: status === 'ok' ? t.btn.success.bg : t.btn.error.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={status === 'ok' ? 'check' : 'close'} size={12} color={status === 'ok' ? t.btn.success.fg : t.btn.error.fg} stroke={2.8} />
        </View>
      ) : null}
      {selected && !status ? (
        // 5.3: selecionada = borda menta 2 + check PREENCHIDO no canto (nada de círculo vazio).
        <View pointerEvents="none" style={{ position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={13} color={t.onPrimary} stroke={3} />
        </View>
      ) : null}
      {/* Ilustração própria (faixa 40–56) no traço do app; sem desenho para a palavra, só o texto. Nunca emoji.
          Rótulo curto (1 linha): 56dp. Rótulo longo (2 linhas): 40dp → 40 + 6 + 2×26 + 20 = 118, nunca passa de 120. */}
      {art?.emotion ? <EmotionIcon name={art.emotion} size={String(label).length > 12 ? 40 : 56} /> : art?.motif ? <MotifIcon name={art.motif} size={40} /> : null}
      {icon ? <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: selected ? t.surface : t.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={26} color={t.icon} stroke={2.2} /></View> : null}
      {/* 5.3: opção em francês em serifada itálica; português em sans. */}
      <Text accessibilityLanguage={lang} style={{ fontFamily: lang === 'fr-FR' ? fonts.displayItalic : fonts.bodyBold, fontSize: lang === 'fr-FR' ? 22 : (emoji || word) && !art ? 20 : 18, lineHeight: lang === 'fr-FR' ? 28 : 26, color: selected && !status ? (t.mode === 'dark' ? t.link : t.primaryDark) : t.text, textAlign: 'center', paddingHorizontal: status ? 24 : 0 }}>{label}</Text>
      {sub ? <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.meta, lineHeight: 18, color: t.text2 }}>{sub}</Text> : null}
    </Tap>
  );
}

// Raiz: ocupa a altura e centraliza o bloco. Os respiros (<Gap/>) crescem por igual até 48: acima do enunciado,
// entre enunciado e resposta, e antes do rodapé. Nenhuma peça estica: opções de 96 a 120, campo de 120 a 160.
const EX_ROOT = { flexGrow: 1, justifyContent: 'space-between' };
const EX_GROW = {};
const Gap = () => <View style={{ flexGrow: 1, minHeight: 24, maxHeight: 48 }} />;
function ExRoot({ children }) {
  // Sem respiro no topo: o enunciado começa 24 abaixo do progresso (padding da tela).
  return <View style={EX_ROOT}>{children}<Gap /></View>;
}

// Enunciado: a instrução em português é o rótulo (h3); o FRANCÊS é o maior texto da tela e sai de um balão do pato.
// Antes a instrução (24) era maior que a frase em francês (17 a 22): a hierarquia estava invertida.
function Prompt({ title, children, mood = 'happy' }) {
  const t = useTheme();
  // Fragmento: título e balão viram blocos do exercício, com um respiro (24 a 48) entre eles.
  return (
    <>
      {/* Instrução em português 16 acima; o francês (Fraunces itálico 28) é o maior texto da tela. */}
      {title ? <Text accessibilityRole="header" style={{ fontFamily: fonts.bodySemi, fontSize: fs.md, lineHeight: 22, color: t.text2 }}>{title}</Text> : null}
      {title ? <Gap /> : null}
      {/* Pato de 80 (faixa do exercício 72–96), de óculos e lenço, alinhado pelo centro com o balão.
          Na escuta, o fone é desenhado encostado na cabeça. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 80, alignItems: 'center', justifyContent: 'center' }}><Duck size={80} mood={mood === 'listen' ? 'happy' : mood} accessory={mood === 'listen' ? 'headphones' : undefined} /></View>
        <View style={{ flex: 1, paddingVertical: 16, paddingHorizontal: 16, borderRadius: radius.lg, borderBottomLeftRadius: radius.xs, backgroundColor: t.surface, ...elevation(t, 1) }}>{children}</View>
      </View>
    </>
  );
}

// ─── IMAGE ────────────────────────────────────────────────
export function ImageEx({ ex, value, onChange, locked, autoAudio }) {
  const t = useTheme();
  const large = useLargeText(); // grade 2×2 só até fonte 130%; acima, uma coluna
  return (
    <ExRoot>
      <Prompt title={ex.options.some((o) => wordArt(o)) ? 'Selecione a imagem certa' : 'Escolha o significado'} mood="teach">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}>
          <AudioButton text={ex.prompt} size={44} autoPlay={autoAudio} />
          <T v="frBig" style={{ flex: 1 }}>{ex.prompt}</T>
        </View>
      </Prompt>
      <Gap />
      <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignContent: 'center' }, EX_GROW]}>
        {ex.options.map((o) => (
          <OptionCard key={o.fr} word={o} label={o.pt} selected={value === o.fr} disabled={locked} onPress={() => { onChange(o.fr); fx.select(); }} style={{ width: large ? '100%' : '47%', flexGrow: 1 }} />
        ))}
      </View>
    </ExRoot>
  );
}

// ─── MULTIPLE CHOICE ──────────────────────────────────────
export function McqEx({ ex, value, onChange, locked }) {
  const t = useTheme();
  const isFr = ex.prompt.includes('___');
  const large = useLargeText();
  const short = !large && ex.options.every((o) => o.length <= 14);
  return (
    <ExRoot>
      <Prompt title={ex.title || 'Escolha a resposta certa'} mood="think">
        <View style={{ paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {ex.speakPrompt ? <AudioButton text={ex.speakPrompt} size={40} autoPlay /> : isFr ? <AudioButton text={ex.prompt.replace(/\(.*?\)/g, '').replace(/_{2,}/g, ', ')} size={40} /> : null}
          <View style={{ flex: 1, gap: 4 }}>
            {isFr || ex.frPrompt ? (
              <SpeakableText text={ex.prompt} style={ex.prompt.length > 90 ? { fontSize: fs.fr, lineHeight: 25, fontFamily: fonts.bodySemi } : { fontSize: fs.xl, lineHeight: 32 }} />
            ) : (
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.read, lineHeight: 25, color: t.text }}>{ex.prompt}</Text>
            )}
            {ex.sub ? <T v="small">{ex.sub}</T> : null}
          </View>
        </View>
      </Prompt>
      <Gap />
      <View style={[short ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignContent: 'center' } : { gap: 12 }, EX_GROW]}>
        {ex.options.map((o) => (
          <OptionCard
            key={o}
            label={o}
            lang={isFr || ex.audioOptions ? 'fr-FR' : undefined}
            selected={value === o}
            disabled={locked}
            onPress={() => {
              onChange(o);
              fx.select();
              if (ex.audioOptions) speak(o);
            }}
            style={short ? { width: '47%', flexGrow: 1, alignItems: 'center' } : null}
          />
        ))}
      </View>
    </ExRoot>
  );
}

// ─── TRANSLATE (FR → PT) ──────────────────────────────────
export function TranslateEx({ ex, value, onChange, locked, autoAudio }) {
  const t = useTheme();
  return (
    <ExRoot>
      <Prompt title="O que significa?" mood="listen">
        <View style={{ paddingVertical: 4, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <AudioButton text={ex.prompt} size={40} autoPlay={autoAudio} />
            <View style={{ flex: 1 }}><SpeakableText text={ex.prompt} /></View>
          </View>
          <T v="caption">Toque numa palavra para ouvir e ver o significado</T>
        </View>
      </Prompt>
      <Gap />
      <View style={[{ gap: 12 }, EX_GROW]}>
        {ex.options.map((o) => (
          <OptionCard key={o} label={o} selected={value === o} disabled={locked} onPress={() => { onChange(o); fx.select(); }} />
        ))}
      </View>
    </ExRoot>
  );
}

// ─── BUILD THE SENTENCE (word tiles) ──────────────────────
export function BuildEx({ ex, value: rawValue, onChange, locked, autoAudio }) {
  const value = Array.isArray(rawValue) ? rawValue : [];
  const t = useTheme();
  const chosenIds = value.map((v) => v.id);
  const add = (tile) => {
    if (locked) return;
    fx.select();
    speak(tile.w);
    onChange([...value, tile]);
  };
  const remove = (tile) => {
    if (locked) return;
    fx.tap();
    onChange(value.filter((v) => v.id !== tile.id));
  };
  const Tile = ({ tile, onPress, ghost }) => (
    <Pressable onPress={onPress} disabled={ghost} accessibilityElementsHidden={ghost} importantForAccessibility={ghost ? 'no-hide-descendants' : 'auto'} accessibilityRole="button" accessibilityLabel={tile.w} style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.md, borderWidth: 1.5, borderBottomWidth: ghost || pressed ? 1.5 : 3, marginTop: pressed && !ghost ? 1.5 : 0, borderColor: ghost ? 'transparent' : t.border, backgroundColor: ghost ? t.surface2 : t.surface })}>
      <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.read, lineHeight: 24, color: ghost ? 'transparent' : t.text }}>{tile.w}</Text>
    </Pressable>
  );
  return (
    <ExRoot>
      {ex.listen ? (
        <Prompt title="Monte o que você ouviu" mood="listen">
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-end' }}>
            <AudioPair text={ex.item.fr} size={64} autoPlay={autoAudio} />
          </View>
        </Prompt>
      ) : (
        <Prompt title="Traduza para o francês" mood="teach">
          <View style={{ paddingVertical: 4 }}>
            <T v="bodyBold" style={{ fontSize: fs.read }}>{ex.prompt}</T>
          </View>
        </Prompt>
      )}
      <Gap />
      {/* 5.3: área de resposta com altura fixa de 2 linhas e linha-guia; a palavra entra com animação (200 ms). */}
      <View style={{ height: 120, justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 56, height: 1, backgroundColor: t.border }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 112, height: 1, backgroundColor: t.border }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignContent: 'flex-start', paddingTop: 4 }}>
          {value.map((tile) => <Appear key={tile.id} from={8}><Tile tile={tile} onPress={() => remove(tile)} /></Appear>)}
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 24 }}>
        {ex.tokens.map((tile) => <Tile key={tile.id} tile={tile} ghost={chosenIds.includes(tile.id)} onPress={() => add(tile)} />)}
      </View>
    </ExRoot>
  );
}

// ─── TYPE WHAT YOU HEAR / FILL THE GAP ────────────────────
function InlineBlank({ subject, value, onChange, locked }) {
  const t = useTheme();
  const [sel, setSel] = useState({ start: (value || '').length, end: (value || '').length });
  const insert = (c) => {
    const v = value || '';
    onChange(v.slice(0, sel.start) + c + v.slice(sel.end));
    const p = sel.start + c.length;
    setSel({ start: p, end: p });
  };
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.xl, color: t.text }}>{subject}</Text>
        <TextInput
          value={value || ''}
          onChangeText={onChange}
          onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
          editable={!locked}
          autoFocus
          placeholder="…"
          accessibilityLabel={`Verbo conjugado para ${subject}`}
          placeholderTextColor={t.text3}
          autoCapitalize="none"
          {...FRENCH_INPUT}
          style={{ flex: 1, minHeight: 56, fontFamily: fonts.displayItalic, fontSize: fs.xl, color: t.text, borderBottomWidth: 2, borderColor: t.primary, paddingVertical: 8 }}
        />
      </View>
      {!locked ? <AccentBar onInsert={insert} /> : null}
    </View>
  );
}

function TypeBox({ value, onChange, locked, placeholder }) {
  const t = useTheme();
  const ref = useRef(null);
  const [sel, setSel] = useState({ start: (value || '').length, end: (value || '').length });
  const insert = (c) => {
    const v = value || '';
    const nv = v.slice(0, sel.start) + c + v.slice(sel.end);
    onChange(nv);
    const p = sel.start + c.length;
    setSel({ start: p, end: p });
  };
  return (
    <View style={EX_GROW}>
      <TextInput
        ref={ref}
        value={value || ''}
        onChangeText={onChange}
        onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
        editable={!locked}
        placeholder={placeholder}
        accessibilityLabel={placeholder ? placeholder.replace('…', '') : 'Sua resposta'}
        placeholderTextColor={t.text3}
        autoCapitalize="none"
        {...FRENCH_INPUT}
        multiline
        style={{ minHeight: 140, maxHeight: 160, textAlignVertical: 'top', fontFamily: fonts.bodyBold, fontSize: fs.lg, color: t.text, backgroundColor: t.surface2, borderWidth: 1, borderColor: t.inputBorder, borderRadius: radius.md, padding: 16 }}
      />
      {!locked ? <AccentBar onInsert={insert} /> : null}
    </View>
  );
}

export function ListenEx({ ex, value, onChange, locked, autoAudio }) {
  return (
    <ExRoot>
      <Prompt title={ex.long ? 'Ditado: escreva a frase inteira' : 'Escreva o que você ouviu'} mood="listen">
        <AudioPair text={ex.answer} size={64} autoPlay={autoAudio} />
      </Prompt>
      <Gap />
      <TypeBox value={value} onChange={onChange} locked={locked} placeholder="Digite em francês…" />
    </ExRoot>
  );
}

export function FillEx({ ex, value, onChange, locked }) {
  const t = useTheme();
  const [before, after] = ex.prompt.split('___');
  return (
    <ExRoot>
      <Prompt title={ex.audio ? 'Ouça e complete a palavra que falta' : 'Complete a frase'} mood={ex.audio ? 'listen' : 'think'}>
        <View style={{ paddingVertical: 4, gap: 6 }}>
          {ex.audio ? (
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 4 }}>
              <AudioButton text={ex.audio} size={46} autoPlay />
              <AudioButton text={ex.audio} size={38} slow />
            </View>
          ) : null}
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.lg, lineHeight: 30, color: t.text }}>
            {before}
            <Text style={{ color: t.link, textDecorationLine: 'underline' }}>{value ? ' ' + value + ' ' : ' ______ '}</Text>
            {after}
          </Text>
          {ex.pt ? <T v="small">{ex.pt}</T> : null}
        </View>
      </Prompt>
      <Gap />
      <TypeBox value={value} onChange={onChange} locked={locked} placeholder="Digite a palavra que falta…" />
    </ExRoot>
  );
}

// ─── MATCH PAIRS ──────────────────────────────────────────
export function MatchEx({ ex, onComplete }) {
  const t = useTheme();
  const left = useMemo(() => shuffle(ex.pairs.map((p, i) => ({ id: i, text: p.fr }))), [ex]);
  const right = useMemo(() => shuffle(ex.pairs.map((p, i) => ({ id: i, text: p.pt }))), [ex]);
  const [selL, setSelL] = useState(null);
  const [selR, setSelR] = useState(null);
  const [done, setDone] = useState([]);
  const [wrong, setWrong] = useState(null);
  const mistakes = useRef(0);
  // As peças dividem a altura livre (72 a 112dp): sem vão grande embaixo da mesa.
  const { height: winH } = useWindowDimensions();
  const cellH = Math.min(112, Math.max(72, Math.floor((winH - 212) / ex.pairs.length) - 14));

  useEffect(() => {
    if (selL === null || selR === null) return;
    if (selL === selR) {
      fx.select();
      const nd = [...done, selL];
      setDone(nd);
      setSelL(null);
      setSelR(null);
      if (nd.length === ex.pairs.length) setTimeout(() => onComplete(mistakes.current <= 1, { mistakes: mistakes.current }), 300);
    } else {
      mistakes.current += 1;
      fx.wrong();
      setWrong([selL, selR]);
      setTimeout(() => { setWrong(null); setSelL(null); setSelR(null); }, 500);
    }
  }, [selL, selR]);

  const cell = (item, side) => {
    const isDone = done.includes(item.id);
    const sel = side === 'L' ? selL === item.id : selR === item.id;
    const isWrong = wrong && (side === 'L' ? wrong[0] === item.id : wrong[1] === item.id);
    return (
      <Tap
        key={side + item.id}
        disabled={isDone}
        accessibilityLabel={item.text + (isDone ? ', par feito' : '')}
        accessibilityState={{ selected: sel, disabled: isDone }}
        onPress={() => {
          if (side === 'L') { setSelL(item.id); speak(item.text); } else setSelR(item.id);
        }}
        style={{ minHeight: cellH, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 10, borderRadius: radius.md, opacity: isDone ? 0.6 : 1, borderColor: isWrong ? t.error : isDone ? t.success : sel ? t.primary : t.border, borderWidth: sel || isWrong || isDone ? 2 : 1.5, backgroundColor: isWrong ? t.errorSoft : isDone ? t.successSoft : sel ? t.primarySoft : t.surface }}
      >
        <Text style={{ fontFamily: side === 'L' ? fonts.displayItalic : fonts.bodyBold, fontSize: fs.md, lineHeight: 22, color: t.text, textAlign: 'center' }}>{item.text}</Text>
      </Tap>
    );
  };
  return (
    <View>
      <T v="h3" style={{ marginBottom: 18 }}>Toque nos pares</T>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1, gap: 14 }}>{left.map((x) => cell(x, 'L'))}</View>
        <View style={{ flex: 1, gap: 14 }}>{right.map((x) => cell(x, 'R'))}</View>
      </View>
    </View>
  );
}

// ─── ORDER THE DIALOGUE ───────────────────────────────────
export function DialogueEx({ ex, value: rawValue, onChange, locked }) {
  const value = Array.isArray(rawValue) ? rawValue : [];
  const t = useTheme();
  const placed = value.map((v) => v.id);
  return (
    <ExRoot>
      <T v="h3" style={{ marginBottom: 6 }}>Coloque o diálogo em ordem</T>
      <T v="small" style={{ marginBottom: 14 }}>Toque nas falas na sequência certa da conversa.</T>
      <View style={{ gap: 8, minHeight: 60, marginBottom: 16 }}>
        {value.map((l, i) => (
          <Pressable key={'p' + l.id} disabled={locked} onPress={() => onChange(value.filter((v) => v.id !== l.id))} accessibilityRole="button" accessibilityLabel={`${i + 1}. ${l.who}: ${l.fr}. Tocar para tirar`} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Text style={{ width: 20, color: t.text2, fontFamily: fonts.bodyBold, fontSize: fs.btn, fontVariant: ['tabular-nums'] }}>{i + 1}</Text>
            <View style={{ flex: 1, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
              <T v="caption">{l.who}</T>
              <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.md, color: t.text }}>{l.fr}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      <View style={{ gap: 8 }}>
        {ex.shuffled.filter((l) => !placed.includes(l.id)).map((l) => (
          <Tap key={l.id} disabled={locked} accessibilityLabel={`${l.who}: ${l.fr}`} onPress={() => { fx.select(); speak(l.fr); onChange([...value, l]); }} style={{ backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.borderStrong, padding: 12 }}>
            <T v="caption">{l.who}</T>
            <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.md, color: t.text }}>{l.fr}</Text>
          </Tap>
        ))}
      </View>
    </ExRoot>
  );
}

// ─── SPEAK ────────────────────────────────────────────────
export function Waveform({ level, active, color }) {
  const bars = 13;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 50 }}>
      {Array.from({ length: bars }).map((_, i) => {
        const h = active ? 8 + Math.abs(Math.sin(i * 1.7 + level * 9)) * 40 * Math.max(0.2, level) : 6;
        return <View key={i} style={{ width: 5, height: h, borderRadius: 3, backgroundColor: color }} />;
      })}
    </View>
  );
}

export function SpeakEx({ ex, onComplete, onSkip, onSpoken, onNoMic }) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [myUri, setMyUri] = useState(null);
  const ai = aiAvailable();
  const player = useRef(null);
  useEffect(() => () => { try { player.current?.remove(); } catch {} }, []);
  const playMine = (uri) => {
    try {
      player.current?.remove();
      player.current = createAudioPlayer({ uri });
      player.current.play();
    } catch {}
  };
  const rec = useRecorder({
    onDone: async ({ uri, spoke }) => {
      setMyUri(uri);
      onSpoken && onSpoken();
      // No AI or no internet → "listen and compare" mode: model vs. your own voice.
      if (!ai || !isOnline()) {
        setResult({ selfCheck: true, offline: ai, uri });
        return;
      }
      setBusy(true);
      try {
        const r = await evaluatePronunciation(uri, { fr: ex.fr, pt: ex.pt });
        setResult(r);
      } catch (e) {
        setResult(e?.offline ? { selfCheck: true, offline: true, uri } : { error: e.message });
      } finally {
        setBusy(false);
      }
    },
  });
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!rec.recording || a11y.reduceMotion) return;
    const l = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]));
    l.start();
    return () => l.stop();
  }, [rec.recording]);

  const score = result?.score ?? null;
  return (
    <View>
      <Prompt title={ex.gap ? 'Complete falando: diga a frase inteira' : 'Fale esta frase'} mood="speak">
        <View style={{ paddingVertical: 4, gap: 6 }}>
          {ex.gap && !result ? (
            <>
              <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.opt, lineHeight: 31, color: t.text }}>{ex.gap.replace('___', '_____')}</Text>
              <T v="small">{ex.pt}</T>
              {ex.hint ? <T v="caption">💡 {ex.hint}</T> : null}
            </>
          ) : (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <AudioButton text={ex.fr} size={40} />
                <View style={{ flex: 1 }}><SpeakableText text={ex.fr} /></View>
              </View>
              <T v="small">{ex.pt}</T>
            </>
          )}
        </View>
      </Prompt>
      <Gap />

      {/* 5.12: o mesmo resultado da tela de avaliação (PronunciationResult); avaliando nunca congela. */}
      <View style={{ alignItems: 'center', gap: 14, marginTop: 6 }}>
        {busy ? (
          <Evaluating />
        ) : result ? (
          <PronunciationResult
            res={result}
            fr={ex.fr}
            myUri={result.uri || myUri}
            onPlayMine={() => playMine(result.uri || myUri)}
            onRetry={() => { setResult(null); rec.setPhase('idle'); }}
            // Erro técnico (sem internet, servidor) nunca custa vida: segue sem nota.
            onSkipNoScore={() => (onSkip ? onSkip() : onComplete(true, { skipped: true }))}
            onNext={() => onComplete(result.selfCheck ? true : !result.silent && score >= 60, { score })}
          />
        ) : (
          <>
            <RecordButton rec={rec} />
            {/* 5.7: microfone negado não trava — o exercício vira escuta + escrita. */}
            <MicGate rec={rec} fallback={rec.phase === 'denied' && onNoMic ? onNoMic : onSkip} fallbackLabel={rec.phase === 'denied' && onNoMic ? 'Fazer ouvindo e escrevendo' : 'Pular este exercício'} />
          </>
        )}
        {!result && !busy ? (
          // Saída digna com alvo de 48: a questão volta no fim da sessão, sem punição.
          <Pressable onPress={onSkip} accessibilityRole="button" style={{ marginTop: 6, minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: t.text2, fontSize: fs.btn }}>Não posso falar agora</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// ─── CONJUGATE ────────────────────────────────────────────
export function ConjugateEx({ ex, value, onChange, locked }) {
  const t = useTheme();
  return (
    <ExRoot>
      <Prompt title={ex.choice ? 'Escolha a forma certa' : 'Conjugue o verbo'} mood="teach">
        <View style={{ paddingVertical: 4, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.opt, color: t.text }}>{ex.verb}</Text>
            <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.sm, color: t.text2 }}>({ex.verbPt})</Text>
          </View>
          <View style={{ alignSelf: 'flex-start' }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: t.text2 }}>{ex.tenseName} · {ex.tensePt}</Text>
          </View>
        </View>
      </Prompt>
      <Gap />
      {ex.choice ? (
        <>
          {/* Escolha: a linha da frase só espelha a opção (leitura, sem sublinhado de edição). */}
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.xl, color: t.text, marginBottom: 14 }}>{ex.subject} <Text style={{ color: value ? t.text : t.text3 }}>{value || '…'}</Text></Text>
          <View style={{ gap: 10 }}>
            {ex.options.map((o) => (
              <OptionCard key={o} lang="fr-FR" label={o} selected={value === o} disabled={locked} onPress={() => { onChange(o); fx.select(); }} />
            ))}
          </View>
        </>
      ) : (
        // 7.9: UM campo só — a lacuna na frase é o campo (com cursor nela) e a barra de acentos fica logo abaixo.
        <InlineBlank subject={ex.subject} value={value} onChange={onChange} locked={locked} />
      )}
    </ExRoot>
  );
}

// ─── WRITE IN FRENCH (PT → FR, typed) ─────────────────────
export function WriteEx({ ex, value, onChange, locked }) {
  const t = useTheme();
  const { actions } = useStore();
  const [hint, setHint] = useState(false);
  const hintText = ex.answer
    .split(/\s+/)
    .map((w) => w.replace(/^([^\s]{1,2})([\wÀ-ÿ'’-]*)/, (_, a, b) => a + b.replace(/[\wÀ-ÿ]/g, '_')))
    .join(' ');
  return (
    <ExRoot>
      <Prompt title="Escreva em francês" mood="teach">
        <View style={{ paddingVertical: 4, gap: 8 }}>
          <T v="bodyBold" style={{ fontSize: fs.read }}>{ex.prompt}</T>
          {hint ? (
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, letterSpacing: 1, color: t.link }}>{hintText}</Text>
          ) : !locked ? (
            // 5.3: dica com custo claro (dica grátis ensina a chutar).
            <Pressable onPress={() => { setHint(true); actions.addXP(-2); }} accessibilityRole="button" accessibilityLabel="Mostrar dica, custa 2 XP" style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: t.border }}>
              <Icon name="sparkles" size={16} color={t.link} />
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.link }}>Dica · −2 XP</Text>
            </Pressable>
          ) : null}
        </View>
      </Prompt>
      <Gap />
      <TypeBox value={value} onChange={onChange} locked={locked} placeholder="Escreva a frase em francês…" />
    </ExRoot>
  );
}

// ─── MINIMAL PAIRS (which one did you hear?) ──────────────
export function PairsEx({ ex, value, onChange, locked, autoAudio }) {
  const t = useTheme();
  const [help, setHelp] = useState(false);
  return (
    <ExRoot>
      <Prompt title="Qual palavra você ouviu?" mood="listen">
        <View style={{ gap: 8 }}>
          <AudioPair text={ex.prompt} size={64} autoPlay={autoAudio !== false} />
          <T v="caption">Treino de som: {ex.groupTitle}</T>
        </View>
      </Prompt>
      <Gap />
      {/* Pares mínimos lado a lado: comparar dois sons parecidos lê melhor assim. Cartões de 112 a 128. */}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {ex.options.map((o) => (
          <View key={o.fr} style={{ flex: 1, gap: 8 }}>
            <OptionCard
              lang="fr-FR"
              label={o.fr}
              sub={locked ? o.pt : null}
              big
              selected={value === o.fr}
              status={locked ? (o.fr === ex.answer ? 'ok' : value === o.fr ? 'bad' : null) : null}
              disabled={locked}
              onPress={() => { onChange(o.fr); fx.select(); }}
              style={{ alignItems: 'center', minHeight: 96, maxHeight: 120, height: 112 }}
            />
            {locked ? <View style={{ alignItems: 'center' }}><AudioButton text={o.fr} size={40} /></View> : null}
          </View>
        ))}
      </View>
      {/* Dica de boca recolhida: só abre se a pessoa pedir; depois do erro ela aparece no painel de feedback. */}
      {ex.tip && !locked ? (
        <>
          <Gap />
          {help ? (
            <View style={{ flexDirection: 'row', gap: 12, padding: 16, borderRadius: radius.md, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
              <Icon name="info" size={20} color={t.primary} />
              <View style={{ flex: 1 }}>
                <T v="label" color={t.text2}>Dica de boca</T>
                <T v="small" color={t.text} style={{ marginTop: 2 }}>{ex.tip}</T>
              </View>
            </View>
          ) : (
            <Pressable onPress={() => setHelp(true)} accessibilityRole="button" style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 16 }}>
              <Icon name="info" size={18} color={t.link} />
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, color: t.link }}>Preciso de ajuda</Text>
            </Pressable>
          )}
        </>
      ) : null}
    </ExRoot>
  );
}

// ─── TRUE OR FALSE ────────────────────────────────────────
export function TrueFalseEx({ ex, value, onChange, locked }) {
  const t = useTheme();
  return (
    <ExRoot>
      <Prompt title="Verdadeiro ou falso?" mood="think">
        <View style={{ paddingVertical: 4 }}>
          <T v="bodyBold" style={{ fontSize: fs.read, lineHeight: 25 }}>{ex.prompt}</T>
        </View>
      </Prompt>
      <Gap />
      {ex.context ? <T v="small" style={{ marginBottom: 12 }}>{ex.context}</T> : null}
      <View style={[{ flexDirection: 'row', gap: 12 }, EX_GROW]}>
        {[['V', 'check', 'Verdadeiro'], ['F', 'close', 'Falso']].map(([k, ic, l]) => (
          <OptionCard key={k} icon={ic} label={l} big selected={value === k} disabled={locked} onPress={() => { onChange(k); fx.select(); }} style={{ flex: 1 }} />
        ))}
      </View>
    </ExRoot>
  );
}
