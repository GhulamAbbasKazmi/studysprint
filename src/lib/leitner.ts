export const MIN_BOX = 1;
export const MAX_BOX = 5;

export type StudyCard = { id: string; box: number; created_at: string };

/** Right answer: move up one box (max 5). Wrong answer: back to box 1. */
export function nextBox(box: number, correct: boolean): number {
  if (!Number.isInteger(box) || box < MIN_BOX || box > MAX_BOX) {
    throw new RangeError(`Box must be an integer from ${MIN_BOX} to ${MAX_BOX}`);
  }
  return correct ? Math.min(box + 1, MAX_BOX) : MIN_BOX;
}

/** Lowest box first; oldest card first within a box. Returns a new array. */
export function orderForStudy<T extends StudyCard>(cards: T[]): T[] {
  return [...cards].sort((a, b) => {
    if (a.box !== b.box) return a.box - b.box;
    return Date.parse(a.created_at) - Date.parse(b.created_at);
  });
}

export function pickNextCard<T extends StudyCard>(cards: T[]): T | null {
  return orderForStudy(cards)[0] ?? null;
}

/** After an answer: a missed card goes to the back of the queue (with its new
 *  box) so it comes up again in the same session. Returns a new array. */
export function requeueMissed<T extends { box: number }>(
  queue: T[],
  index: number,
  correct: boolean,
  newBox: number,
): T[] {
  if (correct) return queue;
  return [...queue, { ...queue[index], box: newBox }];
}
