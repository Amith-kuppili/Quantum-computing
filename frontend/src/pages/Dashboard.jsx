import { useEffect, useState } from "react";
import axios from "axios";
import { supabase } from "../lib/supabase";

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  const API = "http://localhost:8000"; // backend

  const token = localStorage.getItem("token");

  async function loadProjects() {
    const { data } = await axios.get(`${API}/projects/list`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setProjects(data.projects);
  }

  async function createProject() {
    await axios.post(
      `${API}/projects/create`,
      { title, description: desc },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setTitle("");
    setDesc("");
    loadProjects();
  }

  useEffect(() => {
    loadProjects();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Your Quantum Projects</h1>

      <div>
        <input placeholder="Project Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <button onClick={createProject}>Create</button>
      </div>

      <h2>Projects</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.id}>
            <a href={`/project/${p.id}`}>{p.title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
