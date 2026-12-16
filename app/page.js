"use client";
import React, { useEffect, useState } from "react";

const KEY = "mia-wonderland-v1";
const REWARD = 10;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const DAYS = Array.from({ length: 17 }, (_, i) => {
  const d = new Date(2026, 11, 18 + i);
  return { key: iso(d), num: d.getDate(), month: d.getMonth() === 11 ? "Dec" : "Jan" };
});
const clamp = (n) => Math.min(100, Math.max(1, Math.round(Number(n)) || REWARD));
const label = (key) => {
  const d = DAYS.find((x) => x.key === key);
  return d ? `${d.month} ${d.num}` : key;
};

const task = (id, title, date, done = false) => ({ id, title, date, done, paid: done });
const SEED = {
  crystals: 20,
  owned: [],
  tasks: [
    task("s1", "Make hot cocoa", "2026-12-18", true),
    task("s2", "Wrap presents", "2026-12-20"),
    task("s3", "Read one cozy book", "2026-12-27"),
    task("s4", "Write New Year goals", "2026-12-31"),
  ],
};

// Listed in shop order. `needs` is the part that must be built first.
const PARTS = {
  base: { name: "Snow base", cost: 10 },
  body: { name: "Tummy", cost: 10, needs: "base" },
  head: { name: "Head", cost: 15, needs: "body" },
  ears: { name: "Bunny ears", cost: 15, needs: "head" },
  eyes: { name: "Eyes", cost: 5, needs: "head" },
  nose: { name: "Nose and cheeks", cost: 5, needs: "head" },
  arms: { name: "Twig arms", cost: 10, needs: "body" },
  scarf: { name: "Scarf", cost: 20, needs: "head" },
  buttons: { name: "Buttons", cost: 10, needs: "body" },
  tail: { name: "Puff tail", cost: 10, needs: "base" },
};
const DRAW_ORDER = ["tail", "arms", "base", "body", "ears", "head", "eyes", "nose", "buttons", "scarf"];

const R = ([x, y, w, h], fill, i) => <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />;
const rects = (list, fill) => list.map((r, i) => R(r, fill, `${fill}${i}`));

function oval(cx, cy, rx, ry, fill) {
  return Array.from({ length: ry * 2 }, (_, i) => {
    const y = i - ry;
    const w = Math.round(rx * Math.sqrt(1 - ((y + 0.5) / ry) ** 2));
    return R([cx - w, cy + y, w * 2, 1], fill, `${cx}-${fill}-${i}`);
  });
}
const ball = (cx, cy, rx, ry = rx) => [oval(cx, cy, rx + 1, ry + 1, "#8b86c9"), oval(cx, cy, rx, ry, "#fff")];

const ART = {
  tail: ball(37, 52, 3),
  base: ball(24, 49, 11),
  body: ball(24, 35, 8),
  head: ball(24, 22, 8),
  ears: [ball(19, 9, 3, 8), ball(29, 9, 3, 8), oval(19, 9, 1, 6, "#ffb3d1"), oval(29, 9, 1, 6, "#ffb3d1")],
  eyes: [rects([[20, 19, 2, 3], [26, 19, 2, 3]], "#3d3466"), rects([[20, 19, 1, 1], [26, 19, 1, 1]], "#fff")],
  nose: [rects([[23, 23, 2, 2], [17, 23, 2, 1], [29, 23, 2, 1]], "#ff7fb0"), rects([[22, 25, 1, 1], [25, 25, 1, 1]], "#3d3466")],
  arms: rects([[11, 34, 6, 1], [9, 32, 3, 2], [8, 30, 1, 2], [31, 34, 6, 1], [36, 32, 3, 2], [39, 30, 1, 2]], "#9a6b58"),
  buttons: rects([[23, 34, 2, 2], [23, 38, 2, 2], [23, 45, 2, 2]], "#7c6fd0"),
  scarf: [rects([[17, 28, 14, 3], [27, 31, 4, 7]], "#ff7fb0"), rects([[20, 28, 2, 3], [26, 28, 2, 3], [27, 34, 4, 1], [27, 38, 1, 2], [30, 38, 1, 2]], "#ffd1e3")],
};

const inkOn = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 140 ? "#2d2357" : "#fff";
};
const tint = (e) => ({ background: e.color, color: inkOn(e.color) });
const range = (e) => (e.start === e.end ? label(e.start) : `${label(e.start)} to ${label(e.end)}`);

