// Accessibility prefs read by low-level components (set from settings in _layout).
// Reduzir animações vale se a pessoa ligar no app OU no sistema (Android/iOS/navegador).
import { AccessibilityInfo } from 'react-native';
import { applyTextScale } from '../theme';

export const a11y = { textScale: 1, reduceMotion: false };
let userReduce = false;
let systemReduce = false;
const sync = () => { a11y.reduceMotion = userReduce || systemReduce; };

export function setA11y(p) {
  a11y.textScale = p.textScale || 1;
  applyTextScale(a11y.textScale);
  userReduce = !!p.reduceMotion;
  sync();
}

try {
  AccessibilityInfo.isReduceMotionEnabled?.().then((v) => { systemReduce = !!v; sync(); }).catch(() => {});
  AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v) => { systemReduce = !!v; sync(); });
} catch {}
