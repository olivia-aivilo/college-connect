import { useEffect, useState } from "react";
import { fmtDay, fmtTime, getCounsellors, ymd } from "./api";
import { Counsellor, Filters } from "./types";
import BookingModal from "./BookingModal";

const DESTINATIONS = ["United States", "United Kingdom", "Europe", "Singapore", "India (Liberal Arts)"];
const TILES = [
  { cat: "STEM", icon: "🔬", sub: "CS, Engineering, Research" },
  { cat: "Design", icon: "🎨", sub: "Portfolios, UI/UX, Arch" },
  { cat: "Business & Econ", icon: "📊", sub: "Finance, Econ, Mgmt" },
  { cat: "Liberal Arts", icon: "📚", sub: "Humanities, Social Sci" },
  { cat: "Law & Policy", icon: "⚖️", sub: "LLB, LLM, Public Policy" },
];
const initials = (n: string) =>
  (n || "").replace("Dr. ", "").split(" ").filter(Boolean).map((w) => w[0]).join("");
const init: Filters = { city: "", cat: "", q: "", sort: "rating", maxFee: "", minExp: "", today: false };

function Radio({ name, value, set, opts }: { name: string; value: string; set: (v: string) => void; opts: [string, string][] }) {
  return (
    <>
      {opts.map(([v, l]) => (
        <label className="opt" key={v}>
          <input type="radio" name={name} checked={value === v} onChange={() => set(v)} />
          <span>{l}</span>
        </label>
      ))}
    </>
  );
}

