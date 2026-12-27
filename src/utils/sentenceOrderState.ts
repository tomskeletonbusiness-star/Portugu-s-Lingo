export function getShortcutDigitLabel(bankIndex: number): string | null {
  if (bankIndex >= 0 && bankIndex <= 8) return String(bankIndex + 1);
  if (bankIndex === 9) return '0';
  return null;
}

export function resolveBankIndexFromDigitKey(key: string, totalWords: number): number | null {
  if (totalWords <= 0) return null;
  if (/^[1-9]$/.test(key)) {
    const idx = Number(key) - 1;
    return idx < totalWords ? idx : null;
  }
  if (key === '0') {
    return totalWords >= 10 ? 9 : null;
  }
  return null;
}

export function toggleBankWordSelection(
  orderedIndices: number[],
  bankIndex: number,
  totalWords: number
): number[] {
  if (bankIndex < 0 || bankIndex >= totalWords) return orderedIndices;
  if (orderedIndices.includes(bankIndex)) {
    return orderedIndices.filter((idx) => idx !== bankIndex);
  }
  return [...orderedIndices, bankIndex];
}

export function removeOrderedPosition(orderedIndices: number[], position: number): number[] {
  if (position < 0 || position >= orderedIndices.length) return orderedIndices;
  return orderedIndices.filter((_, i) => i !== position);
}

export function moveOrderedWord(
  orderedIndices: number[],
  fromPosition: number,
  toPosition: number
): number[] {
  const len = orderedIndices.length;
  if (
    fromPosition < 0 ||
    fromPosition >= len ||
    toPosition < 0 ||
    toPosition >= len ||
    fromPosition === toPosition
  ) {
    return orderedIndices;
  }
  const next = [...orderedIndices];
  const [moved] = next.splice(fromPosition, 1);
  next.splice(toPosition, 0, moved);
  return next;
}

export function shiftOrderedWord(
  orderedIndices: number[],
  position: number,
  delta: -1 | 1
): number[] {
  return moveOrderedWord(orderedIndices, position, position + delta);
}
