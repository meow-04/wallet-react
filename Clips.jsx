import { useState } from "react";
import DeleteButton from "./DeleteButton.jsx";
import { baht, defaultDate, shortDay, today } from "./utils.js";

const WEEKDAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

const toForm = (r) => ({
  clips: String(r?.clips ?? 0),
  orders: String(r?.orders ?? 0),
  baht: String((r?.a ?? 0) / 100),
});

export default function Clips({ month, records, put, remove, initialDay, goToDay }) {
  const clips = records.filter((r) => r.t === "clip").sort((a, b) => b.d.localeCompare(a.d));
  const find = (d) => clips.find((r) => r.d === d);

  const start = initialDay?.startsWith(month) ? initialDay : defaultDate(month);
  const [day, setDay] = useState(start);
  const [form, setForm] = useState(() => toForm(find(start)));
  const record = find(day);
  const label = day === today() ? "วันนี้" : shortDay(day);
  const sum = (key) => clips.reduce((n, r) => n + r[key], 0);

  const [y, m] = month.split("-").map(Number);
  const blanks = new Date(y, m - 1, 1).getDay();
  const days = Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);

  function pick(d) {
    if (!d) return;
    if (d.slice(0, 7) !== month) return goToDay(d);
    setDay(d);
    setForm(toForm(find(d)));
  }

  function saveDay(values) {
    const next = { id: "clip-" + day, t: "clip", m: month, d: day, ...values };
    put(next);
    setForm(toForm(next));
  }

  function submit(e) {
    e.preventDefault();
    saveDay({ clips: Number(form.clips), orders: Number(form.orders), a: Math.round(Number(form.baht) * 100) });
  }

  const field = (key) => ({
    type: "number",
    min: "0",
    required: true,
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <div className="cols">
      <section>
        <h2>
          {label}
          {record?.clips > 0 ? ` โพสแล้ว ${record.clips} คลิป` : " ยังไม่ได้โพส"}
          {record?.orders > 0 ? ` · ขายได้ ${record.orders}` : ""}
        </h2>
        <button className="quick" onClick={() => saveDay({ clips: (record?.clips ?? 0) + 1, orders: record?.orders ?? 0, a: record?.a ?? 0 })}>
          +1 โพสไปอีกคลิป
        </button>
        <form onSubmit={submit}>
          <label>วันที่<input type="date" required value={day} onChange={(e) => pick(e.target.value)} /></label>
          <label>โพสกี่คลิป<input {...field("clips")} step="1" /></label>
          <label>มีคนกดซื้อกี่ออเดอร์ (ไม่มีใส่ 0)<input {...field("orders")} step="1" /></label>
          <label>รายได้ของวันนั้น (บาท)<input {...field("baht")} step="0.01" /></label>
          <button className="primary">บันทึก{label}</button>
        </form>
      </section>

      <div className="stack">
        <section>
          <h2>สรุปคลิปเดือนนี้</h2>
          <div className="stats">
            <div><span className="mute">คลิปที่โพส</span><strong>{sum("clips")} คลิป</strong></div>
            <div><span className="mute">วันที่ได้โพส</span><strong>{clips.filter((r) => r.clips > 0).length} วัน</strong></div>
            <div><span className="mute">ออเดอร์</span><strong>{sum("orders")} ออเดอร์</strong></div>
            <div><span className="mute">รายได้จากคลิป</span><strong>{baht(sum("a"))}</strong></div>
          </div>
        </section>

        <section>
          <h2>บันทึกคลิปเดือนนี้</h2>
          <ul>
            {clips.length === 0 && <li className="mute">ยังไม่มีบันทึกคลิปในเดือนนี้</li>}
            {clips.map((r) => (
              <li key={r.id}>
                <div className="what">
                  <span>{shortDay(r.d)} · {r.clips} คลิป</span>
                  <span className="mute">{r.orders} ออเดอร์ · {baht(r.a)}</span>
                </div>
                <button type="button" onClick={() => pick(r.d)}>แก้ไข</button>
                <DeleteButton onConfirm={() => { remove(r.id); if (r.d === day) setForm(toForm()); }} />
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>ปฏิทินการโพส</h2>
          <div className="cal">
            {WEEKDAYS.map((w) => <span key={w}>{w}</span>)}
            {Array.from({ length: blanks }, (_, i) => <span key={"blank" + i} />)}
            {days.map((d, i) => {
              const r = find(d);
              return (
                <button
                  key={d}
                  className={`${r?.clips > 0 ? "posted" : ""} ${d === day ? "sel" : ""}`}
                  aria-label={`วันที่ ${i + 1} โพส ${r?.clips ?? 0} คลิป ${r?.orders ?? 0} ออเดอร์`}
                  onClick={() => pick(d)}
                >
                  {i + 1}
                  <small>{r ? `${r.clips}${r.orders > 0 ? " ♥" : ""}` : ""}</small>
                </button>
              );
            })}
          </div>
          <p className="mute">ตัวเลขใต้วันที่คือจำนวนคลิป ♥ คือวันที่มีคนซื้อ แตะวันเพื่อดูหรือแก้</p>
        </section>
      </div>
    </div>
  );
}
