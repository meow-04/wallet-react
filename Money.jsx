import { useState } from "react";
import DeleteButton from "./DeleteButton.jsx";
import { baht, defaultDate, shortDay } from "./utils.js";

const CATS = {
  out: ["อาหาร", "เดินทาง", "ที่พัก", "ค่าน้ำค่าไฟ/เน็ต", "ช้อปปิ้ง", "สุขภาพ", "บันเทิง", "ผ่อน/หนี้", "เงินออม", "อื่นๆ"],
  in: ["เงินเดือน", "งานเสริม", "โบนัส", "ของขวัญ", "อื่นๆ"],
};

export default function Money({ month, records, put, remove, goToDay }) {
  const blank = { id: null, t: "out", a: "", c: CATS.out[0], d: defaultDate(month), n: "" };
  const [form, setForm] = useState(blank);
  const [budgetInput, setBudgetInput] = useState("");
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const items = records
    .filter((r) => r.t === "in" || r.t === "out")
    .sort((a, b) => b.d.localeCompare(a.d) || b.at - a.at);
  const budget = records.find((r) => r.t === "budget");

  const byCat = {};
  let spent = 0;
  for (const r of items) {
    if (r.t !== "out") continue;
    spent += r.a;
    byCat[r.c] = (byCat[r.c] || 0) + r.a;
  }
  const left = budget ? budget.a - spent : 0;

  function submit(e) {
    e.preventDefault();
    const a = Math.round(Number(form.a) * 100);
    if (!(a > 0)) return;
    put({
      ...form,
      id: form.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      a,
      m: form.d.slice(0, 7),
      n: form.n.trim(),
      at: form.at || Date.now(),
    });
    setForm(blank);
    if (form.d.slice(0, 7) !== month) goToDay(form.d);
  }

  function submitBudget(e) {
    e.preventDefault();
    put({ id: "budget-" + month, t: "budget", m: month, a: Math.round(Number(budgetInput) * 100) });
    setBudgetInput("");
  }

  return (
    <div className="cols">
      <section>
        <h2>{form.id ? "แก้ไขรายการ" : "เพิ่มรายการ"}</h2>
        <form onSubmit={submit}>
          <div className="seg">
            {[["out", "รายจ่าย"], ["in", "รายรับ"]].map(([t, label]) => (
              <button type="button" key={t} aria-pressed={form.t === t} onClick={() => set({ t, c: CATS[t][0] })}>
                {label}
              </button>
            ))}
          </div>
          <label>จำนวนเงิน (บาท)
            <input type="number" inputMode="decimal" step="0.01" min="0.01" required value={form.a} onChange={(e) => set({ a: e.target.value })} />
          </label>
          <label>หมวด
            <select value={form.c} onChange={(e) => set({ c: e.target.value })}>
              {CATS[form.t].map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>วันที่
            <input type="date" required value={form.d} onChange={(e) => set({ d: e.target.value })} />
          </label>
          <label>บันทึกช่วยจำ
            <input maxLength={120} placeholder="เช่น ข้าวเที่ยง" value={form.n} onChange={(e) => set({ n: e.target.value })} />
          </label>
          <button className="primary">{form.id ? "บันทึกการแก้ไข" : "บันทึก"}</button>
          {form.id && <button type="button" onClick={() => setForm(blank)}>ยกเลิกการแก้ไข</button>}
        </form>
      </section>

      <div className="stack">
        <section>
          <h2>งบรายจ่ายเดือนนี้</h2>
          {budget ? (
            <>
              <p className={left < 0 ? "out" : ""}>
                {left < 0 ? `เกินงบ ${baht(-left)}` : `เหลือใช้ได้ ${baht(left)} จากงบ ${baht(budget.a)}`}
              </p>
              <div className="bar">
                <i style={{ width: Math.min(100, budget.a ? (spent / budget.a) * 100 : 100) + "%", background: left < 0 ? "var(--out)" : undefined }} />
              </div>
            </>
          ) : <div className="mute">ยังไม่ได้ตั้งงบ</div>}
          <form className="budget" onSubmit={submitBudget}>
            <input type="number" inputMode="decimal" min="0" step="0.01" required placeholder="ตั้งงบ (บาท)" aria-label="งบรายจ่าย (บาท)" value={budgetInput} onChange={(e) => setBudgetInput(e.target.value)} />
            <button>ตั้งงบ</button>
          </form>
        </section>

        <section>
          <h2>รายจ่ายตามหมวด</h2>
          {spent === 0 && <div className="mute">ยังไม่มีรายจ่ายในเดือนนี้</div>}
          {Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => (
            <div className="cat" key={c}>
              <p><span>{c}</span><span>{baht(v)} · {Math.round((v / spent) * 100)}%</span></p>
              <div className="bar"><i style={{ width: (v / spent) * 100 + "%" }} /></div>
            </div>
          ))}
        </section>

        <section>
          <h2>รายการ</h2>
          <ul>
            {items.length === 0 && <li className="mute">ยังไม่มีรายการ กรอกจำนวนเงินแล้วกดบันทึกได้เลย</li>}
            {items.map((r) => (
              <li key={r.id}>
                <div className="what">
                  <span>{r.n || r.c}</span>
                  <span className="mute">{shortDay(r.d)} · {r.c}</span>
                </div>
                <b className={r.t}>{r.t === "in" ? "+" : "−"}{baht(r.a)}</b>
                <button type="button" onClick={() => setForm({ ...r, a: String(r.a / 100) })}>แก้ไข</button>
                <DeleteButton onConfirm={() => { remove(r.id); if (form.id === r.id) setForm(blank); }} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
