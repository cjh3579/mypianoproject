// 컴퓨터 키보드 → 기준 도(C)로부터의 반음 수. 가운데 줄이 흰 건반, 윗줄이 검은 건반
export const keyMap: Record<string, number> = {
  KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6,
  KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13,
  KeyL: 14, KeyP: 15, Semicolon: 16, Quote: 17,
};

const keyLabel: Record<string, string> = {
  Semicolon: ";",
  Quote: "'",
};

/** 건반 위에 보여줄 키 글자: 기준 도(from)부터 매핑한 MIDI 번호 → 글자 */
export function keyHints(from: number) {
  const map = new Map<number, string>();
  for (const [code, offset] of Object.entries(keyMap)) {
    map.set(from + offset, keyLabel[code] ?? code.replace("Key", ""));
  }
  return map;
}
