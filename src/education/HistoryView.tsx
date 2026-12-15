import { useState, useSyncExternalStore } from "react";
import { Popup } from "../screens";
import type { Game } from "../engine";
import { type Article, places, communities, reviewDate } from "./history";
function subscribe(refresh: () => void) {
  window.addEventListener("online", refresh);
  window.addEventListener("offline", refresh);
  return () => {
    window.removeEventListener("online", refresh);
    window.removeEventListener("offline", refresh);
  };
}
export function Online() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  return online ? null : " · Internet required";
}
function sourceFor(article: Article, i: number) {
  return article.sources[article.citations?.[i] ?? 0];
}
export function Account({ article }: { article: Article }) {
  const city = places.includes(article);
  return (
    <div className="history-account">
      <small>Real-world history · Reviewed {reviewDate}</small>
      {city ? (
        <>
          {[article.facts.slice(0, 2), article.facts.slice(2)].map((part, k) => (
            <p key={part[0]}>
              {part.map((line, j) => {
                const ref = sourceFor(article, k * 2 + j);
                return (
                  <span key={line}>
                    {line}
                    {"\u2060"}
                    <sup>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        title={ref.title}
                        aria-label={ref.title + " · Online source"}
                      >
                        [{article.sources.indexOf(ref) + 1}]
                      </a>
                    </sup>{" "}
                  </span>
                );
              })}
            </p>
          ))}
        </>
      ) : (
        <p>{article.facts[0]}</p>
      )}
      {article.reflection && <p>{article.reflection}</p>}
      {article.sources.map((s, i) => (
        <a className="link" key={s.url} href={s.url} target="_blank" rel="noreferrer">
          [{i + 1}] {s.org} · {s.title}
          <Online />
        </a>
      ))}
    </div>
  );
}
export function Archive({ initial = places[0] }: { initial?: Article }) {
  const [selected, pick] = useState(initial);
  const [query, search] = useState("");
  const items = places.includes(selected) ? places : communities;
  const results = items.filter((a) => a.name.toLowerCase().includes(query.trim().toLowerCase()));
  const entry = results.includes(selected) ? selected : results[0];
  const related =
    entry && items === places
      ? communities.filter((a) => a.city === entry.city)
      : entry?.city !== undefined
        ? [places[entry.city]]
        : [];
  function visit(a: Article) {
    pick(a);
    search("");
  }
  return (
    <div className="ed-guide">
      <div className="ed-index">
        <input
          type="search"
          aria-label="Search histories"
          placeholder="Search histories"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <div className="ed-scroll">
          {results.map((a) => (
            <button key={a.name} aria-pressed={a === entry} onClick={() => pick(a)}>
              {a.name}
            </button>
          ))}
        </div>
      </div>
      <div className="ed-body">
        {entry ? (
          <>
            <h2>{entry.name}</h2>
            <Account article={entry} />
            {related.length > 0 && <h3>Related reading · Regional history</h3>}
            {related.map((a) => (
              <button key={a.name} className="link" onClick={() => visit(a)}>
                {a.name}
              </button>
            ))}
          </>
        ) : (
          <p>No matching history.</p>
        )}
      </div>
    </div>
  );
}
export function Tidbit({ g, id, arrival = false }: { g: Game; id: number; arrival?: boolean }) {
  const [open, set] = useState(false);
  const article = places[id];
  const index = Math.max(0, g.visits[id] - Number(arrival)) % article.facts.length;
  const ref = sourceFor(article, index);
  return (
    <div className="tidbit">
      <small>Real-world history · {article.name}</small>
      <p>{article.facts[index]}</p>
      <button className="link" onClick={() => set(true)}>
        Read more about {article.name}
      </button>{" "}
      <a href={ref.url} target="_blank" rel="noreferrer" className="link" title={ref.title}>
        {ref.org} ↗<Online />
      </a>
      {open && (
        <Popup title={"History · " + article.name} close={() => set(false)}>
          <Account article={article} />
        </Popup>
      )}
    </div>
  );
}
