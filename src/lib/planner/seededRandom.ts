import type { RandomFn } from "./types";

/**
 * «Предсказуемая случайность»: одинаковый seed всегда даёт одинаковую
 * последовательность чисел. Нужна в тестах, чтобы результат не менялся
 * от запуска к запуску. Алгоритм называется mulberry32.
 */
export function createSeededRandom(seed: number): RandomFn {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