export default function App() {
  const [f, setF] = useState<Filters>(init);
  const [degree, setDegree] = useState<string>(""); // "", "Bachelors", "Masters"
  const [list, setList] = useState<Counsellor[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [sel, setSel] = useState<Counsellor | null>(null);
  const up = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }));

  useEffect(() => {
    const t = setTimeout(() => {
      getCounsellors({ ...f, q: degree ? `${f.q} ${degree}`.trim() : f.q })
        .then((d) => {
          setList(Array.isArray(d) ? d : []);
          setState("ready");
        })
        .catch(() => setState("error"));
    }, 200);
    return () => clearTimeout(t);
  }, [f, degree]);

  const todayStr = ymd(new Date());
  const go = (cat: string) => {
    up({ cat });
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <div className="top-bar">
        <div className="wrap">
          Made by <b>Olivia</b> · 7+ years in college essay guidance | GCC Certified Career Counselor | Content Specialist @The Red Pen
        </div>
      </div>
      <header className="nav">
        <div className="wrap nav-in">
          <div className="logo"><span className="mark">C</span>College<b>Connect</b></div>
          <nav>
            <a href="#results">Find counsellors</a>
            <a href="#results" className="pill">Book appointment</a>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="wrap">
          <h1>India's first instant-booking directory for global admission counsellors</h1>
          <p>Book 1-on-1 sessions for the US, UK, Europe, Singapore, and Indian liberal arts colleges.</p>
          <div className="search">
            <select value={f.city} onChange={(e) => up({ city: e.target.value })} aria-label="Destination">
              <option value="">All destinations</option>
              {DESTINATIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input
              value={f.q}
              onChange={(e) => up({ q: e.target.value })}
              placeholder="Search essays, portfolios, universities (e.g. Ashoka, UCL, CMU)"
              aria-label="Search"
            />
            <button onClick={() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" })}>
              Search
            </button>
          </div>
        </div>
      </section>

      <section className="wrap tiles">
        {TILES.map((t) => (
          <button
            key={t.cat}
            className={"tile" + (f.cat === t.cat ? " on" : "")}
            onClick={() => go(f.cat === t.cat ? "" : t.cat)}
          >
            <span className="ico">{t.icon}</span>
            <b>{t.cat}</b>
            <small>{t.sub}</small>
          </button>
        ))}
      </section>

      <main className="wrap results" id="results">
        <aside className="filters">
          <div className="fh">
            <b>Filters</b>
            <button onClick={() => { setF(init); setDegree(""); }}>Clear all</button>
          </div>
          <fieldset>
            <legend>Degree level</legend>
            <Radio
              name="deg"
              value={degree}
              set={setDegree}
              opts={[["", "Any"], ["Bachelors", "Bachelors (UG)"], ["Masters", "Masters (PG)"]]}
            />
          </fieldset>
          <fieldset>
            <legend>Sort by</legend>
            <Radio
              name="s"
              value={f.sort}
              set={(v) => up({ sort: v })}
              opts={[["rating", "Highest rated"], ["fee", "Lowest fee"], ["experience", "Most experienced"]]}
            />
          </fieldset>
          <fieldset>
            <legend>Consultation fee</legend>
            <Radio
              name="fee"
              value={f.maxFee}
              set={(v) => up({ maxFee: v })}
              opts={[["", "Any"], ["1500", "Up to ₹1,500"], ["2500", "Up to ₹2,500"], ["4000", "Up to ₹4,000"]]}
            />
          </fieldset>
          <fieldset>
            <legend>Experience</legend>
            <Radio
              name="exp"
              value={f.minExp}
              set={(v) => up({ minExp: v })}
              opts={[["", "Any"], ["3", "3+ years"], ["7", "7+ years"]]}
            />
          </fieldset>
          <fieldset>
            <legend>Availability</legend>
            <label className="opt">
              <input type="checkbox" checked={f.today} onChange={(e) => up({ today: e.target.checked })} />
              <span>Available today</span>
            </label>
          </fieldset>
        </aside>

        <section>
          <h2 className="rh">
            {state === "ready" ? `${list.length} counsellor${list.length === 1 ? "" : "s"}` : "Counsellors"}
            {f.cat ? ` in ${f.cat}` : ""}
            {f.city ? ` · ${f.city}` : ""}
          </h2>
          <p className="muted trust">✔ Verified profiles · Real student stories · Instant confirmation</p>

          {state === "error" && (
            <p className="note">Can’t reach the server. Run <code>npm run dev</code> in the server folder.</p>
          )}
          {state === "ready" && list.length === 0 && (
            <p className="note">No counsellors match these filters. Clear a filter or try another destination.</p>
          )}

          {list.map((c) => (
            <article className="card" key={c.id}>
              <div className="info">
                <div className="avatar" style={{ background: c.color }}>{initials(c.name)}</div>
                <div className="body">
                  <h3>{c.name}</h3>
                  <p className="role">{c.title}</p>
                  <p className="meta">{c.category} · {c.experience} years experience</p>
                  <p className="meta"><b>{c.city}</b> · {c.office}</p>
                  <p className="fee">₹{(c.fee ?? 0).toLocaleString("en-IN")} <span>Consultation fee</span></p>
                  <p className="stories">
                    <span className="thumb">👍 {c.rating}%</span>
                    <span className="muted"> {c.stories} student stories</span>
                  </p>
                  <div className="tags">{(Array.isArray(c.exams) ? c.exams : []).map((e) => <span key={e}>{e}</span>)}</div>
                </div>
              </div>
              <div className="cta">
                {c.next ? (
                  <p className={"avail " + (c.next.date === todayStr ? "now" : "later")}>
                    {c.next.date === todayStr ? "● Available today" : `● Next: ${fmtDay(c.next.date)}`}
                    <small>{fmtTime(c.next.time)}</small>
                  </p>
                ) : (
                  <p className="avail none">No slots in 2 weeks</p>
                )}
                <button className="book" disabled={!c.next} onClick={() => setSel(c)}>
                  Book appointment
                  <small>Pay ₹{(c.fee ?? 0).toLocaleString("en-IN")}</small>
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      <footer className="foot">
        © CollegeConnect · Guidance only; admission decisions rest with universities and exam authorities.
      </footer>
      {sel && <BookingModal c={sel} onClose={() => { setSel(null); setF((x) => ({ ...x })); }} />}
    </>
  );
}
