import { useState } from "react";

const KEY = "money-v1";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

// ข้อมูลเก็บใน localStorage ของเบราว์เซอร์ ถ้าจะใช้ฐานข้อมูลจริงให้แก้ไฟล์นี้
export function useRecords() {
  const [records, setRecords] = useState(load);
  const [error, setError] = useState("");

  function save(next) {
    setRecords(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setError("");
    } catch {
      setError("เบราว์เซอร์นี้เก็บข้อมูลไม่ได้ ปิดหน้าแล้วรายการจะหาย");
    }
  }

  const put = (record) => save([...records.filter((r) => r.id !== record.id), record]);
  const remove = (id) => save(records.filter((r) => r.id !== id));

  return { records, put, remove, error };
}
