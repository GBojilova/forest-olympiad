import type { Problem } from "@/lib/math";

export const ROUNDS_PER_TEAM = 6;

export function makeProblemSets(makeProblem: () => Problem): [Problem[], Problem[]] {
  return [
    Array.from({ length: ROUNDS_PER_TEAM }, makeProblem),
    Array.from({ length: ROUNDS_PER_TEAM }, makeProblem),
  ];
}

export type TeamIndex = 0 | 1;
export type AnswerFeedback = { ok: boolean; answer: number };
export type TeamGameState = {
  round: number;
  score: number;
  input: string;
  feedback: AnswerFeedback | null;
  done: boolean;
};
export type SplitGameState = [TeamGameState, TeamGameState];

export type SplitGameAction =
  | { type: "digit"; team: TeamIndex; digit: string }
  | { type: "backspace"; team: TeamIndex }
  | { type: "submit"; team: TeamIndex; answer: number }
  | { type: "advance"; team: TeamIndex };

const initialTeamState = (): TeamGameState => ({
  round: 0,
  score: 0,
  input: "",
  feedback: null,
  done: false,
});

export const initialSplitGameState = (): SplitGameState => [initialTeamState(), initialTeamState()];

function updateTeam(state: SplitGameState, team: TeamIndex, next: TeamGameState): SplitGameState {
  return team === 0 ? [next, state[1]] : [state[0], next];
}

export function splitGameReducer(state: SplitGameState, action: SplitGameAction): SplitGameState {
  const current = state[action.team];
  if (current.done) return state;

  switch (action.type) {
    case "digit":
      if (current.feedback || !/^\d$/.test(action.digit) || current.input.length >= 6) return state;
      return updateTeam(state, action.team, { ...current, input: current.input + action.digit });
    case "backspace":
      if (current.feedback) return state;
      return updateTeam(state, action.team, { ...current, input: current.input.slice(0, -1) });
    case "submit": {
      if (!current.input || current.feedback) return state;
      const ok = Number(current.input) === action.answer;
      return updateTeam(state, action.team, {
        ...current,
        score: current.score + (ok ? 1 : 0),
        feedback: { ok, answer: action.answer },
      });
    }
    case "advance":
      if (!current.feedback) return state;
      return updateTeam(state, action.team, {
        ...current,
        round: current.round + 1,
        input: "",
        feedback: null,
        done: current.round + 1 >= ROUNDS_PER_TEAM,
      });
  }
}
