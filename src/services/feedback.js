// Sounds + haptics for answers, lesson completion, chests…
import * as Haptics from 'expo-haptics';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

// Partitura do café (PDF de identidade, "Coração"): TRÊS sons curtos e só.
//   acerto  = 2 notas, 230 ms · carimbo = baque seco, 150 ms · brinde = vidro leve, 380 ms
// Erro não tem som. Volume sempre abaixo da voz. Os pacotes mudam só o timbre (Configurações → Sons).
const PACKS = {
  canard: {
    correct: require('../../assets/sounds/canard/correct.wav'),
    stamp: require('../../assets/sounds/canard/stamp.wav'),
    toast: require('../../assets/sounds/canard/toast.wav'),
  },
  suave: {
    correct: require('../../assets/sounds/suave/correct.wav'),
    stamp: require('../../assets/sounds/suave/stamp.wav'),
    toast: require('../../assets/sounds/suave/toast.wav'),
  },
  classico: {
    correct: require('../../assets/sounds/classico/correct.wav'),
    stamp: require('../../assets/sounds/classico/stamp.wav'),
    toast: require('../../assets/sounds/classico/toast.wav'),
  },
};
const FX_VOLUME = 0.55; // a voz (áudio das frases) toca a 1,0: efeito nunca passa por cima dela

const players = {};
let prefs = { sounds: true, haptics: true, pack: 'canard', tapSound: true };
let modeSet = false;

export function setFeedbackPrefs(p) {
  prefs = { ...prefs, ...p };
}

// Efeitos respeitam o silencioso do aparelho: aqui não se força playsInSilentMode (só a voz e o microfone pedem).
async function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  try {
    await setAudioModeAsync({ allowsRecording: false });
  } catch {}
}

function play(name) {
  if (!prefs.sounds) return;
  ensureMode();
  try {
    const pack = PACKS[prefs.pack] ? prefs.pack : 'canard';
    const src = PACKS[pack][name] || PACKS.canard[name];
    if (!src) return;
    const key = pack + ':' + name;
    if (!players[key]) players[key] = createAudioPlayer(src);
    const p = players[key];
    p.volume = FX_VOLUME;
    p.seekTo(0);
    p.play();
  } catch {}
}

// Háptico: leve no acerto, médio no carimbo e na meta, nenhum no erro. No máximo 2 vibrações por tela
// (a contagem zera a cada tela nova e a cada questão nova: fx.newScreen()).
let buzzCount = 0;
function buzz(kind) {
  if (!prefs.haptics || buzzCount >= 2) return;
  buzzCount += 1;
  try {
    if (kind === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {}
}

export const fx = {
  newScreen: () => { buzzCount = 0; },
  correct: () => { play('correct'); buzz('light'); },
  wrong: () => {}, // erro: sem som, sem vibração, sem vermelho em título
  stamp: () => { play('stamp'); buzz('medium'); }, // carimbo VALIDÉ no fim da lição
  toast: () => { play('toast'); buzz('medium'); }, // brinde: meta do dia, ofensiva, conquista, divisão
  // Nomes antigos, na partitura nova: fim de lição soa no carimbo; marcos e baús soam como brinde.
  complete: () => {},
  levelup: () => { play('toast'); buzz('medium'); },
  chest: () => { play('toast'); buzz('medium'); },
  tap: () => {},
  select: () => {},
  preview: (pack) => { const old = prefs.pack; prefs = { ...prefs, pack }; play('correct'); prefs = { ...prefs, pack: old }; },
};
