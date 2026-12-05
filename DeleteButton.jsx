import { useState } from "react";

export default function DeleteButton({ onConfirm }) {
  const [asking, setAsking] = useState(false);
  return (
    <button
      type="button"
      className={asking ? "out" : ""}
      onClick={() => (asking ? onConfirm() : setAsking(true))}
      onBlur={() => setAsking(false)}
    >
      {asking ? "กดอีกครั้งเพื่อลบ" : "ลบ"}
    </button>
  );
}
