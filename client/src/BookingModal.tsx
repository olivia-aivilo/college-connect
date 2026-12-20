import { FormEvent, useEffect, useMemo, useState } from "react";
import { createBooking, fmtDay, fmtTime, getSlots, ymd } from "./api";
import { Booking, Counsellor, Slot } from "./types";

const GROUPS: [string, (h: number) => boolean][] = [["Morning", (h) => h < 12], ["Afternoon", (h) => h >= 12 && h < 17], ["Evening", (h) => h >= 17]];

export default function BookingModal({ c, onClose }: { c: Counsellor; onClose: () => void }) {
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return ymd(d); }), []);
  const [date, setDate] = useState(c.next?.date ?? days[0]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Booking | null>(null);

  useEffect(() => { setTime(""); getSlots(c.id, date).then(setSlots).catch(() => setErr("Could not load time slots")); }, [c.id, date]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!time) return setErr("Choose a time slot.");
    setErr(""); setBusy(true);
    try { setDone(await createBooking({ counsellorId: c.id, date, time, name, phone, goal })); }
    catch (x) { setErr((x as Error).message); getSlots(c.id, date).then(setSlots); setTime(""); }
    finally { setBusy(false); }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Close">×</button>
        {done ? (
          <div className="done">
            <div className="big">✔</div>
            <h2>Appointment confirmed</h2>
            <p><b>{done.counsellorName}</b></p>
            <p>{fmtDay(done.date)} at {fmtTime(done.time)}</p>
            <p className="muted">{c.office}, {c.city}<br />Pay ₹{c.fee.toLocaleString("en-IN")} at the visit. Bring your marksheets and rank card.</p>
            <button className="book" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <h2>Book appointment</h2>
            <p className="muted">{c.name} · {c.office}, {c.city}</p>
            <div className="days">
              {days.map((d) => <button type="button" key={d} className={d === date ? "on" : ""} onClick={() => setDate(d)}>{fmtDay(d)}</button>)}
            </div>
            {GROUPS.map(([label, test]) => {
              const g = slots.filter((s) => test(Number(s.time.split(":")[0])));
              return g.length ? (
                <div key={label}><p className="gl">{label}</p>
                  <div className="slots">{g.map((s) => <button type="button" key={s.time} disabled={!s.free} className={s.time === time ? "on" : ""} onClick={() => setTime(s.time)}>{fmtTime(s.time)}</button>)}</div>
                </div>
              ) : null;
            })}
            <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
            <label>Phone number<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" maxLength={10} required /></label>
            <label>Exam, rank or course you’re considering (optional)<textarea value={goal} onChange={(e) => setGoal(e.target.value)} rows={2} /></label>
            {err && <p className="err">{err}</p>}
            <button className="book full" disabled={busy}>{busy ? "Confirming…" : "Confirm appointment"}</button>
          </form>
        )}
      </div>
    </div>
  );
}