function Events({ events, onAdd, onDelete }) {
  const blank = { name: "", start: DAYS[0].key, end: DAYS[0].key, color: "#ffb3d1" };
  const [f, setF] = useState(blank);
  const set = (k) => (e) => {
    const next = { ...f, [k]: e.target.value };
    if (k === "start" && next.end < next.start) next.end = next.start;
    setF(next);
  };
  const ok = f.name.trim() && DAYS.some((d) => d.key === f.start) && DAYS.some((d) => d.key === f.end) && f.end >= f.start;
  const add = () => {
    if (!ok) return;
    onAdd({ ...f, name: f.name.trim(), id: String(Date.now()) });
    setF(blank);
  };
  const dates = { type: "date", min: DAYS[0].key, max: DAYS[16].key };
  return (
    <aside className="events">
      <h3>Events</h3>
      {!events.length && <p>No events yet. Add one below.</p>}
      <ul>
        {events.map((e) => (
          <li key={e.id}>
            <span className="swatch" style={{ background: e.color }} />
            <span>{e.name}<small>{range(e)}</small></span>
            <button aria-label={`Delete event ${e.name}`} onClick={() => onDelete(e.id)}>×</button>
          </li>
        ))}
      </ul>
      <div className="form" onKeyDown={(e) => e.key === "Enter" && e.target.tagName === "INPUT" && add()}>
        <input aria-label="Event name" placeholder="Vacation" value={f.name} onChange={set("name")} />
        <label>From <input {...dates} value={f.start} onChange={set("start")} /></label>
        <label>To <input {...dates} min={f.start} value={f.end} onChange={set("end")} /></label>
        <label>Color <input type="color" value={f.color} onChange={set("color")} /></label>
        <button type="button" disabled={!ok} onClick={add}>Add event</button>
      </div>
    </aside>
  );
}

function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2, animationDuration: `${7 + (i % 7)}s`, animationDelay: `-${(i * 13) % 17}s` }} />
      ))}
    </div>
  );
}

