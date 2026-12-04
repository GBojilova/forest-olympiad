import clearing from "@/assets/forest-clearing.jpg";
import river from "@/assets/forest-river.jpg";
import heroes from "@/assets/woodland-heroes.png";

const animals = ["Мечета", "Катерички", "Лисици", "Зайчета", "Таралежи", "Сови", "Вълчета", "Елени"];

export function Character({ name, className = "" }: { name: string; className?: string }) {
  const index = Math.max(0, animals.indexOf(name));
  return <span role="img" aria-label={name} className={`forest-character animal-${index} ${className}`} style={{ backgroundImage: `url(${heroes})` }} />;
}

export function ForestBackdrop({ water = false }: { water?: boolean }) {
  return <img className="forest-backdrop" src={water ? river : clearing} alt="" width={1536} height={1024} />;
}

export function IllustratedArena({ event, teams, score }: { event: "tug" | "climb" | "canoe" | "race"; teams: { name: string }[]; score: [number, number] }) {
  return (
    <div className={`illustrated-arena arena-${event}`} aria-label="Състезателна поляна">
      <ForestBackdrop water={event === "canoe"} />
      {event === "tug" ? (
        <>
          <div className="tug-marker" />
          <div className="tug-party" style={{ transform: `translateX(${((score[0] - score[1]) / 6) * 22}%)` }}>
            <Character name={teams[0]?.name ?? "Мечета"} className="pull-left" />
            <div className="forest-rope"><span /></div>
            <Character name={teams[1]?.name ?? "Катерички"} className="pull-right" />
          </div>
        </>
      ) : event === "climb" ? (
        <div className="climbing-trees">
          {teams.map((t, i) => <div className="climbing-tree" key={t.name}><span className="tree-crown" /><span className="tree-prize">🌰</span><div className="climber" style={{ bottom: `${8 + ((score[i] ?? 0) / 6) * 63}%` }}><Character name={t.name} /></div></div>)}
        </div>
      ) : (
        <div className="forest-lanes">
          {teams.map((t, i) => <div key={t.name} className="forest-lane"><div className="lane-player" style={{ left: `${((score[i] ?? 0) / 6) * 76}%` }}><Character name={t.name} className={event === "canoe" ? "paddler" : "runner"} />{event === "canoe" && <span className="canoe-hull"><span className="canoe-paddle" /></span>}</div><span className="finish-flag">🏁</span></div>)}
        </div>
      )}
      <div className="arena-score">{teams.map((t, i) => <span key={t.name}>{t.name} <b>{score[i] ?? 0}</b></span>)}</div>
    </div>
  );
}