// Sounds + haptics for answers, lesson completion, chests…
import * as Haptics from 'expo-haptics';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const PACKS = {
  canard: {
    correct: require('../../assets/sounds/canard/correct.wav'),
    wrong: require('../../assets/sounds/canard/wrong.wav'),
    complete: require('../../assets/sounds/canard/complete.wav'),
    levelup: require('../../assets/sounds/canard/levelup.wav'),
    tap: require('../../assets/sounds/canard/tap.wav'),
    chest: require('../../assets/sounds/canard/chest.wav'),
    // Assinatura do app: picote + carimbo do bilhete "VALIDÉ" no fim da lição (som gerado para o Le Canard).
    stamp: require('../../assets/sounds/canard/stamp.wav'),
  },
  suave: {
    correct: require('../../assets/sounds/suave/correct.wav'),
    wrong: require('../../assets/sounds/suave/wrong.wav'),
    complete: require('../../assets/sounds/suave/complete.wav'),
    levelup: require('../../assets/sounds/suave/levelup.wav'),
    tap: require('../../assets/sounds/suave/tap.wav'),
    chest: require('../../assets/sounds/suave/chest.wav'),
  },
  classico: {
    correct: require('../../assets/sounds/correct.wav'),
    wrong: require('../../assets/sounds/wrong.wav'),
    complete: require('../../assets/sounds/complete.wav'),
    levelup: require('../../assets/sounds/levelup.wav'),
    tap: require('../../assets/sounds/tap.wav'),
    chest: require('../../assets/sounds/chest.wav'),
  },
};

const players = {};
let prefs = { sounds: true, haptics: true, pack: 'canard', tapSound: true };
let modeSet = false;

export function setFeedbackPrefs(p) {
  prefs = { ...prefs, ...p };
}

async function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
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
    p.seekTo(0);
    p.play();
  } catch {}
}

function buzz(kind) {
  if (!prefs.haptics) return;
  try {
    if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (kind === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else if (kind === 'heavy') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    else Haptics.selectionAsync();
  } catch {}
}

export const fx = {
  // Cap. 3: acerto = um toque leve; erro = dois toques curtos (sem o "zumbido" de erro do sistema).
  correct: () => { play('correct'); if (prefs.haptics) { try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {} } },
  wrong: () => {
    play('wrong');
    if (!prefs.haptics) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => { try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {} }, 110);
    } catch {}
  },
  complete: () => { play('complete'); buzz('success'); },
  levelup: () => { play('levelup'); buzz('heavy'); },
  chest: () => { play('chest'); buzz('heavy'); },
  // Carimbo: som de picote e duas batidas na mão (leve, depois forte), no ritmo do som.
  stamp: () => {
    play('stamp');
    if (!prefs.haptics) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => { try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch {} }, 85);
    } catch {}
  },
  tap: () => { buzz('select'); },
  select: () => { if (prefs.tapSound) play('tap'); buzz('select'); },
  preview: (pack) => { const old = prefs.pack; prefs = { ...prefs, pack }; play('correct'); prefs = { ...prefs, pack: old }; },
};
