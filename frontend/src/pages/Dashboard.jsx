import { useEffect, useState } from "react";
import axios from "axios";
import QuantumCanvas from "../components/QuantumCanvas";
import GatePanel from "../components/GatePanel";

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [selectedGate, setSelectedGate] = useState(null);
  const [circuit, setCircuit] = useState([]);
  const [bloch, setBloch] = useState(null);
  const [counts, setCounts] = useState(null);

  const API = "http://localhost:8000"; // backend
  const token = localStorage.getItem("token");

  async function loadProjects() {
    try {
      const { data } = await axios.get(`${API}/projects/list`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(data.projects || []);
    } catch (e) {
      console.error("Failed to load projects", e);
    }
  }

  async function createProject() {
    if (!title) return;
    try {
      await axios.post(
        `${API}/projects/create`,
        { title, description: desc },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle("");
      setDesc("");
      loadProjects();
    } catch (e) {
      console.error("Failed to create project", e);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  return (
    <div style={{ padding: 24, color: "#e5e7eb", background: "#0b1220", minHeight: "100vh" }}>
      <h1 style={{ fontSize: 28, marginBottom: 16 }}>Quantum Circuit Simulator</h1>

      <div style={{ display: "grid", gridTemplateColumns: "340px 1fr 320px", gap: 16 }}>
        <div style={{ background: "#0f172a", border: "1px solid #1f2937", borderRadius: 12, padding: 16 }}>
          <h3>Gates</h3>
          <GatePanel onSelect={(g) => {
            setSelectedGate(g);
            setCircuit((prev) => [...prev, { name: g, targets: [0] }]);
          }} />
          {selectedGate && <p style={{ marginTop: 8 }}>Selected: {selectedGate}</p>}
          <div style={{ marginTop: 8, fontSize: 12, color: "#9ca3af" }}>
            Circuit: {circuit.map((g) => g.name).join(" → ") || "(empty)"}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button onClick={async () => {
                try {
                  const { data } = await axios.post(`${API}/simulate/run`, {
                    num_qubits: 1,
                    gates: circuit,
                    shots: 1024,
                    save_result: false
                  }, { headers: { Authorization: `Bearer ${token}` } });
                  const steps = data?.simulation?.steps || [];
                  const last = steps[steps.length - 1];
                  setBloch(last?.bloch || null);
                  setCounts(data?.simulation?.counts || null);
                } catch (e) {
                  console.error(e);
                  alert("Simulation failed. Check backend.");
                }
              }}
              style={{ padding: "10px 12px", background: "#2563eb", color: "white", border: 0, borderRadius: 8 }}>
              Run Simulation
            </button>
            <button onClick={() => { setCircuit([]); setBloch(null); setCounts(null); }}
              style={{ padding: "10px 12px", background: "#334155", color: "white", border: 0, borderRadius: 8 }}>
              Clear
            </button>
          </div>
        </div>

        <div style={{ background: "#0f172a", border: "1px solid #1f2937", borderRadius: 12, padding: 16 }}>
          <QuantumCanvas bloch={bloch} />
        </div>

        <div style={{ background: "#0f172a", border: "1px solid #1f2937", borderRadius: 12, padding: 16 }}>
          <h3>Projects</h3>
          {bloch && (
            <div style={{ marginBottom: 12, fontSize: 14 }}>
              <div style={{ marginBottom: 4 }}><strong>Bloch Vector</strong></div>
              <div>X: {bloch.x.toFixed(2)} | Y: {bloch.y.toFixed(2)} | Z: {bloch.z.toFixed(2)}</div>
            </div>
          )}
          {counts && (
            <div style={{ marginBottom: 12, fontSize: 14 }}>
              <div style={{ marginBottom: 4 }}><strong>Measurement</strong></div>
              <pre style={{ margin: 0 }}>{JSON.stringify(counts, null, 2)}</pre>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input placeholder="Project Title" value={title} onChange={(e) => setTitle(e.target.value)}
              style={{ flex: 1 }} />
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <input placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)}
              style={{ flex: 1 }} />
            <button onClick={createProject} style={{ padding: "8px 12px", background: "#22c55e", color: "#06220f", border: 0, borderRadius: 8 }}>Create</button>
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {projects.map((p) => (
              <li key={p.id} style={{ marginBottom: 8 }}>
                <a href={`/project/${p.id}`} style={{ color: "#93c5fd" }}>{p.title}</a>
              </li>
            ))}
            {projects.length === 0 && <li>No projects yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
