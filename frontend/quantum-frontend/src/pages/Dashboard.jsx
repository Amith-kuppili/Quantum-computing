import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { getToken } from '../auth';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const token = getToken();

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await apiRequest('/projects/list', { token });
      setProjects(res.projects || []);
    } catch (err) {
      setError(err.message);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/projects/create', { method: 'POST', token, body: { title, description } });
      setTitle(''); setDescription('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '40px auto' }}>
      <h2>Dashboard</h2>
      <form onSubmit={create} style={{ marginBottom: 24 }}>
        <input placeholder="Project title" value={title} onChange={e => setTitle(e.target.value)} required />
        <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
        <button type="submit">Create</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul>
        {projects.map(p => (
          <li key={p.id}>
            <Link to={`/project/${p.id}`}>{p.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
