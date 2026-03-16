export default function GatePanel({ onSelect }) {
  const gates = ["I", "X", "Y", "Z", "H", "S", "T", "CX", "CZ"];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 48px)", gap: 8 }}>
      {gates.map((g) => (
        <button
          key={g}
          onClick={() => onSelect?.(g)}
          style={{
            padding: "10px 0",
            background: "#1f2937",
            color: "#e5e7eb",
            border: "1px solid #374151",
            borderRadius: 6,
            boxShadow: "0 1px 0 rgba(255,255,255,0.06) inset",
            cursor: "pointer",
          }}
        >
          {g}
        </button>
      ))}
    </div>
  );
}
