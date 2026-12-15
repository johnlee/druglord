import { useState } from "react";
import {
  Diamond,
  Gem,
  Zap,
  Activity,
  Eclipse,
  Moon,
  Hexagon,
  Orbit,
  Sun,
  Flower2,
  Aperture,
  HeartPulse,
  Sparkles,
  Triangle,
  Pyramid,
  Waves,
  Droplet,
  Layers,
  Leaf,
  Sprout,
  Wind,
  Atom,
  Feather,
  Check,
  ExternalLink,
} from "lucide-react";
import { places, communities, substances } from "./history";
import { Archive, Account, Online } from "./HistoryView";
import { entries, reference } from "./catalog";
import "./reference.css";
export { names, fact } from "./catalog";

const symbols = [
  Diamond,
  Gem,
  Zap,
  Activity,
  Eclipse,
  Moon,
  Hexagon,
  Orbit,
  Sun,
  Flower2,
  Aperture,
  HeartPulse,
  Sparkles,
  Triangle,
  Pyramid,
  Waves,
  Droplet,
  Layers,
  Leaf,
  Sprout,
  Wind,
  Atom,
  Feather,
];
const inks = [
  "#e9bc7a",
  "#a5bdf1",
  "#d3a8e5",
  "#ef9c90",
  "#73c2cf",
  "#a8aecb",
  "#90c8a3",
  "#dfb481",
  "#b6becd",
];
export function Sigil({ index, size = 24 }: { index: number; size?: number }) {
  const Icon = symbols[index];
  const category = [3, 7, 10, 12, 14, 17, 20, 21, 22].findIndex((n) => index <= n);
  return (
    <Icon
      size={size}
      color={inks[category]}
      strokeWidth={1.65}
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    />
  );
}

function Link({ id }: { id: Parameters<typeof reference>[0] }) {
  const [title, url] = reference(id);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {title}
      <Online /> <ExternalLink size={12} aria-hidden="true" />
    </a>
  );
}
function Support() {
  return (
    <section className="ed-support">
      <h3>Suspected overdose</h3>
      <p>
        Call emergency services immediately (911 in the US). Warning signs include trouble breathing,
        inability to wake up, seizures, chest pain or overheating. Do not wait for all of these signs.
      </p>
      <p>
        If opioids may be involved, give naloxone if available. Follow the dispatcher’s instructions. If
        unconscious and breathing normally, turn the person on their side. Stay until help arrives.
      </p>
      <div>
        <Link id="emergency" />
        <Link id="warning" />
        <Link id="who" />
      </div>
      <details>
        <summary>Interactions, family support & recovery</summary>
        <p>
          Stimulants can hide a sedative’s effects. Combining alcohol with other drugs increases overdose
          risk. Ask a pharmacist about interactions with prescribed medicines.
        </p>
        <p>
          Fear of judgment and childcare needs can make it harder for families to seek help. Community
          services can support both the person in recovery and their loved ones. A local health
          professional can help you find care.
        </p>
        <div>
          <Link id="care" />
          <Link id="guide" />
          <Link id="family" />
          <Link id="mix" />
        </div>
      </details>
    </section>
  );
}

type Props = { initial: number; unlocked: number[]; onRead: (index: number) => void };
export function Encyclopedia({ initial, unlocked, onRead }: Props) {
  const [tab, switchTab] = useState(0);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(initial);
  const matches = entries.filter((item) =>
    (item.name + " " + item.group).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const item = matches.find((m) => m.index === selected) ?? matches[0];
  const related =
    item &&
    entries[
      [1, 0, 3, 2, 0, 6, 5, 5, 9, 10, 9, 12, 11, 14, 13, 17, 17, 15, 19, 18, 18, 3, 5][item.index]
    ];
  const read = item && unlocked.includes(item.index);
  return (
    <>
      <div className="archive-nav">
        {["Substances", "Cities", "Gang history"].map((label, i) => (
          <button key={label} aria-pressed={tab === i} onClick={() => switchTab(i)}>
            {label}
          </button>
        ))}
      </div>
      {tab ? (
        <Archive key={tab} initial={tab === 1 ? places[0] : communities[0]} />
      ) : (
        <div className="ed-guide">
          <div className="ed-index">
            <input
              type="search"
              aria-label="Search by substance or class"
              placeholder="Search substance or class"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="ed-meta" role="status">
              {matches.length} results · {unlocked.length} / {entries.length} discovered
            </div>
            <div className="ed-scroll">
              {matches.map((m) => (
                <button
                  type="button"
                  key={m.index}
                  aria-pressed={m === item}
                  onClick={() => setSelected(m.index)}
                >
                  <Sigil index={m.index} size={18} />
                  {m.name}
                  {unlocked.includes(m.index) && <Check aria-label="Discovered" size={16} />}
                </button>
              ))}
            </div>
          </div>
          <div className="ed-body">
            <div className="ed-meta">Real-world health guide · Reviewed 14 Dec 2026</div>
            {item ? (
              <article>
                <div className="ed-title">
                  <Sigil index={item.index} size={32} />
                  <h2>{item.name}</h2>
                </div>
                <div className="ed-group">{item.group}</div>
                <p>{item.summary}</p>
                <p>{item.context}</p>
                <h3>Dependence & withdrawal</h3>
                <p>{item.withdrawal}</p>
                <details>
                  <summary>Medical costs by diagnosis</summary>
                  <p>
                    A US study estimated the extra medical spending per person in 2018 for people with a
                    diagnosed substance use disorder and employer-sponsored insurance outside Medicare.
                    These averages describe diagnosis groups. Individual costs and out-of-pocket bills
                    vary.
                  </p>
                  <ul>
                    <li>Cannabis · $9,205</li>
                    <li>Hallucinogens · $3,029</li>
                    <li>Opioids · $11,871</li>
                    <li>Sedatives · $7,120</li>
                    <li>Stimulants · $5,183</li>
                  </ul>
                  <a href="https://stacks.cdc.gov/view/cdc/125207" target="_blank" rel="noreferrer">
                    Medical costs study · Table 4 <Online /> <ExternalLink size={14} />
                  </a>
                </details>
                <div>
                  {item.refs.map((id) => (
                    <Link key={id} id={id} />
                  ))}
                </div>
                <Account article={substances[item.index]} />
                <button
                  className="link"
                  onClick={() => {
                    setQuery("");
                    setSelected(related.index);
                  }}
                >
                  Related · {related.name}
                </button>{" "}
                <button
                  type="button"
                  className="ed-read"
                  onClick={() => onRead(item.index)}
                  disabled={read}
                >
                  {read ? "✓ Discovered" : "Mark as read"}
                </button>
              </article>
            ) : (
              <p>No matching entry. Try a name or category such as “opioid”.</p>
            )}
            <Support />
            <small>General information only. Game values are fictional. Sources open online.</small>
          </div>
        </div>
      )}
    </>
  );
}
