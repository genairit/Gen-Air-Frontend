export const LINE_NUMBER_INPUT_SELECTOR = 'input[type="number"]';

/** The element that comes after `current` in `sequence`, or null at the end (prototype: Enter moves on to the next line). */
export const nextInSequence = <T>(sequence: readonly T[], current: T): T | null => {
  const index = sequence.indexOf(current);

  return index < 0 ? null : (sequence[index + 1] ?? null);
};

/**
 * Enter in a quantity / price field of the line table jumps to the next field of the table (quantity → price → next
 * line's quantity) instead of submitting; returns whether it moved. At the last field the Enter is just swallowed.
 */
export const focusNextLineInput = (current: HTMLInputElement): boolean => {
  const scope = current.closest("table") ?? current.ownerDocument;
  const inputs = Array.from(scope.querySelectorAll<HTMLInputElement>(LINE_NUMBER_INPUT_SELECTOR));
  const next = nextInSequence(inputs, current);
  if (!next) return false;
  next.focus({ preventScroll: false });
  next.select();

  return true;
};
