import { useEffect } from "react";
import { Flag, Undo2, Volume2, VolumeX } from "lucide-react";
import { DIFF_COPY, HOST, NAMES, ORDERS } from "@/game/catalog";
import { bindAudioLifecycle } from "@/game/audio";
import { useMatch } from "@/game/use-match";
import type { Color, PieceSymbol } from "@/game/types";
import { IsoField } from "@/components/game/IsoField";
import { PieceArt } from "@/components/game/PieceArt";

type Match = ReturnType<typeof useMatch>;

const WORTH: Record<PieceSymbol, number> = { q: 9, r: 5, b: 3, n: 3, p: 1, k: 0 };

function worth(list: PieceSymbol[]) {
  return list.reduce((sum, type) => sum + WORTH[type], 0);
}

export function DeusVult() {
  const match = useMatch();

  useEffect(() => {
    bindAudioLifecycle();
  }, []);

  if (match.phase === "menu") return <Menu match={match} />;
  return <Table match={match} />;
}

function Menu({ match }: { match: Match }) {
  return (
    <main className="menu-shell">
      <section className="menu-card">
        <p className="kicker">Outremer</p>
        <h1>Deus Vult</h1>
        <p className="lede">Figures stand on the field, walk every square, then fight where they meet.</p>

        <fieldset>
          <legend>Your host</legend>
          <div className="choice-row">
            <button
              type="button"
              className={match.human === "w" ? "choice is-on" : "choice"}
              onClick={() => match.setHuman("w")}
            >
              <CrossMark />
              <span>The Cross</span>
              <small>Kingdom of Jerusalem</small>
            </button>
            <button
              type="button"
              className={match.human === "b" ? "choice is-on" : "choice"}
              onClick={() => match.setHuman("b")}
            >
              <CrescentMark />
              <span>The Crescent</span>
              <small>Host of Saladin</small>
            </button>
          </div>
        </fieldset>

        <fieldset>
          <legend>Who sits across</legend>
          <div className="choice-row">
            <button
              type="button"
              className={match.mode === "ai" ? "choice is-on" : "choice"}
              onClick={() => match.setMode("ai")}
            >
              <span>The foe</span>
              <small>A single adversary</small>
            </button>
            <button
              type="button"
              className={match.mode === "hotseat" ? "choice is-on" : "choice"}
              onClick={() => match.setMode("hotseat")}
            >
              <span>A friend</span>
              <small>Pass one device</small>
            </button>
          </div>
        </fieldset>

        {match.mode === "ai" ? (
          <fieldset>
            <legend>Their mettle</legend>
            <div className="choice-row choice-row-3">
              {(Object.keys(DIFF_COPY) as (keyof typeof DIFF_COPY)[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={match.difficulty === key ? "choice is-on" : "choice"}
                  onClick={() => match.setDifficulty(key)}
                >
                  <span>{DIFF_COPY[key].label}</span>
                  <small>{DIFF_COPY[key].hint}</small>
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        <button type="button" className="enter" onClick={match.start}>
          Start Game
        </button>
        <p className="fine">Full chess: castling, en passant, promotion. Stalemate is a truce, not a victory.</p>
        <p className="fine">Sung to Vexilla Regis, the hymn of the Holy Cross.</p>

        <details className="orders">
          <summary>Orders of battle</summary>
          <ul>
            {ORDERS.map((order) => (
              <li key={`${order.color}${order.type}`}>
                <PieceArt color={order.color} type={order.type} />
                <div>
                  <strong>{NAMES[order.color][order.type]}</strong>
                  <span>{order.blurb}</span>
                </div>
              </li>
            ))}
          </ul>
        </details>
      </section>
    </main>
  );
}

function Table({ match }: { match: Match }) {
  const top: Color = match.bottom === "w" ? "b" : "w";
  const edge = worth(match.spoils.w) - worth(match.spoils.b);
  const busy = match.phase === "battle" || match.phase === "slide" || match.phase === "think" || match.phase === "promo";
  let status = `${HOST[match.turnColor]} to move`;
  if (match.phase === "battle") status = match.battle?.cry || "On the field";
  else if (match.phase === "slide") status = "Crossing the field";
  else if (match.phase === "think") status = `${HOST[match.turnColor]} considers`;
  else if (match.phase === "promo") status = "Choose the honor";
  else if (match.phase === "over" && match.result) status = match.result.title;
  else if (match.inCheck) status = "Check";

  return (
    <main className="table">
      <header className="topbar">
        <button type="button" className="brand" onClick={match.leave}>
          <CrossMark />
          <span>Deus Vult</span>
        </button>
        <p className="status" role="status">
          {match.phase === "think" ? <i className="pulse" aria-hidden="true" /> : null}
          {status}
          {edge !== 0 ? (
            <span className="edge">
              {edge > 0 ? "Cross" : "Crescent"} +{Math.abs(edge)}
            </span>
          ) : null}
        </p>
        <button type="button" className="icon-btn" onClick={match.toggleSound} aria-label={match.sound ? "Silence" : "Sound"}>
          {match.sound ? <Volume2 /> : <VolumeX />}
        </button>
      </header>

      <div className="table-body">
        <div className="board-col">
          <Spoils owner={top} taken={match.spoils[top]} ahead={edge !== 0 && (edge > 0 ? top === "w" : top === "b")} />
          <IsoField match={match} />
          <Spoils owner={match.bottom} taken={match.spoils[match.bottom]} ahead={edge !== 0 && (edge > 0 ? match.bottom === "w" : match.bottom === "b")} />
        </div>
        <aside className="rail">
          <div className="dock">
            <button type="button" onClick={match.undo} disabled={busy || (match.log.length === 0 && match.phase !== "over")}>
              <Undo2 />
              Undo
            </button>
            <button type="button" onClick={match.resign} disabled={match.phase !== "play"}>
              <Flag />
              {match.yieldArm ? "Confirm" : "Yield"}
            </button>
            <button type="button" onClick={match.toggleBottom}>
              Flip
            </button>
            <button type="button" onClick={match.start}>
              New
            </button>
          </div>
          <details className="chronicle chronicle-mobile">
            <summary>Chronicle</summary>
            <Chronicle log={match.log} />
          </details>
          <aside className="chronicle chronicle-side">
            <h2>Chronicle</h2>
            <Chronicle log={match.log} />
            <p className="fine">
              {match.mode === "hotseat"
                ? "Pass the device when the banner changes."
                : `You are ${HOST[match.human]}. ${DIFF_COPY[match.difficulty].label} across the field.`}
            </p>
          </aside>
        </aside>
      </div>

      {match.promo ? (
        <div className="veil" role="dialog" aria-label="Promotion">
          <div className="sheet">
            <h2>{match.turnColor === "w" ? "Raise the serjeant" : "Raise the ghazi"}</h2>
            <div className="promo-row">
              {(["q", "r", "b", "n"] as PieceSymbol[]).map((type) => (
                <button key={type} type="button" onClick={() => match.choosePromo(type)}>
                  <PieceArt color={match.turnColor} type={type} />
                  <span>{NAMES[match.turnColor][type]}</span>
                </button>
              ))}
            </div>
            <button type="button" className="text-btn" onClick={match.cancelPromo}>
              Not yet
            </button>
          </div>
        </div>
      ) : null}
      {match.phase === "over" && match.result ? (
        <div className="veil" role="dialog" aria-label="Result">
          <div className="sheet">
            <p className="kicker">{match.result.winner === "draw" ? "Truce" : HOST[match.result.winner]}</p>
            <h2>{match.result.title}</h2>
            <p className="lede">{match.result.detail}</p>
            <div className="result-kings">
              <PieceArt color="w" type="k" />
              <PieceArt color="b" type="k" />
            </div>
            <button type="button" className="enter" onClick={match.start}>
              Fight again
            </button>
            <button type="button" className="text-btn" onClick={match.leave}>
              Leave the field
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Spoils({ owner, taken, ahead }: { owner: Color; taken: PieceSymbol[]; ahead: boolean }) {
  const captured: Color = owner === "w" ? "b" : "w";
  return (
    <div className={`spoils spoils-${owner}`}>
      <span>
        {HOST[owner]}
        {ahead ? " ahead" : ""}
      </span>
      <div>
        {taken.map((type, index) => (
          <PieceArt key={`${type}-${index}`} color={captured} type={type} />
        ))}
      </div>
    </div>
  );
}

function Chronicle({ log }: { log: string[] }) {
  if (!log.length) return <p className="quiet">No blows yet. The field is quiet.</p>;
  const rows: { n: number; w: string; b?: string }[] = [];
  for (let i = 0; i < log.length; i += 2) rows.push({ n: i / 2 + 1, w: log[i] ?? "", b: log[i + 1] });
  return (
    <ol className="plies">
      {rows.map((row) => (
        <li key={row.n}>
          <span>{row.n}.</span>
          <span>{row.w}</span>
          <span>{row.b ?? ""}</span>
        </li>
      ))}
    </ol>
  );
}

function CrossMark() {
  return (
    <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 2h4v6h6v4h-6v10h-4V12H4V8h6V2z" />
    </svg>
  );
}

function CrescentMark() {
  return (
    <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 3a8 8 0 1 0 0 18 6.2 6.2 0 0 1 0-18z" />
    </svg>
  );
}
