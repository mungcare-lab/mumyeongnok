// 무명록 V6.0 — 결정적 난수(시드 보존) 유틸
export interface Random {
  next(): number; // [0,1)
  int(maxExclusive: number): number;
  pick<T>(arr: readonly T[]): T;
}

/** mulberry32 — 시드를 보존해 테스트·재현이 가능하다. */
export function createRandom(seed: number): Random {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(max) {
      if (max <= 0) return 0;
      return Math.floor(next() * max);
    },
    pick(arr) {
      return arr[Math.floor(next() * arr.length)];
    },
  };
}

export function randomSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
}
