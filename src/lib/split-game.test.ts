import { describe, expect, it } from "vitest";

import {
  initialSplitGameState,
  makeProblemSets,
  ROUNDS_PER_TEAM,
  splitGameReducer,
  type SplitGameState,
  type TeamIndex,
} from "@/lib/split-game";

function answer(state: SplitGameState, team: TeamIndex, input: string, correctAnswer: number): SplitGameState {
  let next = state;
  for (const digit of input) next = splitGameReducer(next, { type: "digit", team, digit });
  next = splitGameReducer(next, { type: "submit", team, answer: correctAnswer });
  return splitGameReducer(next, { type: "advance", team });
}

describe("split-screen game", () => {
  it("creates a separate six-problem sequence for each team", () => {
    let nextAnswer = 1;
    const sets = makeProblemSets(() => {
      const answer = nextAnswer;
      nextAnswer += 1;
      return { text: `${answer}`, answer };
    });

    expect(sets[0].map((problem) => problem.answer)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(sets[1].map((problem) => problem.answer)).toEqual([7, 8, 9, 10, 11, 12]);
  });

  it("lets one team answer and advance without waiting for the other team", () => {
    let state = initialSplitGameState();
    state = answer(state, 0, "7", 7);

    expect(state[0]).toMatchObject({ round: 1, score: 1, input: "", done: false });
    expect(state[1]).toMatchObject({ round: 0, score: 0, input: "", done: false });
  });

  it("keeps scores independent when one answer is wrong", () => {
    let state = initialSplitGameState();
    state = answer(state, 0, "7", 7);
    state = answer(state, 1, "8", 7);

    expect(state[0].score).toBe(1);
    expect(state[1].score).toBe(1 - 1);
    expect(state[1].round).toBe(1);
  });

  it("finishes each team only after its own six answers", () => {
    let state = initialSplitGameState();
    for (let round = 0; round < ROUNDS_PER_TEAM; round += 1) {
      state = answer(state, 0, "5", 5);
    }

    expect(state[0]).toMatchObject({ round: 6, score: 6, done: true });
    expect(state[1]).toMatchObject({ round: 0, score: 0, done: false });

    for (let round = 0; round < ROUNDS_PER_TEAM; round += 1) {
      state = answer(state, 1, "4", 5);
    }
    expect(state[1]).toMatchObject({ round: 6, score: 0, done: true });
  });

  it("locks a team's keypad only while its own feedback is shown", () => {
    let state = initialSplitGameState();
    state = splitGameReducer(state, { type: "digit", team: 0, digit: "7" });
    state = splitGameReducer(state, { type: "submit", team: 0, answer: 7 });
    state = splitGameReducer(state, { type: "digit", team: 0, digit: "9" });
    state = splitGameReducer(state, { type: "digit", team: 1, digit: "9" });

    expect(state[0].input).toBe("7");
    expect(state[1].input).toBe("9");
  });
});
