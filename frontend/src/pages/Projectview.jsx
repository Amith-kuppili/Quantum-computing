import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function ProjectView() {
  const { id } = useParams();
  const [results, setResults] = useState([]);

  const API = "http://localhost:8000";
  const token = localStorage.getItem("token");

  async function loadResults() {
    const { data } = await axios.get(`${API}/results/by_project/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setResults(data.results);
  }

  useEffect(() => {
    loadResults();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Project Results</h1>

      {results.length === 0 && <p>No results yet.</p>}

      {results.map((r) => (
        <div
          key={r.id}
          style={{
            border: "1px solid #ccc",
            padding: 10,
            marginBottom: 10,
            borderRadius: 5,
          }}
        >
          <pre>{JSON.stringify(r.result_json, null, 2)}</pre>
        </div>
      ))}
    </div>
  );
}