function Tree({ h }) {
  return (
    <svg viewBox="0 0 16 19" height={h} shapeRendering="crispEdges">
      {Array.from({ length: 15 }, (_, r) => {
        const w = 1 + (r % 5) + Math.floor(r / 5) * 2;
        return R([8 - w, r, w * 2, 1], r % 5 < 2 ? "#fff" : "#8fc9c0", r);
      })}
      <rect x="7" y="15" width="2" height="4" fill="#9a7a8c" />
    </svg>
  );
}

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [day, setDay] = useState(null);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(DAYS[0].key);
  const [reward, setReward] = useState(REWARD);
  const [edit, setEdit] = useState(null);

  useEffect(() => {
    let saved = SEED;
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(s?.tasks) && Array.isArray(s?.owned)) saved = s;
    } catch {}
    setData(saved);
    const t = setTimeout(() => setLoading(false), 2200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!data) return;
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
  }, [data]);

  if (loading || !data) {
    return (
      <main className="splash">
        <Snow />
        <h1>mia's winter wonderland</h1>
        <div className="bar"><span /></div>
        <p>Packing snow…</p>
      </main>
    );
  }

  const { tasks, crystals, owned } = data;
  const setTasks = (fn) => setData((d) => ({ ...d, tasks: fn(d.tasks) }));

  const add = (e) => {
    e.preventDefault();
    if (!title.trim() || !DAYS.some((d) => d.key === date)) return;
    setTasks((ts) => [...ts, { ...task(crypto.randomUUID?.() ?? String(Date.now()), title.trim(), date), reward: clamp(reward) }]);
    setTitle("");
    if (day) setDay(date);
  };

  // `paid` stops a task from earning twice if it is unchecked and checked again.
  const toggle = (id) =>
    setData((d) => {
      const t = d.tasks.find((x) => x.id === id);
      return {
        ...d,
        crystals: d.crystals + (!t.done && !t.paid ? t.reward ?? REWARD : 0),
        tasks: d.tasks.map((x) => (x.id === id ? { ...x, done: !x.done, paid: true } : x)),
      };
    });

  const buy = (id) =>
    setData((d) => {
      const p = PARTS[id];
      if (d.owned.includes(id) || d.crystals < p.cost || (p.needs && !d.owned.includes(p.needs))) return d;
      return { ...d, crystals: d.crystals - p.cost, owned: [...d.owned, id] };
    });

  const saveEdit = () => {
    if (!edit.title.trim() || !DAYS.some((d) => d.key === edit.date)) return;
    setTasks((ts) => ts.map((t) => (t.id === edit.id ? { ...t, title: edit.title.trim(), date: edit.date, reward: clamp(edit.reward) } : t)));
    setEdit(null);
  };
  const field = (k) => ({ value: edit[k], onChange: (e) => setEdit({ ...edit, [k]: e.target.value }) });

  const events = [...(data.events ?? [])].sort((a, b) => a.start.localeCompare(b.start));
  const on = (key) => events.filter((e) => e.start <= key && key <= e.end);
  const selected = DAYS.findIndex((d) => d.key === day);
  const week = (i) => Math.floor((i + 5) / 7);

  const shown = tasks.filter((t) => !day || t.date === day).sort((a, b) => a.done - b.done || a.date.localeCompare(b.date));
  const complete = owned.length === DRAW_ORDER.length;

  return (
    <main className={data.frozen ? "frozen" : ""}>
      <Snow />
      <div className="top">
      <div className="sky" aria-hidden="true">
        <b className="stars" />
        <svg className="orb" viewBox="-9 -9 18 18" shapeRendering="crispEdges">{oval(0, 0, 8, 8, "#fff1b8")}</svg>
        {[0, 1, 2, 3].map((i) => <b key={i} className="cloud" style={{ top: 110 + i * 130, animationDelay: `-${i * 23}s` }} />)}
      </div>
      <div className="lights" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ marginTop: [0, 7, 10, 7][i % 4] }} />)}</div>
      <header>
        <h1>mia's winter wonderland</h1>
        <div className="tools">
          <button aria-pressed={!!data.frozen} onClick={() => setData((d) => ({ ...d, frozen: !d.frozen }))}>{data.frozen ? "Let it snow" : "Freeze snow"}</button>
          <div className="wallet" aria-live="polite">❄ {crystals} crystals</div>
        </div>
      </header>

      <section className="panel calendar">
        <h2>Winter break, Dec 18 to Jan 3</h2>
        <div className="cal-body">
        <div className="grid">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <b key={d}>{d}</b>)}
          {Array.from({ length: 5 }, (_, i) => <span key={i} />)}
          {DAYS.map((d, i) => {
            const list = tasks.filter((t) => t.date === d.key);
            const long = on(d.key).filter((e) => e.start !== e.end);
            const single = on(d.key).filter((e) => e.start === e.end);
            const items = [
              ...single.map((e) => <small key={e.id} style={tint(e)}>{e.name}</small>),
              ...list.map((t) => <small key={t.id} className={t.done ? "done" : ""}>{t.title}</small>),
            ];
            const fill = long.length > 1
              ? { background: `linear-gradient(135deg, ${long.map((e, n) => `${e.color} ${(n * 100) / long.length}% ${((n + 1) * 100) / long.length}%`).join(", ")})`, color: inkOn(long[0].color) }
              : long[0] && tint(long[0]);
            return (
              <React.Fragment key={d.key}>
                <button className={day === d.key ? "cell on" : "cell"} style={fill} aria-expanded={day === d.key}
                  aria-label={`${d.month} ${d.num}, ${on(d.key).map((e) => e.name).join(", ")} ${list.length} tasks`}
                  onClick={() => { setDay(day === d.key ? null : d.key); setDate(d.key); }}>
                  <span>{d.num === 18 || d.num === 1 ? `${d.month} ` : ""}{d.num}</span>
                  {items.slice(0, 3)}
                  {items.length > 3 && <em>+{items.length - 3}</em>}
                </button>
                {selected >= 0 && week(selected) === week(i) && ((i + 5) % 7 === 6 || i === 16) && (
                  <div className="detail">
                    <ul>
                      <li><b>{label(day)}</b></li>
                      {on(day).map((e) => <li key={e.id}><span className="swatch" style={{ background: e.color }} />{e.name} ({range(e)})</li>)}
                      {tasks.filter((t) => t.date === day).map((t) => (
                        <li key={t.id}><label className={t.done ? "done" : ""}><input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /><span>{t.title}, ❄ {t.reward ?? REWARD}</span></label></li>
                      ))}
                      {!on(day).length && !tasks.some((t) => t.date === day) && <li>Nothing planned for this day.</li>}
                    </ul>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
        <Events events={events}
          onAdd={(e) => setData((d) => ({ ...d, events: [...(d.events ?? []), e] }))}
          onDelete={(id) => setData((d) => ({ ...d, events: (d.events ?? []).filter((e) => e.id !== id) }))} />
        </div>
      </section>

      <div className="woods" aria-hidden="true">
        {["back", "front"].map((n, k) => (
          <svg key={n} className={`hill ${n}`} viewBox="0 0 100 24" preserveAspectRatio="none" shapeRendering="crispEdges">
            {Array.from({ length: 100 }, (_, x) => { const h = Math.round(14 - k * 6 + 5 * Math.sin(x / 9 + k * 3) + 2 * Math.sin(x / 4)); return <rect key={x} x={x} y={24 - h} width="1.1" height={h} />; })}
          </svg>
        ))}
        <div className="trees far">{Array.from({ length: 36 }, (_, i) => <Tree key={i} h={48 + ((i * 29) % 34)} />)}</div>
        <div className="trees">{Array.from({ length: 24 }, (_, i) => <Tree key={i} h={i > 8 && i < 15 ? 55 : 95 + ((i * 41) % 70)} />)}</div>
      </div>
      </div>

      <div className="clearing">
        <section className="panel">
          <h2>{day ? `To do on ${label(day)}` : "To-do list"}</h2>
          {day && <button onClick={() => setDay(null)}>Show all days</button>}
          <form onSubmit={add}>
            <input aria-label="New task" placeholder="What do you want to do?" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input aria-label="Day to work on it" type="date" min={DAYS[0].key} max={DAYS[16].key} value={date} onChange={(e) => setDate(e.target.value)} />
            <label className="earn">Crystals you earn <input type="number" min="1" max="100" value={reward} onChange={(e) => setReward(e.target.value)} /></label>
            <button>Add task</button>
          </form>
          {!shown.length && <p>Nothing here yet. Add a task above.</p>}
          <ul>
            {shown.map((t) => edit?.id === t.id ? (
              <li key={t.id} className="editing" onKeyDown={(e) => { if (e.key === "Escape") setEdit(null); if (e.key === "Enter" && e.target.tagName === "INPUT") saveEdit(); }}>
                <input aria-label="Task name" autoFocus {...field("title")} />
                <input aria-label="Day" type="date" min={DAYS[0].key} max={DAYS[16].key} {...field("date")} />
                <label className="earn">{t.paid ? "Crystals already earned" : "Crystals you earn"} <input type="number" min="1" max="100" disabled={t.paid} {...field("reward")} /></label>
                <span><button type="button" onClick={saveEdit}>Save task</button> <button type="button" onClick={() => setEdit(null)}>Cancel</button></span>
              </li>
            ) : (
              <li key={t.id}>
                <label className={t.done ? "done" : ""}>
                  <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
                  <span>{t.title}<small>{label(t.date)}, ❄ {t.reward ?? REWARD}</small></span>
                </label>
                <span className="actions">
                  <button onClick={() => setEdit({ reward: REWARD, ...t })}>Edit</button>
                  <button aria-label={`Delete ${t.title}`} onClick={() => setTasks((ts) => ts.filter((x) => x.id !== t.id))}>×</button>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="stage">
          <svg viewBox="0 0 48 62" shapeRendering="crispEdges" role="img" aria-label={`Snowbunny with ${owned.length} of ${DRAW_ORDER.length} parts built`}>
            {DRAW_ORDER.map((id) => <g key={id} className={owned.includes(id) ? "built" : "ghost"}>{ART[id]}</g>)}
          </svg>
          <div className="mound"><i /><i /></div>
          <div className="meter"><span style={{ width: `${owned.length * 10}%` }} /></div>
          <p>{complete ? "Your snowbunny is complete! ♡" : `${owned.length} of ${DRAW_ORDER.length} parts built`}</p>
        </div>

        <section className="panel shop">
          <h2>Bunny shop</h2>
          <ul>
            {Object.entries(PARTS).map(([id, p]) => {
              const has = owned.includes(id);
              const locked = p.needs && !owned.includes(p.needs);
              return (
                <li key={id}>
                  <span>{p.name}{locked && <small>Build the {PARTS[p.needs].name.toLowerCase()} first</small>}</span>
                  <button disabled={has || locked || crystals < p.cost} onClick={() => buy(id)}>{has ? "Built" : `❄ ${p.cost}`}</button>
                </li>
              );
            })}
          </ul>
          <button onClick={() => window.confirm("Erase your tasks and bunny and start over?") && setData(SEED)}>Start over</button>
        </section>
      </div>
    </main>
  );
}
