import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { ArrowRight, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Character, ForestBackdrop, IllustratedArena } from "@/components/ForestVisuals";
import { TOPICS, type Grade, type Topic } from "@/lib/math";
import {
  initialSplitGameState,
  makeProblemSets,
  ROUNDS_PER_TEAM,
  splitGameReducer,
  type TeamIndex,
} from "@/lib/split-game";

type Screen = "start" | "rules" | "teams" | "grade" | "topic" | "events" | "play" | "result" | "awards";
type Hero = { emoji: string; name: string };
const HEROES: Hero[] = [
  { emoji: "🐻", name: "Мечета" }, { emoji: "🐿️", name: "Катерички" }, { emoji: "🦊", name: "Лисици" },
  { emoji: "🐰", name: "Зайчета" }, { emoji: "🦔", name: "Таралежи" }, { emoji: "🦉", name: "Сови" },
  { emoji: "🐺", name: "Вълчета" }, { emoji: "🦌", name: "Елени" },
];
type EventId = "tug" | "climb" | "canoe" | "race";
const EVENTS: { id: EventId; title: string; emoji: string; place: string }[] = [
  { id: "tug", title: "Дърпане на въже", emoji: "🪢", place: "Горската поляна" },
  { id: "climb", title: "Катерене по дърво", emoji: "🌳", place: "Голямото дърво" },
  { id: "canoe", title: "Състезание с кану", emoji: "🛶", place: "Горската река" },
  { id: "race", title: "Бягане през гората", emoji: "🏃", place: "Горската пътека" },
];
export function Olympiad() {
  const [screen, setScreen] = useState<Screen>("start");
  const [teams, setTeams] = useState<Hero[]>([]);
  const [grade, setGrade] = useState<Grade>(1);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [event, setEvent] = useState<EventId>("tug");
  const [results, setResults] = useState<Partial<Record<EventId, [number, number]>>>({});

  const reset = () => { setTeams([]); setTopic(null); setResults({}); setScreen("start"); };
  const wins = [0, 1].map((i) => Object.values(results).filter((s) => s && (s[i] ?? 0) > (s[1 - i] ?? 0)).length);

  return (
    <div className="olympiad-world">
      <ForestBackdrop />
    <main className={`mx-auto flex min-h-screen flex-col items-center px-4 ${screen === "play" ? "game-main max-w-6xl" : "max-w-4xl"} ${screen === "start" ? "py-0" : "py-5"}`}>
      {screen !== "start" && (
        <div className="forest-topbar mb-4 flex w-full items-center justify-between">
          <span className="font-display text-sm text-muted-foreground">Горска математическа олимпиада</span>
          <Button variant="wood" className="btn-wood px-3 py-1 text-sm" onClick={() => confirm("Сигурни ли сте, че искате да започнете отначало?") && reset()}><RotateCcw /> Отначало</Button>
        </div>
      )}

      {screen === "start" && (
        <section className="forest-home">
          <h1>Горска математическа олимпиада</h1>
          <p>Два отбора. Четири предизвикателства.<br />Задачи за 1.–4. клас!</p>
          <Button variant="forest" className="px-8 py-4 text-xl" onClick={() => setScreen("rules")}>Да започваме! <ArrowRight /></Button>
          <div className="welcome-animals"><Character name="Мечета" /><Character name="Катерички" /></div>
        </section>
      )}

      {screen === "rules" && (
        <Card title="Горски кодекс на състезателите">
          <ul className="space-y-3 text-lg">
            <li>🤝 Играем честно и се уважаваме.</li>
            <li>🤫 Не подсказваме на другия отбор.</li>
            <li>🧠 Мислим спокойно, преди да отговорим.</li>
            <li>🎉 Радваме се на всеки верен отговор!</li>
          </ul>
          <Button variant="forest" className="btn-chunky mt-6 px-8 py-3 text-xl" onClick={() => setScreen("teams")}>Приемаме правилата!</Button>
        </Card>
      )}

      {screen === "teams" && (
        <Card title={teams.length < 2 ? `Отбор ${teams.length + 1} – избери герой` : "Отборите са избрани!"}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {HEROES.map((h) => {
              const idx = teams.findIndex((t) => t.name === h.name);
              return (
                <Button variant="wood" key={h.name} disabled={teams.length >= 2 && idx < 0}
                  onClick={() => setTeams(idx >= 0 ? teams.filter((_, i) => i !== idx) : [...teams, h])}
                  className={`btn-wood flex flex-col items-center p-3 disabled:opacity-40 ${idx >= 0 ? "ring-4 ring-accent" : ""}`}>
                  <Character name={h.name} /><span>{h.name}</span>
                  {idx >= 0 && <span className="text-sm text-primary">✓ Отбор {idx + 1}</span>}
                </Button>
              );
            })}
          </div>
          <Button variant="forest" disabled={teams.length < 2} className="btn-chunky mt-6 px-8 py-3 text-xl disabled:opacity-40" onClick={() => setScreen("grade")}>Напред</Button>
        </Card>
      )}

      {screen === "grade" && (
        <Card title="Избери клас">
          <div className="grid grid-cols-2 gap-4">
            {([1, 2, 3, 4] as Grade[]).map((g) => (
              <Button variant="wood" key={g} className="btn-wood py-6 font-display text-3xl" onClick={() => { setGrade(g); setScreen("topic"); }}>{g}. клас</Button>
            ))}
          </div>
        </Card>
      )}

      {screen === "topic" && (
        <Card title={`Избери математическа тема · ${grade}. клас`}>
          <div className="grid gap-3">
            {TOPICS[grade].map((t) => (
              <Button variant="wood" key={t.id} className="btn-wood px-4 py-4 text-left text-lg" onClick={() => { setTopic(t); setScreen("events"); }}>📘 {t.title}</Button>
            ))}
          </div>
          <Button variant="wood" className="mt-4 text-muted-foreground underline" onClick={() => setScreen("grade")}>← Смени класа</Button>
        </Card>
      )}

      {screen === "events" && (
        <Card title="Избери състезание">
          <Score teams={teams} wins={wins} />
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EVENTS.map((e) => {
              const r = results[e.id];
              return (
                <Button variant="wood" key={e.id} disabled={!!r} className="btn-wood flex items-center gap-3 p-4 text-left disabled:opacity-60" onClick={() => { setEvent(e.id); setScreen("play"); }}>
                  <span className="text-4xl">{e.emoji}</span>
                  <span><b className="block text-lg">{e.title}</b>
                    <span className="text-sm text-muted-foreground">{r ? `${r[0]} : ${r[1]} ✓` : e.place}</span></span>
                </Button>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="wood" className="btn-wood px-4 py-2" onClick={() => setScreen("topic")}>Смени темата</Button>
            {Object.keys(results).length > 0 && <Button variant="forest" className="btn-chunky px-6 py-2" onClick={() => setScreen("awards")}>Към награждаването!</Button>}
          </div>
        </Card>
      )}

      {screen === "play" && topic && (
        <Game key={event + topic.id} teams={teams} topic={topic} event={event}
          onDone={(s) => { setResults({ ...results, [event]: s }); setScreen("result"); }} />
      )}

      {screen === "result" && (() => {
        const s = results[event]; if (!s) return null; const w = s[0] === s[1] ? -1 : s[0] > s[1] ? 0 : 1;
        return (
          <Card title={w < 0 ? "Равенство!" : `Печелят ${teams[w]?.name}!`}>
            <div>{w < 0 ? <><Character name={teams[0]?.name ?? "Мечета"} className="result-character" /><Character name={teams[1]?.name ?? "Катерички"} className="result-character" /></> : <Character name={teams[w]?.name ?? "Мечета"} className="result-character" />}</div>
            <p className="mt-4 text-xl">{teams[0]?.name}: {s[0]} · {teams[1]?.name}: {s[1]} верни</p>
            <Button variant="forest" className="btn-chunky mt-6 px-8 py-3 text-xl" onClick={() => setScreen(Object.keys(results).length === EVENTS.length ? "awards" : "events")}>
              {Object.keys(results).length === EVENTS.length ? "Към награждаването!" : "Към състезанията!"}</Button>
          </Card>
        );
      })()}

      {screen === "awards" && (() => {
        const w = wins[0] === wins[1] ? -1 : (wins[0] ?? 0) > (wins[1] ?? 0) ? 0 : 1;
        return (
          <Card title="Награждаване">
            <Trophy className="animate-bob mx-auto size-20 text-accent" />
            <div className="mt-4 flex justify-center gap-6">{teams.map(t => <Character key={t.name} name={t.name} className="result-character" />)}</div>
            <h2 className="mt-4 text-3xl">{w < 0 ? "Равен резултат! И двата отбора се справиха чудесно!" : `Победител: ${teams[w]?.emoji} ${teams[w]?.name}!`}</h2>
            <div className="mt-4"><Score teams={teams} wins={wins} /></div>
            <p className="mt-4 text-muted-foreground">Истинските победители играят честно и се уважават!</p>
            <Button variant="forest" className="btn-chunky mt-6 px-8 py-3 text-xl" onClick={() => confirm("Да започнем ли нова олимпиада с нови задачи?") && reset()}>Нова олимпиада</Button>
          </Card>
        );
      })()}
    </main>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="forest-panel">
      <h2 className="mb-6 text-2xl md:text-3xl">{title}</h2>{children}
    </section>
  );
}

function Score({ teams, wins }: { teams: Hero[]; wins: number[] }) {
  return (
    <div className="forest-score">
      {teams.map((t, i) => <span key={t.name}><Character name={t.name} /> {t.name}: {wins[i]} 🏅</span>)}
    </div>
  );
}

function Game({ teams, topic, event, onDone }: { teams: Hero[]; topic: Topic; event: EventId; onDone: (s: [number, number]) => void }) {
  const [state, dispatch] = useReducer(splitGameReducer, undefined, initialSplitGameState);
  const problems = useMemo(() => makeProblemSets(topic.make), [topic]);
  const timers = useRef<Partial<Record<TeamIndex, ReturnType<typeof setTimeout>>>>({});
  const pending = useRef<[boolean, boolean]>([false, false]);
  const finished = useRef(false);
  const ev = EVENTS.find((e) => e.id === event);
  const score: [number, number] = [state[0].score, state[1].score];

  useEffect(() => () => {
    Object.values(timers.current).forEach((timer) => clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!finished.current && state.every((team) => team.done)) {
      finished.current = true;
      onDone([state[0].score, state[1].score]);
    }
  }, [onDone, state]);

  const submit = (team: TeamIndex, answer: number) => {
    const current = state[team];
    if (!current.input || current.feedback || current.done || pending.current[team]) return;
    pending.current[team] = true;
    dispatch({ type: "submit", team, answer });
    timers.current[team] = setTimeout(() => {
      pending.current[team] = false;
      dispatch({ type: "advance", team });
    }, 1100);
  };

  return (
    <section className="split-game w-full space-y-3">
      <div className="game-heading text-center">
        <h2 className="text-2xl">{ev?.emoji} {ev?.title}</h2>
        <p className="text-sm font-bold text-muted-foreground">Отговаряйте едновременно · по {ROUNDS_PER_TEAM} задачи за отбор</p>
      </div>
      <IllustratedArena event={event} teams={teams} score={score} />
      <div className="split-panels">
        {state.map((teamState, index) => {
          const team = index as TeamIndex;
          const hero = teams[team] ?? HEROES[team]!;
          const problem = problems[team]?.[teamState.round];
          const otherTeamDone = state[team === 0 ? 1 : 0]?.done ?? false;
          const isWaiting = teamState.done && !otherTeamDone;
          return (
            <article key={hero.name} aria-label={`Игралното поле на ${hero.name}`}
              className={`split-team-panel team-${team} ${teamState.feedback && !teamState.feedback.ok ? "animate-shake" : ""}`}>
              <header className="split-team-header">
                <Character name={hero.name} />
                <div><h3>{hero.name}</h3><p>{teamState.done ? "🏁 Приключиха!" : `Задача ${teamState.round + 1}/${ROUNDS_PER_TEAM}`}</p></div>
                <strong aria-label={`${teamState.score} верни отговора`}>{teamState.score} <span>верни</span></strong>
              </header>

              {teamState.done ? (
                <div className="split-finished" role="status">
                  <span>🎉</span><b>Браво, {hero.name}!</b>
                  <p>{isWaiting ? "Изчакайте другия отбор да приключи." : "Всички задачи са решени!"}</p>
                </div>
              ) : (
                <>
                  <p className="split-problem">{problem?.text}</p>
                  <div className={`split-answer ${teamState.feedback ? (teamState.feedback.ok ? "answer-correct" : "answer-wrong") : ""}`} aria-live="polite">
                    {teamState.feedback
                      ? (teamState.feedback.ok ? "✅ Браво!" : `❌ Отговор: ${teamState.feedback.answer}`)
                      : teamState.input || "Вашият отговор"}
                  </div>
                  <div className="split-keypad" aria-label={`Клавиатура за ${hero.name}`}>
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"].map((key) => (
                      <Button key={key} variant={key === "✓" ? "forest" : "wood"}
                        disabled={!!teamState.feedback || (key === "✓" && !teamState.input)}
                        aria-label={key === "✓" ? `Потвърди отговора на ${hero.name}` : key === "⌫" ? `Изтрий цифра за ${hero.name}` : `Цифра ${key} за ${hero.name}`}
                        onClick={() => {
                          if (key === "✓" && problem) submit(team, problem.answer);
                          else if (key === "⌫") dispatch({ type: "backspace", team });
                          else dispatch({ type: "digit", team, digit: key });
                        }}>{key}</Button>
                    ))}
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

