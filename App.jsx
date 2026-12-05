import { useState } from "react";
import Money from "./Money.jsx";
import Clips from "./Clips.jsx";
import { useRecords } from "./useRecords.js";
import { baht, today, ymd } from "./utils.js";

export default function App() {
  const { records, put, remove, error } = useRecords();
  const [month, setMonth] = useState(today().slice(0, 7));
  const [tab, setTab] = useState("money");
  const [pickedDay, setPickedDay] = useState(null);

  const inMonth = records.filter((r) => r.m === month);
  let income = 0;
  let expense = 0;
  for (const r of inMonth) {
    if (r.t === "in" || r.t === "clip") income += r.a;
    if (r.t === "out") expense += r.a;
  }
  const balance = income - expense;

  const [y, m] = month.split("-").map(Number);
  const shift = (n) => {
    setPickedDay(null);
    setMonth(ymd(new Date(y, m - 1 + n, 1)).slice(0, 7));
  };
  const goToDay = (d) => {
    setPickedDay(d);
    setMonth(d.slice(0, 7));
  };
  const props = { month, records: inMonth, put, remove };

  return (
    <main>
      <header>
        <h1>
          <svg viewBox="0 0 38 28" aria-hidden="true">
            <path d="M17 12C11 3 2 0 2 7s3 13 15 6zM21 12c6-9 15-12 15-5s-3 13-15 6zM16 16l-7 10 7-2 3-7zM22 16l7 10-7-2-3-7z" />
            <circle cx="19" cy="13" r="4" />
          </svg>
          กระเป๋าตังค์
        </h1>
        <div className="month">
          <button onClick={() => shift(-1)} aria-label="เดือนก่อน">‹</button>
          <b>{new Date(y, m - 1, 1).toLocaleDateString("th-TH", { month: "long", year: "numeric" })}</b>
          <button onClick={() => shift(1)} aria-label="เดือนถัดไป">›</button>
        </div>
      </header>

      {error && <p id="note" role="status">{error}</p>}

      <section className="sum">
        <div><span>คงเหลือเดือนนี้</span><strong className={balance < 0 ? "out" : ""}>{baht(balance)}</strong></div>
        <div><span>รายรับ</span><strong className="in">{baht(income)}</strong></div>
        <div><span>รายจ่าย</span><strong className="out">{baht(expense)}</strong></div>
      </section>

      <nav className="tabs">
        <button aria-pressed={tab === "money"} onClick={() => setTab("money")}>รายรับรายจ่าย</button>
        <button aria-pressed={tab === "clip"} onClick={() => setTab("clip")}>คลิปของฉัน</button>
      </nav>

      {/* key={month} ล้างฟอร์มเมื่อเปลี่ยนเดือน */}
      {tab === "money" ? <Money key={month} {...props} goToDay={goToDay} /> : <Clips key={month} {...props} initialDay={pickedDay} goToDay={goToDay} />}
    </main>
  );
}
