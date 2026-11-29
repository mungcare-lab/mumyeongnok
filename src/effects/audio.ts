// 무명록 — Web Audio 합성 효과음 (외부 음원·유료 라이브러리 0원, 인게임 AI 호출 0회)
// 모든 소리는 오실레이터와 게인 엔벨로프로 즉석 생성한다. 사용자 제스처 이후에만 AudioContext를 만든다.

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface ToneOptions {
  freq: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  slideTo?: number;
}

function tone({ freq, dur, type = 'sine', gain = 0.08, delay = 0, slideTo }: ToneOptions) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const GRADE_BASE: Record<string, number> = { N: 220, R: 262, SR: 330, SSR: 392, UR: 440, LR: 523 };

/** 합성 시작 — 낮게 고조되는 긴장음 */
export function playFusionCharge(grade: string, enabled: boolean) {
  if (!enabled) return;
  const base = GRADE_BASE[grade] ?? 262;
  tone({ freq: base / 2, dur: 0.9, type: 'triangle', gain: 0.05, slideTo: base });
  tone({ freq: base, dur: 0.7, type: 'sine', gain: 0.04, delay: 0.25, slideTo: base * 1.5 });
}

/** 합성 결과 — 성공은 등급별 상승 아르페지오, 실패는 하강음 */
export function playFusionResult(grade: string, success: boolean, enabled: boolean) {
  if (!enabled) return;
  const base = GRADE_BASE[grade] ?? 262;
  if (!success) {
    tone({ freq: base, dur: 0.5, type: 'sawtooth', gain: 0.05, slideTo: base / 2 });
    tone({ freq: base / 2, dur: 0.6, type: 'triangle', gain: 0.04, delay: 0.15 });
    return;
  }
  const steps = grade === 'UR' ? [0, 4, 7, 12, 16] : grade === 'SSR' ? [0, 4, 7, 12] : [0, 4, 7];
  steps.forEach((semi, i) => {
    tone({ freq: base * Math.pow(2, semi / 12), dur: 0.35, type: 'sine', gain: 0.07, delay: i * 0.1 });
  });
  if (grade === 'UR') tone({ freq: 60, dur: 1.2, type: 'sine', gain: 0.12, delay: 0.1 });
}

/** 태초 봉합 — 암전·마법진·균열·팡파레 */
export function playGenesisSequence(success: boolean, guaranteed: boolean, enabled: boolean) {
  if (!enabled) return;
  tone({ freq: 110, dur: 1.2, type: 'sine', gain: 0.05 });
  tone({ freq: 220, dur: 1.4, type: 'triangle', gain: 0.045, delay: 0.6 });
  tone({ freq: 330, dur: 1.6, type: 'sine', gain: 0.05, delay: 1.6 });
  tone({ freq: 440, dur: 1.8, type: 'triangle', gain: 0.05, delay: 2.6, slideTo: 660 });
  if (!success) {
    tone({ freq: 180, dur: 1.2, type: 'sawtooth', gain: 0.06, delay: 4, slideTo: 70 });
    return;
  }
  const fanfare = guaranteed ? [0, 4, 7, 12, 16, 19] : [0, 4, 7, 12, 16];
  fanfare.forEach((semi, i) => {
    tone({ freq: 523 * Math.pow(2, semi / 12), dur: 0.5, type: 'sine', gain: 0.08, delay: 6.2 + i * 0.13 });
  });
  tone({ freq: 65, dur: 1.4, type: 'sine', gain: 0.1, delay: 6.2 });
}

/** 각성 — 별이 하나 늘어나는 상승음 / 실패 하강음 */
export function playAwakenResult(success: boolean, stars: number, enabled: boolean) {
  if (!enabled) return;
  if (!success) {
    tone({ freq: 260, dur: 0.5, type: 'triangle', gain: 0.05, slideTo: 130 });
    return;
  }
  const base = 294;
  for (let i = 0; i <= Math.min(3, stars); i++) {
    tone({ freq: base * Math.pow(2, i / 12), dur: 0.3, type: 'sine', gain: 0.06, delay: i * 0.12 });
  }
}

export function playUiTick(enabled: boolean) {
  if (!enabled) return;
  tone({ freq: 660, dur: 0.06, type: 'sine', gain: 0.025 });
}

/** 화면 진동 — 설정에서 끌 수 있다. 미지원 기기는 무시. */
export function vibrate(enabled: boolean, pattern: number | number[] = 40) {
  if (!enabled) return;
  try { navigator.vibrate?.(pattern); } catch { /* ignore */ }
}
