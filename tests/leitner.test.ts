import { describe, expect, it } from "vitest";
import { nextBox, orderForStudy, pickNextCard, requeueMissed } from "@/lib/leitner";

const card = (id: string, box: number, created_at: string) => ({
  id,
  box,
  created_at,
});

describe("nextBox", () => {
  it("moves a card in box 2 to box 3 on a correct answer", () => {
    expect(nextBox(2, true)).toBe(3);
  });

  it("keeps a card in box 5 in box 5 on a correct answer", () => {
    expect(nextBox(5, true)).toBe(5);
  });

  it("sends a card in box 4 back to box 1 on a wrong answer", () => {
    expect(nextBox(4, false)).toBe(1);
  });

  it("keeps a card in box 1 in box 1 on a wrong answer", () => {
    expect(nextBox(1, false)).toBe(1);
  });

  it("throws a RangeError for boxes outside the integers 1-5", () => {
    expect(() => nextBox(0, true)).toThrow(RangeError);
    expect(() => nextBox(6, true)).toThrow(RangeError);
    expect(() => nextBox(2.5, false)).toThrow(RangeError);
  });
});

describe("orderForStudy / pickNextCard", () => {
  it("shows the box-1 card first when cards are in boxes 3, 1, 2", () => {
    const cards = [
      card("a", 3, "2026-01-01T00:00:00Z"),
      card("b", 1, "2026-01-02T00:00:00Z"),
      card("c", 2, "2026-01-03T00:00:00Z"),
    ];
    expect(pickNextCard(cards)?.id).toBe("b");
    expect(orderForStudy(cards).map((c) => c.id)).toEqual(["b", "c", "a"]);
  });

  it("orders cards in the same box oldest first", () => {
    const cards = [
      card("new", 2, "2026-03-01T00:00:00Z"),
      card("old", 2, "2026-01-01T00:00:00Z"),
      card("mid", 2, "2026-02-01T00:00:00Z"),
    ];
    expect(orderForStudy(cards).map((c) => c.id)).toEqual(["old", "mid", "new"]);
  });

  it("does not mutate the input array", () => {
    const cards = [
      card("a", 3, "2026-01-01T00:00:00Z"),
      card("b", 1, "2026-01-02T00:00:00Z"),
    ];
    const copy = [...cards];
    orderForStudy(cards);
    expect(cards).toEqual(copy);
  });

  it("returns null for an empty list", () => {
    expect(pickNextCard([])).toBeNull();
  });
});

describe("requeueMissed", () => {
  const queue = [
    { id: "a", box: 2 },
    { id: "b", box: 3 },
  ];

  it("leaves the queue unchanged after a correct answer", () => {
    expect(requeueMissed(queue, 0, true, 3)).toEqual(queue);
  });

  it("adds a missed card to the back with its new box", () => {
    expect(requeueMissed(queue, 1, false, 1)).toEqual([
      { id: "a", box: 2 },
      { id: "b", box: 3 },
      { id: "b", box: 1 },
    ]);
  });

  it("does not mutate the original queue", () => {
    const copy = [...queue];
    requeueMissed(queue, 0, false, 1);
    expect(queue).toEqual(copy);
  });

  it("keeps re-adding a card that is missed again", () => {
    const once = requeueMissed(queue, 0, false, 1);
    const twice = requeueMissed(once, 2, false, 1);
    expect(twice.map((c) => c.id)).toEqual(["a", "b", "a", "a"]);
  });
});
